# 錄音轉逐字稿（訪談、通話、路上口述）

Claude 不能直接聽音檔。但如果是在 **Claude 桌面版 App 的 Code 分頁**（可以在夥伴電腦上執行指令），就能幫夥伴裝好轉寫工具、轉成文字，再拿逐字稿寫文案。

claude.ai 網頁版做不到這件事 → 請夥伴先用手機內建的錄音轉文字（iPhone 語音備忘錄、Google 錄音機、雅婷逐字稿等）轉好，把文字貼進來。

## 第一次：安裝（約 5 分鐘＋下載模型）

照下面順序做，**每一步都由 Claude 執行，夥伴只要按允許**。

1. 確認有 Python 3.10 以上：`python3 --version`（Windows 是 `py --version`）。
   - Mac 沒有的話，系統會跳「安裝命令列開發者工具」→ 請夥伴按安裝，等它跑完。
   - Windows 沒有的話，請夥伴到 python.org 下載安裝，**安裝畫面要勾「Add python.exe to PATH」**。
2. 建一個專用的虛擬環境（不要裝在系統的 Python，會弄壞別的東西）：
   - Mac：`python3 -m venv ~/.webcenter-venv`
   - Windows：`py -m venv %USERPROFILE%\.webcenter-venv`
3. 依電腦裝套件：
   - **Apple 晶片的 Mac**（M1／M2／M3／M4，`uname -m` 回 `arm64`）：
     `~/.webcenter-venv/bin/pip install mlx-whisper imageio-ffmpeg opencc-python-reimplemented`
   - **Windows 或 Intel Mac**：
     `pip install faster-whisper "av<17" opencc-python-reimplemented`
     （⚠️ 一定要加 `"av<17"`：2026-10 實測 faster-whisper 1.2.1 配上最新的 PyAV 19 會報 `unexpected keyword argument 'metadata_errors'`。）
4. 不用另外裝 Homebrew 或 ffmpeg：Mac 那條用 imageio-ffmpeg 附的 ffmpeg，Windows 那條用 PyAV 自己解碼。

## 每次轉寫

```
~/.webcenter-venv/bin/python <skill資料夾>/scripts/transcribe.py "錄音.m4a" --prompt "店名、品項、人名、地名"
```

- `--prompt` 一定要餵：店名、產品名、地名、人名。沒餵的話專有名詞幾乎都會聽錯（例如「胜肽」被聽成「生態」）。
- 輸出在錄音旁邊：`<檔名>_逐字稿.txt`，每行有 `[分:秒]`。
- 速度參考：
  - Apple 晶片的 Mac 用 turbo 模型，1 小時錄音約 3～5 分鐘。
  - Windows 用 CPU 會慢很多。實測 `--model small` 處理 1 分鐘錄音約 35 秒。
  - 錄音很長的話先用 `--model small` 試；準確度不夠再換 turbo，並告訴夥伴「大概要跑 N 分鐘，可以先去做別的」。
- 第一次會下載模型（turbo 約 1.6GB）。**要先跟夥伴講**，免得他以為當機。
- 長錄音要在前景跑。背景程序可能被中斷。

## 腳本會自動做的檢查（不要跳過報告）

腳本已經處理以下四件事，跑完會印出檢查報告，**一定要看**：

1. **轉繁體**：加了 `--prompt` 時模型常吐簡體，腳本會用 OpenCC `s2twp` 轉成台灣繁體。
2. **長段幻覺**：同一句話連續重複 5 次以上，就表示那段內容被洗掉了。腳本會壓成兩行並列在報告裡。報告寫到的時段，要回頭跟夥伴確認那段在講什麼，不能直接拿去寫文案。
3. **行內重複**：例如「麻麻麻麻麻麻」，會自動壓縮。
4. **假字幕**：「字幕志願者」「請不吝點贊訂閱」這類是靜音段被模型補出來的，會直接刪掉。

## 拿逐字稿寫文案前

- 先確認**誰是誰**：訪談通常有兩個人以上，逐字稿不會標講者。要從內容判斷哪些是客戶本人說的話；不確定就問夥伴。
- 多人交錯的現場錄音誤聽率高。引用客戶的話時，寫「整理後的說法」，不要當成逐字原句。
- 客戶講的數字（年資、學員數、價格）要另外查證。查不到就在文案稿標「待客戶確認」，**絕對不能自己編**。
