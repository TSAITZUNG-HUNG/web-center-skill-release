---
name: web-center
description: >-
  【網路中心】用「網路中心 / web solutions by MA WebCenters」平台（Duda 引擎、Editor 2.0）幫客戶做品牌形象官網。
  有兩種模式：①全自動：Claude 自己開瀏覽器，從錄音、社群、問卷這些素材一路做到預覽連結；②截圖協作：一步步教使用者按哪裡。
  涵蓋錄音轉逐字稿、文案稿、選範本、Theme、逐段換內容、表單、CMS 資料集、地圖、手機版修正、
  AI 搜尋優化（FAQ、文章、結構化資料、商家資料）與交件。
  只要使用者提到網路中心、web solutions、MA WebCenters、Duda、Editor 2.0、oasis-admin、mawebcenters、webcenter.tech，
  或說「幫我做網站」「從零做一個形象網站」「用這個後台做網站」「改範本」「客戶的形象網站」
  「把這段錄音做成網站」「幫客戶網站做 AI 搜尋優化」，即使沒講平台名稱，也請使用這個 skill。
  客戶網站上線後說「上線了」「客戶發布了」「AI 搜不搜得到」「ChatGPT 會不會推薦這家店」，或問網站「關鍵字要用什麼」「哪個詞比較多人搜」，也用這個 skill。
  被問「有沒有做過○○業」「做出來長怎樣」「給我看案例」這類網路中心的問題，也用這個 skill 的實際上線案例庫回答。
  （客戶開發、邀約、報價請改用 webcenter-invite-coach。）
---

# 網路中心建站 skill

> 版本：v2026.12.30-2（發版時由 release.sh 自動更新；問夥伴用哪一版就看這行）

平台是「網路中心」，底層是 **Duda** 引擎，介面叫 **web solutions by MA WebCenters**。

- 登入入口：`https://www.webcenter.tech/`
- 編輯器網址：`oasis-admin.mawebcenters.com`

這份 skill 是接案者把範本改造成客戶品牌形象官網的實戰手冊。**最大的價值是踩坑經驗**：這個平台很多地方不直覺，還會默默丟掉改動。

## 第一步：決定模式

先看你手上有哪些工具（細節見 `references/setup-guide.md`）：

- **有瀏覽器工具**（Claude in Chrome，或桌面版 App 內建瀏覽器）→ **全自動模式**，照 `references/auto-build.md` 做。
- **沒有瀏覽器工具** → 先告訴使用者：

  > 要讓我自己開網路中心從零做網站，需要先裝 Claude 桌面版 App 和 Chrome 的 Claude 擴充功能（只要裝一次）。

  然後照 `setup-guide.md` 帶他安裝。他暫時不想裝，就用**截圖協作模式**：照 `references/build-playbook.md` 一步步講，請他每做一步截圖。
- **素材裡有錄音檔** → 有執行指令的工具（桌面版 App 的 Code 分頁），就照 `references/transcription.md` 幫他裝工具、轉逐字稿。沒有的話，請他先用手機把錄音轉成文字再貼進來。

## 全自動模式的工作方式

**一路做到底，不主動停下來問。** 定位、配色、範本、文案都由你判斷，交件時一次說明「選了什麼、為什麼」。使用者想改方向會自己喊停。

只有兩個地方一定要等人：
1. **登入**：開好 webcenter.tech 登入頁，等使用者自己登入。你不輸入帳號密碼，也不按 Google 登入。
2. **Publish 發布網站**：會收費，永遠由使用者自己按。

流程總覽（細節在 `auto-build.md`）：

`環境檢查 → 讀素材與查證（建需求清單）→ 查搜尋趨勢 → 文案稿 → 開站（Get Started 不扣款）→ 選範本 → Theme、Logo、選單 → 由上往下逐段換內容 → AI 搜尋優化 → 交件前自我審查（修到全過）→ 交出驗收報告與預覽連結 →（客戶上線後）AI 讀取檢查`

**兩個外部工具，到那一步自己跑，不用等使用者開口**（都免費、不用帳號；裝不起來或查不到就跳過，不要卡住建站）：
- 寫文案稿前：用 google-trends-for-agent 查大家怎麼搜，決定標題用詞、FAQ 和文章題目 → `references/keyword-trends.md`
- 客戶 Publish 之後：用 Marmalade 的免費 audit 檢查 AI 爬蟲讀不讀得到，修得到的修掉 → `references/ai-visibility-check.md`

**交件前一定要跑自我審查（`references/self-review.md`），使用者不用再反覆檢查。**
能自己修的直接修好、修完重跑，直到全部通過；最後只交一份驗收報告，裡面只列需要使用者或客戶決定的事。
審查包含：需求清單逐條對照、客戶素材有沒有用齊用對、照片有沒有切到頭或變形、SEO／AEO 設定、文字與合規、連結與表單、三種螢幕寬度，
最後另開一個 Claude 當第二雙眼再審一次。

操作瀏覽器時，一定要照 `references/browser-automation.md` 的方法：雙擊、等 3 秒、全選、截圖、打字、按 ✓，每批改完重新整理驗證。

## 三條不能改的規則

1. **不碰帳密、不按付款**：登入、Publish、升級方案、付款，都是使用者自己來。
2. **不編造**：見證、年資、學員數、得獎、評價一律不編。沒有素材就標「示意」，列進上線前待辦。地址、場地規定要查證（Google 地圖、場地官網）。
3. **只放客戶已經公開的聯絡方式**；兼職身分（保險、業務等）只放一行，不寫商品與報酬。

## 三個設計原則

1. **形象官網 ≠ 購物車**。客戶已有的電商、預約、租借系統，用按鈕導過去，不要在站內重做。
2. **敘事動線**：首頁由上往下講一個故事：`品牌價值(Hero) → 理念 → 服務 → 故事／關於 → 真實案例 → 據點 → 常見問題 → 行動呼籲`。每段是一個 Section。產業差異看 `build-playbook.md` 的「產業別模板」。動工前先從 `references/showcase-cases.md`（257 個實際上線案例，依產業分類）挑 2～3 個同業打開來看，再決定段落。
3. **一頁只有一個主 CTA**，強調色只給它用。字型最多兩種。配色是「主色＋強調色＋暖白底＋墨色內文」，每個客戶換一組，例如：
   - 玩具零售：木青綠 `#15706A`／積木橘 `#DE861F`／暖米白 `#FBF7EF`／墨色 `#241F1A`
   - 運動教練：球場藍 `#2A6F97`／球的黃綠 `#B5D334`／暖米白 `#FAF8F2`／墨色 `#1E1E1E`

## 平台最常卡的地方（完整版見 `references/platform-gotchas.md`）

- **改動會默默消失**：文字改完要按 ✓。新增段落要按 Save Section。改完一定要重新整理確認。
- **一定選 Editor 2.0**，不要選 Classic。
- **手機有獨立元件**：Logo、頁首最常見，要切到手機斷點單獨改。手機的元件順序也是獨立的。
- **全站綠字**：Theme → TEXT → PAR 改內文色；不要在 Colors 色盤改。
- **範本殘留**：
  - Business Info 藏著 555-555-5555
  - Designed 段落會一次插入 2～3 段
  - 部落格預設作者是帳號 email
- **資料集**：用 List 或 Gallery 元件 → Connect to Data。Google Sheets 新增欄位要手動 + Add Field，再 Refresh Data。
- **FAQPage 結構化資料不會自動產生**，要貼進 Header HTML（`scripts/faq_jsonld.py`）。一般店家在 Google 不會長出展開問答，不要對客戶承諾版面效果。
- **SEO 標題 30 個中文字內、描述 80 個中文字內**（英文的 60／160 是字母數，中文照抄會被截斷）。
- **不要自己加評價結構化資料**（aggregateRating），Google 禁止自我標示評論。
- **Draft 文章不會出現在預覽**，要按 Publish Post（只改文章狀態，不扣款、網站不會上線）。

## 檔案地圖

| 檔案 | 什麼時候讀 |
|---|---|
| `references/setup-guide.md` | 開工前判斷工具、帶使用者安裝 |
| `references/auto-build.md` | 全自動模式的完整流程（主線） |
| `references/browser-automation.md` | 操作 Duda 編輯器的穩定做法、驗證方法、網址速查 |
| `references/transcription.md` | 錄音轉逐字稿的安裝與檢查 |
| `references/aeo-checklist.md` | FAQ、文章、商家資料、結構化資料、SEO、Google 商家檔案（申請、常填錯處、開店前後常卡、評論經營、Apple／Bing 選做） |
| `references/build-playbook.md` | 12 步建站流程（截圖協作模式的主線）與產業別模板 |
| `references/platform-gotchas.md` | 平台踩坑大全（依區域分類） |
| `references/intake-questionnaire.md` | 接案前的需求問卷 |
| `references/keyword-trends.md` | 寫文案稿前查搜尋趨勢：標題用詞、FAQ 與文章題目（google-trends-for-agent） |
| `references/copy-style.md` | 寫文案稿前與交件前：空話改成具體事實、台灣用語、哪些字不能改 |
| `references/ai-visibility-check.md` | 客戶上線後檢查 AI 讀不讀得到網站，並修掉問題（Marmalade audit） |
| `references/showcase-cases.md` | 實際上線案例庫：建站前找同業參考、回答「有沒有做過○○業」、給客戶看案例 |
| `scripts/transcribe.py` | 轉逐字稿、轉繁體、檢查幻覺段落 |
| `scripts/faq_jsonld.py` | 問答稿轉成 FAQPage 結構化資料 |
| `references/self-review.md` | 交件前自我審查：需求清單、自動檢查、人工核對、第二雙眼、驗收報告格式 |
| `scripts/site_audit.py` | 用看不見的瀏覽器跑全站 × 三種寬度的自動檢查並截圖（需要 Playwright） |
| `scripts/site_audit.js` | 同一套檢查的瀏覽器版，貼進網站頁面執行 |

## 更新協定（每做完一個案子就更新這個 skill）

1. **回顧**：這次卡在哪？有新的平台怪癖、新的元件用法、新的產業類型嗎？
2. **歸類寫入**：
   - 平台怪癖寫進 `platform-gotchas.md`
   - 瀏覽器操作技巧寫進 `browser-automation.md`
   - 流程改變寫進 `auto-build.md` 或 `build-playbook.md`
   - 新產業寫進 playbook 的「產業別模板」
3. **只留通用的**：把客戶特有的東西改寫成「這類客戶通用」的原則。**不要留客戶姓名、電話、信箱、網站代號、預覽連結**。這份 skill 會分享給其他夥伴。
4. **記版本**：在 `references/changelog.md` 加一行（絕對日期、產業、新增了什麼）。
5. 重新打包 zip，到 claude.ai → 設定 → Skills 上傳取代舊版。用一句話跟使用者說這次學到什麼。
