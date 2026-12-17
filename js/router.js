/** SPA History 路由：切換 data-view，呼叫 Pages.*.enter / leave */
(function () {
  const ROUTES = {
    index: { title: "總覽｜足弓小幫手", sub: "居家評估與矯正練習" },
    scan: { title: "足印掃描｜足弓小幫手", sub: "靜態足印評估", protected: true },
    menu: { title: "運動菜單｜足弓小幫手", sub: "我的運動菜單", protected: true },
    exercise: { title: "踮腳後足角｜足弓小幫手", sub: "踮腳後足角", protected: true },
    guide: { title: "教學｜足弓小幫手", sub: "拍攝與練習教學" },
    settings: { title: "個人設定｜足弓小幫手", sub: "個人設定" },
    about: { title: "免責｜足弓小幫手", sub: "關於與免責" },
  };

  const brandSub = document.getElementById("brand-sub");
  let current = null;
  let authed = null; // null=未知, true/false

  function normalizePath(pathname) {
    const part = String(pathname || "").replace(/\/+$/, "").split("/").pop() || "";
    if (!part || part === "index.html" || part === "index") return "index";
    return part.replace(/\.html$/, "");
  }

  function pathFor(name) {
    return name === "index" ? "./" : name;
  }

  function isSpaRoute(name) {
    return Object.prototype.hasOwnProperty.call(ROUTES, name);
  }

  function showView(name) {
    document.querySelectorAll("#view-root > [data-view]").forEach(function (el) {
      el.hidden = el.getAttribute("data-view") !== name;
    });
  }

  function setChrome(name) {
    const meta = ROUTES[name] || ROUTES.index;
    document.title = meta.title;
    if (brandSub) brandSub.textContent = meta.sub;
    document.querySelectorAll(".bottom-nav a[data-spa], .bottom-nav a[href]").forEach(function (link) {
      const href = (link.getAttribute("href") || "").replace(/\.html$/, "");
      const key = href === "index" || href === "" || href === "./" ? "index" : href;
      link.classList.toggle("active", key === name);
    });
  }

  async function ensureAuth() {
    if (authed !== null) return authed;
    try {
      const response = await fetch("api/auth/me", { credentials: "same-origin" });
      authed = response.ok;
    } catch (e) {
      authed = false;
    }
    return authed;
  }

  function showGate(message) {
    const title = document.getElementById("gate-title");
    const lead = document.getElementById("gate-lead");
    if (title) title.textContent = message || "請先登入";
    if (lead) {
      lead.hidden = message !== "請先登入";
      lead.textContent = "掃描、運動和運動菜單要登入才能看。";
    }
    showView("gate");
    setChrome(current || "index");
  }

  async function activate(name, options) {
    const opts = options || {};
    const route = isSpaRoute(name) ? name : "index";
    const prev = current;

    if (prev && prev !== route && window.Pages && window.Pages[prev] && typeof window.Pages[prev].leave === "function") {
      try {
        window.Pages[prev].leave();
      } catch (e) {
        console.error(e);
      }
    }

    current = route;
    const meta = ROUTES[route];

    if (meta.protected) {
      const ok = await ensureAuth();
      if (!ok) {
        showGate("請先登入");
        if (typeof window.onSpaRoute === "function") window.onSpaRoute(route, { gated: true });
        return;
      }
    }

    showView(route);
    setChrome(route);

    if (window.Pages && window.Pages[route] && typeof window.Pages[route].enter === "function") {
      try {
        await window.Pages[route].enter(opts);
      } catch (e) {
        console.error(e);
      }
    }

    if (typeof window.onSpaRoute === "function") window.onSpaRoute(route, { gated: false });
  }

  function navigate(name, options) {
    const route = isSpaRoute(name) ? name : "index";
    const url = pathFor(route);
    const search = (options && options.search) || "";
    history.pushState({ view: route }, "", url + search);
    return activate(route, options);
  }

  function replace(name, options) {
    const route = isSpaRoute(name) ? name : "index";
    const url = pathFor(route);
    const search = (options && options.search) || "";
    history.replaceState({ view: route }, "", url + search);
    return activate(route, options);
  }

  function linkRoute(anchor) {
    if (!anchor || anchor.target === "_blank") return null;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("api/") || href.startsWith("http") || href.startsWith("mailto:")) return null;
    if (href === "storage" || href.startsWith("storage")) return null; // 獨立實驗頁
    const pathOnly = href.split("?")[0].replace(/^\.\//, "");
    const name = normalizePath(pathOnly);
    if (!isSpaRoute(name)) return null;
    return { name: name, search: href.indexOf("?") >= 0 ? "?" + href.split("?").slice(1).join("?") : "" };
  }

  document.addEventListener("click", function (event) {
    const a = event.target.closest("a[href]");
    if (!a) return;
    // data-spa 或可辨識的站內路徑都攔截
    const info = linkRoute(a);
    if (!info) return;
    event.preventDefault();
    navigate(info.name, { search: info.search });
  });

  window.addEventListener("popstate", function () {
    const name = normalizePath(location.pathname);
    activate(name, { search: location.search || "" });
  });

  window.SpaRouter = {
    ROUTES: ROUTES,
    normalizePath: normalizePath,
    isSpaRoute: isSpaRoute,
    current: function () {
      return current;
    },
    navigate: navigate,
    replace: replace,
    activate: activate,
    setAuthed: function (value) {
      authed = value;
    },
    showGate: showGate,
    isProtected: function (name) {
      return !!(ROUTES[name] && ROUTES[name].protected);
    },
  };

  window.Pages = window.Pages || {};

  // 初次進入由 index.html 在頁腳本載入後呼叫 SpaRouter.boot()
  window.SpaRouter.boot = function () {
    const bootName = normalizePath(location.pathname);
    const params = new URLSearchParams(location.search);
    params.delete("login");
    const search = params.toString() ? "?" + params.toString() : "";
    return replace(bootName, { search: search });
  };
})();
