/** LINE LIFF：有設定 LIFF_ID 且在 LINE／外部瀏覽器走 LIFF 時，用 id_token 換站內 JWT Cookie */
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

  async function boot() {
    let config;
    try {
      const res = await fetch("api/config", { credentials: "same-origin" });
      if (!res.ok) return;
      config = await res.json();
    } catch (e) {
      return;
    }
    const liffId = config && config.liffIdFoot;
    if (!liffId) return;

    await loadSdk();
    await liff.init({ liffId: liffId });
    if (!liff.isLoggedIn()) {
      liff.login();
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
