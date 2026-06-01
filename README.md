# SnapCheck ✦

> A Snapchat-inspired daily attendance system for youth centres — kids snap in with face-tracked AR filters, build streaks, and earn milestone badges.

![SnapCheck](https://img.shields.io/badge/version-v11-7c3aed?style=flat-square) ![Offline](https://img.shields.io/badge/works%20offline-yes-10b981?style=flat-square) ![No server](https://img.shields.io/badge/no%20server%20needed-yes-06b6d4?style=flat-square)

---

## What it does

- Kids tap their tile on the welcome screen, enter their 4-digit PIN, pick one of **52 trending AR filters**, and take a daily snap to mark attendance
- Filters use real **face landmark detection** (68 points via face-api.js) so props lock to your face like Snapchat — blush on real cheeks, eye shadow on real eyes, stars on real forehead
- **Streaks** auto-reset if a day is missed — same psychology as Snapchat
- **Milestone celebrations** at 7, 14, 30, 50, 100 days with confetti
- **Weekly challenge leaderboard** + all-time streak board
- **Personal memories grid** — every kid's snap history
- **Admin panel** — view all snaps by date, delete snaps, edit kids, export CSV, connect Google Sheets
- **Google Sheets auto-sync** — every check-in appears in your spreadsheet in real time
- **Fully offline** — works on `file://` and without internet after first load
- **PWA** — installable as an app on laptop or tablet

---

## Files

```
snapcheck/
├── index.html          # Main kid-facing app
├── admin.html          # Admin panel (snaps, kids editor, export, Google Sheets)
├── filters.js          # 52 face-tracked AR filters
├── models-inline.js    # Face detection model weights (base64 — no fetch needed)
├── face-api.min.js     # face-api.js v0.22.2 (offline, no CDN)
├── manifest.json       # PWA manifest
├── sw.js               # Service worker (offline caching)
├── SETUP.html          # Step-by-step setup guide
└── models/             # Model weight files (backup — models-inline.js is primary)
    ├── tiny_face_detector_model.bin
    ├── tiny_face_detector_model-weights_manifest.json
    ├── face_landmark_68_tiny_model.bin
    └── face_landmark_68_tiny_model-weights_manifest.json
```

---

## Quick start

### Option A — Run locally (no internet needed)
1. Download or clone this repo
2. Open `index.html` in **Google Chrome**
3. Allow camera permission when prompted
4. Press **F11** for fullscreen kiosk mode

> ⚠️ Must open from an **extracted folder**, not directly from inside a zip file.  
> Chrome blocks camera + storage on temp zip paths.

### Option B — Live link via Netlify (free, 60 seconds)
1. Go to [netlify.com](https://netlify.com) and sign up free
2. Drag the entire `snapcheck` folder onto the Netlify deploy box
3. Get a live URL like `mycentre.netlify.app`
4. Share that link — works on any device browser, no install needed

---

## Default PINs

Change these immediately in **Admin → Kids** after first run.

| Kid | Emoji | Default PIN |
|-----|-------|-------------|
| Aanya | 🦁 | 1111 |
| Rishi | 🎮 | 2222 |
| Zara | 🦋 | 3333 |
| Dev | 🐉 | 4444 |
| Meera | 🎵 | 5555 |
| Arjun | ⚡ | 6666 |
| Priya | 🌸 | 7777 |
| Kabir | 🏀 | 8888 |
| Sia | 🎨 | 9999 |
| Veer | 🚀 | 0000 |

---

## Google Sheets sync

1. Open your Google Sheet → **Extensions → Apps Script**
2. Paste this script and deploy as a **Web App** (Execute as: Me, Access: Anyone):

```javascript
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    sheet.appendRow([
      data.date || '',
      data.name || '',
      data.emoji || '',
      data.snapTime || '',
      data.streak || 0,
      data.mood || '',
      data.filter || ''
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', msg: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Copy the Web App URL → open **Admin → 📗 Sheets** in SnapCheck → paste URL → Save

---

## 52 AR Filters

All face-tracked using 68 facial landmarks.

| Category | Filters |
|----------|---------|
| **Beauty / Soft** | Sunburn, Clean Girl, Golden Hour, Soft Girl, Coquette, Cottagecore, Y2K Chrome, Holographic, Blush Gradient, Glossy Lips, Cherry Lips, Smoky Eye, Bold Glam, Vogue Cover, K-Pop Star, Sadcore, Golden Goddess, Balletcore |
| **Cool / Edgy** | Cyberpunk, Lightning Bolt, Baddie Sunglasses, Street Cap, Grunge, Rave Paint, Dark Glam, Tiger Paint, Flame Crown |
| **Aesthetic / Mood** | Galaxy, Constellation, Aurora Borealis, Neon Freckles, Star Crown, Gem Queen, Butterfly, Retro Film, Crying Aesthetic, Crystal Tears, Sunset Wash, Ocean, Vintage Roses, Space Cadet, Moody Purple, Hologram, Bioluminescent, Falling Petals, Dark Academia |
| **Culture / Vibes** | Fairy Core, Indie Kid, Gamer, Renaissance, Sakura, Cherry Blossom |

---

## How face tracking works

- Uses **face-api.js** (TensorFlow.js) with the `TinyFaceDetector` model (190KB) and `FaceLandmark68TinyNet` (80KB)
- Both models are **embedded as base64** in `models-inline.js` — no network fetch required, works on `file://`
- Detection runs on a **100ms interval** (separate from the 60fps render loop) to prevent async pile-up
- When a face is detected, 68 landmark coordinates are scaled to canvas size and passed to the active filter
- Each filter draws props at exact anatomical positions: blush at cheek landmarks (pts[3], pts[13]), eye shadow at eye center ellipses, crowns at estimated head-top above brow midpoint

---

## Data storage

All data lives in the browser's **localStorage** on the device running the app. This means:
- Data persists across sessions on the same device/browser
- Data is private to that device
- Clearing browser data will clear SnapCheck data — export CSV regularly as backup

For multi-device sync, connect Google Sheets (see above) or contact a developer to add a Firebase backend.

---

## Tech stack

- Vanilla HTML/CSS/JavaScript — zero frameworks, zero build step
- [face-api.js v0.22.2](https://github.com/justadudewhohacks/face-api.js) for face detection
- TensorFlow.js (bundled inside face-api.min.js)
- localStorage for persistence
- Google Apps Script webhook for Sheets sync
- Service Worker for offline/PWA support

---

## Built for

Tiny Miracles Adolescent Centre — a safe space for kids aged 11–17 to learn, grow, and express themselves without judgement.

---

## License

MIT — free to use, modify, and deploy.
