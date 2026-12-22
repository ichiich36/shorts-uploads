// film.js — How the Forbidden City was built, 2D-Neufassung (Opus 5.6). Jedes Bild ist eine reine Funktion von t.
(function () {
  const { U, G, S, ST, clamp, lerp, eio, eo, back, T01, W, H, M, OL, TAU, hash, ln, poly, ell, rect, shadow, vg, hg, glow, sprite, layer, tint, sky, bank, fog, rays, motes, snow, embers, birds, puff, flame, grade, cam, hall, terrace, paving, roof, column, worker, K, pill, big, title, subs, INK, RED, RED_L, RED_D, TEAL, BLUE, GOLD, GOLD_L, GOLD_D } = globalThis.L;
  const Studio = globalThis.Studio, SH = {};
  const light = (o) => ST.setLight(Object.assign({ warm: '#FFE3B0', cool: '#3B2352', haze: '#F2CFA8', dir: [-0.72, -0.69], sun: [-300, 200], back: false, rim: '#FFF0C8' }, o));
  const quakeEnv = (t, a, b, r = 0.35) => clamp((t - a) / 0.12) * clamp((b - t) / r);
  const jit = (t, k, f = 17) => Math.sin(t * f + k * 1.7) * 0.6 + Math.sin(t * f * 1.63 + k * 2.9) * 0.4;
  // the timber frame in a quake: every layer lags the one below, so the roof swings late and soft
  const swayFn = (t, a) => (k) => [a * 26 * Math.sin(t * 9.5 - k * 0.55) * (0.35 + 0.16 * k), a * 0.012 * Math.sin(t * 9.5 - k * 0.75)];
  const COL = ['#4F6E9A', '#8C5A3C', '#6B7F96', '#7A6A3A', '#5E4A78', '#3F6B5E', '#9A5148'];
  const man = (ctx, x, y, s, t, i, o = {}) => worker(ctx, x, y, s, Object.assign({ t, i, col: COL[i % COL.length], hat: true, hatCol: ['#D9B76A', '#C9A258', '#E3C684'][i % 3] }, o));
  const sprHalls = (ctx, x, y, s, hz, a, key) => hall(ctx, x, y, s, { tint: key, mul: null, hz, hzA: a });

  // golden morning in front of the Hall of Supreme Harmony (hook and finale share it, so the film loops)
  function plaza(ctx, t, { sway = null, z = 1, dy = 0, build, cx = 540 } = {}) {
    layer(ctx, 'plazaSky', (x) => { sky(x, [[0, '#3f62b4'], [0.34, '#8d9fd6'], [0.58, '#ffc48f'], [0.7, '#ffe3a8'], [1, '#ffeec8']], [190, 640, 62, '255,216,140', '#fffbe6']); for (let i = 0; i < 5; i++) bank(x, [900, 120, 620, 1080, 260][i], [430, 330, 560, 640, 760][i], [560, 420, 380, 520, 460][i], [95, 60, 48, 60, 40][i], 20 + i, '#fff6e2', ['#e7a9a0', '#c5b3dc', '#f3b795', '#f7bd92', '#fbd09c'][i], 0.86); });
    rays(ctx, 190, 640, 1500, '255,226,160', 0.2, t, 8, -0.9, 1.0);
    cam(ctx, { x: 540, y: 960 + dy, z }, () => {
      layer(ctx, 'plazaFar', (x) => { const h = ['#c98a8c', '#b87a86'];
        for (let j = 0; j < 2; j++) { x.beginPath(); x.moveTo(-M, 1120); for (let X = -M; X <= W + M; X += 20) x.lineTo(X, 930 + j * 50 - 90 * Math.exp(-(((X - 760 + j * 500) / 260) ** 2)) - 26 * U.noise1(X * 0.012, 5 + j)); x.lineTo(W + M, 1120); x.closePath(); x.fillStyle = vg(x, 830, 1120, [0, h[j]], [1, '#ffd9a6']); x.fill(); }
        for (const [X, sc] of [[-30, 0.2], [170, 0.16], [905, 0.17], [1110, 0.21]]) { sprHalls(x, X, 1040, sc, '#f2ab86', 0.5, 'far1'); } });
      layer(ctx, 'plazaSide', (x) => { for (const sd of [-1, 1]) { hall(x, 540 + sd * 610, 1128, 0.36, { tint: 'side', hz: '#f0a070', hzA: 0.16 }); rect(x, sd < 0 ? -M : 540 + 420, 1118, 300, 22, '#d9c4b4'); } });
      hall(ctx, cx, 990, 0.8, { sway, build });
      layer(ctx, 'plazaTerr', (x) => { terrace(x, 540, 990, 0.66, 3); });
      layer(ctx, 'plazaFloor', (x) => { paving(x, 1118, { c0: '#EBD3AE', c1: '#80596a' }); x.fillStyle = 'rgba(60,24,70,0.22)'; x.beginPath(); x.moveTo(60, 1118); x.lineTo(1130, 1118); x.lineTo(1500, 1210); x.lineTo(330, 1210); x.closePath(); x.fill(); glow(x, 190, 1300, 620, '255,220,150', 0.28, 'screen'); });
    });
  }
  function lantern(ctx, x, y, s, t, k = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(0.05 * Math.sin(t * 1.6 + k) + 0.12 * k * 0); ctx.scale(s, s); ln(ctx, [[0, -900], [0, -62]], 5, '#3a1a1c'); glow(ctx, 0, 0, 230, '255,130,50', 0.5); rect(ctx, -26, -66, 52, 14, GOLD, 4, 3); ell(ctx, 0, 0, 78, 56, hg(ctx, -78, 78, [0, '#ff7a4a'], [0.45, '#e8382c'], [1, '#8f1a24']), 6); for (const r of [26, 54]) ell(ctx, 0, 0, r, 56, null, 3, 'rgba(110,10,20,0.6)'); ell(ctx, -22, -14, 20, 26, 'rgba(255,226,150,0.45)'); rect(ctx, -26, 50, 52, 13, GOLD, 4, 3); for (let i = -2; i <= 2; i++) ln(ctx, [[i * 9, 64], [i * 10 + 4 * Math.sin(t * 2 + i), 124]], 4, '#e8a42c'); ctx.restore(); }

  SH.hook = (ctx, t) => {
    light(); const a = Math.max(0.85 * quakeEnv(t, -0.2, 1.05, 0.7), quakeEnv(t, S.quakesT - 0.12, 4.4)); 
    ctx.save(); ctx.translate(a * 9 * jit(t, 1, 41), a * 7 * jit(t, 2, 37));
    plaza(ctx, t, { sway: swayFn(t, a), z: 1.0 + 0.028 * t, dy: -10 * t });
    if (a > 0) for (let i = 0; i < 9; i++) { const y0 = 700 + 120 * (i % 2), ph = (t * 1.3 + hash(i, 4)) % 1; ctx.fillStyle = `rgba(255,232,190,${0.42 * a * (1 - ph)})`; ctx.beginPath(); ctx.arc(130 + i * 104 + 20 * jit(t, i, 3), y0 + ph * 260, 9 + 36 * ph, 0, TAU); ctx.fill(); }
    birds(ctx, 560 + t * 95, 500 - t * 42, 11, t, 1.15, '#40263f', 4);
    for (const [x, y, s, i, f] of [[700, 1650, 0.6, 1, 'wow'], [905, 1700, 0.66, 2, 'wow']]) man(ctx, x + a * 9 * jit(t, i, 15), y, s, t, i, { face: a > 0.2 ? f : 'smile', flip: true, hands: a > 0.2 ? () => [[-84, -330 + 14 * jit(t, i, 12)], [84, -340 + 14 * jit(t, i + 3, 12)]] : null });
    K(ctx, { x: 235 + a * 12 * jit(t, 5, 13), y: 1545, t, s: 0.4, rot: a * 0.05 * Math.sin(t * 9), pose: 'point' });
    ctx.restore(); motes(ctx, t, 40, '255,224,150', 0.5, 3);
    pill(ctx, '600 YEARS OLD', 540, 330, t, S.sixT, { size: 66, t1: 9 }); pill(ctx, '200+ EARTHQUAKES'.replace('200+ ', ''), 540, 462, t, S.quakesT, { size: 62, red: true, rot: 0.025 });
  };

  // the foot of one pillar: it only stands on its stone
  SH.plinth = (ctx, t, dt) => {
    light(); const a = quakeEnv(t, S.shots[1].t0, 7.2) * 0.9, dx = a * 30 * Math.sin(t * 9.5), lift = a * 11 * Math.max(0, Math.sin(t * 9.5 + 1.2));
    ctx.save(); ctx.translate(a * 5 * jit(t, 1, 41), a * 5 * jit(t, 2, 37));
    cam(ctx, { x: 560, y: 960, z: 1.0 + 0.03 * dt }, () => {
      layer(ctx, 'plinthBg', (x) => { x.fillStyle = vg(x, -M, 1100, [0, '#3a0e1a'], [0.6, '#7d2424'], [1, '#c45a35']); x.fillRect(-M, -M, W + 2 * M, 1400); x.filter = 'blur(7px)'; for (let i = 0; i < 6; i++) { const X = -120 + i * 235; rect(x, X, -200, 190, 1010, '#E9A94A', 0, 6); x.save(); x.beginPath(); x.rect(X, -200, 190, 1010); x.clip(); x.strokeStyle = '#8a2321'; x.lineWidth = 11; for (let k = -30; k < 40; k++) { x.beginPath(); x.moveTo(X + k * 48, -200); x.lineTo(X + k * 48 + 1010, 810); x.moveTo(X + k * 48, -200); x.lineTo(X + k * 48 - 1010, 810); x.stroke(); } x.restore(); rect(x, X, 835, 190, 240, '#A8322A', 9, 8, GOLD_D); } for (const X of [30, 1010]) { rect(x, X - 60, -200, 120, 1290, hg(x, X - 60, X + 60, [0, '#d2553e'], [0.6, '#8a2424'], [1, '#54121a'])); rect(x, X - 90, 1070, 180, 40, '#dccdbd', 0, 10); } x.filter = 'none'; x.fillStyle = vg(x, -M, 700, [0, 'rgba(20,4,20,0.85)'], [1, 'rgba(20,4,20,0)']); x.fillRect(-M, -M, W + 2 * M, 900); });
      rays(ctx, -60, 60, 1700, '255,206,130', 0.3, t, 6, 0.35, 1.25);
      layer(ctx, 'plinthFloor', (x) => { paving(x, 1096, { c0: '#E8C99C', c1: '#6d4456', vx: 620 }); x.fillStyle = 'rgba(48,14,54,0.36)'; x.beginPath(); x.ellipse(730, 1176, 390, 48, 0.03, 0, TAU); x.fill(); });
      // stone base: square slab + carved drum
      const cx = 640; layer(ctx, 'plinthStone', (x) => { poly(x, [[cx - 270, 1130], [cx + 270, 1130], [cx + 300, 1186], [cx - 300, 1186]], vg(x, 1130, 1186, [0, '#FFF7E6'], [1, '#D8C8BE']), 5, INK); rect(x, cx - 300, 1186, 600, 34, vg(x, 1186, 1220, [0, '#C9B8B4'], [1, '#8f7c8a']), 5, 4, INK); x.beginPath(); x.moveTo(cx - 172, 1032); x.bezierCurveTo(cx - 262, 1050, cx - 262, 1130, cx - 214, 1148); x.lineTo(cx + 214, 1148); x.bezierCurveTo(cx + 262, 1130, cx + 262, 1050, cx + 172, 1032); x.closePath(); x.fillStyle = hg(x, cx - 250, cx + 250, [0, '#FFFDF4'], [0.35, '#EFE4D4'], [0.75, '#B5A3A8'], [1, '#7d6a80']); x.fill(); x.save(); x.clip(); for (let i = -6; i <= 6; i++) { const u = i / 6, X = cx + Math.sin(u * 1.45) * 232; x.beginPath(); x.ellipse(X, 1148, 40 * Math.cos(u * 1.35) + 3, 74, 0, 0, TAU); x.lineWidth = 5; x.strokeStyle = 'rgba(96,72,96,0.55)'; x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(X - 4, 1146, 30 * Math.cos(u * 1.35) + 2, 62, 0, Math.PI, TAU); x.stroke(); } x.restore(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); ell(x, cx, 1034, 174, 24, '#FFFBEF', 5, INK); });
      // contact glow + pillar
      ell(ctx, cx + dx, 1036, 142, 17, 'rgba(60,14,40,0.55)'); 
      ctx.save(); ctx.translate(cx + dx, 1034 - lift); ctx.rotate(a * 0.012 * Math.sin(t * 9.5)); ctx.beginPath(); ctx.moveTo(-138, -1500); ctx.lineTo(138, -1500); ctx.lineTo(138, 0); ctx.quadraticCurveTo(0, 36, -138, 0); ctx.closePath(); ctx.fillStyle = hg(ctx, -138, 138, [0, '#8a2020'], [0.1, '#D9583F'], [0.28, '#F08058'], [0.45, '#C23A2E'], [0.8, '#7c1c22'], [1, '#4a0f1a']); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.clip(); ctx.globalAlpha = 0.16; for (let i = 0; i < 16; i++) ln(ctx, [[-130 + i * 17, -1500], [-128 + i * 17 + 6 * jit(i, i), 40]], 2.5, '#2a0610'); ctx.globalAlpha = 1; ctx.fillStyle = vg(ctx, -1500, -600, [0, 'rgba(24,4,20,0.8)'], [1, 'rgba(24,4,20,0)']); ctx.fillRect(-140, -1500, 280, 1000); ctx.restore(); ctx.restore();
      const hot = T01(t, S.fixedT - 0.5, S.fixedT); if (hot > 0) { ctx.save(); ctx.globalAlpha = hot * (0.75 + 0.25 * Math.sin(t * 12)); ell(ctx, cx, 1040, 190, 34, null, 9, '#FFE15A'); ctx.restore(); glow(ctx, cx, 1040, 260, '255,220,90', 0.35 * hot); for (const sd of [-1, 1]) { const X = cx + sd * (236 + 10 * Math.sin(t * 9)); ln(ctx, [[X, 958], [X + sd * 92, 958]], 22, '#14080f'); poly(ctx, [[X + sd * 78, 918], [X + sd * 142, 958], [X + sd * 78, 998]], '#14080f', 12); ln(ctx, [[X, 958], [X + sd * 92, 958]], 11, '#FFD23F'); poly(ctx, [[X + sd * 80, 926], [X + sd * 134, 958], [X + sd * 80, 990]], '#FFD23F'); } }
      for (const s0 of [4.3, 4.95, 5.6, 6.2]) { puff(ctx, cx - 180, 1050, t, s0, 0.7, '240,215,180', 3); puff(ctx, cx + 180, 1050, t, s0 + 0.15, 0.7, '240,215,180', 5); }
      K(ctx, { x: 175, y: 1560, t, s: 0.38, pose: 'point', look: 1 });
    }); ctx.restore(); motes(ctx, t, 50, '255,214,140', 0.6, 9);
    pill(ctx, 'NOT FIXED TO THE GROUND', 540, 420, t, S.fixedT, { size: 50, red: true });
  };

  // ---------- the whole palace from above ----------
  const P = (x, z) => { const d = z + 205; return [540 + x * 345 / d, 470 + 200000 / d, 345 / d]; };
  const mini = (k) => sprite('mini' + k, 1240, 760, (x) => { hall(x, 620, 640, 0.92); if (k) terrace(x, 620, 640, 0.6, 1); else rect(x, 150, 640, 940, 24, '#D9CBBB', 3, 2, '#6a5a60'); }, 0.55);
  const BLD = (() => { const L = []; const add = (x, z, w, k = 0) => L.push({ x, z, w, k }); add(0, 30, 260, 2); add(0, 175, 150); add(0, 345, 230, 1); add(0, 430, 110); add(0, 500, 170, 1); add(0, 640, 150, 1); add(0, 705, 90); add(0, 770, 130); add(0, 880, 120);
    for (let z = 95; z < 960; z += 54) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const x = sd * (z < 560 ? 205 + j * 78 : 130 + j * 88); if (hash(z, sd, j) < 0.06) continue; add(x + 10 * (hash(z, j, sd, 1) - 0.5), z + 16 * (hash(z, j, 2) - 0.5), 62 + 22 * hash(z, sd, j, 3)); }
    L.sort((a, b) => b.z - a.z); L.forEach((b, i) => { b.o = b.k || b.x === 0 ? b.z / 960 * 0.55 : 0.1 + 0.9 * hash(i, 77) * (0.4 + 0.6 * b.z / 960); }); return L; })();
  function overview(ctx, t, { grow = 1, day = 0.3, people = 0 } = {}) {
    // sky colours run through days: day 0..1
    const c = Math.cos(day * TAU), n = clamp(-c * 1.6 - 0.2), g = clamp(1 - Math.abs(c) * 2.4);
    layer(ctx, 'ovDay', (x) => { sky(x, [[0, '#3d7fd0'], [0.25, '#9cc8ee'], [0.33, '#e9f0e4'], [1, '#e9f0e4']]); for (let i = 0; i < 4; i++) bank(x, [150, 860, 480, 1050][i], [330, 390, 440, 300][i], [420, 520, 460, 300][i], [70, 85, 44, 50][i], 40 + i, '#ffffff', '#bcd0ea', 0.9); });
    if (g > 0) { ctx.save(); ctx.globalAlpha = g; layer(ctx, 'ovGold', (x) => { sky(x, [[0, '#4a4f9e'], [0.2, '#d98a93'], [0.32, '#ffd394'], [1, '#ffd394']], [820, 420, 40, '255,200,110', '#fff3cf']); for (let i = 0; i < 4; i++) bank(x, [150, 860, 480, 1050][i], [330, 390, 440, 300][i], [420, 520, 460, 300][i], [70, 85, 44, 50][i], 40 + i, '#ffe7c0', '#cf7d8c', 0.9); }); ctx.restore(); }
    if (n > 0) { ctx.save(); ctx.globalAlpha = n; layer(ctx, 'ovNight', (x) => { sky(x, [[0, '#0b1238'], [0.22, '#24306e'], [0.33, '#5a5aa0'], [1, '#5a5aa0']], [250, 330, 36, '180,200,255', '#f4f6ff']); for (let i = 0; i < 90; i++) ell(x, hash(i, 1) * 1300 - 100, hash(i, 2) * 480 - 60, 1 + 2 * hash(i, 3), 1 + 2 * hash(i, 3), '#fff'); }); ctx.restore(); }
    layer(ctx, 'ovGround', (x) => {
      for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(-M, 700); for (let X = -M; X <= W + M; X += 16) x.lineTo(X, 575 + j * 14 - (60 - j * 14) * U.noise1(X * 0.007 + j * 9, 3 + j)); x.lineTo(W + M, 700); x.closePath(); x.fillStyle = ['#8fb0c9', '#7fa79a', '#79a56e'][j]; x.fill(); }
      x.fillStyle = vg(x, 600, 1900, [0, '#8db36a'], [0.3, '#7ba256'], [1, '#4d7a3c']); x.fillRect(-M, 604, W + 2 * M, 1500);
      const q = (a, b, z0, z1, f, lw = 0) => { const A = P(a, z0), B = P(b, z0), C = P(b, z1), D = P(a, z1); poly(x, [A, B, C, D], f, lw, INK); };
      for (let i = 0; i < 260; i++) { const z = 20 + 1300 * hash(i, 61) ** 1.3, sd = hash(i, 62) < 0.5 ? -1 : 1, X = sd * (455 + 700 * hash(i, 63)), [px, py, k] = P(X, z); const r = (14 + 14 * hash(i, 64)) * k; if (px < -M - 40 || px > W + M + 40) continue; ell(x, px + r * 0.4, py, r * 1.3, r * 0.3, 'rgba(20,50,20,0.25)'); ell(x, px, py - r, r, r * 1.05, ['#4f8a42', '#5f9a4a', '#437a3e'][i % 3]); ell(x, px - r * 0.3, py - r * 1.35, r * 0.5, r * 0.45, 'rgba(210,235,130,0.45)'); }
      q(-432, 432, -60, 1015, vg(x, 600, 1700, [0, '#8fd0e0'], [1, '#2f7fa6'])); q(-398, 398, -22, 985, '#88a564'); q(-385, 385, -8, 975, vg(x, 620, 1600, [0, '#e8d6b4'], [1, '#c4a886'])); q(-120, 120, 30, 560, 'rgba(255,240,212,0.55)'); q(-14, 14, -60, 900, 'rgba(255,250,235,0.85)');
      x.strokeStyle = 'rgba(120,80,60,0.25)'; x.lineWidth = 1.5; for (let z = 0; z < 960; z += 24) { const a = P(-385, z), b = P(385, z); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
      const wallH = 26; const wv = (X, z0, z1, hh = wallH) => { const pts = [], top = []; for (let i = 0; i <= 12; i++) { const z = lerp(z0, z1, i / 12), [a, b, k] = P(X, z); pts.push([a, b]); top.push([a, b - hh * k]); } poly(x, [...pts, ...top.slice().reverse()], '#B23A2E', 2, INK); ln(x, top, 5, '#E7A530'); };
      const wh = (x0, x1, z, hh = wallH) => { const A = P(x0, z), B = P(x1, z); rect(x, A[0], A[1] - hh * A[2], B[0] - A[0], hh * A[2], vg(x, A[1] - hh * A[2], A[1], [0, '#C8463A'], [1, '#8f2826']), 2, 0, INK); rect(x, A[0] - 2, A[1] - hh * A[2] - 8 * A[2], B[0] - A[0] + 4, 9 * A[2], '#F0B03A', 1.5, 2, INK); };
      wh(-385, 385, 975); wh(-165, 165, 585, 16); wv(-385, 975, -8); wv(385, 975, -8); wv(-165, 585, 100, 16); wv(165, 585, 100, 16); wh(-385, 385, -8); });
    const drawB = (b) => { const u = clamp((grow * 1.12 - b.o) / 0.1); if (u <= 0) return; const [px, py, k] = P(b.x, b.z), w = b.w * k * 1.24, h = w * 760 / 1240, e = back(u), c = mini(b.k === 1 ? 1 : 0); const base = b.k === 2 ? 34 * k : 0; if (b.k === 2) { rect(ctx, px - w * 0.45, py - base, w * 0.9, base + 10 * k, vg(ctx, py - base, py, [0, '#C8463A'], [1, '#8f2826']), 2, 0, INK); for (const X of [-0.16, 0, 0.16]) { ctx.beginPath(); const gw = w * 0.05; ctx.roundRect(px + X * w - gw / 2, py - base * 0.72, gw, base * 0.72 + 10 * k, [gw / 2, gw / 2, 0, 0]); ctx.fillStyle = '#2a1018'; ctx.fill(); } } ctx.fillStyle = 'rgba(50,20,50,0.25)'; ctx.beginPath(); ctx.ellipse(px + w * 0.1, py + 3 * k, w * 0.42, 9 * k, 0, 0, TAU); ctx.fill(); ctx.drawImage(c, px - w / 2, py - base - h * 0.87 * e, w, h * e); };
    const drawP = (X, z, i) => { const [px, py, k] = P(X, z), s = 11 * k, b = Math.abs(Math.sin(t * 9 + i)) * s * 0.15; ctx.fillStyle = 'rgba(40,15,40,0.3)'; ctx.beginPath(); ctx.ellipse(px, py, s * 0.6, s * 0.16, 0, 0, TAU); ctx.fill(); ctx.fillStyle = COL[i % 7]; ctx.fillRect(px - s * 0.28, py - s * 1.2 - b, s * 0.56, s * 1.2); ctx.fillStyle = '#f4f5f8'; ctx.beginPath(); ctx.arc(px, py - s * 1.4 - b, s * 0.36, 0, TAU); ctx.fill(); ctx.fillStyle = '#E3C16F'; ctx.beginPath(); ctx.moveTo(px - s * 0.75, py - s * 1.5 - b); ctx.lineTo(px, py - s * 2.2 - b); ctx.lineTo(px + s * 0.75, py - s * 1.5 - b); ctx.closePath(); ctx.fill(); if (i % 5 === 0) { ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = s * 0.3; ctx.beginPath(); ctx.moveTo(px - s, py - s * 0.95 - b); ctx.lineTo(px + s, py - s * 0.95 - b); ctx.stroke(); } };
    const Q = BLD.map((b) => [b.z, () => drawB(b)]);
    if (people > 0) for (let i = 0; i < 420 * people; i++) { const br = i % 9 === 0, lane = Math.floor(hash(i, 5) * 6), X = br ? 16 * (hash(i, 6) - 0.5) : [-150, -118, -95, 95, 118, 150][lane] + 22 * (hash(i, 6) - 0.5), dir = lane % 2 ? -1 : 1, R = br ? 66 : 830, z = ((((hash(i, 7) * R + dir * t * (br ? 9 : 16 + 10 * hash(i, 8))) % R) + R) % R) + (br ? -66 : 14); Q.push([z, () => drawP(X, z, i)]); }
    Q.sort((a, b) => b[0] - a[0]); for (const q of Q) q[1]();
    // glints on the moat
    for (let i = 0; i < 26; i++) { const x = hash(i, 31) * 1240 - 80 + 10 * Math.sin(t + i), y = 1600 + 230 * hash(i, 32), w = 24 + 60 * hash(i, 33); if (Math.abs(x - 540) < 70 + w) continue; ctx.strokeStyle = `rgba(225,248,255,${0.16 + 0.3 * Math.abs(Math.sin(t * 1.4 + i * 2))})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 7, x + w, y); ctx.stroke(); }
    if (n > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(70,80,170,${0.72 * n})`; ctx.fillRect(-M, 500, W + 2 * M, H); ctx.restore(); for (let i = 0; i < 60; i++) { const [px, py, k] = P((hash(i, 91) - 0.5) * 640, hash(i, 92) * 900); glow(ctx, px, py - 8 * k, 26 * k + 8, '255,180,70', 0.8 * n * grow); } }
    if (g > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,140,60,${0.6 * g})`; ctx.fillRect(-M, 500, W + 2 * M, H); ctx.restore(); }
  }
  SH.scale = (ctx, t, dt) => {
    light(); const grow = eo(T01(t, S.shots[2].t0 - 0.2, S.buildE)), cyc = T01(t, S.fourteenT - 0.35, S.howT - 0.25), day = 0.06 + (cyc > 0 ? cyc * 5.2 : 0);
    const e = eio(T01(t, S.howT - 0.3, S.shots[2].t1)); cam(ctx, { x: 540, y: 960 - 60 * e, z: 1.0 + 0.012 * dt + 0.1 * e }, () => overview(ctx, t, { grow, day: cyc >= 1 ? 5.25 : day, people: T01(t, S.millionT - 0.7, S.millionT + 0.5) }));
    const n = Math.round(980 * eo(T01(t, S.shots[2].t0, S.buildE - 0.1))); if (t < S.millionT - 0.1) { big(ctx, String(n), 540, 340, 150); big(ctx, 'BUILDINGS', 540, 452, 58, '#fff'); }
    else if (t < S.fourteenT - 0.2) { const k = eo(T01(t, S.millionT - 0.1, S.millionT + 0.6)); big(ctx, Math.round(1e6 * k).toLocaleString('en-US'), 540, 340, 140); big(ctx, 'WORKERS (UP TO)', 540, 452, 54, '#fff'); }
    else if (t < S.forbT - 0.05) { const y = Math.min(1420, 1406 + Math.floor(14.99 * cyc)); big(ctx, String(y), 540, 340, 160); big(ctx, `YEAR ${y - 1406} OF 14`, 540, 455, 54, '#fff'); }
    else { const k = back(T01(t, S.forbT - 0.05, S.forbT + 0.25)); big(ctx, 'FORBIDDEN', 540, 345, 132 * k, '#FFD23F'); big(ctx, 'CITY', 540, 480, 132 * k, '#FFD23F'); }
    if (t > S.howT - 0.2) motes(ctx, t, 40, '255,214,140', 0.6, 12);
  };
  SH.map = (ctx, t, dt, D) => { const mz = 1 + 0.022 * dt; ctx.save(); ctx.translate(540, 900); ctx.scale(mz, mz); ctx.translate(-540, -900); globalThis.MAP.draw(ctx, clamp(dt / 2.9), t);
    const u = T01(t, S.palaceT - 0.08, S.palaceT + 0.3); if (u > 0) { const e = back(u), w = 470; shadow(ctx, 540, 852, 190, 0.35 * u); ctx.drawImage(mini(1), 540 - w / 2, 868 - w * 0.613 * 0.9 * e, w, w * 0.613 * e); puff(ctx, 540, 856, t, S.palaceT, 1.1, '205,175,125', 3); }
    if (u > 0) for (let k = 0; k < 2; k++) { const r = ((t - S.palaceT) * 0.9 + k * 0.5) % 1; if (t < S.palaceT) break; ctx.save(); ctx.globalAlpha = 0.7 * (1 - r); ctx.beginPath(); ctx.ellipse(540, 860, 200 + 300 * r, 70 + 110 * r, 0, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = '#c23a2c'; ctx.stroke(); ctx.restore(); }
    ctx.restore();
    for (let i = 0; i < 5; i++) { const c = sprite('mapCloud' + (i % 2), 700, 260, (x) => bank(x, 350, 150, 520, 90, 300 + i % 2, '#fffaf0', '#cbb593', 1)), X = ((hash(i, 9) * 1700 + dt * (60 + 50 * hash(i, 8))) % 1800) - 700; ctx.save(); ctx.globalAlpha = 0.8; ctx.drawImage(c, X, [440, 1440, 1590, 1010, 1690][i], 700 * (0.7 + 0.1 * i), 260 * (0.7 + 0.1 * i)); ctx.restore(); }
    birds(ctx, 120 + dt * 130, 640 - dt * 20, 7, t, 1.0, '#5a3a2a', 4);
    pill(ctx, '1406', 540, 330, t, S.y1406T, { size: 84, red: true }); };
