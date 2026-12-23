# 平台踩坑大全（web solutions / Duda Editor 2.0）

依「發生的地方」分類。每一條 = 症狀 → 原因 → 解法。做新案子遇到新坑就往這裡加。

## 一、範本與介面

- **選錯編輯器**：症狀＝照手冊做，介面對不上。原因＝選了 Classic Editor。解法＝選範本時上方切 **Editor 2.0**。
- **範本挑選**：不要選電商/商店類（購物在客戶既有系統）。挑「版面結構」最接近敘事動線的（Hero + 關於 + 服務 + 見證 + 地點），**不要看顏色**——顏色之後在 Theme 整組換。
- **「All Templates」分類常被停用**：只能一個分類點進去逛，正常現象。

## 二、Theme（全站顏色字型，手冊叫 Design / L14）

- **顏色分兩處，別搞混**：
  - **Colors（色盤）**：定義 Primary/Secondary/…等品牌色。改 Primary 會動到**所有**用它的元素（按鈕、頁尾、標題）——**不要**用這裡改內文顏色。
  - **TEXT（文字樣式）**：點進 **PAR（段落/內文）** 才能改內文顏色；**H1~H6** 各自改標題顏色。這才是改「文字顏色」的地方。
- **全站綠字問題**：範本內文預設綠、難讀。解法＝Theme → TEXT → PAR → 顏色改墨色 `#241F1A`。大標題想沉穩就把 H1~H4 也改墨色，綠色只留按鈕/Logo/小標當點綴。
- **範本背景滿版某色**：例如頁首整條被設成 Secondary（橘）→ 一大片橘很廉價。把 header 背景改白/暖米白，強調色只留一顆按鈕。

## 三、CMS 資料集（大量重複資料，如門市/商品/師資）

- **首選 Google Sheets 連接**：Collections → New Collection → **Google Sheets**。好處＝匯入快、之後改試算表網站自動同步、客戶好維護。
- **新欄位不會自動偵測**：在試算表加一欄後，要到資料集 **`+ Add Field` 手動加同名欄位**（名字一字不差），型別：文字→Rich Text、網址→Link。再按 **Refresh Data**。
- **Page item URL**：設成「唯一欄位」（如店名）。即使不做動態頁也先設好。
- **「collection is not live」橘色警告**：建置中正常，按 **Refresh Data** 同步；真正上線靠最後 Publish。
- **顯示到頁面**（關鍵，手冊 L23）：用 **List 或 Gallery 元件**，右鍵 **Connect to Data** 連資料集。**沒有**叫「Collection」的元件。連上後容器會依資料筆數自動重複。
- **List 只有 4 個顯示槽**：Image / Title / Description / Link(Text+URL)。欄位比槽多時→在試算表加**合併欄**（公式：`=地址 & "　｜　☎ " & 電話 & "　｜　🕐 " & 營業時間`），對應到 Description。
- **Link Text vs Link URL**：Link Text 是顯示文字、Link 是網址。複製清單後這兩個對應**常跑掉**，複製完要逐一檢查一致。

## 四、分區/篩選清單

- **做法**：先把「第一區」的清單設定完整（連資料集+欄位對應+篩選）→ **複製整個清單** → 只改 **Filter & Sort** 的篩選值（例：區域=北部 改成 區域=中部）。省去每區重設。
- **篩選入口**：清單 → Edit → **Filter & Sort** 分頁 → Add Filter → 欄位/等於/值。
- **排序**：若試算表本身已按想要的順序排列（如北→南），清單通常沿用列順序，不必另外排序。

## 五、地圖（多點總覽）

- **最佳解＝Google My Maps 匯入試算表**：
  1. google.com/maps/d → 建新地圖 → **匯入** → 選門市試算表 → 定位欄選**地址**、標題欄選**店名** → 自動標點。
  2. **分享設為「知道連結的任何人」**（不設公開，拿不到嵌入碼）。
  3. ⋮ → **嵌入到我的網站** → 複製 iframe。
- **貼進 Duda**：Elements → Other → **HTML** 元件 → 貼 iframe。
- **iframe 預設寬 640px 會偏左醜**：把 `width="640"` 改成 **`width="100%"`**，`height` 約 500。順便手機也自動滿版。

## 六、響應式 / 手機（最容易被忽略）

- **手機有獨立元件**：桌機改了手機沒變 → 範本在手機斷點放了**另一組元件**（頁首橫幅、Logo 最常見）。**切到手機圖示，在手機斷點單獨改那組**。改完切回桌機確認沒亂。
- **一般規則**：桌機（主斷點，有小皇冠）的改動會**往下繼承**到平板/手機；但「手機獨立元件」是例外。
- **少顯示用隱藏、不要刪**：右鍵 **Hide on this device**。刪除會影響**所有**斷點。
- **手機常調**：Hero 標語字級調小（約 30–34px）；圖文並排通常自動變上下堆疊。

## 七、頁首/頁尾/導覽

- **頁首頁尾全站共用**：改一次每頁都變。頁尾範本殘留的品牌名（如 Flow Pilates）記得改。
- **選單連結靠錨點**：區塊右鍵 **Set as Anchor** 命名 → 選單項目 Edit Content → 新增項目 → 連結類型 **Anchor** → 選該錨點。每個 Section 都設錨點，選單才滑得到。
- **選單加項目**：右鍵選單 → Edit Content → `+ Add Item`。

## 八、選取/複製元件

- **複製整張卡/整個區塊**：要選到對的**層級**。點元素後用**浮動工具列的往上箭頭 ↑** 選到 Column/Section，或用**圖層面板**（左上堆疊圖示，手冊 L11）點該 Column，再右鍵 Duplicate。直接右鍵單一元素只複製那個元素。
- **右鍵選單常見項**：Add Widget Below、Clear Padding、Animation、Hide From、Copy、Set as Anchor、Edit HTML/CSS、Connect to Data、Delete。

## 九、表單

- **提交去向**：預設寄 Email 通知 + 存後台 Form Submissions。要設通知信箱要**選到表單元件本身**（不是外層 Column）。
- **自動進 Google Sheet**：Duda 無內建 → 用 **Zapier**：Trigger = Duda「New Form Submission」，Action = Google Sheets「Create Spreadsheet Row」，對應欄位即可。
- **替代方案**：直接嵌入 Google 表單（原生存 Sheet），但外觀較陽春、失去 Duda 樣式。

## 十、按鈕/連結

- **一顆按鈕只能一個目的地**：文字別寫成「A 或 B」（會誤導）。要兩個動作就放兩顆按鈕。
- **LINE**：官方帳號後台 manager.line.biz → 增加好友人數 → 複製「加入好友網址」`https://lin.ee/XXXX`。按鈕連結類型選外部網址、貼上、新分頁開啟。
- **導流外部系統（電商/租借）**：連結類型=外部網址、新分頁開啟；系統未上線前先連門市錨點或 LINE。

## 十一、編輯畫面 vs 發布結果

- **只在編輯畫面出現、發布後不顯示的東西**：「Empty Column」「ROW/HEADER 標籤」「+ Add Section」「藍色框線」。不用理它們。要確認實際樣子點右上 **Preview ▶**。

## 十二、建站入口與費用

- **登入入口是 `https://www.webcenter.tech/`**：會員登入 → My Sites → Build a Website。直接開 oasis-admin 的 login 頁是錯的入口。
- **哪些會收費**：
  - 方案頁的 **Get Started 不扣款**，可以放心按。
  - **Publish（發布網站）才收費**。
  - 文章的 **Publish Post 只改文章狀態**。2026-10 實測：發了 3 篇，站點清單仍是 Unpublished，沒有跳出付款畫面。
- **確認網站沒上線**：`oasis-admin.mawebcenters.com/home/dashboard/sites` 的 STATUS 欄要寫 Unpublished。

## 十三、改動會默默消失（最常見）

- **文字改完要按浮動工具列的 ✓**。點旁邊離開的話畫面看起來改好了，重新整理就變回範本字。
- **雙擊進入文字編輯後要等約 3 秒才打字**，不然前面幾個字會被吃掉。
- **面板類**（圖片設定、畫廊說明、手風琴項目）：關閉子面板或切換項目時才存檔。
- **新增段落在 Section Mode 裡**：要按右上 Save Section。
- **面板還沒開好就全選＋Delete，會刪掉畫布上整欄**。馬上按 Undo。
- 結論：**每改完一批就重新整理編輯器，再讀一次文字確認。**

## 十四、範本殘留（交件前必掃）

- **Business Info 藏著 555-555-5555**：電話清單裡範本的假號碼和真號碼並存，要刪掉假的。
- **Designed 段落會一次插入多段**：例如 FAQ 會插入「DETAILS／FAQs」標題、手風琴、「Have any more questions? / LEARN MORE」三段。
- **手風琴題目的預設樣式是手寫體加萊姆綠**（Theme 的 h4 樣式）：到 Edit Design → Title 改字型、字級、顏色。
- **部落格**：
  - 新文章預設作者是帳號 email，要改成 No author，不然 email 會公開在網站上。
  - 預設圖是棕櫚樹、預設副標是英文。
  - 部落格頁大標預設寫「Blog」。
  - 「Older Post／Newer Post」是平台固定字，改不了。
- **掃描關鍵字**：`555-555`、`Question would`、`Title or Question`、`Your post title`、`Business Name`、`LEARN MORE`、`Lorem`、`mysite.com`、範本品牌名。
- 編輯器裡有一個隱藏的 `Title or Question` h3，是手風琴的新增題目範本，只在編輯畫面出現，預覽不會有。

## 十五、結構化資料與 SEO

- **Local Business Schema 要手動開**：CMS → Business Info 最上方 → Manage → Enable Schema。
- 地址用自動完成選。結構化資料會寫成英文地址（例如 `Xxx Road 388號`），正常。
- **FAQPage 不會自動產生**：要自己把 JSON-LD 貼進頁面的 Header HTML（Pages → ⋯ → Edit Page SEO → Header HTML → Save）。
- **社群欄位**：
  - 已經內建網址前綴，貼完整網址會顯示「The URL is not valid」，只要填帳號。
  - 沒有 Threads 的選項。
- **營業時間**：Add Hours 預設勾週一到週五，要先取消再勾實際的日子。
- **部落格頁**：要另外在 Page SEO 填標題與描述，它會出現在「Missing Meta Tags」清單。

## 十六、照片裁到頭（手機版最常見）

- **症狀**：桌機好好的，手機上人像只剩下半張臉，或頭完全不見。
- **原因一：手機版圖片欄太矮**。背景圖用 cover 填滿，欄高只剩 150～200px 時，近正方形或直式照片會被裁成扁長條。
  - **解法**：切到手機斷點 → 選那個 Column → Size → Height 改 380～420px。只影響手機，桌機不動。
- **原因二：直式全身照被放進橫式封面**。部落格封面和文章列表縮圖會從正中間裁，頭在照片最上面時就會被切掉。
  - **解法**：用 Pillow 從原圖裁一張橫式版（例如 920×500，範圍從頭頂到胸口）上傳替換。
- **部落格有兩個圖片欄位，要一起換**：Post Details 的「Post main image」是文章頁封面；Post SEO Settings 的「Post thumbnail image」是列表縮圖與社群分享圖。只換主圖的話，列表還是舊的。
- **已發布的文章，改完要按 Republish Post** 才會出現在預覽。這一步只發布文章，不扣款。
- **抓原圖**：預覽頁的圖片網址把 `-640w` 換成 `-1920w`，就是平台存的最大版本，可以直接 curl 下來重新裁切。
- **驗收方法**：預覽切到手機模式，用 JS 讀每張圖（img 與 background-image）的「框大小 vs 原圖比例」。框的長寬比和原圖差很多的，就是可能裁到頭的那幾張。
- **手機捲動時出現一大片空白**：多半是「Lazy loading of images & widgets」造成的，相簿和清單元件要捲到才渲染，慢的時候會白好幾秒。小網站（圖片十張左右）可以在 AEO/SEO → Additional Settings 關掉。先用 JS 確認元件真的有動畫（`getComputedStyle(el).animationName` 不是 `none`），再決定是不是動畫造成的。

## 十七、手機頁首的電話圖示預設沒有連結

- 範本手機頁首的電話圖示是**裝飾用的 graphic 元件**（`data-icon-name="fa-phone"`），點了沒反應。訪客會以為壞掉。
- **修法**：切到手機斷點 → 雙擊頁首進入編輯 → 點圖示 → Manage Icon → Link Icon → 點「Linked to …」那一列 → 選 **Click to call** → 從下拉選 Business Info 的電話 → 填替代文字。
- **驗證**：預覽的手機框裡用 JS 找 `a[href^="tel:"]`，頁首位置要有一個。
- 建站時順手檢查全站的 `tel:` 連結：有沒有空的 `tel:`、號碼是不是客戶的。

## 十八、範本預設英文（網站語言、表單、部落格版型）

2026-12-18 彩排時一次抓到四處，都是範本原本就是英文、改中文內容時不會跟著變：

- **網站語言預設是 English**：More → Settings → **Site Languages** 改成「中文（繁體）」。改完 `<html lang>` 變 `zh-tw`，**表單的驗證訊息（必填、電話格式）會自動變中文**（「這是必要的」「輸入您的電話號碼」），部落格上一篇／下一篇也會變中文。
- **表單送出後的成功／失敗訊息**是英文「We got it.」「That didn't work.」，平常看不到，只有送出後才出現。選到表單元件 → **Steps** → Success／Error 狀態，各自改字。狀態裡的插圖也要補替代文字。
- **文章版型的「Share this article」「Recent Posts」**：Blog → Layouts → 版型卡片 hover → **Edit**，在版型裡改字，改一次套用所有文章。改完按右上 **Done**。
- **文章日期**（October 10, 2026）是 Post Publish Date 資料欄位，沒有格式選項，**改不了**。驗收報告註明即可。
- 驗法：自動檢查腳本會列出每頁畫面上所有英文字，品牌名、人名以外的都要追。

## 十九、往既有區塊加元件，會被塞成旁邊一欄

- 往只有一列的區塊（例如「為什麼跟他學」藍框）拖清單或文字元件，**一定會變成同一列的第三欄**，不會落在下面。試兩次都一樣。
- **解法**：在那個區塊下方 **+ Add Section → Designed → Text Blocks**，選一個多欄版型，刪掉多的欄，再逐格改字。
- 新增的卡片標題要套站內既有小標樣式：工具列 style 下拉選 **Heading 3**、字級對齊既有卡片（這次是 25px），內文 18px。
- 加完一定要切手機斷點看是否直排，再**重新整理編輯器**確認有存到（見十三）。

## 二十、AEO/SEO 面板的替代文字清單

- 左側 **AEO/SEO** → Optimization center → **Image alt text**：列出所有沒填替代文字的圖片，包括頁尾 IG 圖示、星星評分、表單成功／失敗插圖這種平常看不到的。
- 欄位**離開焦點（blur）就存**，不用按儲存。
- **存一張清單就重新排序**：照舊座標點下一張會點到別張。每填一張就重新截圖或用文字找下一張。
- 填完切到 All images 再掃一次，確認沒有填錯張。
- 同面板還有 **Page SEO／Blog SEO**（每頁標題描述有沒有填）、**Internal links／External links**（壞掉的連結），交件前四項都要是 All good。
