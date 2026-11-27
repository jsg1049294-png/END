/**
 * END – Floating Control Panel
 * Bookmarklet-friendly floating menu with Screen Wake Lock
 * Optimized for Safari on iPad + desktop browsers
 * Developer: Alessio
 */

(function () {
  "use strict";

  // Prevent multiple instances
  if (window.__END_INSTANCE__) {
    // If already running, just show the panel again
    if (typeof window.__END_SHOW__ === "function") {
      window.__END_SHOW__();
    }
    return;
  }
  window.__END_INSTANCE__ = true;

  // ---------- State ----------
  let wakeLock = null;
  let isActive = false;
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let panelEl = null;
  let miniEl = null;
  let statusEl = null;
  let wakeBtn = null;
  let toastEl = null;

  // ---------- Helpers ----------
  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg, duration) {
    duration = duration || 3200;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "end-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("end-show");
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () {
      toastEl.classList.remove("end-show");
    }, duration);
  }

  function setStatus(active) {
    isActive = active;
    if (!statusEl || !wakeBtn) return;
    statusEl.textContent = active ? "ACTIVE" : "INACTIVE";
    statusEl.className = active ? "end-active" : "end-inactive";
    if (active) {
      wakeBtn.classList.add("end-active");
      wakeBtn.textContent = "KEEP AWAKE · ON";
    } else {
      wakeBtn.classList.remove("end-active");
      wakeBtn.textContent = "KEEP AWAKE";
    }
  }

  // ---------- Wake Lock ----------
  async function requestWakeLock() {
    if (!("wakeLock" in navigator)) {
      showToast("Screen Wake Lock API is not supported in this browser.");
      setStatus(false);
      return false;
    }

    try {
      // Release previous if any
      if (wakeLock) {
        try {
          await wakeLock.release();
        } catch (e) {}
        wakeLock = null;
      }

      wakeLock = await navigator.wakeLock.request("screen");
      setStatus(true);
      showToast("Wake Lock activated. Screen should stay on.");

      wakeLock.addEventListener("release", function () {
        // Released by system (tab hidden, etc.)
        setStatus(false);
        wakeLock = null;
      });

      return true;
    } catch (err) {
      setStatus(false);
      wakeLock = null;
      var msg = "Could not activate Wake Lock.";
      if (err && err.name === "NotAllowedError") {
        msg = "Wake Lock denied. Check system / Safari settings or try again after interaction.";
      } else if (err && err.message) {
        msg = "Wake Lock error: " + err.message;
      }
      showToast(msg);
      return false;
    }
  }

  async function releaseWakeLock() {
    if (wakeLock) {
      try {
        await wakeLock.release();
      } catch (e) {}
      wakeLock = null;
    }
    setStatus(false);
  }

  async function toggleWakeLock() {
    if (isActive) {
      await releaseWakeLock();
      showToast("Wake Lock released.");
    } else {
      await requestWakeLock();
    }
  }

  // Re-request on visibility change if previously active
  let wantActive = false;

  document.addEventListener("visibilitychange", async function () {
    if (document.visibilityState === "visible" && wantActive && !wakeLock) {
      // Try to re-acquire
      const ok = await requestWakeLock();
      if (!ok) {
        // stay inactive
      }
    } else if (document.visibilityState === "hidden") {
      // System usually releases it; we just update state
      if (wakeLock) {
        // will fire release event
      }
    }
  });

  // ---------- UI Construction ----------
  function injectStyles() {
    if (document.getElementById("end-styles")) return;

    // Prefer external stylesheet if present (demo pages), otherwise inject inline
    var existing = document.querySelector('link[href*="style.css"]');
    if (existing) return;

    var style = document.createElement("style");
    style.id = "end-styles";
    style.textContent = `
:root{--end-bg:rgba(10,12,18,.92);--end-panel:rgba(16,20,30,.95);--end-border:rgba(0,255,200,.35);--end-neon:#00ffc8;--end-neon-dim:#00c9a0;--end-neon-glow:0 0 12px rgba(0,255,200,.45);--end-text:#e8f0f5;--end-muted:#8a9ba8;--end-danger:#ff4d6a;--end-radius:16px;--end-radius-sm:10px;--end-shadow:0 12px 40px rgba(0,0,0,.55),0 0 0 1px rgba(0,255,200,.12);--end-font:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
#end-panel{position:fixed;top:80px;right:20px;width:min(320px,calc(100vw - 32px));background:var(--end-panel);border:1px solid var(--end-border);border-radius:var(--end-radius);box-shadow:var(--end-shadow);color:var(--end-text);font-family:var(--end-font);z-index:2147483646;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;transition:opacity .2s,transform .2s}
#end-panel.end-hidden,#end-panel.end-minimized{display:none!important}
#end-titlebar{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:linear-gradient(180deg,rgba(0,255,200,.08),transparent);border-bottom:1px solid rgba(0,255,200,.15);cursor:grab;touch-action:none}
#end-titlebar:active{cursor:grabbing}
#end-title{font-size:15px;font-weight:700;letter-spacing:.12em;color:var(--end-neon);text-shadow:var(--end-neon-glow);display:flex;align-items:center;gap:8px}
#end-title::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--end-neon);box-shadow:0 0 8px var(--end-neon)}
#end-controls{display:flex;gap:8px}
.end-btn-icon{width:32px;height:32px;border:1px solid rgba(0,255,200,.25);border-radius:8px;background:rgba(0,255,200,.06);color:var(--end-neon);font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .15s,border-color .15s,transform .1s;-webkit-tap-highlight-color:transparent}
.end-btn-icon:hover,.end-btn-icon:active{background:rgba(0,255,200,.18);border-color:var(--end-neon);transform:scale(1.05)}
.end-btn-icon.end-close:hover,.end-btn-icon.end-close:active{background:rgba(255,77,106,.2);border-color:var(--end-danger);color:var(--end-danger)}
#end-body{padding:18px 16px 20px}
.end-section-label{font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:var(--end-muted);margin-bottom:10px}
#end-wake-btn{width:100%;padding:18px 16px;border:1px solid var(--end-border);border-radius:var(--end-radius-sm);background:linear-gradient(145deg,rgba(0,255,200,.12),rgba(0,180,150,.06));color:var(--end-neon);font-size:16px;font-weight:700;letter-spacing:.08em;cursor:pointer;transition:all .2s;box-shadow:0 0 20px rgba(0,255,200,.08);-webkit-tap-highlight-color:transparent;position:relative;overflow:hidden}
#end-wake-btn:hover,#end-wake-btn:active{background:linear-gradient(145deg,rgba(0,255,200,.22),rgba(0,180,150,.12));box-shadow:0 0 28px rgba(0,255,200,.25);transform:translateY(-1px)}
#end-wake-btn.end-active{background:linear-gradient(145deg,rgba(0,255,200,.28),rgba(0,200,160,.15));border-color:var(--end-neon);box-shadow:0 0 30px rgba(0,255,200,.35),inset 0 0 20px rgba(0,255,200,.08)}
#end-status{margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px}
.end-status-label{color:var(--end-muted)}
#end-status-value{font-weight:700;letter-spacing:.06em;padding:4px 10px;border-radius:6px;font-size:12px}
#end-status-value.end-inactive{color:var(--end-muted);background:rgba(138,155,168,.12);border:1px solid rgba(138,155,168,.25)}
#end-status-value.end-active{color:var(--end-neon);background:rgba(0,255,200,.12);border:1px solid rgba(0,255,200,.35);text-shadow:0 0 8px rgba(0,255,200,.5)}
#end-note{margin-top:16px;padding:12px;font-size:12px;line-height:1.45;color:var(--end-muted);background:rgba(0,0,0,.25);border-radius:8px;border:1px solid rgba(255,255,255,.04)}
#end-note strong{color:var(--end-neon-dim)}
#end-mini{position:fixed;bottom:28px;right:20px;width:56px;height:56px;border-radius:50%;background:var(--end-panel);border:1px solid var(--end-border);box-shadow:var(--end-shadow),0 0 20px rgba(0,255,200,.2);color:var(--end-neon);font-size:13px;font-weight:800;letter-spacing:.05em;display:none;align-items:center;justify-content:center;cursor:pointer;z-index:2147483646;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .15s,box-shadow .15s;-webkit-tap-highlight-color:transparent;font-family:var(--end-font)}
#end-mini.end-visible{display:flex}
#end-mini:hover,#end-mini:active{transform:scale(1.08);box-shadow:var(--end-shadow),0 0 28px rgba(0,255,200,.4)}
#end-toast{position:fixed;bottom:100px;left:50%;transform:translateX(-50%) translateY(20px);background:var(--end-bg);border:1px solid var(--end-border);color:var(--end-text);padding:12px 18px;border-radius:10px;font-size:13px;font-family:var(--end-font);z-index:2147483647;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:90vw;text-align:center;box-shadow:var(--end-shadow)}
#end-toast.end-show{opacity:1;transform:translateX(-50%) translateY(0)}
`;
    document.head.appendChild(style);
  }

  function createUI() {
    injectStyles();

    // Panel
    panelEl = document.createElement("div");
    panelEl.id = "end-panel";
    panelEl.innerHTML = `
      <div id="end-titlebar">
        <div id="end-title">END</div>
        <div id="end-controls">
          <button class="end-btn-icon" id="end-minimize" title="Minimize" aria-label="Minimize">−</button>
          <button class="end-btn-icon end-close" id="end-close" title="Close" aria-label="Close">×</button>
        </div>
      </div>
      <div id="end-body">
        <div class="end-section-label">Screen Control</div>
        <button id="end-wake-btn">KEEP AWAKE</button>
        <div id="end-status">
          <span class="end-status-label">Status</span>
          <span id="end-status-value" class="end-inactive">INACTIVE</span>
        </div>
        <div id="end-note">
          Uses the <strong>Screen Wake Lock API</strong>. Permission is requested only when you tap the button.
          iPadOS, Safari and system power settings can still limit or release the lock. This does not bypass any security restrictions.
        </div>
      </div>
    `;
    document.body.appendChild(panelEl);

    // Mini button
    miniEl = document.createElement("div");
    miniEl.id = "end-mini";
    miniEl.textContent = "END";
    miniEl.title = "Open END panel";
    document.body.appendChild(miniEl);

    // Refs
    statusEl = $("end-status-value");
    wakeBtn = $("end-wake-btn");

    // Events
    $("end-close").addEventListener("click", closePanel);
    $("end-minimize").addEventListener("click", minimizePanel);
    miniEl.addEventListener("click", restorePanel);
    wakeBtn.addEventListener("click", function () {
      wantActive = !isActive;
      toggleWakeLock();
    });

    // Drag (mouse + touch)
    setupDrag($("end-titlebar"));
  }

  // ---------- Drag ----------
  function setupDrag(handle) {
    function onStart(clientX, clientY) {
      isDragging = true;
      const rect = panelEl.getBoundingClientRect();
      dragOffsetX = clientX - rect.left;
      dragOffsetY = clientY - rect.top;
      panelEl.style.transition = "none";
    }

    function onMove(clientX, clientY) {
      if (!isDragging) return;
      let left = clientX - dragOffsetX;
      let top = clientY - dragOffsetY;

      // Keep inside viewport
      const maxX = window.innerWidth - panelEl.offsetWidth;
      const maxY = window.innerHeight - panelEl.offsetHeight;
      left = Math.max(0, Math.min(left, maxX));
      top = Math.max(0, Math.min(top, maxY));

      panelEl.style.left = left + "px";
      panelEl.style.top = top + "px";
      panelEl.style.right = "auto";
    }

    function onEnd() {
      isDragging = false;
      panelEl.style.transition = "";
    }

    // Mouse
    handle.addEventListener("mousedown", function (e) {
      e.preventDefault();
      onStart(e.clientX, e.clientY);

      function move(ev) {
        onMove(ev.clientX, ev.clientY);
      }
      function up() {
        onEnd();
        document.removeEventListener("mousemove", move);
        document.removeEventListener("mouseup", up);
      }
      document.addEventListener("mousemove", move);
      document.addEventListener("mouseup", up);
    });

    // Touch
    handle.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        onStart(t.clientX, t.clientY);
      },
      { passive: true }
    );

    handle.addEventListener(
      "touchmove",
      function (e) {
        if (!isDragging || e.touches.length !== 1) return;
        e.preventDefault();
        const t = e.touches[0];
        onMove(t.clientX, t.clientY);
      },
      { passive: false }
    );

    handle.addEventListener("touchend", onEnd);
    handle.addEventListener("touchcancel", onEnd);
  }

  // ---------- Panel controls ----------
  function minimizePanel() {
    panelEl.classList.add("end-minimized");
    miniEl.classList.add("end-visible");
  }

  function restorePanel() {
    panelEl.classList.remove("end-minimized");
    panelEl.classList.remove("end-hidden");
    miniEl.classList.remove("end-visible");
  }

  function closePanel() {
    panelEl.classList.add("end-hidden");
    miniEl.classList.remove("end-visible");
    // Optionally release wake lock on close
    // We keep it running so the user can keep the screen awake after closing the UI
  }

  function showPanel() {
    if (!panelEl) {
      createUI();
    } else {
      restorePanel();
    }
  }

  // Expose for re-trigger from bookmarklet
  window.__END_SHOW__ = showPanel;

  // Boot
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createUI);
  } else {
    createUI();
  }
})();
