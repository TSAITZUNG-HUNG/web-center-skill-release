#!/usr/bin/env python3
"""用看不見的瀏覽器（Playwright 無頭模式）跑網站自我審查：手機、平板、桌機三種寬度 × 全站每一頁。

用法：
    python3 site_audit.py "<預覽連結>" --out <客戶資料夾>/驗收
    python3 site_audit.py "<預覽連結>" --out 驗收 --max-pages 15

產出（都放在 --out 資料夾）：
    驗收結果.json          每頁每種寬度的完整檢查結果（site_audit.js 的輸出）
    驗收結果.md            給人看的摘要：錯誤、警告、照片裁切表
    截圖/<頁面>_<寬度>.png  整頁截圖，交件時附給使用者當證據

需要：pip install playwright && python3 -m playwright install chromium
沒有 Playwright 時，改用瀏覽器工具把 site_audit.js 貼進網站頁面執行，結果一樣。
只讀不改，不會送出表單。
"""
import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urljoin, urlparse

# 寬、高、Duda 的版面參數、螢幕倍率、瀏覽器身分（Duda 依這兩個決定給手機版還是桌機版）
VIEWPORTS = {
    "手機": (390, 844, "mobile", 2, "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"),
    "平板": (820, 1180, "tablet", 2, "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"),
    "桌機": (1440, 900, "desktop", 1, None),
}
HERE = Path(__file__).resolve().parent


def find_site_url(page, preview_url):
    """預覽連結外層是裝置框，真正的網站在裡面的 iframe（網址含 /site/）。
    回傳（網站根網址, 預覽參數）。參數一定要帶著走：少了它，站內連結會指到錯的路徑。"""
    page.goto(preview_url, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(5000)
    for fr in [*page.frames, page.main_frame]:
        if "/site/" in fr.url:
            u = urlparse(fr.url)
            query = re.sub(r"(^|&)dm_device=[^&]*", "", u.query).strip("&")
            return f"{u.scheme}://{u.netloc}{u.path}".rstrip("/"), query
    sys.exit("找不到網站框。確認預覽連結是 Preview → Copy preview link 產生的那條。")


def with_query(url, query):
    return f"{url}?{query}" if query else url


def collect_pages(page, site_root, query, limit):
    """從首頁、選單、部落格抓同站的頁面（含文章）。"""
    prefix = urlparse(site_root).path.rstrip("/")
    seen, queue = [], [site_root]
    while queue and len(seen) < limit:
        url = queue.pop(0)
        if url in seen:
            continue
        seen.append(url)
        try:
            page.goto(with_query(url, query), wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(2500)
            hrefs = page.eval_on_selector_all("a[href]", "els => els.map(a => a.href)")
        except Exception:
            continue
        for h in hrefs:
            u = urlparse(h)
            clean = f"{u.scheme}://{u.netloc}{u.path}".rstrip("/")
            if u.path.startswith(prefix) and clean not in seen and clean not in queue and not re.search(r"\.(jpg|png|pdf)$", u.path):
                queue.append(clean)
    return seen


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("preview_url")
    ap.add_argument("--out", default="驗收")
    ap.add_argument("--max-pages", type=int, default=12)
    args = ap.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("沒有 Playwright。安裝：pip install playwright && python3 -m playwright install chromium\n"
                 "或改用瀏覽器工具把 site_audit.js 貼進網站頁面執行。")

    out = Path(args.out)
    (out / "截圖").mkdir(parents=True, exist_ok=True)
    js = (HERE / "site_audit.js").read_text(encoding="utf-8")
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        site, query = find_site_url(page, args.preview_url)
        pages = collect_pages(page, site, query, args.max_pages)
        print(f"網站：{site}\n要檢查 {len(pages)} 頁 × 3 種寬度")

        for label, (w, h, device, dsf, ua) in VIEWPORTS.items():
            opts = dict(viewport={"width": w, "height": h}, is_mobile=(w < 1024), has_touch=(w < 1024),
                        device_scale_factor=dsf, storage_state=ctx.storage_state())
            if ua:
                opts["user_agent"] = ua
            vctx = browser.new_context(**opts)
            vp = vctx.new_page()
            for url in pages:
                slug = urlparse(url).path.rstrip("/").split("/")[-1] or "home"
                q = f"{query}&dm_device={device}" if query else f"dm_device={device}"
                r = None
                for attempt in range(3):  # 網路偶爾逾時，重試兩次
                    try:
                        vp.goto(with_query(url, q), wait_until="domcontentloaded", timeout=60000)
                        vp.wait_for_timeout(2500)
                        r = vp.evaluate(js)
                        vp.screenshot(path=str(out / "截圖" / f"{slug}_{label}.png"), full_page=True)
                        break
                    except Exception as e:
                        err = str(e).splitlines()[0][:160]
                if r is None:
                    r = {"page": url, "errors": 1, "warnings": 0, "images": [],
                         "issues": [{"level": "error", "type": "打不開", "detail": err}]}
                r["寬度"] = label
                results.append(r)
                print(f"  {label} {slug}: 錯誤 {r['errors']}、警告 {r['warnings']}")
            vctx.close()
        browser.close()

    (out / "驗收結果.json").write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")

    lines = ["# 自我審查結果（自動檢查）", ""]
    total_e = sum(r["errors"] for r in results)
    total_w = sum(r["warnings"] for r in results)
    lines.append(f"共 {len(results)} 次檢查（{len(pages)} 頁 × 3 種寬度）：**錯誤 {total_e}、警告 {total_w}**")
    lines.append("")
    # 同一個問題在三種寬度都出現時合併成一行，後面標出現在哪些寬度
    merged = {}
    for r in results:
        page_name = r["page"].rstrip("/").split("/")[-1] or "首頁"
        for i in r["issues"]:
            detail = re.sub(r"[（(][^（()）]*@y-?\d+[)）]", "", i["detail"])
            detail = re.sub(r"\d+%", lambda m: m.group(0), detail)
            key = (i["level"], page_name, i["type"], re.sub(r"\d+", "#", detail))
            merged.setdefault(key, {"detail": detail, "widths": []})["widths"].append(r["寬度"])
    for level, title in (("error", "## ❌ 錯誤（一定要修）"), ("warn", "## ⚠️ 警告（看截圖判斷，需要就修）")):
        rows = [(k, v) for k, v in merged.items() if k[0] == level]
        lines.append(title)
        lines.append("")
        if not rows:
            lines.append("無")
        for (lv, page_name, typ, _), v in sorted(rows, key=lambda x: (x[0][1], x[0][2])):
            lines.append(f"- 【{page_name}】{typ}：{v['detail']}（{'、'.join(dict.fromkeys(v['widths']))}）")
        lines.append("")
    lines.append("## 照片裁切表（手機）")
    lines.append("")
    lines.append("| 頁面 | 照片 | 框 | 原圖 | 上裁 | 下裁 | 左右裁 | 變形 | 放大倍數 |")
    lines.append("|---|---|---|---|---|---|---|---|---|")
    for r in results:
        if r["寬度"] != "手機":
            continue
        for im in r.get("images", []):
            lines.append(f"| {r['page'].split('/')[-1] or 'home'} | {im['name']} | {im['box']} | {im['original']} | "
                         f"{im['cropTop']:.0%} | {im['cropBottom']:.0%} | {im['cropSides']:.0%} | "
                         f"{im['distortion']:.0%} | {im['upscale']} |")
    (out / "驗收結果.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\n完成：{out / '驗收結果.md'}（錯誤 {total_e}、警告 {total_w}）")


if __name__ == "__main__":
    main()
