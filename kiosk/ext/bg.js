// Service worker.
// 1. The only place that may read the box's settings server (127.0.0.1:4041 sends no CORS headers, so a page
//    script cannot). The on-screen keyboard and the Back bar ask it for the language and the keyboard layout
//    chosen in the box's settings; screen-watch.js asks it what the box is doing (v6 boot screen states).
// 2. A web page that cannot be loaded at all (no internet, DNS) shows Chromium's own error page, which no content
//    script can reach and which has no way back on a touch-only screen. After a few seconds the tab goes back to Alnasl.
// 3. v6: Alnasl itself not answering (restarting, updating) shows the boot screen, which waits for it and
//    comes back, instead of Chromium's error page. v7: the same for the box's own app, whichever it is
//    (Alnasl 4040, Arkab 4050, Polis 4061, Nunki 4062); "home" is the menu server's /, which sends the
//    screen to that app.
var ALNASL = "http://localhost:4041/";
var APP_RE = /^http:\/\/(localhost|127\.0\.0\.1):(4040|4050|4061|4062)(\/|$)/;
var SCREEN = "http://localhost:4041/screen";

// v7.7.4: what the pages ask every few seconds comes from files, not from the menu server. The server stops when
// nothing asks it anything (alnasl-setup.socket starts it again), and these questions alone kept it running for
// as long as a screen was on. alnasl-kiosk mounts the box's /run/alnasl-screen (read-only) as live/ in this
// extension's own directory, and an unpacked extension's files are read from disk at every fetch:
//   live/box    slot, version, address, language, keyboard (alnasl-netwatch writes it when one changes)
//   live/state  what the boot screen says ("update-os", "reboot", ...); no file: nothing (alnasl-splash --set)
// live/box is the proof that the mount is there. Without it every question goes to the menu server, as before.
function live(name) {
  return fetch(chrome.runtime.getURL("live/" + name), { cache: "no-store" }).then(function (r) { return r.text(); });
}
function liveBox() {
  return live("box").then(function (t) {
    var box = {};
    t.split("\n").forEach(function (l) {
      var i = l.indexOf("=");
      if (i > 0) box[l.slice(0, i)] = l.slice(i + 1).trim();
    });
    if (!("slot" in box)) throw new Error("no box file");
    return box;
  });
}
function ask(path) {
  return fetch("http://localhost:4041" + path, { cache: "no-store" }).then(function (r) { return r.json(); });
}

chrome.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg || msg.type !== "bootscreen") return false;
  liveBox()
    .then(function () {
      return live("state").then(function (t) { return { state: t.trim() }; }, function () { return { state: "" }; });
    }, function () {
      return ask("/api/bootscreen").then(function (s) { return { state: s.state || "" }; });
    })
    .then(reply)
    .catch(function () { reply(null); });
  return true; // async reply
});

chrome.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg || msg.type !== "osk-config") return false;
  liveBox()
    .then(function (b) { return { lang: b.lang === "nl" ? "nl" : "en", layout: b.kbd || "be" }; }, function () {
      return ask("/api/state").then(function (s) {
        return { lang: s.lang === "nl" ? "nl" : "en", layout: (s.keyboard && s.keyboard.KBD_ID) || "be" };
      });
    })
    .then(reply)
    .catch(function () { reply({ lang: "en", layout: "be" }); });
  return true; // async reply
});

// v7.5: the screen wizard's "Identify screens" (identify.js asks; the menu server knows where each window is).
chrome.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg || msg.type !== "identify") return false;
  fetch("http://localhost:4041/api/displays/identify", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (s) { reply(s); })
    .catch(function () { reply(null); });
  return true; // async reply
});

// v7.5: a nunki broadcast window (Nunki's /hall?screen=hdmi1) that loses Nunki waits on the boot screen and comes
// back to the same broadcast, not to the control page: the boot screen is told where to return (to=hall1).
function screenFor(u) {
  var m = /^http:\/\/(localhost|127\.0\.0\.1):4062\/hall\b.*[?&]screen=hdmi([12])\b/.exec(u || "");
  return m ? SCREEN + "?to=hall" + m[2] + "&where=hdmi" : SCREEN;
}

function isBoxUrl(u) { return /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(u || ""); }

if (chrome.webNavigation && chrome.webNavigation.onErrorOccurred) {
  chrome.webNavigation.onErrorOccurred.addListener(function (d) {
    if (d.frameId !== 0 || d.error === "net::ERR_ABORTED") return;
    if (APP_RE.test(d.url || "")) {
      chrome.tabs.update(d.tabId, { url: screenFor(d.url) });
      return;
    }
    if (isBoxUrl(d.url)) return;
    var tabId = d.tabId;
    setTimeout(function () {
      chrome.tabs.get(tabId, function (tab) {
        if (chrome.runtime.lastError || !tab) return;
        // Only if the tab is still on that page (the visitor may have gone to Alnasl or the menu meanwhile).
        if (!isBoxUrl(tab.url)) chrome.tabs.update(tabId, { url: ALNASL });
      });
    }, 6000);
  });
}

// v7.8: the status line at the bottom of the screen (statusline.js) asks for slot, address and version: live/box
// (above), or else /api/sysinfo: net.eth0 / net.wlan0 are lists of "ip/prefix" (the hotspot's own address is left
// out), image_release.slot is A or B and image_release.version the image's version.
// Hardware alerts (undervoltage, throttled, data_failed) come from live/box alerts= or /api/sysinfo.
chrome.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg || msg.type !== "statusline") return false;
  liveBox()
    .then(function (b) {
      var list = (b.alerts || "").split(",").filter(Boolean);
      return {
        slot: b.slot || "",
        ip: b.ip || "",
        version: b.version || "",
        undervoltage: list.indexOf("undervoltage") !== -1,
        throttled: list.indexOf("throttled") !== -1,
        data_failed: list.indexOf("data_failed") !== -1
      };
    }, function () {
      return ask("/api/sysinfo").then(function (s) {
        var net = s.net || {}, ip = "";
        ["eth0", "wlan0"].forEach(function (i) { if (!ip && net[i] && net[i].length) ip = String(net[i][0]).split("/")[0]; });
        var rel = s.image_release || {};
        return {
          slot: rel.slot || "",
          ip: ip,
          version: rel.version || "",
          undervoltage: !!s.undervoltage,
          throttled: !!s.throttled,
          data_failed: s.data_mounted === false
        };
      });
    })
    .then(reply)
    .catch(function () { reply(null); });
  return true; // async reply
});

// Renderer liveness watchdog: statusline.js pings every 30 s; if a box/app tab stops responding to a direct
// probe after 2 missed intervals (90 s), reload that tab without waking the idle setup server.
var tabSeen = {};
var tabReloadedAt = {};
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (!msg || msg.type !== "renderer-alive") return false;
  if (sender && sender.tab && sender.tab.id != null) tabSeen[sender.tab.id] = Date.now();
  reply({ ok: true });
  return false;
});
if (chrome.tabs && chrome.tabs.onRemoved) {
  chrome.tabs.onRemoved.addListener(function (tabId) {
    delete tabSeen[tabId];
    delete tabReloadedAt[tabId];
  });
}
setInterval(function () {
  if (!chrome.tabs || !chrome.tabs.query) return;
  var now = Date.now();
  chrome.tabs.query({}, function (tabs) {
    if (chrome.runtime.lastError || !tabs) return;
    tabs.forEach(function (tab) {
      if (!tab || tab.id == null || !isBoxUrl(tab.url)) return;
      var last = tabSeen[tab.id];
      if (!last) { tabSeen[tab.id] = now; return; }
      if (now - last < 90000) return;
      if (tabReloadedAt[tab.id] && now - tabReloadedAt[tab.id] < 120000) return;
      chrome.tabs.sendMessage(tab.id, { type: "renderer-probe" }, function (res) {
        if (!chrome.runtime.lastError && res && res.ok) {
          tabSeen[tab.id] = Date.now();
          return;
        }
        tabReloadedAt[tab.id] = Date.now();
        tabSeen[tab.id] = Date.now();
        chrome.tabs.reload(tab.id);
      });
    });
  });
}, 30000);
