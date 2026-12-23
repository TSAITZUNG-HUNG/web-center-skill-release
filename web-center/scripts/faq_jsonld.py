#!/usr/bin/env python3
"""把問答稿轉成 FAQPage 結構化資料（貼進頁面的 Header HTML）。

問答稿格式（一題兩行，題目用粗體、以 Q： 開頭）：
    **Q：完全沒打過，可以來上課嗎？**
    可以，體驗課就是為沒打過的人設計的。

用法：
    python3 faq_jsonld.py 文章與問答稿.md            # 印出 <script> 區塊
    python3 faq_jsonld.py 文章與問答稿.md -o faq.html

只用 Python 內建模組，不用裝任何套件。
"""
import argparse
import json
import re
import sys
from pathlib import Path

PAIR = re.compile(r"^\*\*Q[：:]\s*(.+?)\*\*\s*\n+(.+?)\s*$", re.M)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("md")
    ap.add_argument("-o", "--out")
    args = ap.parse_args()

    text = Path(args.md).read_text(encoding="utf-8")
    pairs = PAIR.findall(text)
    if not pairs:
        sys.exit("找不到問答。題目要寫成 **Q：題目** ，下一行是答案。")

    data = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q.strip(), "acceptedAnswer": {"@type": "Answer", "text": a.strip()}}
            for q, a in pairs
        ],
    }
    html = '<script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False, indent=1) + "\n</script>\n"
    if args.out:
        Path(args.out).write_text(html, encoding="utf-8")
        print(f"已輸出 {len(pairs)} 題到 {args.out}")
    else:
        print(html)
        print(f"<!-- 共 {len(pairs)} 題 -->", file=sys.stderr)


if __name__ == "__main__":
    main()
