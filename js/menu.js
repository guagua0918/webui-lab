(function () {
  const CATALOG_NAME = "運動分類";

  const PAGE_SIZE = 8;
  const TYPE_DELAY_MS = 250;
  const SUGGEST_CATEGORIES = 4;
  const SUGGEST_EXERCISES = 5;

  const lead = document.getElementById("menu-lead");
  const searchForm = document.getElementById("catalog-search");
  const categorySelect = document.getElementById("catalog-category");
  const queryInput = document.getElementById("catalog-q");
  const suggestEl = document.getElementById("catalog-suggest");
  const resultCount = document.getElementById("result-count");
  const exerciseList = document.getElementById("exercise-list");
  const pagerEl = document.getElementById("catalog-pager");
  const viewSearch = document.getElementById("view-search");
  const viewDetail = document.getElementById("view-detail");
  const myMenuSection = document.getElementById("my-menu-section");
  const myMenuList = document.getElementById("my-menu-list");
  const myMenuMeta = document.getElementById("my-menu-meta");

  /** @type {{ cid: number, name: string } | null} */
  let catalog = null;
  /** 下拉裡的子分類，搜尋建議也用這份 @type {{ cid: number, name: string, group: string }[]} */
  let categories = [];
  /** @type {{ cid: number, name: string } | null} */
  let current = null;
  let page = 1;
  let query = "";
  let browseToken = 0;
  let typeTimer = 0;
  /** @type {{ kind: string, label: string, run: () => void }[]} */
  let suggestions = [];
  let activeSuggestion = -1;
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

  /** 目錄下兩層：群組（訓練目標、姿勢…）→ 子分類，各用一次 subclass 取直接子節點。 */
  async function loadCategories() {
    const groups = await api("api/subclass/pcid/" + catalog.cid);
    const children = await Promise.all(groups.map(function (group) {
      return api("api/subclass/pcid/" + group.cid);
    }));
    categories = [];
    categorySelect.replaceChildren();
    const all = document.createElement("option");
    all.value = String(catalog.cid);
    all.textContent = "全部動作";
    categorySelect.append(all);
    groups.forEach(function (group, i) {
      const leaves = children[i].length ? children[i] : [group];
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.child_name;
      leaves.forEach(function (leaf) {
        const option = document.createElement("option");
        option.value = String(leaf.cid);
        option.textContent = leaf.child_name;
        optgroup.append(option);
        categories.push({ cid: leaf.cid, name: leaf.child_name, group: group.child_name });
      });
      categorySelect.append(optgroup);
    });
    categorySelect.value = String(current.cid);
  }

  function selectCategory(cid) {
    const found = categories.find(function (c) { return c.cid === cid; });
    current = found ? { cid: found.cid, name: found.name } : catalog;
    categorySelect.value = String(current.cid);
    page = 1;
    query = "";
    queryInput.value = "";
    closeSuggestions();
    renderBrowse().catch(function (err) { showLeadError(err.message); });
  }

  function renderObjects(items) {
    exerciseList.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = query ? "找不到符合的動作。" : "這個分類還沒有動作。";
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
      addBtn.className = "btn btn-ghost btn-compact";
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

  /** 回傳這次的動作列表；較晚送出的請求先回來時，舊的結果直接丟掉。 */
  async function renderBrowse() {
    if (!current) return null;
    const token = ++browseToken;
    const params = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) });
    if (query) params.set("q", query);
    const objects = await api("api/objectlist/cid/" + current.cid + "?" + params.toString());
    if (token !== browseToken) return null;
    const totalPages = objects.total_pages || 0;
    if (page > 1 && totalPages > 0 && page > totalPages) {
      page = totalPages;
      return renderBrowse();
    }
    const items = objects.items || [];
    const total = objects.total != null ? objects.total : items.length;
    const where = current.cid === catalog.cid ? "" : "「" + current.name + "」";
    resultCount.hidden = false;
    resultCount.textContent = query
      ? where + "符合「" + query + "」共 " + total + " 個動作"
      : (where || "全部") + "共 " + total + " 個動作";
    renderObjects(items);
    renderPager(totalPages);
    return items;
  }

  function closeSuggestions() {
    suggestions = [];
    activeSuggestion = -1;
    suggestEl.hidden = true;
    suggestEl.replaceChildren();
    queryInput.setAttribute("aria-expanded", "false");
    queryInput.removeAttribute("aria-activedescendant");
  }

  function highlightSuggestion(index) {
    activeSuggestion = index;
    suggestEl.querySelectorAll(".suggest-item").forEach(function (li, i) {
      li.classList.toggle("is-active", i === index);
      li.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    if (index >= 0) queryInput.setAttribute("aria-activedescendant", "catalog-suggest-" + index);
    else queryInput.removeAttribute("aria-activedescendant");
  }

  function renderSuggestions(text, items) {
    const needle = text.toLowerCase();
    const catHits = categories
      .filter(function (c) { return c.cid !== current.cid && c.name.toLowerCase().includes(needle); })
      .slice(0, SUGGEST_CATEGORIES)
      .map(function (c) {
        return { kind: "分類", label: c.name, run: function () { selectCategory(c.cid); } };
      });
    const exHits = (items || []).slice(0, SUGGEST_EXERCISES).map(function (item) {
      return {
        kind: "動作",
        label: item.title || ("#" + item.oid),
        run: function () { closeSuggestions(); openDetail(item.oid); },
      };
    });
    suggestions = catHits.concat(exHits);
    suggestEl.replaceChildren();
    if (!suggestions.length) {
      closeSuggestions();
      return;
    }
    suggestions.forEach(function (s, i) {
      const li = document.createElement("li");
      li.className = "suggest-item";
      li.id = "catalog-suggest-" + i;
      li.setAttribute("role", "option");
      const kind = document.createElement("span");
      kind.className = "suggest-kind";
      kind.textContent = s.kind;
      const label = document.createElement("span");
      label.textContent = s.label;
      li.append(kind, label);
      // mousedown 先於 input 的 blur，避免清單先被關掉
      li.addEventListener("mousedown", function (event) {
        event.preventDefault();
        s.run();
      });
      suggestEl.append(li);
    });
    activeSuggestion = -1;
    suggestEl.hidden = false;
    queryInput.setAttribute("aria-expanded", "true");
  }

  async function runSearch() {
    const text = queryInput.value.trim();
    query = text;
    page = 1;
    const items = await renderBrowse();
    if (items === null || queryInput.value.trim() !== text) return;
    if (text && document.activeElement === queryInput) renderSuggestions(text, items);
    else closeSuggestions();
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

  categorySelect.addEventListener("change", function () {
    selectCategory(Number(categorySelect.value));
  });

  queryInput.addEventListener("input", function () {
    clearTimeout(typeTimer);
    typeTimer = setTimeout(function () {
      runSearch().catch(function (err) { showLeadError(err.message); });
    }, TYPE_DELAY_MS);
  });

  queryInput.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!suggestions.length) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 代表沒有選中，上下鍵在「沒選中、第 1 個…最後 1 個」之間循環
      const slots = suggestions.length + 1;
      highlightSuggestion(((activeSuggestion + 1 + step) % slots + slots) % slots - 1);
    } else if (event.key === "Escape") {
      closeSuggestions();
    } else if (event.key === "Enter" && activeSuggestion >= 0) {
      event.preventDefault();
      suggestions[activeSuggestion].run();
    }
  });

  queryInput.addEventListener("blur", closeSuggestions);

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearTimeout(typeTimer);
    closeSuggestions();
    queryInput.blur();
    runSearch().catch(function (err) { showLeadError(err.message); });
  });

  async function boot() {
    lead.hidden = true;
    page = 1;
    query = "";
    queryInput.value = "";
    closeSuggestions();
    await loadMyMenu();
    const roots = await api("api/subclass/pcid/0");
    const catalogRow = roots.find(function (row) {
      return row.child_name === CATALOG_NAME;
    });
    if (!catalogRow) throw new Error("找不到「運動分類」目錄");
    catalog = { cid: catalogRow.cid, name: catalogRow.child_name };
    if (!current) current = catalog;
    await loadCategories();
    await renderBrowse();
  }

  window.Pages = window.Pages || {};
  window.Pages.menu = {
    enter: function (opts) {
      showSearch();
      return boot().then(function () {
        const params = new URLSearchParams((opts && opts.search) || location.search || "");
        const oid = Number(params.get("oid"));
        if (oid) return openDetail(oid);
      }).catch(function (error) {
        showLeadError(error.message || "載入失敗");
        console.error(error);
      });
    },
    leave: function () {},
    openDetail: openDetail,
  };
})();
