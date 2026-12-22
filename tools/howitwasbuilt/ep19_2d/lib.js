// lib.js — Bausteine der Forbidden-City-Neufassung: Sprite-Cache, Licht, Palasthalle, Figuren, Schilder.
// lib.js = lib_a.js + Figuren (worker/wHand2/workerFace aus ep23) + lib_b.js
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, ST = globalThis.ST, Karim = globalThis.Karim;
  const { clamp, lerp, ease } = U;
  const W = 1080, H = 1920, OL = '#0d0d12', TAU = Math.PI * 2;
  const hash = (...a) => U.hash(...a);
  const eio = (u) => ease.inOutQuad(clamp(u)), eo = (u) => 1 - (1 - clamp(u)) ** 3;
  const back = (u) => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
  const T01 = (t, a, b) => clamp((t - a) / (b - a));

  // ---------- basics ----------
  function ln(ctx, pts, w, col = OL) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function poly(ctx, pts, fill, lw = 0, stroke = OL) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); } }
  function ell(ctx, x, y, rx, ry, fill, lw = 0, stroke = OL) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
  function rect(ctx, x, y, w, h, fill, lw = 0, r = 0, stroke = OL) { ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); } }
  const shadow = (ctx, x, y, rx, a = 0.25) => { ctx.save(); ctx.globalAlpha *= a; ell(ctx, x, y, rx, rx * 0.16, '#1a1026'); ctx.restore(); };
  const vg = (ctx, y0, y1, ...st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const hg = (ctx, x0, x1, ...st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  function glow(ctx, x, y, r, rgb, a = 1, mode = 'lighter') { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = mode; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }

  // ---------- sprites: painted once at `res`, then only blitted ----------
  const CACHE = new Map();
  function sprite(key, w, h, paint, res = 1) {
    let c = CACHE.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = Math.ceil(w * res); c.height = Math.ceil(h * res); c.w = w; c.h = h;
    const x = c.getContext('2d'); x.scale(res, res); paint(x, c); CACHE.set(key, c); return c;
  }
  // full-frame layer with margin so the camera can move over it
  const M = 160;
  function layer(ctx, key, paint, dx = 0, dy = 0) { const c = sprite(key, W + 2 * M, H + 2 * M, (x) => { x.translate(M, M); paint(x); }); ctx.drawImage(c, -M + dx, -M + dy, c.w, c.h); }
  // recolour a sprite for another light (night, dawn, far haze): multiply + flat haze, alpha kept
  function tint(key, src, mul, hz, hzA = 0) {
    return sprite(key, src.w, src.h, (x, c) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(src, 0, 0, c.width, c.height);
      if (mul) { x.globalCompositeOperation = 'multiply'; x.fillStyle = mul; x.fillRect(0, 0, c.width, c.height); }
      if (hz) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = hzA; x.fillStyle = hz; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; }
      x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0, c.width, c.height);
    }, src.width / src.w);
  }

  // ---------- atmosphere ----------
  function sky(ctx, stops, sun) { ctx.fillStyle = vg(ctx, -M, 1500, ...stops); ctx.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    if (sun) { const [x, y, r, rgb, disc] = sun; glow(ctx, x, y, r * 9, rgb, 0.55, 'screen'); glow(ctx, x, y, r * 3, rgb, 0.8, 'screen'); if (disc) ell(ctx, x, y, r, r, disc); } }
  // long soft cloud banks: stacked translucent ellipses with a lit top
  function bank(ctx, x, y, w, h, seed, top, bot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; const n = Math.round(w / (h * 0.55));
    for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, e = Math.sin(Math.PI * u) ** 0.7, r = h * (0.35 + 0.5 * hash(seed, i, p)) * (0.4 + e), bx = x + (u - 0.5) * w + (hash(seed, i, p, 2) - 0.5) * h, by = y - r * 0.35 - p * 0; const g = ctx.createLinearGradient(0, by - r, 0, y + h * 0.25); g.addColorStop(0, p ? top : bot); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, by + (p ? r * 0.18 : 0), r * 1.35, r * (p ? 0.7 : 0.85), 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function fog(ctx, y, h, rgb, a, t = 0, seed = 1) { ctx.save(); for (let i = 0; i < 5; i++) { const x = ((hash(seed, i) * 1700 + t * (14 + 18 * hash(seed, i, 2))) % 1900) - 400, r = 420 + 260 * hash(seed, i, 3); ctx.save(); ctx.translate(x, y + (hash(seed, i, 4) - 0.5) * h); ctx.scale(1, h / r * 0.7); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore(); } ctx.restore(); }
  function rays(ctx, x, y, len, rgb, a, t, n = 7, a0 = 0.6, a1 = 2.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const an = lerp(a0, a1, (i + 0.5 * hash(i, 5)) / n) + 0.02 * Math.sin(t * 0.4 + i), w = 0.03 + 0.05 * hash(i, 9), al = a * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 2.1) * 0.5 + 0.2); const g = ctx.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an - w) * len, y + Math.sin(an - w) * len); ctx.lineTo(x + Math.cos(an + w) * len, y + Math.sin(an + w) * len); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  function motes(ctx, t, n, rgb, a, seed = 1, o = {}) { const vx = o.vx || 14, vy = o.vy || -16, s = o.s || 1; ctx.save(); if (o.add !== false) ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const p = 0.4 + 1.2 * hash(seed, i, 3); let x = hash(seed, i) * 1200 + t * vx * p + Math.sin(t * 1.3 + i) * 14, y = hash(seed, i, 2) * 2000 + t * vy * p; x = ((x % 1200) + 1200) % 1200 - 60; y = ((y % 2000) + 2000) % 2000 - 40; ctx.fillStyle = `rgba(${rgb},${a * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 1.9)))})`; ctx.beginPath(); ctx.arc(x, y, (1.5 + 3 * hash(seed, i, 5)) * s * p, 0, TAU); ctx.fill(); } ctx.restore(); }
  function snow(ctx, t, n = 130, a = 0.9) { ctx.save(); for (let i = 0; i < n; i++) { const p = 0.35 + 1.3 * hash(i, 3) ** 2; let x = hash(i, 1) * 1240 - t * 60 * p + Math.sin(t * 1.1 + i) * 22, y = hash(i, 2) * 2000 + t * 190 * p; x = ((x % 1240) + 1240) % 1240 - 80; y = (y % 2000) - 40; ctx.fillStyle = `rgba(255,255,255,${a * (0.35 + 0.5 * p)})`; ctx.beginPath(); ctx.arc(x, y, 2.2 + 4.6 * p, 0, TAU); ctx.fill(); } ctx.restore(); }
  function embers(ctx, t, n = 90, x0 = 0, x1 = 1080, y0 = 1200) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const L = 2 + 2.4 * hash(i, 1), ph = ((t + hash(i, 2) * L) % L) / L, x = lerp(x0, x1, hash(i, 3)) + Math.sin(ph * 7 + i) * 50 + ph * 120, y = y0 - ph * (700 + 700 * hash(i, 4)); ctx.fillStyle = `rgba(255,${120 + 110 * hash(i, 6) | 0},50,${(1 - ph) * Math.min(1, ph * 8)})`; ctx.beginPath(); ctx.arc(x, y, (2 + 4.5 * hash(i, 5)) * (1 - ph * 0.6), 0, TAU); ctx.fill(); } ctx.restore(); }
  function birds(ctx, x, y, n, t, s = 1, col = '#2b2236', seed = 1) { for (let i = 0; i < n; i++) { const bx = x + (hash(seed, i) - 0.5) * 260 * s + i * 12, by = y + (hash(seed, i, 2) - 0.5) * 120 * s, f = Math.sin(t * 11 + i * 1.7), w = (16 + 8 * hash(seed, i, 3)) * s; ctx.beginPath(); ctx.moveTo(bx - w, by - f * w * 0.55); ctx.quadraticCurveTo(bx - w * 0.4, by - w * 0.3 - f * 3, bx, by); ctx.quadraticCurveTo(bx + w * 0.4, by - w * 0.3 - f * 3, bx + w, by - f * w * 0.55); ctx.lineWidth = 3.4 * s; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); } }
  // puffy dust: soft discs that expand and fade
  function puff(ctx, x, y, t, t0, s = 1, rgb = '224,200,165', seed = 1, dur = 0.9) { const a = t - t0; if (a < 0 || a > dur) return; const u = a / dur; for (let i = 0; i < 10; i++) { const an = Math.PI * (1 + i / 9), d = (60 + 110 * hash(seed, i)) * eo(u) * s; ctx.fillStyle = `rgba(${rgb},${0.5 * (1 - u)})`; ctx.beginPath(); ctx.arc(x + Math.cos(an) * d * 1.5, y + Math.sin(an) * d * 0.45 - u * 24 * s, (14 + 44 * u) * s, 0, TAU); ctx.fill(); } }
  function flame(ctx, x, y, w, h, t, seed = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [c, k, a] of [['210,48,18', 1, 0.75], ['255,122,28', 0.74, 0.8], ['255,214,96', 0.42, 0.9]]) for (let j = 0; j < 3; j++) { const ph = seed * 3.1 + j * 2.1, hh = h * k * (0.62 + 0.24 * Math.sin(t * 9 + ph) + 0.16 * Math.sin(t * 17 + ph * 2)) * (1 - 0.2 * j), bx = x + (j - 1) * w * 0.3 * k, sw = Math.sin(t * 7 + ph) * w * 0.22; const g = ctx.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.6, `rgba(${c},${a * 0.6})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w * 0.36 * k, y); ctx.bezierCurveTo(bx - w * 0.5 * k, y - hh * 0.45, bx - w * 0.1 + sw * 0.4, y - hh * 0.55, bx + sw, y - hh); ctx.bezierCurveTo(bx + w * 0.12 + sw * 0.4, y - hh * 0.55, bx + w * 0.5 * k, y - hh * 0.42, bx + w * 0.36 * k, y); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  const grade = (ctx, rgb, a, mode = 'soft-light') => { ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.globalCompositeOperation = mode; ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  function cam(ctx, c, fn, p = 1) { const z = 1 + (c.z - 1) * p; ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540 - (c.x - 540) * p, -960 - (c.y - 960) * p); fn(ctx); ctx.restore(); }

  // ---------- the palace hall (front view). Local units: body 1000 wide, y 0 = column foot ----------
  // pieces are separate sprites, so the frame can rock, the brackets can slide and the roofs can sway on their own
  const HP = { L: 760, top: 720, w: 1520, h: 760 }; // sprite box: x -760..760, y -720..40
  const RED = '#A8322A', RED_D = '#6E1A20', RED_L = '#D2553E', TEAL = '#1F7F78', BLUE = '#2C5AA0', GOLD = '#F2B632', GOLD_L = '#FFE07A', GOLD_D = '#B8691A', MARB = '#EFE8DA';
  const piece = (key, paint, res = 1.3) => sprite('hall:' + key, HP.w, HP.h, (x) => { x.translate(HP.L, HP.top); paint(x); }, res);
  const LWH = 3.2, INK = '#3A1A1C';
  function column(x, cx, y0, y1, w) { rect(x, cx - w / 2, y1, w, y0 - y1, hg(x, cx - w / 2, cx + w / 2, [0, RED_L], [0.3, '#C23F30'], [0.75, '#8A2424'], [1, RED_D]), LWH, 0, INK); rect(x, cx - w * 0.75, y0 - 7, w * 1.5, 12, hg(x, cx - w, cx + w, [0, '#fff8ea'], [1, '#a59c92']), LWH * 0.8, 3, INK); }
  function doors(x, a, b, y0, y1) { // red lattice doors between two columns
    rect(x, a, y1, b - a, y0 - y1, vg(x, y1, y0, [0, '#4a1218'], [0.3, '#7d2022'], [1, '#99302a'])); const n = 4, w = (b - a) / n;
    for (let i = 0; i < n; i++) { const X = a + i * w + 3, ww = w - 6, h = y0 - y1; rect(x, X, y1 + 6, ww, h * 0.6, '#F0C46A', 1.5, 1, INK); x.save(); x.beginPath(); x.rect(X, y1 + 6, ww, h * 0.6); x.clip(); x.strokeStyle = '#8f2622'; x.lineWidth = 2; for (let k = -10; k < 16; k++) { x.beginPath(); x.moveTo(X + k * 6, y1); x.lineTo(X + k * 6 + h, y1 + h); x.moveTo(X + k * 6 + 40, y1); x.lineTo(X + k * 6 + 40 - h, y1 + h); x.stroke(); } x.fillStyle = vg(x, y1, y1 + h * 0.6, [0, 'rgba(40,5,20,0.62)'], [0.55, 'rgba(60,10,20,0.1)'], [1, 'rgba(60,10,20,0)']); x.fillRect(X, y1, ww, h); x.restore(); rect(x, X, y1 + h * 0.68, ww, h * 0.27, '#A8352B', 1.4, 2, INK); rect(x, X + 3, y1 + h * 0.72, ww - 6, h * 0.19, null, 1.6, 2, GOLD); } }
  function beamBand(x, w, y, h) { // painted architrave: blue/green panels with gold
    rect(x, -w / 2, y, w, h, vg(x, y, y + h, [0, '#123f55'], [0.5, TEAL], [1, '#0f3b52']), LWH, 2, INK); const n = 11, pw = w / n;
    for (let i = 0; i < n; i++) { const X = -w / 2 + i * pw; rect(x, X + 4, y + 4, pw - 8, h - 8, i % 2 ? BLUE : TEAL, 1.5, 3, GOLD); poly(x, [[X + pw / 2 - 16, y + h / 2], [X + pw / 2, y + 6], [X + pw / 2 + 16, y + h / 2], [X + pw / 2, y + h - 6]], GOLD, 1, INK); ell(x, X + pw / 2, y + h / 2, 4, 4, RED); } }
  function brackets(x, w, y, h) { // dougong row
    rect(x, -w / 2, y, w, h, '#241a2c'); const n = Math.round(w / 40), pw = w / n;
    for (let i = 0; i < n; i++) { const X = -w / 2 + (i + 0.5) * pw, a = i % 2 ? TEAL : BLUE, b = i % 2 ? BLUE : TEAL; poly(x, [[X - 5, y + h], [X + 5, y + h], [X + 7, y + h * 0.72], [X - 7, y + h * 0.72]], b, 1.2, INK); x.beginPath(); x.moveTo(X - 13, y + h * 0.5); x.quadraticCurveTo(X - 11, y + h * 0.74, X, y + h * 0.74); x.quadraticCurveTo(X + 11, y + h * 0.74, X + 13, y + h * 0.5); x.closePath(); x.fillStyle = a; x.fill(); x.lineWidth = 1.3; x.strokeStyle = GOLD; x.stroke(); x.beginPath(); x.moveTo(X - 19, y + h * 0.16); x.quadraticCurveTo(X - 17, y + h * 0.48, X, y + h * 0.48); x.quadraticCurveTo(X + 17, y + h * 0.48, X + 19, y + h * 0.16); x.closePath(); x.fillStyle = b; x.fill(); x.stroke(); for (const d of [-14, 0, 14]) rect(x, X + d - 3.5, y + h * 0.02, 7, h * 0.16, a, 1, 1, GOLD); } 
    x.fillStyle = vg(x, y, y + h, [0, 'rgba(20,8,30,0.72)'], [0.7, 'rgba(20,8,30,0.12)'], [1, 'rgba(20,8,30,0)']); x.fillRect(-w / 2, y, w, h); }
  // glazed hip roof: eave half width E at y=0 (corners sweep up), ridge half width R at y=-h
  function roof(x, E, R, h, yb, o = {}) {
    x.save(); x.translate(0, yb); const up = o.up || 30, ev = (X) => -up * Math.pow(Math.abs(X) / E, 5), hip = (u) => { const q = u; const X = (1 - q) * (1 - q) * E + 2 * q * (1 - q) * (R + (E - R) * 0.4) + q * q * R, Y = -(1 - q) * (1 - q) * up - 2 * q * (1 - q) * h * 0.26 - q * q * h; return [X, Y]; };
    const path = () => { x.beginPath(); x.moveTo(-E, -up); for (let i = 1; i <= 40; i++) { const X = -E + 2 * E * i / 40; x.lineTo(X, ev(X)); } for (let i = 1; i <= 16; i++) { const [X, Y] = hip(i / 16); x.lineTo(X, Y); } x.lineTo(-R, -h); for (let i = 15; i >= 0; i--) { const [X, Y] = hip(i / 16); x.lineTo(-X, Y); } x.closePath(); };
    // eave underside: rafters in shade
    x.save(); x.translate(0, 13); path(); x.fillStyle = '#17323a'; x.fill(); x.lineWidth = LWH; x.strokeStyle = INK; x.stroke(); for (let X = -E + 12; X < E - 8; X += 13) ell(x, X, ev(X) - 3, 3.6, 3.6, '#4fb59b'); x.restore();
    path(); const g = x.createLinearGradient(-E * 0.4, -h, E * 0.3, 0); g.addColorStop(0, '#FFD564'); g.addColorStop(0.4, '#F0A92C'); g.addColorStop(0.8, '#CC7A1E'); g.addColorStop(1, '#A85A1A'); x.fillStyle = g; x.fill();
    x.save(); path(); x.clip();
    const n = Math.round(E / 9.5); for (let i = -n; i <= n; i++) { const u = i / n, X0 = u * R, X1 = u * E, y1 = ev(X1); const cx = X0 + (X1 - X0) * 0.4, cy = -h * 0.4; x.beginPath(); x.moveTo(X0, -h); x.quadraticCurveTo(cx, cy, X1, y1 + 2); x.lineWidth = 7; x.strokeStyle = 'rgba(120,52,14,0.55)'; x.stroke(); x.beginPath(); x.moveTo(X0 - 2, -h); x.quadraticCurveTo(cx - 2.5, cy, X1 - 3, y1 + 2); x.lineWidth = 3.4; x.strokeStyle = `rgba(255,${224 - 14 * u | 0},${140 - 40 * u | 0},${(0.66 - 0.2 * u).toFixed(3)})`; x.stroke(); }
    for (let k = 1; k < 9; k++) { const u = k / 9, Y = -h * (1 - u) ** 1.7; x.beginPath(); x.moveTo(-E, Y - up * u * 0.8); x.quadraticCurveTo(0, Y + up * 0.5 * u, E, Y - up * u * 0.8); x.lineWidth = 1.6; x.strokeStyle = 'rgba(110,48,12,0.35)'; x.stroke(); }
    x.fillStyle = hg(x, -E, E, [0, 'rgba(255,240,180,0.16)'], [0.55, 'rgba(120,40,40,0)'], [1, 'rgba(70,18,60,0.42)']); x.fillRect(-E, -h - 5, 2 * E, h + 10); x.fillStyle = vg(x, -h, 0, [0, 'rgba(255,250,200,0.28)'], [0.35, 'rgba(255,220,120,0)'], [1, 'rgba(90,24,40,0.2)']); x.fillRect(-E, -h - 5, 2 * E, h + 10); x.restore();
    path(); x.lineWidth = LWH + 0.6; x.strokeStyle = INK; x.stroke();
    for (let X = -E + 9; X <= E - 9; X += 13.5) { ell(x, X, ev(X) + 3, 6, 6, '#F7BE45', 1.4, INK); ell(x, X - 1.4, ev(X) + 1.6, 2, 2, '#FFF0B0'); }
    // hip ridges with the row of beasts
    for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= 14; i++) { const [X, Y] = hip(i / 14); P.push([sd * X, Y - 2]); } ln(x, P, 13, INK); ln(x, P, 8.5, sd < 0 ? '#FFC94E' : '#D98A24'); ln(x, P.map(([a, b]) => [a - 1.5, b - 2.4]), 2.4, 'rgba(255,243,190,0.8)'); for (let i = 1; i < 7; i++) { const [X, Y] = hip(0.02 + i * 0.05); ell(x, sd * X, Y - 12, 4, 7.5, '#F3B23A', 1.6, INK); ell(x, sd * X + sd * 3, Y - 19, 3.4, 3.4, '#F3B23A', 1.4, INK); } }
    if (o.ridge !== false) { rect(x, -R - 6, -h - 17, 2 * R + 12, 20, vg(x, -h - 17, -h + 3, [0, '#FFE28A'], [0.5, '#EDA42B'], [1, '#A6591B']), LWH, 4, INK); for (const sd of [-1, 1]) { x.save(); x.translate(sd * R, -h - 10); x.scale(sd, 1); x.beginPath(); x.moveTo(-16, 10); x.lineTo(-14, -20); x.quadraticCurveTo(-10, -44, 12, -46); x.quadraticCurveTo(0, -36, 6, -26); x.quadraticCurveTo(22, -24, 18, 10); x.closePath(); x.fillStyle = '#F6B93C'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); ell(x, 3, -12, 2.6, 2.6, INK); x.restore(); } }
    x.restore();
  }
  const NC = 10, CX = (i) => -480 + 960 * i / (NC - 1);
  const PCS = {
    body: (open) => piece(open ? 'bodyo' : 'body', (x) => { rect(x, -480, -150, 960, 150, open ? vg(x, -150, 0, [0, '#1c0f22'], [0.6, '#4a2028'], [1, '#7a3a2c']) : '#7a2022'); if (!open) for (let i = 0; i < NC - 1; i++) doors(x, CX(i) + 9, CX(i + 1) - 9, 0, -146); else { for (let i = 1; i < NC - 1; i++) rect(x, CX(i) - 6 + 14, -150, 12, 146, '#5a1c22'); glow(x, 0, -40, 330, '255,170,80', 0.5); }
      x.fillStyle = vg(x, -150, -96, [0, 'rgba(20,6,26,0.75)'], [1, 'rgba(20,6,26,0)']); x.fillRect(-480, -150, 960, 60); for (let i = 0; i < NC; i++) column(x, CX(i), 0, -150, 21); }),
    beam: () => piece('beam', (x) => { beamBand(x, 1004, -182, 32); }),
    brk: () => piece('brk', (x) => { brackets(x, 1030, -216, 34); }),
    roof1: () => piece('roof1', (x) => { roof(x, 625, 455, 96, -214, { ridge: false, up: 24 }); rect(x, -470, -320, 940, 14, '#E8A02C', 3, 3, INK); }),
    mid: () => piece('mid', (x) => { beamBand(x, 880, -342, 24); brackets(x, 910, -372, 30); rect(x, -52, -372, 104, 62, '#1F3F86', 4, 4, GOLD); x.fillStyle = GOLD_L; for (let i = 0; i < 3; i++) { ln(x, [[-30 + i * 30 - 8, -352], [-30 + i * 30 + 8, -352]], 3, GOLD_L); ln(x, [[-30 + i * 30, -361], [-30 + i * 30, -324]], 3, GOLD_L); ln(x, [[-30 + i * 30 - 8, -338], [-30 + i * 30 + 8, -330]], 3, GOLD_L); } }),
    roof2: () => piece('roof2', (x) => roof(x, 580, 330, 222, -370, { up: 36 })),
  };
  // o.sway(k) → [dx, rot] for k = 0 body, 1 beam, 2 brackets, 3 lower roof, 4 upper frame, 5 upper roof; o.mul/o.hz tint
  function hall(ctx, cx, yb, s, o = {}) {
    const names = ['body', 'beam', 'brk', 'roof1', 'mid', 'roof2'];
    ctx.save(); ctx.translate(cx, yb); ctx.scale(s, s);
    names.forEach((n, k) => {
      if (o.build !== undefined && o.build < k / 6) return;
      let c = PCS[n](o.open); if (o.tint) c = tint('t:' + o.tint + n + (o.open ? 'o' : ''), c, o.mul, o.hz, o.hzA);
      const [dx, sk] = o.sway ? o.sway(k) : [0, 0]; ctx.save();
      if (o.build !== undefined) { const u = clamp(o.build * 6 - k); ctx.translate(0, -(1 - back(u)) * 90); ctx.globalAlpha *= clamp(u * 4); }
      if (k === 0) ctx.transform(1, 0, -dx / 150, 1, 0, 0); else { ctx.translate(dx, -190); ctx.rotate(sk || 0); ctx.translate(0, 190); }
      ctx.drawImage(c, -HP.L, -HP.top, HP.w, HP.h); ctx.restore();
    });
    ctx.restore();
  }
  // three-tier marble terrace; y 0 = top of the terrace, same scale as the hall. tiers n
  function terraceSprite(n) { return sprite('terr' + n, 1960, 330, (x) => { x.translate(980, 60);
    for (let k = 0; k < n; k++) { const w = 1180 + k * 250, y = k * 66, h = 66; rect(x, -w / 2, y, w, h, vg(x, y, y + h, [0, '#FBF6EA'], [0.5, '#E3DACB'], [1, '#B9AEB4']), 3, 0, '#6a5a60');
      rect(x, -w / 2, y + 8, w, 5, 'rgba(110,90,110,0.35)'); for (let X = -w / 2 + 10; X < w / 2 - 20; X += 58) rect(x, X, y + 20, 48, 36, 'rgba(120,100,120,0.13)', 1.6, 3, 'rgba(110,90,100,0.45)');
      x.fillStyle = 'rgba(70,40,90,0.28)'; x.fillRect(-w / 2, y + h - 9, w, 9);
      // balustrade on this tier's edge
      const by = y; for (let X = -w / 2 + 8; X <= w / 2 - 8; X += 34) { if (Math.abs(X) < 92) continue; rect(x, X - 4, by - 32, 8, 34, hg(x, X - 4, X + 4, [0, '#fffaf0'], [1, '#c2b6b8']), 1.7, 2, '#75646a'); ell(x, X, by - 36, 5, 6, '#FFF9EC', 1.6, '#75646a'); if (Math.abs(X + 34) >= 92 && X + 34 <= w / 2 - 8) { rect(x, X + 5, by - 24, 24, 20, '#EDE4D6', 1.4, 2, '#8c7c80'); ell(x, X + 17, by - 14, 5, 5, 'rgba(120,100,120,0.35)'); } } }
    // central stairs with the carved ramp
    const Hh = n * 66; for (let i = 0; i < n * 8; i++) { const u = i / (n * 8), y = u * Hh, w = 88 + u * 34; rect(x, -w, y, 2 * w, Hh / (n * 8) + 1, i % 2 ? '#F2EADB' : '#CFC4C2'); } poly(x, [[-26, 0], [26, 0], [40, Hh], [-40, Hh]], vg(x, 0, Hh, [0, '#FFFBF0'], [1, '#CBBFC2']), 2.4, '#7a6a70'); for (let i = 0; i < n * 4; i++) { x.beginPath(); x.arc((i % 2 ? 9 : -9), 14 + i * Hh / (n * 4), 9, 0, 4.4); x.lineWidth = 2.6; x.strokeStyle = 'rgba(130,108,125,0.6)'; x.stroke(); } for (const sd of [-1, 1]) poly(x, [[sd * 88, -4], [sd * 100, -4], [sd * 134, Hh], [sd * 120, Hh]], '#FBF5E8', 2.4, '#75646a');
  }, 1.3); }
  function terrace(ctx, cx, y, s, n = 3, o = {}) { let c = terraceSprite(n); if (o.tint) c = tint('tt:' + o.tint + n, c, o.mul, o.hz, o.hzA); ctx.drawImage(c, cx - 980 * s, y - 60 * s, 1960 * s, 330 * s); return y + n * 66 * s; }
  // paving with perspective joints
  function paving(ctx, y, o = {}) { const { c0 = '#D9CBB4', c1 = '#8E7C78', vx = 540, line = 'rgba(80,55,70,0.32)', y1 = H + M } = o; ctx.fillStyle = vg(ctx, y, y1, [0, c0], [1, c1]); ctx.fillRect(-M, y, W + 2 * M, y1 - y); ctx.save(); ctx.beginPath(); ctx.rect(-M, y, W + 2 * M, y1 - y); ctx.clip(); ctx.strokeStyle = line; const hz = y - 60; for (let i = -26; i <= 26; i++) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx + i * 26, hz); ctx.lineTo(vx + i * 520, hz + 1300); ctx.stroke(); } for (let k = 1; k < 26; k++) { const yy = hz + 60 * Math.pow(1.17, k); if (yy > y1) break; if (yy < y) continue; ctx.lineWidth = 1 + k * 0.14; ctx.beginPath(); ctx.moveTo(-M, yy); ctx.lineTo(W + M, yy); ctx.stroke(); } for (let i = 0; i < 150; i++) { const c = Math.floor(hash(i, 71) * 40) - 20, k = 1 + Math.floor(hash(i, 72) * 22), ya = hz + 60 * Math.pow(1.17, k), yb = hz + 60 * Math.pow(1.17, k + 1), X = (j, yy) => vx + j * (26 + 494 * (yy - hz) / 1300); if (yb < y) continue; const yt = Math.max(ya, y); ctx.globalAlpha = 0.05 + 0.08 * hash(i, 73); poly(ctx, [[X(c, yt), yt], [X(c + 1, yt), yt], [X(c + 1, yb), yb], [X(c, yb), yb]], i % 3 ? '#4b2a48' : '#fff2d8'); } ctx.globalAlpha = 1; ctx.restore(); }

  const TUNICS = ['#4F6E9A', '#6B7F96', '#3F5B80', '#8C6B47', '#5E7088', '#7D6A55', '#46648C'];
  function worker(ctx, x, y, s, o = {}) {
    const t = o.t || 0, col = o.col || TUNICS[(o.i || 0) % TUNICS.length], pose = o.pose || 'stand';
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s, s);
    // perch: sitting ON a seat whose top is at y (origin); legs hang down its front to the ground o.drop (local units) below
    const perch = pose === 'perch', drop = o.drop || 110;
    if (!perch) shadow(ctx, 0, 4, 90, 0.22); else { shadow(ctx, 0, drop + 4, 70, 0.25); ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, 0, 6, 70, 12, '#2A1E30'); ctx.restore(); }
    const walk = o.step ? Math.sin(t * 2 * Math.PI * 1.5 + (o.i || 0)) : 0;
    const bob = o.step ? -Math.abs(walk) * 8 : 0;
    const sit = pose === 'sit' || pose === 'eat';
    // legs
    if (perch) { for (const sx of [-1, 1]) { const kx = sx * 58, ky = o.knee || 26; ln(ctx, [[sx * 14, -4], [kx, ky]], 16); ln(ctx, [[kx, ky], [sx * 40, drop - 12]], 11); ell(ctx, kx, ky, 15, 14, OL); ell(ctx, sx * 46, drop - 6, 22, 12, OL); } }
    else if (sit) { for (const sx of [-1, 1]) { ln(ctx, [[sx * 18, -110], [60 + sx * 10, -100], [70 + sx * 10, -10]], 11); ell(ctx, 86 + sx * 10, -6, 24, 11, OL); } }
    else for (const sx of [-1, 1]) {
      const sw = walk * sx * 34, lift = o.step ? Math.max(0, walk * sx) * 26 : 0;
      ln(ctx, [[sx * 18, -200 + bob], [sx * 22 + sw * 0.5 + 10, -100 - lift + bob], [sx * 26 + sw, -12 - lift]], 11); ell(ctx, sx * 26 + sw + 14, -8 - lift, 24, 11, OL);
    }
    ctx.translate(0, (perch ? 186 : sit ? 90 : 0) + bob);
    // hands per pose
    const ph = t * 2 * Math.PI * 0.9;
    let hl = [-70, -190], hr = [70, -190];
    if (o.step && pose === 'walk') { hl = [-60 - walk * 30, -200]; hr = [60 + walk * 30, -200]; }
    if (pose === 'carry') { hl = [-40, -352]; hr = [55, -352]; }
    if (pose === 'ram') { const q = ((((t - 2 / 3) / 1.1) % 1) + 1) % 1; const k = q < 0.6 ? 1 - (q / 0.6) * (q / 0.6) * (3 - 2 * q / 0.6) : q < 0.82 ? 0 : ((q - 0.82) / 0.18) ** 2; hl = [80, -400 + 110 * k]; hr = [80, -330 + 110 * k]; }
    if (pose === 'pass') { const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.6 + (o.i || 0) * 1.1); hl = [40 + 40 * k, -260 - 150 * k]; hr = [80 + 40 * k, -270 - 150 * k]; }
    if (pose === 'pour') { hl = [70, -330]; hr = [120, -380]; }
    if (pose === 'trowel') { hl = [-60, -190]; hr = [110 + 20 * Math.sin(t * 5), -260 + 30 * Math.cos(t * 5)]; }
    if (pose === 'eat') { const k = 0.5 + 0.5 * Math.sin(t * 2.4 + (o.i || 0)); hl = [50, -250]; hr = [30 + 10 * k, -280 - 90 * k]; }
    if (pose === 'paddle') { hl = [70, -260]; hr = [130, -300]; }
    if (pose === 'spear') { hl = [-70, -190]; hr = [70, -260]; }
    if (perch) { hl = [-56, (o.knee || 26) - 186 - 10]; hr = [56, (o.knee || 26) - 186 - 10]; } // hands resting on the knees
    if (o.point) hl = o.point; // left hand pointing at something (with pointHand: 'l')
    if (o.hands) { const hh = o.hands(t); hl = hh[0]; hr = hh[1]; }
    if (o.behind) o.behind(ctx, hl, hr);
    // body
    ctx.beginPath(); ctx.moveTo(-30, -344); ctx.quadraticCurveTo(-50, -342, -50, -318); ctx.quadraticCurveTo(-50, -250, -66, -176); ctx.quadraticCurveTo(0, -164, 66, -176);
    ctx.quadraticCurveTo(50, -250, 50, -318); ctx.quadraticCurveTo(50, -342, 30, -344); ctx.closePath(); ctx.fillStyle = globalThis.ST ? globalThis.ST.litGrad(ctx, -66, -344, 132, 180, col, { k1: 0.3, k2: 0.4 }) : col; ctx.fill();
    const tunic = (k) => { k.moveTo(-30, -344); k.quadraticCurveTo(-50, -342, -50, -318); k.quadraticCurveTo(-50, -250, -66, -176); k.quadraticCurveTo(0, -164, 66, -176); k.quadraticCurveTo(50, -250, 50, -318); k.quadraticCurveTo(50, -342, 30, -344); k.closePath(); };
    if (globalThis.ST) globalThis.ST.backLit(ctx, tunic, -344, -170, { a: 0.3, w: 5 });
    ctx.beginPath(); tunic(ctx); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.25; ln(ctx, [[-20, -200], [-26, -174]], 4); ln(ctx, [[22, -200], [28, -174]], 4); ctx.restore();
    ln(ctx, [[-54, -208], [54, -208]], 8, '#3A2A1E');
    for (const [hx, hy] of [hl, hr]) { const sx = hx < 0 ? -1 : 1; ln(ctx, [[sx * 40, -322], [(sx * 40 + hx) / 2 + sx * 12, (-322 + hy) / 2 + 8], [hx, hy]], 10); wHand2(ctx, hx, hy, Math.atan2(hy - (-322 + hy) / 2 - 8, hx - (sx * 40 + hx) / 2 - sx * 12), o.pointHand === (hx < 0 ? 'l' : 'r') ? 'point' : 'fist'); }
    // head (white, like Karim), shaded to the light; the face REACTS (o.face: neutral | smile | wow | laugh), o.nod: nodding 0..1, o.look: eyes x shift
    ln(ctx, [[0, -340], [0, -365]], 10);
    const nod = (o.nod || 0) * Math.max(0, Math.sin(t * 7)) * 9;
    ctx.save(); ctx.translate(0, nod);
    ell(ctx, 0, -410, 56, 56, '#F4F5F8', 0); if (globalThis.ST) globalThis.ST.headShade(ctx, 0, -410, 56); ell(ctx, 0, -410, 56, 56, null, 6);
    workerFace(ctx, o.face || 'neutral', o.look || 0, nod);
    if (o.cap !== false && globalThis.__CAP) globalThis.__CAP(ctx);
    ctx.restore();
    if (o.band) { ctx.save(); ctx.beginPath(); ctx.arc(0, -410, 59, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.moveTo(-70, -452); ctx.quadraticCurveTo(0, -430, 70, -452); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = o.band; ctx.stroke(); ctx.restore(); ell(ctx, 0, -410, 56, 56, null, 6); }
    if (o.hat === true) { poly(ctx, [[-92, -440], [0, -506], [92, -440]], o.hatCol || '#D9B76A', 5); }
    if (o.front) o.front(ctx, hl, hr);
    ctx.restore();
  }
  // simple worker hand: round palm, thumb, optional pointing finger along the arm direction (no black dots)
  function wHand2(ctx, x, y, ang, kind = 'fist') {
    const SK = '#F4F5F8', r = 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    for (const pass of [0, 1]) {
      ctx.fillStyle = pass ? SK : OL; ctx.strokeStyle = pass ? SK : OL; ctx.lineCap = 'round';
      if (kind === 'point') { ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(30, -5); ctx.lineWidth = pass ? 7 : 13; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(2, 0, r + (pass ? 0 : 3.5), r * 0.88 + (pass ? 0 : 3.5), 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-2, -9); ctx.lineTo(8, -14); ctx.lineWidth = pass ? 7 : 13; ctx.stroke();
    }
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#3B2D52'; ctx.beginPath(); ctx.ellipse(5, 4, r * 0.7, r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(40,30,50,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(13, 2); ctx.stroke();
    ctx.restore();
  }
  function workerFace(ctx, face, look = 0) {
    const ex = (sx) => sx * 19 + 8 + look * 6, ey = -414;
    if (face === 'laugh') { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ex(sx), ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); } }
    else { const big = face === 'wow'; for (const sx of [-1, 1]) { ell(ctx, ex(sx), ey, big ? 8 : 6.5, big ? 12 : 10, OL); ell(ctx, ex(sx) + 2.5, ey - 4, 2.2, 2.2, '#fff'); } }
    if (face === 'wow') for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ex(sx), ey - 10, 12, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
    const mx = 8 + look * 4, my = -384;
    if (face === 'smile') { ctx.beginPath(); ctx.moveTo(mx - 15, my - 4); ctx.quadraticCurveTo(mx, my + 10, mx + 15, my - 4); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (face === 'wow') { ell(ctx, mx, my, 7, 9.5, '#5A2A26', 4); }
    else if (face === 'laugh') { ctx.beginPath(); ctx.moveTo(mx - 17, my - 7); ctx.quadraticCurveTo(mx, my - 9, mx + 17, my - 7); ctx.quadraticCurveTo(mx + 12, my + 14, mx, my + 14); ctx.quadraticCurveTo(mx - 12, my + 14, mx - 17, my - 7); ctx.closePath(); ctx.fillStyle = '#5A2A26'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
    else ln(ctx, [[mx - 14, my - 2], [mx + 14, my - 2]], 4.5);
  }
  // RULE: anything held with two hands is drawn THROUGH both hand points (never guessed separately)
  function held(ctx, a, b, back, fwd, w, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const p0 = [a[0] - ux * back, a[1] - uy * back], p1 = [b[0] + ux * fwd, b[1] + uy * fwd];
    ln(ctx, [p0, p1], w, col); return p1;
  }
  // ---------- narrator, labels, titles ----------
  const VW = (globalThis.TIMING && globalThis.TIMING.words) || [];
  const mouthAt = (t) => { let lo = 0, hi = VW.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (VW[mid].b < t) lo = mid + 1; else hi = mid - 1; } const w = VW[lo]; if (!w || t < w.a || t > w.b) return 0; const len = w.b - w.a, n = Math.max(1, Math.round(len / 0.17)), u = (t - w.a) / len, env = Math.min(1, (t - w.a) / 0.04, (w.b - t) / 0.05); return env * (0.12 + 0.88 * Math.abs(Math.sin(Math.PI * n * u))) * (0.85 + 0.3 * hash(7, Math.floor(n * u), w.a * 100 | 0)); };
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: 0.4, out: 'china', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
  const hat = (o) => Object.assign({ hat: true }, o);
  function pill(ctx, text, x, y, t, t0, { size = 54, red = false, t1 = 1e9, rot = -0.03, gold = false } = {}) {
    const a = t - t0; if (a < 0 || t > t1) return; const k = (a < 0.13 ? lerp(1.55, 0.94, a / 0.13) : a < 0.26 ? lerp(0.94, 1, (a - 0.13) / 0.13) : 1), out = clamp((t1 - t) / 0.12);
    ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.globalAlpha = Math.min(1, a / 0.06) * out; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.95, h = size * 1.5;
    rect(ctx, -w / 2 + 5, -h / 2 + 10, w, h, 'rgba(20,8,24,0.38)', 0, 16); rect(ctx, -w / 2, -h / 2, w, h, red ? vg(ctx, -h / 2, h / 2, [0, '#D8452F'], [1, '#A82A24']) : gold ? vg(ctx, -h / 2, h / 2, [0, '#FFDF75'], [1, '#F0A92C']) : vg(ctx, -h / 2, h / 2, [0, '#FFF6DE'], [1, '#EBD7AC']), 5, 16); rect(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, null, 2.5, 10, red ? 'rgba(255,224,150,0.85)' : 'rgba(150,90,30,0.45)');
    ctx.fillStyle = red ? '#FFF3DC' : '#2a1518'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05); ctx.restore();
  }
  // big outlined number/word without a box
  function big(ctx, text, x, y, size, col = '#FFD23F', a = 1) { ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.globalAlpha = a; ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#14080f'; ctx.strokeText(text, x, y + size * 0.05); ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
  function title(ctx, t) { const a = clamp((S.endCard - t) / 0.3); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#120810'; ctx.strokeText(S.TITLE, 540, 176); ctx.fillStyle = '#fff'; ctx.fillText(S.TITLE, 540, 176); ctx.restore(); }
  function subs(ctx, t) {
    const c = S.subtitles.find((s) => t >= s.t && t < s.end); if (!c) return; const a = (t - c.t) * 1000, k = a < 70 ? lerp(0.82, 1.06, a / 70) : a < 140 ? lerp(1.06, 1, (a - 70) / 70) : 1;
    ctx.save(); ctx.translate(540, 1260); ctx.scale(k, k); let size = 92; ctx.font = `800 ${size}px Inter`; while (ctx.measureText(c.text).width > 960 && size > 56) { size -= 4; ctx.font = `800 ${size}px Inter`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(10,4,12,0.45)'; ctx.strokeText(c.text, 5, 9); ctx.strokeStyle = '#120810'; ctx.lineWidth = 20; ctx.strokeText(c.text, 0, 0); ctx.fillStyle = c.key ? '#FFD23F' : '#fff'; ctx.fillText(c.text, 0, 0); ctx.restore();
  }
  globalThis.L = { U, G, S, ST, clamp, lerp, ease, eio, eo, back, T01, W, H, M, OL, TAU, hash, ln, poly, ell, rect, shadow, vg, hg, glow, sprite, layer, tint, sky, bank, fog, rays, motes, snow, embers, birds, puff, flame, grade, cam, hall, terrace, paving, roof, column, brackets, beamBand, worker, wHand2, K, hat, pill, big, title, subs, INK, RED, RED_L, RED_D, TEAL, BLUE, GOLD, GOLD_L, GOLD_D };
})();
