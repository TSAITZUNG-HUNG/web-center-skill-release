# 上線後檢查：AI 讀不讀得到這個網站（Marmalade）

**什麼時候用**：客戶按了 Publish、網站有正式網址之後。使用者說「上線了」「客戶發布了」「網址是 ○○」「AI 搜不搜得到」「ChatGPT 會不會推薦這家店」時，**直接跑，不用問**。
**交件前不能用**：它查的是正式網址的 robots.txt、sitemap、llms.txt，預覽連結查不出東西。交件前的檢查照 `self-review.md`。

工具：開源的 [Marmalade](https://github.com/AlexjComeau/marmalade)（MIT）。**只用免費的 `audit`**，不用帳號、不用金鑰、不用錢。

## 安裝（第一次）

1. 要有 Python **3.12 以上**（比轉逐字稿要求的 3.10 高）：
   - Mac：依序試 `python3.13 --version`、`python3.12 --version`、`python3 --version`，用第一個 ≥3.12 的。
   - Windows：`py -3.12 --version` 或 `py --version`。
   - 都沒有 → 請夥伴到 python.org 下載最新版安裝（Windows 要勾「Add python.exe to PATH」）。
2. 建專用的虛擬環境，不要跟轉逐字稿的共用（版本要求不同）：
   - Mac：`python3.13 -m venv ~/.marmalade-venv && ~/.marmalade-venv/bin/pip install marmalade-ai`
   - Windows：`py -3.12 -m venv %USERPROFILE%\.marmalade-venv` 再 `%USERPROFILE%\.marmalade-venv\Scripts\pip install marmalade-ai`
3. 之後執行：`~/.marmalade-venv/bin/marmalade audit 客戶網域 --json`（網域不加 https://，例如 `www.example.com.tw`）。

## 看結果、修得到的就修

| 項目（JSON 的 key） | 不過時代表什麼 | 在網路中心怎麼修 |
|---|---|---|
| `schema` 結構化資料 | 首頁沒有結構化資料，AI 讀不出這是哪種店、在哪裡 | 補 CMS → Business Info 全部欄位、首頁 FAQ 的 FAQPage 結構化資料（`aeo-checklist.md` 第 1、3 節） |
| `robots` | robots.txt 擋了 AI 爬蟲 | 網站設定 → SEO 裡有沒有勾「不讓搜尋引擎索引」，有就取消 |
| `sitemap` | 找不到網站地圖 | 平台會自動產生，通常是剛發布還沒好；隔天再跑一次 |
| `llms.txt` | 給 AI 看的網站索引 | 平台會**自動用每一頁的 SEO 描述**產生。描述都一樣的話，這份索引每頁都寫同一句，等於沒用 → 每頁描述要不同（`aeo-checklist.md` 第 4 節） |
| `renders` 不用 JavaScript 讀得到的字 | 太少代表 AI 爬蟲只看到空殼 | 重要資訊（服務、地點、價格）要用文字，不要只放在圖片裡 |
| `bots` | 帶 AI 爬蟲名字的請求進不進得去 | 平台層級的設定，夥伴改不了；ok 就好。「一般請求被 403」是平台防護，**不用處理** |
| `thin` 每頁字數 | ⚠️ **中文網站一定會誤判**：它用空格數英文單字，中文頁會被算成 0～30 字。**這項忽略**，改看自己有沒有每頁都有實際內容 | — |

另外兩個順手檢查（llms.txt 會用到）：
- 頁面網址：平台自動產生的網址常是 `/申請補助44828b22`、`/newpage05635960` 這種，到每頁的 Page Settings 改成有意義的英文網址。
- 改完要**重新 Publish 一次**才會生效。重新發布不會再扣款，但還是由使用者自己按。

## 交給使用者

修完再跑一次 audit，回報：
- 原本幾項沒過 → 現在幾項沒過，修了什麼
- 修不了的（平台層級）照實說
- 一句提醒：「AI 推薦需要時間累積，通常要幾週到幾個月，Google 商家檔案和評論影響最大」

## 不要做的事

- **不要跑 `marmalade start` 或 `run`**：那是「問 AI 會推薦哪些品牌」的付費功能（要 Treg／OpenRouter 金鑰）。沒有金鑰時它會改用 Claude 自己回答，**那不是客人在 ChatGPT 看到的答案**，不能拿來當成效證明。使用者或客戶明確要做、也願意付費時，先說清楚費用再問。
- 不要替客戶申請任何帳號或金鑰。
