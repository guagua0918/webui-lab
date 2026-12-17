/** 底欄 subclass 連結；護欄改由 SpaRouter 處理 */
const PAGES = {
  "掃描": { href: "scan", icon: "👣" },
  "運動菜單": { href: "menu", icon: "☰" },
  "運動": { href: "exercise", icon: "◎" },
};

const slot = document.getElementById("nav-subclass");

function currentPage() {
  if (window.SpaRouter && typeof window.SpaRouter.current === "function" && window.SpaRouter.current()) {
    return window.SpaRouter.current();
  }
  const part = location.pathname.replace(/\/+$/, "").split("/").pop();
  if (!part || part === "index.html") return "index";
  return part.replace(/\.html$/, "") || "index";
}

function isProtected(page) {
  if (window.SpaRouter && typeof window.SpaRouter.isProtected === "function") {
    return window.SpaRouter.isProtected(page);
  }
  return Object.values(PAGES).some(function (item) {
    return item.href === page;
  });
}

function markActive() {
  const page = currentPage();
  document.querySelectorAll(".bottom-nav a").forEach(function (link) {
    const href = (link.getAttribute("href") || "").replace(/\.html$/, "");
    const key = href === "index" || href === "" || href === "./" ? "index" : href;
    link.classList.toggle("active", key === page);
  });
}

function renderItems(items) {
  if (!slot) return;
  slot.replaceChildren();
  items.forEach(function (item) {
    const page = PAGES[item.child_name];
    if (!page) return;
    const link = document.createElement("a");
    link.href = page.href;
    link.setAttribute("data-spa", "");
    const icon = document.createElement("span");
    icon.className = "icon";
    icon.textContent = page.icon;
    link.append(icon, document.createTextNode(item.child_name));
    slot.append(link);
  });
  markActive();
}

async function loadNavigation() {
  markActive();
  try {
    const response = await fetch("api/subclass/pcid/1", { credentials: "same-origin" });
    if (response.status === 401) {
      if (window.SpaRouter) window.SpaRouter.setAuthed(false);
      document.querySelectorAll("a[data-spa], .bottom-nav a").forEach(function (link) {
        const href = (link.getAttribute("href") || "").replace(/\.html$/, "");
        if (isProtected(href)) link.hidden = true;
      });
      if (isProtected(currentPage()) && window.SpaRouter) {
        window.SpaRouter.showGate("請先登入");
      }
      return;
    }
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    if (window.SpaRouter) window.SpaRouter.setAuthed(true);
    renderItems(await response.json());
  } catch (error) {
    console.error("無法載入目錄", error);
    if (isProtected(currentPage()) && window.SpaRouter) {
      window.SpaRouter.showGate("目錄讀取失敗");
    }
  }
}

window.onSpaRoute = function () {
  markActive();
};

loadNavigation();
window.loadNavigation = loadNavigation;
