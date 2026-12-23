#!/usr/bin/env python3
"""把訪談錄音轉成繁體中文逐字稿，並檢查常見的轉寫錯誤。

用法（在 setup 好的虛擬環境裡跑）：
    python transcribe.py 錄音.m4a
    python transcribe.py 錄音.m4a --prompt "匹克球、體驗課、中和"   # 餵專有名詞
    python transcribe.py 錄音.m4a --model small                    # 電腦太慢時用小模型

輸出：錄音同資料夾的「<檔名>_逐字稿.txt」（每行有 [分:秒] 時間戳）。
最後會印出檢查報告：重複句幻覺、假字幕段落、轉繁體結果。

引擎自動選擇：
- Apple 晶片的 Mac → mlx-whisper（快，1 小時錄音約 3～5 分鐘）
- 其他電腦（Windows、Intel Mac）→ faster-whisper（CPU，比較慢）
"""
import argparse
import os
import platform
import re
import shutil
import sys
import tempfile
from pathlib import Path

# 靜音段落常被模型補成的假字幕（來自影片字幕訓練資料）
FAKE_CAPTION = re.compile(
    r"字幕(志願者|志愿者|由|提供)|請不吝|请不吝|點贊|点赞|訂閱|订阅|轉發|转发|打賞|打赏|"
    r"明鏡與點點|明镜与点点|Amara\.org|感謝觀看|感谢观看"
)
# 同一行裡某個 1～6 字的片段連續重複 6 次以上（例如「麻麻麻麻麻麻」）
INLINE_REPEAT = re.compile(r"(.{1,6}?)\1{5,}")


def is_apple_silicon() -> bool:
    return sys.platform == "darwin" and platform.machine() == "arm64"


def ensure_ffmpeg() -> None:
    """mlx-whisper 需要 ffmpeg 解碼音檔；沒有就用 imageio-ffmpeg 附的那顆。"""
    if shutil.which("ffmpeg"):
        return
    try:
        import imageio_ffmpeg
    except ImportError:
        sys.exit("找不到 ffmpeg，請先在虛擬環境裡 pip install imageio-ffmpeg")
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    shim = Path(tempfile.mkdtemp()) / "ffmpeg"
    shim.symlink_to(exe)
    os.environ["PATH"] = f"{shim.parent}{os.pathsep}{os.environ.get('PATH', '')}"


def run_mlx(audio: str, model: str, prompt: str | None):
    import mlx_whisper

    repo = {
        "turbo": "mlx-community/whisper-large-v3-turbo",
        "large": "mlx-community/whisper-large-v3-mlx",
        "small": "mlx-community/whisper-small-mlx",
    }.get(model, model)
    result = mlx_whisper.transcribe(
        audio,
        path_or_hf_repo=repo,
        language="zh",
        condition_on_previous_text=False,  # 沒關的話長錄音會整段被同一句話洗掉
        compression_ratio_threshold=2.0,
        initial_prompt=prompt,
        verbose=False,
    )
    return [(s["start"], s["text"]) for s in result["segments"]]


def run_faster(audio: str, model: str, prompt: str | None):
    from faster_whisper import WhisperModel

    name = {"turbo": "large-v3-turbo", "large": "large-v3"}.get(model, model)
    m = WhisperModel(name, device="cpu", compute_type="int8")
    segments, _ = m.transcribe(
        audio,
        language="zh",
        condition_on_previous_text=False,
        compression_ratio_threshold=2.0,
        initial_prompt=prompt,
        vad_filter=True,  # 跳過靜音，減少假字幕
    )
    out = []
    for s in segments:
        out.append((s.start, s.text))
        print(f"  已轉到 {int(s.start // 60)} 分 {int(s.start % 60)} 秒", end="\r", flush=True)
    print()
    return out


def to_traditional(lines):
    try:
        from opencc import OpenCC
    except ImportError:
        print("⚠️ 沒裝 opencc，無法轉繁體：pip install opencc-python-reimplemented")
        return lines
    cc = OpenCC("s2twp")
    return [(t, cc.convert(x)) for t, x in lines]


def check(lines):
    """回傳 (清理後的行, 問題清單)。"""
    problems = []
    cleaned = []
    run_text, run_len = None, 0
    for t, text in lines:
        text = text.strip()
        if not text:
            continue
        if FAKE_CAPTION.search(text):
            problems.append(f"[{fmt(t)}] 疑似假字幕，已刪除：{text}")
            continue
        if INLINE_REPEAT.search(text):
            fixed = INLINE_REPEAT.sub(lambda m: m.group(1) * 2, text)
            problems.append(f"[{fmt(t)}] 行內重複，已壓縮：{text[:30]}…")
            text = fixed
        if text == run_text:
            run_len += 1
            if run_len == 5:
                problems.append(f"[{fmt(t)}] 同一句連續重複 5 次以上：「{text[:20]}」→ 這段很可能是幻覺，內容要回去聽")
            if run_len >= 2:
                continue  # 連續重複只留兩次
        else:
            run_text, run_len = text, 1
        cleaned.append((t, text))
    return cleaned, problems


def fmt(sec: float) -> str:
    return f"{int(sec // 60):02d}:{int(sec % 60):02d}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio")
    ap.add_argument("--prompt", help="專有名詞提示（店名、品項、人名），用頓號隔開")
    ap.add_argument("--model", default="turbo", help="turbo（預設）/ large / small / medium")
    ap.add_argument("--engine", choices=["auto", "mlx", "faster"], default="auto")
    args = ap.parse_args()

    audio = Path(args.audio).expanduser().resolve()
    if not audio.exists():
        sys.exit(f"找不到檔案：{audio}")

    engine = args.engine
    if engine == "auto":
        engine = "mlx" if is_apple_silicon() else "faster"
    print(f"引擎：{engine}｜模型：{args.model}｜檔案：{audio.name}")
    print("第一次使用會下載語音模型（turbo 約 1.6GB），之後就不用。")

    if engine == "mlx":
        ensure_ffmpeg()
        lines = run_mlx(str(audio), args.model, args.prompt)
    else:
        lines = run_faster(str(audio), args.model, args.prompt)

    lines = to_traditional(lines)
    lines, problems = check(lines)

    out = audio.with_name(f"{audio.stem}_逐字稿.txt")
    out.write_text("\n".join(f"[{fmt(t)}] {x}" for t, x in lines) + "\n", encoding="utf-8")

    chars = sum(len(x) for _, x in lines)
    print(f"\n✅ 完成：{out}（{len(lines)} 行、{chars} 字）")
    if problems:
        print(f"⚠️ 檢查發現 {len(problems)} 個問題：")
        for p in problems:
            print("  -", p)
    else:
        print("檢查：沒有發現重複句幻覺或假字幕。")


if __name__ == "__main__":
    main()
