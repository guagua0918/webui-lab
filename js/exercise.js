/** 踮腳後足角：上傳影片、框腳跟、點四個中線點。 */
(function () {
  const lead = document.getElementById("heel-lead");
  const errorEl = document.getElementById("heel-error");
  const uploadPanel = document.getElementById("heel-upload");
  const waitPanel = document.getElementById("heel-wait");
  const waitTitle = document.getElementById("heel-wait-title");
  const waitText = document.getElementById("heel-wait-text");
  const roiPanel = document.getElementById("heel-roi");
  const roiHint = document.getElementById("heel-roi-hint");
  const roiCanvas = document.getElementById("heel-roi-canvas");
  const annPanel = document.getElementById("heel-annotate");
  const annTitle = document.getElementById("heel-ann-title");
  const annDetail = document.getElementById("heel-ann-detail");
  const annCanvas = document.getElementById("heel-ann-canvas");
  const summaryPanel = document.getElementById("heel-summary");
  const summaryBody = document.getElementById("heel-summary-body");
  const lastRecsPanel = document.getElementById("heel-last-recs");
  const lastRecsNote = document.getElementById("heel-last-note");
  const lastRecsBody = document.getElementById("heel-last-body");
  let lastDoneId = null;

  const NAMES = ["P1 小腿上段", "P2 踝上", "P3 跟骨上緣", "P4 跟骨下緣"];
  const ORDER = [0, 1, 2, 3];
  const STORE = "heel_job_id";

  let job = null;
  let pollTimer = null;
  let roiImg = null;
  let roiBoxes = [];
  let roiDrag = null;
  let ann = null;

  function showError(message) {
    if (!message) {
      errorEl.hidden = true;
      errorEl.textContent = "";
      return;
    }
    errorEl.hidden = false;
    errorEl.textContent = message;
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
    const type = response.headers.get("content-type") || "";
    if (type.indexOf("application/json") === -1) return response;
    return response.json();
  }

  function hideAll() {
    uploadPanel.hidden = true;
    waitPanel.hidden = true;
    roiPanel.hidden = true;
    annPanel.hidden = true;
    summaryPanel.hidden = true;
  }

  function stopPoll() {
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
  }

  function mediaUrl(name) {
    return "api/exercise/videos/" + job.id + "/media/" + name + "?t=" + Date.now();
  }

  function loadImage(url) {
    return new Promise(function (resolve, reject) {
      const image = new Image();
      image.onload = function () { resolve(image); };
      image.onerror = function () { reject(new Error("圖片載入失敗")); };
      image.src = url;
    });
  }

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function showWait(title, text) {
    hideAll();
    waitPanel.hidden = false;
    waitTitle.textContent = title;
    waitText.textContent = text;
  }

  async function refresh() {
    job = await api("api/exercise/videos/" + job.id);
    await render();
  }

  function schedulePoll() {
    stopPoll();
    pollTimer = setTimeout(function () {
      refresh().catch(function (err) { showError(err.message); });
    }, 1200);
  }

  async function render() {
    showError(job.error);
    const status = job.status;
    if (status === "uploaded") {
      showWait("讀取影片", "正在取出第一幀…");
      schedulePoll();
      return;
    }
    if (status === "tracking") {
      showWait("追蹤腳跟", "正在依方框底邊切出每一次踮腳，影片較長時會等一下子。");
      schedulePoll();
      return;
    }
    if (status === "summarizing") {
      showWait("彙總", "正在算中位數和可疑值…");
      schedulePoll();
      return;
    }
    stopPoll();
    if (status === "ready_roi" || (status === "failed" && job.width && !(job.tasks || []).length)) {
      await showRoi();
      return;
    }
    if (status === "failed") {
      hideAll();
      uploadPanel.hidden = false;
      showError(job.error || "影片讀取失敗，請再傳一次");
      return;
    }
    if (status === "ready_annotate") {
      await showAnnotate();
      return;
    }
    if (status === "done") {
      showSummary();
    }
  }

  function drawRoi() {
    const ctx = roiCanvas.getContext("2d");
    ctx.drawImage(roiImg, 0, 0);
    const colors = ["#3d8bfd", "#e8590c"];
    const labels = ["左腳跟", "右腳跟"];
    roiBoxes.forEach(function (box, index) {
      ctx.strokeStyle = colors[index];
      ctx.lineWidth = 3;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.fillStyle = colors[index];
      ctx.font = "28px sans-serif";
      ctx.fillText(labels[index], box.x + 8, Math.max(32, box.y - 8));
    });
    if (roiDrag) {
      ctx.strokeStyle = roiBoxes.length ? "#e8590c" : "#3d8bfd";
      ctx.lineWidth = 3;
      ctx.strokeRect(roiDrag.x, roiDrag.y, roiDrag.w, roiDrag.h);
    }
    roiHint.textContent = roiBoxes.length
      ? "再框畫面右邊那隻腳的腳跟。"
      : "拖一個方框蓋住畫面左邊那隻腳的整個腳跟。";
  }

  async function showRoi() {
    hideAll();
    roiPanel.hidden = false;
    roiBoxes = [];
    roiDrag = null;
    roiImg = await loadImage(mediaUrl("frame0.jpg"));
    roiCanvas.width = roiImg.naturalWidth;
    roiCanvas.height = roiImg.naturalHeight;
    drawRoi();
  }

  function pointerDown(event) {
    if (roiBoxes.length >= 2) return;
    const p = canvasPoint(roiCanvas, event);
    roiDrag = { x: p.x, y: p.y, w: 0, h: 0, x0: p.x, y0: p.y };
  }

  function pointerMove(event) {
    if (!roiDrag) return;
    const p = canvasPoint(roiCanvas, event);
    roiDrag.x = Math.min(roiDrag.x0, p.x);
    roiDrag.y = Math.min(roiDrag.y0, p.y);
    roiDrag.w = Math.abs(p.x - roiDrag.x0);
    roiDrag.h = Math.abs(p.y - roiDrag.y0);
    drawRoi();
  }

  function pointerUp() {
    if (!roiDrag) return;
    if (roiDrag.w >= 8 && roiDrag.h >= 8) {
      roiBoxes.push({ x: roiDrag.x, y: roiDrag.y, w: roiDrag.w, h: roiDrag.h });
    }
    roiDrag = null;
    drawRoi();
  }

  roiCanvas.addEventListener("pointerdown", pointerDown);
  roiCanvas.addEventListener("pointermove", pointerMove);
  roiCanvas.addEventListener("pointerup", pointerUp);
  roiCanvas.addEventListener("pointerleave", pointerUp);

  document.getElementById("heel-roi-undo").addEventListener("click", function () {
    roiBoxes.pop();
    drawRoi();
  });

  document.getElementById("heel-roi-submit").addEventListener("click", async function () {
    if (roiBoxes.length < 2) {
      showError("要先框左腳跟，再框右腳跟");
      return;
    }
    showError("");
    try {
      job = await api("api/exercise/videos/" + job.id + "/rois", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          left: [roiBoxes[0].x, roiBoxes[0].y, roiBoxes[0].w, roiBoxes[0].h],
          right: [roiBoxes[1].x, roiBoxes[1].y, roiBoxes[1].w, roiBoxes[1].h],
        }),
      });
      await render();
    } catch (err) {
      showError(err.message);
    }
  });

  function emptySlots() {
    return [null, null, null, null, null, null, null, null];
  }

  function nextSlot(slots) {
    for (let foot = 0; foot < 2; foot += 1) {
      for (let i = 0; i < ORDER.length; i += 1) {
        const index = foot * 4 + ORDER[i];
        if (!slots[index]) return index;
      }
    }
    return null;
  }

  function placementProblem(slots) {
    const names = ["P1", "P2", "P3", "P4"];
    for (let foot = 0; foot < 2; foot += 1) {
      const base = foot * 4;
      const footName = foot === 0 ? "左腳" : "右腳";
      for (let earlier = 0; earlier < 4; earlier += 1) {
        for (let later = earlier + 1; later < 4; later += 1) {
          const a = slots[base + earlier];
          const b = slots[base + later];
          if (a && b && a[1] >= b[1]) {
            return footName + " " + names[earlier] + " 必須在 " + names[later] + " 上方，請重點";
          }
        }
      }
    }
    for (let index = 0; index < 4; index += 1) {
      const left = slots[index];
      const right = slots[4 + index];
      if (left && right && left[0] >= right[0]) {
        return names[index] + " 左腳必須在右腳左邊，請重點";
      }
    }
    return null;
  }

  function drawAnn() {
    const ctx = annCanvas.getContext("2d");
    const work = ann.workImg;
    const scale = 1;
    ann.scale = scale;
    ann.originX = 0;
    annCanvas.width = work.naturalWidth;
    annCanvas.height = work.naturalHeight;
    ctx.drawImage(work, 0, 0);
    drawSlots(ctx, ann.slots, 0, scale, true);
    const nxt = nextSlot(ann.slots);
    const task = ann.tasks[ann.index];
    const kind = task.kind === "baseline" ? "靜止" : "最高點";
    annTitle.textContent = "第 " + task.rep_id + " 次　" + kind + "　(" + (ann.index + 1) + "/" + ann.tasks.length + ")";
    if (ann.message) annDetail.textContent = ann.message;
    else if (nxt == null) annDetail.textContent = "8 點已齊。可以拖曳微調，然後到下一幀。";
    else {
      const foot = nxt < 4 ? "左腳" : "右腳";
      annDetail.textContent = "點 " + foot + " " + NAMES[nxt % 4];
    }
  }

  function drawSlots(ctx, slots, originX, scale, live) {
    const colors = ["#74c0fc", "#ffd43b", "#63e6be", "#ff8787"];
    for (let foot = 0; foot < 2; foot += 1) {
      const base = foot * 4;
      for (let i = 0; i < 4; i += 1) {
        const p = slots[base + i];
        if (!p) continue;
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(originX + p[0] * scale, p[1] * scale, live ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const p1 = slots[base];
      const p2 = slots[base + 1];
      const p3 = slots[base + 2];
      const p4 = slots[base + 3];
      ctx.strokeStyle = "#dee2e6";
      ctx.lineWidth = 2;
      if (p1 && p2) {
        ctx.beginPath();
        ctx.moveTo(originX + p1[0] * scale, p1[1] * scale);
        ctx.lineTo(originX + p2[0] * scale, p2[1] * scale);
        ctx.stroke();
      }
      if (p3 && p4) {
        ctx.beginPath();
        ctx.moveTo(originX + p3[0] * scale, p3[1] * scale);
        ctx.lineTo(originX + p4[0] * scale, p4[1] * scale);
        ctx.stroke();
      }
    }
  }

  function hitSlot(x, y) {
    let best = null;
    let bestD = 18 / ann.scale;
    ann.slots.forEach(function (point, index) {
      if (!point) return;
      const d = Math.hypot(point[0] - x, point[1] - y);
      if (d <= bestD) {
        best = index;
        bestD = d;
      }
    });
    return best;
  }

  function annPointerDown(event) {
    const p = canvasPoint(annCanvas, event);
    if (p.x < ann.originX) return;
    const ox = (p.x - ann.originX) / ann.scale;
    const oy = p.y / ann.scale;
    const hit = hitSlot(ox, oy);
    if (hit != null) {
      ann.drag = hit;
      ann.dragOrigin = ann.slots[hit].slice();
      return;
    }
    const slot = nextSlot(ann.slots);
    if (slot == null) return;
    const trial = ann.slots.slice();
    trial[slot] = [ox, oy];
    const problem = placementProblem(trial);
    if (problem) {
      ann.message = problem;
      drawAnn();
      return;
    }
    ann.slots[slot] = [ox, oy];
    ann.history.push(slot);
    ann.message = "";
    drawAnn();
  }

  function annPointerMove(event) {
    if (ann.drag == null) return;
    const p = canvasPoint(annCanvas, event);
    if (p.x < ann.originX) return;
    ann.slots[ann.drag] = [(p.x - ann.originX) / ann.scale, p.y / ann.scale];
    drawAnn();
  }

  function annPointerUp() {
    if (ann.drag == null) return;
    const problem = placementProblem(ann.slots);
    if (problem && ann.dragOrigin) {
      ann.slots[ann.drag] = ann.dragOrigin;
      ann.message = problem;
    }
    ann.drag = null;
    ann.dragOrigin = null;
    drawAnn();
  }

  annCanvas.addEventListener("pointerdown", function (event) {
    if (!ann) return;
    annPointerDown(event);
  });
  annCanvas.addEventListener("pointermove", function (event) {
    if (!ann) return;
    annPointerMove(event);
  });
  annCanvas.addEventListener("pointerup", function () {
    if (!ann) return;
    annPointerUp();
  });

  async function showAnnotate() {
    hideAll();
    annPanel.hidden = false;
    if (!ann || ann.jobId !== job.id) {
      ann = {
        jobId: job.id,
        tasks: job.tasks || [],
        index: 0,
        saved: [],
        slots: emptySlots(),
        history: [],
        message: "",
        drag: null,
      };
    }
    await loadAnnFrame();
  }

  async function loadAnnFrame() {
    const task = ann.tasks[ann.index];
    ann.workImg = await loadImage(mediaUrl("rep" + String(task.rep_id).padStart(2, "0") + "_" + task.kind + ".jpg"));
    if (!ann.slots || ann.slots.every(function (p) { return !p; })) ann.slots = emptySlots();
    drawAnn();
    const last = ann.index === ann.tasks.length - 1;
    document.getElementById("heel-ann-next").textContent = last ? "完成並彙總" : "下一幀";
  }

  function currentRecord(skipped) {
    const task = ann.tasks[ann.index];
    const points = skipped ? null : ann.slots.map(function (p) { return [p[0], p[1]]; });
    return {
      rep_id: task.rep_id,
      kind: task.kind,
      frame: task.frame,
      skipped: skipped,
      points: points,
    };
  }

  async function commitFrame(skipped) {
    if (!skipped && nextSlot(ann.slots) != null) {
      showError("這一幀的 8 個點還沒點完");
      return;
    }
    const problem = skipped ? null : placementProblem(ann.slots);
    if (problem) {
      ann.message = problem;
      drawAnn();
      return;
    }
    showError("");
    ann.saved = ann.saved.filter(function (item) {
      const task = ann.tasks[ann.index];
      return !(item.rep_id === task.rep_id && item.kind === task.kind);
    });
    ann.saved.push(currentRecord(skipped));
    if (ann.index < ann.tasks.length - 1) {
      ann.index += 1;
      ann.slots = emptySlots();
      ann.history = [];
      ann.message = "";
      await loadAnnFrame();
      return;
    }
    job = await api("api/exercise/videos/" + job.id + "/annotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyframes: ann.saved }),
    });
    ann = null;
    await render();
  }

  document.getElementById("heel-ann-undo").addEventListener("click", function () {
    if (!ann || !ann.history.length) return;
    ann.slots[ann.history.pop()] = null;
    ann.message = "";
    drawAnn();
  });
  document.getElementById("heel-ann-skip").addEventListener("click", function () {
    commitFrame(true).catch(function (err) { showError(err.message); });
  });
  document.getElementById("heel-ann-next").addEventListener("click", function () {
    commitFrame(false).catch(function (err) { showError(err.message); });
  });
  document.getElementById("heel-ann-rebox").addEventListener("click", async function () {
    try {
      job = await api("api/exercise/videos/" + job.id + "/reset", { method: "POST" });
      ann = null;
      await render();
    } catch (err) {
      showError(err.message);
    }
  });

  function fmt(value) {
    if (value == null || Number.isNaN(value)) return "—";
    return Number(value).toFixed(1) + "°";
  }

  function resultText(code) {
    if (code === "inverts") return "有內翻";
    if (code === "insufficient_inversion") return "內翻不足";
    return code || "—";
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sideInterpretHtml(side, block) {
    const name = side === "L" ? "左腳" : "右腳";
    const label = escapeHtml(block.label || "—");
    const meaning = escapeHtml(block.meaning || "");
    const advice = escapeHtml(block.advice || "");
    const recs = block.recommendations || [];
    let recHtml = "";
    if (recs.length) {
      recHtml = "<ul class=\"heel-rec-list\">" + recs.map(function (item) {
        return "<li><button type=\"button\" class=\"crumb-link heel-rec-link\" data-oid=\""
          + Number(item.oid) + "\">" + escapeHtml(item.title || ("#" + item.oid))
          + "</button></li>";
      }).join("") + "</ul>";
    } else if (block.type === "rigid_flat" || block.type === "normal") {
      recHtml = "<p class=\"muted\">此類型不自動推薦訓練動作。</p>";
    }
    return "<article class=\"heel-interpret\">"
      + "<h3>" + name + "　" + label + "</h3>"
      + "<p class=\"muted\">靜止 " + fmt(block.median_baseline)
      + "　最高點 " + fmt(block.median_peak)
      + "　Δ " + fmt(block.median_delta)
      + "　" + resultText(block.result) + "</p>"
      + (meaning ? "<p>" + meaning + "</p>" : "")
      + (advice ? "<p>" + advice + "</p>" : "")
      + recHtml
      + "</article>";
  }

  function showSummary() {
    hideAll();
    summaryPanel.hidden = false;
    sessionStorage.removeItem(STORE);
    const summary = job.summary || {};
    const parts = ["L", "R"].map(function (side) {
      return sideInterpretHtml(side, summary[side] || {});
    });
    parts.push("<p>左右差（右 − 左）" + fmt(summary.asym) + (summary.asym_flag ? "　差異偏大" : "") + "</p>");
    parts.push("<p class=\"muted\">納入次數　左 "
      + ((summary.L && summary.L.n) || 0) + "　右 "
      + ((summary.R && summary.R.n) || 0)
      + "　靜止標註雜訊　左 " + fmt(summary.L && summary.L.baseline_sd)
      + "　右 " + fmt(summary.R && summary.R.baseline_sd) + "</p>");
    const rows = job.rows || [];
    if (rows.length) {
      const body = rows.map(function (row) {
        return "<tr><td>" + row.rep_id + "</td><td>" + row.side + "</td><td>"
          + fmt(row.delta_angle) + "</td><td>" + (row.suspicious ? (row.suspect_reason || "可疑") : "") + "</td></tr>";
      }).join("");
      parts.push("<table class=\"heel-table\"><thead><tr><th>次</th><th>腳</th><th>Δ</th><th>可疑</th></tr></thead><tbody>"
        + body + "</tbody></table>");
    }
    summaryBody.innerHTML = parts.join("");
    summaryBody.querySelectorAll(".heel-rec-link").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const oid = Number(btn.getAttribute("data-oid"));
        if (!oid || !window.SpaRouter) return;
        window.SpaRouter.navigate("menu", { search: "?oid=" + oid });
      });
    });
  }

  async function loadLastRecommendations() {
    if (!lastRecsPanel) return;
    lastRecsPanel.hidden = true;
    lastDoneId = null;
    try {
      const data = await api("api/exercise/latest");
      if (!data.id) return;
      lastDoneId = data.id;
      const bits = (data.sides || []).map(function (side) {
        const recs = side.recommendations || [];
        let recHtml = "";
        if (recs.length) {
          recHtml = "<ul class=\"heel-rec-list\">" + recs.map(function (item) {
            return "<li><button type=\"button\" class=\"crumb-link heel-rec-link\" data-oid=\""
              + Number(item.oid) + "\">" + escapeHtml(item.title || ("#" + item.oid))
              + "</button></li>";
          }).join("") + "</ul>";
        }
        return "<div class=\"heel-interpret\"><h3>" + escapeHtml(side.name) + "　"
          + escapeHtml(side.label || "—") + "</h3>" + recHtml + "</div>";
      });
      lastRecsNote.textContent = data.finished_at
        ? ("完成於 " + String(data.finished_at).slice(0, 10) + "（推估建議）")
        : "點動作可到教學；或看完整結果。";
      lastRecsBody.innerHTML = bits.join("");
      lastRecsBody.querySelectorAll(".heel-rec-link").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const oid = Number(btn.getAttribute("data-oid"));
          if (oid && window.SpaRouter) {
            window.SpaRouter.navigate("menu", { search: "?oid=" + oid });
          }
        });
      });
      lastRecsPanel.hidden = false;
    } catch (err) {
      /* ignore: upload page still works without last recs */
    }
  }

  document.getElementById("heel-again").addEventListener("click", function () {
    job = null;
    ann = null;
    sessionStorage.removeItem(STORE);
    showError("");
    hideAll();
    uploadPanel.hidden = false;
    lead.textContent = "上傳後視角、雙腳入鏡的踮腳影片。";
    loadLastRecommendations();
  });

  const lastOpenBtn = document.getElementById("heel-last-open");
  if (lastOpenBtn) {
    lastOpenBtn.addEventListener("click", async function () {
      if (!lastDoneId) return;
      try {
        showError("");
        job = await api("api/exercise/videos/" + lastDoneId);
        sessionStorage.setItem(STORE, job.id);
        await render();
      } catch (err) {
        showError(err.message);
      }
    });
  }

  document.getElementById("heel-file").addEventListener("change", function () {
    const input = document.getElementById("heel-file");
    const name = document.getElementById("heel-file-name");
    const file = input.files && input.files[0];
    name.textContent = file ? file.name : "尚未選擇影片";
  });

  document.getElementById("heel-upload-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const input = document.getElementById("heel-file");
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 200 * 1024 * 1024) {
      showError("影片超過 200 MB");
      return;
    }
    showError("");
    const body = new FormData();
    body.append("file", file);
    try {
      showWait("上傳中", file.name);
      job = await api("api/exercise/videos", { method: "POST", body: body });
      sessionStorage.setItem(STORE, job.id);
      input.value = "";
      document.getElementById("heel-file-name").textContent = "尚未選擇影片";
      await render();
    } catch (err) {
      hideAll();
      uploadPanel.hidden = false;
      showError(err.message);
    }
  });

  async function boot() {
    stopPoll();
    showError("");
    const saved = sessionStorage.getItem(STORE);
    if (!saved) {
      hideAll();
      uploadPanel.hidden = false;
      lead.textContent = "上傳後視角、雙腳入鏡的踮腳影片。";
      await loadLastRecommendations();
      return;
    }
    try {
      job = await api("api/exercise/videos/" + saved);
      await render();
    } catch (err) {
      sessionStorage.removeItem(STORE);
      hideAll();
      uploadPanel.hidden = false;
      showError(err.message);
      await loadLastRecommendations();
    }
  }

  window.Pages = window.Pages || {};
  window.Pages.exercise = {
    enter: function () { return boot(); },
    leave: function () { stopPoll(); },
  };
})();
