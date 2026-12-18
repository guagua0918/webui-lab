/** 總覽：已確認存檔的足印 CSI 折線與列表 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const W = 320;
  const H = 160;
  const PLOT = { left: 40, right: 306, top: 14, bottom: 124 };
  const COLORS = { left: "#7ec8c0", right: "#d6ff4b", threshold: "#e89a6a", flat: "#e89a6a" };
  const SIDE_LABEL = { left: "左腳", right: "右腳" };
  const TABLE_ROWS = 10;

  const note = document.getElementById("csi-history-note");
  const legend = document.getElementById("csi-legend");
  const chart = document.getElementById("csi-chart");
  const table = document.getElementById("csi-table");
  const latest = document.getElementById("overview-latest");
  const recsNote = document.getElementById("overview-recs-note");
  const recsEl = document.getElementById("overview-recs");

  function svg(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    if (text != null) el.textContent = text;
    return el;
  }

  function dayLabel(iso) {
    const d = new Date(iso);
    return d.getMonth() + 1 + "/" + d.getDate();
  }

  function fullDate(iso) {
    const d = new Date(iso);
    return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate();
  }

  function grade(item) {
    return item.is_flat ? "扁平足" : "未達扁平足門檻";
  }

  function showEmpty(message) {
    note.hidden = false;
    note.textContent = message;
    legend.hidden = true;
    chart.hidden = true;
    table.hidden = true;
    latest.textContent = "—";
  }

  function yRange(values, threshold) {
    const lo = Math.min.apply(null, values.concat([threshold]));
    const hi = Math.max.apply(null, values.concat([threshold]));
    return {
      min: Math.max(0, Math.floor((lo - 5) / 10) * 10),
      max: Math.ceil((hi + 5) / 10) * 10,
    };
  }

  function renderChart(items, threshold) {
    chart.replaceChildren();
    const range = yRange(items.map(function (it) { return it.csi_value; }), threshold);
    const span = range.max - range.min || 1;
    const n = items.length;
    const xAt = function (i) {
      if (n === 1) return (PLOT.left + PLOT.right) / 2;
      return PLOT.left + ((PLOT.right - PLOT.left) * i) / (n - 1);
    };
    const yAt = function (v) {
      return PLOT.bottom - ((v - range.min) / span) * (PLOT.bottom - PLOT.top);
    };

    chart.append(svg("rect", { x: 0, y: 0, width: W, height: H, fill: "#0a0e14" }));

    const step = span <= 40 ? 10 : 20;
    for (let v = range.min; v <= range.max; v += step) {
      const y = yAt(v);
      chart.append(svg("line", {
        x1: PLOT.left, y1: y, x2: PLOT.right, y2: y,
        stroke: "rgba(255,255,255,0.08)", "stroke-width": 1,
      }));
      chart.append(svg("text", {
        x: PLOT.left - 6, y: y + 3.5, "font-size": 10, fill: "#8b95a8", "text-anchor": "end",
      }, String(v)));
    }

    const ty = yAt(threshold);
    chart.append(svg("line", {
      x1: PLOT.left, y1: ty, x2: PLOT.right, y2: ty,
      stroke: COLORS.threshold, "stroke-width": 1.5, "stroke-dasharray": "5 4",
    }));
    chart.append(svg("text", {
      x: PLOT.right, y: ty - 4, "font-size": 9.5, fill: COLORS.threshold, "text-anchor": "end",
    }, threshold.toFixed(1) + "%"));

    ["left", "right"].forEach(function (side) {
      const pts = [];
      items.forEach(function (it, i) {
        if (it.foot_side === side) pts.push([xAt(i), yAt(it.csi_value)]);
      });
      if (pts.length > 1) {
        chart.append(svg("polyline", {
          fill: "none", stroke: COLORS[side], "stroke-width": 2.2,
          "stroke-linejoin": "round", points: pts.map(function (p) { return p.join(","); }).join(" "),
        }));
      }
    });

    items.forEach(function (it, i) {
      const dot = svg("circle", {
        cx: xAt(i), cy: yAt(it.csi_value), r: 3.8,
        fill: it.is_flat ? COLORS.flat : COLORS[it.foot_side] || COLORS.right,
        stroke: "#0a0e14", "stroke-width": 1.2,
      });
      dot.append(svg("title", {}, fullDate(it.created_at) + " " + (SIDE_LABEL[it.foot_side] || it.foot_side) +
        " CSI " + it.csi_value.toFixed(1) + "%（" + grade(it) + "）"));
      chart.append(dot);
    });

    const labelIdx = n === 1 ? [0] : n === 2 ? [0, 1] : [0, Math.floor((n - 1) / 2), n - 1];
    const used = new Set();
    labelIdx.forEach(function (i, k) {
      const text = dayLabel(items[i].created_at);
      if (used.has(text)) return;
      used.add(text);
      const anchor = n === 1 ? "middle" : k === 0 ? "start" : k === labelIdx.length - 1 ? "end" : "middle";
      chart.append(svg("text", {
        x: xAt(i), y: H - 14, "font-size": 10.5, fill: "#8b95a8", "text-anchor": anchor,
      }, text));
    });

    chart.hidden = false;
  }

  function renderTable(items) {
    const body = table.querySelector("tbody");
    body.replaceChildren();
    items.slice(-TABLE_ROWS).reverse().forEach(function (it) {
      const tr = document.createElement("tr");
      const cells = [
        fullDate(it.created_at),
        SIDE_LABEL[it.foot_side] || it.foot_side,
        it.csi_value.toFixed(1) + "%",
        grade(it),
      ];
      cells.forEach(function (text, i) {
        const td = document.createElement("td");
        td.textContent = text;
        if (i === 3 && it.is_flat) td.className = "is-flat";
        tr.append(td);
      });
      body.append(tr);
    });
    table.hidden = false;
  }

  function showRecsEmpty(message) {
    if (!recsNote || !recsEl) return;
    recsNote.hidden = false;
    recsNote.textContent = message;
    recsEl.replaceChildren();
  }

  async function loadRecommendations() {
    if (!recsNote || !recsEl) return;
    recsNote.hidden = false;
    recsNote.textContent = "讀取中…";
    recsEl.replaceChildren();
    try {
      const response = await fetch("api/exercise/latest", { credentials: "same-origin" });
      if (response.status === 401) {
        showRecsEmpty("登入後會顯示上次踮腳完成的推薦動作。");
        return;
      }
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      if (!data.id) {
        showRecsEmpty("還沒有完成過踮腳偵測；做完一次後，推薦會出現在這裡。");
        return;
      }
      const parts = [];
      (data.sides || []).forEach(function (side) {
        const block = document.createElement("div");
        block.className = "heel-interpret";
        const h3 = document.createElement("h3");
        h3.textContent = side.name + "　" + (side.label || "—");
        block.append(h3);
        if (side.meaning) {
          const p = document.createElement("p");
          p.className = "muted";
          p.textContent = side.meaning;
          block.append(p);
        }
        if (side.advice) {
          const p = document.createElement("p");
          p.textContent = side.advice;
          block.append(p);
        }
        const recs = side.recommendations || [];
        if (recs.length) {
          const ul = document.createElement("ul");
          ul.className = "heel-rec-list";
          recs.forEach(function (item) {
            const li = document.createElement("li");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "crumb-link heel-rec-link";
            btn.textContent = item.title || ("#" + item.oid);
            btn.addEventListener("click", function () {
              if (window.SpaRouter) {
                window.SpaRouter.navigate("menu", { search: "?oid=" + item.oid });
              }
            });
            li.append(btn);
            ul.append(li);
          });
          block.append(ul);
        }
        parts.push(block);
      });
      if (data.finished_at) {
        recsNote.textContent = "完成於 " + fullDate(data.finished_at) + "（推估建議，非診斷）";
      } else {
        recsNote.textContent = "推估建議，非診斷；點動作可看教學。";
      }
      recsEl.replaceChildren.apply(recsEl, parts);
    } catch (error) {
      console.error(error);
      showRecsEmpty("推薦動作讀取失敗。");
    }
  }

  async function load() {
    const historyPromise = (async function () {
      if (!chart) return;
      note.hidden = false;
      note.textContent = "讀取中…";
      try {
        const response = await fetch("api/scan/history", { credentials: "same-origin" });
        if (response.status === 401) {
          showEmpty("登入後會顯示你確認存檔過的 CSI。");
          return;
        }
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        const items = data.items || [];
        if (!items.length) {
          showEmpty("還沒有確認存檔的足印；掃描後按「確定」就會出現在這裡。");
          return;
        }
        const last = items[items.length - 1];
        latest.textContent = (SIDE_LABEL[last.foot_side] || last.foot_side) + " " +
          last.csi_value.toFixed(1) + "%（" + grade(last) + "）";
        note.textContent = "共 " + items.length + " 筆，依掃描時間排列；CSI 越高足弓越低。";
        legend.hidden = false;
        renderChart(items, data.flat_threshold);
        renderTable(items);
      } catch (error) {
        console.error(error);
        showEmpty("CSI 紀錄讀取失敗。");
      }
    })();
    await Promise.all([historyPromise, loadRecommendations()]);
  }

  window.Pages = window.Pages || {};
  window.Pages.index = {
    enter: function () {
      return load();
    },
    leave: function () {},
  };
})();
