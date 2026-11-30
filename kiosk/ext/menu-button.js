// A small translucent button in the bottom-right corner of Alnasl on the kiosk
// screen. A tap opens the box's menu (served on 127.0.0.1:4041). It lives in a
// closed shadow root so Alnasl's own styles cannot touch it and it cannot touch
// Alnasl. With only a keyboard: F10 opens the menu from anywhere in Alnasl, and Tab reaches the
// button too (last on the page), with a ring you can actually see.
(function () {
  if (document.getElementById("alnasl-kiosk-menu")) return;
  var host = document.createElement("div");
  host.id = "alnasl-kiosk-menu";
  host.style.cssText = "position:fixed;right:10px;bottom:10px;z-index:2147483647;width:0;height:0";
  var root = host.attachShadow({ mode: "closed" });
  var b = document.createElement("button");
  b.setAttribute("aria-label", "Menu");
  b.textContent = "☰";
  b.style.cssText = "position:absolute;right:0;bottom:0;width:52px;height:52px;border-radius:26px;border:1px solid #ffffff55;" +
    "background:#0f1419b0;color:#fff;font:26px/1 sans-serif;opacity:.45;cursor:pointer;padding:0;touch-action:manipulation";
  b.addEventListener("pointerenter", function () { b.style.opacity = "1"; });
  b.addEventListener("pointerleave", function () { b.style.opacity = ".45"; });
  b.addEventListener("focus", function () { b.style.opacity = "1"; b.style.outline = "3px solid #4aa3ff"; b.style.outlineOffset = "3px"; });
  b.addEventListener("blur", function () { b.style.opacity = ".45"; b.style.outline = "none"; });
  // v7.7.4: the menu server may have stopped for want of work; the next request starts it, which takes a few
  // seconds on a Pi 3. The browser keeps this page up until the answer, so say what is happening, and only if it
  // is slow (a running server answers long before the 600 ms).
  var waiting = null, shade = null;
  function unwait() {
    clearTimeout(waiting);
    if (shade) { shade.remove(); shade = null; }
  }
  function announce(text) {
    if (shade) return;
    shade = document.createElement("div");
    shade.setAttribute("role", "status");
    shade.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;" +
      "padding:24px;background:#0f1419f2;color:#eaf0f6;font:600 26px/1.5 sans-serif;z-index:2147483647";
    shade.textContent = text;
    // its own box: the button's host is 0x0 in the corner, and fixed children cover the screen all the same
    host.style.display = "";  // hidden on a nunki broadcast until touched; F10 works there too
    root.appendChild(shade);
    setTimeout(unwait, 60000);  // it never came: give the page back
  }
  function open() {
    clearTimeout(waiting);
    var words = { en: "Opening the menu…\nThis can take a few seconds.", nl: "Het menu wordt geopend…\nDit kan enkele seconden duren." };
    var lang = "en";
    try {
      chrome.runtime.sendMessage({ type: "osk-config" }, function (c) { if (!chrome.runtime.lastError && c && c.lang === "nl") lang = "nl"; });
    } catch (e) { /* English */ }
    waiting = setTimeout(function () { announce(words[lang]); if (shade) shade.style.whiteSpace = "pre-line"; }, 600);
    location.href = "http://localhost:4041/menu";
  }
  window.addEventListener("pageshow", unwait);  // back to this page from the menu
  b.addEventListener("click", open);
  window.addEventListener("keydown", function (e) {
    if (e.key === "F10" && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); open(); }
  }, true);
  root.appendChild(b);
  document.documentElement.appendChild(host);
  // v7.5: on a nunki broadcast (/hall) the hall sees the screen, so the button stays out of sight until somebody
  // moves the mouse or touches the screen, and goes again after five seconds. F10 works all the time.
  if (location.port === "4062" && /^\/hall\b/.test(location.pathname)) {
    var hideT = null;
    host.style.display = "none";
    var wake = function () {
      host.style.display = "";
      clearTimeout(hideT);
      hideT = setTimeout(function () { host.style.display = "none"; }, 5000);
    };
    window.addEventListener("mousemove", wake, true);
    window.addEventListener("pointerdown", wake, true);
  }
})();
