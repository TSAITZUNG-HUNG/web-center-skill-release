# 環境偵測與安裝引導

全自動建站需要「能操作瀏覽器」的 Claude；轉逐字稿需要「能在電腦上執行指令」的 Claude。兩個條件都由 **Claude 桌面版 App** 滿足，所以夥伴只要裝一次。

## 開工前先判斷你手上有什麼工具

| 你有的工具 | 能做的事 | 用哪個模式 |
|---|---|---|
| Claude in Chrome 的瀏覽器工具（navigate、computer、find、read_page、javascript…） | 操作夥伴自己的 Chrome，夥伴登入過的網站可直接接手 | **全自動模式（首選）** |
| 桌面版 App 內建瀏覽器工具（Browser pane 的 navigate、computer…） | 在 App 裡開分頁操作，夥伴要在那個分頁裡登入 | 全自動模式（次選） |
| 可以執行指令的工具（Bash／終端機） | 裝轉寫套件、轉逐字稿、產 Logo 圖、打包檔案；裝 Playwright 跑交件前自動檢查（`pip install playwright && python3 -m playwright install chromium`，看不見的瀏覽器） ；用 npx 查搜尋趨勢（要 Node.js 20+，見 `keyword-trends.md`）；上線後跑 Marmalade 檢查（要 Python 3.12+，見 `ai-visibility-check.md`） | 轉逐字稿、查趨勢、自我審查、上線後檢查 |
| 以上都沒有（例如 claude.ai 網頁聊天） | 只能看截圖、給步驟 | **截圖協作模式** |

**沒有瀏覽器工具時，第一句話就要講清楚**，不要默默改用截圖模式：

> 要讓我自己開網路中心幫你從零做網站，需要先裝兩樣東西（只要裝一次）：
> 1. Claude 桌面版 App
> 2. Chrome 的 Claude 擴充功能
>
> 裝好之後重新開一個對話，我就能自己操作。沒裝也可以做，但會變成我一步步告訴你按哪裡、你截圖給我看。

## 安裝步驟（照這段帶夥伴做）

### 1. Claude 桌面版 App
- 到 claude.ai/download 下載 Mac 或 Windows 版，用**同一個 Claude 帳號**登入。
- 要用 App 裡的 **Code** 分頁，才能執行指令（轉逐字稿、產圖、打包都要靠它）。
- 第一次在 Code 分頁開工時會問「要在哪個資料夾工作」→ 建議開一個專用資料夾，例如「網站案子」，每個客戶一個子資料夾。

### 2. Chrome 的 Claude 擴充功能（Claude in Chrome）
- 打開 Chrome 線上應用程式商店，搜尋「Claude」，安裝**發行者是 Anthropic** 的那一個。
- 裝好後點右上角拼圖圖示，把 Claude 釘選出來，並用同一個 Claude 帳號登入。
- 回到桌面版 App 開新對話。對話裡出現瀏覽器相關工具，就代表接上了。
- 可用的方案以 Anthropic 官方說明為準。如果擴充功能說帳號不支援，就改用桌面版 App 內建瀏覽器，或用截圖協作模式。

### 3. 第一次操作時的權限
- Claude 第一次開某個網站（webcenter.tech、oasis-admin.mawebcenters.com、Google 地圖、IG、Threads）時會跳「允許」的詢問。請夥伴按允許。
- 第一次執行指令（建虛擬環境、裝套件）也會詢問，同樣按允許。

## 三條不能改的規則（跟夥伴講一次就好）

1. **帳號密碼一定是夥伴自己輸入**。Claude 會把登入頁開好然後等，不會代填，也不會按 Google 登入。
2. **Publish（發布）、升級方案、付款，一律是夥伴自己按**。這幾個動作會花錢，Claude 只會說「要上線請按右上角 Publish」。
   - Get Started（建站）不扣款，可以自己按。
   - 文章的 Publish Post 只改文章狀態，網站本身不會因此上線、也不扣款，可以自己按。
3. **不編造**：學員見證、年資、學員數、得獎這類內容一律不編。沒有素材就放「示意」字樣，交件時列進「上線前要換掉」的清單。
