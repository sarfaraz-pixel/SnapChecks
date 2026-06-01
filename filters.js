/**
 * SnapCheck — 52 Trendy, Aesthetic Filters (2025)
 * Face-tracked via 68 face-api.js landmarks.
 *
 * Landmark map (68 pts):
 *  0-16  jawline          17-21 left brow      22-26 right brow
 *  27-35 nose bridge+tip  36-41 left eye       42-47 right eye
 *  48-59 outer lips       60-67 inner lips
 */

/* ─── helpers ─── */
const _f = {
  em(ctx, em, x, y, size, rot = 0) {
    ctx.save(); ctx.translate(x, y);
    if (rot) ctx.rotate(rot * Math.PI / 180);
    ctx.font = `${Math.round(size)}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(em, 0, 0); ctx.restore();
  },
  line(ctx, x1, y1, x2, y2, w, col, dash = []) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.lineCap = 'round'; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  },
  circle(ctx, x, y, r, col, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  },
  ellipse(ctx, x, y, rx, ry, col, alpha = 1, rot = 0) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  },
  text(ctx, str, x, y, size, col, align = 'center', weight = 'bold', font = 'Arial') {
    ctx.save(); ctx.fillStyle = col;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y); ctx.restore();
  },
  arc(ctx, x, y, r, col, lw, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
};

/* ─── face geometry helpers ─── */
const P = (pts, i) => pts[i];
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const fw = pts => dist(pts[0], pts[16]);           // face width
const fh = pts => dist(pts[27], pts[8]);           // face height
const noseTip = pts => pts[33];
const noseBridge = pts => pts[27];
const mouthMid = pts => mid(pts[48], pts[54]);
const mouthW = pts => dist(pts[48], pts[54]);
const chinPt = pts => pts[8];
const eyeC = (pts, s) => { const i = s === 'L' ? 36 : 42; const sl = pts.slice(i, i + 6); return { x: sl.reduce((a, p) => a + p.x, 0) / 6, y: sl.reduce((a, p) => a + p.y, 0) / 6 }; };
const eyeW = (pts, s) => dist(pts[s === 'L' ? 36 : 42], pts[s === 'L' ? 39 : 45]);
const browC = (pts, s) => pts[s === 'L' ? 19 : 24];
const browO = (pts, s) => pts[s === 'L' ? 17 : 26];
const cheekL = pts => pts[3];
const cheekR = pts => pts[13];
const faceAngle = pts => Math.atan2(pts[16].y - pts[0].y, pts[16].x - pts[0].x);
const topHead = pts => {
  const bm = mid(pts[19], pts[24]);
  return { x: bm.x, y: bm.y - fw(pts) * 0.58 };
};
const forehead = pts => { const bm = mid(pts[19], pts[24]); return { x: bm.x, y: bm.y - fw(pts) * 0.22 }; };

/* ─── scatter dots on cheeks (freckle/blush helper) ─── */
function scatterDots(ctx, cx, cy, count, spread, minR, maxR, col, alpha) {
  const rng = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < count; i++) {
    const a = rng(0, Math.PI * 2);
    const d = rng(0, spread);
    _f.circle(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, rng(minR, maxR), col, alpha);
  }
}

/* ─── glitter/sparkle helper ─── */
function sparkle(ctx, x, y, size, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = size * 0.15;
  ctx.globalAlpha = 0.85;
  for (let a = 0; a < 4; a++) {
    const ang = a * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * size * 0.18, y + Math.sin(ang) * size * 0.18);
    ctx.lineTo(x + Math.cos(ang) * size, y + Math.sin(ang) * size);
    ctx.stroke();
  }
  _f.circle(ctx, x, y, size * 0.22, col, 0.9);
  ctx.restore();
}

/* ─── 52 FILTERS ─── */
const SNAP_FILTERS = [

  /* 01 ── NO FILTER */
  { id: 'none', label: 'No Filter', icon: '☀️', draw: null },

  /* ══════════ BEAUTY / SOFT AESTHETIC ══════════ */

  /* 02 ── SUNBURN BLUSH — #1 trending on Snapchat 2024-25 */
  { id: 'sunburn', label: 'Sunburn ☀️', icon: '🌤️',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), nt = noseTip(pts);
      // Warm nose bridge blush
      _f.ellipse(ctx, noseBridge(pts).x, noseBridge(pts).y, f * 0.14, f * 0.07, '#ff7043', 0.38);
      // Cheek sunburn
      _f.ellipse(ctx, lc.x + f * 0.04, lc.y - f * 0.04, f * 0.22, f * 0.14, '#ff6b35', 0.32);
      _f.ellipse(ctx, rc.x - f * 0.04, rc.y - f * 0.04, f * 0.22, f * 0.14, '#ff6b35', 0.32);
      // Natural freckles
      const freckCol = '#c0632a';
      scatterDots(ctx, lc.x + f * 0.02, lc.y - f * 0.03, 14, f * 0.18, 1.2, 2.8, freckCol, 0.55);
      scatterDots(ctx, rc.x - f * 0.02, rc.y - f * 0.03, 14, f * 0.18, 1.2, 2.8, freckCol, 0.55);
      scatterDots(ctx, nt.x, nt.y - f * 0.02, 8, f * 0.1, 1, 2.2, freckCol, 0.5);
    }
  },

  /* 03 ── CLEAN GIRL — dewy glow, glass skin */
  { id: 'cleangirl', label: 'Clean Girl ✨', icon: '🫧',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Dewy blush
      _f.ellipse(ctx, lc.x + f * 0.05, lc.y - f * 0.02, f * 0.24, f * 0.13, '#ffb3c1', 0.36);
      _f.ellipse(ctx, rc.x - f * 0.05, rc.y - f * 0.02, f * 0.24, f * 0.13, '#ffb3c1', 0.36);
      // Glass skin highlight on nose bridge
      _f.ellipse(ctx, noseBridge(pts).x, noseBridge(pts).y + f * 0.04, f * 0.06, f * 0.12, '#ffffff', 0.42);
      // Highlight on bow of lips
      _f.ellipse(ctx, mouthMid(pts).x, mouthMid(pts).y - f * 0.01, f * 0.04, f * 0.025, '#ffffff', 0.55);
      // Sparkle highlights on cheeks
      sparkle(ctx, lc.x + f * 0.1, lc.y - f * 0.12, f * 0.06, '#ffffff');
      sparkle(ctx, rc.x - f * 0.1, rc.y - f * 0.12, f * 0.06, '#ffffff');
    }
  },

  /* 04 ── GOLDEN HOUR — warm shimmer */
  { id: 'goldenhour', label: 'Golden Hour 🌅', icon: '🌇',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), th = topHead(pts);
      // Warm golden wash
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.ellipse(mid(lc, rc).x, mid(lc, rc).y, f * 0.6, f * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Sun flare top left
      _f.em(ctx, '☀️', th.x - f * 0.42, th.y - f * 0.18, f * 0.38);
      // Light rays
      for (let i = 0; i < 5; i++) {
        const a = -0.8 + i * 0.4;
        _f.line(ctx, th.x - f * 0.42, th.y - f * 0.18,
          th.x - f * 0.42 + Math.cos(a) * f * 0.6, th.y - f * 0.18 + Math.sin(a) * f * 0.4,
          1.5, 'rgba(255,213,79,0.5)');
      }
      // Shimmer sparkles on cheeks
      sparkle(ctx, lc.x + f * 0.08, lc.y - f * 0.1, f * 0.055, '#ffcc02');
      sparkle(ctx, rc.x - f * 0.08, rc.y - f * 0.1, f * 0.055, '#ffcc02');
    }
  },

  /* 05 ── SOFT GIRL — pink blush + hearts */
  { id: 'softgirl', label: 'Soft Girl 🩷', icon: '🩷',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), th = topHead(pts);
      _f.ellipse(ctx, lc.x + f * 0.06, lc.y - f * 0.02, f * 0.26, f * 0.15, '#f48fb1', 0.5);
      _f.ellipse(ctx, rc.x - f * 0.06, rc.y - f * 0.02, f * 0.26, f * 0.15, '#f48fb1', 0.5);
      // Stars on cheeks
      _f.em(ctx, '⭐', lc.x + f * 0.06, lc.y - f * 0.16, f * 0.14);
      _f.em(ctx, '⭐', rc.x - f * 0.06, rc.y - f * 0.16, f * 0.14);
      // Floating hearts
      _f.em(ctx, '🩷', th.x - f * 0.4, th.y + f * 0.05, f * 0.22);
      _f.em(ctx, '🩷', th.x + f * 0.4, th.y + f * 0.05, f * 0.22);
      _f.em(ctx, '💕', th.x, th.y - f * 0.08, f * 0.28);
    }
  },

  /* 06 ── COQUETTE — bows + pearls */
  { id: 'coquette', label: 'Coquette 🎀', icon: '🎀',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Big bow on top of head
      _f.em(ctx, '🎀', th.x, th.y, f * 0.62);
      // Pearl strand across forehead
      const fo = forehead(pts);
      for (let i = -3; i <= 3; i++) {
        _f.circle(ctx, fo.x + i * f * 0.1, fo.y + f * 0.05, f * 0.028, '#f5f0e8', 0.9);
      }
      // Rosy blush
      _f.ellipse(ctx, lc.x + f * 0.06, lc.y, f * 0.2, f * 0.11, '#e91e8c', 0.28);
      _f.ellipse(ctx, rc.x - f * 0.06, rc.y, f * 0.2, f * 0.11, '#e91e8c', 0.28);
      _f.em(ctx, '🎀', lc.x + f * 0.08, lc.y - f * 0.2, f * 0.2);
      _f.em(ctx, '🎀', rc.x - f * 0.08, rc.y - f * 0.2, f * 0.2);
    }
  },

  /* 07 ── DARK ACADEMIA */
  { id: 'darkacademia', label: 'Dark Academia 📚', icon: '🕯️',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L');
      // Dark smoky eye shadow
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#3e2723';
      ctx.beginPath(); ctx.ellipse(le.x, le.y, ew * 0.8, ew * 0.38, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y, ew * 0.8, ew * 0.38, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Candle & feather
      _f.em(ctx, '🕯️', th.x - f * 0.42, th.y + f * 0.06, f * 0.36);
      _f.em(ctx, '🪶', th.x + f * 0.42, th.y + f * 0.06, f * 0.36, 15);
      // Moon
      _f.em(ctx, '🌙', th.x, th.y - f * 0.12, f * 0.28);
      // Warm sepia tone over face
      ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#795548';
      ctx.beginPath(); ctx.ellipse(mid(le, re).x, forehead(pts).y + f * 0.2, f * 0.55, f * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  },

  /* 08 ── COTTAGECORE */
  { id: 'cottagecore', label: 'Cottagecore 🌿', icon: '🌷',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Flower wreath across forehead
      const flo = ['🌷','🌻','🌸','🍃','🌼','🌿','🌺'];
      flo.forEach((fl, i) => {
        const a = -0.72 + i * 0.24;
        _f.em(ctx, fl, th.x + Math.cos(a) * f * 0.54, th.y + Math.sin(a) * f * 0.12 - f * 0.05, f * 0.26);
      });
      // Natural blush
      _f.ellipse(ctx, lc.x + f * 0.04, lc.y - f * 0.02, f * 0.2, f * 0.11, '#ef9a9a', 0.38);
      _f.ellipse(ctx, rc.x - f * 0.04, rc.y - f * 0.02, f * 0.2, f * 0.11, '#ef9a9a', 0.38);
      // Butterfly near eye
      _f.em(ctx, '🦋', eyeC(pts, 'R').x + f * 0.28, eyeC(pts, 'R').y - f * 0.1, f * 0.22);
    }
  },

  /* 09 ── Y2K CHROME */
  { id: 'y2k', label: 'Y2K Chrome 💿', icon: '💿',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L');
      // Chrome/silver metallic eye shadow
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#b0bec5';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.1, ew * 0.75, ew * 0.3, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.1, ew * 0.75, ew * 0.3, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Silver lip highlight
      _f.ellipse(ctx, mouthMid(pts).x, mouthMid(pts).y, f * 0.08, f * 0.025, '#e0e0e0', 0.55);
      // CD/holographic disc
      _f.em(ctx, '💿', th.x + f * 0.5, th.y + f * 0.08, f * 0.42);
      // Star accessories
      _f.em(ctx, '⭐', th.x - f * 0.45, th.y - f * 0.05, f * 0.28);
      _f.em(ctx, '✨', th.x - f * 0.2, th.y - f * 0.22, f * 0.24);
      // Metallic stars on cheeks
      sparkle(ctx, le.x - f * 0.24, le.y - f * 0.04, f * 0.05, '#cfd8dc');
      sparkle(ctx, re.x + f * 0.24, re.y - f * 0.04, f * 0.05, '#cfd8dc');
    }
  },

  /* 10 ── HOLOGRAPHIC */
  { id: 'holo', label: 'Holographic 🌈', icon: '🪩',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), th = topHead(pts);
      const le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      // Holographic gradient eye shadow
      const rainbow = ['rgba(255,100,150,0.5)', 'rgba(130,100,255,0.5)', 'rgba(100,200,255,0.5)'];
      rainbow.forEach((c, i) => {
        ctx.save(); ctx.globalAlpha = 0.55;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(le.x + (i - 1) * ew * 0.22, le.y - ew * 0.06, ew * 0.42, ew * 0.22, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(re.x + (i - 1) * ew * 0.22, re.y - ew * 0.06, ew * 0.42, ew * 0.22, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      // Holo sparkles all over
      [[-0.36, -0.12], [0.36, -0.12], [-0.18, -0.3], [0.18, -0.3], [0, -0.05]].forEach(([dx, dy]) => {
        sparkle(ctx, mid(lc, rc).x + dx * f, th.y + dy * f + f * 0.8, f * 0.05, `hsl(${Math.random() * 360},100%,75%)`);
      });
      _f.em(ctx, '🌈', th.x - f * 0.5, th.y + f * 0.06, f * 0.32);
      _f.em(ctx, '🪩', th.x + f * 0.5, th.y + f * 0.06, f * 0.32);
    }
  },

  /* ══════════ COOL / EDGY / STREETWEAR ══════════ */

  /* 11 ── CYBERPUNK NEON LINES */
  { id: 'cyberpunk', label: 'Cyberpunk ⚡', icon: '🔮',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L'), ang = faceAngle(pts);
      // Cyan neon line under left eye
      ctx.save(); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 8; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.9;
      const l1 = pts[40], l2 = pts[41]; // lower left eye
      ctx.beginPath(); ctx.moveTo(pts[40].x - ew * 0.1, pts[40].y + ew * 0.2); ctx.lineTo(pts[41].x + ew * 0.2, pts[41].y + ew * 0.22); ctx.stroke();
      // Magenta neon line under right eye
      ctx.strokeStyle = '#e040fb'; ctx.shadowColor = '#e040fb';
      ctx.beginPath(); ctx.moveTo(pts[46].x - ew * 0.2, pts[46].y + ew * 0.22); ctx.lineTo(pts[47].x + ew * 0.1, pts[47].y + ew * 0.2); ctx.stroke();
      ctx.restore();
      // Glowing circuit lines on forehead
      const fo = forehead(pts);
      ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 6; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(fo.x - f * 0.15, fo.y); ctx.lineTo(fo.x - f * 0.38, fo.y); ctx.lineTo(fo.x - f * 0.38, fo.y - f * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fo.x + f * 0.15, fo.y); ctx.lineTo(fo.x + f * 0.38, fo.y); ctx.lineTo(fo.x + f * 0.38, fo.y - f * 0.1); ctx.stroke();
      ctx.restore();
      _f.em(ctx, '⚡', topHead(pts).x - f * 0.08, topHead(pts).y - f * 0.08, f * 0.36);
    }
  },

  /* 12 ── GALAXY / SPACE */
  { id: 'galaxy', label: 'Galaxy 🌌', icon: '🌌',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), fo = forehead(pts);
      // Star constellation on forehead
      const stars = [[-0.3, 0], [-0.15, -0.12], [0, -0.06], [0.18, -0.14], [0.32, 0.02]];
      stars.forEach(([dx, dy], i) => {
        _f.circle(ctx, fo.x + dx * f, fo.y + dy * f, i === 2 ? 3.5 : 2, '#e8eaf6', 0.9);
        if (i > 0) _f.line(ctx, fo.x + stars[i - 1][0] * f, fo.y + stars[i - 1][1] * f, fo.x + dx * f, fo.y + dy * f, 0.8, 'rgba(200,200,255,0.4)');
      });
      // Planet accessories
      _f.em(ctx, '🪐', th.x + f * 0.52, th.y + f * 0.06, f * 0.38);
      _f.em(ctx, '🌙', th.x - f * 0.48, th.y - f * 0.04, f * 0.3);
      _f.em(ctx, '⭐', th.x - f * 0.1, th.y - f * 0.2, f * 0.22);
      _f.em(ctx, '💫', th.x + f * 0.18, th.y - f * 0.18, f * 0.22);
      // Subtle galaxy wash
      ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#1a237e';
      ctx.beginPath(); ctx.ellipse(fo.x, fo.y + f * 0.08, f * 0.52, f * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  },

  /* 13 ── CONSTELLATION DOTS */
  { id: 'constellation', label: 'Constellation ✨', icon: '🌟',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), fo = forehead(pts);
      // Gold constellation dots on cheeks
      const lDots = [[0, 0], [-0.12, -0.1], [0.1, -0.16], [-0.06, 0.14], [0.14, 0.08]];
      const rDots = [[0, 0], [0.12, -0.1], [-0.1, -0.16], [0.06, 0.14], [-0.14, 0.08]];
      lDots.forEach(([dx, dy]) => _f.circle(ctx, lc.x + dx * f, lc.y + dy * f, 2.5, '#ffd54f', 0.95));
      rDots.forEach(([dx, dy]) => _f.circle(ctx, rc.x + dx * f, rc.y + dy * f, 2.5, '#ffd54f', 0.95));
      // Connect with thin gold lines
      for (let i = 1; i < lDots.length; i++) {
        _f.line(ctx, lc.x + lDots[i - 1][0] * f, lc.y + lDots[i - 1][1] * f, lc.x + lDots[i][0] * f, lc.y + lDots[i][1] * f, 0.7, 'rgba(255,213,79,0.5)');
        _f.line(ctx, rc.x + rDots[i - 1][0] * f, rc.y + rDots[i - 1][1] * f, rc.x + rDots[i][0] * f, rc.y + rDots[i][1] * f, 0.7, 'rgba(255,213,79,0.5)');
      }
      // Stars on forehead
      _f.em(ctx, '🌟', fo.x, fo.y, f * 0.28);
      sparkle(ctx, fo.x - f * 0.3, fo.y - f * 0.06, f * 0.05, '#fff176');
      sparkle(ctx, fo.x + f * 0.3, fo.y - f * 0.06, f * 0.05, '#fff176');
    }
  },

  /* 14 ── AURORA BOREALIS */
  { id: 'aurora', label: 'Aurora 🌈', icon: '🌠',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts);
      // Aurora ribbons above head
      const cols = ['rgba(0,230,118,0.35)', 'rgba(100,181,246,0.3)', 'rgba(206,147,216,0.3)'];
      cols.forEach((c, i) => {
        ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = f * 0.12; ctx.lineCap = 'round'; ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(th.x - f * 0.7, th.y + i * f * 0.1 - f * 0.1);
        ctx.quadraticCurveTo(th.x, th.y - f * 0.2 + i * f * 0.08, th.x + f * 0.7, th.y + i * f * 0.08 - f * 0.05);
        ctx.stroke(); ctx.restore();
      });
      _f.em(ctx, '🌙', th.x - f * 0.5, th.y - f * 0.05, f * 0.26);
      _f.em(ctx, '⭐', th.x + f * 0.46, th.y - f * 0.08, f * 0.22);
      sparkle(ctx, th.x, th.y - f * 0.22, f * 0.06, '#b2dfdb');
    }
  },

  /* 15 ── NEON FRECKLES */
  { id: 'neonfreckles', label: 'Neon Freckles 💜', icon: '💜',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), nt = noseTip(pts);
      // Neon purple/pink freckles
      const cols = ['#ff4081', '#7c4dff', '#00bcd4', '#ff6d00'];
      for (let i = 0; i < 22; i++) {
        const side = i < 11 ? lc : rc;
        const sign = i < 11 ? 1 : -1;
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * f * 0.2;
        const col = cols[Math.floor(Math.random() * cols.length)];
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 4;
        _f.circle(ctx, side.x + sign * d * Math.cos(a) * 0.5, side.y - f * 0.03 + d * Math.sin(a) * 0.5, Math.random() * 2 + 1.5, col, 0.9);
        ctx.restore();
      }
      // Nose freckles
      for (let i = 0; i < 6; i++) {
        const col = cols[i % cols.length];
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 3;
        _f.circle(ctx, nt.x + (Math.random() - 0.5) * f * 0.12, nt.y + (Math.random() - 0.5) * f * 0.06, Math.random() * 1.8 + 1.2, col, 0.85);
        ctx.restore();
      }
    }
  },

  /* 16 ── LIGHTNING BOLT EYE PAINT — Bowie-inspired */
  { id: 'lightning', label: 'Lightning Bolt ⚡', icon: '⚡',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L'), ang = faceAngle(pts);
      // Gold lightning bolt over left eye
      ctx.save(); ctx.fillStyle = '#ffd600'; ctx.globalAlpha = 0.92;
      ctx.translate(le.x, le.y); ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(ew * 0.08, -ew * 0.62);
      ctx.lineTo(-ew * 0.06, -ew * 0.06);
      ctx.lineTo(ew * 0.08, -ew * 0.06);
      ctx.lineTo(-ew * 0.1, ew * 0.62);
      ctx.lineTo(ew * 0.04, ew * 0.12);
      ctx.lineTo(-ew * 0.08, ew * 0.12);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      // Silver bolt over right eye
      ctx.save(); ctx.fillStyle = '#eceff1'; ctx.globalAlpha = 0.88;
      ctx.translate(re.x, re.y); ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(ew * 0.08, -ew * 0.62); ctx.lineTo(-ew * 0.06, -ew * 0.06);
      ctx.lineTo(ew * 0.08, -ew * 0.06); ctx.lineTo(-ew * 0.1, ew * 0.62);
      ctx.lineTo(ew * 0.04, ew * 0.12); ctx.lineTo(-ew * 0.08, ew * 0.12);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  },

  /* 17 ── CROWN OF STARS */
  { id: 'starcrowned', label: 'Star Crown 👑', icon: '⭐',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts);
      // Crown of golden stars
      for (let i = 0; i <= 8; i++) {
        const a = -0.8 + i * 0.2;
        const size = i % 2 === 0 ? f * 0.26 : f * 0.18;
        const dy = i % 2 === 0 ? 0 : f * 0.06;
        _f.em(ctx, i % 2 === 0 ? '⭐' : '✨', th.x + Math.cos(a) * f * 0.46, th.y + Math.sin(a) * f * 0.1 + dy, size);
      }
      // Golden glow
      ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.ellipse(th.x, th.y, f * 0.5, f * 0.18, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  },

  /* 18 ── DIAMOND / GEM */
  { id: 'gems', label: 'Gem Queen 💎', icon: '💎',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const lc = cheekL(pts), rc = cheekR(pts), th = topHead(pts);
      // Gem cluster on forehead
      _f.em(ctx, '💎', forehead(pts).x, forehead(pts).y, f * 0.3);
      // Small gems at eye outer corners
      _f.em(ctx, '💠', pts[36].x - f * 0.04, pts[36].y, f * 0.18);
      _f.em(ctx, '💠', pts[45].x + f * 0.04, pts[45].y, f * 0.18);
      // Gem earring style on cheeks
      _f.em(ctx, '💎', lc.x - f * 0.08, lc.y + f * 0.12, f * 0.2);
      _f.em(ctx, '💎', rc.x + f * 0.08, rc.y + f * 0.12, f * 0.2);
      // Crown
      _f.em(ctx, '👑', th.x, th.y, f * 0.58);
    }
  },

  /* 19 ── BUTTERFLY EFFECT — aesthetic */
  { id: 'butterflyaesthetic', label: 'Butterfly 🦋', icon: '🦋',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), th = topHead(pts);
      _f.em(ctx, '🦋', le.x - f * 0.28, le.y - f * 0.1, f * 0.36, -12);
      _f.em(ctx, '🦋', re.x + f * 0.28, re.y - f * 0.1, f * 0.36, 12);
      _f.em(ctx, '🦋', th.x, th.y - f * 0.04, f * 0.44);
      // Petal trail
      _f.em(ctx, '🌸', th.x - f * 0.5, th.y + f * 0.1, f * 0.22);
      _f.em(ctx, '🌸', th.x + f * 0.5, th.y + f * 0.1, f * 0.22);
      // Soft blush
      _f.ellipse(ctx, cheekL(pts).x + f * 0.04, cheekL(pts).y, f * 0.18, f * 0.1, '#ce93d8', 0.35);
      _f.ellipse(ctx, cheekR(pts).x - f * 0.04, cheekR(pts).y, f * 0.18, f * 0.1, '#ce93d8', 0.35);
    }
  },

  /* 20 ── RETRO FILM — vintage aesthetic */
  { id: 'retrofilm', label: 'Retro Film 📷', icon: '📷',
    draw(ctx, pts) {
      const f = fw(pts), w = pts[16].x - pts[0].x + f * 0.6;
      // Film grain overlay
      ctx.save(); ctx.globalAlpha = 0.08;
      for (let i = 0; i < 200; i++) {
        _f.circle(ctx, pts[0].x - f * 0.3 + Math.random() * (w + f * 0.6), pts[27].y - f * 0.8 + Math.random() * fh(pts) * 1.6, Math.random() * 1.5 + 0.5, '#000', 1);
      }
      ctx.restore();
      // Date stamp bottom right
      const chin = chinPt(pts);
      ctx.save(); ctx.fillStyle = 'rgba(255,180,0,0.9)'; ctx.font = `bold ${Math.round(f * 0.1)}px monospace`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      const now = new Date();
      ctx.fillText(`${now.getDate().toString().padStart(2, '0')}·${(now.getMonth() + 1).toString().padStart(2, '0')}·${now.getFullYear()}`, chin.x + f * 0.6, chin.y + f * 0.45);
      ctx.restore();
      // Light leak
      ctx.save(); ctx.globalAlpha = 0.18;
      const grad = ctx.createRadialGradient(pts[16].x + f * 0.2, pts[27].y - f * 0.3, 0, pts[16].x + f * 0.2, pts[27].y - f * 0.3, f * 0.7);
      grad.addColorStop(0, '#ff6f00'); grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad; ctx.fillRect(pts[0].x - f * 0.5, pts[27].y - f * 0.8, f * 2, fh(pts) * 1.6); ctx.restore();
    }
  },

  /* ══════════ GLAM / BEAUTY ══════════ */

  /* 21 ── GLOSSY LIPS */
  { id: 'glossylips', label: 'Gloss 👄', icon: '👄',
    draw(ctx, pts) {
      const f = fw(pts), mm = mouthMid(pts), mw = mouthW(pts);
      // Glossy lip overlay
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#e91e63';
      ctx.beginPath();
      ctx.ellipse(mm.x, mm.y, mw * 0.52, mw * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      // Gloss highlight
      ctx.globalAlpha = 0.65; ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.ellipse(mm.x - mw * 0.1, mm.y - mw * 0.04, mw * 0.2, mw * 0.07, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Hearts floating up from lips
      _f.em(ctx, '💋', mm.x - f * 0.3, mm.y + f * 0.22, f * 0.24);
      _f.em(ctx, '💄', mm.x + f * 0.3, mm.y + f * 0.22, f * 0.24);
    }
  },

  /* 22 ── BLUSH GRADIENT */
  { id: 'blushgradient', label: 'Sunset Blush 🌸', icon: '🌸',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), nt = noseTip(pts);
      // Ombre blush from temples
      ['#ff80ab', '#ff4081', '#ff6d00'].forEach((col, i) => {
        _f.ellipse(ctx, lc.x + i * f * 0.06 + f * 0.02, lc.y - i * f * 0.04, f * 0.28 - i * f * 0.06, f * 0.16 - i * f * 0.02, col, 0.28 - i * 0.04);
        _f.ellipse(ctx, rc.x - i * f * 0.06 - f * 0.02, rc.y - i * f * 0.04, f * 0.28 - i * f * 0.06, f * 0.16 - i * f * 0.02, col, 0.28 - i * 0.04);
      });
      // Nose blush
      _f.ellipse(ctx, nt.x, nt.y - f * 0.02, f * 0.1, f * 0.06, '#ff80ab', 0.4);
    }
  },

  /* 23 ── SMOKY EYE */
  { id: 'smoky', label: 'Smoky Eye 🖤', icon: '🖤',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts);
      // Deep charcoal shadow
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#212121';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.05, ew * 0.88, ew * 0.44, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.05, ew * 0.88, ew * 0.44, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Shimmer
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#b0bec5';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.18, ew * 0.5, ew * 0.2, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.18, ew * 0.5, ew * 0.2, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  },

  /* 24 ── BOLD GLAMOUR — ultra-defined */
  { id: 'boldglam', label: 'Bold Glam 💅', icon: '💅',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Defined eye shadow
      ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#880e4f';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.08, ew * 0.82, ew * 0.35, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.08, ew * 0.82, ew * 0.35, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Contoured cheekbone line
      ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = '#795548'; ctx.lineWidth = f * 0.04; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lc.x + f * 0.02, lc.y); ctx.lineTo(lc.x + f * 0.2, lc.y - f * 0.14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rc.x - f * 0.02, rc.y); ctx.lineTo(rc.x - f * 0.2, rc.y - f * 0.14); ctx.stroke();
      ctx.restore();
      // Gold highlight on cheeks
      sparkle(ctx, lc.x + f * 0.12, lc.y - f * 0.14, f * 0.06, '#ffd54f');
      sparkle(ctx, rc.x - f * 0.12, rc.y - f * 0.14, f * 0.06, '#ffd54f');
    }
  },

  /* 25 ── VOGUE COVER — magazine aesthetic */
  { id: 'vogue', label: 'Vogue 💫', icon: '📸',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), chin = chinPt(pts);
      // Red border stripe at top
      ctx.save(); ctx.fillStyle = '#d50000'; ctx.globalAlpha = 0.92;
      ctx.fillRect(pts[0].x - f * 0.4, th.y - f * 0.38, f * 1.8, f * 0.18);
      ctx.restore();
      // VOGUE text
      ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = `900 ${Math.round(f * 0.22)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px';
      ctx.fillText('VOGUE', pts[0].x - f * 0.4 + f * 0.9, th.y - f * 0.29); ctx.restore();
    }
  },

  /* ══════════ VIBE / MOOD / EXPRESSION ══════════ */

  /* 26 ── CRYING AESTHETIC — trendy sad/emo */
  { id: 'crying', label: 'Crying ✨', icon: '💧',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      // Glitter tear drops
      const drawTear = (x, startY) => {
        for (let i = 0; i < 5; i++) {
          const y = startY + i * f * 0.08;
          const size = f * 0.03 - i * f * 0.004;
          if (size > 0) {
            ctx.save(); ctx.shadowColor = '#64b5f6'; ctx.shadowBlur = 6;
            _f.circle(ctx, x + (Math.random() - 0.5) * f * 0.02, y, Math.max(1.5, size), '#90caf9', 0.85);
            ctx.restore();
          }
        }
      };
      drawTear(le.x + f * 0.04, le.y + eyeW(pts, 'L') * 0.4);
      drawTear(re.x - f * 0.04, re.y + eyeW(pts, 'R') * 0.4);
      // Stars near eyes
      sparkle(ctx, le.x - f * 0.22, le.y - f * 0.08, f * 0.05, '#bbdefb');
      sparkle(ctx, re.x + f * 0.22, re.y - f * 0.08, f * 0.05, '#bbdefb');
    }
  },

  /* 27 ── CHERRY LIPS */
  { id: 'cherrylips', label: 'Cherry 🍒', icon: '🍒',
    draw(ctx, pts) {
      const f = fw(pts), mm = mouthMid(pts), mw = mouthW(pts);
      // Deep cherry red lips
      ctx.save(); ctx.globalAlpha = 0.65; ctx.fillStyle = '#b71c1c';
      ctx.beginPath(); ctx.ellipse(mm.x, mm.y, mw * 0.52, mw * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#c62828';
      ctx.beginPath(); ctx.ellipse(mm.x, mm.y, mw * 0.48, mw * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      // Gloss
      ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(mm.x - mw * 0.08, mm.y - mw * 0.05, mw * 0.16, mw * 0.06, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      _f.em(ctx, '🍒', mm.x + f * 0.32, mm.y + f * 0.18, f * 0.24);
    }
  },

  /* 28 ── FAIRY CORE */
  { id: 'fairycore', label: 'Fairy Core 🧚', icon: '🧚',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Iridescent wings
      ctx.save(); ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#e1f5fe';
      ctx.beginPath(); ctx.ellipse(pts[1].x - f * 0.42, pts[3].y - f * 0.08, f * 0.38, f * 0.22, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(pts[15].x + f * 0.42, pts[13].y - f * 0.08, f * 0.38, f * 0.22, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.25; ctx.fillStyle = '#b2ebf2';
      ctx.beginPath(); ctx.ellipse(pts[1].x - f * 0.45, pts[3].y + f * 0.06, f * 0.28, f * 0.15, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(pts[15].x + f * 0.45, pts[13].y + f * 0.06, f * 0.28, f * 0.15, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Fairy dust sparkles
      [[-0.4, 0.2], [0.4, 0.2], [-0.15, -0.02], [0.15, -0.02]].forEach(([dx, dy]) =>
        sparkle(ctx, mid(lc, rc).x + dx * f, th.y + dy * f + f * 0.85, f * 0.04, '#e1bee7')
      );
      _f.em(ctx, '🧚', th.x, th.y - f * 0.05, f * 0.46);
      // Pastel blush
      _f.ellipse(ctx, lc.x + f * 0.04, lc.y, f * 0.18, f * 0.1, '#f8bbd0', 0.4);
      _f.ellipse(ctx, rc.x - f * 0.04, rc.y, f * 0.18, f * 0.1, '#f8bbd0', 0.4);
    }
  },

  /* 29 ── INDIE KID */
  { id: 'indie', label: 'Indie Kid 🎸', icon: '🎸',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), le = eyeC(pts, 'L');
      // Smiley sticker on cheek
      _f.em(ctx, '🙂', cheekR(pts).x - f * 0.04, cheekR(pts).y + f * 0.06, f * 0.28);
      // Star sticker near eye
      _f.em(ctx, '⭐', pts[45].x + f * 0.08, pts[45].y - f * 0.06, f * 0.22);
      // Music note floating
      _f.em(ctx, '🎵', th.x - f * 0.44, th.y + f * 0.06, f * 0.3);
      _f.em(ctx, '🎶', th.x + f * 0.46, th.y + f * 0.06, f * 0.28);
      // Retro sun
      _f.em(ctx, '☀️', th.x, th.y - f * 0.08, f * 0.38);
    }
  },

  /* 30 ── BALLETCORE */
  { id: 'ballet', label: 'Balletcore 🩰', icon: '🩰',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Tiara
      _f.em(ctx, '👸', th.x, th.y + f * 0.06, f * 0.56);
      // Pearl and ribbon details
      const fo = forehead(pts);
      for (let i = -4; i <= 4; i++) {
        if (i % 2 === 0) _f.circle(ctx, fo.x + i * f * 0.09, fo.y + f * 0.06, f * 0.025, '#fce4ec', 0.85);
        else _f.em(ctx, '🎀', fo.x + i * f * 0.09, fo.y + f * 0.04, f * 0.12);
      }
      // Dusty rose blush
      _f.ellipse(ctx, lc.x + f * 0.05, lc.y, f * 0.22, f * 0.12, '#f8bbd0', 0.42);
      _f.ellipse(ctx, rc.x - f * 0.05, rc.y, f * 0.22, f * 0.12, '#f8bbd0', 0.42);
    }
  },

  /* 31 ── CHERRY BLOSSOM — Japanese aesthetic */
  { id: 'sakura', label: 'Sakura 🌸', icon: '🌸',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Falling petals
      const pPos = [[-0.5, -0.15], [-0.3, -0.28], [0.08, -0.22], [0.35, -0.12], [0.52, -0.2],
                    [-0.42, 0.08], [0.44, 0.06]];
      pPos.forEach(([dx, dy], i) => _f.em(ctx, '🌸', th.x + dx * f, th.y + dy * f, f * (0.22 + (i % 3) * 0.04), (i * 30) % 60 - 30));
      // Blush
      _f.ellipse(ctx, lc.x + f * 0.04, lc.y, f * 0.2, f * 0.11, '#f48fb1', 0.38);
      _f.ellipse(ctx, rc.x - f * 0.04, rc.y, f * 0.2, f * 0.11, '#f48fb1', 0.38);
    }
  },

  /* 32 ── BADDIE SUNGLASSES */
  { id: 'baddiesunglasses', label: 'Baddie 😎', icon: '🕶️',
    draw(ctx, pts) {
      const le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const f = fw(pts);
      const ew = dist(le, re) * 1.1;
      const ang = Math.atan2(re.y - le.y, re.x - le.x);
      const cx = (le.x + re.x) / 2, cy = (le.y + re.y) / 2;
      // Oversized black lens frames
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.ellipse(-ew * 0.27, 0, ew * 0.25, ew * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ew * 0.27, 0, ew * 0.25, ew * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      // Frame
      ctx.globalAlpha = 1; ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(-ew * 0.27, 0, ew * 0.25, ew * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ew * 0.27, 0, ew * 0.25, ew * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
      // Bridge
      ctx.beginPath(); ctx.moveTo(-ew * 0.02, 0); ctx.lineTo(ew * 0.02, 0); ctx.stroke();
      ctx.restore();
      // Chain accessory
      _f.em(ctx, '⛓️', pts[3].x - f * 0.1, pts[3].y + f * 0.28, f * 0.32);
    }
  },

  /* 33 ── STREETWEAR CAP */
  { id: 'cap', label: 'Street Cap 🧢', icon: '🧢',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts);
      _f.em(ctx, '🧢', th.x, th.y + f * 0.12, f * 0.82);
    }
  },

  /* 34 ── SUNSET GRADIENT wash */
  { id: 'sunsetwash', label: 'Sunset Wash 🌇', icon: '🌄',
    draw(ctx, pts) {
      const f = fw(pts), fo = forehead(pts), chin = chinPt(pts);
      // Orange-pink-purple gradient wash over face
      const grad = ctx.createLinearGradient(fo.x, fo.y - f * 0.3, chin.x, chin.y + f * 0.2);
      grad.addColorStop(0, 'rgba(255,152,0,0.22)');
      grad.addColorStop(0.4, 'rgba(233,30,99,0.2)');
      grad.addColorStop(1, 'rgba(103,58,183,0.18)');
      ctx.save(); ctx.fillStyle = grad;
      ctx.beginPath(); ctx.ellipse(mid(fo, chin).x, mid(fo, chin).y, f * 0.58, fh(pts) * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  },

  /* 35 ── OCEAN VIBES */
  { id: 'ocean', label: 'Ocean 🌊', icon: '🌊',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), chin = chinPt(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      // Blue wash
      ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = '#0288d1';
      ctx.beginPath(); ctx.ellipse(mid(le, re).x, mid(le, re).y + f * 0.1, f * 0.55, fh(pts) * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Accessories
      _f.em(ctx, '🌊', th.x - f * 0.5, th.y + f * 0.08, f * 0.34);
      _f.em(ctx, '🐚', th.x + f * 0.48, th.y + f * 0.06, f * 0.3);
      _f.em(ctx, '🌊', th.x, th.y - f * 0.08, f * 0.3);
      _f.em(ctx, '✨', pts[16].x + f * 0.04, eyeC(pts, 'R').y - f * 0.08, f * 0.2);
    }
  },

  /* 36 ── VINTAGE ROSES */
  { id: 'vintageroses', label: 'Vintage Rose 🥀', icon: '🥀',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Rose wreath
      const roses = ['🌹', '🥀', '🌹', '🍃', '🌹', '🥀', '🌹'];
      roses.forEach((r, i) => {
        const a = -0.72 + i * 0.24;
        _f.em(ctx, r, th.x + Math.cos(a) * f * 0.52, th.y + Math.sin(a) * f * 0.1 - f * 0.04, f * 0.28);
      });
      // Vintage dusty blush
      _f.ellipse(ctx, lc.x + f * 0.04, lc.y, f * 0.2, f * 0.11, '#d81b60', 0.28);
      _f.ellipse(ctx, rc.x - f * 0.04, rc.y, f * 0.2, f * 0.11, '#d81b60', 0.28);
    }
  },

  /* 37 ── ACID WASH / GRUNGE */
  { id: 'grunge', label: 'Grunge 🖤', icon: '🖤',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts);
      // Smudged black liner
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(le.x, le.y + ew * 0.06, ew * 0.78, ew * 0.28, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y + ew * 0.06, ew * 0.78, ew * 0.28, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // X marks
      const drawX = (x, y, s) => {
        ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
        ctx.restore();
      };
      drawX(cheekL(pts).x + f * 0.08, cheekL(pts).y, f * 0.05);
      drawX(cheekR(pts).x - f * 0.08, cheekR(pts).y, f * 0.05);
      _f.em(ctx, '🖤', topHead(pts).x, topHead(pts).y - f * 0.06, f * 0.3);
    }
  },

  /* 38 ── SPACE CADET */
  { id: 'spacecadet', label: 'Space Cadet 🚀', icon: '🚀',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), fo = forehead(pts);
      _f.em(ctx, '🪐', th.x - f * 0.5, th.y + f * 0.04, f * 0.4);
      _f.em(ctx, '🚀', th.x + f * 0.46, th.y - f * 0.08, f * 0.38, -30);
      _f.em(ctx, '🌌', th.x, th.y - f * 0.08, f * 0.34);
      // Helmet visor shimmer
      ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#80deea';
      ctx.beginPath(); ctx.ellipse(fo.x, fo.y + f * 0.12, f * 0.48, f * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Stars
      [[-0.3, 0.05], [0.3, 0.08], [0, -0.14], [-0.5, 0.2], [0.5, 0.22]].forEach(([dx, dy]) =>
        sparkle(ctx, fo.x + dx * f, fo.y + dy * f, f * 0.038, '#e1f5fe')
      );
    }
  },

  /* 39 ── MOODY PURPLE */
  { id: 'moodypurple', label: 'Moody 💜', icon: '💜',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts), th = topHead(pts);
      // Deep purple shadow
      ctx.save(); ctx.globalAlpha = 0.48; ctx.fillStyle = '#4a148c';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.04, ew * 0.85, ew * 0.4, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.04, ew * 0.85, ew * 0.4, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Violet duochrome
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#e040fb';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.18, ew * 0.5, ew * 0.18, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.18, ew * 0.5, ew * 0.18, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      _f.em(ctx, '💜', th.x - f * 0.42, th.y + f * 0.06, f * 0.26);
      _f.em(ctx, '💜', th.x + f * 0.42, th.y + f * 0.06, f * 0.26);
    }
  },

  /* 40 ── TIGER / ANIMAL PRINT MAKEUP — not the kiddish version */
  { id: 'tigerpaint', label: 'Tiger Paint 🐯', icon: '🐯',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), lc = cheekL(pts), rc = cheekR(pts);
      const ang = faceAngle(pts), ew = eyeW(pts, 'L');
      // Orange eye shadow
      ctx.save(); ctx.globalAlpha = 0.48; ctx.fillStyle = '#e65100';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.06, ew * 0.82, ew * 0.36, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.06, ew * 0.82, ew * 0.36, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Tiger stripe paint on cheeks
      const drawStripe = (cx, cy, flip) => {
        const s = flip ? -1 : 1;
        ctx.save(); ctx.fillStyle = '#bf360c'; ctx.globalAlpha = 0.7;
        [[0, 0, 0.08, 0.14], [0.1, -0.08, 0.06, 0.12], [-0.08, 0.1, 0.08, 0.12]].forEach(([dx, dy, w, h]) => {
          ctx.save(); ctx.translate(cx + s * dx * f, cy + dy * f); ctx.rotate(s * 0.3);
          ctx.beginPath(); ctx.ellipse(0, 0, w * f, h * f * 0.25, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      };
      drawStripe(lc.x + f * 0.05, lc.y, false);
      drawStripe(rc.x - f * 0.05, rc.y, true);
    }
  },

  /* 41 ── CHERRY BLOSSOMS FALLING */
  { id: 'petals', label: 'Falling Petals 🌺', icon: '🌺',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts);
      const seed = Math.floor(Date.now() / 4000); // changes slowly
      for (let i = 0; i < 12; i++) {
        const t = (seed + i * 137.5) % 360;
        const x = th.x - f * 0.7 + ((t * 7 + i * 89) % (f * 1.4));
        const y = th.y - f * 0.3 + ((t * 3 + i * 53) % (fh(pts) * 1.2));
        _f.em(ctx, ['🌸', '🌺', '🌼'][i % 3], x, y, f * (0.16 + (i % 3) * 0.04), (t * 2) % 30 - 15);
      }
    }
  },

  /* 42 ── GAMER */
  { id: 'gamer', label: 'Gamer 🎮', icon: '🎮',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L'), ang = faceAngle(pts);
      // LED-style eye glow (cyan)
      ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#00e5ff';
      ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(le.x, le.y, ew * 0.55, ew * 0.28, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y, ew * 0.55, ew * 0.28, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      _f.em(ctx, '🎮', th.x, th.y - f * 0.06, f * 0.5);
      _f.em(ctx, '⚡', th.x - f * 0.44, th.y + f * 0.06, f * 0.28);
      _f.em(ctx, '💯', th.x + f * 0.44, th.y + f * 0.06, f * 0.26);
    }
  },

  /* 43 ── DARK GLAM VAMPIRE — not kiddish */
  { id: 'darkglam', label: 'Dark Glam 🖤', icon: '🩸',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts), mm = mouthMid(pts), mw = mouthW(pts);
      // Deep burgundy lips
      ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#4a0000';
      ctx.beginPath(); ctx.ellipse(mm.x, mm.y, mw * 0.52, mw * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Dark eye shadow
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#1a237e';
      ctx.beginPath(); ctx.ellipse(le.x, le.y, ew * 0.85, ew * 0.4, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y, ew * 0.85, ew * 0.4, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Single blood drop
      _f.em(ctx, '🩸', mm.x + mw * 0.12, mm.y + f * 0.1, f * 0.2);
      _f.em(ctx, '🥀', topHead(pts).x - f * 0.46, topHead(pts).y + f * 0.06, f * 0.32);
      _f.em(ctx, '🌙', topHead(pts).x + f * 0.46, topHead(pts).y - f * 0.02, f * 0.28);
    }
  },

  /* 44 ── HOLOGRAM OUTLINE — futuristic */
  { id: 'hologram', label: 'Hologram 🔵', icon: '🔵',
    draw(ctx, pts) {
      const f = fw(pts);
      // Scan lines across face
      ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const y = pts[27].y - f * 0.6 + i * f * 0.2;
        ctx.beginPath(); ctx.moveTo(pts[0].x - f * 0.4, y); ctx.lineTo(pts[16].x + f * 0.4, y); ctx.stroke();
      }
      ctx.restore();
      // Glowing face outline
      ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.45; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 8;
      ctx.beginPath();
      pts.slice(0, 17).forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
      ctx.restore();
      sparkle(ctx, topHead(pts).x, topHead(pts).y - f * 0.1, f * 0.06, '#00e5ff');
    }
  },

  /* 45 ── CRYSTAL TEARS — aesthetic */
  { id: 'crystaltears', label: 'Crystal Tears 💠', icon: '💠',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const ew = eyeW(pts, 'L');
      // Crystal drop from each eye
      const drawCrystal = (cx, startY) => {
        for (let i = 0; i < 4; i++) {
          ctx.save(); ctx.shadowColor = '#b39ddb'; ctx.shadowBlur = 8;
          ctx.fillStyle = i % 2 === 0 ? '#ce93d8' : '#9fa8da';
          ctx.globalAlpha = 0.88 - i * 0.1;
          const r = ew * 0.14 - i * ew * 0.02;
          // Diamond shape
          ctx.beginPath();
          ctx.moveTo(cx, startY + i * ew * 0.3);
          ctx.lineTo(cx + r, startY + i * ew * 0.3 + r * 1.2);
          ctx.lineTo(cx, startY + i * ew * 0.3 + r * 2.4);
          ctx.lineTo(cx - r, startY + i * ew * 0.3 + r * 1.2);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      };
      drawCrystal(le.x + f * 0.03, le.y + ew * 0.42);
      drawCrystal(re.x - f * 0.03, re.y + ew * 0.42);
      // Purple eye shadow
      ctx.save(); ctx.globalAlpha = 0.38; ctx.fillStyle = '#7e57c2';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.1, ew * 0.72, ew * 0.3, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.1, ew * 0.72, ew * 0.3, faceAngle(pts), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  },

  /* 46 ── FLAME CROWN */
  { id: 'flamecrown', label: 'Flame Crown 🔥', icon: '🔥',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts);
      // Animated-style flame row
      for (let i = -3; i <= 3; i++) {
        const h = f * (0.28 + Math.abs(i) * 0.06);
        const x = th.x + i * f * 0.14;
        const col = i === 0 ? '#ff6f00' : i % 2 === 0 ? '#ff3d00' : '#ffd600';
        ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(x, th.y + f * 0.04);
        ctx.quadraticCurveTo(x - f * 0.05, th.y - h * 0.5, x, th.y - h);
        ctx.quadraticCurveTo(x + f * 0.05, th.y - h * 0.5, x, th.y + f * 0.04);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
  },

  /* 47 ── RENAISSANCE PORTRAIT */
  { id: 'renaissance', label: 'Renaissance 🎨', icon: '🎨',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), chin = chinPt(pts);
      // Painted blush (warm ochre)
      _f.ellipse(ctx, cheekL(pts).x + f * 0.04, cheekL(pts).y, f * 0.2, f * 0.12, '#d4a056', 0.35);
      _f.ellipse(ctx, cheekR(pts).x - f * 0.04, cheekR(pts).y, f * 0.2, f * 0.12, '#d4a056', 0.35);
      // Gold leaf details at temples
      [pts[17], pts[26]].forEach((p, i) => {
        sparkle(ctx, p.x + (i === 0 ? -f * 0.08 : f * 0.08), p.y - f * 0.08, f * 0.055, '#ffd54f');
      });
      // Halo
      ctx.save(); ctx.strokeStyle = 'rgba(255,213,79,0.7)'; ctx.lineWidth = f * 0.03;
      ctx.beginPath(); ctx.ellipse(th.x, th.y - f * 0.08, f * 0.48, f * 0.12, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      _f.em(ctx, '🎨', chin.x + f * 0.48, chin.y, f * 0.3);
    }
  },

  /* 48 ── K-POP STAR */
  { id: 'kpop', label: 'K-Pop Star 🌟', icon: '🌟',
    draw(ctx, pts) {
      const f = fw(pts), lc = cheekL(pts), rc = cheekR(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R');
      const th = topHead(pts), ew = eyeW(pts, 'L'), ang = faceAngle(pts);
      // Gradient rose-gold eye shadow
      ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = '#f48fb1';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.06, ew * 0.82, ew * 0.34, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.06, ew * 0.82, ew * 0.34, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Gradient shimmer
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.ellipse(le.x, le.y - ew * 0.2, ew * 0.5, ew * 0.18, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y - ew * 0.2, ew * 0.5, ew * 0.18, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Under-eye gem
      _f.em(ctx, '💖', pts[41].x, pts[41].y + ew * 0.28, f * 0.14);
      _f.em(ctx, '💖', pts[47].x, pts[47].y + ew * 0.28, f * 0.14);
      // Blush
      _f.ellipse(ctx, lc.x + f * 0.06, lc.y - f * 0.02, f * 0.22, f * 0.12, '#f06292', 0.4);
      _f.ellipse(ctx, rc.x - f * 0.06, rc.y - f * 0.02, f * 0.22, f * 0.12, '#f06292', 0.4);
      _f.em(ctx, '🌟', th.x, th.y - f * 0.06, f * 0.34);
    }
  },

  /* 49 ── LANA DEL REY AESTHETIC */
  { id: 'sadcore', label: 'Sadcore 🌹', icon: '🌹',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts), mm = mouthMid(pts), mw = mouthW(pts), th = topHead(pts);
      // Dusty rose eye shadow
      ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#ad1457';
      ctx.beginPath(); ctx.ellipse(le.x, le.y, ew * 0.82, ew * 0.38, ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(re.x, re.y, ew * 0.82, ew * 0.38, ang, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Red lip
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#b71c1c';
      ctx.beginPath(); ctx.ellipse(mm.x, mm.y, mw * 0.5, mw * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Rose crown
      _f.em(ctx, '🌹', th.x - f * 0.32, th.y - f * 0.06, f * 0.3);
      _f.em(ctx, '🌹', th.x + f * 0.32, th.y - f * 0.06, f * 0.3);
      _f.em(ctx, '🌹', th.x, th.y - f * 0.16, f * 0.35);
    }
  },

  /* 50 ── GOLDEN GODDESS */
  { id: 'goldengoddess', label: 'Golden Goddess ✨', icon: '👸',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), fo = forehead(pts), lc = cheekL(pts), rc = cheekR(pts);
      // Golden wash
      ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.ellipse(fo.x, fo.y + f * 0.1, f * 0.56, fh(pts) * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Gold leaf on cheeks
      scatterDots(ctx, lc.x + f * 0.08, lc.y - f * 0.04, 8, f * 0.14, 1.5, 3.5, '#ffd54f', 0.7);
      scatterDots(ctx, rc.x - f * 0.08, rc.y - f * 0.04, 8, f * 0.14, 1.5, 3.5, '#ffd54f', 0.7);
      // Crown + halo
      _f.em(ctx, '✨', th.x - f * 0.42, th.y - f * 0.08, f * 0.3);
      _f.em(ctx, '✨', th.x + f * 0.42, th.y - f * 0.08, f * 0.3);
      ctx.save(); ctx.strokeStyle = 'rgba(255,213,79,0.75)'; ctx.lineWidth = f * 0.028;
      ctx.beginPath(); ctx.ellipse(th.x, th.y - f * 0.08, f * 0.4, f * 0.1, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      _f.em(ctx, '👑', th.x, th.y + f * 0.06, f * 0.62);
    }
  },

  /* 51 ── UNDERWATER BIOLUMINESCENCE */
  { id: 'bioluminescence', label: 'Bioluminescent 🫧', icon: '🫧',
    draw(ctx, pts) {
      const f = fw(pts), th = topHead(pts), fo = forehead(pts);
      // Deep teal glow on face
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#00bcd4';
      ctx.beginPath(); ctx.ellipse(fo.x, fo.y + f * 0.1, f * 0.55, fh(pts) * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Glowing dots
      const dotCols = ['#00e5ff', '#1de9b6', '#b2ebf2'];
      const dotPos = [[-0.4, -0.1], [0.4, -0.08], [-0.2, 0.12], [0.22, 0.14], [-0.05, -0.22], [0.1, 0.28], [-0.38, 0.22], [0.38, 0.2]];
      dotPos.forEach(([dx, dy], i) => {
        const col = dotCols[i % dotCols.length];
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 10;
        _f.circle(ctx, fo.x + dx * f, fo.y + dy * f + f * 0.1, 3.5, col, 0.9);
        ctx.restore();
      });
      _f.em(ctx, '🫧', th.x - f * 0.5, th.y + f * 0.06, f * 0.3);
      _f.em(ctx, '🫧', th.x + f * 0.5, th.y + f * 0.06, f * 0.3);
    }
  },

  /* 52 ── RAVE PAINT */
  { id: 'ravepaint', label: 'Rave Paint 🎪', icon: '🎪',
    draw(ctx, pts) {
      const f = fw(pts), le = eyeC(pts, 'L'), re = eyeC(pts, 'R'), ew = eyeW(pts, 'L');
      const ang = faceAngle(pts);
      // UV stripe under eyes — neon yellow
      ctx.save(); ctx.shadowColor = '#eeff41'; ctx.shadowBlur = 10;
      ctx.strokeStyle = '#eeff41'; ctx.lineWidth = ew * 0.18; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(pts[40].x - ew * 0.15, pts[40].y + ew * 0.22); ctx.lineTo(pts[41].x + ew * 0.15, pts[41].y + ew * 0.24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pts[46].x - ew * 0.15, pts[46].y + ew * 0.24); ctx.lineTo(pts[47].x + ew * 0.15, pts[47].y + ew * 0.22); ctx.stroke();
      // Neon pink forehead line
      ctx.strokeStyle = '#ff1744'; ctx.shadowColor = '#ff1744';
      ctx.beginPath(); ctx.moveTo(forehead(pts).x - f * 0.3, forehead(pts).y + f * 0.04); ctx.lineTo(forehead(pts).x + f * 0.3, forehead(pts).y + f * 0.04); ctx.stroke();
      ctx.restore();
      // Neon freckles
      scatterDots(ctx, cheekL(pts).x + f * 0.04, cheekL(pts).y - f * 0.02, 6, f * 0.16, 2, 4, '#00e5ff', 0.85);
      scatterDots(ctx, cheekR(pts).x - f * 0.04, cheekR(pts).y - f * 0.02, 6, f * 0.16, 2, 4, '#00e5ff', 0.85);
    }
  },

];
