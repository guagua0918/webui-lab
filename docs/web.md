[GitHub](https://github.com/guagua0918/webui-lab)

# Web Programming實作教學

> **課程定位**：Web Programming · 12週漸進式實作
> **教學理念**：讓AI輔助你【學會了】，不是【學廢了】
> **完成後你會有**：一個公開網址上跑得起來的Web App，一個乾淨的GitHub repo，以及一套「用AI協作開發前端」的完整流程經驗。

---

## 環境準備（若PC Room測試成功，可略過）

- 以下項目需要**管理員權限**，請在課程開始前完成。學生端的所有步驟都在Users權限下可完成。
- 建議學生準備好Win11或Ubuntu，可用電腦教室遠端桌面連線，課程掌控度更高。

### 電腦教室預裝軟體

| 軟體                   | 版本   | 安裝方式               | 備註                      |
| -------------------- | ---- | ------------------ | ----------------------- |
| VSCode               | 最新   | System Installer   | 需admin                  |
| Git for Windows      | 2.4x | 預設安裝               | 含Git Credential Manager |
| Node.js LTS          | 22.x | MSI，選「Add to PATH」 | 需admin                  |
| Google Chrome / Edge | 最新   | —                  | 用於開發者工具                 |

> **若無法預裝Node.js**：學生可用Users權限自行安裝（見「Plan B」），但會多花15分鐘。建議還是預裝。

# W01環境與Git

## 架構說明

在寫任何一行程式碼之前，先理解你即將使用的三個工具各自負責什麼：

```
┌────────────┐   寫程式    ┌────────────┐   版本記錄   ┌────────────┐
│  VSCode    │ ─────────> │   專案資料夾 │ ─────────> │    Git     │
│  (編輯器)   │            │  (你的電腦)  │            │  (本機歷史) │
└────────────┘            └─────┬──────┘            └─────┬──────┘
                                │                          │ push
                          ┌─────▼──────┐            ┌─────▼──────┐
                          │  Node.js   │            │   GitHub   │
                          │ (執行環境)  │            │  (雲端備份) │
                          └────────────┘            └────────────┘
```

| 工具      | 它做什麼                | 沒有它會怎樣            |
| ------- | ------------------- | ----------------- |
| VSCode  | 寫程式、看錯誤、跑終端機        | 用記事本寫也行，但你會很痛苦    |
| Node.js | 讓JavaScript能在瀏覽器外執行 | 無法使用Vite、npm等現代工具 |
| Git     | 記錄每次修改，可以回到過去       | 改壞了就回不去了          |
| GitHub  | 把Git歷史備份到雲端         | 電腦壞了作業就沒了         |

## 動手做

### 1.1 確認環境

開啟VSCode → 上方選單 `Terminal` → `New Terminal`（或按 `Ctrl+``）

終端機視窗會出現在下方。輸入：

```powershell
node --version
npm --version
git --version
```

**預期輸出**（版本號可能略有不同）：

```
v22.14.0
10.9.2
git version 2.47.1.windows.1
```

三個都有版本號 → 直接跳到 1.3
有任何一個顯示「不是內部或外部命令」 → 看 1.2

### 1.2 Plan B：Users權限自行安裝Node.js

如果`node --version`失敗，用這個方法在**不需要管理員權限**的情況下安裝：

```powershell
# 1. 建立個人工具資料夾
mkdir "$env:LOCALAPPDATA\tools"
cd "$env:LOCALAPPDATA\tools"

# 2. 下載Node.js的zip版（不是msi，msi要admin）
$url = "https://nodejs.org/dist/v22.14.0/node-v22.14.0-win-x64.zip"
Invoke-WebRequest -Uri $url -OutFile node.zip

# 3. 解壓縮
Expand-Archive node.zip -DestinationPath .
Rename-Item node-v22.14.0-win-x64 node

# 4. 加入「使用者」層級的PATH（不影響其他人，不需admin）
$nodePath = "$env:LOCALAPPDATA\tools\node"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
[Environment]::SetEnvironmentVariable("Path", "$userPath;$nodePath", "User")
```

**關掉VSCode再重開**（PATH變更要重開才生效），然後重新測試`node --version`。

> **教學重點**：為什麼zip可以、msi不行？
> msi安裝程式預設寫入`C:\Program Files`，那是系統目錄，Users權限碰不得。
> zip解壓到你自己的`AppData\Local`，那是你的個人空間，完全不需要特殊權限。
> **理解權限邊界在哪，比記住指令更重要。**

### 1.3 設定Git身分

```powershell
git config --global user.name "你的姓名"
git config --global user.email "你的email@school.edu.tw"

# 確認設定成功
git config --global --list
```

> Git用這組資料標記「是誰做了這次修改」，跟GitHub帳號無關但建議一致。

### 1.4 建立專案資料夾

```powershell
# 建在你的個人文件夾（Users權限完全沒問題）
mkdir "$env:USERPROFILE\code\webui-lab"
cd "$env:USERPROFILE\code\webui-lab"
code -r .
```

> `code -r .` 的意思是「在目前視窗開啟這個資料夾」。

### 1.5 初始化Git

```powershell
git init
git branch -M main
```

### 1.6 先寫`.gitignore`（順序很重要）

在VSCode左側檔案列表按「新增檔案」圖示，建立`.gitignore`：

```gitignore
# 依賴套件 —— 這個資料夾會有上萬個檔案，絕不能進git
node_modules/

# 建置產物
dist/
build/

# 環境變數與密鑰
.env
.env.local
.env.*.local

# 編輯器與系統
.vscode/
.DS_Store
Thumbs.db

# 日誌
*.log
npm-debug.log*
```

> **⚠️ 為什麼要先寫**`.gitignore`**再寫程式？**
>
> `node_modules`動輒上萬個檔案、數百MB。一旦不小心commit進去，
> 它**永遠留在git歷史裡**——就算之後刪掉，repo體積也回不去了。
>
> **規則：**`.gitignore`**永遠是專案的第一個檔案。**

### 1.7 [建立README.md](http://建立README.md)

```markdown
# WebUI Lab

Web Programming課程實作專案。

## 學號
B11012345
```

### 建立index.html

VSCode: ! + TAB 就會產生HTML框架程式碼

Ctrl + ~ 在VSCode叫出terminal (default: powershell)

```powershell
# y同意安裝http-server
npx.cmd http-server . -p 7777 -a 0.0.0.0
```

[http://127.0.0.1:7777/](http://127.0.0.1:7777/)

http://:7777/

### 1.8 第一次commit

```powershell
git add .gitignore README.md index.html
git commit -m "0: initialize project"
```

#### git add all files

```powershell
git add .
```

### 1.9 推上GitHub

1. 到 [github.com](https://github.com) 註冊/登入
2. 右上角 `+` → `New repository`
3. Repository name填 `webui-lab`
4. **選Public**（之後要用GitHub Pages當備援部署）
5. **不要**勾選任何初始化選項（README、gitignore、license都不要勾）
6. 建立後複製指令：

```powershell
git remote add origin https://github.com/你的帳號/webui-lab.git
git push -u origin main
```

第一次push會跳出瀏覽器要你登入GitHub授權（Git Credential Manager處理，不需要admin）。

## ✅ W01檢查點

- [x] `node --version`、`npm --version`、`git --version`都有輸出
- [x] 專案資料夾建在`code`下，VSCode能開啟
- [x] `.gitignore`是第一個建立的檔案
- [x] `git log --oneline`看得到你的第一個commit
- [x] GitHub上看得到你的repo與README

## 🎯 延伸練習

1. 用`git log --oneline --graph`觀察歷史
2. 故意修改README，用`git diff`看差異，再commit
3. 查一下：`git add .` 跟 `git add -A` 有什麼差別？

## 🤝 這週怎麼問AI

```
❌ 「幫我裝Node.js」
✅ 「我在Windows 11只有Users權限，無法執行需要admin的安裝程式。
    我想安裝Node.js，請說明zip版與msi版的差異，
    以及為什麼zip版不需要管理員權限。」
```

**差別在哪**：第二種問法你會學到「權限模型」這個概念，第一種你只會拿到一串複製貼上的指令。

## 心得

- 了解github開發環境與社群運作概念
- AI coding建立基礎專案：create a basic web ui repo so that I can push to github later. start from index.html and README.md with .gitignore for web app.
- 不須強記git commands，AI可協助： commit "W01: Basic Web UI" and push to [https://github.com/](https://github.com/)/webui.git

---

# W02 — Web UI and HTML

根據專案需求思考畫面設計 ()

> Prompt: 
> Use open webui style (like chatgpt) to redesign my web framework. Use the simplest HTML and CSS so that I can understand easily.
>
> Prompt: 
> Split css from html and store in ./css so that I can keep each code file concise.

## Topics: semantic HTML tags

> 了解以下tags用法

### index.html 使用的語意化標籤

| 標籤           | 位置                               | 初學者理解                |
| ------------ | -------------------------------- | -------------------- |
| `<aside>`    | [index.html](index.html#L11)     | 主要內容旁邊的輔助內容，例如側邊欄。   |
| `<main>`     | [index.html](index.html#L31)     | 頁面的主要內容，一個頁面通常只使用一次。 |
| `<header>`   | [index.html](index.html#L32)     | 頁面或區塊的頂部內容，例如標題或選單。  |
| `<section>`  | [index.html](index.html#L38)     | 一個有主題的內容區塊，這裡是聊天區域。  |
| `<h1>`       | [index.html](index.html#L40)     | 頁面最重要的標題。            |
| `<p>`        | [index.html](index.html#L41)     | 一段文字或說明。             |
| `<form>`     | [index.html](index.html#L61)     | 使用者輸入資料的表單。          |
| `<textarea>` | [index.html](index.html#L62)     | 可以輸入多行文字的欄位。         |
| `<button>`   | [index.html](index.html#L13)     | 可以操作的按鈕，例如新增聊天或送出訊息。 |
| `<a>`        | [index.html](index.html#L21-L23) | 超連結，用來前往其他位置或頁面。     |
| `<strong>`   | [index.html](index.html#L27)     | 表示重要文字，通常會以粗體顯示。     |
| `<small>`    | [index.html](index.html#L27)     | 表示較次要或補充性的文字。        |

### 沒有特殊語意的標籤

- `<div>`：通用區塊容器，本身沒有特殊含義。
- `<span>`：行內容器，本身沒有特殊含義。

目前頁面沒有使用 `<nav>`。如果要明確表示側邊欄是網站導覽，可以將導覽按鈕放進 `<nav>` 裡。

### 為什麼要使用語意化標籤？

語意化標籤可以讓瀏覽器、搜尋引擎和螢幕閱讀器理解每個區域的用途。

例如：

- `<main>` 表示主要內容。
- `<aside>` 表示側邊內容。
- `<nav>` 表示導覽。
- `<form>` 表示表單。
- `<footer>`

即使不看 CSS，也能大致理解 HTML 的結構。

### Project Milestone

#### Problem

居家難量化扁平足、矯正動作易做錯甚至受傷

#### Target Users

兒少家長、具足弓塌陷病識感的患者、業餘跑者等想在家初步了解與正確訓練的人

#### Core Features

- 靜態足印評估
- 提踵即時回饋
- 歷史追蹤

#### Data

- 足底濕印照片
- 運動影片
- 運動照片、影片、文字說明

#### External API

需要（後期）。本階段前端先靜態示意；之後由 FastAPI 提供例如：上傳足印與評估結果、運動紀錄讀寫、（更後）動作角度分析。可沿用現有 `/api/` 前綴。

#### Security / Privacy

- 足部影像屬個人健康相關資料，不可任意公開或 commit 到 GitHub
- 僅供居家參考，不能取代醫療診斷（頁面需免責）
- 上傳與儲存需 HTTPS、權限控管；密碼／金鑰不進前端與 Git
- 避免用 innerHTML 顯示使用者內容（防 XSS）；API 需驗證與授權（後期）

#### MVP

能走完「上傳足印→看分級→看運動指引」的前端流程；計算與即時影像可後半再接

## W02 Learning Log

### AI Concept Question

```text
為什麼不應該整個網站全部用<div>？
請比較：
<div>
<section>
<article>
<nav>
<main>

用實際網頁例子解釋。
```

`<div>` 只是「盒子」，**沒有意義**。語意標籤告訴瀏覽器／輔助工具／搜尋引擎「這區是什麼」。

用「足弓小幫手」舉例：

| 標籤          | 意思       | 在你們網站              |
| ----------- | -------- | ------------------ |
| `<div>`     | 無語意容器    | 可用來排版，但不該取代整頁結構    |
| `<main>`    | 這一頁的主要內容 | 各頁中間那塊評估／運動內容      |
| `<nav>`     | 導覽       | 底部「總覽／掃描／運動…」      |
| `<section>` | 有主題的一大區  | 「歷史追蹤」「提踵練習」這類大區塊  |
| `<article>` | 可獨立理解的一塊 | 「評估結果」卡片、「教學第 1 點」 |

**為什麼重要？**  

- 螢幕閱讀器可靠 `nav` / `main` 跳轉，不會在一堆 div 裡迷路  
- 你自己維護時，看 HTML 就知道哪裡是選單、哪裡是正文  
- SEO／結構較清楚

## **正確用法：** 能語意就用語意；真的只是排版、沒有名字的包裹，再用 `<div>`。

# W03 — 從本機開發到公開部署

> **階段**：學生已完成網站demo，「**讓作品上線、公開存取**」
> **目標**：支援https，以便公開服務，或支援Line bot

---

## 📋 大綱

| 階段     | 內容                       | 時間估計    |
| ------ | ------------------------ | ------- |
| Part 1 | ASGI 概念 & uvicorn 啟動靜態網站 | ~25 min |
| Part 2 | IIS URL Rewrite 反向代理設定   | ~20 min |
| Part 3 | 學生實作 & 驗收                | ~15 min |

---

## Part 1：用 uvicorn 啟動你的靜態網站

### 1.1 什麼是 ASGI？

| 比較項目 | WSGI (傳統)                    | ASGI (新一代)                                |
| ---- | ---------------------------- | ----------------------------------------- |
| 全稱   | Web Server Gateway Interface | **Asynchronous** Server Gateway Interface |
| 特性   | 同步、一個請求佔一個 thread            | 非同步、支援高併發                                 |
| 支援協定 | HTTP only                    | HTTP + **WebSocket**                      |
| 代表框架 | Flask, Django (傳統)           | FastAPI, Starlette, Django 4+             |

> 💡 **白話說**：ASGI 就是 Python Web 應用程式與伺服器之間的「溝通規格」，uvicorn 是實作這個規格的高效能伺服器。

### 1.2 為什麼選 uvicorn？

- ⚡ 基於 `uvloop` + `httptools`，效能極佳
- 🔄 支援 `--reload` 熱重載，開發超方便
- 📦 安裝簡單，一行指令搞定
- 🎯 搭配 FastAPI / Starlette 的 `StaticFiles`，直接服務 HTML/CSS/JS

### 1.3 環境安裝

```bash
# 建議使用 pip（學生機已有 Python 3.10+）
pip install fastapi uvicorn aiofiles
```

### 1.4 專案目錄結構

假設學生的網站雛形放在 `site/` 資料夾中：

```
my_project/
├── server.py # 進入點（啟動用）
└── site/ # ← 學生的網站雛形（HTML5 + CSS3 + JS）
├── index.html
├── css/
│ └── style.css
├── js/
│ └── app.js
└── images/
└── ...
```

### 1.5 撰寫 `server.py`（最精簡版本）

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI()

# 關鍵：html=True 讓它自動找 index.html
app.mount("/", StaticFiles(directory="site", html=True), name="site")
```

> ✅ `html=True` 的效果：
>
> - 訪問 `/` → 自動回傳 `site/index.html`
> - 訪問 `/about` → 自動回傳 `site/about.html`
> - 不用為每個頁面手動寫路由！

### 1.6 啟動伺服器

```bash
# 開發模式（含熱重載）
uvicorn server:app --reload --host 0.0.0.0 --port 7777
```

| 參數               | 說明                        |
| ---------------- | ------------------------- |
| `server:app`     | `server.py` 檔案中的 `app` 物件 |
| `--reload`       | 程式碼修改後自動重啟（開發用）           |
| `--host 0.0.0.0` | ⚠️ 綁定所有網路介面，讓外部可連入        |
| `--port 7777`    | 指定 port 為 **7777**        |

### 1.7 驗證

啟動後，學生可以在瀏覽器打開：

```
http://localhost:7777/
```

看到自己的網站就代表成功 🎉

> ⚠️ 此時其他人可以透過 `http://<你的IP>:7777/` 存取，但這是 **HTTP** 且 port 不標準，不適合公開展示。

---

## Part 2：IIS URL Rewrite — 反向代理讓作品公開上線

### 2.1 目標架構

```
┌──────────────────────────────────┐
│ IIS (Windows Server) │
使用者瀏覽器 │ HTTPS :443 (SSL 憑證) │
│ │ │
│ HTTPS 請求 │ URL Rewrite Rules: │
▼ │ │
https://demo…/A11234567 │ /A11234567/* → http://IP:7777/ │
│ /B22345678/* → http://IP:7777/ │
│ /C33456789/* → http://IP:7777/ │
│ ... │
└──────────┬───────────────────────┘
│ HTTP (內部反向代理)
▼
┌──────────────────────┐
│ 學生的 uvicorn :7777 │
│ (各自的電腦/VM) │
└──────────────────────┘
```

**效果**：

- 對外：`https://demo…/<student_no>` （HTTPS、好記、專業）
- 對內：`http://<student_IP>:7777/` （uvicorn 原始服務）

### 2.2 IIS 必要模組（老師已在伺服器安裝）

| 模組                                         | 用途            |
| ------------------------------------------ | ------------- |
| **URL Rewrite Module 2.0+**                | URL 規則比對與重寫   |
| **Application Request Routing (ARR) 3.0+** | 反向代理轉發能力      |
| **SSL 憑證**                                 | 提供 HTTPS 加密連線 |

### 2.3 啟用 ARR Proxy（伺服器層級，只需做一次。老師已在伺服器安裝）

1. 開啟 **IIS Manager**
2. 點擊最上層 **Server 節點**
3. 雙擊 **Application Request Routing Cache**
4. 右側 Actions → **Server Proxy Settings**
5. ✅ 勾選 **Enable proxy**
6. 套用 (Apply)

### 2.4 URL Rewrite 規則設定

在 IIS 網站根目錄的 `web.config` 中加入規則：參考 `web03_iis_url_rewrite_uvicorn.md`

### 2.5 批次產生規則（Python 輔助腳本）

如果學生人數多，可用腳本自動產生：

```python
# generate_rules.py
students = {
"A11234567": "192.168.x.101",
"B22345678": "192.168.x.102",
"C33456789": "192.168.x.103",
# ... 從名單匯入
}

for sid, ip in students.items():
print(f'''
<rule name="Student_{sid}" stopProcessing="true">
<match url="^{sid}(/.*)?$" />
<action type="Rewrite" url="http://{ip}:7777/{{R:1}}" />
</rule>''')
```

```bash
python generate_rules.py > rules_fragment.xml
# 再貼入 web.config 的 <rules> 區塊內
```

### 2.6 HTTPS (SSL Offloading)

```
瀏覽器 ←── HTTPS (加密) ──→ IIS ←── HTTP (明文) ──→ uvicorn
```

- IIS 負責 SSL 終結（SSL Offloading / SSL Termination）
- 內部轉發到 uvicorn 用 HTTP 即可，**不需要**學生自己處理憑證
- 學生的作品自動享有 HTTPS 🔒

---

## Part 3：學生實作步驟 Checklist

- 有修DBS課程學生，在上課使用FastAPI建立好Web Homepage和API服務，可以略過以下步驟。
- 只有修Web Programming課程學生，可以直接執行：

```powershell
npx.cmd http-server . -p 7777 -a 0.0.0.0
```

### 若要用FastAPI架站，學生需要做的事（約 15 分鐘）

- [x] **Step 1**：確認 Python 環境，安裝套件

```bash
pip install fastapi uvicorn aiofiles
```

- [x] **Step 2**：在專案根目錄建立 `server.py`

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI()
app.mount("/", StaticFiles(directory="web目錄", html=True), name="site")
```

- [x] **Step 3**：啟動 uvicorn

```bash
uvicorn server:app --host 0.0.0.0 --port 7777
```

- [x] **Step 4**：本機測試 → 開瀏覽器訪問 `http://localhost:7777/`

- [x] **Step 5**：回報 IP 給老師（老師設定 IIS 規則）

- [x] **Step 6**：公開測試 → 訪問 `https://demo…/<你的學號>`，確認作品上線 🎉

### 老師需要做的事

- [x] 收集學生 IP 對照表（學號 ↔ IP）
- [x] 更新 IIS `web.config` 中的 Rewrite Rules
- [x] 確認 ARR Proxy 已啟用
- [x] 逐一或抽樣測試 `https://demo…/<student_no>`

---

## 🔧 常見問題排除

### Q1：瀏覽器顯示 502 / 503 錯誤

- ✅ 確認學生的 uvicorn 正在執行中
- ✅ 確認 port 是 **7777** 沒打錯
- ✅ 確認 `--host 0.0.0.0`（不是預設的 127.0.0.1）
- ✅ 確認 Windows 防火牆允許 port 7777 的 inbound 連線

### Q2：CSS / JS / 圖片載入失敗 (404)

- ✅ 檢查 HTML 中的路徑是否為**相對路徑**

```html
<!-- ✅ 正確：相對路徑 -->
<link rel="stylesheet" href="css/style.css">
<script src="js/app.js"></script>

<!-- ❌ 錯誤：絕對路徑會跑到根目錄 -->
<link rel="stylesheet" href="/css/style.css">
```

- 💡 因為透過子目錄（`/<student_no>/`）存取，絕對路徑 `/css/...` 會指向 IIS 根目錄而非學生的 uvicorn

### Q3：uvicorn 啟動後終端機關掉就斷了

- 先不管，課堂上保持終端機開著即可
- 進階：可用 `nohup` (Linux) 或 Windows 背景執行，但不在本節範圍

### Q4：多個學生同一台電腦？

- 各自使用不同 port（7777, 7778, 7779...）
- IIS 規則也對應到各自的 port

---

## 📖 觀念小結

| 你學到了什麼           | 對應的業界實務                      |
| ---------------- | ---------------------------- |
| uvicorn 啟動靜態網站   | ASGI 伺服器部署                   |
| `--host 0.0.0.0` | 伺服器綁定與網路存取                   |
| IIS URL Rewrite  | 反向代理 (Reverse Proxy)         |
| HTTPS via IIS    | SSL Termination / Offloading |
| 學號對應子路徑          | 多租戶架構 (Multi-tenancy) 概念     |

> 🎓 **這就是你第一次把自己寫的網站「部署上線」的完整流程！**
> 未來你可能會用 Nginx、Cloudflare、Docker、Kubernetes 做類似的事，但核心觀念都一樣：
> **「寫好的東西 → 用伺服器跑起來 → 透過反向代理讓全世界看到」**

---

## 📚 延伸閱讀（有興趣自行探索）

- [Uvicorn 官方文件](https://www.uvicorn.org/)
- [FastAPI 靜態檔案](https://fastapi.tiangolo.com/tutorial/static-files/)
- [IIS URL Rewrite Module](https://www.iis.net/downloads/microsoft/url-rewrite)
- [Application Request Routing (ARR)](https://www.iis.net/downloads/microsoft/application-request-routing)

# W04 — CSS版面與RWD

> **課程定位**:Web Programming · 第4週 · 前端進化起點
> **前情提要**:W01建好環境與Git,W02做出靜態頁面,W03部署上線
> **本週完成後你會有**:一個在手機、平板、桌機都不跑版的UI,以及一套可重用的設計系統。但請遵循**mobile first**設計原則。

---

## This Week at a Glance

| Phase  | Content                                       | Use case & scenario                                                                                                           |
| ------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Part 1 | Box model, Flexbox, and Grid responsibilities | A product dashboard with a sidebar, top bar, and content cards; you need to decide which layout system controls each layer    |
| Part 2 | CSS variables design system + dark mode       | A SaaS landing page or admin panel that must keep branding consistent across buttons, cards, backgrounds, and theme switching |
| Part 3 | RWD breakpoints and responsive validation     | A web app used on phone, tablet, and desktop, where the layout must adapt without breaking reading flow or interaction        |

---

## Page Layout

```text
┌────────────────────────────────────────────────────────────────────────┐
│ Header (full width, top layer)                                         │
├────────────────────────────────────────────────────────────────────────┤
│ ┌────────────────────┐ ┌──────────────────────────────────────────────┐│
│ │ Sidebar            │ │ Main content area                            ││
│ │ (navigation)       │ │ - content                                    ││
│ │                    │ │ - cards                                      ││
│ │                    │ │ - layout                                     ││
│ └────────────────────┘ └──────────────────────────────────────────────┘│
├────────────────────────────────────────────────────────────────────────┤
│ Footer                                                                 │
└────────────────────────────────────────────────────────────────────────┘
```

| Scenario                             | Use                                    | Why                                                                                                 |
| ------------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Page structure (sidebar + main area) | **Grid**                               | Two-dimensional layout with fixed columns; `grid-template-columns: 260px 1fr` solves it in one line |
| A row of buttons, icons, and text    | **Flex**                               | One-dimensional arrangement; alignment and spacing are very intuitive                               |
| Card list wrapping automatically     | **Grid** with `auto-fill` + `minmax()` | Adapts without writing multiple media queries                                                       |
| Fine-tuning element position         | `gap` / `position`                     | ⚠️ Avoid forcing layouts with `margin`                                                              |

---

## AI Coding

> 遵循**mobile first**設計原則，手機、平板、桌機都不跑版。
> 根據以上page layout與CSS學習項目，修改index與css，盡量結構清楚。例如可以多個 .css files負責不同區塊呈現。click互動行為可以規畫於./js/app.js或其他適合名稱的.js files。盡量保持index.html結構清楚簡單易懂。
> Header (WKE教務系統，登入靠右)；Sidebar (讀取json\teacher_ops.json)；Main先設計模擬卡片對應Sidebar預設的dashboard內容，請於json/產生 .json file對應card呈現。原來open webui sample內容都可以清除。
> 不須執行npx，我已經用fastapi架站，於 `https://demo.wke.csie.ncnu.edu.tw/s115999999/`可以測試

### 問題

> Sidebar由items對應功能列表並未出現。預設選在Sidebar::dashboard也沒有顯示內容範例於Main。後續都不須run npx，我已經用fastapi架站。

使用  正確組合 FastAPI 路徑：
/s115999999/json/teacher_ops.json
/s115999999/json/dashboard_cards.json

### FastAPI

```
app.mount(
    "/",
    HtmlCssOnlyStaticFiles(directory=public_directory, html=True),
    name="public",
)
```

> 擴大允許 ./js/*, ./json/*, *.svg

```
class HtmlCssOnlyStaticFiles(StaticFiles):
    """只提供允許的前端靜態資源，拒絕其他公開檔案類型。

    目錄本身仍會交給 Starlette 處理，這樣根目錄可以透過 html=True
    找到 index.html；實際檔案則必須符合副檔名或目錄白名單。
    """

    allowed_extensions = {".css", ".html", ".svg"}
    allowed_directories = {"js", "json"}

```

## 學習心得

- 版面用max-width收成手機欄寬，電腦寬螢幕也沿用同一套，沒有另外做桌機版。
- 大圖會把欄位撐破，圖片要限制在容器裡。
- Chrome若快取舊的CSS，畫面會和新程式對不起來。
- `<input type="file">` 設了 display: none，所以畫面上沒有「選擇檔案」。虛線框是 `<label for="photo-input">`，點它會打開那個被藏起來的選檔元件。「換一張照片」則是在程式裡呼叫 input.click()。

# W05 — JavaScript DOM操作與事件處理{#JSDOM}

用 AI Coding 加入具互動性的前端功能：

- 本週核心不是背 JavaScript DOM API  
- 目標是讓你能看懂一支前端程式「怎麼運作」
- 並能用清楚的 prompt 要 AI 幫你加入互動功能
- 同時知道 AI 改了哪裡、為什麼這樣改。

---

## 0. 本週學習目標

完成本週後，你應該能做到：

1. 從 top-down 角度看懂一支 `app.js` 的主要組成。
2. 把 JavaScript function 分成幾種常見類型。
3. 看懂一條完整互動流程：

```text
Event
→ Function
→ DOM Change
→ UI Result
```

4. 不需要自己從零背完整 DOM 語法，也能用 prompt 要 AI 加入互動。
5. AI 改完後，可以檢查：
   - 綁了什麼 event？
   - event 觸發哪個 function？
   - function 修改哪個 DOM element？
   - 修改了哪個 class / attribute / text？
6. 能要求 AI 只做局部修改，而不是整份程式重寫。
7. 為 W06 的：

```text
fetch() → HTTP → API → JSON → DOM
```

做好準備。

## 1. AI Coding 先學「看結構」，不要先鑽語法

面對一支你不熟的 `app.js`，初學者很容易從第一行開始逐行問：

```text
這行是什麼？
下一行是什麼？
這個函式是什麼？
```

這樣很慢，而且容易失去整體概念。

AI coding 比較有效的方法是：

> 先要求 AI 幫你把程式分類，再從主要流程往下追。

例如可以先問：

```text
請先不要逐行解釋。
請把這支 app.js 的 functions 依照功能分類，例如：
1. 啟動 / 初始化
2. 資料載入
3. DOM render
4. UI state 修改
5. event handler
6. error handling

然後告訴我整支程式從載入頁面開始的 top-down 執行流程。
```

這樣你先看到「地圖」，再進入細節。

## 2. 先猜這支 app.js 可以分成哪幾類 Function

我們先從目前的 `app.js` 做 top-down 分類。

### 類型 A：啟動 / 初始化

```js
loadPageData();
```

這是整支程式的啟動點之一。

意思可以先理解為：

> 頁面載入 JavaScript 後，開始載入頁面需要的資料。

### 類型 B：資料載入 Functions

```js
async function loadPageData() {
    ...
}
```

以及：

```js
function readJson(response) {
    ...
}
```

這類 function 的責任是：

```text
取得資料 → 檢查資料 → 轉成 JavaScript 可以使用的格式
```

這一類會在 W06 深入，以Fetch API取得資料。

W05 先知道：

> 資料載入完成後，會交給 render function。

### 類型 C：Render / 建立畫面 Functions

例如：

```js
renderNavigation()
createNavigationGroup()
createNavigationItem()
renderDashboard()
createDashboardCard()
showDashboard()
```

這類 function 的工作是：

```text
Data → 建立或修改 DOM → 顯示 UI
```

例如：

```js
function renderDashboard(cards) {
    dashboardCards.replaceChildren();

    cards.forEach((card) => {
        dashboardCards.append(createDashboardCard(card));
    });
}
```

你不必一開始就看懂每一行。
先看 function 名稱：

```text
renderDashboard
```

就可以猜：

> 這個 function 應該負責把 dashboard 畫出來。

這就是 top-down reading。

### 類型 D：UI State Functions

例如：

```js
function setActiveNavigation(element) {
    ...
}
```

```js
function openSidebar() {
    ...
}
```

```js
function closeSidebar() {
    ...
}
```

這些 function 不一定建立新的畫面。

它們通常是在改變：

```text
目前 UI 的狀態
```

例如：

```text
Sidebar： closed → open
Navigation： normal → active
```

### 類型 E：小型 Helper Functions

例如：

```js
getIcon()
getCardIcon()
```

這些 function 通常做一件很小的事情。例如：

```js
function getIcon(icon) {
    const icons = {
        dashboard: "▦",
        presentation: "▤"
    };

    return icons[icon] || "•";
}
```

可以理解為：

> 給我一個名稱，我回傳對應 icon。

### 類型 F：Error Handling Functions

例如：

```js
renderNavigationError()
renderDashboardError()
```

這些 function 處理：

```text
正常流程失敗時，UI 要顯示什麼？Console 要記錄什麼？
```

### 類型 G：Event Binding

最後有：

```js
menuToggle.addEventListener("click", openSidebar);

sidebarClose.addEventListener("click", closeSidebar);

sidebarBackdrop.addEventListener("click", closeSidebar);
```

這幾行很重要。

它們不是一般「做事情」的 function。

而是在說：

> 哪個 Event 發生時，要執行哪個 Function。

這就是本週核心。

## 3. Top-down 看整支 app.js

先不要看細節。

整體流程可以畫成：

```text
app.js
│
├─ 取得 DOM elements
│
├─ loadPageData()
│   │
│   ├─ 取得 navigation data
│   ├─ renderNavigation()
│   │
│   ├─ 取得 dashboard data
│   └─ renderDashboard()
│
├─ 建立 Sidebar / Dashboard UI
│
└─ 綁定 Events
    │
    ├─ menu click → openSidebar()
    ├─ close click → closeSidebar()
    ├─ backdrop click → closeSidebar()
    └─ account click → toggle aria-expanded
```

先理解這張圖，再往下看，比逐行閱讀有效很多。

## 4. 本週最重要的 Mental Model

前端互動可以先簡化成：

```text
Event → Function → DOM
```

完整一點：

```text
User Action → Browser Event → Event Listener → Function → DOM Change → UI Result
```

例如：

```text
使用者按 Menu → click event → openSidebar() → sidebar state = is-open → Sidebar 顯示
```

這就是一條完整互動鏈。

## 5. 第一條互動鏈：打開 Sidebar

程式：

```js
menuToggle.addEventListener("click", openSidebar);
```

先不要把它當成語法背。

把它翻成：

```text
Event：menuToggle 被 click

Function：openSidebar

Result：Sidebar 被打開
```

接著看：

```js
function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarBackdrop.classList.add("is-visible");
    menuToggle.setAttribute("aria-expanded", "true");
}
```

現在再拆：

```text
Event
menuToggle click
        ↓
Function
openSidebar()
        ↓
DOM Changes
sidebar 加入 is-open
sidebarBackdrop 加入 is-visible
menuToggle aria-expanded 改成 true
        ↓
UI
Sidebar 出現
Backdrop 出現
```

## 6. 第二條互動鏈：關閉 Sidebar

程式：

```js
sidebarClose.addEventListener("click", closeSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);
```

代表有兩種 event 都會呼叫同一個 function。

```text
close button click ─┐
                    ├→ closeSidebar()
backdrop click ─────┘
```

function：

```js
function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarBackdrop.classList.remove("is-visible");
    menuToggle.setAttribute("aria-expanded", "false");
}
```

因此：

```text
Event → closeSidebar() → remove class → UI 回到 closed state
```

## 7. AI Coding 的第一個關鍵能力：描述「我要的互動」

如果你想新增功能，不需要一開始就知道完整 JavaScript syntax。例如你想加入：

> 按 ESC 可以關閉 Sidebar。

不要只問：

```text
幫我加 ESC 關閉。
```

可以改成：

```text
目前 Sidebar 已經有 openSidebar() 和 closeSidebar()。我要新增一個互動：

Event：使用者按下 Escape key

Function：沿用現有 closeSidebar()

DOM：不要新增新的 DOM 操作，
沿用 closeSidebar() 原本的行為。

請只修改必要的 app.js，
並解釋新增的 event listener 放在哪裡。
```

這個 prompt 已經包含：

```text
Event
Function
DOM
```

AI 比較不容易亂改。

## 8. 一個好 Prompt 的基本格式

本週可以直接使用這個模板：

```text
我要在目前頁面加入一個互動。
Event：[什麼事件？發生在哪個 element？]
Function：[要呼叫現有 function，還是新增 function？]
DOM Change：[要改哪個 element？][改 class / text / attribute / hidden？]
Expected UI：[使用者最後看到什麼？]

限制：
1. 只修改必要部分。
2. 不要重寫整份 app.js。
3. 優先沿用現有 function。
4. 修改後列出： Event → Function → DOM Change。
```

以WKE教務系統為例：

```prompt
block教師功能是多餘的，應該要有menu icon，click之後可以控制Sidebar close | open。
update app.js。限制：
1. 只修改必要部分。
2. 不要重寫整份 app.js。
3. 優先沿用現有 function。
```

> 「教師功能」標題仍在 index.html，這次依照你的指定只修改了 app.js，未移除該標題。

```prompt
「教師功能」block 以menu icon取代，控制sidebar close | open
```

> 測試OK。版面對齊不滿意！

```prompt
<a class="brand" href="./" aria-label="WKE 教務系統首頁">
靠左貼其menuToggle
```

> RWD測試也OK。

```prompt
手機版預設sidebar closed
```

> RWD測試OK。

## 9. 範例：點 Dashboard Card 後標示 selected

需求：

> 使用者點某張 Dashboard Card 時，讓該 Card 加上 `is-selected`。

Prompt 可以寫：

```text
我要在 dashboard card 加入 click interaction。

Event：使用者 click 某一張 .dashboard-card。
Function：請新增一個簡單 function 處理 card selection。
DOM Change：
1. 先移除其他 dashboard card 的 is-selected。
2. 被 click 的 card 加上 is-selected。
Expected UI：一次只有一張 card 是 selected。

請：
1. 優先修改 createDashboardCard() 附近。
2. 不要重寫其他 functions。
3. 修改完成後用   Event → Function → DOM   解釋整個流程。
```

## 10. AI 可能產生的程式

例如：

```js
function setSelectedCard(card) {
    document
        .querySelectorAll(".dashboard-card")
        .forEach((item) => item.classList.remove("is-selected"));

    card.classList.add("is-selected");
}
```

然後：

```js
article.addEventListener("click", () => {
    setSelectedCard(article);
});
```

你現在不應只看：

```text
程式有沒有跑
```

而應該能檢查：

```text
Event：article click

Function：setSelectedCard(article)

DOM：
其他 card remove is-selected
目前 card add is-selected
```

## 11. AI Coding 第二個能力：要求 AI 說清楚「改了哪裡」

AI 很容易一次產生很多 code。

先不要急著 click #Keep in VScode，先觀察思考清處：

```text
那些檔案修改了？觀察：
1. Event
2. Event listener 加在哪裡
3. 呼叫哪個 function
4. function 修改哪個 DOM element
5. 修改什麼 property / class / attribute
6. 思考為什麼這樣設計
```

都確認清楚再 click #Keep，同時也筆記摘要為何目的改動那些？作為後續commit message的參考。

## 12. AI Coding 第三個能力：限制修改範圍

例如你只是要新增一個按鈕互動。

Prompt 裡可以加入：

```text
限制：
- 不要修改 loadPageData()
- 不要修改 fetch()
- 不要修改 JSON format
- 不要改現有 Sidebar 行為
- 只新增必要 event handling
```

這種 constraint 非常重要。

因為 AI Coding 的問題通常不是「AI 不會寫」，

而是：

> AI 寫太多、改太多。

## 13. DOM 操作不用全背，但要知道有哪些種類

W05 不要求你把所有 API 背起來。先把 DOM change 分成幾種類型。

### 類型 1：改文字

```js
element.textContent = "新的文字";
```

Prompt 可以說：

```text
DOM Change：把 #message 的文字改成「完成」。
```

---

### 類型 2：改 CSS class

```js
element.classList.add("active");
element.classList.remove("active");
element.classList.toggle("active");
```

Prompt：

```text
DOM Change： click 後切換 active class。
```

### 類型 3：改 attribute

```js
element.setAttribute("aria-expanded", "true");
```

Prompt：

```text
DOM Change：Sidebar 打開時 aria-expanded=true，關閉時改回 false。
```

### 類型 4：隱藏 / 顯示

```js
element.hidden = true;
element.hidden = false;
```

Prompt：

```text
DOM Change：click 後顯示 detail panel。
```

### 類型 5：新增 element

```js
const item = document.createElement("li");
item.textContent = "New Item";
list.append(item);
```

Prompt：

```text
DOM Change：每次 click Add 時，建立新的 li，並 append 到 #todoList。
```

### 類型 6：清除 / 重新 Render

```js
container.replaceChildren();
```

再重新 append。

Prompt：

```text
DOM Change：重新 render 前先清空舊 cards。
```

## 14. Event 也不用全背，先認識常用類型

常見：

```text
click
input
change
submit
keydown
```

Prompt 裡直接用自然語言描述即可。例如：

```text
Event： 使用者 click Save button。
```

或 (e.g. auto-complete)：

```text
Event： 使用者在 search input 每次輸入文字時。
```

或 (e.g. submit)：

```text
Event： 使用者按下 Enter key。
```

AI 可以幫你轉成正確 event。

但你要檢查它轉成什麼。

## 15. 練習：先描述，不急著寫 code

假設你要加入：

> 點「帳號」後顯示 / 隱藏帳號選單。

先不要寫 JavaScript。

先寫：

```text
Event： accountButton click
Function： toggleAccountMenu()
DOM Change： accountMenu.hidden true / false; aria-expanded true / false

Expected UI：
第一次 click 打開，
第二次 click 關閉。
```

這已經完成 80% 的設計。剩下 syntax 可以讓 AI 協助。

## 16. 再把設計變成 Prompt

```text
請在目前 app.js 中加入 account dropdown interaction。

目前已經有 accountButton。
Event：accountButton click。
Function：請新增 toggleAccountMenu()。
DOM：假設 HTML 有 #accountMenu。
每次 click：
- 切換 accountMenu.hidden
- 同步更新 accountButton 的 aria-expanded

限制：
- 不要修改 Sidebar functions
- 不要修改 fetch / loadPageData
- 不要重寫整份 app.js

完成後：
請用 Event → Function → DOM Change 說明。
```

## 17. 修改既有功能時，Prompt 要先描述「現在怎麼做」

例如現在：

```text
Backdrop click → closeSidebar()
```

你想改成：

> Sidebar 裡面 click 不關閉，只有 backdrop click 才關。

可以問：

```text
目前 Sidebar 關閉方式包含：
1. sidebarClose click
2. sidebarBackdrop click

我要保留這兩個行為。
但請檢查是否有其他 click event
可能讓 sidebar 內部 click 也觸發關閉。
如果有，請只修 event propagation 相關部分。

完成後告訴我：
Event 原本如何傳遞？
修改後如何傳遞？
哪個 function 沒有改？
```

這種 prompt 已經接近實際 developer debugging。

## 18. Event → Function → DOM，是 Debugging 的方法

如果功能壞掉，可以從三段檢查。

### Step 1：Event 有沒有發生？

可以暫時：

```js
console.log("clicked");
```

如果沒有：

```text
可能 element 沒找對
可能 listener 沒綁上
可能 event 名稱錯了
```

### Step 2：Function 有沒有執行？

例如：

```js
function openSidebar() {
    console.log("openSidebar");
    ...
}
```

### Step 3：DOM 有沒有真的改變？

瀏覽器 DevTools → Elements 檢查：

```html
class="sidebar is-open"
```

有沒有出現。

因此 Debugging 可以想成：

```text
Event?
  ↓
Function?
  ↓
DOM Changed?
  ↓
CSS Result?
```

## 19. Prompt：請 AI 幫你 Debug，但不要直接重寫

推薦：

```text
這個互動目前沒有正常運作。

預期流程：
Event： #menuToggle click

Function： openSidebar()

DOM：#sidebar 應加入 is-open

請依序檢查：
1. element 是否取得成功
2. event listener 是否綁定
3. function 是否執行
4. class 是否真的加入
5. CSS 是否有對應 .is-open

不要先重寫程式。
請先指出是哪一層出錯。
```

這種 prompt 比：

```text
為什麼不能動？幫我修。
```

好很多。

## 20. 從 Function 名稱猜程式：AI Coding 很重要

看到：

```js
renderNavigation()
```

你可以先猜：

> 應該是負責顯示 navigation。

看到：

```js
createNavigationItem()
```

可以猜：

> 應該建立單一 navigation item。

看到：

```js
setActiveNavigation()
```

可以猜：

> 應該是改變 active 狀態。

看到：

```js
renderDashboardError()
```

可以猜：

> 應該在 dashboard 發生錯誤時顯示 UI。

這種能力比記 syntax 更重要。

因為 AI 產生的 code 可能有幾百行，

你不可能永遠逐行閱讀。

你要先看：

```text
Architecture
→ Function responsibility
→ Interaction flow
→ Detail
```

## 21. 建議閱讀 app.js 的順序

不要按照：

```text
line 1
line 2
line 3
...
```

推薦：

### 第一次：只看 Function 名稱

```text
loadPageData
readJson
renderNavigation
createNavigationGroup
...
```

猜它們的責任。

### 第二次：找啟動點

例如：

```js
loadPageData();
```

以及：

```js
addEventListener(...)
```

### 第三次：追一條流程

例如：

```text
menuToggle → click → openSidebar → classList.add
```

### 第四次：才看細節 syntax

例如：

```js
classList.add()
setAttribute()
```

這樣會比較有效率。

## 22. AI Coding 練習 1：加入 ESC Close

先寫需求：

```text
Event： keydown Escape
Function：closeSidebar()
DOM：沿用 closeSidebar() 原本操作
```

Prompt：

```text
目前 app.js 已有 closeSidebar()。
請新增：
使用者按 Escape 時關閉 Sidebar。
請優先沿用 closeSidebar()，
不要重複寫 remove class 的 code。
只顯示需要新增的 code。

最後用：
Event → Function → DOM
解釋。
```

## 23. AI Coding 練習 2：加入 Navigation Hover Preview

需求：

```text
Event： navigation item mouseenter
Function： showNavigationPreview(item)
DOM：更新 #preview 文字
```

Prompt：

```text
請幫 navigation-link 加入 preview interaction。

Event：mouseenter
Function：新增 showNavigationPreview(item)

DOM：把 item.label 顯示到 #preview

mouseleave 時清空。

請不要修改既有 click behavior。

完成後列出：
Event → Function → DOM
```

## 24. AI Coding 練習 3：Dashboard Card Click

需求：

```text
Event： dashboard card click
Function： selectDashboardCard()
DOM： 切換 is-selected
```

請學生先自己寫 Prompt，

再讓 AI 實作。

最後學生必須回答：

```text
listener 加在哪裡？
function 放在哪裡？
修改哪個 element？
修改哪個 class？
```

## 25. AI Coding 練習 4：Button 修改文字

需求：

```text
Event：click
Function：changeMessage()
DOM：#message.textContent
```

Prompt 範例：

```text
我要做一個最小 DOM interaction。

HTML 已有：
#changeButton
#message

Event：
changeButton click

Function：
changeMessage()

DOM：
把 #message 的 textContent 改成
「已完成更新」。

請只提供最小必要修改，
並說明 Event → Function → DOM。
```

## 26. AI Coding 練習 5：Toggle Detail Panel

需求：

```text
Event： click
Function：toggleDetail()
DOM：
detailPanel.hidden
button aria-expanded
```

這個練習重要的原因是：

> 同一個 interaction 可能需要同時改兩個 DOM state。

例如：

```text
Visual state：
hidden

Accessibility state：
aria-expanded
```

## 27. AI 產生 Code 後，學生要做 Code Review

每次 AI coding 都至少回答下面五題：

```text
1. Event 是什麼？
2. Listener 綁在哪個 DOM element？
3. 觸發哪個 function？
4. Function 修改哪些 DOM？
5. 這個修改是否影響其他既有功能？
```

如果答不出來，

代表：

> Code 雖然是 AI 寫的，但你還沒有真正掌握。

## 28. 建議 AI 回答格式

你可以要求 AI：

```text
每次修改完 JavaScript，
最後都請用這個格式摘要：

[Interaction]
Event:
Listener:
Function:
DOM target:
DOM change:
UI result:
Possible side effect:
```

例如：

```text
[Interaction]
Event:
click

Listener:
#menuToggle

Function:
openSidebar()

DOM target:
#sidebar
#sidebarBackdrop
#menuToggle

DOM change:
add is-open
add is-visible
aria-expanded=true

UI result:
Sidebar 顯示

Possible side effect:
需要 CSS 已定義 is-open / is-visible
```

這非常適合本課程後續使用。

## 29. 從 W05 開始建立 AI Coding 工作流程

推薦學生以後都用：

```text
1. Describe
2. Ask AI
3. Inspect
4. Run
5. Verify
6. Refine
7. Commit
```

### 1. Describe

先自己寫：

```text
Event
Function
DOM
Expected UI
```

### 2. Ask AI

請 AI 實作。

### 3. Inspect

不要直接接受。

檢查：

```text
改哪些檔？
改哪些 functions？
有沒有多改？
```

### 4. Run

在 Browser 執行。

### 5. Verify

確認：

```text
Event 有發生嗎？
Function 有執行嗎？
DOM 有變嗎？
UI 正確嗎？
```

### 6. Refine

例如要求：

```text
不要重複 code。
請沿用 closeSidebar()。
```

### 7. Commit

```bash
git add .
git commit -m "Add Escape key sidebar interaction"
git push
```

Commit message 要描述功能，

而不是：

```text
update
test
fix
```

## 30. 本週建議不要過度深入的內容

這支 `app.js` 已經有：

```js
fetch()
async
await
Promise
response.json()
try
catch
```

本週不要全部展開。

否則會同時混入：

```text
DOM
Event
Async
HTTP
API
CORS
```

初學者很容易失焦。

W05 先固定：

```text
Event
→ Function
→ DOM
```

下週再擴大。

## 31. W05 → W06

目前：

```text
User
 ↓
Event
 ↓
Function
 ↓
DOM
 ↓
UI
```

但目前的 UI 資料從哪裡來？

這支 app.js 已經有：

```js
fetch(...)
```

所以 W06 會把模型擴大成：

```text
User
 ↓
Event
 ↓
Function
 ↓
fetch()
 ↓
HTTP Request
 ↓
API
 ↓
JSON Response
 ↓
Function
 ↓
DOM
 ↓
UI
```

## 32. 下週新的問題

例如：

```js
fetch("http://localhost:8000/api/courses")
```

AI 幫你寫完，

但 Browser 出現：

```text
Blocked by CORS policy
```

這時候你不能只問：

```text
幫我修 CORS。
```

我們會學著問：

```text
Frontend origin 是什麼？
API origin 是什麼？
Request 有沒有送出去？
Server 有沒有回 response？
Browser 為什麼不讓 JavaScript 讀？
CORS header 是誰設定？
```

這會成為 W06 的 AI Coding 核心。

## 33. 本週 AI Prompt 作業

請從目前 `app.js` 選一個互動功能，讓 AI 幫你修改。

可以選：

```text
A. Escape 關閉 Sidebar
B. Dashboard Card selected state
C. Account dropdown 顯示 / 隱藏
D. Navigation hover preview
E. 自己設計一個 interaction
```

你的提交內容必須包含：

### 1. 原始需求

例如：

```text
我要讓 Escape 可以關閉 Sidebar。
```

### 2. 你給 AI 的 Prompt

必須包含：

```text
Event
Function
DOM
Expected UI
Constraints
```

### 3. AI 修改內容

只列必要 diff 或主要 code。

### 4. 你自己的解釋

必須寫：

```text
Event：
Function：
DOM：
UI Result：
```

### 5. 測試結果

例如：

```text
1. Sidebar closed 時按 Escape → 無明顯副作用
2. Sidebar open 時按 Escape → 成功關閉
3. Menu button 仍可正常 open
4. Close button 仍可正常 close
5. Backdrop 仍可正常 close
```

### 6. Git Commit

例如：

```bash
git commit -m "Add Escape key to close sidebar"
```

## 34. 本週最重要的不是 Syntax

如果你忘記：

```js
classList.toggle()
```

可以問 AI。

如果你忘記：

```js
addEventListener()
```

也可以問 AI。

但你一定要能說清楚：

```text
我要監聽什麼 Event？

Event 發生後做什麼？

哪個 Function 負責？

它要改哪個 DOM？

UI 最後應該變成什麼？
```

這才是 AI Coding 時真正不能外包給 AI 的部分。

## 35. W05 核心總結

本週不要把 JavaScript 學成：

```text
querySelector
createElement
append
classList
addEventListener
```

而是把它們放進同一個模型：

```text
Event
  ↓
Function
  ↓
DOM Change
  ↓
UI
```

面對 AI 產生的 code，也用同一個模型 review：

```text
這個 Event 從哪裡來？
       ↓
哪個 Function 被執行？
       ↓
哪個 DOM 被修改？
       ↓
畫面發生什麼變化？
```

## Next Week — W06 Fetch API / AJAX

W06 會在這個模型中插入網路：

```text
Event
 ↓
Function
 ↓
fetch()
 ↓
HTTP
 ↓
API
 ↓
JSON
 ↓
Function
 ↓
DOM
 ↓
UI
```

新的 AI Coding 問題會從：

```text
「按按鈕後怎麼改畫面？」
```

進一步變成：

```text
「按按鈕後怎麼向 API 要資料，
拿到 JSON 後再更新畫面？」
```

以及：

```text
「為什麼 API 明明正常，
fetch 卻被 Browser 的 CORS 擋下來？」
```

這就是 W05 到 W06 的銜接。

## W05 AI Prompt 作業（老師格式 §33）

選項：**E. 自己設計 interaction**（掃描結果點擊展開，非教務 Sidebar）

### 1. 原始需求

```text
掃描頁算出結果後，點一下綠色區塊可展開／收合評估資訊（b／c／CSI／判定／說明）。
這是手機 tap 互動，不用鍵盤 Esc。
```

### 2. 你給 AI 的 Prompt

```text
我要在目前 scan.html / js/scan.js 加入一個手機取向互動。

Event：使用者 click / tap #result（評估結果卡）
Function：新增 toggleResultDetail()
DOM Change：
1. 切換詳細區塊的 hidden（或顯示／隱藏）
2. 同步給 #result 加上／移除 is-expanded
3. 若點到卡內的 a.btn 連結，不要觸發展開／收合，讓連結正常跳頁
Expected UI：
- 四點完成後，先不要直接鋪開全部數值；可點開才看
- 再點一次，詳細資訊展開／收合切換

限制：
1. 只改必要的 HTML／CSS／scan.js，不要整份重寫
2. 不要改 FastAPI、不要加 fetch、不要做 Esc／鍵盤快捷鍵
3. 修改後用 Event → Function → DOM Change 摘要
```

（實作後迭代：改為專用綠色按鈕 `#result-toggle`；詳情容器改為 `#result-detail`。）

### 3. AI 修改內容

主要改動：

- `scan.html`：結果卡加入 `#result-toggle`、`#result-detail`（內含 out-b／out-c／out-csi／out-grade／out-note）
- `js/scan.js`：
  - `collapseResultDetail()` / `toggleResultDetail()`
  - `showResult()` 算完數值後先 `collapseResultDetail()`，再顯示結果卡
  - `resultToggle.addEventListener("click", …)`
- `css/style.css`：`.result-hint` 做成明顯可點的綠色區塊；`#result.is-expanded` 樣式

核心程式：

```js
function toggleResultDetail() {
  const open = resultDetail.hidden;
  resultDetail.hidden = !open;
  resultCard.classList.toggle("is-expanded", open);
  resultToggle.setAttribute("aria-expanded", open ? "true" : "false");
  resultHintLabel.textContent = open
    ? "點這裡收合評估資訊"
    : "點這裡查看 b／c／CSI 與判定";
}

resultToggle.addEventListener("click", function () {
  toggleResultDetail();
});
```

### 4. 你自己的解釋

```text
Event：#result-toggle 的 click（手機上就是 tap）
Function：toggleResultDetail()
DOM：
  - 切換 #result-detail.hidden
  - #result 切換 is-expanded
  - 更新 #result-hint-label 文字與 aria-expanded
UI Result：點綠色區塊才看到評估數值；再點收合；「前往運動」連結仍可正常跳頁
```

### 5. 測試結果

```text
1. 尚未算出結果時 → 結果卡隱藏，無影響
2. 四點完成後 → 看得到綠色「點這裡查看…」，數字預設收合
3. 點綠色區塊 → 展開 b／c／CSI／判定／說明
4. 再點一次 → 收合
5. 點「依建議前往運動」「先看拍攝教學」→ 正常換頁
6. 撤銷／重新標記後結果卡隱藏 → 再完成四點後互動仍正常
```

### 6. Git Commit

```text
Add tap-to-toggle scan result details
```

或中文：

```text
掃描結果支援點擊展開評估資訊
```

# W06 — Fetch API/AJAX {#FetchAPI}

OAuth串接外部 (Google Cloud) 公開API，注意CORS？fetch可能被瀏覽器擋下來？

- OAuth須要對應開發API串接
- 若只修Web Programming須注意API在哪實作，可以要求AI寫對應JS。

> 本週核心：延續 W05 的 `Event → Function → DOM`，加入網路請求：
> `Event → Function → fetch() → HTTP/API → JSON → DOM`

---

## 1. 本週學習目標

完成本週後，你應該能：

- 看懂 `fetch()` 如何向外部 API 取得資料。
- 知道 AJAX 為什麼不需要重新整理整個頁面。
- 知道 API 回傳 JSON 後如何更新 DOM。
- 分辨 HTTP error、OAuth / token error、CORS error。
- 知道為什麼 Postman / curl 成功，但 Browser `fetch()` 仍可能被擋。
- 能用 AI 協助串接 Google Cloud API，但知道哪些設定不能讓 AI 猜。

## 2. W05 → W06

W05：

> Event → Function → DOM → UI

W06：

> Event **→ Function → fetch() → HTTP Request → API → JSON Response** → Function → DOM → UI

## 3. Fetch範例 (後續應該使用try-catch)

```js
async function loadData() {
    const response = await fetch("https://example.com/api/items");

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log(data);
}
```

先理解三件事：

- fetch() → 送出 HTTP request
- response.ok → HTTP 是否成功
- response.json() → JSON 轉成 JavaScript data

## 4. AJAX 是什麼？

AJAX = Asynchronous JavaScript and XML。

- 不是程式語言，僅為技術概念。
- 現在實務上使用JSON取代XML。

可以把 AJAX 理解成：

> JavaScript 在背景向 Server/API 取得或送出資料，不必整頁重新載入。

例如：click Search → text → search() → fetch(API) → JSON → renderResults() → DOM 更新

## 5. AI Coding Prompt：串接 API

- 不要只問：幫我串 API
- 建議
  > Page → DOM → Event (e.g.使用者click #searchButton) → Function：新增searchData() → API：使用fetch()GET指定API → JSON list data → DOM： render #results
  > Error處理：1. HTTP error; 2. Network error; 3. 空資料
  > 限制：不要重寫現有 HTML / CSS，沿用目前 Event → Function → DOM 架構。

完成後：

- VScode trace codes: Event → fetch → API → JSON → DOM
- 理解並能解釋流程。

## 6. `async / await`

`fetch()`需要時間：

> Browser → Network → Server → Processing → Network → Browser

JS預設行為是async，因此 `await fun()` → 同步等到完成：

```js
const response = await fetch(url);
```

可以先理解為：

> 等非同步操作完成，再繼續使用結果。

## 7. HTTP Status 要檢查

`fetch()`執行完成，不代表 API 一定成功。

常見 status：

```text
200 OK
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
500 Internal Server Error
```

因此建議，僅輸出狀態訊息，避免洩漏詳細錯誤codes：

```js
if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}
```

## 8. 公開 API、API Key 與 OAuth

不是所有 API 都能直接呼叫。常見情況：

- Public API → 不需登入
- API Key → 辨識 application / project
- OAuth → 使用者授權 application 存取特定資料，get access token

不要混淆：**API Key ≠ OAuth Access Token**

## 9. OAuth 簡化流程

Google Cloud / Google APIs 常見概念：

> User → Google Login / Consent → OAuth → Access Token → fetch() → Google API → JSON

常見名詞，用「你做一個純HTML+CSS+JS的Google Calendar Viewer」來理解，會最直覺。

- Client ID：Google Cloud申請取得，e.g. 1234567890-abcdefg.apps.googleusercontent.com
- URI：Application範圍，e.g http://localhost:5500
- Redirect URI：OAuth後導向，e.g. http://localhost:5500/oauth/callback.html
- Scope：Application要求哪些權限？呼叫 API 時常見：e.g. https://www.googleapis.com/auth/calendar.readonly

```http
Authorization: Bearer ACCESS_TOKEN
```

```js
const response = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    }
);
```

- Access Token
- Refresh Token：Access Token過期後，用Refresh Token向Authorization Server換一張新的Access Token。

```http
Authorization: Bearer REFRESH_TOKEN
```

## 10. 不要把 Secret 放進 Frontend

> 這時，AI比菜鳥更不容易出錯！

不要要求 AI 把以下資訊直接寫進 `app.js`：

```text
Client Secret
Private API Secret
Service Account private key
Refresh Token
Database password
```

因為 Browser 端 JavaScript 使用者都可以看到。AI coding 時要先問：

```text
這個 credential 可以出現在 Browser 嗎？
還是應該放 Backend？
```

## 11. CORS (Cross-Origin Resource Sharing)

> 跨域請求、跨來源資源共享
> 假設：

- Frontend: http://localhost:5500
- API: https://api.example.com

兩者 Origin (scheme + host + port) 不同。例如：

```text
http://localhost:5500
http://localhost:8000
```

即使 host 都是 `localhost`，port 不同仍是不同 Origin。

## 12. 為什麼 Browser 會擋？

- Browser因資安要求，有Same-Origin Policy。
- 跨Origin時，Browser會依Server回傳的`CORS headers`決定JavaScript是否可以讀取response。

例如，API回傳以下host，就可以讓來自此host requests讀取：

```http
Access-Control-Allow-Origin: https://your-site.example
```

## 13. 最重要的 CORS 觀念

可能發生：

- curl     → 成功：curl (Client and URL) 不會替網頁URL執行Same-Origin Policy
- Postman  → 成功：不會替網頁URL執行Same-Origin Policy
- Browser  → CORS blocked

這不矛盾。因為 CORS 主要是 Browser 對網頁 JavaScript 執行的安全限制。

## 14. 常見誤解

- fetch() 壞掉了。實際可能是：Server 不允許目前 Origin。
- Frontend 加 Access-Control-Allow-Origin 就可以。通常不對。`Access-Control-Allow-Origin`主要應由 Server response 回傳。
- 把 Browser CORS 關掉就好了。只能作暫時測試，不是正式解法。

## 15. Preflight

某些跨 Origin request 在真正送出前，Browser 會先送：

```http
OPTIONS
```

稱為：

```text
Preflight Request
```

流程：

```text
Browser
↓
OPTIONS
↓
Server
↓
是否允許？
↓
真正的 GET / POST
```

W06 先知道概念即可。

## 16. AI Coding：遇到 CORS 怎麼問？

> 其實目前AI都會自行判斷是否為CORS問題

建議CORS問題：

```text
我的 Browser fetch() 發生 CORS error。
請不要先修改 code。
先幫我判斷：
1. Frontend origin 是什麼？
2. API origin 是什麼？
3. 是否 Cross-Origin？
4. Network 中 request 是否有送出？
5. 是否有 OPTIONS preflight？
6. Server response 有哪些 CORS headers？
7. 問題應修 Frontend、Backend、OAuth，還是 API console 設定？
最後再提出最小修改方式。
```

## 17. API Debug 建議順序

```text
1. URL 正確嗎？
2. HTTP method 正確嗎？
3. HTTP status 是多少？
4. response body 是什麼？
5. 是否需要 API key / OAuth token？
6. OAuth scope 正確嗎？
7. Browser Console 有 CORS error 嗎？
8. Network 有 OPTIONS request 嗎？
9. Server CORS headers 正確嗎？
```

不要看到：fetch failed，就讓 AI 整份重寫。

## 18. Google Cloud API 串接檢查

如果使用 Google API / OAuth，常見檢查流程：

```text
Google Cloud Project
↓
API 是否 Enabled
↓
OAuth Client 設定
↓
Authorized JavaScript Origin
↓
Authorized Redirect URI
↓
OAuth Scope
↓
取得 Access Token
↓
呼叫 API
```

AI 可以協助產生程式與解釋流程，但以下設定要依實際專案確認，不要讓 AI 猜：

```text
Client ID
Redirect URI
Enabled APIs
Scopes
Origins
```

## 本週實作與Debug紀錄

足弓小幫手（與後端 W06／`vd_subclass` 對接）：

| 做了什麼 | 前端檔案 | 打哪支 API |
|---|---|---|
| 未登入只顯示「登入」；登入後名字＋頭像 | `js/auth.js`、各頁頁首、`css/style.css` | `GET api/auth/me` |
| 點頭像下拉：個人設定、登出 | `js/auth.js`、`settings.html`、`js/settings.js` | `POST api/auth/logout` |
| 底部導覽：掃描／運動／菜單來自目錄 | `js/nav.js`；HTML 只留總覽＋`#nav-subclass`＋教學 | `GET api/subclass/pcid/1` |
| 沒登入藏連結；直接開 `/scan` 等顯示請先登入 | `js/nav.js` | 同上，看 401 |
| 網址不要 `.html` | 各頁 `href="scan"` 等 | 後端 `main.py` 補 `.html` |

教學（`guide`）維持前端寫死，不進 `class`／`vd_subclass`。

Debug 紀錄（HTTP 401）：

```text
現象：未登入時底部沒有掃描／運動／菜單；F12 Network 看到 api/subclass/pcid/1 → 401
判斷：不是 CORS（同源、有 response）；不是 JSON 壞掉；是 Authentication——沒有有效 access_token cookie
處理：前端依 401 不 render 側欄項目；真正擋資料的是後端 Depends(get_current_member)
```

另一層：`dev_user` 在 psql 查 `class`／`co` 會 permission denied——那是 DB 帳號權限，和瀏覽器 401 不是同一層。

## AI Coding Review（對自己專案回答）

```text
1. fetch() 在哪個 function？
   loadAccount()（auth.js）、loadNavigation()（nav.js）、logout()、loadProfile()（settings.js）
2. 什麼 event 觸發它？
   頁面載入就打 me／subclass；登出是點選單「登出」
3. HTTP method 是什麼？
   me／subclass：GET；logout：POST
4. Authentication 怎麼提供？
   credentials: "same-origin"，瀏覽器自動帶 HttpOnly cookie（前端不讀 JWT 字串）
5. Response 是什麼格式？
   me：JSON name/email/picture；subclass：JSON 陣列 child_name…；logout：204
6. 哪個 function 處理 JSON？
   showSignedIn、renderItems、loadProfile
7. 哪個 function 更新 DOM？
   同上；401 時 showGate／hidden 連結
8. HTTP error 怎麼處理？
   try/catch；401 當未登入；其他印 console 或提示
9. 是否 Cross-Origin？
   否：頁面與 /api 同站（學校子路徑同一 origin）
10. 若出現 CORS，應去哪一層修？
    Server response 的 CORS headers／部署設定，不是在前端加 Access-Control-Allow-Origin
```

---

## AI Coding

> AI 可以幫你寫 `fetch()`，但你必須知道 request 往哪裡去、帶了什麼權限、response 怎麼回來，以及 Browser 為什麼可能拒絕讓 JavaScript 讀取它。

### Google Cloud Console

- GMail > 認證信用卡才能開發
- Create Project > search "oauth"
- Google Auth Platform > 用戶端 > Input data
- Add URI: https://demo.wke.csie.ncnu.edu.tw
- Add Redirect URI: https://demo.wke.csie.ncnu.edu.tw/s115321503/api/auth/google/callback
（學號路徑依自己的 repo；講義範例常寫 s115999999）

> Header 改成「登入」；點了走 Gmail。登入後依 `api/auth/me` 顯示名字／頭像。後端 OAuth／JWT 在 FastAPI（見 `fastapi-backend/docs/psql.md` W06、`architecture.md`）。

- `GET api/auth/google/login`: begin Google OAuth and redirect the browser.
- `GET api/auth/me`: return the signed-in profile as JSON, for example `{ "name": "王老師", "email": "teacher@example.com", "picture": "https://..." }`.
- Return `401 Unauthorized` from `api/auth/me` when the visitor is not signed in. The frontend then keeps the sign-in link visible.

The frontend uses a same-origin session (`credentials: "same-origin"`). The backend must validate the Google identity and `email_verified` server-side, then manage the session with secure cookie attributes such as `HttpOnly`, `Secure`, and an appropriate `SameSite` policy. Do not put Google client secrets in browser code.

> click 頭像：下拉「個人設定」「登出」（實作在 `js/auth.js`）

## F12 Trace Web Implementation

- 未登入：`api/auth/me` → 401 → 右上角「登入」
- 點登入：`api/auth/google/login` → Google → callback → cookie → 回首頁
- 登入後：`api/auth/me` → 200 → 名字＋頭像；`api/subclass/pcid/1` → 200 → 底部出現掃描／運動菜單／運動
- 登出：`POST api/auth/logout` → 清 cookie → reload

## User's Navigation Menu（講義範例 vs 本專案）

講義教務系統：

```prompt
Update loadPageData(): fetch teachers_ops.json改為 ./api/subclass/pcid/4`
取得items以render item.child_name，click -> fetch ./api/subclass/pcid/{cid}
```

足弓小幫手實際：

- `js/nav.js`：`GET api/subclass/pcid/1`（資料庫裡 hahahan 的子節點）
- `child_name` 對到頁面：掃描→`scan`、運動菜單→`menu`、運動→`exercise`
- **要登入**才拿得到；未登入 401，不畫這三項
- fetch 用 try／catch；`credentials: "same-origin"`

## 學習心得（W06）

- 流程變成：`Event → fetch → API → JSON → DOM`。登入狀態也是一次 `fetch`。
- 藏按鈕不夠；目錄與 notes 的資料要後端 401 才算鎖住。
- 網址 `/scan` 對檔案 `scan.html` 是後端靜態設定；連結不要寫 `.html`。
- 跨 repo：前端 UI／fetch 寫在 `webui-lab`；JWT、`vd_subclass`、保護路由寫在 `fastapi-backend`（詳見那邊 `psql.md`／`architecture.md`）。

---

# W07 — Fetch API/AJAX串接外部公開API 2{#FetchAPI2}

練習熟悉 Event → Function → fetch() → HTTP/API → JSON → DOM

> sidebar新增navigation區塊，對應api/root，故固定 (不管是否登入)。也就是登入後的功能區塊在此區塊下，要清楚分別兩區塊。若沒登入，預設內容空白。

- 主要變更在 index.html、app.js 和 components.css。
  > id="rootNavigationHeading"不須展開，click後直接呼叫 /api/root/co/{cid}取得資料後，只取每個JSON物件前四個column顯示資料列表
- 變更位於 index.html、app.js、components.css，API 格式也已記錄於 README.md。
  > dashboardCards 改為reuse 由 /api/root取得name, n顯示名稱和數量。[查看詳情](https://demo.wke.csie.ncnu.edu.tw/teacher/tasks) click如同click後直接呼叫 /api/root/co/{cid}取得資料。

> 建立字典讓Department, Semester, Course, Member, Section對應：系所 學期 課程 教職員生數 開設數，以顯示於卡片。數量後面的 "筆" 可以刪除不顯示

> Bugs: 導覽以下項目click (同卡片詳情) 沒反應

---

# W08 — 表單處理與前端輸入驗證 {#FormValidation}

XSS（跨站腳本攻擊）？具表單功能的頁面 + 基本驗證 

## 1. 學習目標

- 使用 HTML `<form>` 建立表單。
- 使用 JavaScript 讀取、驗證使用者輸入。
- 理解 XSS（Cross-Site Scripting，跨站腳本攻擊）。
- 透過 AI Coding 完成表單功能與基本安全防護。

## 2. HTML Form 基礎

常用元素：

| 元素           | 用途           |
| -------------- | -------------- |
| `<form>`       | 定義表單       |
| `<input>`      | 輸入資料       |
| `<label>`      | 欄位標籤       |
| `<button>`     | 提交表單       |
| `required`     | 必填           |
| `minlength`    | 最小字元數     |
| `type="email"` | Email格式驗證  |
| `pattern`      | 正規表示式驗證 |

範例：建立註冊表單。SPA寫法，form裡面沒有 `action=...`

```html
<form id="registerForm">
  <label for="username">姓名</label>
  <input id="username" type="text"
         required minlength="2">

  <label for="email">Email</label>
  <input id="email" type="email" required>

  <button type="submit">送出</button>
</form>

<p id="result"></p>

<script src="app.js"></script>
```

## 3. JavaScript 表單處理

核心流程：

`Event → Function → Validation → DOM Update`

```javascript
const form = document.querySelector("#registerForm");

form.addEventListener("submit", function(event) {
  event.preventDefault(); // 阻止預設提交行為

  const username = document.querySelector("#username").value.trim();
  const email = document.querySelector("#email").value.trim();
  if (username.length < 2) {
    alert("姓名至少需要2個字元");
    return;
  }

  const response = await fetch("/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ username })
  });

  if (response.ok) {
    console.log("註冊成功");
  }

  document.querySelector("#result").textContent = `註冊資料：${username} $email})`;
});
```

重點：

- `submit`：使用者提交表單時觸發。
- `preventDefault()`：取消表單的預設提交，阻止瀏覽器預設提交與reload page。form裡面沒有 action=... 若沒有 event.preventDefault(); 就會觸發 action=''。
  > 一句話總結：preventDefault()不是禁止提交資料，而是把「何時提交、如何提交、提交後如何處理」的控制權，從瀏覽器預設行為交給JavaScript (現今前端SPA寫法) vs. 傳統寫法，已經過時。

```html
<form action="/register" method="POST">
  <input name="username" type="text">
  <button type="submit">送出</button>
</form>
```

- `.value`：取得輸入值。
- `.trim()`：移除字串前後空白。
- `if`：進行自訂驗證。
- `.textContent`：安全地顯示純文字。

HTML內建驗證通常會先於`submit`事件執行。

## 4. 前端驗證（Client-side Validation）

常見驗證：

1. 必填欄位：`required`
2. 長度限制：`minlength`、`maxlength`
3. 格式檢查：`type="email"`、`pattern`
4. 自訂條件：JavaScript `if`判斷

例如：

```javascript
if (!email.includes("@")) {
  alert("Email格式錯誤");
  return;
}
```

注意：上述檢查只是簡化示例，實務上應優先使用HTML內建Email驗證。

**重要：前端驗證不等於安全防護。**

使用者可以透過DevTools、curl或Postman繞過前端驗證。

若表單資料會送到後端API，後端必須重新驗證資料。

## 5. XSS（Cross-Site Scripting）

### 什麼是XSS？

攻擊者讓惡意JavaScript在其他使用者的瀏覽器中執行。

可能造成：

- 竄改網頁內容。
- 假冒登入表單，誘騙使用者輸入資料。
- 以使用者身分執行未授權操作。
- 竊取JavaScript可存取的敏感資料。

因此，任何輸入的字串，都不應該解析為HTML：不要用 `innerHTML` 來接，除非你能有把握處理衍生問題。

### 不安全的寫法

```javascript
const username =
  document.querySelector("#username").value;

document.querySelector("#result").innerHTML =
  `Hello, ${username}`;
```

如果輸入：

```html
<img src=x onerror=alert('XSS')>
```

`innerHTML`會將輸入解析為HTML，可能觸發惡意事件。

### 安全的寫法

```javascript
document.querySelector("#result").textContent =
  `Hello, ${username}`;
```

`textContent`會將輸入視為純文字，不會解析成HTML或執行其中的事件處理程式。

### innerHTML vs. textContent

| 屬性          | 行為                 | 安全性                    |
| ------------- | -------------------- | ------------------------- |
| `innerHTML`   | 將字串解析成HTML     | 插入不可信內容時有XSS風險 |
| `textContent` | 將字串視為純文字     | 適合顯示使用者輸入        |
| `value`       | 取得或設定表單欄位值 | 不會自行將字串解析為HTML  |

注意：`innerHTML`並非一律禁止，但不應直接插入未經安全處理的使用者資料。若必須呈現使用者提供的HTML，應使用可靠的HTML Sanitizer。

## 6. AI Coding實作練習

### Task 1：建立表單

Prompt：

> 使用HTML、CSS、JavaScript建立會員註冊表單，包含姓名、Email、密碼與送出按鈕。不使用React。HTML、CSS、JS分成三個檔案。

### Task 2：加入驗證

Prompt：

> 在現有表單加入前端驗證：姓名至少2字元、Email格式正確、密碼至少8字元。驗證失敗時在對應欄位下方顯示錯誤訊息，不使用alert。

### Task 3：檢查XSS

Prompt：

> 檢查目前JavaScript是否存在XSS風險，特別是innerHTML與使用者輸入。請指出危險程式碼，解釋原因，並改用安全的DOM操作方式。

### Task 4：理解前後端安全責任

Prompt：

> 如果使用者繞過HTML required及JavaScript驗證，直接使用curl送出不合法資料到FastAPI，會發生什麼？應如何使用Pydantic在後端再次驗證？

## 7. 本週應理解的重點

1. HTML負責表單結構與基本驗證。
2. JavaScript負責事件處理、自訂驗證與DOM更新。
3. `preventDefault()`可阻止表單預設提交。
4. XSS的核心風險是將不可信資料當成可執行內容。
5. 顯示純文字時，優先使用`textContent`。
6. 前端驗證改善UX，後端驗證才是資料安全的必要防線。

- **為什麼 HTML 已有 required，還要 JS 驗證？**  
HTML 易被改 DOM 跳過、訊息死板；JS 可 trim、自訂欄位下錯誤、`preventDefault`。兩者都不取代後端。
- `innerHTML` **與** `textContent` **差在哪？**  
`innerHTML`＝當 HTML 解析（可能 XSS）；`textContent`＝純文字。顯示使用者／API 字用後者。
- **為什麼前端驗證不能取代後端？**  
可直接 curl／fetch 打 API，不跑你的網頁。寫入 DB 的規則後端一定要再驗。
- **後端驗證過就一定不會 XSS？**  
不一定。後端多管格式／長度；若再用 `innerHTML` 顯示已存字串，仍可能 XSS。
- **AI 程式怎麼查 XSS？**  
搜 `innerHTML`／拼 HTML；來源是否使用者輸入；改 `textContent`；用怪字串實測。

## 9. 足弓實作筆記位置

個人設定完整問答在 `docs/ai.md` [的 W08](ai.md)。

---

# W09 — OAuth、使用者登入與token {#JWT}

- OAuth 2.0 Login：了解第三方登入的運作與優缺點
- JWT？伺服器「記得」卻不存session，登入防弊

## 1. 學習目標

- 了解網站為什麼需要登入。
- 認識OAuth 2.0與Google第三方登入。
- 理解Token、JWT與Session的基本概念。
- 了解臺灣《個人資料保護法》與網站開發的關係。

## 2. 為什麼網站需要登入？

例如：學校教務系統

- 學生：只能查詢自己的成績。
- 老師：可以輸入自己授課班級的成績。
- 管理員：可以管理使用者帳號。

網站必須解決兩個問題：

| 名詞 | 意義 | 範例 |
|---|---|---|
| Authentication（身分驗證） | 你是誰？ | 確認是學生A |
| Authorization（授權） | 你可以做什麼？ | 學生A只能看自己的成績 |

**登入成功不代表擁有所有權限。**

## 3. OAuth 2.0：使用Google登入

許多網站提供「使用Google登入」，使用者不需要為每個網站建立新的密碼。

### 登入流程

1. 使用者點擊「使用Google登入」。
2. 網站將使用者導向Google。
3. Google確認使用者身分。
4. 使用者同意提供必要的資料。
5. Google將驗證結果交給網站。
6. 網站確認結果後，讓使用者登入。

實際上，Google登入通常使用OAuth 2.0搭配OpenID Connect（OIDC）。簡單區分：

- OAuth 2.0：讓應用程式取得特定資源的存取授權。
- OIDC：建立在OAuth 2.0之上，讓網站確認使用者身分。

### 優點與缺點

| 優點 | 缺點 |
|---|---|
| 不必為網站另外記住密碼 | 依賴Google服務 |
| 網站不必保存Google密碼 | 需要正確設定登入流程 |
| 使用者登入方便 | 必須注意個資與權限 |

**注意：使用Google登入，不代表網站可以任意讀取使用者的Google資料。**

## 4. Token：登入後的通行證

問題：使用者已經登入，為什麼切換到其他頁面時，不需要重新輸入密碼？

> 因為**你開發的網站**可以透過Session或Token維持登入狀態。

### Token的概念

可以把Token想成一張「電子通行證」。

1. 使用者登入成功。
2. 伺服器發給使用者Token。
3. 使用者呼叫API時帶上Token。
4. 伺服器驗證Token。
5. 驗證成功後，提供有權限使用的資料。

例如：

```http
GET /api/my-grades
Authorization: Bearer YOUR_ACCESS_TOKEN
```

伺服器收到Request後：

- Token有效：繼續檢查使用者權限。
- Token無效或過期：回傳401 Unauthorized。
- Token有效，但沒有權限：通常回傳403 Forbidden。

## 5. JWT是什麼？

JWT（JSON Web Token）是一種常見的Token格式。它可以記錄：

```json
{
  "sub": "student001",
  "role": "student",
  "exp": 1793509200
}
```

- `sub`：使用者識別碼。**相同Gmail OAuth登入不同client_ID網站，sub會相同。**
- `role`：使用者角色。
- `exp`：Token到期時間（Unix timestamp）。

JWT通常包含數位簽章，讓伺服器可以驗證Token是否遭到竄改。

### Session vs. JWT

| Session | JWT |
|---|---|
| 伺服器保存登入狀態 | Token可攜帶登入資訊 |
| 使用者持有Session ID | 使用者持有JWT |
| 伺服器查詢Session | 伺服器驗證JWT |
| 可以刪除Session使其失效 | JWT通常需要額外撤銷機制 |

JWT的優點是伺服器不一定需要儲存每個使用者的Session。但要注意：

- JWT不是加密，Payload通常可以被讀取。
- JWT不應包含密碼或不必要的個資。
- Token被偷走，攻擊者可能冒用使用者身分。
- JWT不能取代後端權限檢查。

## 6. 臺灣《個人資料保護法》

網站開發除了功能正確，也必須保護使用者個資。

### 什麼是個人資料？

依《個人資料保護法》第2條，個人資料包含能直接或間接識別特定自然人的資料。例如：

- 姓名、生日。
- Email、電話、地址。
- 身分證字號。
- 學籍、成績等可識別學生的資料。

### 開發網站應注意哪些法規？

| 法條 | 主要觀念 | 網站開發實例 |
|---|---|---|
| 第2條 | 個人資料的定義 | Email、姓名可能是個資 **就算只存sub，降低直接識別及資料外洩風險，但仍可能屬於個資** |
| 第5條 | 不得超過特定目的的必要範圍 | 註冊不應要求無關個資，**「資料最小化（Data Minimization）」，只蒐集特定目的所必要的資料** |
| 第8條 | 蒐集個資時應依法告知 | 說明蒐集目的、使用方式等 **隱私權宣告內容必須符合第8條規定的告知事項** |
| 第19條 | 非公務機關蒐集個資須有特定目的與合法依據 | 不能無理由蒐集會員資料 **隱私權與個資蒐集宣告** |
| 第3條 | 當事人有查詢、更正、請求刪除等權利 | 提供合法的個資權利行使管道 **個人設定功能**，也可提供聯絡窗口處理查詢、更正、刪除等請求。 |

### 範例：設計會員註冊系統

假設網站只提供課程查詢功能。不合理設計：

- 強制輸入身分證字號。
- 強制提供住家地址。
- 未告知用途就蒐集生日。

較合理設計：

- 只蒐集必要的帳號識別資料。
- 清楚告知資料用途。
- 不任意公開會員資料。
- 使用HTTPS傳輸資料。
- 依權限限制個資存取。

**重要：取得使用者同意，不代表可以無限制蒐集或利用個資。**

## 7. AI Coding實作練習

### Task 1：製作登入頁面

> 使用HTML、CSS、JavaScript製作簡單登入頁面，包含Email、密碼、登入按鈕及Google登入按鈕。先完成UI，不需要串接真實Google服務。

### Task 2：理解Token

> 使用JavaScript模擬登入成功後取得Token，並在頁面顯示登入狀態。這只是教學模擬，不需要真正的帳號驗證。

### Task 3：思考個資保護

> 檢查目前會員註冊表單，根據臺灣個人資料保護法第5條與第8條，分析哪些欄位沒有必要蒐集，以及應如何向使用者告知個資用途。

## 8. 本週重點

1. Authentication確認身分，Authorization確認權限。
2. OAuth 2.0搭配OIDC可以實現Google第三方登入。
3. Token讓使用者不必每次呼叫API都重新登入。
4. JWT可以讓伺服器不儲存Session仍能驗證Token。
5. JWT被竊取仍可能造成帳號遭冒用。
6. 開發網站應遵守個資法，避免蒐集不必要的資料。

## 9. 課後思考

1. 使用Google登入，網站是否知道你的Google密碼？
2. JWT有數位簽章，是否代表內容不會被別人看到？
3. 學生A已經登入，能否修改API參數查看學生B的成績？
4. 為什麼註冊會員不應要求填寫無關的個資？
5. AI產生的登入系統，應如何檢查是否有個資外洩風險？

## 參考資料

- [全國法規資料庫：個人資料保護法](https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=I0050021)
- [Google Identity：OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [JWT標準：RFC 7519](https://www.rfc-editor.org/rfc/rfc7519)

---

# W10 — Session/Cookie狀態管理 {#Cookie}

Cookie vs. LocalStorage vs. SessionStorage；CSRF攻擊原理

## 1. 學習目標

- 理解HTTP是Stateless（無狀態）協定。
- 比較Cookie、LocalStorage與SessionStorage。
- 理解Session ID與JWT如何維持登入狀態。
- 了解Cookie的Domain、Path、HttpOnly、Secure、SameSite。
- 理解跨子網域Cookie共享的資安風險。
- 認識CSRF攻擊原理與基本防護。
- 使用DevTools追蹤Cookie與HTTP Request。

## 2. 為什麼需要Session？

HTTP本身是Stateless，伺服器不會自動記住前一次Request的使用者。例如：

```text
Request 1：POST /login
Request 2：GET /profile
Request 3：GET /my-grades
```

問題：伺服器如何知道三次Request來自同一位已登入使用者？常見方法：

1. Session：伺服器保存登入狀態，瀏覽器保存Session ID。
2. JWT：瀏覽器保存Token，伺服器每次驗證Token。

### Session登入流程

```text
Browser                         FastAPI
   |                               |
   |---- POST /login ------------->|
   |                               | 驗證帳號密碼
   |                               | 建立Session
   |<--- Set-Cookie: session=abc --|
   |                               |
   |---- GET /profile ------------>|
   |     Cookie: session=abc       |
   |                               | 查詢Session
   |<--- 個人資料 ------------------|
```

**Cookie負責保存並傳送Session ID，Session資料通常由伺服器管理。**

## 3. Cookie vs. LocalStorage vs. SessionStorage

三者都可以在瀏覽器端保存資料，但用途不同。

| 比較 | Cookie | LocalStorage | SessionStorage |
|---|---|---|---|
| 保存位置 | 瀏覽器 | 瀏覽器 | 瀏覽器 |
| 容量 | 通常約4KB/筆 | 通常數MB | 通常數MB |
| 關閉分頁 | 依Cookie期限 | 保留 | 通常清除該分頁資料 |
| 自動附帶HTTP Request | 是，符合條件時 | 否 | 否 |
| JavaScript讀取 | 非HttpOnly可讀 | 可讀 | 可讀 |
| 常見用途 | Session、偏好設定 | 主題、介面設定 | 暫時表單資料 |

### JavaScript操作範例

```javascript
// LocalStorage：關閉瀏覽器後通常仍保留
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme"));

// SessionStorage：分頁工作階段資料
sessionStorage.setItem("step", "2");
console.log(sessionStorage.getItem("step"));

// Cookie：可設定有效期限與傳送範圍
document.cookie = "language=zh-TW; Path=/; SameSite=Lax";
```

注意：

- LocalStorage、SessionStorage不會自動隨HTTP Request送出。
- Cookie會依Domain、Path等條件自動附帶。
- HttpOnly Cookie無法透過JavaScript讀取。
- 三者都不適合儲存使用者密碼。
- LocalStorage與SessionStorage中的Token可能被XSS攻擊讀取。

## 4. Cookie重要屬性

伺服器可以透過HTTP Response設定Cookie：

```http
Set-Cookie: session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax
```

| 屬性 | 用途 |
|---|---|
| Domain | 指定哪些網域及子網域可收到Cookie |
| Path | 指定Cookie適用的URL路徑 |
| Secure | 僅透過HTTPS傳送（localhost有例外） |
| HttpOnly | 禁止JavaScript直接讀取 |
| SameSite | 限制跨站請求附帶Cookie |
| Max-Age | 設定Cookie有效秒數 |
| Expires | 設定Cookie到期時間 |

瀏覽器可能多人使用，或同domain多網站服務存取，可能衍生問題？

### Cookie沒有設定Domain會怎樣？

```http
Set-Cookie: session=abc123; Path=/; Secure; HttpOnly
```

這是Host-only Cookie，只會傳送到設定Cookie的主機。例如：

```text
a.example.com → 可以收到
b.example.com → 不會收到
```

如果設定：

```http
Set-Cookie: session=abc123; Domain=example.com; Path=/; Secure; HttpOnly
```

那麼符合條件的子網域都可能收到：

```text
a.example.com → 可以收到
b.example.com → 可以收到
```

**Cookie的Domain不是只影響儲存位置，也會影響登入憑證傳送到哪些伺服器。**

> 一堆學生web apps以reverse proxy of demo.wke進行，cookie應該以student_no為 prefix，以免互相覆蓋？

建議統一規範：

- 名稱：__session，避免同一學生多個 app 也撞名。
- Path：對應 app 對外的路徑，例如 /s123/app1/。
- Domain：省略，讓 Cookie 限定在目前 host。
- 登出刪除 Cookie 時，使用相同的名稱、Path、Domain 設定。

Cookie 是否覆蓋主要取決於 名稱、Domain、Path；不同 Path 可以保留同名 Cookie，但路徑重疊時可能同時送出，造成後端解析混淆。因此 prefix 加上 Path 會比較穩。

## 5. 跨子網域Cookie的資安風險

假設同一組織有三個網站：

```text
login.school.example
student.school.example
test.school.example
```

如果登入系統設定：

```http
Set-Cookie: access_token=JWT; Domain=school.example; Path=/; Secure; HttpOnly
```

使用者造訪`test.school.example`時，瀏覽器可能自動傳送：

```http
GET / HTTP/1.1
Host: test.school.example
Cookie: access_token=JWT
```

即使Cookie設定HttpOnly，測試網站的伺服器仍可能收到Token。

### 兩種重要風險

**風險A：Cookie洩漏**

> 如果不同子網域由不同團隊管理，共用Domain Cookie可能讓不需要Token的伺服器收到登入憑證。

**風險B：Cookie Tossing**

> 子網域B可能設定父網域的同名Cookie，干擾子網域A的Cookie解析。例如：

```http
Set-Cookie: session=OTHER_VALUE; Domain=school.example; Path=/
```

即使A原本使用Host-only Cookie，瀏覽器也可能在請求A時附帶兩個同名Cookie，造成後端解析上的風險。

### 建議：使用__Host- Cookie

```http
Set-Cookie: __Host-session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax
```

`__Host-`前綴要求：

1. 必須設定Secure。
2. Path必須是`/`。
3. 不可以設定Domain。

因此可以降低跨子網域Cookie植入與共用的風險。

注意：`__Host-`不會防止所有XSS或CSRF攻擊。

## 6. CSRF（Cross-Site Request Forgery）

中文：跨站請求偽造。

### 攻擊原理

假設使用者已登入銀行網站：

```text
https://bank.example
```

瀏覽器保存銀行的Session Cookie。此時使用者開啟惡意網站：

```text
https://evil.example
```

惡意網站可能嘗試讓瀏覽器發送：

```http
POST https://bank.example/transfer
```

如果銀行的Session Cookie會隨該請求送出，且銀行沒有其他CSRF防護，伺服器可能誤以為這是使用者本人要求的轉帳。

### CSRF攻擊流程

```text
1. 使用者登入銀行
       ↓
2. Browser保存Session Cookie
       ↓
3. 使用者開啟惡意網站
       ↓
4. 惡意網站誘使Browser送出Request
       ↓
5. Browser可能自動附帶銀行Cookie
       ↓
6. 銀行若缺乏CSRF防護，可能執行操作
```

**CSRF的核心不是偷走Cookie，而是利用瀏覽器可能自動附帶Cookie的特性，誘使伺服器執行非使用者本意的操作。**

## 7. CSRF防護方法

### 方法A：SameSite Cookie

```http
Set-Cookie: session=abc123; Secure; HttpOnly; SameSite=Lax
```

| SameSite | 行為 |
|---|---|
| Strict | 限制最嚴格，跨站請求不附帶Cookie |
| Lax | 允許部分跨站頂層導覽，例如一般GET連結 |
| None | 允許跨站附帶Cookie，須搭配Secure |

注意：

- SameSite=Lax能阻擋許多傳統跨站POST攻擊。
- SameSite不能取代所有CSRF防護。
- 同一Site內不同子網域通常仍屬Same-site。
- GET不應用於轉帳、刪除等改變資料的操作。

### 方法B：CSRF Token

伺服器產生不可預測的CSRF Token，要求修改資料的Request附帶Token。

```text
Browser送出：
POST /update-profile

Cookie: session=abc123
X-CSRF-Token: RANDOM_CSRF_TOKEN
```

伺服器驗證CSRF Token後，才允許修改資料。攻擊網站即使能誘使瀏覽器送出Request，也不應能取得或產生有效的CSRF Token。

### 方法C：驗證Origin

對敏感操作，後端可檢查HTTP Origin Header，確認請求是否來自允許的來源。Origin驗證通常作為多層防護的一部分。

## 8. 使用DevTools追蹤Cookie

使用Edge或Chrome：

### Step 1：查看Cookie

1. 開啟網站，按F12。
2. 選擇Application。
3. 找到Storage → Cookies。
4. 觀察Name、Domain、Path、HttpOnly、Secure、SameSite。

### Step 2：查看Request

1. 切換Network。
2. 選擇Fetch/XHR。
3. 執行需要登入的操作。
4. 點選API Request。
5. 查看Headers → Request Headers → Cookie。

觀察：

- 哪些Cookie真的被送出？
- Cookie的Domain是否涵蓋其他子網域？
- 是否存在不必要的登入Token共享？

### Step 3：比較不同子網域

假設：

```text
a.school.example
b.school.example
```

觀察兩個網站的Request Headers，確認是否收到相同的Cookie。

注意：只觀察自己有權限測試的網站，不要複製或公開完整Session ID與JWT。

## 9. AI Coding實作練習

### Task 1：比較瀏覽器儲存方式

> 使用HTML與JavaScript製作一個簡單頁面，提供LocalStorage、SessionStorage與Cookie三種資料保存功能。讓使用者輸入暱稱並儲存，再重新整理頁面，觀察三者差異。

### Task 2：觀察Cookie安全屬性

> 使用FastAPI建立一個測試API，回傳Set-Cookie，設定HttpOnly、Secure、SameSite=Lax。請解釋每個屬性的用途，並教我使用DevTools確認Cookie是否儲存及傳送。

### Task 3：分析跨子網域風險

> 假設a.example.com與b.example.com是不同系統，但共用Domain=example.com的Session Cookie。請分析Cookie外洩與Cookie Tossing風險，並提出安全的Cookie設定方式。

### Task 4：分析CSRF

> 解釋為什麼瀏覽器自動附帶Session Cookie可能造成CSRF攻擊，並比較SameSite=Lax與CSRF Token的防護效果。

## 10. 本週重點

1. HTTP是Stateless，需要額外機制維持登入狀態。
2. Cookie可自動附帶Request；LocalStorage與SessionStorage不會。
3. Session ID與JWT都可能成為需要保護的登入憑證。
4. HttpOnly防止JavaScript直接讀取Cookie，但不阻止伺服器收到Cookie。
5. Domain設定過廣可能造成跨子網域Token暴露。
6. Host-only及__Host- Cookie可降低跨子網域共享與植入風險。
7. CSRF利用瀏覽器自動附帶憑證的行為。
8. SameSite與CSRF Token是重要的CSRF防護措施。

## 11. 課後思考

1. 為什麼Cookie會自動送到伺服器，而LocalStorage不會？
2. HttpOnly Cookie是否代表伺服器不可能收到Token？
3. 為什麼Domain=example.com可能讓多個子網域收到相同Session Cookie？
4. Site B能否直接讀取Site A的Host-only Cookie？
5. Cookie Tossing與Cookie Theft有什麼差異？
6. CSRF攻擊者是否一定需要知道使用者的Session ID？
7. SameSite=Lax能否完全防止CSRF？
8. 為什麼API不能只檢查使用者已登入，還需要檢查操作權限？

## 參考資料

- [MDN：HTTP Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [MDN：Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [MDN：Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
- [OWASP：Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP：Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

## 反思：公用電腦登入安全

為什麼不建議在公用電腦登入個人帳號？

- Cookie可能保存Session ID或JWT，讓瀏覽器維持登入狀態。
- LocalStorage可能保存登入相關資料。
- 忘記登出時，下一位使用者可能直接進入帳號。
- **公用電腦可能安裝惡意程式或不安全的瀏覽器擴充功能。**

**若必須使用公用電腦：**
0. **檢查瀏覽器Extensions（擴充功能）**：確認沒有可疑或不明來源的擴充功能，特別注意具有「讀取及變更所有網站資料」權限者。無痕模式也應確認是否允許擴充功能執行。

1. **優先使用無痕模式**（InPrivate / Incognito），降低Cookie、LocalStorage等登入資料殘留的風險。
2. 不勾選「記住我」，不儲存帳號密碼。
3. 使用完畢後，主動登出所有使用過的帳號。
4. 關閉所有無痕視窗，清除該工作階段的瀏覽資料。
5. 避免在不可信的公用電腦操作銀行、個資等敏感系統。

**注意：**

- 無痕模式不代表沒有Extensions執行，部分擴充功能可能被允許在無痕模式運作。
- 即使沒有可疑Extensions，仍可能存在Keylogger、惡意軟體或其他系統層級的監控。
- HttpOnly Cookie可防止一般JavaScript直接讀取Cookie，但不能保證抵擋具有高權限的惡意擴充功能。
- 最安全的方式仍是使用自己信任、持續更新且受到妥善管理的裝置。

**重要：無痕模式主要防止本機瀏覽資料殘留，並不能防止惡意程式、Keylogger或Token在使用期間遭竊。**

- 無痕模式是降低風險的方法，不是安全保證。
- 安全登出（Logout）不應只是前端刪除Cookie，後端也應讓Session或可撤銷的登入憑證失效。
- 對使用JWT的系統尤其重要：即使瀏覽器已刪除JWT，只要該JWT尚未過期且後端沒有撤銷機制，先前遭竊的Token仍可能被使用。

---

# W11 — 專案整合與重構 {#Integration}

> 本週目標：**把期末專案整理到可 Demo、可維護、基本安全。**  
> 不再大量新增功能，先完成核心流程。

## 1. 本週優先順序

```text
核心功能 ≥ 80%
↓
Frontend / API / DB 串接正常
↓
錯誤處理
↓
Secrets 安全
↓
Rate Limiting
↓
小型重構
↓
可 Demo
```

> 原則：先完成，再改善。

## 2. 功能完整度 ≥ 80%

先分類功能：

- Must Have → 一定要完成
- Should Have → 有時間再補
- Nice to Have → 期末後再做

> AI Prompt：這是我的期末專案功能列表。請分類成：1. Must Have 2. Should Have 3. Nice to Have

目前接近期末，請以「能完整 Demo」為優先，不要建議大型新功能。

## 3. 專案整合

確認主要流程：

```text
User Event
↓
JavaScript Function
↓
fetch()
↓
API
↓
Database / External API
↓
JSON
↓
DOM
↓
UI
```

至少確認：  
[x] Public Access正常：可假設帳號demo 80%功能 (你的AI人設)  
[x] 新增正常  
[x] 查詢正常  
[x] 修改正常  
[x] 刪除正常  
[x] Login / Permission 正常  
[x] 錯誤時有提示

## 4. API Key / Secrets

不要直接寫在程式：

```text
API Key
Client Secret
JWT Secret
DB Password
Private Key
```

錯誤：

```python
JWT_SECRET = "my-secret"
```

建議使用：

```text
.env
```

例如：

```env
JWT_SECRET=xxxx
DATABASE_PASSWORD=xxxx
API_KEY=xxxx
```

程式：

```python
import os

jwt_secret = os.getenv("JWT_SECRET")
```

`.gitignore`：

```gitignore
.env
```

可以提供：

```text
.env.example
```

但不要放真正的 Secret。

## 5. Frontend 不要藏 Secret

Browser 中的：

```text
HTML
CSS
JavaScript
```

使用者都可以看到。

所以：

```text
Client Secret
Private API Key
DB Password
Service Account Private Key
```

不能放 Frontend。

需要 Secret 時：

```text
Frontend
↓
Backend
↓
External API
```

## 6. 重構：只做小型修改

不要現在重寫整個專案。只處理：

```text
重複 code
過長 function
命名不清楚
明顯可以共用的 function
```

例如：

```text
validateInput()
sendRequest()
renderResult()
handleError()
```

> AI Prompt：請 review 這支程式。不要重寫整份專案。只找：1. 重複 code 2. 過長 function 3. 命名不清楚 4. 可抽成共用 function 的地方

請提出最小修改，不要改變現有功能。

## 7. 最低錯誤處理

Frontend：

```js
try {
  // request
} catch (error) {
  console.error(error);
  message.textContent = "操作失敗，請稍後再試";
}
```

常見 HTTP status：

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
429 Too Many Requests
500 Internal Server Error
```

至少做到：

```text
成功有結果
失敗有提示
Console 有紀錄
```

## 8. AI 修改後要能回答

1. 改了哪個檔案？
2. 改了哪個 function？
3. 有沒有改 API interface？
4. 有沒有新增 dependency？
5. Secret 放在哪？
6. 是否影響原本功能？

> 如果答不出來：不要直接接受 AI 修改。

## 9. 本週最小 Checklist

[x] 核心功能 ≥ 80%  
[x] 主要 User Flow 可完整操作  
[x] Frontend → API → DB 正常  
[x] API error handling 完成  
[x] .env 不在 GitHub  
[x] 有 .env.example  
[x] 沒有明顯重複或超長 function  
[x] Console 沒有重大 error  
[x] 專案可以完整 Demo

> 結論：接近期末時，AI Coding 的重點不是繼續叫 AI 加功能，而是讓 AI 協助你把現有專案「完成、整理、安全化、準備 Demo」。

---

## W12：部署與整合專題 {#deploy}

> 學習目標：把前 11 週的成果整合成一個完整、可展示的 Web 專案，並理解基本部署、資安與測試概念。

> 本週原則：**不要再大量新增功能，完成、測試、部署、可 Demo 即可。**

> Copilot: 從資安角度審查我的fastapi專案，以及static site部分：
> app.mount(
>     "/",
>     HtmlCssOnlyStaticFiles(directory=public_directory, html=True),
>     name="public",
> )

資安審查發現以下問題；目前未發現與根目錄靜態檔案 mount 本身直接相關的弱點。

| # | Severity | File | Lines | Vulnerability |
|---|----------|------|-------|---------------|
| 1 | 🟠 HIGH | `app/routers/notes.py` | 24-87 | Notes CRUD API 未要求驗證，未授權的遠端使用者可讀取、新增、修改或刪除筆記。 
| 2 | 🟡 MEDIUM | `app/main.py` | 64-82 | `/api/root` 與 `/api/root/co/{cid}` 未要求驗證，可能讓未授權使用者讀取資料庫記錄。 |

已修復審查發現的兩項問題：Notes CRUD 與兩個 root API 現在都要求有效 JWT，並同步更新 README。

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | `app/routers/notes.py` | 23-27 | Notes CRUD 原先未驗證；現已在 router 層要求有效 JWT。 | 10/10 |
| 2 | 🟡 MEDIUM | `app/main.py` | 68-90 | `/api/root` 與 `/api/root/co/{cid}` 原先未驗證；現已要求有效 JWT。 | 9/10 |

靜態檔案 mount 本身未發現問題，未做變更。驗證：`python -m unittest discover -s tests` 通過，6 個測試成功。

> #2 confidence = 9/10, why?

設定為 9/10，因為「未驗證」是確定的，**但「資料是否敏感」無法從程式本身完全確認**。

- 正確性 10/10： /api/root 與 /api/root/co/{cid} 直接查詢資料庫，原本沒有 Depends(get_current_member)，因此可由未登入使用者存取。
- 嚴重度中等： 這些 endpoint 屬於分類資料；若只是一般公開資料，層級可能較低。
- 為何不是 10/10： 尚無明確證據證明資料屬機密、個資或需要授權；專案設計原本已用 JWT 保護同類 /api/subclass endpoint，但沒有針對這兩條路由定義權限規則。
- 因此修復判斷是確定的，僅限「這些資料是否應公開」的業務影響仍需專案確認。

### 1. 最後整合流程

```text
Frontend
↓
fetch()
↓
FastAPI
↓
Database / External API
↓
JSON
↓
DOM / UI
```

確認主要 User Flow 都可以正常完成：

```text
[x] Login / Logout
[x] 查詢
[x] 新增
[x] 修改
[x] 刪除
[x] 權限檢查
[x] 錯誤處理
```

### 2. 部署基本架構

常見架構：

```text
User
↓
HTTPS
↓
Reverse Proxy
↓
FastAPI
↓
Database
```

例如：

```text
Internet
↓
https://example.com
↓
Nginx / IIS / Apache
↓
http://127.0.0.1:8000
↓
FastAPI
```

重點：

- 正式對外服務使用 `https://`
- Reverse Proxy 可負責 TLS termination
- Reverse Proxy → Backend 若使用 HTTP，應限制在 localhost、同主機或可信任內網
- Backend 不應直接暴露不必要的 Port 到 Internet

### 3. Environment Variables / Secrets

不要把以下資料直接寫進程式或 GitHub：

```text
DB Password
JWT Secret
Client Secret
Private API Key
Private Key
```

使用：

```env
DATABASE_URL=...
JWT_SECRET=...
API_KEY=...
```

並確認：

```gitignore
.env
```

可以提供：

```text
.env.example
```

但不要包含真正的 Secret。

### 4. CORS

如果：

```text
Frontend:
https://frontend.example.com

Backend:
https://api.example.com
```

兩者 Origin 不同，需要正確設定 CORS。部署前確認：

```text
[x] Production Frontend Origin 已加入允許清單
[x] localhost 僅保留開發使用
[x] 不隨意使用 Access-Control-Allow-Origin: *
[x] Cookie / Credentials 設定正確
```

### 5. 公開部署前 Checklist

```text
[x] Frontend / API 使用 HTTPS
[x] 沒有 Mixed Content

[x] .env 沒有 Push 到 GitHub
[x] Frontend 沒有 Client Secret / DB Password
[x] Production CORS 設定正確

[x] API 有 Authentication
[x] 敏感操作有 Authorization
[x] Rate Limiting 已檢查

[x] 沒有測試密碼
[x] 沒有真實個資
[x] 沒有 Debug Token / Secret

[x] Console 沒有重大 Error
[x] Network Request 正常
[x] 公開 URL 可以正常操作
```

### 6. 最小 pytest：先知道「自動測試」是什麼

pytest最基本概念。安裝：

```bash
pip install pytest httpx
```

執行：

```bash
pytest
```

pytest 會自動尋找：

```text
test_*.py
*_test.py
```

以及名稱以：

```text
test_
```

開頭的測試函式。

### 7. 最簡單 pytest

例如：

```python
def add(a, b):
    return a + b


def test_add():
    assert add(1, 2) == 3
```

核心只有：

```text
Arrange
→ 準備資料

Act
→ 執行功能

Assert
→ 檢查結果
```

### 8. 測試 FastAPI API

假設：

```python
@app.get("/health")
def health():
    return {"status": "ok"}
```

建立：

```text
tests/test_api.py
```

```python
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
```

執行：

```bash
pytest -q
```

測試流程：

```text
pytest
↓
TestClient
↓
GET /health
↓
FastAPI
↓
Response
↓
assert
```

這樣不用真的啟動公開 Server，也可以測 API。

### 9. API 至少測什麼？

期末不用建立完整 Test Suite。建議至少選 3～5 個核心測試：

[x] /health → 200  
[x] 正常查詢 → 200  
[x] 找不到資料 → 404  
[x] 未登入存取受保護 API → 401  
[x] 沒有權限執行操作 → 403

例如：

```python
def test_not_found():
    response = client.get("/api/items/999999")

    assert response.status_code == 404
```

重點不是追求大量測試，而是確認：

> **正常流程與重要錯誤流程沒有被最後修改破壞。**

### 10. 測試已部署網站：Smoke Test

部署完成後，可以做最基本的 Smoke Test：

> 網站是否真的活著？

例如使用 `httpx`：

```python
import httpx

def test_website_is_online():
    response = httpx.get(
        "https://example.com",
        timeout=10
    )

    assert response.status_code == 200
```

也可以測公開 API：

```python
import httpx

def test_public_health_api():
    response = httpx.get(
        "https://example.com/api/health",
        timeout=10
    )

    assert response.status_code == 200
    assert response.json()["status"] == "ok"
```

這和前面的 `TestClient` 不同：

```text
TestClient
→ 測本機 FastAPI application

httpx + 公開 URL
→ 測真正部署後的服務
```

### 11. Website 不只看 HTTP 200

HTTP 200 只能證明：

```text
Server 有回應
```

不能證明：

```text
所有按鈕都能正常使用
```

因此最後仍要手動測一次主要 User Flow：

```text
Open Website
↓
Login
↓
查詢資料
↓
新增 / 修改
↓
Logout
```

並使用 DevTools：

```text
Console
Network
Application
```

檢查錯誤。

### 12. AI Coding：請 AI 幫忙產生測試

可以直接把現有 FastAPI endpoint 給 AI：

```text
這是我的 FastAPI API。

請為核心功能建立最小 pytest 測試。

需求：
1. 使用 FastAPI TestClient
2. 只測核心 User Flow
3. 至少包含正常成功案例
4. 至少包含 401 / 403 / 404 其中的重要錯誤案例
5. 不修改原本 API business logic
6. 說明每個 test 在驗證什麼
```

AI 產生後仍要自己確認：

```text
測試是否真的對應目前 API？
Expected status code 是否正確？
Test data 是否會污染正式 DB？
有沒有使用真正 Production Secret？
```

### 13. 最後一次 AI Project Review

部署前可以問：

```text
我要準備期末 Demo 與公開部署。請不要新增大型功能。請依序檢查：
1. 核心 User Flow
2. API error handling
3. Authentication / Authorization
4. Environment Variables / Secrets
5. CORS
6. HTTPS / Deployment
7. pytest 是否涵蓋核心 API
8. Console / Network 是否有明顯問題

請將問題分成：
- 必須修
- 建議修
- Demo 後再處理

優先提供最小修改。
```

### 14. W12 最終 Checklist

[x] 核心功能完成  
[x] Frontend → API → DB 正常  
[x] Login / Permission 正常

[x] HTTPS / Reverse Proxy 設定正確  
[x] Secrets 使用 Environment Variables  
[x] .env 未進 GitHub  
[x] CORS 設定正確  
[x] Backend 沒有不必要地直接暴露

[x] pytest 可以執行  
[x] 核心 API 至少有基本測試  
[x] 部署後網址 Smoke Test 正常

[x] Console 無重大 Error  
[x] Network 無異常 Request  
[x] 主要 User Flow 已人工測試

[x] 公開 Deployment URL 可以 Demo

> 完成專案不是「程式可以跑」而已，而是核心功能可測試、可安全部署，最後能從公開網址完整 Demo。
> **藉由此過程學習到完整系統架構，更清楚如何AI coding**
