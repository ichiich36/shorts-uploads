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
  function paving(ctx, y, o = {}) { const { c0 = '#D9CBB4', c1 = '#8E7C78', vx = 540, line = 'rgba(80,55,70,0.32)', y1 = H + M } = o; ctx.fillStyle = vg(ctx, y, y1, [0, c0], [1, c1]); ctx.fillRect(-M, y, W + 2 * M, y1 - y); ctx.save(); ctx.beginPath(); ctx.rect(-M, y, W + 2 * M, y1 - y); ctx.clip(); ctx.strokeStyle = line; const hz = y - 60; for (let i = -26; i <= 26; i++) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx + i * 26, hz); ctx.lineTo(vx + i * 520, hz + 1300); ctx.stroke(); } for (let k = 1; k < 26; k++) { const yy = hz + 60 * Math.pow(1.17, k); if (yy > y1) break; if (yy < y) continue; ctx.lineWidth = 1 + k * 0.14; ctx.beginPath(); ctx.moveTo(-M, yy); ctx.lineTo(W + M, yy); ctx.stroke(); } for (let i = 0; i < 150; i++) { const c = Math.floor(hash(i, 71) * 40) - 20, k = 1 + Math.floor(hash(i, 72) * 22), ya = hz + 60 * Math.pow(1.17, k), yb = hz + 60 * Math.pow(1.17, k + 1), X = (j, yy) => vx + j * (26 + 494 * (yy - hz) / 1300); if (yb < y) continue; const yt = Math.max(ya, y); ctx.globalAlpha = 0.05 + 0.08 * hash(i, 73); poly(ctx, [[X(c, yt), yt], [X(c + 1, yt), yt], [X(c + 1, yb), yb], [X(c, yb), yb]], i % 3 ? '#4b2a48' : '#fff2d8'); } ctx.globalAlpha = 1; ctx.restore(); if (o.wear !== false) wearFloor(ctx, y, vx, o); }

  // ---------- v2: material textures (tileable, painted once, laid over with soft-light) ----------
  const texTile = (kind) => sprite('tex:' + kind, 512, 512, (x) => {
    const N = 512, id = x.createImageData(N, N), sx = kind === 'wood' ? 0.12 : 1, sy = kind === 'wood' ? 2.2 : 1; const seed = { stone: 3, dirt: 11, snow: 19, wood: 27, water: 35 }[kind] || 1;
    const lat = {}; const v = (o, i, j, p) => { const k = o * 1e6 + (((i % p) + p) % p) * 1000 + (((j % p) + p) % p); return lat[k] ?? (lat[k] = hash(seed, o, ((i % p) + p) % p, ((j % p) + p) % p)); };
    const noise = (px, py, o, p) => { const a = px / N * p, b = py / N * p, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g); return lerp(lerp(v(o, i, j, p), v(o, i + 1, j, p), u), lerp(v(o, i, j + 1, p), v(o, i + 1, j + 1, p), u), w); };
    let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let n = 0;
      if (kind === 'wood') { n = 0.55 * noise(i, j, 1, 64 * 1) * 0 + 0.6 * v(2, 0, Math.floor(j / 3), 1024) + 0.4 * noise(i, j, 3, 8) - 0.5 + 0.25 * Math.sin((j + 26 * noise(i, j, 4, 4)) * 0.35); }
      else if (kind === 'snow') n = 0.6 * noise(i, j, 1, 5) + 0.3 * noise(i, j, 2, 14) + 0.1 * rnd() - 0.5;
      else n = 0.38 * noise(i, j, 1, 5) + 0.27 * noise(i, j, 2, 13) + 0.2 * noise(i, j, 3, 40) + 0.3 * (rnd() - 0.5) + 0.15 * noise(i, j, 4, 110) - 0.5;
      const c = 128 + n * (kind === 'snow' ? 190 : 230), q = (j * N + i) * 4; id.data[q] = c + 5; id.data[q + 1] = c; id.data[q + 2] = c - 6; id.data[q + 3] = 255; }
    x.putImageData(id, 0, 0);
    if (kind === 'stone' || kind === 'dirt') for (let i = 0; i < 260; i++) { const r = 0.8 + 2.2 * rnd(), X = 6 + rnd() * 500, Y = 6 + rnd() * 500; ell(x, X, Y, r, r * 0.8, rnd() < 0.55 ? 'rgba(40,30,40,0.6)' : 'rgba(255,250,235,0.65)'); }
  });
  // flat surface
  function tex(ctx, kind, x, y, w, h, a = 0.5, sc = 1, mode = 'soft-light') { const p = ctx.createPattern(texTile(kind), 'repeat'); ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = mode; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = p; ctx.fillRect(0, 0, w / sc, h / sc); ctx.restore(); }
  // ground running away from the viewer: the grain gets coarser towards the camera
  function texFloor(ctx, kind, y0, y1 = H + M, a = 0.6) { const n = 6; for (let i = 0; i < n; i++) { const u0 = (i / n) ** 1.6, u1 = ((i + 1) / n) ** 1.6, a0 = lerp(y0, y1, u0), a1 = lerp(y0, y1, u1), k = 0.35 + 1.0 * i / n; const p = ctx.createPattern(texTile(kind), 'repeat'); ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'soft-light'; ctx.beginPath(); ctx.rect(-M, a0, W + 2 * M, a1 - a0 + 1); ctx.clip(); ctx.translate(-M + i * 37, a0); ctx.scale(k * 1.5, k * 0.6); ctx.fillStyle = p; ctx.fillRect(-100, 0, 6000, (a1 - a0) / (k * 0.6) + 4); ctx.restore(); } }
  function crack(x, X, Y, L, seed, col = 'rgba(52,28,48,0.6)', sq = 0.5) { let a = hash(seed, 1) * TAU; const P = [[X, Y]]; for (let i = 0; i < 7; i++) { a += (hash(seed, i, 2) - 0.5) * 1.5; X += Math.cos(a) * L / 7; Y += Math.sin(a) * L / 7 * sq; P.push([X, Y]); } ln(x, P.map((p) => [p[0] + 1.5, p[1] + 2]), 2, 'rgba(255,248,226,0.4)'); ln(x, P, 3, col); ln(x, [P[3], [P[3][0] + L * 0.16, P[3][1] + L * 0.1 * sq]], 2, col); }
  // old paving stones: bevels, chips, cracks, moss and dust on top of the grid
  function wearFloor(x, y, vx, o = {}) {
    const hz = y - 60, XX = (j, yy) => vx + j * (26 + 494 * (yy - hz) / 1300); texFloor(x, 'stone', y, H + M, o.a ?? 0.7);
    x.save(); x.beginPath(); x.rect(-M, y, W + 2 * M, H); x.clip();
    for (let k = 1; k < 24; k++) { const yy = hz + 60 * 1.17 ** k, y2 = hz + 60 * 1.17 ** (k + 1); if (yy < y || yy > H + M) continue; const lw = 0.8 + k * 0.16; x.globalAlpha = 0.5; ln(x, [[-M, yy + lw + 1], [W + M, yy + lw + 1]], lw, 'rgba(255,246,220,0.6)'); for (let j = -14; j <= 14; j++) { const X0 = XX(j, yy), X1 = XX(j, y2); if (X0 < -M - 60 || X0 > W + M + 60) continue; ln(x, [[X0 + lw + 1, yy], [X1 + lw + 1, y2]], lw * 0.8, 'rgba(255,246,220,0.45)'); if (hash(k, j, 5) < 0.12 && k > 7) { x.globalAlpha = 0.75; crack(x, X0 + 30, yy + (y2 - yy) * 0.3, 1.5 * (y2 - yy), k * 31 + j); x.globalAlpha = 0.5; } if (hash(k, j, 6) < 0.14) { const s = (y2 - yy) * 0.13; poly(x, [[X0, yy], [X0 + s * 2.4, yy], [X0 + s * 0.8, yy + s]], 'rgba(60,34,56,0.5)'); } if (o.moss !== false && hash(k, j, 7) < 0.2) for (let q = 0; q < 6; q++) ell(x, X0 + (hash(q, k, j) - 0.3) * (y2 - yy), yy + (hash(q, j, k) - 0.4) * (y2 - yy) * 0.12, 2 + k * 0.35 * hash(q, 3), 1.5 + k * 0.16, q % 2 ? '#6f8f45' : '#98ad58'); } }
    x.restore();
  }
  // ---------- v2: things that make a place ----------
  function ding(ctx, x, y, s, t) { // bronze incense burner with smoke
    const c = sprite('ding', 360, 330, (k) => { k.translate(180, 300); shadow(k, 10, 4, 150, 0.4); const br = (a, b) => hg(k, a, b, [0, '#8fae86'], [0.25, '#c9a55a'], [0.55, '#7d5a30'], [1, '#33241f']); for (const X of [-84, 74]) { k.beginPath(); k.moveTo(X - 14, -110); k.quadraticCurveTo(X - 26, -50, X - 10, 0); k.lineTo(X + 24, 0); k.quadraticCurveTo(X + 12, -50, X + 30, -110); k.closePath(); k.fillStyle = br(X - 26, X + 30); k.fill(); k.lineWidth = 5; k.strokeStyle = OL; k.stroke(); } k.beginPath(); k.moveTo(-120, -196); k.bezierCurveTo(-138, -100, -90, -76, 0, -74); k.bezierCurveTo(90, -76, 138, -100, 120, -196); k.closePath(); k.fillStyle = br(-125, 125); k.fill(); k.save(); k.clip(); tex(k, 'stone', -140, -200, 280, 140, 0.8, 0.6); for (let i = -3; i <= 3; i++) { ell(k, i * 34, -138, 12, 14, null, 4, 'rgba(40,22,20,0.7)'); ell(k, i * 34, -138, 5, 6, '#e6c678'); } ln(k, [[-130, -168], [130, -168]], 5, 'rgba(40,22,20,0.7)'); ln(k, [[-120, -108], [120, -108]], 5, 'rgba(40,22,20,0.7)'); k.restore(); k.lineWidth = 6; k.strokeStyle = OL; k.stroke(); for (const X of [-104, 104]) { k.beginPath(); k.arc(X, -214, 26, Math.PI, 0); k.lineWidth = 20; k.strokeStyle = OL; k.stroke(); k.lineWidth = 10; k.strokeStyle = '#b48d49'; k.stroke(); } rect(k, -136, -208, 272, 20, hg(k, -136, 136, [0, '#e8d08a'], [1, '#6d4c2a']), 5, 8); ell(k, 0, -206, 116, 10, '#3a2320', 4); });
    for (let i = 0; i < 9; i++) { const u = ((t * 0.22 + i / 9) % 1), X = x + (26 * Math.sin(t * 0.9 + i * 1.3 + u * 5) * u + 60 * u) * s, r = (16 + 74 * u) * s; const g = ctx.createRadialGradient(X, y - (210 + 330 * u) * s, 0, X, y - (210 + 330 * u) * s, r); g.addColorStop(0, `rgba(246,236,226,${0.34 * (1 - u) * Math.min(1, u * 6)})`); g.addColorStop(1, 'rgba(246,236,226,0)'); ctx.fillStyle = g; ctx.fillRect(X - r, y - (210 + 330 * u) * s - r, 2 * r, 2 * r); }
    ctx.drawImage(c, x - 180 * s, y - 300 * s, 360 * s, 330 * s); for (let i = -2; i <= 2; i++) { ln(ctx, [[x + i * 22 * s, y - 206 * s], [x + i * 26 * s, y - (250 + 10 * (i % 2)) * s]], 5 * s, '#8a3a2a'); glow(ctx, x + i * 26 * s, y - (252 + 10 * (i % 2)) * s, 22 * s, '255,130,50', 0.7 + 0.3 * Math.sin(t * 7 + i)); }
  }
  function banner(ctx, x, y, s, t, col = '#c8352c', k = 0, hh = 640) { // silk banner on a pole, the cloth runs in waves
    shadow(ctx, x, y + 2, 50 * s, 0.35); ln(ctx, [[x, y], [x, y - hh * s]], 20 * s); ln(ctx, [[x, y], [x, y - hh * s]], 11 * s, '#a8683a'); ell(ctx, x, y - hh * s, 13 * s, 16 * s, GOLD, 4 * s); const n = 16, L = 250 * s, top = y - (hh - 26) * s, h = 170 * s, w = (u) => [x + u * L, top + 18 * s * u + 24 * s * u * Math.sin(t * 4.4 + k - u * 5.5)]; ctx.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = w(i / n); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } for (let i = n; i >= 0; i--) { const [a, b] = w(i / n); ctx.lineTo(a - 10 * s * Math.sin(i / n * 3), b + h * (1 - 0.35 * i / n)); } ctx.closePath(); ctx.save(); ctx.fillStyle = col; ctx.fill(); ctx.clip(); for (let i = 0; i < n; i++) { const u = i / n, [a, b] = w(u), sl = Math.cos(t * 4.4 + k - u * 5.5); ctx.fillStyle = sl > 0 ? `rgba(255,232,180,${0.32 * sl})` : `rgba(50,6,30,${-0.4 * sl})`; ctx.fillRect(a, b - 8, L / n + 1.5, h + 30); } ctx.restore(); ctx.lineWidth = 5 * s; ctx.strokeStyle = OL; ctx.stroke(); const [ma, mb] = w(0.45); ell(ctx, ma, mb + h * 0.42, 34 * s, 36 * s, null, 9 * s, GOLD); }
  function brazier(ctx, x, y, s, t, k = 1) { shadow(ctx, x, y, 80 * s, 0.4); for (const d of [-1, 0, 1]) ln(ctx, [[x + d * 46 * s, y], [x + d * 14 * s, y - 110 * s]], 14 * s); glow(ctx, x, y - 150 * s, 420 * s, '255,140,50', 0.5 * k * (0.9 + 0.1 * Math.sin(t * 13))); flame(ctx, x, y - 130 * s, 120 * s, 190 * s * k, t, 5); ctx.beginPath(); ctx.moveTo(x - 74 * s, y - 146 * s); ctx.quadraticCurveTo(x, y - 60 * s, x + 74 * s, y - 146 * s); ctx.closePath(); ctx.fillStyle = hg(ctx, x - 74 * s, x + 74 * s, [0, '#8a6a58'], [1, '#2c1c24']); ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = OL; ctx.stroke(); }
  function crate(x, X, Y, w, h, seed = 1, col = ['#c98f56', '#7a4c30']) { shadow(x, X + w / 2 + 12, Y + 2, w * 0.66, 0.35); rect(x, X, Y - h, w, h, hg(x, X, X + w, [0, col[0]], [1, col[1]]), 5, 4); tex(x, 'wood', X + 3, Y - h + 3, w - 6, h - 6, 0.9, 0.7); for (let i = 1; i < 4; i++) ln(x, [[X + 4, Y - h * i / 4], [X + w - 4, Y - h * i / 4]], 3, 'rgba(50,24,20,0.6)'); ln(x, [[X + 8, Y - 6], [X + w - 8, Y - h + 6]], 13, OL); ln(x, [[X + 8, Y - 6], [X + w - 8, Y - h + 6]], 7, col[0]); for (const a of [10, w - 10]) for (const b of [10, h - 10]) ell(x, X + a, Y - b, 3.5, 3.5, '#3a2a2e'); }
  function barrel(x, X, Y, w, h) { shadow(x, X + 10, Y, w * 0.7, 0.35); const P = () => { x.beginPath(); x.moveTo(X - w * 0.4, Y - h); x.quadraticCurveTo(X - w * 0.62, Y - h / 2, X - w * 0.4, Y); x.lineTo(X + w * 0.4, Y); x.quadraticCurveTo(X + w * 0.62, Y - h / 2, X + w * 0.4, Y - h); x.closePath(); }; P(); x.fillStyle = hg(x, X - w / 2, X + w / 2, [0, '#d79a5c'], [0.4, '#a86a3c'], [1, '#573324']); x.fill(); x.save(); x.clip(); for (let i = -2; i <= 2; i++) ln(x, [[X + i * w * 0.18, Y - h], [X + i * w * 0.22, Y - h / 2], [X + i * w * 0.18, Y]], 3, 'rgba(50,24,20,0.55)'); for (const u of [0.2, 0.8]) rect(x, X - w, Y - h * u - 7, 2 * w, 13, '#4d4656', 3); x.restore(); P(); x.lineWidth = 5; x.strokeStyle = OL; x.stroke(); ell(x, X, Y - h, w * 0.4, w * 0.1, '#8a5836', 4); }
  function logPile(x, X, Y, r, seed = 1) { shadow(x, X + r * 2, Y, r * 4.4, 0.35); for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]]) { const cx = X + i * r * 2, cy = Y - r - j * r * 1.74; ell(x, cx, cy, r, r, '#e2b377', 5); for (const q of [0.72, 0.46, 0.2]) ell(x, cx + 1, cy, r * q, r * q, null, 2.5, 'rgba(120,70,40,0.7)'); ln(x, [[cx, cy], [cx + r * 0.8, cy - r * 0.3]], 2.5, 'rgba(90,50,30,0.6)'); x.beginPath(); x.arc(cx, cy, r - 3, 0.3, 2.2); x.lineWidth = 6; x.strokeStyle = 'rgba(70,34,40,0.35)'; x.stroke(); } }
  // blossom branch hanging into the frame, out of focus-near
  function blossom(ctx, t, x, y, s, flip = 1, seed = 1) { const sway = 0.03 * Math.sin(t * 1.1 + seed); ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(flip * s, s); const c = sprite('blos' + seed, 620, 420, (k) => { const B = [[600, 20], [470, 90], [330, 120], [190, 200], [60, 230]]; for (let i = 0; i < 4; i++) { ln(k, [B[i], B[i + 1]], 26 - i * 5); } for (let i = 0; i < 4; i++) ln(k, [B[i], B[i + 1]], 16 - i * 4, '#6b4038'); const tw = [[[470, 90], [400, 210]], [[330, 120], [250, 60]], [[190, 200], [170, 310]], [[400, 210], [330, 280]]]; for (const p of tw) { ln(k, p, 12); ln(k, p, 5, '#6b4038'); } for (let i = 0; i < 46; i++) { const sg = [...B.slice(0, -1).map((b, j) => [b, B[j + 1]]), ...tw][i % 8], u = hash(i, seed), X = lerp(sg[0][0], sg[1][0], u) + 34 * (hash(i, 2) - 0.5), Y = lerp(sg[0][1], sg[1][1], u) + 40 * (hash(i, 3) - 0.5), r = 11 + 7 * hash(i, 4); for (let q = 0; q < 5; q++) { const a = q / 5 * TAU + i; ell(k, X + Math.cos(a) * r * 0.75, Y + Math.sin(a) * r * 0.75, r * 0.62, r * 0.62, i % 3 ? '#ffc4d4' : '#ff9ebb', 2, 'rgba(150,50,90,0.7)'); } ell(k, X, Y, r * 0.3, r * 0.3, '#ffe07a'); } }, 1.2); ctx.drawImage(c, -600, -20, 620, 420); ctx.restore(); }
  // light from the scene itself: warm wash from the source, cool falloff in the far corner
  function wash(ctx, sx, sy, warm, cool, a = 0.5, b = 0.5) { ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); let g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 1500); g.addColorStop(0, `rgba(${warm},${a})`); g.addColorStop(0.6, `rgba(${warm},${a * 0.25})`); g.addColorStop(1, `rgba(${warm},0)`); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const ox = W - sx, oy = H + 60; g = ctx.createRadialGradient(ox, oy, 100, ox, oy, 1250); g.addColorStop(0, `rgba(${cool},${b})`); g.addColorStop(1, `rgba(${cool},0)`); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const ENV = { cast: 0.24, dir: 1 };
  function cast(ctx, len, w) { if (!ENV.cast) return; ctx.save(); ctx.transform(1, 0.2, ENV.dir * 1, 0.34, 0, 2); const g = ctx.createLinearGradient(0, 0, ENV.dir * len, 0); g.addColorStop(0, `rgba(30,14,46,${ENV.cast * 1.25})`); g.addColorStop(1, 'rgba(30,14,46,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ENV.dir * len * 0.5, 0, len * 0.5, w, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // ---------- v3: finishing pass and moving cuts ----------
  const tmp = {}; const canv = (k, w, h) => { let c = tmp[k]; if (!c || c.width !== w || c.height !== h) { c = tmp[k] = document.createElement('canvas'); c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; return [c, x]; };
  // relief light: every edge catches light from the upper left and drops shade to the lower right; then lamps, fire and sun bleed into the air
  function finish(ctx, { relief = 0.55, bloom = 0.42, lx = 1, ly = 1 } = {}) {
    const src = ctx.canvas, w = src.width, h = src.height, W2 = w >> 1, H2 = h >> 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    let bc = null; if (bloom > 0) { const bw = Math.round(w / 8), bh = Math.round(h / 8); const [a, ax] = canv('ba', bw, bh); ax.imageSmoothingQuality = 'medium'; ax.drawImage(src, 0, 0, bw, bh); const [b, bx] = canv('bb', bw, bh); bx.clearRect(0, 0, bw, bh); bx.filter = 'contrast(2.6) brightness(0.5) saturate(1.35) blur(5px)'; bx.drawImage(a, 0, 0); bx.filter = 'none'; bc = b; }
    if (relief > 0) { const [c, x] = canv('em', W2, H2); x.drawImage(src, 0, 0, W2, H2); const [i, ix] = canv('em2', W2, H2); ix.filter = 'invert(1)'; ix.drawImage(c, 0, 0); ix.filter = 'none'; x.globalAlpha = 0.5; x.drawImage(i, 1.6 * lx, 1.6 * ly); x.globalAlpha = 1; const [g, gx] = canv('em3', W2, H2); gx.filter = 'grayscale(1) contrast(1.7)'; gx.drawImage(c, 0, 0); gx.filter = 'none'; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = relief; ctx.drawImage(g, 0, 0, w, h); }
    if (bc) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = bloom; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bc, 0, 0, w, h); }
    ctx.restore();
  }
  // cut that travels: the old picture slides out while the new one slides in (kind: left | right | up | down | zoom), 0.3 s, with motion blur
  function moveCut(ctx, u, kind, drawOld, drawNew) {
    const w = ctx.canvas.width, h = ctx.canvas.height, sc = G.scale; const [A, ax] = canv('cutA', w, h), [B, bx] = canv('cutB', w, h); for (const x of [ax, bx]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(sc, 0, 0, sc, 0, 0); x.imageSmoothingQuality = 'high'; }
    ax.save(); drawOld(ax); ax.restore(); bx.save(); drawNew(bx); bx.restore(); const e = 1 - (1 - u) ** 3, sp = 3 * (1 - u) ** 2; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (kind === 'zoom') { const z = 1 + 0.9 * e; ctx.drawImage(B, 0, 0); ctx.globalAlpha = clamp(1 - e * 1.25); ctx.translate(w / 2, h * 0.42); ctx.scale(z, z); ctx.drawImage(A, -w / 2, -h * 0.42); }
    else { const dx = kind === 'left' ? -1 : kind === 'right' ? 1 : 0, dy = kind === 'up' ? -1 : kind === 'down' ? 1 : 0; const n = 14; for (let i = 0; i < n; i++) { const q = e - (i / n) * 0.055 * sp; ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(A, dx * q * w, dy * q * h); ctx.drawImage(B, dx * (q - 1) * w, dy * (q - 1) * h); } }
    ctx.restore();
  }
  const TUNICS = ['#4F6E9A', '#6B7F96', '#3F5B80', '#8C6B47', '#5E7088', '#7D6A55', '#46648C'];
  function worker(ctx, x, y, s, o = {}) {
    const t = o.t || 0, col = o.col || TUNICS[(o.i || 0) % TUNICS.length], pose = o.pose || 'stand';
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s, s); const ii = o.i || 0;
    if ((pose === 'stand' || pose === 'walk') && !o.noCast) { ctx.save(); if (o.flip) ctx.scale(-1, 1); cast(ctx, 420, 40); ctx.restore(); }
    // perch: sitting ON a seat whose top is at y (origin); legs hang down its front to the ground o.drop (local units) below
    const perch = pose === 'perch', drop = o.drop || 110;
    if (!perch) shadow(ctx, 0, 4, 90, 0.22); else { shadow(ctx, 0, drop + 4, 70, 0.25); ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, 0, 6, 70, 12, '#2A1E30'); ctx.restore(); }
    const walk = o.step ? Math.sin(t * 2 * Math.PI * 1.5 + (o.i || 0)) : 0;
    const bob = o.step ? -Math.abs(walk) * 12 : 2.5 * Math.sin(t * 2.3 + ii * 1.9);
    const sit = pose === 'sit' || pose === 'eat';
    // legs
    if (perch) { for (const sx of [-1, 1]) { const kx = sx * 58, ky = o.knee || 26; ln(ctx, [[sx * 14, -4], [kx, ky]], 16); ln(ctx, [[kx, ky], [sx * 40, drop - 12]], 11); ell(ctx, kx, ky, 15, 14, OL); ell(ctx, sx * 46, drop - 6, 22, 12, OL); } }
    else if (sit) { for (const sx of [-1, 1]) { ln(ctx, [[sx * 18, -110], [60 + sx * 10, -100], [70 + sx * 10, -10]], 11); ell(ctx, 86 + sx * 10, -6, 24, 11, OL); } }
    else for (const sx of [-1, 1]) {
      const sw = walk * sx * 34, lift = o.step ? Math.max(0, walk * sx) * 26 : 0;
      ln(ctx, [[sx * 18, -200 + bob], [sx * 22 + sw * 0.5 + 10, -100 - lift + bob], [sx * 26 + sw, -12 - lift]], 11); ell(ctx, sx * 26 + sw + 14, -8 - lift, 24, 11, OL);
    }
    ctx.translate(0, (perch ? 186 : sit ? 90 : 0) + bob); if (!perch && !sit) { ctx.translate(0, -180); ctx.rotate(o.step ? 0.05 + 0.03 * walk : 0.022 * Math.sin(t * 1.3 + ii * 2.1)); ctx.translate(0, 180); }
    // hands per pose
    const ph = t * 2 * Math.PI * 0.9;
    const idl = Math.sin(t * 1.7 + ii); let hl = o.step ? [-58 - walk * 34, -206 - 20 * Math.max(0, walk)] : [-70, -190 + 5 * idl], hr = o.step ? [58 - walk * 34, -206 - 20 * Math.max(0, -walk)] : ii % 2 ? [62, -214 + 4 * idl] : [70, -190 - 5 * idl];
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
    ctx.save(); ctx.beginPath(); tunic(ctx); ctx.clip(); tex(ctx, 'dirt', -70, -346, 140, 184, 0.55, 0.5); ln(ctx, [[-70, -182], [0, -172], [70, -182]], 9, 'rgba(255,236,190,0.35)'); for (const fx of [-34, -12, 14, 36]) ln(ctx, [[fx * 0.8, -204], [fx * 1.15, -168]], 3.5, 'rgba(20,8,30,0.35)'); ln(ctx, [[-22, -346], [6, -300], [2, -214]], 11, '#efe2c6'); ln(ctx, [[-22, -346], [6, -300], [2, -214]], 3, 'rgba(60,30,30,0.5)'); ln(ctx, [[24, -346], [4, -304]], 9, '#efe2c6'); if (ii % 3 === 0) { rect(ctx, 18, -262, 24, 24, 'rgba(255,232,190,0.28)', 2.5, 3, 'rgba(30,14,30,0.55)'); } ctx.restore();
    ln(ctx, [[-54, -210], [54, -210]], 17, OL); ln(ctx, [[-54, -210], [54, -210]], 9, ['#c8402e', '#d9a23a', '#efe2c6'][ii % 3]); { const q = 5 * Math.sin(t * 3 + ii) + walk * 12; for (const d of [0, 10]) { ln(ctx, [[-26, -208], [-30 + d + q * 0.5, -184], [-32 + d + q, -160]], 10, OL); ln(ctx, [[-26, -208], [-30 + d + q * 0.5, -184], [-32 + d + q, -160]], 5, ['#c8402e', '#d9a23a', '#efe2c6'][ii % 3]); } }
    for (const [hx, hy] of [hl, hr]) { const sx = hx < 0 ? -1 : 1; ln(ctx, [[sx * 40, -322], [(sx * 40 + hx) / 2 + sx * 12, (-322 + hy) / 2 + 8], [hx, hy]], 10); { const ex = (sx * 40 + hx) / 2 + sx * 12, ey = (-322 + hy) / 2 + 8, S0 = [sx * 38, -320], S1 = [lerp(S0[0], ex, 0.95), lerp(S0[1], ey, 0.95)]; ln(ctx, [S0, S1], 33, OL); ln(ctx, [S0, S1], 22, col); ln(ctx, [[S0[0] - 5, S0[1]], [S1[0] - 5, S1[1]]], 6, 'rgba(255,240,205,0.3)'); } wHand2(ctx, hx, hy, Math.atan2(hy - (-322 + hy) / 2 - 8, hx - (sx * 40 + hx) / 2 - sx * 12), o.pointHand === (hx < 0 ? 'l' : 'r') ? 'point' : 'fist'); }
    // head (white, like Karim), shaded to the light; the face REACTS (o.face: neutral | smile | wow | laugh), o.nod: nodding 0..1, o.look: eyes x shift
    ln(ctx, [[0, -340], [0, -365]], 10);
    const nod = (o.nod || 0) * Math.max(0, Math.sin(t * 7)) * 9;
    const bl = !o.face || o.face === 'neutral' || o.face === 'smile' ? ((t + ii * 0.83) % (2.9 + (ii % 3) * 0.6)) < 0.13 : false; ctx.save(); ctx.translate(0, nod); ctx.translate(0, -352); ctx.rotate(0.05 * Math.sin(t * 1.15 + ii * 2.7)); ctx.translate(0, 352);
    ell(ctx, 0, -410, 56, 56, '#F4F5F8', 0); if (globalThis.ST) globalThis.ST.headShade(ctx, 0, -410, 56); ell(ctx, 0, -410, 56, 56, null, 6);
    workerFace(ctx, o.face || 'neutral', o.look ?? 0.5 * Math.sin(t * 0.7 + ii * 1.6), nod, bl); if (o.hat === true) { ctx.save(); ctx.beginPath(); ctx.arc(0, -410, 53, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(48,26,66,0.3)'; ctx.beginPath(); ctx.ellipse(4, -446, 78, 22, 0, 0, TAU); ctx.fill(); ctx.restore(); workerHat(ctx, o.hatCol || '#D9B76A'); }
    if (o.cap !== false && globalThis.__CAP) globalThis.__CAP(ctx);
    ctx.restore();
    if (o.band) { ctx.save(); ctx.beginPath(); ctx.arc(0, -410, 59, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.moveTo(-70, -452); ctx.quadraticCurveTo(0, -430, 70, -452); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = o.band; ctx.stroke(); ctx.restore(); ell(ctx, 0, -410, 56, 56, null, 6); }
    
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
  function workerHat(ctx, c) { ln(ctx, [[-50, -434], [-30, -370], [0, -354], [30, -370], [50, -434]], 3, 'rgba(60,30,24,0.55)'); const P = (k) => { k.beginPath(); k.moveTo(-96, -438); k.quadraticCurveTo(-34, -486, 0, -512); k.quadraticCurveTo(34, -486, 96, -438); k.quadraticCurveTo(0, -420, -96, -438); k.closePath(); }; P(ctx); ctx.fillStyle = hg(ctx, -92, 92, [0, '#f7e3a4'], [0.35, c], [1, '#8a6334']); ctx.fill(); ctx.save(); ctx.clip(); for (let i = -6; i <= 6; i++) ln(ctx, [[0, -512], [i * 17, -424]], 2, 'rgba(90,54,24,0.45)'); for (const q of [0.35, 0.6, 0.84]) { ctx.beginPath(); ctx.ellipse(0, -512 + 74 * q, 96 * q, 13 * q, 0, 0, Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(90,54,24,0.4)'; ctx.stroke(); } ctx.restore(); P(ctx); ctx.lineWidth = 5.5; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke(); }
  function workerFace(ctx, face, look = 0, nd = 0, blink = false) {
    const ex = (sx) => sx * 19 + 8 + look * 6, ey = -414;
    if (face === 'laugh') { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ex(sx), ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); } }
    else if (blink) { for (const sx of [-1, 1]) ln(ctx, [[ex(sx) - 7, ey + 2], [ex(sx) + 7, ey + 2]], 4.5); }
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
  // Karim talks with his hands: a new gesture on a spoken word every ~1.4 s, eased with a small overshoot, plus head tilt and weight shift
  const GEST = { point: [[-168, -400, -22, 'fist'], [250, -930, -20, 'point']], show: [[-168, -400, -22, 'fist'], [300, -650, -44, 'open']], both: [[-262, -640, 48, 'open'], [262, -640, -48, 'open']], hip: [[-196, -500, 62, 'fist'], [282, -800, -34, 'point']], up: [[-196, -500, 62, 'fist'], [240, -900, -30, 'open']] };
  const SEQ = ['point', 'show', 'hip', 'both', 'up'];
  const CUES = S.shots.map((sh, n) => { const L = [[sh.t0 - 9, SEQ[0]]]; let last = sh.t0 - 0.2, i = n % 2; for (const w of VW) if (w.a > last + 1.35 && w.a < sh.t1 - 0.5) { i++; L.push([w.a - 0.08, SEQ[1 + (i % 4)]]); last = w.a; } return L; });
  const shotAt = (t) => { for (let i = S.shots.length - 1; i > 0; i--) if (t >= S.shots[i].t0) return i; return 0; };
  const gest = (n) => (side, tt) => { const Q = CUES[n]; let i = Q.length - 1; while (i > 0 && tt < Q[i][0]) i--; const j = side < 0 ? 0 : 1, B = GEST[Q[i][1]][j], A = i ? GEST[Q[i - 1][1]][j] : B, u = clamp((tt - Q[i][0]) / 0.36), k = back(u), m = 14 * mouthAt(tt) + 6 * Math.sin(tt * 2.6 + side); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - m, lerp(A[2], B[2], clamp(k)), u > 0.4 ? B[3] : A[3]]; };
  function K(ctx, o) {
    const t = o.t || 0, n = shotAt(t), d = t - S.shots[n].t0, p = Object.assign({ s: 0.4, out: 'china', blink: ((t + 0.6 * Math.sin(Math.floor(t / 3.1))) % 3.1) < 0.12 && t > 0.3, mouth: mouthAt(t), tilt: 0.045 * Math.sin(t * 1.25) + 0.03 * Math.sin(t * 2.9), look: 0.5 + 0.5 * Math.sin(t * 0.9) }, o);
    if (p.pose === 'point' && !p.arms) p.arms = gest(n);
    if (o.enter && d < 0.55) { const u = eo(d / 0.55); p.x -= (1 - u) * 330; if (u < 0.97) p.step = 1; p.rot = (p.rot || 0) + 0.07 * (1 - u); }
    else if (!o.step) p.rot = (p.rot || 0) + 0.012 * Math.sin(t * 1.25 + 0.5);
    if (!o.noCast) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s); cast(ctx, 900, 100); ctx.restore(); }
    Karim.draw(ctx, p);
  }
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
  globalThis.L = { finish, moveCut, tex, texFloor, texTile, crack, wearFloor, ding, banner, brazier, crate, barrel, logPile, blossom, wash, ENV, cast, mouthAt, U, G, S, ST, clamp, lerp, ease, eio, eo, back, T01, W, H, M, OL, TAU, hash, ln, poly, ell, rect, shadow, vg, hg, glow, sprite, layer, tint, sky, bank, fog, rays, motes, snow, embers, birds, puff, flame, grade, cam, hall, terrace, paving, roof, column, brackets, beamBand, worker, wHand2, K, hat, pill, big, title, subs, INK, RED, RED_L, RED_D, TEAL, BLUE, GOLD, GOLD_L, GOLD_D };
})();
