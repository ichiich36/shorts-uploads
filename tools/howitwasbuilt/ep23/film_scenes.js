  // ======================================================================================
  // Ep 23 ELLORA CAVES — Stil v3 parts (basalt cliff, carved facades, chaitya hall, Kailasa trenches)
  // ======================================================================================
  const BAS = '#766B60', BAS_L = '#948878', BAS_D = '#4C443D', CAVE = '#2C2622', SCRUB = '#7E8A4A', SOIL = '#A8865E';
  const IND = ['#E8DCC0', '#D9822B', '#B8402E', '#C9A85A', '#6B7F5A', '#8C5A3A'];
  const IW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: IND[(o.i || 0) % IND.length], band: o.band === false ? null : '#F2EEE2' }, o));
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  // the basalt escarpment: wobbly top with scrub, horizontal lava-flow layers, vertical joints; from top line y0 down to y1
  function cliff(ctx, y0, y1, seed = 1, { x0 = -200, x1 = 1280, amp = 30, layers = true, depth = 0 } = {}) {
    const top = []; for (let x = x0; x <= x1; x += 24) top.push([x, ridgeY(x, seed, y0, amp, 1 / 300)]);
    const pts = [...top, [x1, y1], [x0, y1]];
    poly(ctx, pts, T2.vGrad(ctx, y0 - amp, y1, [[0, T2.haze(BAS_L, depth)], [0.5, T2.haze(BAS, depth)], [1, T2.haze(BAS_D, depth)]]), 5);
    ctx.save(); poly(ctx, pts, null, 0); ctx.clip();
    if (layers) { ctx.globalAlpha = 0.35; for (let i = 1; i < 9; i++) { const yy = y0 + (y1 - y0) * i / 9; ctx.beginPath(); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, yy + Math.sin(x * 0.006 + i * 1.7 + seed) * 10); ctx.lineWidth = i % 3 ? 2.5 : 5; ctx.strokeStyle = i % 2 ? BAS_D : T2.hi(BAS, 0.3); ctx.stroke(); } }
    ctx.globalAlpha = 0.22; for (let i = 0; i < 26; i++) { const x = x0 + hash(seed, i, 7) * (x1 - x0), yy = y0 + hash(seed, i, 8) * (y1 - y0) * 0.8; ln(ctx, [[x, yy], [x + 6, yy + 60 + 80 * hash(seed, i, 9)]], 3, BAS_D); }
    ctx.restore();
    // scrub + grass on the plateau edge
    for (let i = 0; i < 18; i++) { const x = x0 + hash(seed, i, 11) * (x1 - x0), y = ridgeY(x, seed, y0, amp, 1 / 300); T2.bush ? T2.bush(ctx, x, y + 6, 0.35 + 0.3 * hash(seed, i, 12), seed * 10 + i, SCRUB, depth) : ell(ctx, x, y, 20, 12, SCRUB, 3); }
    return (x) => ridgeY(x, seed, y0, amp, 1 / 300);
  }
  // a carved cave front: dark recess, pillars with cushion capitals, lintel; o.k carved 0..1, o.storeys, o.chaitya (horseshoe window), o.s scale
  function facade(ctx, x, yb, w, h, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k), st = o.storeys || 1, fh = h / st, np = o.pillars || 4;
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
    // cut face around the opening (smoother, lighter than the raw cliff)
    T2.roundPoly(ctx, [[x - w / 2 - 18, yb], [x + w / 2 + 18, yb], [x + w / 2 + 18, yb - h - 26], [x - w / 2 - 18, yb - h - 26]], 6, 3); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, yb - h, w, h, BAS_L); ctx.fill(); T2.stroke(ctx, 4);
    for (let f = 0; f < st; f++) {
      const fb = yb - f * fh, ft = fb - fh + 14, depthK = clamp(k * st - (st - 1 - f)); // carved from the top storey down
      if (depthK <= 0) continue;
      ctx.save(); ctx.globalAlpha *= depthK;
      rect(ctx, x - w / 2, ft, w, fb - ft, CAVE, 4, 2);
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = T2.vGrad(ctx, ft, ft + 40, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - w / 2, ft, w, 40); ctx.restore();
      if (o.chaitya && f === st - 1) { const r = w * 0.28; ctx.beginPath(); ctx.moveTo(x - r, ft + fh * 0.62); ctx.lineTo(x - r, ft + r); ctx.arc(x, ft + r, r, Math.PI, 0); ctx.lineTo(x + r, ft + fh * 0.62); ctx.closePath(); ctx.fillStyle = '#1C1814'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = BAS_L; ctx.stroke(); }
      for (let i = 0; i < np; i++) { const px = x - w / 2 + (i + 0.5) * w / np, pw = Math.max(14, w / np * 0.46);
        rect(ctx, px - pw / 2, ft + 10, pw, fb - ft - 10, T2.litGrad(ctx, px - pw / 2, ft, pw, fb - ft, BAS_L), 3, 2);
        ell(ctx, px, ft + (fb - ft) * 0.42, pw * 0.8, pw * 0.45, T2.hi(BAS_L, 0.1), 3); // cushion capital
        rect(ctx, px - pw * 0.7, fb - 14, pw * 1.4, 14, BAS_L, 3, 2); }
      rect(ctx, x - w / 2 - 8, ft - 4, w + 16, 16, T2.hi(BAS_L, 0.15), 3, 2); // lintel
      ctx.restore();
    }
    ctx.restore();
  }
  // a seated Buddha (simple) in front of a stupa
  function buddha(ctx, x, yb, s, col = BAS_L) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    T2.roundPoly(ctx, [[-90, 0], [90, 0], [80, -40], [-80, -40]], 10, 2); ctx.fillStyle = T2.litGrad(ctx, -90, -40, 180, 40, col); ctx.fill(); T2.stroke(ctx, 4);
    T2.smooth(ctx, [[-70, -40], [70, -40], [50, -80], [36, -150], [0, -168], [-36, -150], [-50, -80]]); ctx.fillStyle = T2.litGrad(ctx, -70, -168, 140, 128, col); ctx.fill(); T2.stroke(ctx, 4);
    ell(ctx, 0, -196, 30, 34, null, 0); ctx.fillStyle = T2.litGrad(ctx, -30, -230, 60, 68, col); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke();
    ell(ctx, 0, -232, 14, 12, T2.lo(col, 0.2), 3);
    ln(ctx, [[-12, -196], [-4, -194]], 3, BAS_D); ln(ctx, [[4, -194], [12, -196]], 3, BAS_D);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(0, -196, 62, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = T2.hi(col, 0.3); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  // forecourt ground below the cliff
  function court(ctx, y, seed = 3) {
    ctx.fillStyle = T2.vGrad(ctx, y, H, [[0, '#9A8E7E'], [1, '#7A6E60']]); ctx.fillRect(-200, y, 1480, H - y + 20); ln(ctx, [[-200, y], [1280, y]], 5, OL);
    for (let i = 0; i < 22; i++) T2.pebble(ctx, hash(seed, i) * 1080, y + 30 + hash(seed, i, 2) * 560, 5 + 9 * hash(seed, i, 3), seed * 30 + i, '#8E8274');
    for (let i = 0; i < 12; i++) T2.tuft(ctx, hash(seed, 5, i) * 1080, y + 10 + hash(seed, 6, i) * 400, 0.6, seed * 50 + i, '#7E8A4A');
  }
  const indiaDay = () => light({ haze: '#E8DCC8', warm: '#FFE2B0' });
  function skyI(ctx, t, seed = 21) { daySky(ctx, t, { top: '#7FB0DA', mid: '#C4DCEC', bot: '#F2E2C4', seed, n: 3, y0: 230 }); }
  // a heap of rubble
  function rubble(ctx, x, y, k, seed = 1) { if (k <= 0) return; const w = 80 + 220 * k, h = 30 + 150 * k; T2.smooth(ctx, T2.wobble([[x - w, y], [x - w * 0.5, y - h * 0.7], [x, y - h], [x + w * 0.5, y - h * 0.6], [x + w, y]], 8, seed, 14)); ctx.fillStyle = T2.litGrad(ctx, x - w, y - h, 2 * w, h, BAS); ctx.fill(); T2.stroke(ctx, 4); for (let i = 0; i < 10; i++) T2.pebble(ctx, x + (hash(seed, i) - 0.5) * w * 1.4, y - hash(seed, i, 2) * h * 0.7, 8 + 8 * hash(seed, i, 3), seed + i, BAS_L); }
  function basketOnHead(k, hand) { T2.roundPoly(k, [[-46, -500], [46, -500], [36, -462], [-36, -462]], 8, 3); k.fillStyle = T2.litGrad(k, -46, -500, 92, 38, '#B88A50'); k.fill(); T2.stroke(k, 4); for (let i = 0; i < 5; i++) ell(k, -30 + i * 15, -506, 10, 7, BAS, 2); }
  // the long escarpment seen from far: thin band with dozens of tiny cave mouths
  function panorama(ctx, y, h, t, o = {}) {
    T2.range(ctx, 41, y - 20, 30, '#9AA69A', { depth: 0.7 });
    const f = cliff(ctx, y, y + h, 9, { amp: 14, layers: false, depth: 0.2 });
    for (let i = 0; i < 34; i++) { const x = 40 + i * 30, yy = y + h * 0.55; const zc = i < 12 ? 0 : i < 29 ? 1 : 2; rect(ctx, x - 9, yy - 14, 18, 24, CAVE, 2, 1);
      if (o.zone && o.zone[zc] > 0) { ctx.save(); ctx.globalAlpha = 0.55 * o.zone[zc]; rect(ctx, x - 14, y + 4, 28, h - 8, ['#E0A030', '#C8372D', '#3E6A9A'][zc], 0, 3); ctx.restore(); } }
    ctx.fillStyle = T2.vGrad(ctx, y + h, y + h + 60, [[0, '#B8A888'], [1, '#A89878']]); ctx.fillRect(-200, y + h, 1480, 60);
    return f;
  }

  // ======================= the scenes =======================
  const HOOKTXT = '34 TEMPLES. ZERO BRICKS.';
  SH.hook = (ctx, t) => {
    indiaDay(); skyI(ctx, t);
    T2.range(ctx, 22, 620, 40, '#9AA69A', { depth: 0.7, lw: 2 });
    cliff(ctx, 520, 1280, 4, { amp: 34 });
    const fx = [[150, 1190, 190, 280, { pillars: 3 }], [430, 1210, 250, 440, { storeys: 2, pillars: 4 }], [735, 1200, 220, 340, { chaitya: true, pillars: 2 }], [965, 1190, 150, 250, { pillars: 2 }]];
    fx.forEach(([x, yb, w, h, o], i) => facade(ctx, x, yb, w, h, Object.assign({ k: 1 }, o)));
    court(ctx, 1260, 5);
    // tiny visitors at the cave mouths for scale
    for (const [x, i] of [[360, 1], [470, 2], [760, 3]]) IW(ctx, x, 1262, 0.22, { t: t + i, i });
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.t34T - 0.2 ? 'point' : 'down' });
    // a brick crossed out on "built"
    if (t >= S.builtT - 0.1) { const k = pop(t, S.builtT - 0.1); ctx.save(); ctx.translate(860, 1520); ctx.scale(k, k); brick(ctx, 0, 0, 1.6); redX(ctx, 0, 0, 60, t, S.builtT); ctx.restore(); }
    label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.cliffT });
    if (t < S.carvedT) label(ctx, 'NOT ONE WAS BUILT', 540, 480, { t, t0: S.notT, size: 48 });
    else label(ctx, 'CARVED FROM ONE CLIFF', 540, 480, { t, t0: S.carvedT, size: 46 });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  // basalt = hardened lava, the cliff runs more than 2 km
  SH.basalt = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 23);
    panorama(ctx, 640, 120, t);
    const bar = clamp((t - S.twoT + 0.1) / 0.8);
    if (bar > 0) { ln(ctx, [[40, 600], [lerp(40, 1040, bar), 600]], 8, '#C8372D'); ln(ctx, [[40, 584], [40, 616]], 6, '#C8372D'); if (bar >= 1) { ln(ctx, [[1040, 584], [1040, 616]], 6, '#C8372D'); } }
    // a cut through the rock: lava flows stacked like layers of a cake
    const y0 = 860; cliff(ctx, y0, 1500, 6, { amp: 10 });
    const lk = clamp((t - S.lavaT + 0.1) / 0.5);
    if (lk > 0) { ctx.save(); ctx.globalAlpha = lk; for (let i = 0; i < 5; i++) { const yy = y0 + 40 + i * 120; ctx.beginPath(); for (let x = -200; x <= 1280; x += 30) ctx.lineTo(x, yy + Math.sin(x * 0.008 + i) * 14); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(200,90,40,0.55)'; ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.globalAlpha = lk; for (let i = 0; i < 3; i++) { const x = 260 + i * 300, yy = 980 + i * 110; ell(ctx, x, yy, 50, 22, '#E8742E', 4); ell(ctx, x, yy, 26, 10, '#FFD27A'); } ctx.restore(); }
    court(ctx, 1480, 7);
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.basaltT - 0.2 ? 'point' : 'down' });
    label(ctx, 'BASALT = OLD LAVA', 540, 360, { t, t0: S.basaltT, size: 52 });
    label(ctx, '2+ KM OF CLIFF', 540, 480, { t, t0: S.twoT, size: 50, red: true });
  };
  SH.faiths = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 25);
    const z = [clamp((t - S.buddhT + 0.1) / 0.3), clamp((t - S.hindusT + 0.1) / 0.3), clamp((t - S.jainsT + 0.1) / 0.3)];
    panorama(ctx, 640, 120, t, { zone: z });
    [[205, '12', 'BUDDHIST'], [650, '17', 'HINDU'], [1000, '5', 'JAIN']].forEach(([x, n, nm], i) => { if (z[i] <= 0) return; const k = pop(t, [S.buddhT, S.hindusT, S.jainsT][i] - 0.1); ctx.save(); ctx.translate(Math.min(x, 1000), 880); ctx.scale(k, k); bigText(ctx, n, 0, 0, 96, ['#E0A030', '#FF6A5A', '#7EB0E0'][i]); bigText(ctx, nm, 0, 80, 34, '#FFFFFF'); ctx.restore(); });
    // a timeline 600 → 1000 AD
    const tl = clamp((t - S.fourT + 0.1) / 0.7);
    if (tl > 0) { rect(ctx, 120, 1100, 840, 26, '#F4EEE2', 5, 13); rect(ctx, 120, 1100, 840 * tl, 26, '#C8372D', 0, 13); bigText(ctx, '600 AD', 180, 1170, 40); if (tl >= 1) bigText(ctx, '1000 AD', 890, 1170, 40); }
    court(ctx, 1460, 9);
    for (const [x, i] of [[300, 0], [520, 2]]) { T2.longShadow(ctx, x, G0 - 40, 80, 50, 0.25); IW(ctx, x, G0 - 40, 0.7, { t: t + i, i, look: 0.3, face: 'smile' }); }
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.buddhT - 0.2 ? 'point' : 'down' });
    label(ctx, '3 FAITHS, 1 CLIFF', 540, 360, { t, t0: S.buddhT, size: 50 });
    label(ctx, '~400 YEARS', 540, 480, { t, t0: S.fourT, size: 52, red: true });
  };
  // building adds, carving takes away (chalk board)
  SH.carve = (ctx, t) => {
    board(ctx, t);
    chalkText(ctx, 'BUILD', 270, 420, 56, clamp((t - S.buildingT + 0.1) / 0.4));
    chalkText(ctx, 'CARVE', 810, 420, 56, clamp((t - S.carvingT + 0.1) / 0.4), '#F2D27A');
    chalk(ctx, [[540, 380], [540, 1500]], clamp((t - t0Of('carve')) / 0.5), { w: 8 });
    // left: bricks stack up row by row
    const nb = Math.floor(clamp((t - S.addsT + 0.1) / 1.6) * 15);
    for (let i = 0; i < nb; i++) { const r = Math.floor(i / 3), c = i % 3; const x = 180 + c * 90 + (r % 2) * 45, y = 1440 - r * 46; ctx.save(); ctx.globalAlpha = 0.9; chalk(ctx, [[x - 40, y - 20], [x + 40, y - 20], [x + 40, y + 20], [x - 40, y + 20], [x - 40, y - 20]], 1, { w: 6 }); ctx.restore(); }
    if (nb > 0) chalkText(ctx, '+', 270, 600, 120, 1);
    // right: one block, pieces fall away as it becomes a hall
    const ck = clamp((t - S.carvingT) / 1.6);
    chalk(ctx, [[640, 1460], [640, 1000], [980, 1000], [980, 1460], [640, 1460]], 1, { w: 8, col: '#F2D27A' });
    if (ck > 0) { ctx.save(); ctx.fillStyle = 'rgba(30,20,12,0.65)'; const ww = 200 * ck, hh = 300 * ck; ctx.beginPath(); ctx.moveTo(810 - ww / 2, 1460); ctx.lineTo(810 - ww / 2, 1460 - hh + ww / 2); ctx.arc(810, 1460 - hh + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(810 + ww / 2, 1460); ctx.closePath(); ctx.fill(); ctx.restore(); chalkText(ctx, '−', 810, 600, 120, 1, '#F2D27A'); }
    for (let i = 0; i < 5; i++) { const ta = S.carvingT + 0.2 + i * 0.3; if (t < ta) continue; const a = Math.min(1.2, t - ta); chalk(ctx, [[800 + i * 12, 1300 + a * a * 200], [830 + i * 12, 1290 + a * a * 200]], 1, { w: 10, col: '#F2D27A' }); }
    // "never put it back": a chip flies back up, red X
    if (t >= S.neverT - 0.1) { const a = clamp((t - S.neverT + 0.1) / 0.5); chalk(ctx, [[900, 1560], [lerp(900, 950, a), lerp(1560, 1100, a)]], 1, { w: 6 }); redX(ctx, 940, 1200, 60, t, S.backT - 0.05); }
    label(ctx, 'NO UNDO', 540, 300, { t, t0: S.neverT, size: 54, red: true });
  };
  // point chisel roughs out a doorway, then the wall is smoothed
  SH.chisel = (ctx, t, lt) => {
    indiaDay();
    cliff(ctx, -40, 1500, 12, { amp: 6 });
    // the opening being cut: depth grows with each strike
    const hits = S.chiselHits, n = hits.filter((h) => t >= h).length, dk = n / hits.length;
    const dx = 600, dy = 1500, dw = 380, dh = 760;
    ctx.save(); ctx.globalAlpha = 0.85; ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#F2EEE2'; ctx.strokeRect(dx - dw / 2, dy - dh, dw, dh); ctx.restore();
    if (dk > 0) { const hh = dh * Math.min(1, dk * 1.1); T2.roundPoly(ctx, T2.wobble([[dx - dw / 2, dy - hh], [dx + dw / 2, dy - hh], [dx + dw / 2, dy], [dx - dw / 2, dy]], t < S.smoothedT ? 14 : 2, 7, 30), 6, 4); ctx.fillStyle = T2.vGrad(ctx, dy - hh, dy, [[0, '#1E1A16'], [1, '#3A332C']]); ctx.fill(); T2.stroke(ctx, 5); }
    // tool marks on the face, they vanish when smoothed
    const sm = clamp((t - S.smoothedT + 0.1) / 1.0);
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - sm); for (let i = 0; i < 40; i++) { const x = dx - dw / 2 - 60 + hash(81, i) * (dw + 120), y = dy - dh - 60 + hash(82, i) * (dh + 40); if (Math.abs(x - dx) < dw / 2 && y > dy - dh * Math.min(1, dk * 1.1)) continue; ln(ctx, [[x, y], [x + 10, y + 6]], 3, BAS_D); } ctx.restore();
    court(ctx, 1500, 11);
    // the carver: chisel in the left hand against the rock, mallet in the right
    const hk = onHit(hits, t), q = t - hk, sw = q >= 0 && q < 0.12 ? 0 : clamp(Math.abs(q) / 0.25);
    const wx = 340, wy = G0, s = 0.95;
    const tip = [dx - dw / 2 + 6, dy - dh * 0.55];
    IW(ctx, wx, wy, s, { t, i: 1, look: 0.6, face: t >= S.smoothedT ? 'smile' : 'neutral', hands: () => [[(tip[0] - 60 - wx) / s, (tip[1] - wy) / s + 10], [(tip[0] - 120 - wx) / s, (tip[1] - wy) / s - 40 - 60 * sw]],
      front: (k, hl, hr) => { ln(k, [hl, [hl[0] + 66, hl[1] - 4]], 9, '#6C7078'); poly(k, [[hl[0] + 64, hl[1] - 9], [hl[0] + 82, hl[1] - 4], [hl[0] + 64, hl[1] + 2]], '#AEB2BA', 3); k.save(); k.translate(hr[0], hr[1]); k.rotate(-0.4 - 0.8 * sw); ln(k, [[0, 0], [70, -10]], 9, '#8A5A33'); rect(k, 60, -34, 34, 50, '#8E6A4A', 4, 6); k.restore(); } });
    for (const h of hits) chips(ctx, tip[0] + 10, tip[1], t, h, 0.8, (h * 10) | 0, '150,140,128');
    // the smoother rubs the wall with a stone on the other side
    if (t >= S.smoothedT - 0.4) { T2.longShadow(ctx, 900, G0, 110, 70, 0.3); const r = Math.sin(t * 7) * 30; IW(ctx, 900, G0, 0.95, { t, i: 3, flip: true, look: -0.5, face: 'neutral', hands: () => [[140, -340 + r], [150, -300 + r]], front: (k, hl) => ell(k, hl[0] + 18, hl[1], 24, 16, '#A8A098', 4) }); }
    label(ctx, 'POINT CHISEL', 540, 360, { t, t0: S.pointT, size: 52 });
    label(ctx, 'SMOOTHED BY HAND', 540, 480, { t, t0: S.smoothedT, size: 48, red: true });
  };
  // a three-storey monastery cut into the rock, top storey first
  SH.monastery = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 27);
    const cf = cliff(ctx, 420, 1400, 14, { amp: 20 });
    const hits = S.storeyHits, kk = hits.reduce((a, h) => a + clamp((t - h + 0.1) / 0.25), 0) / 3;
    facade(ctx, 540, 1380, 620, 780, { storeys: 3, pillars: 6, k: Math.max(0.02, kk) });
    // workers on the ledges while carving
    if (kk < 1) for (const [x, i] of [[330, 2], [760, 4]]) IW(ctx, x, cf(x) + 4, 0.28, { t: t + i, i, pose: 'ram' });
    court(ctx, 1380, 13);
    for (let f = 0; f < 3; f++) if (t >= hits[f]) { const k = pop(t, hits[f]); ctx.save(); ctx.translate(920, 1380 - 780 * (2 - f) / 3 - 130); ctx.scale(k, k); bigText(ctx, String(3 - f), 0, 0, 64, '#FFD23F'); ctx.restore(); }
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.monksT - 0.2 ? 'point' : 'down' });
    label(ctx, '3 STOREYS', 540, 300, { t, t0: S.threeT, size: 54 });
    label(ctx, 'ONE PIECE OF ROCK', 540, 420, { t, t0: S.rockT, size: 48, red: true });
  };
  // Cave 10: a vaulted hall whose stone ribs copy wooden beams
  SH.wood = (ctx, t) => {
    light({ haze: '#5A4E44', warm: '#FFD8A0', cool: '#2A2230' });
    ctx.fillStyle = '#2A2420'; ctx.fillRect(0, 0, W, H);
    // vault
    const vx = 540, vy = 900, R = 520;
    ctx.save(); ctx.beginPath(); ctx.arc(vx, vy, R, Math.PI, 0); ctx.lineTo(vx + R, 1500); ctx.lineTo(vx - R, 1500); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, vy - R, 1500, [[0, '#6A5E52'], [1, '#4A4038']]); ctx.fill(); ctx.restore();
    // light from the horseshoe window behind the viewer
    const g = ctx.createRadialGradient(vx, 640, 30, vx, 640, 700); g.addColorStop(0, 'rgba(255,220,160,0.45)'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // ribs (stone "wood"): they appear on "beams"
    const rk = clamp((t - S.beamsT + 0.2) / 0.8);
    for (let i = 0; i < 9; i++) { if (i / 9 > rk) break; const rr = R - 10 - i * 46; if (rr < 80) break; ctx.beginPath(); ctx.arc(vx, vy, rr, Math.PI * 1.02, Math.PI * 1.98); ctx.lineWidth = 26 - i * 2; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 18 - i * 2; ctx.strokeStyle = t >= S.woodT - 0.1 ? T2.mix('#8E6A4A', '#9A6A3E', 0.5) : '#8E7E6E'; ctx.stroke(); ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(vx, vy, rr - 4, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 3; ctx.strokeStyle = '#3A2A1A'; ctx.stroke(); ctx.restore(); }
    // pillar rows on both sides
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = vx + sx * (470 - i * 90), w2 = 40 - i * 6, top = vy + 20 + i * 30; rect(ctx, x - w2 / 2, top, w2, 1500 - top, T2.litGrad(ctx, x - w2 / 2, top, w2, 600, '#8A7C6C'), 4, 3); }
    // stupa with the Buddha
    ell(ctx, vx, 1080, 170, 150, null, 0); ctx.fillStyle = T2.litGrad(ctx, vx - 170, 930, 340, 300, '#8E8070'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    rect(ctx, vx - 190, 1150, 380, 350, T2.litGrad(ctx, vx - 190, 1150, 380, 350, '#8E8070'), 5, 6);
    rect(ctx, vx - 40, 880, 80, 50, '#8E8070', 4, 4);
    buddha(ctx, vx, 1420, 1.1, '#A89A88');
    ctx.fillStyle = '#4A4038'; ctx.fillRect(-200, 1500, 1480, H - 1500); ln(ctx, [[-200, 1500], [1280, 1500]], 5, OL);
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.beamsT - 0.2 ? 'point' : 'down' });
    label(ctx, 'CAVE 10', 540, 300, { t, t0: S.tenT, size: 54 });
    label(ctx, 'STONE, NOT WOOD', 540, 420, { t, t0: S.woodT, size: 50, red: true });
  };
  // nothing can fall down: a built hall pushes on its walls, the cave is part of the mountain (chalk board)
  SH.nofall = (ctx, t) => {
    board(ctx, t); const t0 = t0Of('nofall');
    const p1 = clamp((t - t0 - 0.1) / 0.8), p2 = clamp((t - S.partT + 0.1) / 0.8);
    // left: a built hall with roof weight and cracks
    chalk(ctx, [[110, 1350], [110, 1000], [470, 1000], [470, 1350]], p1, { w: 10 });
    chalk(ctx, [[90, 1000], [290, 860], [490, 1000]], p1, { w: 10 });
    if (p1 >= 1) { for (const x of [140, 440]) arrow(ctx, x, 820, x, 960, clamp((t - t0 - 0.9) / 0.4), '#F2D27A', 10); chalk(ctx, [[300, 1010], [286, 1090], [310, 1150]], clamp((t - t0 - 1.3) / 0.3), { w: 6, col: '#FF8A7A' }); }
    // right: a hall inside the mountain
    chalk(ctx, [[560, 1350], [640, 900], [780, 720], [900, 860], [1000, 1350]], p2, { w: 10 });
    if (p2 > 0) { ctx.save(); ctx.globalAlpha = 0.25 * p2; ctx.fillStyle = '#F2EEE2'; ctx.beginPath(); ctx.moveTo(560, 1350); ctx.lineTo(640, 900); ctx.lineTo(780, 720); ctx.lineTo(900, 860); ctx.lineTo(1000, 1350); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const ph = clamp((t - S.mountainT) / 0.5); if (ph > 0) { ctx.save(); ctx.globalAlpha = ph; ctx.fillStyle = '#3A2A1A'; ctx.beginPath(); ctx.moveTo(700, 1350); ctx.lineTo(700, 1160); ctx.arc(780, 1160, 80, Math.PI, 0); ctx.lineTo(860, 1350); ctx.closePath(); ctx.fill(); ctx.restore(); chalk(ctx, [[700, 1350], [700, 1160]], ph, { w: 6, col: '#F2D27A' }); }
    if (t >= S.fallT) { chalk(ctx, [[730, 1500], [770, 1540], [850, 1450]], clamp((t - S.fallT) / 0.3), { w: 14, col: '#9CE07A' }); redX(ctx, 290, 1480, 50, t, S.fallT); }
    chalkText(ctx, 'BUILT', 290, 1420, 44, p1); chalkText(ctx, 'CARVED', 780, 1420, 44, p2, '#F2D27A');
    label(ctx, 'PART OF THE MOUNTAIN', 540, 330, { t, t0: S.mountainT, size: 48 });
    label(ctx, 'NOTHING TO FALL', 540, 450, { t, t0: S.fallT, size: 50, red: true });
  };
  // Kailasa: three trenches around one block, seen from the plateau edge
  const KX = 540, KY = 1180, KW = 560, KD = 520; // block centre on the ground plane (perspective by y squash)
  function plateau(ctx, t, o = {}) {
    indiaDay(); skyI(ctx, t, 29);
    T2.range(ctx, 31, 560, 40, '#9AA69A', { depth: 0.7 });
    // ground (plateau top) in perspective
    poly(ctx, [[-200, 600], [1280, 600], [1280, H], [-200, H]], T2.vGrad(ctx, 600, H, [[0, '#A89870'], [1, '#8E7E5A']]), 0);
    for (let i = 0; i < 20; i++) T2.tuft(ctx, hash(91, i) * 1080, 620 + hash(92, i) * 700, 0.7, 90 + i, SCRUB);
    // trenches: back, left, right (front is the open cliff face)
    const tk = o.trench || [0, 0, 0], depth = 420;
    const trench = (pts, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); poly(ctx, pts, T2.vGrad(ctx, pts[0][1], pts[0][1] + depth * k, [[0, '#3A322C'], [1, '#1E1A16']]), 4); ctx.restore(); };
    const bx0 = KX - KW / 2, bx1 = KX + KW / 2, by0 = KY - KD * 0.55, by1 = KY + KD * 0.25;
    trench([[bx0 - 90, by0 - 70], [bx1 + 90, by0 - 70], [bx1 + 90, by0], [bx0 - 90, by0]], tk[0]);
    trench([[bx0 - 90, by0 - 70], [bx0, by0], [bx0, H + 20], [bx0 - 130, H + 20]], tk[1]);
    trench([[bx1 + 90, by0 - 70], [bx1, by0], [bx1, H + 20], [bx1 + 130, H + 20]], tk[2]);
    return { bx0, bx1, by0, by1 };
  }
  SH.trench = (ctx, t) => {
    const tk = S.trenchHits.map((h) => clamp((t - h + 0.15) / 0.5));
    const B = plateau(ctx, t, { trench: tk });
    // the isolated block, highlighted on "block"
    const bk = clamp((t - S.blockT + 0.1) / 0.3);
    if (bk > 0) { ctx.save(); ctx.globalAlpha = 0.5 * bk; ctx.lineWidth = 10; ctx.strokeStyle = '#FFD23F'; ctx.strokeRect(B.bx0 + 6, B.by0 + 6, B.bx1 - B.bx0 - 12, H - B.by0); ctx.restore(); }
    for (let i = 0; i < 3; i++) if (t >= S.trenchHits[i]) { const k = pop(t, S.trenchHits[i]); ctx.save(); ctx.translate([540, B.bx0 - 50, B.bx1 + 50][i], [B.by0 - 120, 1060, 1060][i]); ctx.scale(k, k); bigText(ctx, String(i + 1), 0, 0, 64, '#FFD23F'); ctx.restore(); }
    for (const [x, y, i] of [[300, 760, 1], [760, 760, 2]]) IW(ctx, x, y, 0.3, { t: t + i, i, pose: 'ram' });
    label(ctx, 'KAILASA: 3 TRENCHES', 540, 330, { t, t0: S.kailasaT, size: 46 });
    label(ctx, 'ONE GIANT BLOCK', 540, 450, { t, t0: S.blockT, size: 50, red: true });
  };
  // the block becomes a temple; rubble goes out basket by basket
  SH.tonnes = (ctx, t, lt, d) => {
    const B = plateau(ctx, t, { trench: [1, 1, 1] });
    const p = clamp(lt / d);
    // the temple emerging from the block: a stepped tower + hall, carved top-down
    const bw = B.bx1 - B.bx0, top = B.by0;
    rect(ctx, B.bx0 + 8, top, bw - 16, H - top, T2.litGrad(ctx, B.bx0, top, bw, 900, BAS), 5, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(B.bx0, top, bw, (H - top) * eio(p * 1.2)); ctx.clip();
    ctx.fillStyle = T2.vGrad(ctx, top, H, [[0, '#3A322C'], [1, '#2A241F']]); ctx.fillRect(B.bx0, top, bw, H - top);
    const cx = (B.bx0 + B.bx1) / 2, tw = bw * 0.38;
    for (let i = 0; i < 6; i++) { const w = tw * (1 - i * 0.13), y = top + 120 + i * 60; T2.roundPoly(ctx, [[cx - w / 2, y + 60], [cx + w / 2, y + 60], [cx + w / 2, y], [cx - w / 2, y]], 4, i); ctx.fillStyle = T2.litGrad(ctx, cx - w / 2, y, w, 60, BAS_L); ctx.fill(); T2.stroke(ctx, 4); }
    ell(ctx, cx, top + 100, tw * 0.3, 30, BAS_L, 4);
    rect(ctx, B.bx0 + 30, top + 480, bw - 60, 300, T2.litGrad(ctx, B.bx0, top + 480, bw, 300, BAS_L), 5, 6);
    for (let i = 0; i < 6; i++) rect(ctx, B.bx0 + 60 + i * (bw - 140) / 5, top + 520, 26, 240, BAS, 3, 2);
    for (let i = 0; i < 5; i++) { const x = B.bx0 + 70 + i * (bw - 140) / 4; ctx.save(); ctx.globalAlpha = 0.8; IW(ctx, x, top + 790, 0.2, { t: t + i, i, pose: 'ram' }); ctx.restore(); }
    ctx.restore();
    // rubble heap at the right, growing; porters walk with baskets on their heads
    rubble(ctx, 960, 1720, 0.3 + 0.7 * p, 5);
    for (let i = 0; i < 3; i++) { const ph = ((lt * 0.18 + i / 3) % 1), x = lerp(640, 900, ph), y = 1700 + i * 70; IW(ctx, x, y, 0.55, { t: t + i, i: i + 2, step: 1, pose: 'walk', hands: () => [[-40, -470], [40, -470]], front: (k) => basketOnHead(k) }); }
    const n = Math.round(lerp(0, 200000, eio((t - S.twoHT + 0.1) / 1.2)) / 1000) * 1000;
    if (t >= S.twoHT - 0.1) bigText(ctx, n.toLocaleString('en-US') + ' t', 300, 1680, 72, '#FFD23F');
    label(ctx, '200,000 TONNES', 540, 330, { t, t0: S.tonnesT, size: 52, red: true });
    label(ctx, 'BASKET BY BASKET', 540, 450, { t, t0: S.basketT, size: 48 });
  };
  // a carved wall panel: lime plaster, then colours
  SH.paint = (ctx, t) => {
    indiaDay();
    cliff(ctx, -40, 1500, 16, { amp: 6 });
    const px = 540, py = 960, pw = 760, ph = 720;
    rect(ctx, px - pw / 2, py - ph / 2, pw, ph, T2.litGrad(ctx, px - pw / 2, py - ph / 2, pw, ph, BAS_L), 6, 8);
    const pl = clamp((t - S.plasteredT + 0.1) / 0.9), pc = clamp((t - S.paintedT + 0.1) / 1.4);
    const col = (c) => T2.mix(T2.mix(BAS_L, '#EEE6D6', pl), c, pc);
    // relief: an elephant and two dancers inside a frieze
    ctx.save(); ctx.beginPath(); ctx.rect(px - pw / 2, py - ph / 2, pw, ph); ctx.clip();
    ctx.fillStyle = col('#C8503A'); ctx.fillRect(px - pw / 2, py - ph / 2, pw, 60); ctx.fillRect(px - pw / 2, py + ph / 2 - 60, pw, 60);
    for (let i = 0; i < 12; i++) ell(ctx, px - pw / 2 + 32 + i * 64, py - ph / 2 + 30, 16, 16, col('#E8B84A'), 3);
    // elephant
    ctx.save(); ctx.translate(px - 120, py + 160);
    ell(ctx, 0, -120, 150, 100, col('#8E8EA0'), 5); for (const x of [-100, -40, 40, 100]) rect(ctx, x - 22, -60, 44, 120, col('#8E8EA0'), 4, 8);
    ell(ctx, 150, -170, 70, 64, col('#8E8EA0'), 5); ln(ctx, [[200, -150], [230, -60], [210, 0]], 22, OL); ln(ctx, [[200, -150], [230, -60], [210, 0]], 14, col('#8E8EA0'));
    ell(ctx, 120, -180, 30, 40, col('#B8402E'), 4); ell(ctx, 165, -180, 6, 6, OL); ctx.restore();
    // dancer
    ctx.save(); ctx.translate(px + 230, py + 160); poly(ctx, [[-50, 0], [50, 0], [30, -170], [-30, -170]], col('#3E6A9A'), 5); ell(ctx, 0, -210, 34, 38, col('#E8B88A'), 5); ln(ctx, [[-28, -150], [-90, -220], [-60, -260]], 14, col('#E8B88A')); ln(ctx, [[28, -150], [90, -120]], 14, col('#E8B88A')); poly(ctx, [[-30, -240], [0, -280], [30, -240]], col('#E8B84A'), 4); ctx.restore();
    ctx.restore();
    if (pl > 0 && pl < 1) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#F4EEE2'; ctx.fillRect(px - pw / 2, py - ph / 2, pw * pl, ph); ctx.restore(); }
    court(ctx, 1500, 17);
    const bk = Math.sin(t * 8) * 16, hx = px - pw / 2 + 60;
    T2.longShadow(ctx, 230, G0, 110, 70, 0.3);
    IW(ctx, 230, G0, 0.95, { t, i: 0, look: 0.5, face: pc > 0.5 ? 'smile' : 'neutral', hands: () => [[90, -300], [(hx + 40 - 230) / 0.95 + bk, -420 + bk * 0.5]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 40, hr[1] - 30]], 8, OAK); ell(k, hr[0] + 44, hr[1] - 33, 8, 8, pc > 0 ? '#B8402E' : '#F4EEE2', 3); } });
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.limeT - 0.2 ? 'point' : 'down' });
    label(ctx, 'LIME PLASTER', 540, 360, { t, t0: S.limeT, size: 52 });
    label(ctx, 'BRIGHT COLORS', 540, 480, { t, t0: S.brightT, size: 50, red: true });
  };
  SH.monsoon = (ctx, t) => {
    light({ haze: '#B8C2CA', warm: '#E8E4D8', cool: '#2E3446' });
    daySky(ctx, t, { top: '#5E6E80', mid: '#8E9AA8', bot: '#C2C6C4', seed: 33, n: 4, y0: 180 });
    const f = cliff(ctx, 560, 1400, 18, { amp: 26 });
    facade(ctx, 560, 1380, 300, 380, { pillars: 4 });
    // the waterfall pours over the cliff edge right beside the cave mouth
    const wf = clamp((t - S.waterfallT + 0.3) / 0.6), wx = 790, wtop = f(wx);
    if (wf > 0) { ctx.save(); ctx.globalAlpha = 0.85 * wf; ctx.fillStyle = T2.vGrad(ctx, wtop, 1400, [[0, '#DDEBF2'], [1, '#A8C8D8']]); ctx.beginPath(); ctx.moveTo(wx - 30, wtop); ctx.lineTo(wx + 30, wtop); ctx.lineTo(wx + 70, 1400); ctx.lineTo(wx - 50, 1400); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const ph = (t * 1.6 + i / 8) % 1; const x = wx - 30 + i * 10; ln(ctx, [[x, wtop + ph * 600], [x + 6, wtop + ph * 600 + 120]], 4, 'rgba(255,255,255,0.75)'); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.6 * wf; for (let i = 0; i < 6; i++) ell(ctx, wx + 10 + (hash(i, 3) - 0.5) * 120, 1400 - hash(i, 4) * 30, 40 + 20 * hash(i, 5), 18, '#EEF4F8'); ctx.restore(); }
    // pool + court
    court(ctx, 1400, 19);
    ell(ctx, 800, 1440, 200, 40, 'rgba(94,140,170,0.7)', 4);
    // rain
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 90; i++) { const x = hash(101, i) * 1300 - 100, y = ((hash(102, i) * 2000 + t * 1400) % 2000) - 80; ln(ctx, [[x, y], [x - 12, y + 50]], 2.5, '#E8EEF4'); } ctx.restore();
    T2.longShadow(ctx, 160, G0, 140, 90, 0.2);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.waterfallT - 0.2 ? 'point' : 'down' });
    label(ctx, 'MONSOON', 540, 360, { t, t0: S.monsoonT, size: 54 });
    label(ctx, 'A WATERFALL OVER A CAVE', 540, 480, { t, t0: S.poursT, size: 44, red: true });
  };
  // one wrong hit: the statue's nose is gone forever
  SH.end = (ctx, t) => {
    indiaDay();
    cliff(ctx, -40, 1500, 20, { amp: 6 });
    // a big carved face (relief)
    const fx = 520, fy = 860;
    ell(ctx, fx, fy, 230, 280, null, 0); ctx.fillStyle = T2.litGrad(ctx, fx - 230, fy - 280, 460, 560, BAS_L); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
    poly(ctx, [[fx - 200, fy - 150], [fx, fy - 340], [fx + 200, fy - 150]], T2.lo(BAS_L, 0.1), 6);
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + sx * 40, fy - 30); ctx.quadraticCurveTo(fx + sx * 90, fy - 60, fx + sx * 140, fy - 30); ctx.lineWidth = 7; ctx.strokeStyle = BAS_D; ctx.stroke(); ln(ctx, [[fx + sx * 40, fy - 80], [fx + sx * 150, fy - 90]], 6, BAS_D); }
    ln(ctx, [[fx - 70, fy + 150], [fx, fy + 170], [fx + 70, fy + 150]], 7, BAS_D);
    const gone = t >= S.hitT;
    if (!gone) poly(ctx, [[fx, fy - 40], [fx - 36, fy + 90], [fx + 36, fy + 90]], T2.hi(BAS_L, 0.15), 6);
    else { poly(ctx, [[fx - 20, fy + 30], [fx - 36, fy + 90], [fx + 36, fy + 90], [fx + 18, fy + 20]], '#5A524A', 4); const a = Math.min(1.4, t - S.hitT); ctx.save(); ctx.translate(fx + 40 + a * 120, fy + 40 + a * a * 600); ctx.rotate(a * 6); poly(ctx, [[0, -60], [-30, 40], [30, 40]], T2.hi(BAS_L, 0.15), 5); ctx.restore(); chips(ctx, fx, fy + 40, t, S.hitT, 1.2, 4, '170,160,148'); }
    court(ctx, 1500, 21);
    T2.longShadow(ctx, 860, G0, 140, 90, 0.3);
    K(ctx, { x: 860, y: G0, t, flip: true, pose: t >= S.wrongT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) {
      label(ctx, 'ONE WRONG HIT', 540, 360, { t, t0: S.wrongT, size: 52 });
      label(ctx, 'WOULD YOU DARE?', 540, 480, { t, t0: S.dareT, size: 52, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = {};
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [76.5, 20.8, 40], to: [75.18, 20.03, 600],
        light: [{ text: 'Arabian Sea', lon: 69.0, lat: 17.5, at: s.t0 + 0.2, size: 38, spacing: 1, zmax: 220 }],
        big: [{ text: 'INDIA', lon: 78.8, lat: 23.6, at: s.t0 + 0.1, size: 72, spacing: 14, zmax: 140 }, { text: 'MAHARASHTRA', lon: 75.2, lat: 20.95, at: wt(1, 'maharashtra') - 0.1, size: 44, spacing: 4, zmax: 900 }],
        site: { lon: 75.179, lat: 20.026, name: 'ELLORA CAVES', at: wt(1, 'ellora') - 0.1, dx: 0, dy: 230, size: 52 } });
    },
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1; PUNCH.used = [];
      if (A) {
        const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (t - ta)), fx0 = typeof fxa === 'function' ? fxa(t) : fxa;
        const fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0));
        ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-fx, -fy);
      } else if (s.name !== 'map' && s.name !== 'carve' && s.name !== 'nofall') {
        const z = 1 + 0.012 * (t - s.t0); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
      }
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore(); PUNCH.on = false;
      if (t >= S.endCard) {
        label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
        label(ctx, 'next: Neuschwanstein', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
      }
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
