/** 運動偵測：從我的菜單選動作，重用掃描 API（/api/scan/*） */
(function () {
  const lead = document.getElementById("detect-lead");
  const listEl = document.getElementById("detect-menu-list");
  const panelPick = document.getElementById("panel-pick");
  const panelActive = document.getElementById("panel-active");
  const activeTitle = document.getElementById("active-title");
  const activeDes = document.getElementById("active-des");
  const activeDose = document.getElementById("active-dose");
  const btnStart = document.getElementById("btn-start-scan");
  const btnBack = document.getElementById("btn-back-pick");

  let selected = null;

  async function api(path, options) {
    const response = await fetch(path, Object.assign({ credentials: "same-origin" }, options || {}));
    if (response.status === 401) throw new Error("請先登入");
    if (!response.ok) {
      let msg = "HTTP " + response.status;
      try {
        const body = await response.json();
        if (body && body.error) msg = body.error;
      } catch (e) { /* ignore */ }
      throw new Error(msg);
    }
    return response.json();
  }

  function doseLine(item) {
    const bits = [];
    if (item.sets != null) bits.push(item.sets + " 組");
    if (item.reps != null) bits.push(item.reps + " 次");
    if (item.hold_seconds != null) bits.push("維持 " + item.hold_seconds + " 秒");
    if (item.frequency) bits.push(item.frequency);
    return bits.join(" · ");
  }

  function showPick() {
    panelPick.hidden = false;
    panelActive.hidden = true;
    selected = null;
  }

  function showActive(item) {
    selected = item;
    panelPick.hidden = true;
    panelActive.hidden = false;
    activeTitle.textContent = item.title || ("#" + item.oid);
    activeDes.textContent = item.des || "";
    activeDose.textContent = doseLine(item);
  }

  async function loadMenu() {
    listEl.replaceChildren();
    await api("api/menu/me");
    const data = await api("api/menu/me/items?page=1&size=100");
    const items = data.items || [];
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "菜單是空的。";
      listEl.append(empty);
      return;
    }
    items.forEach(function (item) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ex-item";
      const body = document.createElement("div");
      body.className = "ex-item-body";
      const title = document.createElement("strong");
      title.textContent = item.title || ("#" + item.oid);
      const des = document.createElement("p");
      des.className = "muted";
      des.textContent = item.des || "";
      body.append(title, des);
      btn.append(body);
      btn.addEventListener("click", function () {
        showActive(item);
      });
      listEl.append(btn);
    });

    const params = new URLSearchParams(location.search);
    const want = Number(params.get("oid"));
    if (want) {
      const hit = items.find(function (it) { return it.oid === want; });
      if (hit) showActive(hit);
    }
  }

  btnBack.addEventListener("click", showPick);

  btnStart.addEventListener("click", function () {
    if (!selected) return;
    // 不在這裡建 session：scan.js 會呼叫 POST api/scan/sessions
    sessionStorage.setItem(
      "exercise_detect",
      JSON.stringify({
        oid: selected.oid,
        title: selected.title || ("#" + selected.oid),
      })
    );
    if (window.SpaRouter) {
      window.SpaRouter.navigate("scan");
    } else {
      location.href = "scan";
    }
  });

  async function boot() {
    try {
      lead.textContent = "從我的菜單選動作，接著用掃描 API 做足印偵測";
      showPick();
      await loadMenu();
    } catch (err) {
      lead.textContent = err.message || "載入失敗";
    }
  }

  window.Pages = window.Pages || {};
  window.Pages.exercise = {
    enter: function () {
      return boot();
    },
    leave: function () {
      selected = null;
    },
  };
})();
