
  // ---------- dougong: the bracket set in isometric view ----------
  // iso: x to the lower right, y to the lower left, z up. Faces seen: top, +x (right), +y (left)
  const ISO = (x, y, z) => [(x - y) * 0.866, (x + y) * 0.5 - z];
  const WOOD = ['#ffd28a', '#d9935a', '#9c5c3c'], mixc = ST.mix || ((a, b, k) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = f(a), B = f(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); });
  const PAINT = { b: ['#7fb0f0', '#2f63b8', '#1b3a7e'], g: ['#7fdcb4', '#1f8f78', '#12594f'] };
  const face3 = (ctx, pts, col, lw = 4) => poly(ctx, pts.map((p) => ISO(...p)), col, lw, '#2a1420');
  const cols = (p, k) => WOOD.map((c, i) => k > 0 ? mixc(c, PAINT[p][i], k) : c);
  // block "dou": square cap that narrows below; (x,y) centre, z bottom
  function dou(ctx, x, y, z, a, h, p, k) { const [T, L_, R] = cols(p, k), s = a / 2, q = s * 0.72, zm = z + h * 0.42, zt = z + h; face3(ctx, [[x - q, y + q, z], [x + q, y + q, z], [x + s, y + s, zm], [x - s, y + s, zm]], L_); face3(ctx, [[x + q, y - q, z], [x + q, y + q, z], [x + s, y + s, zm], [x + s, y - s, zm]], R); face3(ctx, [[x - s, y + s, zm], [x + s, y + s, zm], [x + s, y + s, zt], [x - s, y + s, zt]], L_); face3(ctx, [[x + s, y - s, zm], [x + s, y + s, zm], [x + s, y + s, zt], [x + s, y - s, zt]], R); face3(ctx, [[x - s, y - s, zt], [x + s, y - s, zt], [x + s, y + s, zt], [x - s, y + s, zt]], T); if (k > 0.5) { const e = s * 0.86; ctx.globalAlpha *= (k - 0.5) * 2; poly(ctx, [[x - e, y + s, zm + h * 0.1], [x + e, y + s, zm + h * 0.1], [x + e, y + s, zt - h * 0.1], [x - e, y + s, zt - h * 0.1]].map((p3) => ISO(...p3)), null, 3, GOLD); ctx.globalAlpha = 1; } }
  // bow arm "gong" along axis ax, length len, with the curved underside
  function gong(ctx, x, y, z, len, b, h, ax, p, k) {
    const [T, L_, R] = cols(p, k), l = len / 2, w = b / 2, P3 = (u, v, zz) => ax === 'x' ? [x + u, y + v, zz] : [x + v, y + u, zz];
    const prof = [[-l, z + h], [l, z + h], [l, z + h * 0.52]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; prof.push([l - len * 0.14 * (1 - Math.cos(a)) - 0, z + h * 0.52 * (1 - Math.sin(a))]); } for (let i = 6; i >= 0; i--) { const a = i / 6 * Math.PI / 2; prof.push([-l + len * 0.14 * (1 - Math.cos(a)), z + h * 0.52 * (1 - Math.sin(a))]); } prof.push([-l, z + h * 0.52]);
    const side = ax === 'x' ? L_ : R, end = ax === 'x' ? R : L_;
    face3(ctx, [P3(l, -w, z + h * 0.52), P3(l, w, z + h * 0.52), P3(l, w, z + h), P3(l, -w, z + h)], end); face3(ctx, prof.map(([u, zz]) => P3(u, w, zz)), side); face3(ctx, [P3(-l, -w, z + h), P3(l, -w, z + h), P3(l, w, z + h), P3(-l, w, z + h)], T);
    ctx.save(); ctx.globalAlpha *= 0.4 * (1 - k); for (let i = 0; i < 4; i++) { const zz = z + h * (0.62 + 0.09 * i); ln(ctx, [ISO(...P3(-l * 0.9, w, zz)), ISO(...P3(l * (0.2 + 0.6 * hash(i, len)), w, zz))], 2.5, '#5a2a1e'); } ctx.restore();
    if (k > 0.5) { ctx.save(); ctx.globalAlpha *= (k - 0.5) * 2; ln(ctx, [ISO(...P3(-l * 0.93, w, z + h * 0.88)), ISO(...P3(l * 0.93, w, z + h * 0.88))], 4, GOLD); ln(ctx, [ISO(...P3(-l * 0.74, w, z + h * 0.14)), ISO(...P3(l * 0.74, w, z + h * 0.14))], 4, GOLD); ctx.restore(); }
  }
  // order: list of [step, draw(k)]; the slide offset lets every layer shift in the quake
  function bracketSet(ctx, step, paint, off = () => [0, 0]) { // step(i) 0..1 = piece i has landed
    const put = (i, fn) => { const u = step(i); if (u <= 0) return; const [ox, oy] = off(i); ctx.save(); ctx.globalAlpha = clamp(u * 5); ctx.translate(ox, oy - (1 - (u < 1 ? u * u : 1)) * 420); fn(); ctx.restore(); ctx.globalAlpha = 1; };
    const A = 62, h1 = 58;
    put(0, () => dou(ctx, 0, 0, 0, 170, 92, 'b', paint));
    put(1, () => gong(ctx, 0, 0, 78, 400, A, h1, 'y', 'g', paint)); put(2, () => gong(ctx, 0, 0, 78, 400, A, h1, 'x', 'b', paint));
    put(3, () => { for (const [x, y] of [[0, -165], [-165, 0], [0, 0], [165, 0], [0, 165]]) dou(ctx, x, y, 136, 84, 44, 'g', paint); });
    put(4, () => gong(ctx, 0, 0, 176, 620, A, h1, 'y', 'b', paint)); put(5, () => gong(ctx, 0, 0, 176, 620, A, h1, 'x', 'g', paint));
    put(6, () => { for (const [x, y] of [[0, -270], [-270, 0], [0, 0], [270, 0], [0, 270]]) dou(ctx, x, y, 234, 84, 44, 'b', paint); });
    put(7, () => gong(ctx, 0, 0, 274, 820, 70, 64, 'y', 'g', paint)); put(8, () => gong(ctx, 0, 0, 274, 820, 70, 64, 'x', 'b', paint));
  }
  function isoColumn(ctx, r = 78, len = 900) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r, len); ctx.lineTo(r, len); ctx.lineTo(r, 0); ctx.closePath(); ctx.fillStyle = hg(ctx, -r, r, [0, '#e06a48'], [0.35, '#bd382c'], [1, '#5e141e']); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2a1420'; ctx.stroke(); ell(ctx, 0, 0, r, r * 0.56, '#d2553e', 5, '#2a1420'); }
  function workshopBg(ctx, t) { layer(ctx, 'wsBg', (x) => { x.fillStyle = vg(x, -M, H, [0, '#1c1440'], [0.45, '#4b2a5c'], [0.75, '#a3503f'], [1, '#3a1830']); x.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(x, 540, 860, 820, '255,178,90', 0.6, 'screen'); for (let i = 0; i < 7; i++) { const X = -60 + i * 200; rect(x, X, 200, 60, 1500, 'rgba(40,14,44,0.35)'); } for (let i = 0; i < 3; i++) rect(x, -M, 250 + i * 34, W + 2 * M, 16, 'rgba(40,14,44,0.4)'); }); rays(ctx, 80, -60, 2100, '255,214,150', 0.3, t, 7, 0.5, 1.6); }
  SH.dougong = (ctx, t, dt) => {
    const cut = S.dougongT - 0.22;
    if (t < cut) { // "up here": the camera climbs a pillar to the eaves
      light(); const u = eio(T01(t, S.upT - 0.55, S.upT + 0.35)); layer(ctx, 'dgSky', (x) => { sky(x, [[0, '#2f6fc8'], [0.5, '#8cc4ee'], [1, '#e8f2ea']]); for (let i = 0; i < 4; i++) bank(x, [160, 900, 500, 1000][i], [300, 260, 560, 800][i], [420, 460, 380, 400][i], [80, 70, 50, 50][i], 60 + i, '#ffffff', '#b8d0ee', 0.95); });
      cam(ctx, { x: 540, y: 960 - 300 * u, z: 1 + 0.12 * u }, () => { const c = sprite('dgHall', 2400, 1700, (x) => { x.translate(1200, 1450); hall(x, 0, 0, 3.0, {}); }, 0.9);
        ctx.drawImage(c, 540 + 160 - 1200, 1180 - 1450, 2400, 1700); layer(ctx, 'dgFloor', (x) => { rect(x, -M, 1176, W + 2 * M, 60, vg(x, 1176, 1236, [0, '#fffaf0'], [1, '#c9bdb8']), 5, 0, '#6a5a60'); paving(x, 1236, { c0: '#E6D3B4', c1: '#7c5c6a' }); });
        const g = T01(t, S.upT - 0.1, S.upT + 0.2); if (g > 0) glow(ctx, 640, 1180 - 600, 420, '255,226,120', 0.35 * g * (0.8 + 0.2 * Math.sin(t * 10)));
        K(ctx, { x: 235, y: 1500, t, s: 0.4, pose: 'point' }); });
      if (t > S.upT - 0.05) { const b = 14 * Math.sin(t * 12); ctx.save(); ctx.translate(540, 1050 + b); poly(ctx, [[-60, 60], [0, -20], [60, 60], [26, 60], [26, 130], [-26, 130], [-26, 60]], '#FFD23F', 13, '#14080f'); poly(ctx, [[-60, 60], [0, -20], [60, 60], [26, 60], [26, 130], [-26, 130], [-26, 60]], '#FFD23F'); ctx.restore(); }
      return; }
    light({ warm: '#FFD79A', cool: '#2a1450', haze: '#a3607a' }); workshopBg(ctx, t); const hits = S.lockHits, paint = eio(T01(t, S.lockT + 0.25, S.lockT + 0.95)), d = t - cut;
    const last = hits.filter((h) => t >= h).pop(), sq = last !== undefined ? Math.exp(-(t - last) * 14) : 0;
    cam(ctx, { x: 540, y: 960, z: 1.0 + 0.03 * d }, () => { ctx.save(); ctx.translate(540, 1010 + 7 * sq); ctx.scale(1.14, 1.14 * (1 - 0.012 * sq)); ell(ctx, 0, 330, 0, 0); isoColumn(ctx); ctx.translate(0, 20); bracketSet(ctx, (i) => i < 9 ? clamp((t - (hits[i] - 0.17)) / 0.17) : 0, paint); ctx.restore(); });
    for (const [i, h] of hits.entries()) puff(ctx, 540, 960 - i * 34, t, h, 0.9 + i * 0.1, '255,222,160', i + 2, 0.5);
    if (paint > 0) glow(ctx, 540, 760, 640, '255,226,130', 0.28 * Math.sin(Math.PI * Math.min(1, paint)) + 0.06); motes(ctx, t, 60, '255,214,130', 0.8, 31);
    pill(ctx, 'DOUGONG', 540, 330, t, S.dougongT, { size: 88, gold: true });
    const nT = S.nailT - 0.55; if (t > nT) { const k = back(T01(t, nT, nT + 0.2)); ctx.save(); ctx.translate(880, 1480); ctx.scale(k, k); ell(ctx, 0, 0, 130, 130, vg(ctx, -130, 130, [0, '#fff6de'], [1, '#ebd7ac']), 9); ctx.rotate(0.5); poly(ctx, [[-13, -62], [13, -62], [9, 60], [0, 92], [-9, 60]], hg(ctx, -13, 13, [0, '#dfe6ee'], [1, '#6d7686']), 6); rect(ctx, -36, -82, 72, 22, '#aeb7c4', 6, 6); ctx.restore(); const x = T01(t, S.nailT, S.nailT + 0.1); if (x > 0) { ctx.save(); ctx.translate(880, 1480); ctx.scale(1.5 - 0.5 * x, 1.5 - 0.5 * x); for (const [w, c] of [[44, OL], [28, '#d8382c']]) { ln(ctx, [[-88, -88], [88, 88]], w, c); ln(ctx, [[88, -88], [-88, 88]], w, c); } ctx.restore(); } big(ctx, '0 NAILS', 560, 1480, 100 * (t > S.nailT ? 1 : 0.001), '#fff'); }
  };
  // ---------- the quake ----------
  SH.quake = (ctx, t, dt) => {
    light({ warm: '#FFDDB0', cool: '#2a1450', haze: '#d08a8a' }); const a = clamp((t - S.shakesT + 0.1) / 0.2) * (t > S.swaysT + 1.2 ? 0.75 : 1), RY = 1090;
    ctx.save(); ctx.translate(a * 7 * jit(t, 1, 39), a * 5 * jit(t, 2, 35));
    layer(ctx, 'qkSky', (x) => { sky(x, [[0, '#33206a'], [0.3, '#a34c7a'], [0.5, '#ff9a68'], [0.58, '#ffcf8c'], [1, '#ffcf8c']], [540, 860, 70, '255,190,110', '#fff1cc']); for (let i = 0; i < 5; i++) bank(x, [120, 880, 520, 1040, 240][i], [380, 330, 520, 620, 700][i], [480, 520, 380, 420, 360][i], [80, 80, 50, 50, 40][i], 160 + i, '#ffb68e', '#7a3f7c', 0.9); for (let i = 0; i < 9; i++) sprHalls(x, -80 + i * 155, 1090, 0.13, '#c0587a', 0.75, 'qkf'); });
    // slow heavy sway, each layer late
    const w = 5.6, sw = (k) => [a * 34 * Math.sin(t * w - k * 0.5) * (0.12 + 0.19 * k), a * 0.02 * Math.sin(t * w - k * 0.6)];
    hall(ctx, 540, RY, 0.84, { sway: sw, open: true });
    // ground in section with the waves running through it
    const gx = (X, y) => a * 13 * Math.sin(X * 0.012 - t * 13 + y * 0.004); ctx.beginPath(); ctx.moveTo(-M, H + M); for (let X = -M; X <= W + M; X += 16) ctx.lineTo(X, RY + 2 + (Math.abs(X - 540) < 470 ? 0.25 : 1) * gx(X, 0)); ctx.lineTo(W + M, H + M); ctx.closePath(); ctx.fillStyle = vg(ctx, RY, 1920, [0, '#c98a5c'], [0.08, '#94573f'], [0.5, '#5a3044'], [1, '#2a1636']); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#3a1828'; ctx.stroke();
    for (let r = 0; r < 6; r++) { ctx.beginPath(); for (let X = -M; X <= W + M; X += 20) ctx.lineTo(X, RY + 250 + r * 96 + gx(X, r * 160) * 1.6); ctx.lineWidth = 12; ctx.strokeStyle = r % 2 ? 'rgba(255,190,130,0.2)' : 'rgba(30,8,36,0.35)'; ctx.stroke(); }
    if (a > 0) for (let k = 0; k < 6; k++) { const r = ((t * 520 + k * 210) % 1260); ctx.save(); ctx.globalAlpha = 0.6 * a * (1 - r / 1260); ctx.beginPath(); ctx.arc(540, 1960, r, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 13; ctx.strokeStyle = '#FFD23F'; ctx.save(); ctx.beginPath(); ctx.rect(-M, RY + 24, W + 2 * M, H); ctx.clip(); ctx.beginPath(); ctx.arc(540, 1960, r, Math.PI, TAU); ctx.stroke(); ctx.restore(); ctx.restore(); }
    for (let i = 0; i < 7; i++) puff(ctx, 110 + i * 145, RY - 4, (t + i * 0.31) % 1.2, 0, 0.8 * a, '236,196,150', i + 3);
    ctx.restore();
    // magnifier: the bracket layers slide against each other
    const m = back(T01(t, S.slidesT - 0.55, S.slidesT - 0.25)) * (1 - eio(T01(t, S.swaysT + 0.25, S.swaysT + 0.5))); if (m > 0.01) { ln(ctx, [[540, 850], [540, 760]], 16, OL); ln(ctx, [[540, 850], [540, 760]], 8, '#FFD23F'); ctx.save(); ctx.translate(540, 600); ctx.scale(m, m); ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.save(); ctx.clip(); ctx.fillStyle = vg(ctx, -300, 300, [0, '#3a2468'], [1, '#c4684c']); ctx.fillRect(-300, -300, 600, 600); glow(ctx, 0, 0, 330, '255,200,120', 0.45, 'screen'); ctx.translate(0, 155); ctx.scale(0.62, 0.62); isoColumn(ctx, 78, 400); ctx.translate(0, 20); bracketSet(ctx, () => 1, 1, (i) => { const L_ = [0, 1, 1, 2, 3, 3, 4, 5, 5][i], q = 26 * Math.sin(t * 7 - L_ * 0.7) * (0.25 + L_ * 0.24); return [q, 0]; }); ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.lineWidth = 24; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#FFD23F'; ctx.stroke(); for (const sd of [-1, 1]) { const X = sd * (200 + 12 * Math.sin(t * 7)); poly(ctx, [[X, -196], [X + sd * 52, -160], [X, -124]], '#FFD23F', 9, OL); } ctx.restore(); }
    K(ctx, { x: 170 + a * 14 * Math.sin(t * 8), y: 1106 + 450, t, s: 0.36, rot: a * 0.1 * Math.sin(t * 5.6), arms: (sd, tt) => [sd * (262 + 10 * Math.sin(tt * 9)), -520 - 50 * sd * Math.sin(tt * 5.6), sd * -30, 'open'] });
    if (m < 0.05 && t < S.slidesT) pill(ctx, 'EARTHQUAKE!', 540, 360, t, S.shakesT, { size: 80, red: true }); pill(ctx, 'SWAYS, DOESN’T BREAK', 540, 360, t, S.swaysT + 0.35, { size: 62, gold: true });
  };
  // ---------- the test: a scale model on a shake table ----------
  SH.lab = (ctx, t, dt) => {
    light({ warm: '#FFFFFF', cool: '#1c2c58', haze: '#b8cce6' }); const a = clamp((t - S.testedT) / 0.4) * lerp(0.35, 1, T01(t, S.testedT, S.tenT)) * (1 - eio(T01(t, S.stayedT - 0.45, S.stayedT + 0.1))), RY = 1010, dx = a * 40 * Math.sin(t * 21), dy = a * 12 * Math.sin(t * 27);
    layer(ctx, 'lab', (x) => { x.fillStyle = vg(x, -M, 1160, [0, '#23406e'], [0.6, '#6d9ac4'], [1, '#c5dcea']); x.fillRect(-M, -M, W + 2 * M, 1500); for (let i = 0; i < 7; i++) { rect(x, -100 + i * 190, -M, 26, 1400, 'rgba(20,44,84,0.35)'); } for (let k = 0; k < 3; k++) rect(x, -M, 250 + k * 270, W + 2 * M, 18, 'rgba(20,44,84,0.3)'); for (const X of [230, 850]) { poly(x, [[X - 90, 226], [X + 90, 226], [X + 60, 190], [X - 60, 190]], '#2a3f63', 5); ell(x, X, 228, 84, 12, '#ffffff'); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = vg(x, 228, 1160, [0, 'rgba(255,255,240,0.5)'], [1, 'rgba(255,255,240,0)']); x.beginPath(); x.moveTo(X - 80, 228); x.lineTo(X + 80, 228); x.lineTo(X + 330, 1160); x.lineTo(X - 330, 1160); x.fill(); x.restore(); }
      x.fillStyle = vg(x, 1130, 1920, [0, '#a7b8c8'], [0.3, '#7488a2'], [1, '#33425f']); x.fillRect(-M, 1130, W + 2 * M, 1000); for (let i = 0; i < 9; i++) ln(x, [[540 + (i - 4) * 90, 1130], [540 + (i - 4) * 420, 2100]], 3, 'rgba(24,40,72,0.35)'); x.fillStyle = '#f2c230'; x.fillRect(-M, 1300 - 8, W + 2 * M, 0); });
    // pit, pistons, platform
    rect(ctx, 120, 1132, 840, 96, '#22304e', 6, 6); for (const X of [230, 430, 650, 850]) { ln(ctx, [[X, 1222], [X + dx, 1072 + dy]], 46, OL); ln(ctx, [[X, 1222], [X + dx * 0.5, 1147 + dy * 0.5]], 34, '#e8a92c'); ln(ctx, [[X + dx * 0.5, 1147 + dy * 0.5], [X + dx, 1072 + dy]], 18, '#e4ecf4'); } rect(ctx, 70 + dx, 1012 + dy, 940, 62, vg(ctx, 1012, 1074, [0, '#dfe7ef'], [1, '#71829c']), 7, 8); for (let i = 0; i < 16; i++) poly(ctx, [[80 + dx + i * 58, 1050 + dy], [110 + dx + i * 58, 1050 + dy], [98 + dx + i * 58, 1070 + dy], [68 + dx + i * 58, 1070 + dy]], i % 2 ? '#1d2436' : '#f2c230');
    // brick infill falls out, the frame keeps standing
    const fall = S.magT - 0.1; const sw = (k) => [dx * (0.9 - 0.16 * k) / 0.7 + a * 20 * Math.sin(t * 21 - k * 0.9) * 0.2 * k, a * 0.012 * Math.sin(t * 21 - k)]; hall(ctx, 540, RY + 2 + dy, 0.7, { open: true, sway: sw });
    for (let i = 0; i < 9; i++) for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) { const X = 540 + (-480 + i * 106.6 + 14 + q * 27) * 0.7, Y = RY - 4 - (r + 1) * 16, t0 = fall + 0.9 * hash(i, r, q) + (5 - r) * 0.06, e = t - t0; let px = X + dx * (1 - r * 0.02), py = Y + dy, ro = 0; if (e > 0) { const land = RY + 95 + 190 * hash(i, q, r, 3), v = -60; py = Math.min(land, Y + v * e + 900 * e * e); px = X + (hash(i, r, q, 1) - 0.5) * 240 * Math.min(e, 0.62); ro = (hash(q, r, i) - 0.5) * 9 * Math.min(e, 0.62); } ctx.save(); ctx.translate(px + 9, py + 7); ctx.rotate(ro); rect(ctx, -9.5, -7, 18.5, 14, ['#c9684a', '#b5573e', '#d67c58'][(i + r + q) % 3], 1.8, 1.5, '#4a1c20'); ctx.restore(); }
    if (a > 0.3) for (let i = 0; i < 6; i++) puff(ctx, 180 + i * 145 + dx, RY + 70, (t * 1.2 + i * 0.37) % 1.1, 0, 0.9 * a, '226,206,196', i + 2);
    K(ctx, { x: 170, y: 1515, t, s: 0.36, out: 'modern', pose: 'point' }); for (const [X, i, col] of [[800, 1, '#eef2f7'], [950, 2, '#eef2f7']]) worker(ctx, X, 1660 + i * 26, 0.62, { t, i, col, flip: true, face: t > S.stayedT ? 'laugh' : a > 0.3 ? 'wow' : 'neutral', nod: t > S.stayedT ? 1 : 0, hands: t > S.stayedT ? (tt) => [[-74, -470 + 20 * Math.sin(tt * 9 + i)], [74, -470 + 20 * Math.sin(tt * 9 + i + 1)]] : null });
    // magnitude gauge
    if (t < S.stayedT - 0.1) { const v = t < S.testedT ? 0 : lerp(4, 10, eo(T01(t, S.testedT, S.tenT + 0.1))); big(ctx, `M ${v.toFixed(1)}`, 540, 345, 170, v > 9.4 ? '#ff5a3c' : '#FFD23F'); big(ctx, 'SHAKE TABLE TEST', 540, 465, 54, '#fff'); }
    else { pill(ctx, 'STILL STANDING', 540, 360, t, S.standingT - 0.1, { size: 88, gold: true }); const k = back(T01(t, S.standingT, S.standingT + 0.25)); if (t > S.standingT) { ctx.save(); ctx.translate(540, 520); ctx.scale(k, k); ell(ctx, 0, 0, 62, 62, '#38b45a', 9); ln(ctx, [[-28, 2], [-8, 24], [30, -22]], 17, '#fff'); ctx.restore(); } }
  };
  // ---------- May 1421: lightning ----------
  SH.storm = (ctx, t, dt) => {
    const L0 = S.lightT, fl = t < L0 ? 0 : Math.max(Math.exp(-(t - L0) * 9), 0.7 * Math.exp(-Math.max(0, t - L0 - 0.16) * 11) * (t > L0 + 0.16)), burn = eio(T01(t, L0 + 0.12, S.hallsT)), torch = T01(t, S.fireT - 0.05, S.fireT + 0.15) * (1 - T01(t, S.justT - 0.25, S.justT)), far = Math.max(0, Math.sin(t * 5.1) - 0.93) * 6 * (t < L0);
    light({ warm: burn > 0.2 || torch > 0 ? '#FFB060' : '#9fb0ff', cool: '#0c0a2c', haze: '#4a3a70' }); const sh = fl * 14;
    ctx.save(); ctx.translate(sh * jit(t, 1, 43), sh * jit(t, 2, 41));
    cam(ctx, { x: 540, y: 960, z: 1.02 + 0.018 * dt }, () => {
      layer(ctx, 'stSky', (x) => { sky(x, [[0, '#0a0826'], [0.3, '#231a4c'], [0.55, '#4b3672'], [0.62, '#6a4a7c'], [1, '#6a4a7c']]); });
      for (let i = 0; i < 9; i++) { const c = sprite('stc' + (i % 3), 1300, 420, (x) => { bank(x, 650, 250, 1050, 150, 200 + i % 3, '#5d4f8c', '#1f1842', 1); }); ctx.save(); ctx.globalAlpha = 0.9; const X = ((hash(i, 1) * 1700 + t * (22 + 26 * hash(i, 2))) % 2300) - 1200; ctx.drawImage(c, X, -60 + 62 * i - 40, 1300, 420); ctx.restore(); }
      if (burn > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = vg(ctx, 200, 1120, [0, `rgba(255,90,40,0)`], [1, `rgba(255,120,40,${0.65 * burn})`]); ctx.fillRect(-M, 100, W + 2 * M, 1100); ctx.restore(); }
      const halls = [[180, 1050, 0.36, 2], [900, 1050, 0.36, 3], [540, 1100, 0.72, 1]];
      for (const [X, Y, s, i] of halls) { const b = clamp(burn * 1.5 - (i - 1) * 0.22);
        hall(ctx, X, Y, s, { tint: 'night', mul: '#8f8cd6' }); if (b > 0) { ctx.save(); ctx.globalAlpha = b; hall(ctx, X, Y, s, { tint: 'fire', mul: '#ff9a5a', hz: '#ff5a1c', hzA: 0.22 }); ctx.restore(); }
        if (fl > 0.02) { ctx.save(); ctx.globalAlpha = Math.min(1, fl); hall(ctx, X, Y, s, { tint: 'flash', hz: '#e6ecff', hzA: 0.55 }); ctx.restore(); }
        if (b > 0) { const q = s / 0.72; glow(ctx, X, Y - 330 * q, 520 * q, '255,120,40', 0.7 * b); for (let k = 0; k < 9; k++) { const u = (k - 4) / 4; flame(ctx, X + u * 330 * q, Y - (Math.abs(u) > 0.75 ? 262 : 400 - 60 * Math.abs(u)) * q, 120 * q, (190 + 170 * hash(k, i)) * q * b, t * (0.9 + 0.2 * hash(k)), k + i * 9); } for (let k = 0; k < 7; k++) flame(ctx, X + (k - 3) * 100 * q, Y - 6 * q, 90 * q, 170 * q * b, t, k + 60 + i); }
      }
      layer(ctx, 'stTerr', (x) => { terrace(x, 540, 1100, 0.6, 2, { tint: 'nt', mul: '#7c78bc' }); paving(x, 1178, { c0: '#5a4c86', c1: '#1c1540', line: 'rgba(14,8,40,0.6)' }); });
      if (burn > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = vg(ctx, 1178, 1750, [0, `rgba(255,110,40,${0.5 * burn * (0.85 + 0.15 * Math.sin(t * 13))})`], [1, 'rgba(255,110,40,0)']); ctx.fillRect(-M, 1178, W + 2 * M, 640); ctx.restore(); }
      // the bolt
      if (t >= L0 && t < L0 + 0.42) { const P = [[720, -60]]; for (let i = 1; i <= 9; i++) P.push([lerp(720, 540, i / 9) + (i < 9 ? 90 * (hash(i, 77) - 0.5) * 2 : 0), lerp(-60, 688, i / 9)]); ctx.save(); ctx.globalAlpha = clamp((L0 + 0.42 - t) / 0.2); ctx.globalCompositeOperation = 'lighter'; for (const [w, c] of [[60, 'rgba(120,150,255,0.35)'], [28, 'rgba(180,200,255,0.8)'], [11, '#ffffff']]) { ln(ctx, P, w, c); ln(ctx, [P[4], [P[4][0] + 130, P[4][1] + 90], [P[4][0] + 170, P[4][1] + 210]], w * 0.5, c); ln(ctx, [P[6], [P[6][0] - 110, P[6][1] + 60], [P[6][0] - 190, P[6][1] + 150]], w * 0.4, c); } ctx.restore(); glow(ctx, 540, 690, 420, '220,230,255', fl); }
      for (const [X, Y, i] of [[640, 1590, 1], [790, 1640, 2], [940, 1600, 5]]) man(ctx, X, Y + 30, 0.6, t, i, { flip: true, face: t > L0 ? 'wow' : 'neutral', step: burn > 0.3 ? 1 : 0, hands: t > L0 ? (tt) => [[-80, -440 + 22 * Math.sin(tt * 12 + i)], [80, -440 + 22 * Math.sin(tt * 12 + i + 1)]] : null });
      const hold = torch; K(ctx, { x: 215, y: 1545, t, s: 0.4, pose: hold > 0 ? 'hold' : 'point', prop: hold > 0 ? (k, h) => { const [hx, hy] = h[1]; ln(k, [[hx, hy + 70], [hx, hy - 160]], 40); ln(k, [[hx, hy + 70], [hx, hy - 160]], 24, '#8a5a38'); flame(k, hx, hy - 140, 170 * hold, 420 * hold, t, 3); glow(k, hx, hy - 260, 700, '255,140,50', 0.7 * hold); } : null });
    }); ctx.restore();
    // rain
    ctx.save(); ctx.strokeStyle = 'rgba(190,205,255,0.32)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 110; i++) { const p = 0.6 + 0.8 * hash(i, 3), x = ((hash(i, 1) * 1300 - t * 260 * p) % 1300 + 1300) % 1300 - 90, y = (hash(i, 2) * 2000 + t * 1700 * p) % 2050 - 60; ctx.moveTo(x, y); ctx.lineTo(x - 9 * p, y + 58 * p); } ctx.stroke(); ctx.restore();
    if (burn > 0.05) embers(ctx, t, Math.round(110 * burn), 40, 1040, 1080);
    if (far + fl > 0.02) { ctx.save(); ctx.globalAlpha = clamp(far * 0.35 + fl * 0.85); ctx.fillStyle = '#eef2ff'; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore(); }
    pill(ctx, 'ITS ONLY WEAKNESS', 540, 340, t, 71.95, { size: 60, t1: S.justT - 0.15 }); pill(ctx, 'FIRE', 540, 470, t, S.fireT, { size: 100, red: true, t1: S.justT - 0.15, rot: 0.02 }); pill(ctx, 'MAY 1421', 540, 340, t, S.justT, { size: 74 }); pill(ctx, '3 HALLS GONE', 540, 470, t, S.hallsT - 0.1, { size: 66, red: true, rot: 0.02 });
  };
  // ---------- rebuilt, and back to the first picture ----------
  SH.end = (ctx, t, dt) => {
    light(); const b = eo(T01(t, S.againT - 1.25, S.againT + 0.35)); plaza(ctx, t, { build: b >= 1 ? undefined : b, z: 1.05 - 0.05 * eio(dt / 6), dy: -14 + 14 * eio(dt / 6) });
    for (let i = 0; i < 6; i++) puff(ctx, 200 + i * 136, 980 - 60 * i % 200, t, S.againT - 1.0 + i * 0.26, 1.3, '245,214,170', i + 2);
    birds(ctx, 200 + dt * 90, 500 - dt * 16, 10, t, 1.1, '#40263f', 6);
    const joy = t > S.stillT; for (const [X, Y, i] of [[640, 1650, 1], [790, 1690, 2], [940, 1655, 6]]) man(ctx, X, Y, 0.62, t, i, { flip: true, face: joy ? 'laugh' : 'smile', hands: joy ? (tt) => [[-76, -470 + 24 * Math.sin(tt * 8 + i)], [76, -470 + 24 * Math.sin(tt * 8 + i + 1.4)]] : null });
    K(ctx, { x: 235, y: 1545, t, s: 0.4, pose: t > S.trustT - 0.4 ? 'shrug' : 'point' });
    for (let i = 0; i < 46; i++) { const p = 0.5 + 0.9 * hash(i, 3), x = ((hash(i, 1) * 1300 + t * 70 * p) % 1300) - 100 + 24 * Math.sin(t * 1.4 + i), y = (hash(i, 2) * 2000 + t * 120 * p) % 2000 - 40; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.8 * p + i); ell(ctx, 0, 0, 11 * p, 6 * p, i % 2 ? '#ffc6d6' : '#ff9db8'); ctx.restore(); }
    motes(ctx, t, 40, '255,224,150', 0.5, 3);
    pill(ctx, 'STILL STANDING TODAY', 540, 340, t, S.stillT, { size: 62, gold: true, t1: S.trustT - 0.35 });
    if (t > S.trustT - 0.2) { const k = back(T01(t, S.trustT - 0.2, S.trustT + 0.08)); big(ctx, 'WOULD YOU', 540, 330, 112 * k, '#fff'); big(ctx, 'TRUST IT?', 540, 455, 140 * k); pill(ctx, 'YES OR NO?', 540, 600, t, S.nailsT, { size: 62, red: true }); }
  };
