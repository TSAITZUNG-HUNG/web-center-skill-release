# 用瀏覽器工具操作 Duda 編輯器：穩定改到東西的方法

這份是給「Claude 自己操作瀏覽器」用的。Duda 編輯器最大的問題是**會默默丟掉改動**：畫面上看起來改好了，重新整理後又變回範本字。下面每一條都是實際踩過的坑。

## 基本認知

- **畫布在 iframe 裡**：網站內容在 `document.querySelector('iframe').contentDocument`，編輯器的面板與工具列在外層。
- **滾輪捲不動畫布**：要捲動畫布用 JS：`document.querySelector('iframe').contentWindow.scrollTo(0, Y)`。
- **找段落位置**：
  ```js
  const d=document.querySelector('iframe').contentDocument;
  [...d.querySelectorAll('section')].map(s=>s.id+' @'+Math.round(s.getBoundingClientRect().top+d.defaultView.scrollY)+' : '+s.innerText.replace(/\n/g,' ').slice(0,40))
  ```
  先列出每段的 id 和位置，捲到正確位置再截圖，就不會點錯段落。
- **截圖要縮小**（scale 0.6）省流量，但點擊座標要用原尺寸座標系。

## 改文字（最容易丟）

穩定的順序：

1. 對文字**雙擊**
2. **等 3 秒**（不等的話，打的字常被吃掉）
3. `cmd+a`（Windows 用 `ctrl+a`）全選
4. **先截一張圖**，確認反白的是對的文字
5. 打字
6. **按浮動工具列最右邊的 ✓**

最後一步不能省：點旁邊空白處離開的話，重新整理後會變回範本字。

- 改字級：全選文字後，三擊工具列的字級欄，輸入數字再按 Enter。
- 改標題層級：工具列的「Heading 1」下拉。
  - 首頁只留一個 H1（Hero）。
  - 段落標題用 H2，卡片標題用 H3。
- 改對齊：工具列的對齊鈕是下拉選單，要點開再選置中。

## 貼長篇文字（文章內文）

一個字一個字打太慢、也容易丟字。改用剪貼簿貼 HTML，h3 和清單格式都會保留：

1. 把內文寫成簡單 HTML（`<p>`、`<h3>`、`<ul><li>`、`<strong>`）。
2. 用 osascript 放進系統剪貼簿。⚠️ `pbcopy` 送不到 Chrome，而且中文會壞掉：
   ```bash
   python3 -c "import sys;print(open(sys.argv[1],'rb').read().hex())" a1.html > a1.hex
   printf 'set the clipboard to «data HTML%s»' "$(cat a1.hex)" > a1.scpt
   osascript a1.scpt
   ```
   Windows 的做法：PowerShell 用 `Set-Clipboard -AsHtml`。如果不支援，退回純文字貼上，再手動設標題。
3. 文字區塊雙擊 → 等 3 秒 → 全選 → `cmd+v` → 按 ✓。

## 面板類的編輯

- **圖片**：
  - 雙擊圖片，或點工具列的 Manage Image → Replace → Site Images 或免費圖庫。
  - 替代文字填在同一個面板。
  - 關掉面板時才存檔。
- **表單欄位標題**：三擊選字 → 打字 → Enter（Enter 會存檔並關閉面板）。
- **手風琴（FAQ）**：
  1. 選元件 → Manage Accordion → Add Item 加到需要的題數。
  2. 右邊編輯區上方的 ‹ › 可以切換題目，**切換時就會存檔**。
  3. 從最後一題往前填最順：題目欄三擊後全選再打字，答案區點一下、全選再打字。
- **下拉選字型、時間**：點開後直接打字（例如 `Poppins`、`14:00`），再點選項或按 Enter。

## 刪除

- **Delete 鍵時靈時不靈**，用浮動工具列的垃圾桶最穩。刪整段要先選到 Section 層級，看工具列左上的標籤是不是寫「Section」。
- ⚠️ **面板還沒開好就按全選＋Delete，會把畫布上整欄刪掉**。打字前先用 find 確認輸入框真的存在。誤刪就馬上按頂部的 Undo。
- 工具列第二格的方框圖示是 **Clear all padding**，不是背景設定，別誤按（誤按就 Undo）。

## 新增段落

- 點選某段 → 段落下緣出現「+ Add Section」→ Designed → 選類別。
- Designed 的 FAQ、Testimonials 這類會**一次插入 2～3 個 section**（標題、主體、CTA）。插入後要逐一處理，不需要的 CTA 段就刪掉。
- 插入時是 Section Mode，要按右上 **Save Section** 才算數。

## 部落格

- 左側 Blog → Posts → New Post → Start from scratch。
- 作者預設是帳號的 email，**一定要改成「No author」**，不然 email 會公開。
- 文章範本自帶一張棕櫚樹圖和一段英文副標，兩個都要換。
- 文章設定（右上齒輪）：
  - 網址代稱改成看得懂的英文，例如 `pickleball-rules-for-beginners`。
  - 填 Post meta description、主圖。
- 加了部落格後，選單會自動多一個「Blog」。要到 Pages → ⋯ → Rename 改成中文，部落格頁的大標也要改。
- **Draft 的文章不會出現在預覽連結**。要在 Posts 列表滑到那一列，按 Publish。

## 驗證（每做完一批就做）

1. 重新整理編輯器：`navigate` 到同一個網址，等 8 秒。
2. 用 JS 讀 iframe 的 section 文字，確認改動還在，並掃範本殘字。
3. 部落格與畫廊在編輯器裡是延遲載入的，**要看完整結果請開 Preview**。

## 網址速查

- 登入：`https://www.webcenter.tech/`
- 站點清單（看發布狀態）：`https://oasis-admin.mawebcenters.com/home/dashboard/sites`
- 編輯器：`https://oasis-admin.mawebcenters.com/home/site/<代號>/home`
- 部落格頁：`…/home/site/<代號>/blog`；單篇文章：`…/home/site/<代號>/blog/<文章代稱>`
