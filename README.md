# 網路中心建站 skill

讓 Claude 幫你從零做出客戶的形象網站。它會自己開瀏覽器，從客戶的錄音、IG、問卷一路做到預覽連結；交件前自己先檢查一輪，能修的直接修好，最後只給你一份驗收報告，列出需要你決定的事。

平台是「網路中心 / web solutions by MA WebCenters」（Duda 引擎、Editor 2.0）。

## ⬇️ 下載最新版

**[下載 web-center.zip](https://github.com/TSAITZUNG-HUNG/web-center-skill-release/releases/latest/download/web-center.zip)**

這個連結永遠指向最新版，存成書籤就好。每一版改了什麼，看右邊的 [Releases](https://github.com/TSAITZUNG-HUNG/web-center-skill-release/releases)。

⚠️ 下載後**不要解壓縮**，直接上傳。

## 安裝（第一次）

### 步驟一：裝 Claude 桌面版 App
1. 用電腦打開 claude.ai/download，下載 Mac 或 Windows 版並安裝，用你平常的 Claude 帳號登入。
2. App 裡的 **Code** 分頁是做網站、轉逐字稿的地方。第一次會問要在哪個資料夾工作，建議開一個「網站案子」資料夾。

### 步驟二：裝 Chrome 的 Claude 擴充功能
1. 打開 Chrome，到「Chrome 線上應用程式商店」搜尋 Claude，安裝發行者是 Anthropic 的那一個。
2. 點 Chrome 右上角的拼圖圖示，把 Claude 釘選出來，用同一個 Claude 帳號登入。

沒有這兩樣也能用，但 Claude 就沒辦法自己動手，只能一步步告訴你按哪裡、請你截圖給它看。

### 步驟三：上傳 skill
1. 到 claude.ai → 左下角頭像 → **設定 → 外掛程式**，按「上傳」。
2. 選剛下載的 **web-center.zip**，按上傳。
3. 網頁版和桌面版 App 會自動同步。

選項名稱如果跟這裡寫的不一樣（Claude 會改版），找「外掛程式」「Skills」或「技能」就對了。

## 更新（之後每一版）

1. 用上面的連結下載最新的 web-center.zip。
2. 到 設定 → 外掛程式，**先刪掉舊的 web-center**，再上傳新的。不刪會變成兩份，Claude 不知道該讀哪一份。
3. 開一個**新對話**才會用到新版。

想知道自己裝的是哪一版：在新對話問 Claude「你的 web-center skill 是哪一版？」，它會回答 SKILL.md 開頭那行的版本號，跟 Releases 最上面那一版比對就知道。

## 開始用：做一個網站

在桌面版 App 的 Code 分頁開新對話，把素材丟進去，直接說：

> 幫我幫客戶做一個形象網站。
> 素材：訪談錄音（拖檔案進來）、他的 IG：https://www.instagram.com/○○○/

接下來會發生什麼：
1. **錄音轉逐字稿**：第一次 Claude 會幫你裝好轉寫工具，要下載約 1.6GB 的語音模型，只需要一次。跳出「允許」的詢問按允許就好。
2. **寫文案稿**：Claude 讀完錄音和社群，查好地址、場地資訊，寫出整份網站文案，同時列一份需求清單。
3. **開網路中心**：Chrome 會打開 webcenter.tech，請你自己登入，登好跟 Claude 說「好了」。
4. **自己做到好**：選範本、換顏色、逐段換內容、做常見問題和文章、填商家資料。中途不會一直問你，想改方向隨時打字叫它停。
5. **交件前自我審查**：照片有沒有切到頭或變形、SEO 有沒有填、英文範本字有沒有換掉、按鈕顏色、表單、手機版……能修的自己修好，再另開一個 Claude 從頭挑一次毛病。
6. **交件**：給你預覽連結（沒登入也看得到，可以直接傳給客戶）和驗收報告，只列需要你或客戶決定的事。

## 三件事只有你能做
1. **登入**：帳號密碼一定是你自己輸入，Claude 不會代填。
2. **按 Publish（發布）**：發布會收費，Claude 永遠不會幫你按。
3. **申請 Google 商家檔案**：要用客戶本人的 Google 帳號申請，Claude 會寫好步驟讓你交給客戶。

## 常見問題

| 狀況 | 怎麼辦 |
|---|---|
| 上傳時出現「Zip cannot contain nested zip files」 | 你選到的是裡面還包著 zip 的大包。改選單獨的 web-center.zip。 |
| Claude 說「我沒辦法操作瀏覽器」 | 確認 Chrome 擴充功能有登入同一個帳號，然後在桌面版 App 開新對話再試。 |
| Windows 轉逐字稿很慢 | 正常，Windows 是用 CPU 在算。可以請 Claude 改用「small 模型」，快很多但準確度稍差。 |
| 預覽連結看不到文章 | 請 Claude 把文章按「Publish Post」。這只發布文章本身，網站不會上線，也不會收費。 |
| 網站上有「示意」字樣 | 那是 Claude 不能編造的內容（學員見證、照片等），上線前換成客戶的真實素材。 |
