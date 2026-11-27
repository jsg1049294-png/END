# END

**Floating control panel bookmarklet** – keep the screen awake on iPad Safari (and desktop browsers) with a clean dark neon UI.

Developer: **Alessio**

---

## What it does

Running the **END** bookmarklet on any website injects a floating, draggable control panel:

| Control | Action |
|--------|--------|
| **−** | Minimize panel → small floating “END” button |
| **×** | Close panel completely |
| Drag title bar | Move panel (touch + mouse) |
| Floating “END” button | Restore panel after minimize |
| **KEEP AWAKE** | Request / release Screen Wake Lock |

Status is shown as **ACTIVE** / **INACTIVE**.

---

## Features

- Dark mode + neon turquoise / green gaming aesthetic  
- Rounded corners, translucent glass effect  
- Fully touch-optimized for iPad  
- Mouse support for desktop  
- No external dependencies, no accounts, no paid APIs  
- Does **not** permanently block the underlying page  
- Wake Lock is only requested after an explicit user tap  
- Attempts to re-acquire the lock when the page becomes visible again (if previously active)

---

## Files

| File | Description |
|------|-------------|
| `index.html` | Landing page with install instructions + live launch button |
| `demo.html` | Minimal test page (auto-opens the panel) |
| `style.css` | Full stylesheet |
| `script.js` | Readable full source |
| `end-bookmarklet-source.js` | Compact source used to build the bookmarklet |
| `bookmarklet.txt` | Ready-to-paste `javascript:…` string |
| `bookmarklet.js` | Placeholder / notes |

---

## Install on iPad Safari

1. Open `index.html` (or this README on GitHub) and copy the entire content of `bookmarklet.txt` (starts with `javascript:`).
2. In Safari → Share → **Add Bookmark** (any page is fine).
3. Open Bookmarks → **Edit** → select the new bookmark.
4. Rename it to **END**.
5. Replace the URL with the copied `javascript:…` code and save.
6. On any website open Bookmarks and tap **END**.

> Tip: Copying long bookmarklets is easier on a computer; then AirDrop / Messages the text to the iPad and paste it into the bookmark editor.

---

## Desktop / other browsers

- Open `index.html` or `demo.html` and click **Open END Panel** / **Launch END Panel**.
- Or install the same bookmarklet in Chrome, Firefox, Edge, etc.

---

## KEEP AWAKE – technical notes

Uses the standard **Screen Wake Lock API**:

```js
navigator.wakeLock.request("screen")
```

- Supported in modern Safari (including iPadOS) and Chromium browsers.
- Permission is requested only when the user taps **KEEP AWAKE**.
- The lock is typically released by the system when the tab is hidden or the device enters certain power states.
- END listens for `visibilitychange` and tries to re-request the lock if it was previously active.
- **Limitations**: iPadOS Low Power Mode, system display settings, Focus modes, and Safari’s own power heuristics can still prevent or release the lock. END never attempts to bypass security or system restrictions.

If the API is missing or the request is denied, a clear toast message is shown.

---

## Development & testing

Manual checks performed / expected behaviour:

| Test | Expected |
|------|----------|
| Open panel | Panel appears, dark neon style |
| Close (×) | Panel disappears |
| Minimize (−) | Panel hides, floating “END” button appears |
| Restore | Tap floating button → panel returns |
| Drag (mouse) | Panel follows cursor, stays in viewport |
| Drag (touch) | Panel follows finger, stays in viewport |
| KEEP AWAKE | Status → ACTIVE, toast confirmation (when supported) |
| Release | Status → INACTIVE |
| Unsupported browser | Clear “not supported” message |
| Visibility change | Attempts re-acquire when tab becomes visible again |

**Known platform limits**

- On some iPadOS / Safari combinations the Wake Lock may be refused or released earlier than expected. This is a system limitation, not a bug in END.
- Very long bookmarklets can occasionally be truncated by older Safari versions; if that happens, use the hosted `script.js` via a userscript manager or open the demo pages instead.

---

## License

MIT – free to use, modify and redistribute.

---

**END** · Keep the screen on when you need it.
