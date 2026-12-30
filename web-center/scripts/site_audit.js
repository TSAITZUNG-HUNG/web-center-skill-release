/*
 * 網站自我審查腳本：在「網站本身的頁面」裡執行（預覽連結裡那個網站框，不是外層的裝置預覽頁）。
 *
 * 用法：
 *   - 任何瀏覽器工具的 javascript 執行功能：把整份貼上，最後一行會回傳報告（JSON 物件）。
 *   - 或用 scripts/site_audit.py 自動跑手機、平板、桌機三種寬度並截圖。
 *
 * 會檢查：照片裁切／變形／解析度／替代文字、標題結構、SEO 標題與描述字數、
 *        結構化資料（LocalBusiness、FAQPage 與畫面文字是否一致）、連結與電話、
 *        範本殘字、簡體字、大陸用語、空話、水平捲動、文字超出框、手機點擊範圍、電話號碼是否一致、字色太淡。
 * 只讀不改，不會送出任何東西。
 */
(async () => {
  const W = window, D = document;
  const issues = [];   // { level: 'error'|'warn', type, detail }
  const add = (level, type, detail) => issues.push({ level, type, detail });

  // 1. 先慢慢捲到底，讓延遲載入的圖片與元件渲染出來，再捲回頂端
  const H = () => D.documentElement.scrollHeight;
  for (let y = 0; y < H(); y += Math.max(300, W.innerHeight * 0.7)) {
    W.scrollTo(0, y);
    await new Promise(r => setTimeout(r, 250));
  }
  await new Promise(r => setTimeout(r, 1500));
  W.scrollTo(0, 0);

  const visible = el => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
  };
  const where = el => {
    const sec = el.closest('section,header,footer,[id]');
    const txt = (sec?.innerText || '').replace(/\s+/g, ' ').slice(0, 24);
    return `${sec?.id || sec?.tagName || '?'}「${txt}」@y${Math.round(el.getBoundingClientRect().top + W.scrollY)}`;
  };
  const vw = W.innerWidth;
  // 地圖、燈箱、輪播這類元件內部的按鈕與圖磚不是內容，略過避免誤報
  const WIDGET = '.leaflet-container,[class*="leaflet"],[class*="lightbox"],[class*="popup"],[class*="pswp"],[class*="photoswipe"],[class*="mfp"],[class*="slick"],[class*="swiper"],iframe';
  const inWidget = el => !!el.closest(WIDGET);

  // 2. 照片：裁切、變形、解析度、替代文字
  const loadNatural = src => new Promise(res => {
    const im = new Image();
    im.onload = () => res([im.naturalWidth, im.naturalHeight]);
    im.onerror = () => res(null);
    im.src = src;
  });
  const parsePos = (v, boxLen, imgLen) => {
    // 背景位置轉成「從開頭裁掉多少比例」
    if (!v) return 0.5;
    if (v.endsWith('%')) return parseFloat(v) / 100;
    if (v === 'left' || v === 'top') return 0;
    if (v === 'right' || v === 'bottom') return 1;
    if (v === 'center') return 0.5;
    const px = parseFloat(v);
    return imgLen > boxLen ? Math.min(1, Math.max(0, -px / (imgLen - boxLen))) : 0.5;
  };
  const images = [];
  for (const el of D.querySelectorAll('img')) {
    if (!visible(el) || el.naturalWidth === 0 || inWidget(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 60) continue; // 小圖示略過
    const cs = getComputedStyle(el);
    images.push({ el, kind: 'img', src: el.currentSrc || el.src, box: [r.width, r.height],
      nat: [el.naturalWidth, el.naturalHeight], fit: cs.objectFit, pos: cs.objectPosition.split(' '),
      alt: el.getAttribute('alt') });
  }
  for (const el of D.querySelectorAll('*')) {
    const bg = getComputedStyle(el).backgroundImage;
    if (!bg || !bg.startsWith('url(') || !visible(el) || inWidget(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 60) continue;
    const src = bg.slice(4, -1).replace(/^["']|["']$/g, '');
    const nat = await loadNatural(src);
    if (!nat) continue;
    const cs = getComputedStyle(el);
    images.push({ el, kind: 'bg', src, box: [r.width, r.height], nat, fit: cs.backgroundSize,
      pos: cs.backgroundPosition.split(' '), alt: null });
  }
  const dpr = Math.min(W.devicePixelRatio || 1, 2);
  const imageRows = images.map(im => {
    const [bw, bh] = im.box, [nw, nh] = im.nat;
    const name = decodeURIComponent(im.src.split('/').pop().split('?')[0]).slice(0, 50);
    const boxRatio = bw / bh, natRatio = nw / nh;
    let cropTop = 0, cropBottom = 0, cropLeft = 0, cropRight = 0, distortion = 0;
    if (im.fit === 'fill' || im.fit === '100% 100%') {
      distortion = Math.abs(boxRatio / natRatio - 1);
    } else if (im.fit === 'cover') {
      const s = Math.max(bw / nw, bh / nh);
      const extraH = 1 - bh / (nh * s), extraW = 1 - bw / (nw * s);
      const py = parsePos(im.pos[1] || im.pos[0], bh, nh * s), px = parsePos(im.pos[0], bw, nw * s);
      cropTop = extraH * py; cropBottom = extraH * (1 - py);
      cropLeft = extraW * px; cropRight = extraW * (1 - px);
    }
    const shownW = im.fit === 'cover' ? nw * Math.min(1, bw / (nw * Math.max(bw / nw, bh / nh))) : nw;
    const upscale = (bw * dpr) / Math.max(1, im.fit === 'cover' ? shownW : nw);
    const row = { name, kind: im.kind, at: where(im.el), box: `${Math.round(bw)}x${Math.round(bh)}`,
      original: `${nw}x${nh}`, cropTop: +cropTop.toFixed(2), cropBottom: +cropBottom.toFixed(2),
      cropSides: +(cropLeft + cropRight).toFixed(2), distortion: +distortion.toFixed(2), upscale: +upscale.toFixed(2) };
    if (distortion > 0.03) add('error', '照片變形', `${name}：比例被拉伸 ${Math.round(distortion * 100)}%（${row.at}）`);
    if (cropTop > 0.2) add('warn', '照片上方被裁', `${name}：上方裁掉 ${Math.round(cropTop * 100)}%，人像要確認頭有沒有被切（${row.at}）`);
    if (cropTop + cropBottom > 0.55) add('warn', '照片裁太多', `${name}：上下共裁掉 ${Math.round((cropTop + cropBottom) * 100)}%`
      + `（上 ${Math.round(cropTop * 100)}%、下 ${Math.round(cropBottom * 100)}%），框 ${row.box}、原圖 ${row.original}，看截圖確認主體完整（${row.at}）`);
    if (cropLeft + cropRight > 0.6) add('warn', '照片裁太多', `${name}：左右共裁掉 ${Math.round((cropLeft + cropRight) * 100)}%（${row.at}）`);
    // Duda 會依螢幕自動給小尺寸版本（檔名 -640w、-1000h），那是平台行為不是原圖太小；只在拿到大版本還不夠時才警告
    const variant = name.match(/-(\d+)(w|h)\.[a-z]+$/i);
    const servedSmall = variant && parseInt(variant[1], 10) < 1920;
    if (upscale > 1.6 && !servedSmall) add('warn', '照片解析度不足', `${name}：放大 ${upscale.toFixed(1)} 倍顯示，可能會糊（${row.at}）`);
    if (im.kind === 'img' && (!im.alt || !im.alt.trim())) add('warn', '缺替代文字', `${name}（${row.at}）`);
    return row;
  });

  // 3. 標題結構
  const hs = [...D.querySelectorAll('h1,h2,h3')].filter(visible)
    .map(h => `${h.tagName} ${h.innerText.replace(/\s+/g, ' ').trim().slice(0, 30)}`);
  const h1 = hs.filter(h => h.startsWith('H1'));
  if (h1.length !== 1) add('warn', 'H1 數量', `這頁有 ${h1.length} 個 H1（應該剛好 1 個）：${h1.join('／')}`);

  // 4. SEO 標題與描述（中文字數）
  const title = D.title || '';
  const desc = D.querySelector('meta[name="description"]')?.content || '';
  const ogImage = D.querySelector('meta[property="og:image"]')?.content || '';
  if (!title.trim()) add('error', 'SEO', '頁面沒有標題（title）');
  else if ([...title].length > 40) add('warn', 'SEO', `標題 ${[...title].length} 字，超過 40 字會被截斷：${title}`);
  if (!desc.trim()) add('error', 'SEO', '頁面沒有描述（meta description）');
  else if ([...desc].length < 40 || [...desc].length > 120) add('warn', 'SEO', `描述 ${[...desc].length} 字（建議 40～120 字）`);
  if (!ogImage) add('warn', 'SEO', '沒有社群分享圖（og:image），貼到 LINE／FB 不會有預覽圖');

  // 5. 結構化資料
  const pageText = D.body.innerText.replace(/\s+/g, '');
  const ld = [];
  for (const s of D.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const j = JSON.parse(s.textContent);
      for (const node of [].concat(j['@graph'] || j)) ld.push(node);
    } catch (e) { add('error', '結構化資料', 'JSON 格式錯誤，Google 讀不到：' + e.message); }
  }
  const types = ld.map(n => n['@type']);
  for (const n of ld) {
    if (n['@type'] === 'FAQPage') {
      const qs = n.mainEntity || [];
      for (const q of qs) {
        const name = (q.name || '').replace(/\s+/g, '');
        const ans = ((q.acceptedAnswer || {}).text || '').replace(/\s+/g, '');
        if (!pageText.includes(name)) add('error', 'FAQ 不一致', `結構化資料有這題但畫面上找不到：${q.name}`);
        else if (ans && !pageText.includes(ans.slice(0, 20))) add('warn', 'FAQ 不一致', `這題的答案和畫面上的文字不同：${q.name}`);
      }
    }
    if (/LocalBusiness|Organization|Store|SportsActivityLocation/.test(n['@type'] || '')) {
      if (!n.name) add('error', '商家資料', '結構化資料沒有商家名稱');
      if (!n.telephone) add('warn', '商家資料', '結構化資料沒有電話');
      if (n.telephone && /555-?555/.test(n.telephone)) add('error', '商家資料', '電話是範本的 555-555-5555');
    }
  }

  // 6. 連結
  const links = [...D.querySelectorAll('a[href]')];
  const badLinks = [];
  for (const a of links) {
    if (inWidget(a)) continue;
    const href = a.getAttribute('href').trim();
    // 表單的送出鈕、開合按鈕常用 href="#" 加程式控制，不算壞連結
    const isControl = a.closest('form') || a.getAttribute('role') === 'button' ||
      /submit|close|toggle|menu|hamburger|accordion|arrow|prev|next/i.test(a.className + ' ' + (a.getAttribute('aria-label') || ''));
    const label = (a.innerText || a.getAttribute('aria-label') || a.title || '圖示').replace(/\s+/g, ' ').trim().slice(0, 20);
    if ((!href || href === '#' || /^javascript:/.test(href)) && !isControl) badLinks.push(`${label}：連結是空的`);
    else if (/^tel:\s*$/.test(href)) badLinks.push(`${label}：電話連結沒有號碼`);
    else if (/^mailto:\s*$/.test(href)) badLinks.push(`${label}：email 連結沒有信箱`);
    else if (/^https?:\/\/(www\.)?(facebook|instagram|twitter|x|youtube|linkedin|threads)\.(com|net)\/?$/i.test(href))
      badLinks.push(`${label}：社群連結只有首頁沒有帳號（${href}）`);
    else if (/mysite\.com|example\.com|yourdomain/i.test(href)) badLinks.push(`${label}：範本假網址（${href}）`);
    else if (href.startsWith('#') && href.length > 1 && !D.getElementById(decodeURIComponent(href.slice(1))) &&
             !D.querySelector(`[name="${href.slice(1)}"]`)) badLinks.push(`${label}：錨點 ${href} 找不到對應段落`);
  }
  for (const b of [...new Set(badLinks)]) add('error', '連結', b);
  // 看得到的電話圖示卻沒有連結
  for (const svg of D.querySelectorAll('[data-icon-name*="phone"],[class*="phone"] svg')) {
    if (visible(svg) && !svg.closest('a[href^="tel:"]')) add('error', '電話圖示', `電話圖示點了沒反應，沒有連到電話（${where(svg)}）`);
  }

  // 7. 文字：範本殘字、簡體字、大陸用語、空話、電話是否一致
  const residue = ['555-555', 'Lorem', 'Question would', 'Title or Question', 'Your post title', 'Business Name',
    'LEARN MORE', 'Add a title', 'ADD A TITLE', 'Add a link', 'mymail@', 'This is the text area', 'Describe the item',
    'Have any more questions', 'Click to edit', 'Your Title', 'Subtitle here', 'Paragraph text'];
  const bodyText = D.body.innerText;
  for (const w of residue) if (bodyText.includes(w)) add('error', '範本殘字', `頁面上還有「${w}」`);
  // 平台固定英文字（範本殘字清單抓不到的那種）。畫面看得到＝錯誤；藏著（表單送出後才出現）＝警告
  if (/^en/i.test(D.documentElement.lang || ''))
    add('error', '網站語言', `網站語言是英文（lang=${D.documentElement.lang}）：More → Settings → Site Languages 改繁體中文，表單驗證訊息、上一篇下一篇會跟著變中文`);
  const platformEn = ['Share this article', 'Recent Posts', 'Older Post', 'Newer Post', 'Read More', 'We got it',
    "That didn't work", 'This is required', 'Enter your phone', 'Enter a valid', 'Submit', 'Send Message', 'Thank you for'];
  const allText = D.body.textContent;
  for (const w of platformEn) {
    if (bodyText.includes(w)) add('error', '英文平台字', `畫面上有「${w}」（文章版型在 Blog → Layouts → Edit 改；表單訊息在表單 Steps 改）`);
    else if (allText.includes(w)) add('warn', '藏著的英文', `「${w}」現在看不到，但表單送出或特定狀態會出現（表單 Steps 的 Success／Error 要看）`);
  }
  // 輸入框的提示字（placeholder）不在 innerText 裡，要另外抓
  for (const el of D.querySelectorAll('input[placeholder],textarea[placeholder]')) {
    const ph = el.getAttribute('placeholder') || '';
    if (visible(el) && /[A-Za-z]{4,}/.test(ph) && !/@|example/i.test(ph))
      add('error', '英文提示字', `輸入框提示字是英文「${ph.slice(0, 40)}」（${where(el)}）`);
  }
  // 影片被壓扁：YouTube／Vimeo 應該接近 16:9（1.78），寬高比超過 2.6 或低於 1.2 就是設定跑掉
  for (const f of D.querySelectorAll('iframe[src*="youtube"],iframe[src*="vimeo"]')) {
    const w = f.offsetWidth, h = f.offsetHeight;
    if (w > 0 && h > 0 && (w / h > 2.6 || w / h < 1.2))
      add('error', '影片比例', `影片 ${w}×${h}（寬高比 ${(w / h).toFixed(2)}，正常約 1.78）——選影片元件 → Size，桌機／平板／手機要各設一次`);
  }
  // 按鈕看不出是按鈕：底色跟背景一樣、框線又透明（或 0px）
  const bgOf = el => { for (let e = el.parentElement; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return 'rgb(255, 255, 255)'; };
  const flatBtns = [...D.querySelectorAll('a.dmButtonLink')].filter(a => visible(a) && a.innerText.trim()).filter(a => {
    const c = getComputedStyle(a);
    const noBorder = parseFloat(c.borderTopWidth) === 0 || /rgba\(0, 0, 0, 0\)/.test(c.borderTopColor);
    return noBorder && (c.backgroundColor === bgOf(a) || /rgba\(0, 0, 0, 0\)/.test(c.backgroundColor));
  });
  if (flatBtns.length) add('error', '按鈕沒框', `按鈕底色跟背景一樣又沒有框線，看起來像普通文字：${flatBtns.map(a => a.innerText.trim().slice(0, 12)).join('、')}（Theme → Buttons → Secondary → Border 設顏色）`);
  // 按鈕配色摘要：給人工對照需求清單的配色規則（例如「某色只給主 CTA」）
  const btnColors = {};
  for (const a of D.querySelectorAll('a.dmButtonLink')) if (visible(a) && a.innerText.trim()) (btnColors[getComputedStyle(a).backgroundColor] ||= []).push(a.innerText.trim().slice(0, 10));
  if (Object.keys(btnColors).length) add('warn', '按鈕配色', '按鈕底色分組（拿去對需求清單的配色規則）：' + Object.entries(btnColors).map(([c, t]) => `${c} → ${t.join('、')}`).join('；'));
  // 星星：範本見證常附五顆星，沒有人真的評分就不能放
  const stars = [...D.querySelectorAll('.icon-star,[class*="star"]:not([class*="start"]),svg[data-icon-name*="star"]')].filter(visible);
  if (stars.length) add('warn', '星等', `畫面上有 ${stars.length} 個星星圖示——沒有真實評分就要刪（見證附五顆星等於編造評價）`);
  if (/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/.test(bodyText))
    add('warn', '英文日期', '日期顯示成英文（例：October 10, 2026）。文章日期是平台格式改不了，驗收報告註明即可');
  const enWords = [...new Set((bodyText.match(/[A-Za-z][A-Za-z'’\-]{3,}(?: [A-Za-z][A-Za-z'’\-]+)*/g) || []))].slice(0, 30);
  if (enWords.length) add('warn', '英文字清單', `頁面上的英文：${enWords.join('、')}——品牌名、人名可以，其餘看是不是範本沒換`);

  const simplified = '这们为个会时来说国对发学经过还进动后问门关实现点题应东业场书车买卖网页价钱级总结让认识设计运联系电话号码务区师课练体验习惯见视觉听读写开头鸟龙马鱼园华丽爱';
  const hits = [...new Set([...bodyText].filter(c => simplified.includes(c)))];
  if (hits.length) add('warn', '簡體字', `頁面上有簡體字：${hits.join('')}`);
  // 大陸用語：只放台灣網站幾乎不會正當出現的詞；前後排除字是為了避開「電視頻道」「服務器材」「現在線上」這類斷詞誤判
  const count = re => { const n = {}; for (const [w] of bodyText.matchAll(re)) n[w] = (n[w] || 0) + 1; return n; };
  const cnWords = Object.keys(count(/(?<!電)視頻(?!道|率)|軟件|硬件|網絡|(?<!相)信息(?!息)|屏幕|鼠標|鏈接|二維碼|賬[號戶]|攝像頭|充電寶|服務器(?!材|具)|人工智能|智能手機|移動支付|在線(?:預約|預訂|客服|諮詢|咨詢|支付|報名|購買)/g));
  if (cnWords.length) add('warn', '大陸用語', `頁面上有：${cnWords.join('、')}——改成台灣用語（copy-style.md）；店名或客戶原話不用改`);
  // 空話：「賦能」與「不只是…更是…」出現就提醒；其他詞單獨用一次很正常，同一個詞（○○感合併算）滿 3 次才提醒
  const empty = [...Object.keys(count(/(?<![天稟])賦能|不[只僅]僅?是[^。！？\n]{1,30}更是/g)),
    ...Object.entries(count(/打造|深耕|極致|一站式|全方位|致力於|(?<![使費應運活])用心(?!得)/g)).filter(([, n]) => n >= 3).map(([w, n]) => `${w}×${n}`)];
  const feels = count(/(?:儀式|高級|氛圍|鬆弛|幸福|療癒|溫度)感/g);
  if (Object.values(feels).reduce((a, b) => a + b, 0) >= 3) empty.push(...Object.entries(feels).map(([w, n]) => `${w}×${n}`));
  if (empty.length) add('warn', '空話', `頁面上有：${empty.join('、')}——換成這家店才有的具體事實（copy-style.md）；店名或客戶原話不用改`);
  const phones = [...new Set((bodyText.match(/0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{3,4}|09\d{2}[-\s]?\d{3}[-\s]?\d{3}/g) || [])
    .map(p => p.replace(/\D/g, '')))];
  const telLinks = [...new Set(links.map(a => a.getAttribute('href')).filter(h => /^tel:/.test(h)).map(h => h.replace(/\D/g, '')))];
  const allPhones = [...new Set([...phones, ...telLinks])];
  if (allPhones.length > 1) add('warn', '電話不一致', `全站出現 ${allPhones.length} 組不同的電話：${allPhones.join('、')}`);

  // 8. 版面：水平捲動、文字超出框、手機點擊範圍
  if (D.documentElement.scrollWidth > vw + 2) add('error', '版面', `頁面可以左右滑動（內容寬 ${D.documentElement.scrollWidth}px，螢幕 ${vw}px）`);
  const wide = [...D.querySelectorAll('body *')].filter(el => visible(el) && !inWidget(el) &&
    el.getBoundingClientRect().right > vw + 4 && getComputedStyle(el).position !== 'fixed').slice(0, 5);
  for (const el of wide) add('warn', '版面', `元件超出螢幕右邊：${el.tagName}.${String(el.className).slice(0, 30)}（${where(el)}）`);
  for (const el of D.querySelectorAll('h1,h2,h3,h4,p,a,button,span')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if ((cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2 && el.innerText.trim())
      add('warn', '文字被截斷', `「${el.innerText.trim().slice(0, 20)}」超出框被切掉（${where(el)}）`);
  }
  if (vw < 768) {  // 手機點擊範圍下限 24px（WCAG 2.2）
    for (const a of D.querySelectorAll('a[href],button')) {
      if (!visible(a) || inWidget(a)) continue;
      const r = a.getBoundingClientRect();
      if (r.width < 24 && r.height < 24 && !a.closest('nav')) add('warn', '點擊範圍太小', `「${(a.innerText || a.getAttribute('aria-label') || '圖示').trim().slice(0, 15)}」只有 ${Math.round(r.width)}x${Math.round(r.height)}px（${where(a)}）`);
    }
  }

  // 9. 字色太淡：文字和底色的對比（WCAG：一般字 4.5、大字 3）。壓在照片、影片、漸層上的字算不準，略過，改看截圖
  const rgba = c => {
    const m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(c || '');
    return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
  };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const media = [...images.map(i => i.el), ...D.querySelectorAll('video,iframe')];
  const overlap = (b, r) => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
  const solidBehind = (el, r) => {   // 回傳純色底；底下是照片、影片、漸層就回傳 null
    const layers = [];
    let base = [255, 255, 255, 1], floating = false;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== 'none') return null;
      if (media.some(m => m !== el && (floating || e.contains(m)) && overlap(m.getBoundingClientRect(), r))) return null;
      const c = rgba(cs.backgroundColor);
      if (!c) return null;
      if (c[3] >= 1) { base = c; break; }
      if (c[3] > 0) layers.push(c);
      if (/fixed|absolute|sticky/.test(cs.position)) floating = true;   // 透明頁首浮在照片上：照片不在它裡面，要看全頁
    }
    return layers.reverse().reduce((b, c) => over(c, b), base);
  };
  await new Promise(r => setTimeout(r, 800));   // 捲回頂端後，頁首可能還在變色
  const faint = {};
  for (const el of D.querySelectorAll('body *')) {
    const text = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/[\s\u200b\ufeff]+/g, ' ').trim();
    if (!text || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName) || !visible(el) || inWidget(el)) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), color = rgba(cs.color);
    if (!color || r.right <= 0 || r.left >= vw) continue;
    const back = solidBehind(el, r);
    if (!back) continue;
    for (let e = el; e; e = e.parentElement) color[3] *= parseFloat(getComputedStyle(e).opacity);   // 半透明會讓字更淡
    const front = over(color, back), a = lum(front), b = lum(back);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(cs.fontSize), big = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
    if (ratio >= (big ? 3 : 4.5)) continue;
    const g = faint[`${hex(front)} 放在 ${hex(back)}`] ||= { ratio, texts: new Set() };
    g.texts.add(`${text.slice(0, 16)}@y${Math.round(r.top + W.scrollY)}`);
  }
  for (const [pair, g] of Object.entries(faint)) {
    const list = [...g.texts];
    add(g.ratio < 2.2 ? 'error' : 'warn', '字色太淡', `文字 ${pair} 底色，對比只有 ${g.ratio.toFixed(1)}（一般字要 4.5、大字要 3）：`
      + `${list.slice(0, 4).join('、')}${list.length > 4 ? ` 等 ${list.length} 處` : ''}——把字改深，或換成有色底配深字`);
  }

  // 去重、排序（錯誤在前）
  const seen = new Set();
  const uniq = issues.filter(i => { const k = i.type + i.detail; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
  return {
    page: location.pathname, viewport: `${vw}x${W.innerHeight}`, title, description: desc,
    errors: uniq.filter(i => i.level === 'error').length, warnings: uniq.filter(i => i.level === 'warn').length,
    issues: uniq, images: imageRows, headings: hs, structuredData: types, phones: allPhones,
  };
})();
