/** W10 Task 1：比較 localStorage / sessionStorage / Cookie */
(function () {
  const KEY_LOCAL = "w10_nickname_local";
  const KEY_SESSION = "w10_nickname_session";
  const COOKIE_NAME = "w10_nickname";

  const input = document.getElementById("nickname");
  const statusList = document.getElementById("storage-status");
  const btnSave = document.getElementById("btn-save-all");
  const btnClear = document.getElementById("btn-clear-all");
  const btnRefresh = document.getElementById("btn-refresh-view");

  function readCookie(name) {
    const parts = document.cookie.split(";").map(function (part) {
      return part.trim();
    });
    for (let i = 0; i < parts.length; i += 1) {
      if (parts[i].indexOf(name + "=") === 0) {
        return decodeURIComponent(parts[i].slice(name.length + 1));
      }
    }
    return "";
  }

  function writeCookie(name, value) {
    // 實驗用：可被 JS 讀寫；Path=/; SameSite=Lax; 1 天
    document.cookie =
      name +
      "=" +
      encodeURIComponent(value) +
      "; Path=/; Max-Age=86400; SameSite=Lax";
  }

  function clearCookie(name) {
    document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax";
  }

  function display(value) {
    const text = (value || "").trim();
    return text ? text : "（空）";
  }

  function refreshView() {
    const localValue = localStorage.getItem(KEY_LOCAL) || "";
    const sessionValue = sessionStorage.getItem(KEY_SESSION) || "";
    const cookieValue = readCookie(COOKIE_NAME);

    statusList.replaceChildren();
    [
      ["LocalStorage", localValue],
      ["SessionStorage", sessionValue],
      ["Cookie (" + COOKIE_NAME + ")", cookieValue],
    ].forEach(function (row) {
      const li = document.createElement("li");
      li.textContent = row[0] + "：" + display(row[1]);
      statusList.append(li);
    });

    // 輸入框優先帶 Local，方便繼續改
    if (!input.value) {
      input.value = localValue || sessionValue || cookieValue || "";
    }
  }

  btnSave.addEventListener("click", function () {
    const nickname = input.value.trim();
    if (!nickname) {
      window.alert("請先輸入暱稱");
      return;
    }
    localStorage.setItem(KEY_LOCAL, nickname);
    sessionStorage.setItem(KEY_SESSION, nickname);
    writeCookie(COOKIE_NAME, nickname);
    refreshView();
  });

  btnClear.addEventListener("click", function () {
    localStorage.removeItem(KEY_LOCAL);
    sessionStorage.removeItem(KEY_SESSION);
    clearCookie(COOKIE_NAME);
    refreshView();
  });

  btnRefresh.addEventListener("click", refreshView);

  refreshView();
})();
