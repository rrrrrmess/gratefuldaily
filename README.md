# 微小慶祝的小事｜感謝日記（PWA 分享版）

一個安靜溫暖的感謝日記網頁 app，可以加到手機主畫面像 app 一樣用。
每位朋友的資料只存在**自己的手機**（瀏覽器 IndexedDB），沒有後端、沒有帳號、沒有追蹤，離線也可以寫。

功能：今日心情／天氣、3 件感謝的事、日常小事／心得、照片（拍照或相簿，自動壓縮）、每日一句、月曆金色小點與補寫、歷史紀錄（純閱讀）、關鍵字搜尋、備份匯出／匯入。

## 部署（把這個資料夾放到網路上）

這是純靜態網站，不需要 build。任選一種：

### Cloudflare Pages
1. 登入 Cloudflare → Workers & Pages → Create → Pages → Upload assets。
2. 上傳 `gratitude-diary-pwa.zip`（或整個資料夾內容，根目錄要有 `index.html`）。
3. 部署完成後會得到一個 `https://…pages.dev` 網址，把網址傳給朋友即可。

### Vercel
1. 登入 Vercel → Add New → Project → 用拖放上傳資料夾，或先把資料夾推到 GitHub 再 import。
2. Framework Preset 選 Other，不需要 build command。
3. 部署後把網址傳給朋友。

### Netlify
1. 登入 Netlify → Add new site → Deploy manually。
2. 把 `gratitude-diary-pwa.zip` 或資料夾拖進去。
3. 把產生的網址傳給朋友。

> PWA 安裝與離線功能需要 HTTPS，上面的服務都自動提供。

## 朋友怎麼安裝到手機

### Android（Chrome）
1. 用 Chrome 打開連結。
2. 點頁面下方的「安裝到主畫面」按鈕（如果有出現），或點 Chrome 右上角「⋮」→「安裝應用程式」／「加到主畫面」。
3. 之後點主畫面圖示就能打開，離線也可以寫。

### iPhone（Safari）
1. 用 Safari 打開連結（不要用 LINE 內建瀏覽器）。
2. 點下方「分享」按鈕 →「加入主畫面」→「新增」。
3. 之後點主畫面圖示就能打開。

## 資料與備份（重要）

- 日記只存在每支手機的瀏覽器裡，**換手機、清除瀏覽器資料、或移除主畫面 app 都可能刪掉紀錄**。
- 頁面最下方有「匯出備份」：下載一個 JSON 檔（含照片），請存放在安全的地方。
- 「匯入備份」會用備份檔**取代**目前全部紀錄（匯入前會跳出確認）。
- 每位朋友用同一個網址沒問題，資料互不干擾，因為資料不離開各自的手機。

## 檔案說明

- `index.html` / `styles.css` / `app.js`：app 本體
- `quotes.js`：每日一句句子池（皆查證過出處）
- `manifest.webmanifest` / `sw.js` / `icons/`：PWA 安裝與離線快取

更新版本時：改好檔案重新部署，並把 `sw.js` 裡的 `CACHE` 版本號往上加（例如 `gratitude-diary-v2`），朋友下次開啟就會更新，日記資料不受影響。
