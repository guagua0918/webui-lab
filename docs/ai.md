# W01
## 1. 本週 Project Goal
建立前端專案骨架，學會用 Git 記錄修改並推到 GitHub

## 2. 本週完成
- 確認 node / npm / git 可用，建立 `webui-lab` 專案
- 先寫 `.gitignore`，再建立 `README.md`、`index.html`
- 完成第一次 commit，並 push 到 GitHub

## 3. 問 AI 的三個重要問題
- 為什麼要先寫 `.gitignore`：學到檔案一旦進 Git 歷史很難清乾淨
- Git 身分是什麼：學到 name/email 是commit署名，不是登入密碼
- `commit`和`push`差在哪：學到本機歷史與 GitHub 雲端備份是兩步

### Q1
- Prompt:
為何專案一開始就要先寫gitignore？如果先安裝套件或先commit，再補ignore，會有什麼後果？

- AI 建議摘要:
`.gitignore` 只忽略「尚未被追蹤」的檔案。`node_modules/`、`.env` 一旦被 commit，之後即使加進 ignore，舊歷史裡通常仍留著，repo 會變大，也有泄露密鑰風險。

- 我驗證的方法:
用 `git status` 確認這些路徑不會被列成待提交檔案。

- 最後我採用 / 修改 / 拒絕了什麼:
採用先 ignore、再開始做專案的順序。

### Q2
- Prompt:
同一個Gmail可以搭配不同git身分名稱嗎？

- AI 建議摘要:
這是寫進每個 commit 的署名（Author）。`--global` 綁的是這台電腦上的使用者設定。同一個 email 可以換不同 `user.name`。

- 我驗證的方法:
執行 `git config --global --list`，再用 `git log -1 --format=full` 看最近一次 commit 的 Author 是否為自己設的名字與 email。

- 最後我採用 / 修改 / 拒絕了什麼:
採用清楚的 name + 自己常用的 email。

### Q3
- Prompt:
commit和push差在哪？為什麼本機 git log看得到，GitHub 網站卻還沒更新？

- AI 建議摘要:
`commit` 只把變更記在本機 Git 歷史；`push` 才送到 GitHub。所以常出現「我明明提交了，網頁還沒變」——其實只是還沒 push。

- 我驗證的方法:
改 README 後先 `git commit`，看 GitHub 是否仍舊；再 `git push`，確認網站更新。並用 `git status` 看是否顯示 ahead of origin。

- 最後我採用 / 修改 / 拒絕了什麼:
採用固定流程：`git status` → `git add` → `git commit` → `git push`；每完成一個可驗證小步驟再提交。

## 4. Web Concept of the Week

這週學的是開發流成:VS Code 負責編輯 → 專案資料夾在本機 → Git 記錄每次修改 → GitHub 做雲端備份與繳交存證。

## 5. Debugging Record

- Problem:

- Error / symptom:

- Root cause:

- How I found it:

- Fix:

## 6. Security Check
- `.env`、密碼、API key 不能 commit，也不該出現在前端程式裡。
- `.gitignore` 從第一天就要排除密鑰與巨大依賴目錄。
- Git 的 name/email 會公開在 commit 歷史中；不要塞入不必要的個資，但 email 需能對應自己的 GitHub 身分。
- Public repo 等同公開程式碼，提交前用 `git status` / `git diff` 再檢查一次。



## 7. Reflection (反思)

算是先建立問問題的方式，即使是算相對簡單的第一課，用拷問自己的方式仍能硬擠出問題來，答不出來是個問題、答得不順是個問題、不能用簡單概念講給別人聽也是個問題(要練習)。

- AI 哪裡講錯、講不清楚或讓我誤判：
確認問題的討論階段就把事情完成，然後事後丟出做了什麼，但他都預設我知道某些東西，讓我很頭痛。

- 如果下次自己做，我會：
先拆成小項目，警告他別這麼快完成，需要我確認完問題:要動那些檔案、為何?才動工。

---
# W02
## 1. 本週 Project Goal
完成足弓評估平台的手機優先靜態前端（多頁 HTML + CSS），並能解釋語意標籤與 class。

## 2. 本週完成
- [x] Project Milestone 確定為足弓評估與矯正平台
- [x] demo頁面
- [x] CSS 拆到 `css/style.css`（相對路徑）

## 3. 問 AI 的三個重要問題（本週一定要會）
- [x] Q1 為何不要整站都用 div／`article` 跟 `class` 差在哪
- [x] Q2 手機優先要做哪些設計
- [x] Q3 為何 CSS 要用相對路徑 `css/style.css`

### Q1
- Prompt: 為什麼不要整個網站都用 div？`article class="card"` 裡哪個是語意、哪個是樣式？
- AI 建議摘要: `article` 表示可獨立理解的內容區塊；`class="card"` 只是給 CSS 用的名字。語意與外觀要分開。
- 我驗證的方法: 對照自己的 `index.html` 與 `style.css` 的 `.card`。
- 最後採用: 結構用語意標籤，樣式用 class。

### Q2
- Prompt: 手機優先要做什麼？跟桌面先做好再縮小有何不同？
- AI 建議摘要: 先假設窄螢幕與單手操作：viewport、單欄、大按鈕、底欄、內容區避開固定導覽。
- 我驗證的方法: 用瀏覽器手機寬度查看總覽與底欄是否好點、會不會被擋住。
- 最後採用: 多頁一任務 + 底部 nav + 全寬主按鈕。

### Q3
- Prompt: 為什麼 link 要用 `css/style.css` 而不是 `/css/style.css`？
- AI 建議摘要: 絕對路徑 `/css/...` 在 IIS 子路徑（學號目錄）會指到網站根目錄而 404；相對路徑跟著目前頁面走。
- 我驗證的方法: 看 Network 裡 CSS 是否 200；對照講義 IIS 常見問題。
- 最後採用: 全部相對路徑引用 CSS。

## 4. Web Concept of the Week
HTML 管結構與語意，CSS 管外觀。

## 5. Debugging Record
- Problem: 
- Fix: 

## 6. Security Check
- 足部影像屬健康相關資料，不隨意公開或 commit
- 頁面有免責：不能取代醫療診斷
- 前端不放密碼／API key

## 7. Reflection (反思)
本週必備觀念：語意 HTML、`class` 只負責樣式、手機優先、相對路徑。
- 如果下次自己做，我會: 先定資訊架構（幾頁、導覽），再寫 HTML，最後才調 CSS。

---
# W04
## 1. 本週 Project Goal
足印掃描可以選照片、在圖上點四點，而且大圖在電腦寬螢幕也不會跑出欄外。

## 2. 本週完成
- [x] `scan.html` 上傳後在瀏覽器顯示，並在照片上點四點
- [x] `css/style.css` 把照片限制在中間那欄

## 3. 問 AI 的三個重要問題（本週一定要會）
- [x] Q1 上傳怎麼發生
- [x] Q2 點的是照片還是上面那層
- [x] Q3 Chrome 和 Cursor 畫面為何不同

### Q1
- Prompt: 上傳怎麼發生？照片有沒有送到後端？
- AI 建議摘要: 沒有送到後端，只留在瀏覽器。選到檔之後用 `URL.createObjectURL` 做出暫時網址，再交給 `<img>`。選檔的 `<input type="file">` 用 `display: none` 藏起來，虛線框用 `label` 去打開它。
- 我驗證的方法: 選一張圖，看 Network 沒有把照片 POST 出去，頁面上還是看得到圖。
- 最後採用: 先不開 API，點選和算比值都在前端做。

### Q2
- Prompt: 使用者點下去的是 `<img>` 本身嗎？
- AI 建議摘要: 點的是蓋在照片上面那層 SVG，不是照片本身。點的位置要換算成原圖像素再存，縮小顯示時線才對得準。
- 我驗證的方法: 對照 `scan.html` 裡的 `#overlay`，以及 `style.css` 裡 SVG `position: absolute` 蓋滿圖片。
- 最後採用: 點 SVG，線也畫在 SVG 上。

### Q3
- Prompt: Chrome 和 Cursor 內建瀏覽器畫面不一樣，是瀏覽器不同嗎？
- AI 建議摘要: 不是瀏覽器不同。Chrome 開的是學校網址，Cursor 開的是本機 `127.0.0.1`。學校那邊當時還在吃舊的 CSS，所以「選擇檔案」還在、圖也撐出去。
- 我驗證的方法: 對網址。本機那頁正常；學校那頁強制重新整理後才跟上。
- 最後採用: 改完用 Ctrl+Shift+R，不要只看舊畫面。

## 4. Web Concept of the Week
照片要限制在容器裡：`.app` 用 `max-width: 28rem` 收成一欄，`.content` 加 `min-width: 0`，圖片 `width: 100%`、`height: auto`。

## 5. Debugging Record
- Problem: 電腦版圖片邊邊超出白欄，選圖框在圖出來後還在。
- Error / symptom: 照片以原始寬度往右撐出；「選擇檔案」還疊在畫面上。
- Root cause: flex 子元素預設不會比內容更窄，大圖就把欄撐破。檔案輸入沒有 `display: none`。
- How I found it: 本機改完正常，學校網頁仍舊，對過 CSS 才發現 Chrome 快取舊檔。
- Fix: `min-width: 0`、圖片 `max-width: 100%`，選圖框在有圖之後藏起來。

## 6. Security Check
- 足印照片這週只留在瀏覽器，沒有上傳、也沒有進資料庫。
- 頁面仍僅供居家參考，不能取代醫療診斷。

## 7. Reflection (反思)
大圖會把欄位撐破，要先把寬度限制在容器裡。兩個畫面不一樣時，先看網址和 CSS 有沒有更新，不要先怪瀏覽器。
- 如果下次自己做，我會: 先問要動哪些檔、為何，確認完再改。

---
# W05
## 1. 本週 Project Goal
學會用 Event → Function → DOM 看懂前端互動；把掃描頁腳本拆到 `js/scan.js`，並完成一個手機取向的互動（點擊展開評估結果）。

## 2. 本週完成
- [x] 將 `scan.html` 內嵌 script 獨立為 `js/scan.js`（相對路徑引入）
- [x] FastAPI 靜態白名單允許 `.js` / `js/`
- [x] 手機取向互動：點綠色區塊展開／收合評估資訊（E. 自訂 interaction）
- [x] 深色運動風主題與切角按鈕（視覺調整，另 commit）

## 3. 問 AI 的三個重要問題（本週一定要會）
- [x] Q1 點「前往運動」為何不能跟展開結果綁在同一個 click？
- [x] Q2 畫標記點為何一定要用 SVG 的 createElementNS，不能普通 createElement？
- [ ] Q3 點綠色按鈕後，Event → Function → DOM → UI 各自發生什麼？（待補）

### Q1
- Prompt:
若整張 `#result` 都綁 click 來 toggle，使用者點「前往運動」`<a class="btn">` 時，事件會怎麼傳？`event.target.closest("a.btn")` 是在擋什麼？和 `stopPropagation()` 差在哪？足弓掃描頁為什麼最後改成只聽 `#result-toggle`？
- AI 建議摘要:
click 會從被點的元素往上「冒泡」到祖先。若父層也有 listener，點連結可能先觸發連結，冒泡到 `#result` 又觸發 toggle，造成跳頁與收合同時亂掉。`closest("a.btn")` 是在 handler 裡判斷「這次點的是不是按鈕連結」，是就 `return` 不 toggle。`stopPropagation()` 是阻止事件繼續往上冒泡，會影響其他 listener；我們只要「連結不要 toggle」，用 `closest` + return 較精準。改成只聽 `#result-toggle` 等於縮小監聽範圍，連結不在按鈕上，不必再擋冒泡。
- 我驗證的方法:
對照 `scan.js` 的 `resultToggle.addEventListener("click", …)`；在結果卡展開後分別點綠色區塊與「依建議前往運動」，確認只有前者 toggle、後者正常換頁。
- 最後我採用 / 修改 / 拒絕了什麼:
採用專用 `#result-toggle` + 必要時可用 `closest` 防誤觸；未在連結上濫用 `stopPropagation()`。

### Q2
- Prompt:
`scan.js` 畫圓點為什麼用 `createElementNS("http://www.w3.org/2000/svg", "circle")`，不能 `createElement("circle")`？`render()` 裡 `overlay.innerHTML = ""` 再重畫，和只刪最後一個點有什麼差？
- AI 建議摘要:
`#overlay` 是 SVG 容器，子元素必須是 SVG 命名空間的節點；用 HTML 的 `createElement("circle")` 常無法正確當 SVG 圓形顯示。`innerHTML = ""` 是每次依 `points` 陣列「整批重畫」，撤銷、重設、點數變少時，舊線舊點不會殘留；若只 pop 一個 DOM 節點，要自己維護「第幾點對第幾個元素、線何時刪」，容易和 `points` 不同步。
- 我驗證的方法:
讀 `render()` 中 `overlay.innerHTML = ""` 與 `points.forEach` 畫 circle；試「撤銷上一點」「重新標記」，確認圖上點線與點數一致。
- 最後我採用 / 修改 / 拒絕了什麼:
採用「狀態在 `points`、畫面每次 render 重畫」；不改成只 patch 最後一個 DOM 節點。

### Q3
- Prompt:
（自行撰寫：例如「請用 Event → Function → DOM → UI 解釋點 `#result-toggle` 展開評估結果」）
- AI 建議摘要:
（填你的理解或 AI 回覆摘要）
- 我驗證的方法:
（填：DevTools、實際 tap、對照 `toggleResultDetail`）
- 最後我採用 / 修改 / 拒絕了什麼:
（填）

## 4. Web Concept of the Week
前端互動鏈：`Event → Function → DOM Change → UI`。  
`addEventListener` 負責把事件接到函式；`getElementById` 先抓住 HTML 元素；`hidden` / `classList` / `textContent` 負責改畫面。

## 5. Debugging Record
- Problem: 四點完成後，數字／判定還沒點就顯示；展開指引也不夠明顯。
- Error / symptom: 使用者覺得「還沒點就有資訊」；不知道要點哪裡。
- Root cause: 初版只藏 `#out-note`，meta 列仍外露；提示只是一行小字，不像可點按鈕。
- How I found it: 自己用手機流程走一遍，對照 Expected UI。
- Fix: 把數字包進 `#result-detail` 預設 `hidden`；改成綠色大按鈕 `#result-toggle`，並更新步驟列提示文字。

## 6. Security Check
- 足印圖仍只在瀏覽器，未上傳、未進資料庫。
- 前端 JS 無密碼／API key。
- 評估僅供居家參考，不能取代醫療診斷。

## 7. Reflection (反思)
- 本週重點不是背 API，而是能說清：誰被點、呼叫哪個函式、改哪個 DOM。
- Esc 關閉不適合手機優先，改做點擊展開較合理。
- 如果下次自己做，我會: 先寫 Event／Function／DOM／Expected UI，再讓 AI 改；改完用五題 Review。

---

# W08
## 1. 本週 Project Goal
用上課的表單／驗證／XSS 觀念做個人設定：只改 `display_name`，不改 Google OAuth 欄位。

## 2. 本週完成
- [x] `settings.html` 表單；`settings.js` 驗證＋`preventDefault`；錯誤用 `textContent`
- [x] 頂欄 `auth.js` 優先顯示 `display_name`
- [x] 對應後端 `PATCH /api/auth/me`（Pydantic 再驗）；Google 的 name／email／picture 唯讀

## 3. 問 AI 的重要問題
- [x] Q1 哪一邊驗證被繞過會怎樣？
- [x] Q2 有 HTML required 為何還要 JS？
- [x] Q3 innerHTML 跟 textContent 差在哪？
- [x] Q4 為什麼前端驗證不能取代後端？
- [x] Q5 後端驗證過就不會 XSS 嗎？
- [x] Q6 AI 程式怎麼檢查 XSS？
- [x] Q7 為什麼 form 還寫 novalidate？
- [x] Q8 頭貼用 img src＝Google URL，算 XSS 嗎？

### Q1
- Prompt:
個人設定有 HTML required、JS 驗證、後端 Pydantic。哪一邊被繞過會怎樣？資料還安全嗎？
- AI 建議摘要:
HTML／JS 被繞過（改 DOM、curl、關 JS）只少了瀏覽器提示，請求仍打得到 API。後端再擋長度／格式，不合規就不寫 DB。若後端沒驗，髒資料會入庫。三層裡**後端才是資料防線**；前面是 UX。
- 我驗證的方法:
`settings.js` 有 `validateDisplayName`；後端 `MemberProfileUpdate` 有 `min_length=2`。想像 curl 送 1 字名稱應 422。
- 最後我採用 / 修改 / 拒絕了什麼:
三層都留；不靠「使用者不會開 DevTools」。

### Q2
- Prompt:
為什麼 HTML 已經有 required／minlength，還需要 JavaScript 驗證？
- AI 建議摘要:
HTML 驗證便宜但訊息死板、易被改 DOM 跳過。JS 可 trim、自訂錯誤文案、欄位下方提示，並 `preventDefault` 避免整頁重載。JS 仍可被關，所以還要後端。
- 我驗證的方法:
設定頁錯誤顯示在 `#name-error`，不用 alert；送出用 `submit`＋`preventDefault`。
- 最後我採用 / 修改 / 拒絕了什麼:
HTML 基本約束＋JS 友善訊息；兩者並存。

### Q3
- Prompt:
`innerHTML` 跟 `textContent` 有什麼差異？顯示顯示名稱或錯誤時該用哪個？
- AI 建議摘要:
`innerHTML` 把字串當 HTML 解析，可能執行腳本（XSS）。`textContent` 當純文字，標籤不會執行。顯示使用者或 API 回來的字，優先 `textContent`。
- 我驗證的方法:
`settings.js` 的 `setNameError`／`setFormMessage`、`auth.js` 的名字都用 `textContent`。
- 最後我採用 / 修改 / 拒絕了什麼:
拒絕用 `innerHTML` 拼名稱或錯誤訊息。

### Q4
- Prompt:
為什麼前端驗證不能取代後端驗證？
- AI 建議摘要:
攻擊者可以不跑我的網頁，直接打 `PATCH /api/auth/me`。前端只服務正常 UI；凡寫入 DB 的規則後端一定要再驗。
- 我驗證的方法:
對照講義 Task4；後端有 Pydantic，前端再短也不算唯一關卡。
- 最後我採用 / 修改 / 拒絕了什麼:
前後端都驗；不把安全押在瀏覽器。

### Q5
- Prompt:
如果資料已經過後端驗證，是不是就一定不會發生 XSS？
- AI 建議摘要:
不一定。後端多半管格式／長度，不管「顯示時安不安全」。存進 DB 的字若再用 `innerHTML` 塞回頁面，仍可能 XSS。要驗證＋安全輸出（textContent／跳脫）。
- 我驗證的方法:
頂欄與設定頁都用 textContent 顯示 `display_name`。
- 最後我採用 / 修改 / 拒絕了什麼:
採用「後端驗資料、前端純文字顯示」。

### Q6
- Prompt:
AI 產生的程式碼應如何檢查是否存在 XSS 風險？
- AI 建議摘要:
搜 `innerHTML`／`document.write`／把字串拼進 HTML；看資料是不是使用者或 API；改成 textContent 或 createElement；用怪字串（含 `<`、`onerror`）測一次畫面會不會執行。
- 我驗證的方法:
檢查 `settings.js`、`auth.js` 無 innerHTML 顯示使用者輸入。
- 最後我採用 / 修改 / 拒絕了什麼:
採用人工掃過再留在專案裡。

### Q7
- Prompt:
我的 `<form>` 為什麼還加 `novalidate`？HTML 不是已經有 required 了嗎？
- AI 建議摘要:
`novalidate` 關掉瀏覽器內建泡泡提示，改由自己的 JS 顯示欄位下方錯誤（符合講義「不要只用 alert／要自訂訊息」）。不是不要驗證，是**改成我們控制驗證 UX**；後端照樣要驗。
- 我驗證的方法:
`settings.html` 有 `novalidate`；錯誤走 `#name-error`。
- 最後我採用 / 修改 / 拒絕了什麼:
採用 novalidate＋JS 錯誤區；保留 input 的 required／minlength 當語意提示。

### Q8
- Prompt:
頭貼用 `<img src="Google 的 picture URL">`，算不算 XSS？跟把同一個字串丟進 innerHTML 差在哪？
- AI 建議摘要:
`img.src` 設的是資源網址，瀏覽器去載圖片，一般不會把 URL 當 HTML／JS 執行，風險類型不同（比較像惡意圖床、隱私追蹤，不是經典 DOM XSS）。若把 URL 或任意字串用 innerHTML 包成 HTML，才容易變成可執行標記。Google 大頭貼 URL 通常可當圖；仍不要把不可信字串當 HTML 插入。
- 我驗證的方法:
`settings.js`／`auth.js` 用 `img.src = member.picture`，沒用 innerHTML 包 picture。
- 最後我採用 / 修改 / 拒絕了什麼:
採用 img.src；頭貼唯讀、不讓使用者上傳任意 HTML。

## 4. Web Concept of the Week
```text
HTML 結構 → JS 驗證＋preventDefault → fetch PATCH
顯示用 textContent；寫入靠後端再驗
display_name 自訂；name/email/picture 仍屬 Google
```

## 5. Debugging Record
- Problem: 講義是註冊表（含密碼），專案是 Google 登入
- Root cause: 產品身分模型不同
- Fix: 同一套表單／驗證／XSS 精神，改做「已登入改顯示名稱」

## 6. Security Check
- 不改 OAuth 身分欄位；只送 `display_name`
- 前端可繞過 ≠ 後端可繞過
- 驗證過的字仍禁止 innerHTML 顯示

## 7. Reflection (反思)
講義註冊表精神套在個人設定；XSS 關鍵是輸出方式，不只輸入驗證。
- 下次: 若老師要看 curl 繞過 demo，補一筆 422 到 web.md。

---

# W09
## 1. 本週 Project Goal
搞清楚 Authentication（你是誰）跟 Authorization（你能看什麼）：已登入不等于可以改 URL 參數看別人的資料。

## 2. 本週完成
- [x] 延續 Google OAuth＋本系統 JWT cookie；受保護 API 用 `get_current_member`
- [x] 掃描足印查詢／預覽／確認以 JWT 的 `mid` 過濾，不單信路徑上的 `fid`

## 3. 問 AI 的重要問題
- [x] Q1 把 API 的參數改成別人的，為什麼看不到？

### Q1
- Prompt:
學生已經登入，把 API 路徑上的 id（例如別人的足印 `fid`）改掉，為什麼不應該看得到別人的資料？
- AI 建議摘要:
登入只做 **Authentication**（確認你是誰、JWT 有效）。能不能看某一筆資料是 **Authorization**：後端要用 token 裡的會員身分去查，SQL 帶上 `mid`（或同等擁有者條件），不能只信任 URL 裡的數字。使用者改參數若仍只 `WHERE fid = %s`、不比對擁有者，就會變成越權。正確做法是 `WHERE fid = %s AND mid = %s`；對不到就 404／403，前端改網址也沒用。
- 我驗證的方法:
`GET /api/scan/footprints/{fid}` 走 `get_footprint(fid, member["id"])`；別人的 `fid` 對自己的 `mid` 查不到就 404。教學目錄的 `cid`／`oid` 是共用教材、不是「別人的私有成績」，登入後大家看得到同一份屬正常；私有資料要以掃描這類有 `mid` 的資源為準。
- 最後我採用 / 修改 / 拒絕了什麼:
採用「JWT 認人＋查詢綁 mid」；拒絕「有登入就可以用任意 id 讀資料」。

## 4. Web Concept of the Week
```text
Authentication：你是誰（OAuth → 本系統 JWT）
Authorization：這筆資料是不是你的（SQL 用 mid，不只信 URL）
改參數 ≠ 越權成功；後端沒檢查才會漏
```

## 5. Debugging Record
- Problem: 容易以為「有登入＝什麼 id 都能打」
- Root cause: 搞混身分驗證與資源授權
- Fix: 對私有資源一律用 current member 再查

## 6. Security Check
- 受保護路由要 JWT；私有列要 `mid` 條件
- 404 可比 403 少洩漏「這筆 id 存在但不是你的」（實務常見）

## 7. Reflection (反思)
W09 這題重點：通行證證明身份，不自動等於資料存取權。
- 下次: 若 notes 也變個人化，同樣要綁 mid，不能只信 note id。

---

# W10
## 1. 本週 Project Goal
搞懂登入狀態到底「活」在哪：Cookie 為什麼會跟著 Request 走、sessionStorage 又為什麼常常「換個分頁就沒了」。

## 2. 本週完成
- [x] Task 1：`storage.html` + `js/storage-lab.js`（暱稱分別存三種儲存）
- [ ] 對照自己站的 `access_token`（HttpOnly）與運動偵測的 `sessionStorage.exercise_detect`
- [ ] 用 DevTools Application／Network 看清楚「有沒有被送出」跟「誰讀得到」（Task 2）

## 3. 問 AI 的重要問題
- [x] Q1 登入成功卻一直像沒登入，401 到底還能壞在哪？
- [x] Q2 中鍵開新分頁後 sessionStorage 怎麼不見了？

### Q1
- Prompt:
我 Google 明明登完了、感覺 callback 也有跳回來，可是右上角還是「登入」，`auth.js` 的 `loadAccount()` 打 `GET /api/auth/me` 一直 401。  
講義說登入成功會種 JWT cookie，那為什麼瀏覽器還是認不得我？  
我不太想先怪 Google——假設 OAuth 真的走完了，**不是 Google 壞掉**的話，還可能是哪三件事？  
（我連 `credentials`、Path、Secure、會不會根本沒帶到 cookie 都有點混在一起…）

- AI 建議摘要:
OAuth 成功只代表「Google 認完人、callback 有跑」；站內有沒有登入，要看瀏覽器下一次打 `/api/auth/me` 時**有沒有把 JWT cookie 送出去**。不是 Google 壞掉時，常見還有這三類：
1. **`fetch` 沒帶 cookie**：預設 `credentials` 是 `same-origin` 才會送同站 cookie；漏寫、或誤設成 `omit`，Network 裡 Request Headers 就沒有 `Cookie: access_token=…`，後端當然 401。
2. **Cookie 屬性對不上目前網址**：`Secure` 的 cookie 只走 HTTPS；本機用 `http://127.0.0.1`、或 demo 用 HTTPS，`.env`／`.env.docker` 的 `AUTH_COOKIE_SECURE` 設錯就會「callback 成功、之後請求沒 cookie」。`Path` 也要對：種在 `/` 才能被 `/api/...` 帶到；種在子路徑卻打另一條路徑，一樣送不出去。
3. **看起來像登入失敗，其實是別層**：例如登出時 `delete_cookie` 的 `secure`／`httponly`／`samesite`／`path` 和當初 `set_cookie` 不一致，瀏覽器刪不掉舊 cookie，或 LIFF 又自動登回；或瀏覽器拿了**快取的舊 HTML／JS**（登入 303 轉回首頁時尤其容易），畫面還停在「登入」按鈕，讓人以為沒登入。要先在 Application → Cookies 與 Network → `/api/auth/me` 確認 cookie **有沒有、有沒有被送出**，再怪前端 UI。

- 我驗證的方法:
1. DevTools → Application → Cookies：看 `access_token` 是否存在、`HttpOnly`／`Secure`／`Path=/`／`SameSite=Lax` 是否與後端 `set_cookie` 一致。  
2. Network → `GET /api/auth/me`：Request Headers 有沒有 `Cookie`；沒有就是 credentials／屬性問題，有 cookie 仍 401 才查 JWT／DB。  
3. 對照 `auth.js`／`liff-boot.js` 的 `fetch(..., { credentials: "same-origin" })`，以及 `AUTH_COOKIE_SECURE` 在本機與 demo 是否分別合理。  
4. 登出後看 Set-Cookie 是否真的清掉（本站曾因 `delete_cookie` 沒帶 `secure=True` 而清不掉 Secure cookie）。

- 最後我採用 / 修改 / 拒絕了什麼:
採用「登入狀態以 HttpOnly JWT cookie + 每次 API 帶 credentials 為準」；`loadAccount`／受保護 API 都用 `credentials: "same-origin"`。登出要刪 cookie 時屬性與種 cookie 時一致。拒絕把登入態塞進 `localStorage`／`sessionStorage` 假裝已登入；也拒絕一看到 401 就先怪 Google。

### Q2
- Prompt:
運動偵測那邊不是先 `sessionStorage.setItem("exercise_detect", …)` 再 `location.href = "scan"` 嗎？同一分頁這樣跳我好像看得到。  
可是我在 scan 用滑鼠**中鍵**再開一個 scan 分頁，新分頁怎麼就像沒這筆資料？  
sessionStorage 的「範圍」到底是什麼？跟 Cookie 會自動跟著同站 Request 走，差在哪？  
我是不是一直以為「同一個網站＝同一個儲存」，所以才會覺得怪怪的？

- AI 建議摘要:
「同一個網站」≠「同一個瀏覽器儲存桶」。  
- **Cookie（符合 Path／Secure／SameSite）**：同站後續 Request 會由瀏覽器**自動附上**（`fetch` 還要允許 credentials）。它跟「哪個分頁打開」無關，跟「這次 HTTP 請求打哪個網址」有關。登入用的 `access_token` 就是這條路。  
- **sessionStorage**：綁的是**這個分頁（這個 top-level browsing context）**，不是整個網域共用。同一分頁裡 `location.href` 換到同站另一頁，sessionStorage **還在**，所以 `setItem` 再跳 `scan` 看得到。用**中鍵**（或右鍵「在新分頁開啟」）開出的是**另一個**分頁，通常是**另一份空的** sessionStorage，讀不到原分頁寫的 `exercise_detect`——這是規格，不是 bug。  
`localStorage` 才是同源各分頁大致共用；但登入憑證仍不該放那裡（XSS 一抓就走）。講義的 `storage.html` 就是用來對照這三種「寫進去之後誰還看得到」。

- 我驗證的方法:
1. 開 `storage.html`：同一暱稱寫入 local／session／Cookie；同一分頁重新整理 → 三者都在；**中鍵再開一個** `storage.html` → session 常是空的，local 與 Cookie 還在。  
2. Application 面板分別看 Session Storage、Local Storage、Cookies，確認「分頁 A／分頁 B」是否各有一份 session。  
3. 站上：`scan.js` 仍會讀 `sessionStorage.exercise_detect`（從菜單帶標題的舊路徑）；踮腳流程改用 `sessionStorage` 記 `heel_job_id`。同一分頁內跳頁可續跑；新開分頁要重來或改從 API／cookie 認人——對照「暫存導頁狀態」vs「登入憑證」該放哪。

- 最後我採用 / 修改 / 拒絕了什麼:
採用：跨 Request 的身分用 Cookie；只在「同一個分頁內接力」的提示／草稿用 sessionStorage。拒絕假設「同站任何分頁都看得到 sessionStorage」。中鍵開新分頁看不到 `exercise_detect` 視為預期行為，不當成掃描 API 壞掉。

## 4. Web Concept of the Week
```text
Cookie：同站 Request 可自動附帶（還要 credentials／Secure／Path 對）→ 適合登入態
sessionStorage：跟「這個分頁」走，同頁跳轉還在，中鍵新分頁通常沒有
localStorage：同源分頁大致共用，但不適合放 token
「同一個網站」≠「同一份前端儲存」
```

## 5. Debugging Record
- Problem: Google 登完／callback 有回來，但 `/api/auth/me` 401、右上角仍像沒登入；或同站換分頁後 sessionStorage「消失」。
- Root cause: 前者是 cookie 沒被送出或屬性／快取誤導；後者是把 sessionStorage 誤當成全站共用。
- Fix: 用 Application + Network 對 cookie 與 Request Headers；登入用 HttpOnly cookie；分頁草稿才用 sessionStorage，並接受新分頁要重帶狀態。

## 6. Security Check
- 登入憑證不該靠 sessionStorage／localStorage 硬撐「看起來有登入」
- HttpOnly cookie 仍要確認真的有被 Request 帶上（credentials／Secure／Path）

## 7. Reflection (反思)
W10：身分靠「每次請求有沒有帶對的 cookie」；導頁草稿靠「還是不是同一個分頁」。  
中鍵開新分頁、登出清不掉 Secure cookie、登入後仍顯示舊畫面，都是「儲存／快取範圍」搞錯，不是 Google 沒登成功。  
- 下次: 改 UI 後留意登入轉址是否吃到舊 HTML；清 cookie 時屬性要和 set 時一致。

---

# W11–W15
## 1. 這段期間 Project Goal
站能跑之後，把瀏覽器與 IIS 的「看不見規則」補齊：登出真的清 cookie、登入別吃到舊 HTML、對外 rewrite 別整站陪葬；相對路徑、快取語意、SPA 中鍵開分頁；以及 LIFF WebView 的 cookie 範圍。  
（W11～W15 相關題都收在這一區，不另開 `# W13` 等週次標題。）

## 2. 完成
- [x] 登出 `delete_cookie` 與種 cookie 時 `Secure`／`HttpOnly`／`SameSite`／`Path` 對齊
- [x] 靜態 `Cache-Control: no-cache`；登入落地 `?login=`；資產可加 `?v=`
- [x] IIS `Frontend` rewriteMap 刪掉重複的 `s115321503`
- [x] 站內 API 用相對路徑 `api/...`
- [x] 能說明 `no-cache` 與 304／`no-store` 的差別
- [x] 理解 `data-spa` 左鍵 vs 中鍵新分頁，以及和 sessionStorage／Cookie 的關係
- [x] 搞清 LIFF WebView 的 cookie 與一般分頁不同

## 3. 問 AI 的重要問題
- [x] Q1 登出為什麼沒反應？delete_cookie 要帶哪些屬性？
- [x] Q2 登入 303 回來為什麼還是舊畫面，重刷才好？
- [x] Q3 IIS rewriteMap 同一個學號寫兩行，為什麼整站都 500？
- [x] Q4 相對 `api/` 與絕對 `/api/` 在 demo 子路徑下差在哪？
- [x] Q5 `no-cache` 還會 304，到底有沒有省流量？跟 `no-store` 差在哪？
- [x] Q6 `data-spa` 連結中鍵開新分頁，走 SPA 還是整頁？跟 sessionStorage 怎麼串？
- [x] Q7 LIFF 裡 `credentials`／cookie 跟一般分頁一樣嗎？

### Q1
- Prompt:
按登出沒反應，為什麼？後端明明有 `POST /api/auth/logout`，重整後右上角還是登入中。  
`delete_cookie` 要帶哪些屬性，才清得掉 Secure 的 `access_token`？跟當初 `set_cookie` 有什麼關係？

- AI 建議摘要:
瀏覽器刪 cookie 時要比對 **name + Path + Secure + HttpOnly + SameSite**（實務上常跟 set 時一致才刪得到）。本站種 cookie 時 `AUTH_COOKIE_SECURE=true`（demo HTTPS），若 logout 只寫 `delete_cookie(COOKIE_NAME, path="/")` 少了 `secure=True`，Secure 的那顆會留著，下一次 `GET /api/auth/me` 仍帶 JWT，看起來就像登出無效。另外若 LIFF 進站又自動換 token，也會「剛登出又登回來」——那是另一條線，要先確認 cookie 有沒有真的被清掉。

- 我驗證的方法:
1. Network → logout 的 Response `Set-Cookie`：應有 `access_token=`、`Max-Age=0`，且含 `Secure`／`HttpOnly`／`Path=/`／`SameSite=lax`。  
2. Application → Cookies：logout 後 `access_token` 應消失。  
3. 再打 `/api/auth/me` 應 401；若 cookie 已無卻仍像登入，才查 LIFF／前端狀態。

- 最後我採用 / 修改 / 拒絕了什麼:
採用與 `set_cookie` 相同屬性做 `delete_cookie`。拒絕只傳 name＋path 就當登出完成；也拒絕把「登出又被 LINE 登回」跟「cookie 根本沒刪掉」混成同一個 bug。

### Q2
- Prompt:
Google 明明登完、303 有跳回 `/s115321503/`，為什麼還看到「示意折線（尚未接資料庫）」那種舊總覽，手動重刷才變成新版 CSI 圖？  
這跟 Cache-Control、導向、JS／CSS 快取各有什麼關係？`?login=時間戳` 跟 `style.css?v=…` 又在擋哪一層？

- AI 建議摘要:
OAuth 成功後的 **303 導向**常被瀏覽器當成可復用舊文件的導覽：若先前快取過沒有 `Cache-Control` 的 `index.html`，就直接拿出舊 HTML（還寫著示意折線），不是後端又吐舊檔。硬重新整理會向伺服器再驗證，才看到新 markup。  
分層處理：（1）靜態 HTML／JS／CSS 回 `Cache-Control: no-cache`，每次先問 ETag，改過才重抓；（2）登入落地 URL 加一次性 `?login=…`，讓「這次導向」跟快取鍵裡的舊 `/` 不同，必打網路；（3）HTML 裡腳本／樣式加 `?v=`，避免「新 index 配到舊 router.js」。前端 boot 再把 `login` 參數從網址列拿掉，使用者最後仍看到乾淨路徑。

- 我驗證的方法:
1. `curl -D -` 看 `/`、`/js/router.js` 是否有 `cache-control: no-cache`。  
2. 帶 `/?login=…` 進站：文件應是新版（有 `csi-chart`），之後 pathname 變回 `/` 或 `/s115321503/`。  
3. 對照登入前快取的舊頁字串「示意折線」是否還出現在未硬刷的導向結果（修前會、修後不應）。

- 最後我採用 / 修改 / 拒絕了什麼:
採用 no-cache＋登入 `?login=`＋資產版本號。拒絕把「請使用者每次 Ctrl+Shift+R」當正式解法；也拒絕為了省事全站改 `no-store`（本站用 no-cache 即可，細節見 Q5）。

### Q3
- Prompt:
demo 站 `web.config` 的 `Frontend` rewriteMap 裡，`s115321503` 出現兩次之後，為什麼連別的學號、甚至不存在的路徑都回 `500 URL Rewrite Module Error`？  
這跟我本機 `:7777` 服務是否正常有什麼關係？要怎麼查、怎麼修才不會整站陪葬？

- AI 建議摘要:
URL Rewrite 的 **rewriteMap key 必須唯一**。重複 key 時，模組載入／套用整份 rewrite 設定失敗，於是**所有**走這些規則的請求都 500，不是「只有你的那一條轉錯」。本機 `http://校內IP:7777` 可以仍是 200——問題在 IIS，不在 FastAPI。  
查法：對外多條 URL 皆 500 且標題含 URL Rewrite → 先疑設定；在 IIS 主機用腳本／UI 找重複 key；對到最近改過的 `C:\inetpub\wwwroot\web.config`。修法：刪掉多餘那一行（保留正確 IP:port），不要急著整份還原更舊的 `CFGHISTORY`（可能回退別人的項目）。之後加項目用 IIS「新增對應項目」或先檢查再存檔，比手貼 XML 安全。

- 我驗證的方法:
1. 本機 health 200、公開 `/s115321503/` 與其他 path 皆 500 Rewrite。  
2. PowerShell 讀實際 `web.config`：`Frontend 重複 key: s115321503`。  
3. 刪一行後公開 `/s115321503/api/health` 變 200；表上無 key 的路徑變回一般 404 而非 500。

- 最後我採用 / 修改 / 拒絕了什麼:
採用刪重複 key、先備份再改。拒絕在設定已壞時繼續手加 `/115321503` 第二條入口；拒絕未確認就整份蓋回上個月的 history。

### Q4
- Prompt:
頁面在 `https://demo.../s115321503/menu` 時，前端寫 `fetch("api/auth/me")`（相對）為什麼對，寫成 `fetch("/api/auth/me")`（絕對，從網域根開始）在 demo 就容易打錯地方、IIS 接不住？  
本機 `http://127.0.0.1:7777/menu` 為什麼兩種有時都「看起來能用」？這跟 `ROOT_PATH`、IIS 只轉 `s學號/*` 有什麼關係？

- AI 建議摘要:
瀏覽器解析 URL 時：**以 `/` 開頭的路徑是「網域根」**，不是「目前這份 SPA 的部署前綴」。在 demo，站台根是 `demo.wke.../`，學生應用掛在 `/s115321503/`；`/api/auth/me` 會變成 `https://demo.../api/auth/me`，通常**不在**你的 rewrite 規則裡，所以 404／別人家的站／IIS 沒轉到你的 7777。  
相對路徑 `api/auth/me` 會接在「目前文件的目錄」後面：文件是 `.../s115321503/menu` 時，解析成 `.../s115321503/api/auth/me`，剛好進你的 Virtual Directory／rewriteMap。  
本機若服務就掛在網域根 `:7777/`，`/api/...` 與 `api/...` 常都會打到同一支 API，所以本機測不出 demo 的坑。`ROOT_PATH` 影響後端**產生**對外連結（例如 OAuth redirect、OpenAPI），**不能**自動改寫你在 JS 字串裡寫死的 `/api`。

- 我驗證的方法:
1. 在 demo 已登入頁開 Console：對比 `new URL("api/auth/me", location.href).href` 與 `new URL("/api/auth/me", location.href).href`。  
2. Network 看實際請求 URL 是否含 `/s115321503/`。  
3. 本機根路徑再比一次，確認本機遮住了前綴問題。

- 最後我採用 / 修改 / 拒絕了什麼:
採用前端 API 一律相對 `api/...`（必要時靠 `<base href>` 如 LIFF）。拒絕在 SPA 裡寫死 `/api/...` 當「到處都能用」；也不把「本機可以」當成 demo 驗證通過。

### Q5
- Prompt:
靜態檔加了 `Cache-Control: no-cache` 之後，為什麼 DevTools 還看得到 **304 Not Modified**？這樣到底有沒有省流量？  
跟 `no-store`、跟「完全不設 Cache-Control 讓瀏覽器自己猜」差在哪？登入後舊 HTML 那題（Q2）跟這個怎麼銜接？

- AI 建議摘要:
`no-cache` **不是「不要快取」**，而是「用之前必須向伺服器再驗證」。瀏覽器可以留下檔案，帶 `If-None-Match`（ETag）／`If-Modified-Since` 去問；沒改就回 **304**，body 幾乎不傳，省的是**下載內容**，不是「少一次 HTTP」。  
`no-store` 才是盡量不要存副本，每次傾向整份 200 重抓，較適合極敏感或極怕舊頁的回應，但靜態 JS／CSS 會較耗流量。  
完全不設時，瀏覽器用啟發式可能把 HTML **當可直接復用**，OAuth 303 回來就會出現 Q2 的「舊總覽」。`no-cache`＋ETag：改檔必更新，沒改走 304。

- 我驗證的方法:
1. 連續兩次請求同一 `style.css`，看第一次 200、第二次是否 304，且有 ETag。  
2. 改一個位元組後再請求，應變回 200。  
3. 對照 Response headers 的 `cache-control`。

- 最後我採用 / 修改 / 拒絕了什麼:
採用靜態資源 `no-cache`（可 304）。拒絕誤以為 no-cache＝每次都下載全文；敏感導向另用 `?login=` 換 URL，而不是全站只靠 `no-store`。

### Q6
- Prompt:
標了 `data-spa` 的連結，滑鼠**左鍵**會被 JS 攔截、`pushState` 切視圖；若用**中鍵**或「在新分頁開啟」，走的是 SPA 路由還是整頁載入？  
這跟 W10 sessionStorage「新分頁沒資料」如何串在一起？登入 cookie 為什麼新分頁通常還在？

- AI 建議摘要:
左鍵：`click` 可 `preventDefault`，由 `SpaRouter.navigate` 同頁切換，**同一個** browsing context，sessionStorage 仍在。  
中鍵／開啟新分頁：瀏覽器當成**開新導覽**，通常**不會**走你的 click 攔截，新分頁會用 `href` 對伺服器做一次完整文件請求，再執行整包 JS、`SpaRouter.boot()`——是「新的 SPA 實例」，不是同頁 `pushState`。  
因此：新分頁有自己的 **sessionStorage**（常是空的）；**Cookie** 仍會附在新分頁請求上，所以還是登入中，但草稿／job id 可能沒了。

- 我驗證的方法:
1. 左鍵點菜單：多半只有 API，同一份 Session Storage。  
2. 中鍵同一連結：新分頁有文件請求；Session Storage 與原分頁對照。  
3. 兩分頁的 Cookies 仍有 `access_token`（若已登入）。

- 最後我採用 / 修改 / 拒絕了什麼:
採用：跨分頁靠 cookie／伺服器；同分頁接力才用 sessionStorage。拒絕假設「有 data-spa＝所有開啟方式都是 SPA 軟導航」。

### Q7
- Prompt:
一般分頁 `fetch(..., { credentials: "same-origin" })` 能帶 cookie；LINE LIFF WebView 打同一支 API，登入態會一樣嗎？

- AI 建議摘要:
Cookie 看這次請求的網址與 Secure／Path／SameSite，加上 credentials；不是「在 LINE 裡」就自動有。WebView 也不一定跟手機 Chrome 共用 cookie；外面 Google 登過 ≠ LIFF 已登入。

- 我驗證的方法:
外部分頁 `/api/auth/me` 200；僅開 LIFF、未走 LINE 認人時可能 401。`liff-boot.js` 維持 `credentials: "same-origin"`。

- 最後我採用 / 修改 / 拒絕了什麼:
LIFF 內要自己認人／帶 cookie；拒絕假設外部分頁登入態會進 WebView。

