  // =====================================================================================================
  // Ep 09 Notre-Dame: building parts (Stil v2). Limestone, Paris sky, facade, board, timber, gargoyle.
  // =====================================================================================================
  const T2 = globalThis.ST;
  const LS = '#E6DAC0', LM = '#D2C5A8', LD = '#A89E96', LINK = '#6B5F66';
  const WOOD1 = '#A67C4A', WOOD2 = '#7A5530', WOOD3 = '#5C3F22';
  const SEINE = '#6F95B0';
  const dayLight = (o = {}) => T2.setLight(Object.assign({ dir: [-0.62, -0.78], sun: [160, 260], back: false, warm: '#FFF1D2', cool: '#5E6A96', haze: '#E6EAF2', rim: '#FFF6DC' }, o));
  // shadow that fits the light: sun behind the scene -> long shadow to the viewer, otherwise a soft cast shadow to the right
  const dsh = (ctx, x, y, w, len, a = 0.35) => { if (T2.LIGHT && T2.LIGHT.back) T2.longShadow(ctx, x, y, w, len, a); else T2.cast(ctx, x - w * 0.45, y, w, len * 0.55, a); };
  const css = (hex, a) => T2.css(T2.rgbOf(hex), a);

  // ---- sky: Paris, soft and bauschig. mood: 'day' | 'dusk' | 'rain' | 'night'
  function pSky(ctx, t, c, mood = 'day') {
    const M = {
      day: [[0, '#7FA7D0'], [0.32, '#B3CBE2'], [0.58, '#EDE6D2'], [1, '#F8ECD4']],
      dusk: [[0, '#2E2748'], [0.28, '#7A3F58'], [0.5, '#D9733E'], [0.7, '#F4A85C'], [1, '#F9D595']],
      rain: [[0, '#6F7C8E'], [0.4, '#9AA6B4'], [0.75, '#C3C9CF'], [1, '#D8D8D2']],
      night: [[0, '#1E2142'], [0.4, '#3C4570'], [0.75, '#7C7A9C'], [1, '#C79A8C']],
    }[mood];
    ctx.fillStyle = T2.vGrad(ctx, 0, H, M); ctx.fillRect(0, 0, W, H);
    if (mood === 'day') { const g = ctx.createRadialGradient(160, 260, 20, 160, 260, 700); g.addColorStop(0, 'rgba(255,248,214,0.8)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const cl = { day: ['#FFFBF0', '#BFC7DA'], dusk: ['#FFD59A', '#8A4A66'], rain: ['#B9C1CB', '#7C8796'], night: ['#8A8DB8', '#3C406A'] }[mood];
    cam(ctx, c, () => {
      for (const [x, y, s, sd] of [[120, 360, 1.0, 3], [800, 270, 1.3, 8], [1000, 560, 0.7, 13], [460, 480, 0.6, 21], [-80, 640, 0.8, 5]]) T2.cloud(ctx, ((x + t * 7 * s + 300) % 1700) - 300, y, s, sd, { top: cl[0], bottom: cl[1] });
    }, 0.12);
  }
  // ---- the ground: soft wavy edge, hazy far, rich near; tufts and pebbles
  function pGround(ctx, y, { col0 = '#B5C27C', col1 = '#6E8446', seed = 5, x0 = -1200, x1 = 2400, depth = 480 } = {}) {
    const gt = (x) => y + (U.noise1(x * 0.006, seed) - 0.5) * 22;
    const gp = []; for (let x = x0; x <= x1; x += 40) gp.push([x, gt(x)]); gp.push([x1, y + 3000], [x0, y + 3000]);
    T2.smooth(ctx, gp); ctx.fillStyle = T2.vGrad(ctx, y - 20, y + depth, [[0, col0], [0.4, T2.mix ? col0 : col0], [1, col1]]); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 22; i++) { const px = x0 + U.hash(seed + 1, i) * (x1 - x0), py = y + 40 + U.hash(seed + 2, i) * depth, r = 30 + 70 * U.hash(seed + 3, i); ctx.globalAlpha = 0.16; ctx.fillStyle = i % 2 ? '#6C7A3E' : '#D8D49A'; T2.smooth(ctx, T2.wobble([[px - r, py], [px, py - r * 0.25], [px + r, py], [px, py + r * 0.25]], r * 0.2, i, r * 0.3)); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
    T2.smooth(ctx, gp.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink('#8C9858'));
    for (let r = 0; r < 6; r++) { const yy = y + 24 + r * 58 + r * r * 4; T2.grassBand(ctx, x0 + (r % 2) * 40, x1, () => yy + (U.noise1(r * 3.1 + seed, 5) - 0.5) * 24, 14 + r * 7, seed * 7 + r, '#7E9446', 0, 0.2 + r * 0.03); }
    for (let i = 0; i < 16; i++) T2.pebble(ctx, x0 + U.hash(seed + 4, i) * (x1 - x0), y + 40 + U.hash(seed + 5, i) * depth, 5 + 11 * U.hash(seed + 6, i), 900 + i);
  }
  // ---- Seine band
  function seine(ctx, y0, y1, t, { col = SEINE, glow = null } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, T2.hi(col, 0.3)], [1, T2.lo(col, 0.3)]]); ctx.fillRect(-1200, y0, 3600, y1 - y0);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = -200 + U.hash(11, i) * 1500 + Math.sin(t * 0.6 + i) * 14, y = y0 + 10 + U.hash(12, i) * (y1 - y0 - 20), w = 30 + U.hash(13, i) * 90; ctx.strokeStyle = glow || 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
    ctx.restore(); ln(ctx, [[-1200, y0], [2400, y0]], 5, T2.ink(col));
  }

  // ---- masonry
  const courses = (ctx, x, y, w, h, n, seed, a = 0.3) => { // horizontal joint lines + staggered verticals, drawn inside the current clip/path
    ctx.save(); ctx.strokeStyle = css('#6B5F66', a); ctx.lineWidth = 2.2; ctx.beginPath();
    const rh = h / n; for (let r = 0; r <= n; r++) { ctx.moveTo(x, y + r * rh); ctx.lineTo(x + w, y + r * rh); }
    for (let r = 0; r < n; r++) { let bx = x + ((r % 2) ? 0.5 : 0) * 46 + U.hash(seed, r) * 20; while (bx < x + w) { ctx.moveTo(bx, y + r * rh); ctx.lineTo(bx, y + (r + 1) * rh); bx += 36 + U.hash(seed + 1, Math.round(bx), r) * 40; } }
    ctx.stroke(); ctx.restore();
  };
  // a pointed (gothic) arch path: base centre x, base y, half-width a, height h
  function pointedPath(ctx, x, yb, a, h) {
    const sp = yb - h + a * 1.2; // spring line
    ctx.moveTo(x - a, yb); ctx.lineTo(x - a, sp); ctx.quadraticCurveTo(x - a, yb - h + a * 0.3, x, yb - h); ctx.quadraticCurveTo(x + a, yb - h + a * 0.3, x + a, sp); ctx.lineTo(x + a, yb); ctx.closePath();
  }
  function pointed(ctx, x, yb, a, h, fill, { lw = 4, ring = 0, ringCol = LM } = {}) {
    for (let i = ring; i >= 0; i--) { const k = i * 9; ctx.beginPath(); pointedPath(ctx, x, yb, a + k, h + k * 1.3); ctx.fillStyle = i ? (i % 2 ? ringCol : T2.hi(ringCol, 0.1)) : fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); }
  }
  const stage = (ctx, st, x0, x1, yb, H0, fn, scaf = true, t = 0) => { // draw fn clipped to the built height st (0..1); a timber scaffold marks the working edge
    if (st >= 1) { fn(); return; }
    const top = yb - H0 * st;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, yb - top + 40); ctx.clip(); fn(); ctx.restore();
    if (scaf && st > 0.02) {
      const w = x1 - x0;
      for (let i = 0; i <= 5; i++) { const x = x0 + 10 + (w - 20) * i / 5; ln(ctx, [[x, yb], [x, top - 40]], 8, WOOD2); }
      for (let yy = yb - 90; yy > top - 60; yy -= 130) { rect(ctx, x0 - 6, yy, w + 12, 12, WOOD1, 3.5); }
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.65; ln(ctx, [[x0 + 10 + (w - 20) * i / 5, yb], [x0 + 10 + (w - 20) * (i + 1) / 5, yb - 130]], 5, WOOD2); ctx.restore(); }
    }
  };

  // ---- the west facade. origin: bottom centre. s = scale, st = built fraction (0..1), glow = rose window glow
  function facade(ctx, cx, yb, s, { st = 1, glow = 0.35, scaf = true, t = 0, dark = 0 } = {}) {
    ctx.save(); ctx.translate(cx, yb); ctx.scale(s, s);
    const body = () => {
      // main mass: lit left side, shaded right side (sun comes from the left)
      dsh(ctx, 60, 6, 800, 420, 0.3);
      const block = (x0, x1, y0, y1, seed) => { ctx.beginPath(); ctx.rect(x0, y1, x1 - x0, y0 - y1); ctx.fillStyle = T2.litGrad(ctx, x0, y1, x1 - x0, y0 - y1, LS, { k1: 0.28, k2: 0.34 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, x0, y1, x1 - x0, y0 - y1, Math.max(4, Math.round((y0 - y1) / 38)), seed); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); };
      block(-380, 380, 0, -330, 3);               // lower zone with portals
      block(-380, -195, -330, -800, 4);           // left tower
      block(195, 380, -330, -800, 5);             // right tower
      block(-195, 195, -330, -640, 6);            // centre section (rose window)
      // buttress piers: vertical bands that divide the facade
      for (const px of [-195, 195]) { rect(ctx, px - 18, -800, 36, 800, css(LM, 0.55), 0); ln(ctx, [[px - 18, -800], [px - 18, 0]], 3, T2.ink(LINK)); ln(ctx, [[px + 18, -800], [px + 18, 0]], 3, T2.ink(LINK)); }
      for (const px of [-380, 380]) { rect(ctx, px - (px < 0 ? 0 : 30), -800, 30, 800, css(LM, 0.5), 0); }
      // portals: three pointed arches with stepped rings and dark door openings
      for (const [px, a, h, ring] of [[-285, 50, 190, 3], [0, 62, 240, 4], [285, 50, 190, 3]]) { pointed(ctx, px, 0, a, h, '#3B3040', { ring, ringCol: LM }); ln(ctx, [[px, 0], [px, -h + a * 1.2]], 4, '#241C2A'); rect(ctx, px - a - 14, -60, 6, 60, 0, 0); }
      // gallery of kings: a row of small niches
      rect(ctx, -380, -350, 760, 26, css(LM, 0.9), 4);
      for (let i = 0; i < 28; i++) { const nx = -366 + i * 27.2; ctx.beginPath(); pointedPath(ctx, nx + 10, -328, 9, 18); ctx.fillStyle = '#5A4C5C'; ctx.fill(); ell(ctx, nx + 10, -336, 4, 5, LS); }
      // tall paired windows in the towers (middle zone)
      for (const tx of [-287, 287]) for (const dx of [-26, 26]) pointed(ctx, tx + dx, -392, 17, 184, '#2C2535', { lw: 3.5, ring: 1 });
      // rose window: a wheel of spokes with warm glass, set in a square surround
      const RX = 0, RY = -486, RR = 98;
      rect(ctx, RX - 112, RY - 112, 224, 224, css(LM, 0.9), 4);
      ell(ctx, RX, RY, RR + 8, RR + 8, LD, 5);
      const gl = ctx.createRadialGradient(RX, RY, 6, RX, RY, RR); gl.addColorStop(0, '#FFD66E'); gl.addColorStop(0.5, '#D9524A'); gl.addColorStop(1, '#2F4C9C');
      ell(ctx, RX, RY, RR, RR, '#2D2A4A', 0); ctx.save(); ctx.globalAlpha = 0.55 + glow; ell(ctx, RX, RY, RR, RR, gl, 0); ctx.restore();
      ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = LS; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(RX + Math.cos(a) * 24, RY + Math.sin(a) * 24); ctx.lineTo(RX + Math.cos(a) * RR, RY + Math.sin(a) * RR); ctx.stroke(); ell(ctx, RX + Math.cos(a + 0.26) * 62, RY + Math.sin(a + 0.26) * 62, 15, 15, null, 0); ctx.beginPath(); ctx.arc(RX + Math.cos(a + 0.26) * 66, RY + Math.sin(a + 0.26) * 66, 17, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); ell(ctx, RX, RY, 24, 24, LS, 4); ell(ctx, RX, RY, RR, RR, null, 6);
      // slim arcade under the roof line of the centre, belfry openings in the towers
      rect(ctx, -195, -668, 390, 28, css(LM, 0.9), 4);
      for (let i = 0; i < 14; i++) { const ax = -186 + i * 27.6; ctx.beginPath(); pointedPath(ctx, ax + 8, -640, 8, 26); ctx.fillStyle = '#4B3F50'; ctx.fill(); }
      for (const tx of [-287, 287]) { for (const dx of [-30, 30]) { pointed(ctx, tx + dx, -610, 21, 170, '#2A2230', { lw: 3.5, ring: 1 }); for (let q = 0; q < 6; q++) ln(ctx, [[tx + dx - 18, -590 - q * 22], [tx + dx + 18, -580 - q * 22]], 3, '#5A4A5C'); } rect(ctx, tx - 98, -810, 196, 18, css(LM, 0.95), 4); for (let q = 0; q < 6; q++) rect(ctx, tx - 98 + q * 36, -832, 24, 24, LS, 3.5); }
      // soft ambient shade on the right half (sun is left)
      ctx.save(); const sg = ctx.createLinearGradient(-380, 0, 380, 0); sg.addColorStop(0, 'rgba(255,240,200,0.10)'); sg.addColorStop(0.55, 'rgba(0,0,0,0)'); sg.addColorStop(1, css('#5E6A96', 0.30)); ctx.fillStyle = sg; ctx.fillRect(-380, -830, 760, 830); ctx.restore();
      if (dark > 0) { ctx.save(); ctx.globalAlpha = dark; ctx.fillStyle = '#2A1E3A'; ctx.fillRect(-390, -840, 780, 850); ctx.restore(); }
    };
    stage(ctx, st, -400, 400, 0, 840, body, scaf, t);
    ctx.restore();
  }
  // a plain stone block (carried, hoisted, placed)
  const limeBlock = (ctx, x, y, w, h, seed = 1, o = {}) => T2.stone(ctx, x, y, w, h, Object.assign({ col: LM, seed, lw: 5, cracks: false }, o));

  // ---- the wooden board (a Holzbrett-Tafel): planks, frame, rope hangers. Only the board is visible, Karim is gone.
  function board(ctx, t) {
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#3C2A1C'], [1, '#2A1C12']]); ctx.fillRect(0, 0, W, H);
    // the board itself
    const X0 = 60, X1 = 1020, Y0 = 300, Y1 = 1470, n = 5, pw = (X1 - X0) / n;
    ctx.save(); ctx.globalAlpha = 0.45; rect(ctx, X0 + 14, Y0 + 20, X1 - X0, Y1 - Y0, '#000', 0, 18); ctx.restore();
    for (let i = 0; i < n; i++) {
      const x = X0 + i * pw, col = ['#A9804C', '#9C7442', '#B08652', '#966C3D', '#A67C48'][i];
      ctx.beginPath(); ctx.rect(x, Y0, pw + 1, Y1 - Y0); ctx.fillStyle = T2.litGrad(ctx, x, Y0, pw, Y1 - Y0, col, { k1: 0.1, k2: 0.18 }); ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(70,44,20,0.32)'; ctx.lineWidth = 2.5;
      for (let g = 0; g < 9; g++) { const gx = x + 14 + U.hash(i, g) * (pw - 28); ctx.beginPath(); ctx.moveTo(gx, Y0); for (let y = Y0; y <= Y1; y += 60) ctx.lineTo(gx + Math.sin(y * 0.01 + g + i) * 5, y); ctx.stroke(); }
      for (let k = 0; k < 2; k++) { const kx = x + 40 + U.hash(i, 40 + k) * (pw - 80), ky = Y0 + 80 + U.hash(i, 50 + k) * (Y1 - Y0 - 160); ell(ctx, kx, ky, 14, 20, '#6F4B27', 0); ell(ctx, kx, ky, 8, 12, null, 0); ctx.strokeStyle = 'rgba(50,30,12,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(kx, ky, 14, 20, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); ln(ctx, [[x, Y0], [x, Y1]], 4, '#4A3018');
    }
    rect(ctx, X0, Y0, X1 - X0, Y1 - Y0, 0, 9, 8);
    // cross battens + nails
    for (const by of [Y0 + 70, Y1 - 70]) { rect(ctx, X0 + 10, by - 24, X1 - X0 - 20, 48, '#7A5530', 5, 4); for (const nx of [X0 + 36, X1 - 36, (X0 + X1) / 2]) ell(ctx, nx, by, 7, 7, '#2A2A2E', 2); }
    // hanging ropes
    for (const hx of [200, 880]) { ln(ctx, [[hx, Y0 + 40], [hx, 60]], 14, OL); ln(ctx, [[hx, Y0 + 40], [hx, 60]], 8, '#C49A5C'); }
    ln(ctx, [[200, 60], [880, 60]], 14, OL); ln(ctx, [[200, 60], [880, 60]], 8, '#C49A5C');
  }
  // chalk strokes: draw a polyline up to progress p (0..1) with a slightly shaky white line
  function chalk(ctx, pts, p = 1, { w = 8, col = '#F6F0E0', seed = 1, dash = null } = {}) {
    if (p <= 0) return;
    let total = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    let need = total * Math.min(1, p); const out = [pts[0]];
    for (let i = 1; i < pts.length && need > 0; i++) { const d = seg[i - 1]; if (need >= d) { out.push(pts[i]); need -= d; } else { const u = need / d; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); need = 0; } }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
    for (const [wd, a, off] of [[w + 6, 0.18, 0], [w, 0.9, 1], [w * 0.4, 0.5, 2]]) { ctx.beginPath(); out.forEach((q, i) => { const jx = Math.sin(q[1] * 0.09 + seed * 3 + off) * 1.6, jy = Math.cos(q[0] * 0.08 + seed + off) * 1.6; if (i) ctx.lineTo(q[0] + jx, q[1] + jy); else ctx.moveTo(q[0] + jx, q[1] + jy); }); ctx.strokeStyle = css(col, a); ctx.lineWidth = wd; ctx.stroke(); }
    ctx.restore();
  }
  const chalkArc = (cx, cy, r, a0, a1, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  function chalkArrow(ctx, x0, y0, x1, y1, p, col = '#FF8A6E', w = 12) {
    if (p <= 0) return; const q = Math.min(1, p), ex = x0 + (x1 - x0) * q, ey = y0 + (y1 - y0) * q, a = Math.atan2(y1 - y0, x1 - x0);
    chalk(ctx, [[x0, y0], [ex, ey]], 1, { w, col, seed: x0 });
    if (q > 0.85) chalk(ctx, [[ex - Math.cos(a - 0.5) * 38, ey - Math.sin(a - 0.5) * 38], [ex, ey], [ex - Math.cos(a + 0.5) * 38, ey - Math.sin(a + 0.5) * 38]], 1, { w, col, seed: y0 });
  }

  // ---- timber: scaffold section, treadwheel, centering
  function post(ctx, x0, y0, x1, y1, w = 12, col = WOOD1) { ln(ctx, [[x0, y0], [x1, y1]], w + 5, OL); ln(ctx, [[x0, y0], [x1, y1]], w, col); ln(ctx, [[x0 - w * 0.2, y0], [x1 - w * 0.2, y1]], w * 0.25, T2.hi(col, 0.3)); }
  function plank(ctx, x, y, w, h = 14, col = WOOD1) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = T2.litGrad(ctx, x, y, w, h, col, { k1: 0.2, k2: 0.3 }); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
  function wallScaffold(ctx, x0, x1, yb, h) {
    const n = Math.max(2, Math.round((x1 - x0) / 130));
    for (let i = 0; i <= n; i++) post(ctx, x0 + (x1 - x0) * i / n, yb, x0 + (x1 - x0) * i / n, yb - h, 10, WOOD2);
    for (let y = yb - 150; y > yb - h; y -= 150) plank(ctx, x0 - 10, y, x1 - x0 + 20, 14, WOOD1);
    for (let i = 0; i < n; i++) { ctx.save(); ctx.globalAlpha = 0.7; post(ctx, x0 + (x1 - x0) * i / n, yb, x0 + (x1 - x0) * (i + 1) / n, yb - 150, 7, WOOD2); ctx.restore(); }
  }
  // treadwheel: a big drum of rungs. rot = rotation angle. Walkers are drawn by the caller between back() and front().
  const wheelBack = (ctx, x, y, r, rot) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = css('#2A1C12', 0.55); ctx.fill();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5; ln(ctx, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 12, WOOD3); }
    ell(ctx, x, y, 38, 38, WOOD2, 6); ell(ctx, x, y, 14, 14, '#2A2A2E', 3);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 34; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = WOOD2; ctx.stroke();
    for (let i = 0; i < 20; i++) { const a = rot + i * Math.PI / 10; ln(ctx, [[x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)], [x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)]], 22, WOOD1); }
  };
  const wheelFront = (ctx, x, y, r, rot) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 22; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = WOOD1; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 6, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = T2.hi(WOOD1, 0.4); ctx.stroke();
  };
  // gothic gargoyle: a horned stone creature leaning out of the wall (origin at the wall, facing +x). o.t0 = time the water starts
  function gargoyle(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s, s);
    const body = [[0, -60], [90, -70], [190, -64], [260, -30], [300, 14], [262, 36], [200, 20], [140, 34], [70, 52], [0, 64]];
    
    T2.roundPoly(ctx, body, 22, 11); ctx.fillStyle = T2.litGrad(ctx, 0, -70, 300, 130, '#CFC4AC', { k1: 0.3, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6, T2.ink(LINK));
    // wing stub, spine bumps, horns, ear
    ctx.beginPath(); ctx.moveTo(70, -60); ctx.quadraticCurveTo(110, -150, 190, -130); ctx.quadraticCurveTo(160, -100, 170, -66); ctx.closePath(); ctx.fillStyle = '#B9AE98'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(230, -40); ctx.lineTo(250, -104); ctx.lineTo(272, -34); ctx.closePath(); ctx.fillStyle = '#C0B59F'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(262, -26); ctx.lineTo(300, -86); ctx.lineTo(300, -20); ctx.closePath(); ctx.fillStyle = '#B9AE98'; ctx.fill(); ctx.stroke();
    // open mouth with dark throat, teeth, angry eye
    ctx.beginPath(); ctx.moveTo(270, 8); ctx.lineTo(332, 4); ctx.lineTo(318, 36); ctx.lineTo(268, 34); ctx.closePath(); ctx.fillStyle = '#2B2230'; ctx.fill(); ctx.stroke();
    for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(280 + q * 16, 6); ctx.lineTo(286 + q * 16, 20); ctx.lineTo(292 + q * 16, 5); ctx.fillStyle = '#F2EBDA'; ctx.fill(); }
    ell(ctx, 262, -16, 11, 9, '#F4EFE2', 3); ell(ctx, 265, -15, 4, 5, OL); ln(ctx, [[246, -34], [280, -24]], 6, OL);
    for (let q = 0; q < 6; q++) ln(ctx, [[40 + q * 30, -62 - (q % 2) * 6], [40 + q * 30, -58]], 1, OL);
    if (o.water) { // water runs out of the mouth in an arc (computed in the caller's space too)
      const a = o.water; if (a > 0) { for (let i = 0; i < 18; i++) { const u = i / 17 * Math.min(1, a); const px = 330 + u * 420, py = 34 + 1500 * 0.0 + (u * u) * 740; ctx.fillStyle = css('#BFE2F4', 0.9); ctx.beginPath(); ctx.arc(px, py, 11 - u * 4, 0, Math.PI * 2); ctx.fill(); } }
    }
    ctx.restore();
  }
  // oak tree mini icon for the "forest" stamp
  function oakIcon(ctx, x, y, s) { ln(ctx, [[x, y], [x, y - 30 * s]], 9 * s, '#6B4A2A'); for (const [dx, dy, r, c] of [[0, -50, 24, '#5E8A3C'], [-16, -38, 18, '#4F7A34'], [16, -38, 18, '#6E9A46'], [0, -64, 15, '#78A84E']]) ell(ctx, x + dx * s, y + dy * s, r * s, r * s, c, 2); }
  // gothic window with glowing stained glass (vertical lancet): x centre, yb base, a half width, h height
  function glassWindow(ctx, x, yb, a, h, glow, seed) {
    pointed(ctx, x, yb, a + 6, h + 8, '#2A2230', { lw: 4 });
    ctx.save(); ctx.beginPath(); pointedPath(ctx, x, yb, a, h); ctx.clip();
    const cols = ['#C8372D', '#2F5FB0', '#E2A23C', '#3E8A5A', '#7A3F9A'];
    const n = Math.max(3, Math.round(h / 52));
    for (let r = 0; r < n; r++) for (const dx of [-1, 1]) { ctx.globalAlpha = 0.45 + 0.55 * glow; ctx.fillStyle = cols[(Math.floor(U.hash(seed, r, dx) * 5)) % 5]; ctx.fillRect(x + (dx < 0 ? -a : 0), yb - h + r * (h / n), a, h / n + 1); }
    ctx.globalAlpha = 1; ctx.strokeStyle = '#2A2230'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, yb - h); ctx.lineTo(x, yb); for (let r = 1; r < n; r++) { ctx.moveTo(x - a, yb - h + r * (h / n)); ctx.lineTo(x + a, yb - h + r * (h / n)); } ctx.stroke();
    ctx.restore();
  }
