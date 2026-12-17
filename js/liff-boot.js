/** LINE 裡才自動登入。一般瀏覽器用 Gmail，已有站內登入就不再跳 LINE。 */
(function () {
  function loadSdk() {
    return new Promise(function (resolve, reject) {
      if (window.liff) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = "https://static.line-scdn.net/liff/edge/2/sdk.js";
      s.onload = function () {
        resolve();
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function exchangeIdToken(idToken) {
    const res = await fetch("api/auth/line/liff", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: idToken }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error("LINE 登入失敗：" + res.status + " " + text);
    }
    return res.json();
  }

  async function alreadySignedIn() {
    try {
      const res = await fetch("api/auth/me", { credentials: "same-origin" });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  async function boot() {
    if (await alreadySignedIn()) return;

    let config;
    try {
      const res = await fetch("api/config", { credentials: "same-origin" });
      if (!res.ok) return;
      config = await res.json();
    } catch (e) {
      return;
    }
    const liffId = config && config.liffIdFoot;
    if (!liffId) {
      sessionStorage.removeItem("auth_logged_out");
      return;
    }

    await loadSdk();
    await liff.init({ liffId: liffId });
    if (sessionStorage.getItem("auth_logged_out") === "1") {
      if (liff.isLoggedIn()) liff.logout();
      return;
    }
    if (!liff.isLoggedIn()) {
      // 外部瀏覽器不要再跳一次 LINE；只有開在 LINE 裡才登入。
      if (liff.isInClient()) liff.login();
      return;
    }
    const idToken = liff.getIDToken();
    if (!idToken) {
      console.warn("LIFF 無 id_token：請在 Console 勾選 openid scope");
      return;
    }
    await exchangeIdToken(idToken);
    if (window.SpaRouter && typeof window.SpaRouter.setAuthed === "function") {
      window.SpaRouter.setAuthed(true);
    }
    if (typeof window.loadAccount === "function") {
      await window.loadAccount();
    }
    if (typeof window.loadNavigation === "function") {
      window.loadNavigation();
    }
    // LINE 登入不換頁：重跑目前頁面，總覽的 CSI 圖等登入後的內容才會出現。
    const router = window.SpaRouter;
    if (router && typeof router.current === "function" && router.current()) {
      await router.activate(router.current(), { search: location.search || "" });
    }
  }

  window.LiffBoot = { boot: boot };
  // 等 DOM；router boot 前後都可，失敗不擋 SPA
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      boot().catch(function (e) {
        console.error(e);
      });
    });
  } else {
    boot().catch(function (e) {
      console.error(e);
    });
  }
})();
