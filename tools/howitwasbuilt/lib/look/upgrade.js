  // ======================================================================================
  // LOOK v3 (tools/howitwasbuilt/lib/look): richer sky, textures, light from real sources, one label at a time, moving cuts
  // ======================================================================================
  const L = globalThis.L, NOW = { shot: 'hook', mood: 'day', labels: [], labelY: 335 };
  const MOODS = {
    day: { sky: [[0, '#2f6fb4'], [0.32, '#6fa9d8'], [0.58, '#c4dcea'], [0.78, '#ffe6bd'], [1, '#ffe9c8']], sun: [150, 250, 60, '255,236,180', '#fff6dc'], bank: ['#ffffff', '#c3cfe4'], ray: '255,240,200', wash: [150, 250, '255,214,140', '70,70,130', 0.5, 0.26] },
    gold: { sky: [[0, '#3b5ea6'], [0.3, '#8c9fcf'], [0.55, '#f3bfa2'], [0.75, '#ffd99a'], [1, '#ffe6b4']], sun: [880, 560, 58, '255,206,120', '#fff0c4'], bank: ['#ffe9dc', '#d79fae'], ray: '255,214,150', wash: [880, 560, '255,190,100', '80,50,130', 0.6, 0.3] },
    dusk: { sky: [[0, '#1f1f55'], [0.3, '#5a4590'], [0.55, '#c96f86'], [0.75, '#ffab6e'], [1, '#ffc98a']], sun: [820, 860, 60, '255,170,90', '#ffe2b0'], bank: ['#e99a9a', '#6a4a86'], ray: '255,180,120', wash: [820, 860, '255,160,80', '40,20,100', 0.6, 0.34] },
    fresh: { sky: [[0, '#1f7f9e'], [0.35, '#6cc0cc'], [0.6, '#cdeadf'], [0.8, '#fff0c6'], [1, '#fff0c6']], sun: [860, 300, 58, '255,246,200', '#fffbe6'], bank: ['#ffffff', '#b4d6dc'], ray: '255,250,214', wash: [860, 300, '255,232,170', '30,70,110', 0.5, 0.28] },
    storm: { sky: [[0, '#232a44'], [0.4, '#4d5a78'], [0.7, '#8b98a8'], [1, '#aab4b8']], bank: ['#6d7894', '#38425e'], wash: [600, 700, '200,220,255', '16,18,60', 0.4, 0.36] },
    lamp: { wash: [540, 520, '255,196,110', '60,24,80', 0.5, 0.24] },
  };
  const mood = () => MOODS[NOW.mood] || MOODS.day;
  daySky = function (ctx, t) {
    const m = mood(), k = m.sky ? m : MOODS.day, sd = NOW.shot.length * 3 + NOW.shot.charCodeAt(0);
    L.sky(ctx, k.sky, k.sun);
    if (k.ray) L.rays(ctx, k.sun[0], k.sun[1], 1500, k.ray, 0.22, t, 8, 0.2, 2.9);
    for (let i = 0; i < 5; i++) { const x = ((hash(sd, i) * 1700 + t * (7 + 9 * i)) % 1800) - 360, y = 330 + i * 74 + 40 * hash(sd, i, 2); L.bank(ctx, x, y, 420 + 300 * hash(sd, i, 3), 64 + 40 * hash(sd, i, 4), sd + i, k.bank[0], k.bank[1], 0.75); }
    if (NOW.mood !== 'storm') L.birds(ctx, 260 + t * 9 % 700, 560, 5, t, 0.9, '#3a3550', sd);
  };
  bigSky = (ctx, t) => daySky(ctx, t);
  const clipTex = (ctx, path, box, kind, a, sc) => { ctx.save(); path(); ctx.clip(); L.tex(ctx, kind, box[0], box[1], box[2], box[3], a, sc); ctx.restore(); };
  const ptsPath = (ctx, pts) => () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const masonry0 = masonry;
  masonry = function (ctx, pathFn, x, y, w, h, o = {}) {
    masonry0(ctx, pathFn, x, y, w, h, o); if (w < 60 || h < 60) return;
    ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip(o.rule || 'evenodd'); L.tex(ctx, 'stone', x, y, w, h, 0.85, 1.1);
    const c = o.course || 30, sd = o.seed || 1; // single stones stand out: lit, dark, mossy; damp foot of the wall
    for (let i = 0; i < Math.min(90, (w * h) / 9000); i++) { const r = Math.floor(hash(sd, i, 21) * (h / c)), sw = c * (1.3 + hash(sd, i, 22)), sx = x + hash(sd, i, 23) * w; ctx.globalAlpha = 0.16 + 0.14 * hash(sd, i, 24); ctx.fillStyle = ['#fff2d2', '#3a2c4e', '#7a8a58', '#b98a66'][i % 4]; ctx.beginPath(); ctx.roundRect(sx, y + r * c + 2, sw, c - 4, 4); ctx.fill(); }
    ctx.globalAlpha = 1; const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,236,196,0.16)'); g.addColorStop(0.5, 'rgba(255,236,196,0)'); g.addColorStop(1, 'rgba(40,24,64,0.34)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
  };
  const sea0 = seaBand;
  seaBand = function (ctx, y0, y1, t, o = {}) {
    sea0(ctx, y0, y1, t, o); const x0 = o.x0 ?? -200, w = (o.x1 ?? 1280) - x0, m = mood(); if (y1 - y0 < 4) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip();
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, 'rgba(255,255,255,0.12)'], [0.4, 'rgba(10,60,96,0.18)'], [1, 'rgba(6,34,74,0.5)']]); ctx.fillRect(x0, y0, w, y1 - y0);
    for (let r = 0; r < 14; r++) { const u = (r / 14) ** 1.7, y = lerp(y0 + 6, y1, u), A = 2 + 12 * u; ctx.beginPath(); for (let x = x0; x <= x0 + w; x += 24) ctx.lineTo(x, y + Math.sin(x * (0.03 - 0.018 * u) + t * (1.2 + 0.4 * (r % 3)) + r * 2) * A * 0.5); ctx.lineTo(x0 + w, y + A * 3); ctx.lineTo(x0, y + A * 3); ctx.closePath(); ctx.fillStyle = r % 2 ? 'rgba(8,52,88,0.13)' : 'rgba(190,236,240,0.12)'; ctx.fill(); }
    if (m.sun) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = hash(i, 71) ** 1.4, y = lerp(y0 + 3, y1, u), s = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7), X = m.sun[0] + (hash(i, 72) - 0.5) * (90 + 420 * u); ctx.fillStyle = `rgba(${m.sun[3]},${0.42 * s})`; ctx.beginPath(); ctx.ellipse(X, y, 8 + 46 * u, 1.5 + 4 * u, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
  };
  const sand0 = sandBand; sandBand = function (ctx, y0, y1, t, o = {}) { sand0(ctx, y0, y1, t, o); L.texFloor(ctx, 'dirt', y0, y1, 0.7); };
  const shore0 = shore; shore = function (ctx, y, seed = 2) { shore0(ctx, y, seed); ctx.save(); ctx.beginPath(); ctx.moveTo(-60, y + 10); ctx.quadraticCurveTo(300, y - 6, 700, y + 8); ctx.lineTo(1140, y - 4); ctx.lineTo(1140, H + 20); ctx.lineTo(-60, H + 20); ctx.clip(); L.texFloor(ctx, 'dirt', y - 8, H + 60, 0.8); ctx.restore(); for (let i = 0; i < 16; i++) T2.tuft(ctx, hash(seed, 61, i) * 1080, y + 20 + hash(seed, 62, i) ** 0.7 * 430, 0.7 + 0.9 * hash(seed, 63, i), seed * 9 + i, i % 3 ? '#7f9a4c' : '#a5aa5c'); };
  const board0 = board; board = function (ctx, t) { board0(ctx, t); L.tex(ctx, 'wood', -40, 0, 1160, H, 0.28, 2.4); dim(ctx, 540, 620, 1150, 0.72); L.glow(ctx, 540, 330, 760, '255,180,90', 0.26 + 0.015 * Math.sin(t * 7), 'screen'); };
  // labels: only the newest one is on screen, always at the same place (IT look)
  label = function (ctx, text, x, y, { size = 58, t = 99, t0 = -99, red = false, rot = -0.03 } = {}) {
    const a = t - t0; if (a < 0) return; const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)), X = p.x / G.scale, Y = p.y / G.scale;
    const it = { text, a, red, rot, size, x: Math.abs(x - 540) > 100 ? X : 540, y: Y };
    if (y < 640) NOW.labels.push(it); else L.pill(ctx, text, X, Y, a, 0, { size, red, rot });
  };
  const flushLabels = (ctx) => { const Q = NOW.labels; NOW.labels = []; if (!Q.length) return; const n = Q.reduce((b, q) => (q.a < b.a ? q : b)); ctx.save(); let sz = n.x === 540 ? 68 : n.size; ctx.font = `800 ${sz}px Inter`; while (ctx.measureText(n.text).width + sz > 900) { sz -= 2; ctx.font = `800 ${sz}px Inter`; } ctx.restore(); L.pill(ctx, n.text, n.x, NOW.labelY, n.a, 0, { size: sz, red: n.red, rot: n.rot }); };
  worker = function (ctx, x, y, s, o = {}) { L.worker(ctx, x, y, s, o); };
  title = (ctx, t) => L.title(ctx, t); subs = (ctx, t) => L.subs(ctx, t);

  // ---------- rooms: dark corners, light only where a lamp or a window is ----------
  function dim(ctx, x, y, r, a = 0.6, rgb = [66, 34, 66]) { ctx.save(); const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r), c = (k) => `rgb(${rgb.map((v) => Math.round(255 + (v - 255) * a * k))})`; g.addColorStop(0, '#fff'); g.addColorStop(0.45, c(0.42)); g.addColorStop(1, c(1)); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
  function shaft(ctx, pts, a = 0.3, rgb = '255,226,160') { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},${a * 0.25})`); ctx.fillStyle = g; ptsPath(ctx, pts)(); ctx.fill(); ctx.restore(); }
  function torch(ctx, x, y, s, t) { L.glow(ctx, x, y - 60 * s, 460 * s, '255,140,50', 0.42 + 0.05 * Math.sin(t * 12 + x), 'screen'); poly(ctx, [[x - 13 * s, y + 90 * s], [x + 13 * s, y + 90 * s], [x + 22 * s, y - 30 * s], [x - 22 * s, y - 30 * s]], '#6b4028', 5 * s); rect(ctx, x - 26 * s, y - 40 * s, 52 * s, 22 * s, '#4a4454', 4 * s, 4 * s); L.flame(ctx, x, y - 34 * s, 62 * s, 120 * s, t, x | 0); }
  function lamp(ctx, x, y, s, t) { const q = 5 * Math.sin(t * 1.1 + x); ln(ctx, [[x, -200], [x + q, y - 60 * s]], 5, OL); L.glow(ctx, x + q, y - 20 * s, 520 * s, '255,176,80', 0.5 + 0.03 * Math.sin(t * 9 + x), 'screen'); ctx.save(); ctx.translate(x + q, y); ctx.scale(s, s); for (const d of [-1, 1]) ln(ctx, [[0, -62], [d * 46, -4]], 4, OL); L.flame(ctx, 0, -4, 34, 70, t, 3 + (x | 0)); ctx.beginPath(); ctx.moveTo(-54, -8); ctx.quadraticCurveTo(0, 62, 54, -8); ctx.closePath(); ctx.fillStyle = L.hg(ctx, -54, 54, [0, '#f0c26a'], [0.5, '#a8713a'], [1, '#4a2c22']); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
  const kArm = (kx, ky, s, p) => [(p[0] - kx) / s, (p[1] - ky) / s + 120]; // world point -> Karim's hand target
  function corner(ctx, seed = 1, col = '#8d8478') { // near stones and grass in the lower corners: depth
    for (const [x, y, w, h] of [[-70, 1775, 250, 170], [120, 1850, 170, 110], [900, 1800, 260, 160], [790, 1870, 150, 90]]) { L.shadow(ctx, x + w / 2 + 14, y + h - 4, w * 0.62, 0.35); T2.stone(ctx, x, y, w, h, { col, seed: seed + x, lw: 6 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 24); ctx.clip(); L.tex(ctx, 'stone', x, y, w, h, 0.9, 1); ctx.restore(); }
    for (let i = 0; i < 12; i++) T2.tuft(ctx, i % 2 ? hash(seed, i) * 260 : 800 + hash(seed, i) * 300, 1800 + 110 * hash(seed, i, 2), 1.5 + hash(seed, i, 3), seed * 7 + i, i % 3 ? '#6f8f45' : '#a9a452');
  }
