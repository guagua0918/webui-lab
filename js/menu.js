(function () {
  const CATALOG_NAME = "運動分類";

  const PAGE_SIZE = 8;

  const lead = document.getElementById("menu-lead");
  const crumbEl = document.getElementById("browse-crumb");
  const searchForm = document.getElementById("catalog-search");
  const categorySelect = document.getElementById("catalog-category");
  const queryInput = document.getElementById("catalog-q");
  const resultCount = document.getElementById("result-count");
  const exerciseList = document.getElementById("exercise-list");
  const pagerEl = document.getElementById("catalog-pager");
  const viewSearch = document.getElementById("view-search");
  const viewDetail = document.getElementById("view-detail");
  const myMenuSection = document.getElementById("my-menu-section");
  const myMenuList = document.getElementById("my-menu-list");
  const myMenuMeta = document.getElementById("my-menu-meta");

  /** @type {{ cid: number, name: string }[]} */
  let stack = [];
  let page = 1;
  let query = "";
  /** @type {{ cid: number, name: string, code: string } | null} */
  let myMenu = null;
  /** @type {Set<number>} */
  let myMenuOids = new Set();

  function showLeadError(message) {
    if (!lead) return;
    lead.hidden = false;
    lead.textContent = message;
  }

  function doseLine(item) {
    const bits = [];
    if (item.sets != null) bits.push(item.sets + " 組");
    if (item.reps != null) bits.push(item.reps + " 次");
    if (item.hold_seconds != null) bits.push("維持 " + item.hold_seconds + " 秒");
    if (item.frequency) bits.push(item.frequency);
    return bits.join(" · ");
  }

  function youtubeId(url) {
    if (!url) return null;
    const text = String(url).trim();
    const short = text.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/);
    if (short) return short[1];
    const watch = text.match(/[?&]v=([A-Za-z0-9_-]{6,})/);
    if (watch) return watch[1];
    const embed = text.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/);
    if (embed) return embed[1];
    return null;
  }

  function youtubeEmbedSrc(url) {
    const id = youtubeId(url);
    if (id) return "https://www.youtube.com/embed/" + id;
    if (url && /^https?:\/\//i.test(String(url).trim())) return String(url).trim();
    return null;
  }

  function thumbSrc(item) {
    if (item.picture) return item.picture;
    const id = youtubeId(item.video_path);
    if (id) return "https://img.youtube.com/vi/" + id + "/hqdefault.jpg";
    return null;
  }

  function truncate(text, max) {
    const s = (text || "").trim();
    if (s.length <= max) return s;
    return s.slice(0, max - 1) + "…";
  }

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
    if (response.status === 204) return null;
    return response.json();
  }

  function showSearch() {
    viewDetail.hidden = true;
    viewDetail.replaceChildren();
    viewSearch.hidden = false;
    if (myMenuSection) myMenuSection.hidden = false;
  }

  async function loadMyMenu() {
    myMenu = await api("api/menu/me");
    const data = await api("api/objectlist/cid/" + myMenu.cid + "?page=1&size=100");
    const items = data.items || [];
    myMenuOids = new Set(items.map(function (it) { return it.oid; }));
    if (myMenuMeta) {
      myMenuMeta.textContent = (myMenu.label || "我的菜單") + " · " + myMenuOids.size + " 個動作";
    }
    myMenuList.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "還沒有動作，從下方目錄按「加入菜單」。";
      myMenuList.append(empty);
      return;
    }
    items.forEach(function (item) {
      const row = document.createElement("article");
      row.className = "menu-item";
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.addEventListener("click", function () { openDetail(item.oid); });
      row.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDetail(item.oid);
        }
      });

      const left = document.createElement("div");
      left.className = "menu-item-body";
      const strong = document.createElement("strong");
      strong.textContent = item.title || ("#" + item.oid);
      const muted = document.createElement("p");
      muted.className = "muted";
      muted.textContent = truncate(item.des, 48);
      left.append(strong, muted);

      const actions = document.createElement("div");
      actions.className = "menu-actions";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "menu-action menu-action-remove";
      rm.textContent = "移除";
      rm.addEventListener("click", async function (event) {
        event.stopPropagation();
        rm.disabled = true;
        try {
          await api("api/menu/me/items/" + item.oid, { method: "DELETE" });
          await loadMyMenu();
          renderBrowse();
        } catch (err) {
          rm.disabled = false;
          alert(err.message);
        }
      });
      actions.append(rm);
      row.append(left, actions);
      myMenuList.append(row);
    });
  }

  async function addToMenu(oid) {
    await api("api/menu/me/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oid: oid }),
    });
    await loadMyMenu();
  }

  function renderCrumb() {
    crumbEl.replaceChildren();
    stack.forEach(function (node, index) {
      if (index) {
        const sep = document.createElement("span");
        sep.textContent = " / ";
        crumbEl.append(sep);
      }
      if (index === stack.length - 1) {
        const here = document.createElement("span");
        here.textContent = node.name;
        crumbEl.append(here);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "crumb-link";
      btn.textContent = node.name;
      btn.addEventListener("click", function () {
        stack = stack.slice(0, index + 1);
        page = 1;
        query = "";
        if (queryInput) queryInput.value = "";
        renderBrowse();
      });
      crumbEl.append(btn);
    });
  }

  function renderObjects(items) {
    exerciseList.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = query ? "找不到符合的動作。" : "這一層沒有直接掛上的動作。";
      exerciseList.append(empty);
      return;
    }
    items.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "ex-item";
      card.style.cursor = "pointer";

      const thumb = document.createElement("div");
      thumb.className = "ex-thumb";
      const src = thumbSrc(item);
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);
      } else {
        thumb.classList.add("is-placeholder");
        thumb.textContent = (item.title || "?").slice(0, 1);
      }

      const body = document.createElement("div");
      body.className = "ex-item-body";
      const title = document.createElement("strong");
      title.textContent = item.title || ("#" + item.oid);
      const purpose = document.createElement("p");
      purpose.className = "muted";
      purpose.textContent = truncate(item.des, 56);
      body.append(title, purpose);

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-ghost";
      addBtn.style.margin = "0.35rem 0 0";
      addBtn.style.width = "auto";
      addBtn.style.padding = "0.45rem 0.75rem";
      if (myMenuOids.has(item.oid)) {
        addBtn.textContent = "已在菜單";
        addBtn.disabled = true;
      } else {
        addBtn.textContent = "加入菜單";
        addBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          addToMenu(item.oid).then(function () {
            addBtn.textContent = "已在菜單";
            addBtn.disabled = true;
          }).catch(function (err) {
            alert(err.message);
          });
        });
      }
      body.append(addBtn);
      card.append(thumb, body);
      card.addEventListener("click", function () { openDetail(item.oid); });
      exerciseList.append(card);
    });
  }

  function renderCategorySelect(folders) {
    if (!categorySelect) return;
    categorySelect.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = folders.length ? "分類" : "沒有子分類";
    categorySelect.append(placeholder);
    folders.forEach(function (row) {
      const option = document.createElement("option");
      option.value = String(row.cid);
      option.textContent = row.child_name;
      option.dataset.name = row.child_name;
      categorySelect.append(option);
    });
    categorySelect.value = "";
    categorySelect.disabled = !folders.length;
  }

  function renderPager(totalPages) {
    if (!pagerEl) return;
    pagerEl.replaceChildren();
    if (totalPages <= 1) {
      pagerEl.hidden = true;
      return;
    }
    pagerEl.hidden = false;
    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "btn btn-ghost";
    prev.textContent = "上一頁";
    prev.disabled = page <= 1;
    prev.addEventListener("click", function () {
      if (page <= 1) return;
      page -= 1;
      renderBrowse().catch(function (err) { showLeadError(err.message); });
    });
    const info = document.createElement("span");
    info.className = "pager-info";
    info.textContent = page + " / " + totalPages;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn-ghost";
    next.textContent = "下一頁";
    next.disabled = page >= totalPages;
    next.addEventListener("click", function () {
      if (page >= totalPages) return;
      page += 1;
      renderBrowse().catch(function (err) { showLeadError(err.message); });
    });
    pagerEl.append(prev, info, next);
  }

  async function renderBrowse() {
    const current = stack[stack.length - 1];
    if (!current) return;
    renderCrumb();
    const folders = await api("api/subclass/pcid/" + current.cid);
    const params = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) });
    if (query) params.set("q", query);
    const objects = await api("api/objectlist/cid/" + current.cid + "?" + params.toString());
    const totalPages = objects.total_pages || 0;
    if (page > 1 && totalPages > 0 && page > totalPages) {
      page = totalPages;
      return renderBrowse();
    }
    renderCategorySelect(folders);
    const items = objects.items || [];
    const total = objects.total != null ? objects.total : items.length;
    resultCount.hidden = false;
    resultCount.textContent = query
      ? "「" + query + "」共 " + total + " 個動作"
      : "這一層共 " + total + " 個動作";
    renderObjects(items);
    renderPager(totalPages);
  }

  async function openDetail(oid) {
    try {
      const ex = await api("api/object/oid/" + oid);
      viewSearch.hidden = true;
      if (myMenuSection) myMenuSection.hidden = true;
      viewDetail.hidden = false;
      viewDetail.replaceChildren();

      const back = document.createElement("button");
      back.type = "button";
      back.className = "crumb-link";
      back.textContent = "← 回目錄";
      back.addEventListener("click", function () {
        showSearch();
        renderBrowse();
      });
      viewDetail.append(back);

      const head = document.createElement("article");
      head.className = "card";
      const h2 = document.createElement("h2");
      h2.textContent = ex.title || ("#" + ex.oid);
      const purpose = document.createElement("p");
      purpose.className = "muted";
      purpose.textContent = ex.purpose || ex.des || "";
      const dose = document.createElement("p");
      dose.className = "ex-meta";
      dose.textContent = doseLine(ex);
      head.append(h2, purpose);
      if (dose.textContent) head.append(dose);
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary";
      if (myMenuOids.has(ex.oid)) {
        addBtn.textContent = "已在我的菜單";
        addBtn.disabled = true;
      } else {
        addBtn.textContent = "加入我的菜單";
        addBtn.addEventListener("click", function () {
          addToMenu(ex.oid).then(function () {
            addBtn.textContent = "已在我的菜單";
            addBtn.disabled = true;
          }).catch(function (err) { alert(err.message); });
        });
      }
      head.append(addBtn);
      viewDetail.append(head);

      const embedSrc = youtubeEmbedSrc(ex.video_path);
      if (embedSrc) {
        const videoCard = document.createElement("article");
        videoCard.className = "card";
        const h3 = document.createElement("h3");
        h3.textContent = "示範影片";
        const frameWrap = document.createElement("div");
        frameWrap.className = "video-frame";
        const iframe = document.createElement("iframe");
        iframe.src = embedSrc;
        iframe.title = (ex.title || "示範") + " 影片";
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute(
          "allow",
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        );
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        frameWrap.append(iframe);
        videoCard.append(h3, frameWrap);
        viewDetail.append(videoCard);
      }

      if (ex.steps && ex.steps.length) {
        const stepsCard = document.createElement("article");
        stepsCard.className = "card";
        const h3 = document.createElement("h3");
        h3.textContent = "步驟";
        const ol = document.createElement("ol");
        ol.className = "list";
        ex.steps.forEach(function (step) {
          const li = document.createElement("li");
          li.textContent = step;
          ol.append(li);
        });
        stepsCard.append(h3, ol);
        viewDetail.append(stepsCard);
      }
    } catch (error) {
      showLeadError(error.message || "載入失敗");
      console.error(error);
    }
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", function () {
      const cid = Number(categorySelect.value);
      if (!cid) return;
      const option = categorySelect.selectedOptions[0];
      const name = (option && option.dataset.name) || option.textContent;
      stack.push({ cid: cid, name: name });
      page = 1;
      query = "";
      if (queryInput) queryInput.value = "";
      renderBrowse().catch(function (err) { showLeadError(err.message); });
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      query = queryInput ? queryInput.value.trim() : "";
      page = 1;
      renderBrowse().catch(function (err) { showLeadError(err.message); });
    });
  }

  async function boot() {
    lead.hidden = true;
    page = 1;
    query = "";
    if (queryInput) queryInput.value = "";
    await loadMyMenu();
    const roots = await api("api/subclass/pcid/0");
    const catalogRow = roots.find(function (row) {
      return row.child_name === CATALOG_NAME;
    });
    if (!catalogRow) throw new Error("找不到「運動分類」目錄");
    stack = [{ cid: catalogRow.cid, name: catalogRow.child_name }];
    await renderBrowse();
  }

  window.Pages = window.Pages || {};
  window.Pages.menu = {
    enter: function () {
      showSearch();
      return boot().catch(function (error) {
        showLeadError(error.message || "載入失敗");
        console.error(error);
      });
    },
    leave: function () {},
  };
})();
