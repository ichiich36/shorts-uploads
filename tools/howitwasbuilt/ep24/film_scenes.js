  // ======================================================================================
  // Ep 24 NEUSCHWANSTEIN — parts (limestone castle on a rock spur, Alps, firs, steam crane, steel frame, 1880s technology)
  // ======================================================================================
  const NLIME = '#E9E2D2', NLIME_D = '#B9AE9A', NSLATE = '#5D6F88', NSLATE_L = '#7E93AE', NBRK = '#B5654A', NROCKC = '#8F8A80', NROCK_D = '#5E5A54', NFIR = '#3F5E3A', NFIR_D = '#2A4230', NSTEEL = '#3E4E62', NSTEEL_L = '#8FA6C0';
  const NBAV = ['#5A6E3A', '#8C5A3A', '#3E5A7A', '#B8402E', '#C9A85A', '#6B6460'];
  const BW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: NBAV[(o.i || 0) % NBAV.length] }, o));
  const alpDay = () => light({ haze: '#DDE6EE', warm: '#FFEFD0' });
  function skyA(ctx, t, seed = 24) { daySky(ctx, t, { top: '#6FA4D8', mid: '#B8D4EE', bot: '#EEE6D4', seed, n: 3, y0: 200 }); }
  function alps(ctx, base = 760, depth = 0.6) { T2.range(ctx, 61, base - 120, 90, '#A9B8C8', { depth: depth + 0.15, snow: 0.45, lw: 2 }); T2.range(ctx, 62, base, 70, '#8E9EA8', { depth, snow: 0.3, lw: 2.5 }); }
  // a fir: stacked tiers, darker underside, outline
  function fir(ctx, x, y, h, seed = 1, col = NFIR, depth = 0) {
    const w = h * 0.42, c = T2.haze(col, depth), d = T2.haze(NFIR_D, depth);
    ln(ctx, [[x, y], [x, y - h * 0.12]], Math.max(3, h * 0.06), T2.haze('#5A3E2C', depth));
    for (let i = 0; i < 4; i++) { const yb = y - h * 0.1 - i * h * 0.21, ww = w * (1 - i * 0.22), th = h * 0.34; const p = [[x - ww / 2, yb], [x - ww * 0.1, yb - th * 0.8], [x, yb - th], [x + ww * 0.1, yb - th * 0.8], [x + ww / 2, yb]];
      T2.smooth(ctx, T2.wobble(p, 3, seed + i, 6)); ctx.fillStyle = T2.vGrad(ctx, yb - th, yb, [[0, T2.hi(c, 0.12)], [1, d]]); ctx.fill(); ctx.lineWidth = Math.max(1.5, h * 0.018); ctx.strokeStyle = OL; ctx.stroke(); }
  }
  function forest(ctx, y, seed, { n = 26, h0 = 70, h1 = 130, depth = 0.3, x0 = -60, x1 = 1140 } = {}) {
    const L = []; for (let i = 0; i < n; i++) L.push([x0 + (x1 - x0) * (i + hash(seed, i)) / n, y + hash(seed, i, 2) * 40, h0 + (h1 - h0) * hash(seed, i, 3)]);
    L.sort((a, b) => a[1] - b[1]).forEach(([x, yy, h], i) => fir(ctx, x, yy, h, seed * 7 + i, NFIR, depth));
  }
  // the rock spur the castle stands on: flat top from x-w/2..x+w/2 at yTop, steep faces down to yb
  function spur(ctx, x, yTop, w, yb, seed = 3, cut = 0) {
    const L0 = x - w / 2, R0 = x + w / 2, top = yTop + cut;
    const pts = [[L0 - 160, yb], [L0 - 60, top + (yb - top) * 0.55], [L0 - 10, top + 20], [L0, top], [R0, top], [R0 + 18, top + 24], [R0 + 90, top + (yb - top) * 0.5], [R0 + 210, yb]];
    T2.smooth(ctx, T2.wobble(pts, 8, seed, 18)); ctx.fillStyle = T2.litGrad(ctx, L0 - 160, top, w + 370, yb - top, NROCKC); ctx.fill(); T2.stroke(ctx, 5);
    ctx.save(); T2.smooth(ctx, T2.wobble(pts, 8, seed, 18)); ctx.clip(); ctx.globalAlpha = 0.35;
    for (let i = 0; i < 16; i++) { const xx = L0 - 120 + hash(seed, i) * (w + 300), yy = top + 30 + hash(seed, i, 2) * (yb - top); ln(ctx, [[xx, yy], [xx + 30 * (hash(seed, i, 3) - 0.5), yy + 60 + 70 * hash(seed, i, 4)]], 3, NROCK_D); }
    ctx.restore(); return top;
  }
  function slate(ctx, pts, x, y, w, h) { poly(ctx, pts, T2.litGrad(ctx, x, y, w, h, NSLATE), 4); ctx.save(); poly(ctx, pts, null, 0); ctx.clip(); ctx.globalAlpha = 0.25; for (let yy = y + 8; yy < y + h; yy += 9) ln(ctx, [[x - 10, yy], [x + w + 10, yy]], 1.4, '#1E2632'); ctx.restore(); }
  function cone(ctx, x, yb, r, h) { slate(ctx, [[x - r - 6, yb], [x, yb - h], [x + r + 6, yb]], x - r, yb - h, 2 * r, h); ln(ctx, [[x, yb - h], [x, yb - h - 16]], 3, OL); }
  function lwall(ctx, x0, y0, x1, y1, col = NLIME) { rect(ctx, x0, y0, x1 - x0, y1 - y0, T2.litGrad(ctx, x0, y0, x1 - x0, y1 - y0, col), 4, 1); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.globalAlpha = 0.16; for (let yy = y0 + 14; yy < y1; yy += 14) ln(ctx, [[x0, yy], [x1, yy]], 1.2, '#5A4E44'); ctx.restore(); }
  function rTower(ctx, x, yb, r, h, roofH, col = NLIME, glow = 0) { lwall(ctx, x - r, yb - h, x + r, yb, col); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = T2.vGrad(ctx, 0, 1, [[0, '#000'], [1, '#000']]); ctx.fillRect(x + r * 0.35, yb - h, r * 0.65, h); ctx.restore(); windows(ctx, x - r, x + r, yb - h * 0.75, 26, 1, 1, false, glow); cone(ctx, x, yb - h, r, roofH); }
  // the castle; origin = middle of the rock top; o.k build height 0..1, o.xray 0..1 (steel frame in the Palas), o.glow windows lit 0..1, o.scaff
  function castle(ctx, x, yb, s, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k), xr = clamp(o.xray || 0), gl = o.glow || 0;
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-420, -760 * k - 2, 840, 760 * k + 10); ctx.clip();
    T2.cast(ctx, 0, 0, 360, 20, 0.3);
    // gatehouse (red brick) with two corner turrets
    rect(ctx, -330, -190, 220, 190, T2.litGrad(ctx, -330, -190, 220, 190, NBRK), 4, 1); ctx.save(); ctx.beginPath(); ctx.rect(-330, -190, 220, 190); ctx.clip(); ctx.globalAlpha = 0.3; for (let yy = -184; yy < 0; yy += 12) for (let xx = -330 + ((yy / 12) % 2 ? 0 : 10); xx < -110; xx += 22) rect(ctx, xx, yy, 20, 10, null, 1); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-245, 0); ctx.lineTo(-245, -70); ctx.arc(-220, -70, 25, Math.PI, 0); ctx.lineTo(-195, 0); ctx.closePath(); ctx.fillStyle = '#2E2630'; ctx.fill(); T2.stroke(ctx, 4);
    windows(ctx, -320, -120, -160, 34, 4, 1, false, gl); for (let i = 0; i < 9; i++) rect(ctx, -330 + i * 25, -204, 14, 16, NBRK, 3, 1);
    rTower(ctx, -330, -150, 26, 110, 60, NBRK, gl); rTower(ctx, -110, -150, 26, 110, 60, NBRK, gl);
    // square tower + bower
    lwall(ctx, -100, -340, -10, 0); windows(ctx, -100, -10, -300, 40, 2, 1, false, gl); windows(ctx, -100, -10, -200, 40, 2, 1, false, gl); for (let i = 0; i < 4; i++) rect(ctx, -100 + i * 24, -356, 14, 18, NLIME, 3, 1);
    lwall(ctx, -10, -300, 30, 0, NLIME_D); slate(ctx, [[-14, -300], [10, -350], [34, -300]], -14, -350, 48, 50);
    // the Palas
    lwall(ctx, 20, -430, 250, 0);
    for (let r = 0; r < 5; r++) windows(ctx, 30, 240, -400 + r * 74, 42, 5, 1, r > 2, gl);
    rect(ctx, 60, -168, 150, 14, NLIME_D, 3, 2); // balcony
    slate(ctx, [[14, -430], [70, -545], [200, -545], [256, -430]], 14, -545, 242, 115);
    rect(ctx, 125, -585, 22, 46, NLIME, 3, 1); // gable chimney / statue base
    rTower(ctx, 20, -430, 18, 60, 52, NLIME, gl); rTower(ctx, 250, -430, 18, 60, 52, NLIME, gl);
    // the tall stair tower
    rTower(ctx, 282, -40, 30, 520, 120, NLIME, gl);
    if (xr > 0) { // x-ray: the steel skeleton inside the Palas
      ctx.save(); ctx.globalAlpha = xr * 0.82; rect(ctx, 22, -428, 226, 426, '#1B2A44', 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = xr; ctx.strokeStyle = '#9FD2FF'; ctx.lineWidth = 7; ctx.shadowColor = '#7FC4FF'; ctx.shadowBlur = 18;
      for (const xx of [40, 92, 135, 178, 230]) { ctx.beginPath(); ctx.moveTo(xx, -10); ctx.lineTo(xx, -420); ctx.stroke(); }
      for (const yy of [-90, -180, -270, -360, -420]) { ctx.beginPath(); ctx.moveTo(30, yy); ctx.lineTo(240, yy); ctx.stroke(); }
      ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 48, -180); ctx.lineTo(88 + i * 48, -270); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    if (k < 1 && o.scaff !== false) { const yt = -760 * k; ctx.save(); ctx.globalAlpha = 0.95; for (let xx = -320; xx <= 300; xx += 70) ln(ctx, [[xx, 0], [xx, Math.max(yt - 40, -760)]], 5, '#8A6440'); for (let yy = -60; yy > yt - 30; yy -= 70) ln(ctx, [[-330, yy], [310, yy]], 4, '#9A7450'); ctx.restore(); }
    ctx.restore();
  }
  function view(ctx, t, o = {}) { // standard view: sky, Alps, far forest, rock spur + castle, meadow
    alpDay(); skyA(ctx, t, o.seed || 24); alps(ctx, o.alps || 820);
    forest(ctx, (o.alps || 820) + 60, 3, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const top = spur(ctx, o.cx || 560, o.top || 1060, 700 * (o.s || 0.9), o.yb || 1420, 5, o.cut || 0);
    castle(ctx, o.cx || 560, top, o.s || 0.9, o);
    forest(ctx, (o.yb || 1420) - 120, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, o.ground || 1420, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 4 });
    return top;
  }
  // Ludwig in a gilded portrait frame
  function portrait(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ell(ctx, 0, 0, 150, 190, T2.litGrad(ctx, -150, -190, 300, 380, '#D9A93A'), 6); ell(ctx, 0, 0, 122, 162, T2.vGrad(ctx, -160, 160, [[0, '#4E5E78'], [1, '#2A3448']]), 4);
    ctx.save(); ell(ctx, 0, 0, 122, 162, null, 0); ctx.clip();
    poly(ctx, [[-110, 170], [-90, 70], [0, 40], [90, 70], [110, 170]], '#2B4C8C', 4); poly(ctx, [[-20, 50], [0, 120], [20, 50]], '#F2EEE2', 3); // uniform + collar
    ell(ctx, 0, -20, 52, 62, '#F1D1B4', 4); // face
    T2.smooth(ctx, [[-56, -30], [-62, -80], [-30, -96], [10, -100], [48, -86], [60, -40], [44, -54], [0, -70], [-40, -54]]); ctx.fillStyle = '#2A1E1A'; ctx.fill(); T2.stroke(ctx, 3);
    ln(ctx, [[-22, -26], [-10, -26]], 4, OL); ln(ctx, [[10, -26], [22, -26]], 4, OL); T2.smooth(ctx, [[-28, 6], [0, -2], [28, 6], [0, 10]]); ctx.fillStyle = '#2A1E1A'; ctx.fill();
    poly(ctx, [[-46, -100], [-50, -140], [-26, -118], [0, -150], [26, -118], [50, -140], [46, -100]], '#E8B830', 4); for (const xx of [-30, 0, 30]) ell(ctx, xx, -112, 6, 6, '#C8372D', 2);
    ctx.restore(); ctx.restore();
  }
  // a swan boat (Lohengrin) on the stage
  function swan(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.smooth(ctx, [[-120, 0], [-130, -50], [-60, -40], [40, -40], [90, -60], [80, -150], [110, -190], [140, -170], [118, -150], [110, -60], [120, 0]]); ctx.fillStyle = T2.litGrad(ctx, -130, -190, 270, 190, '#F6F2EA'); ctx.fill(); T2.stroke(ctx, 5); poly(ctx, [[138, -178], [168, -172], [140, -164]], '#E8A030', 3); ell(ctx, 120, -176, 4, 4, OL, 0); ctx.restore(); }
  function curtains(ctx, t) { for (const sd of [-1, 1]) { const x0 = sd < 0 ? -40 : 1120; for (let i = 0; i < 6; i++) { const xx = x0 - sd * i * 34, w = 40; ctx.fillStyle = T2.hg ? T2.hg(ctx, xx, xx + w) : (i % 2 ? '#8E1E28' : '#B0283A'); ctx.fillStyle = i % 2 ? '#7E1824' : '#A82434'; ctx.beginPath(); ctx.moveTo(xx, 200); ctx.quadraticCurveTo(xx - sd * 20, 900, xx + sd * (10 + 6 * Math.sin(t + i)), 1500); ctx.lineTo(xx - sd * w, 1500); ctx.quadraticCurveTo(xx - sd * (w + 20), 900, xx - sd * w, 200); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke(); } }
    rect(ctx, -40, 170, 1160, 120, T2.vGrad(ctx, 170, 290, [[0, '#B0283A'], [1, '#6E1420']]), 5, 0); for (let i = 0; i < 12; i++) ell(ctx, 40 + i * 92, 290, 40, 22, '#D9A93A', 3); }
  // the old ruin on the ridge (Vorderhohenschwangau)
  function ruin(ctx, x, y, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-200, 0], [-200, -120], [-170, -150], [-150, -100], [-120, -130], [-100, 0]], T2.litGrad(ctx, -200, -150, 100, 150, '#A89C88'), 4);
    poly(ctx, [[-40, 0], [-40, -230], [10, -260], [30, -200], [60, -230], [60, 0]], T2.litGrad(ctx, -40, -260, 100, 260, '#A89C88'), 4); rect(ctx, -10, -170, 22, 40, '#3A3442', 3, 4);
    poly(ctx, [[100, 0], [100, -90], [140, -110], [180, -70], [200, 0]], T2.litGrad(ctx, 100, -110, 100, 110, '#A89C88'), 4); ctx.restore(); }
  function boom(ctx, x, y, t, t0, s = 1, seed = 1) { const a = t - t0; if (a < 0 || a > 1.6) return; const r = 60 + 260 * eo(Math.min(1, a / 0.5));
    ctx.save(); ctx.globalAlpha = clamp(1.4 - a); for (let i = 0; i < 9; i++) { const an = i / 9 * 6.28 + seed, rr = r * (0.5 + 0.5 * hash(seed, i)); T2.cloud(ctx, x + Math.cos(an) * rr * 0.6 * s, y - 40 * s - Math.abs(Math.sin(an)) * rr * 0.7 * s - a * 60, 0.5 * s + 0.4 * s * hash(seed, i, 2), seed * 9 + i, { top: '#F4EEE2', bottom: '#A49C94' }); } ctx.restore();
    if (a < 0.25) { ctx.save(); ctx.globalAlpha = 1 - a / 0.25; L.glow(ctx, x, y - 40, 260 * s, '255,200,120', 1, 'screen'); ctx.restore(); }
    chips(ctx, x, y - 30, t, t0, 1.6 * s, seed, '150,140,128'); }
  // a wooden steam crane: lattice mast, jib, boiler hut with chimney
  function crane(ctx, x, yb, h, t, o = {}) {
    const jx = x + (o.reach || 300), jy = yb - h;
    for (const dx of [-30, 30]) ln(ctx, [[x + dx, yb], [x + dx * 0.4, jy]], 14, '#6E4A30');
    for (let i = 0; i < 8; i++) { const y0 = yb - i * h / 8, y1 = yb - (i + 1) * h / 8; ln(ctx, [[x - 30 + i * 2.2, y0], [x + 30 - (i + 1) * 2.2, y1]], 6, '#8A6440'); ln(ctx, [[x + 30 - i * 2.2, y0], [x - 30 + (i + 1) * 2.2, y1]], 6, '#8A6440'); }
    ln(ctx, [[x - 40, jy + 10], [jx + 20, jy - 30]], 16, '#6E4A30'); ln(ctx, [[x, jy - 70], [jx, jy - 28]], 4, '#3A2A22'); ln(ctx, [[x, jy - 70], [x - 120, jy + 40]], 4, '#3A2A22'); rect(ctx, x - 12, jy - 80, 24, 80, '#6E4A30', 4, 2);
    // boiler hut
    rect(ctx, x - 160, yb - 120, 130, 120, T2.litGrad(ctx, x - 160, yb - 120, 130, 120, '#8A6440'), 4, 4); poly(ctx, [[x - 170, yb - 120], [x - 95, yb - 170], [x - 20, yb - 120]], '#5D4636', 4);
    rect(ctx, x - 70, yb - 230, 24, 120, '#3A3A40', 4, 2); smoke(ctx, x - 58, yb - 235, t, 7, { s: 0.7, n: 6, a: 0.5, rise: 420 });
    ell(ctx, x - 120, yb - 50, 26, 20, `rgba(255,${160 + 40 * Math.sin(t * 9) | 0},80,0.9)`, 3);
    return [jx, jy - 28];
  }
  function sblock(ctx, x, y, w, h, txt) { T2.roundPoly(ctx, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], 6, 2); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, y - h, w, h, NLIME); ctx.fill(); T2.stroke(ctx, 5); L.tex && L.tex(ctx, 'stone', x - w / 2 + 3, y - h + 3, w - 6, h - 6, 0.8, 1); if (txt) { ctx.save(); ctx.font = `800 ${h * 0.34}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6A5E50'; ctx.fillText(txt, x, y - h / 2); ctx.restore(); } }
  function ibeam(ctx, x0, y0, x1, y1, k = 1, w = 26) { if (k <= 0) return; const x = lerp(x0, x1, clamp(k)), y = lerp(y0, y1, clamp(k)); ln(ctx, [[x0, y0], [x, y]], w + 8, OL); ln(ctx, [[x0, y0], [x, y]], w, NSTEEL); ln(ctx, [[x0, y0], [x, y]], w * 0.3, NSTEEL_L);
    const n = Math.floor(Math.hypot(x - x0, y - y0) / 40); for (let i = 1; i < n; i++) ell(ctx, lerp(x0, x, i / n) + (x1 === x0 ? -w * 0.32 : 0), lerp(y0, y, i / n) + (y1 === y0 ? -w * 0.32 : 0), 3.5, 3.5, '#C9D6E6', 0); }
  // 1880s fittings
  function vent(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rect(ctx, -90, -60, 180, 120, T2.litGrad(ctx, -90, -60, 180, 120, '#C9A85A'), 5, 8); for (let i = 0; i < 6; i++) ln(ctx, [[-70 + i * 28, -44], [-70 + i * 28, 44]], 8, '#6A5430');
    ctx.globalAlpha = 0.7; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j < 12; j++) { const yy = -80 - j * 18, xx = -40 + i * 40 + Math.sin(j * 0.9 + t * 4 + i) * 12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 6; ctx.strokeStyle = '#FF9A50'; ctx.stroke(); } ctx.restore(); }
  function tap(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); T2.smooth(ctx, [[-120, 60], [120, 60], [100, 130], [-100, 130]]); ctx.fillStyle = T2.litGrad(ctx, -120, 60, 240, 70, '#F2EEE8'); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -120, 40, 240, 24, '#F2EEE8', 5, 8);
    ln(ctx, [[0, -150], [0, -100], [50, -100], [50, -70]], 22, OL); ln(ctx, [[0, -150], [0, -100], [50, -100], [50, -70]], 14, '#D9A93A'); ell(ctx, 0, -160, 22, 12, '#D9A93A', 4);
    ctx.globalAlpha = 0.85; rect(ctx, 44, -66, 12, 120, '#8FC8EE', 0, 6); for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; ell(ctx, 50, 54 - u * 10, 20 + 30 * u, 6, `rgba(255,255,255,${1 - u})`, 0); } ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 20, -200); ctx.quadraticCurveTo(i * 20 + 30 * Math.sin(t * 3 + i), -260, 10 + i * 20, -320); ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); } ctx.restore(); }
  function loo(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rect(ctx, -60, -360, 120, 70, T2.litGrad(ctx, -60, -360, 120, 70, '#8A6440'), 5, 8); ln(ctx, [[0, -290], [0, -110]], 10, '#9A9AA6'); ln(ctx, [[50, -300], [50, -200]], 3, '#5A5A60'); ell(ctx, 50, -194, 9, 12, '#D9A93A', 3);
    T2.smooth(ctx, [[-70, -110], [80, -110], [70, -60], [30, 0], [-40, 0], [-70, -60]]); ctx.fillStyle = T2.litGrad(ctx, -70, -110, 150, 110, '#F2EEE8'); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -84, -124, 176, 20, '#8A6440', 4, 8); ctx.restore(); }
  function phone(ctx, x, y, t, k, ring) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(ring ? 0.05 * Math.sin(t * 40) : 0); rect(ctx, -70, -130, 140, 260, T2.litGrad(ctx, -70, -130, 140, 260, '#7A4A30'), 5, 12); ell(ctx, -26, -90, 18, 18, '#D9A93A', 4); ell(ctx, 26, -90, 18, 18, '#D9A93A', 4);
    ell(ctx, 0, -10, 30, 30, '#2A2A30', 4); ln(ctx, [[70, -40], [110, -40], [110, 10]], 8, '#2A2A30'); ell(ctx, 110, 30, 18, 26, '#2A2A30', 4); ln(ctx, [[70, 60], [100, 60]], 8, '#3A3A40'); ell(ctx, 112, 60, 12, 12, '#D9A93A', 3); ctx.restore();
    if (ring) for (let i = 0; i < 2; i++) { ctx.save(); ctx.globalAlpha = 0.7; ctx.lineWidth = 6; ctx.strokeStyle = '#C8372D'; ctx.beginPath(); ctx.arc(x - 90 * k, y - 120 * k, 30 + i * 22, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 90 * k, y - 120 * k, 30 + i * 22, -Math.PI * 0.45, -Math.PI * 0.05); ctx.stroke(); ctx.restore(); } }
  function coins(ctx, x, yb, n, s = 1) { for (let i = 0; i < n; i++) { const y = yb - i * 22 * s; ell(ctx, x + Math.sin(i * 1.7) * 4, y, 70 * s, 18 * s, T2.litGrad(ctx, x - 70 * s, y - 18 * s, 140 * s, 36 * s, '#E8B830'), 3.5); } }
  function gate(ctx, x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); rect(ctx, -260, -420, 520, 420, T2.litGrad(ctx, -260, -420, 520, 420, NBRK), 5, 2); ctx.save(); ctx.beginPath(); ctx.rect(-260, -420, 520, 420); ctx.clip(); ctx.globalAlpha = 0.3; for (let yy = -412; yy < 0; yy += 22) for (let xx = -260 + ((yy / 22) % 2 ? 0 : 20); xx < 260; xx += 42) rect(ctx, xx, yy, 38, 18, null, 1.4); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-90, -170); ctx.arc(0, -170, 90, Math.PI, 0); ctx.lineTo(90, 0); ctx.closePath(); ctx.fillStyle = '#2E2630'; ctx.fill(); T2.stroke(ctx, 5); windows(ctx, -240, 240, -360, 60, 5, 1, false, 0.2); for (let i = 0; i < 11; i++) rect(ctx, -260 + i * 50, -446, 28, 28, NBRK, 4, 1); ctx.restore(); }

  // ======================= the scenes =======================
  const HOOKTXT = 'MEDIEVAL? BUILT FROM 1869.';
  SH.hook = (ctx, t) => {
    const xr = clamp((t - S.skeletonT + 0.1) / 0.6);
    view(ctx, t, { xray: xr, cx: 600 });
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.medievalT - 0.2 ? 'point' : 'down' });
    if (t < S.skeletonT) label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.eighteenT });
    else label(ctx, 'A SKELETON OF STEEL', 540, 360, { t, t0: S.skeletonT, size: 54, red: true });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  SH.ludwig = (ctx, t, lt) => {
    light({ haze: '#E8D8C8', warm: '#FFD8A0' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#2A1A22'], [1, '#140C12']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    // painted backdrop: a knight's castle on a crag in moonlight
    rect(ctx, 60, 300, 960, 1060, T2.vGrad(ctx, 300, 1360, [[0, '#3E5A86'], [0.6, '#8AA0C0'], [1, '#C8B890']]), 5, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1060); ctx.clip(); ell(ctx, 820, 470, 60, 60, '#F4EED6', 0); T2.range(ctx, 71, 980, 110, '#5A6E8A', { depth: 0.2, snow: 0.4, x0: 0, x1: 1100 });
    spur(ctx, 540, 900, 380, 1360, 11); castle(ctx, 540, 900, 0.62, { glow: 0.8 }); ctx.restore();
    // stage floor + swan boat gliding
    ctx.fillStyle = T2.vGrad(ctx, 1360, H, [[0, '#8A5A3A'], [1, '#4A2E22']]); ctx.fillRect(-200, 1360, W + 400, H); for (let i = 0; i < 9; i++) ln(ctx, [[540 + (i - 4) * 60, 1360], [540 + (i - 4) * 260, H + 40]], 3, 'rgba(30,14,10,0.5)');
    rect(ctx, 60, 1300, 960, 70, T2.vGrad(ctx, 1300, 1370, [[0, '#3E6A9A'], [1, '#22446A']]), 4, 0);
    swan(ctx, 150 + 120 * lt, 1330, 0.7);
    curtains(ctx, t);
    if (t >= S.ludwigT - 0.3) { const k = pop(t, S.ludwigT - 0.3); portrait(ctx, 790, 820, 0.95 * k, t); }
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.ludwigT ? 'point' : 'down' });
    if (t < S.operasT) label(ctx, 'KING LUDWIG II', 540, 360, { t, t0: S.ludwigT, size: 54 });
    else label(ctx, 'A CASTLE FROM THE OPERA', 540, 360, { t, t0: S.operasT, size: 50, red: true });
  };
  SH.blast = (ctx, t) => {
    alpDay(); skyA(ctx, t, 31); alps(ctx, 800);
    forest(ctx, 860, 13, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const cut = 90 * eio((t - S.loweredT) / 1.2);
    const top = spur(ctx, 560, 1000, 640, 1420, 5, cut);
    ruin(ctx, 560, top, 1.1, t < S.blastHits[0] + 0.15 ? 1 : 0);
    if (t >= S.blastHits[0] + 0.15 && t < S.loweredT + 1.2) for (let i = 0; i < 5; i++) T2.stone(ctx, 330 + i * 110, top - 18, 70, 40, { col: '#A89C88', seed: i + 3, lw: 4 });
    for (const [x, i] of [[300, 1], [820, 2]]) BW(ctx, x, top, 0.32, { t: t + i, i, pose: 'ram', flip: x > 540 });
    S.blastHits.forEach((h, i) => boom(ctx, 400 + i * 160, top, t, h, 0.9, i + 2));
    if (t >= S.eightT - 0.2) { const k = clamp((t - S.eightT + 0.2) / 0.4); ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([16, 12]); ln(ctx, [[180, 1000], [940, 1000]], 5, '#C8372D'); ctx.setLineDash([]); rArrow(ctx, 960, 1000, 960, 1000 + cut, 1, 10); ctx.restore(); }
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 6 });
    T2.longShadow(ctx, 910, G0, 140, 90, 0.3);
    K(ctx, { x: 910, y: G0, t, flip: true, pose: t >= S.ruinsT - 0.2 ? 'point' : 'down' });
    if (t < S.loweredT) label(ctx, 'OLD RUINS: BLOWN UP', 540, 360, { t, t0: S.blastedT, size: 52 });
    else label(ctx, 'RIDGE: UP TO 8 M LOWER', 540, 360, { t, t0: S.loweredT, size: 50, red: t >= S.eightT });
  };
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1 && Math.hypot(x1 - x0, y1 - y0) > 20) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  SH.stone = (ctx, t) => {
    alpDay(); skyA(ctx, t, 41); alps(ctx, 760);
    forest(ctx, 820, 17, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    // the levelled rock plateau with the foundation trench
    ctx.fillStyle = T2.vGrad(ctx, 900, H, [[0, '#B4AA98'], [1, '#8A8072']]); ctx.fillRect(-200, 900, W + 400, H); ln(ctx, [[-200, 900], [1280, 900]], 5, OL); L.texFloor && L.texFloor(ctx, 'stone', 900, H + 60, 0.8);
    rect(ctx, 260, 1150, 560, 70, T2.vGrad(ctx, 1150, 1220, [[0, '#4A4038'], [1, '#2A2420']]), 5, 4);
    // sheer legs + rope, the stone comes down between "foundation" and "laid"
    ln(ctx, [[360, 1170], [540, 640]], 16, '#6E4A30'); ln(ctx, [[720, 1170], [540, 640]], 16, '#6E4A30'); rect(ctx, 520, 620, 40, 40, '#5A3E2C', 4, 4);
    const y = lerp(930, 1190, eio((t - S.foundT) / Math.max(0.6, S.laidT - S.foundT + 0.6)));
    rope(ctx, [[540, 650], [540, y - 150]]); rope(ctx, [[540, y - 150], [470, y - 120]], 5); rope(ctx, [[540, y - 150], [610, y - 120]], 5);
    sblock(ctx, 540, y, 220, 130, '1869');
    rope(ctx, [[540, 660], [240, 1440]], 6);
    for (const [x, yy, i, sc] of [[220, 1460, 1, 0.55], [130, 1500, 2, 0.6], [860, 1240, 3, 0.4]]) BW(ctx, x, yy, sc, { t: t + i, i, pose: 'ram', flip: x > 540 });
    T2.longShadow(ctx, 900, G0, 140, 90, 0.3);
    K(ctx, { x: 900, y: G0, t, flip: true, pose: t >= S.foundT - 0.2 ? 'point' : 'down' });
    if (t < S.septT) label(ctx, 'THE FOUNDATION STONE', 540, 360, { t, t0: S.foundT, size: 52 });
    else label(ctx, '5 SEPTEMBER 1869', 540, 360, { t, t0: S.septT, size: 54, red: true });
  };
  SH.brick = (ctx, t) => {
    alpDay(); skyA(ctx, t, 51);
    // big wall section: left = finished limestone skin, right = the brick core rising course by course
    const yb = 1440, x0 = 120, x1 = 960, xm = 470;
    ctx.fillStyle = T2.vGrad(ctx, yb, H, [[0, '#A89C88'], [1, '#7A6E60']]); ctx.fillRect(-200, yb, W + 400, H); ln(ctx, [[-200, yb], [1280, yb]], 5, OL);
    const nb = S.brickHits.filter((h) => t >= h).length, rows = 4 + nb * 3;
    for (let r = 0; r < rows; r++) { const yy = yb - (r + 1) * 30; for (let c = 0; c < 9; c++) { const xx = xm + 10 + c * 56 - (r % 2) * 28; if (xx < xm - 10 || xx > x1 - 40) continue; rect(ctx, xx, yy, 52, 26, T2.litGrad(ctx, xx, yy, 52, 26, ['#B5654A', '#A55A3A', '#C4764A'][(r + c) % 3]), 3, 3); } }
    const ht = 4 * 30 + 3 * 8 * 30; // full wall height of the skin
    lwall(ctx, x0, yb - ht * clamp((t - S.limeT + 2) / 2.2), xm, yb); ctx.save(); ctx.beginPath(); ctx.rect(x0, yb - ht, xm - x0, ht); ctx.clip(); for (let r = 0; r < 26; r++) for (let c = 0; c < 3; c++) rect(ctx, x0 + c * 120 + (r % 2) * 60 - 30, yb - (r + 1) * 46, 116, 42, null, 2); ctx.restore();
    ln(ctx, [[xm, yb], [xm, yb - ht]], 8, OL);
    // a mason with a trowel on the brick side
    BW(ctx, 760, yb, 0.7, { t, i: 1, pose: 'trowel', flip: true });
    if (t >= S.fourHT - 0.2) bigText(ctx, (Math.round(400000 * clamp((t - S.fourHT + 0.2) / (S.yearsT - S.fourHT + 0.3)) / 1000) * 1000).toLocaleString('en-US'), 540, 560, 96);
    if (t >= S.fourHT - 0.2) bigText(ctx, 'BRICKS', 540, 650, 46);
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.limeT - 0.2 ? 'point' : 'down' });
    if (t < S.brickT) label(ctx, 'LIMESTONE: ONLY THE SKIN', 540, 360, { t, t0: S.limeT, size: 50 });
    else label(ctx, 'INSIDE: PLAIN BRICK', 540, 360, { t, t0: S.brickT, size: 52, red: true });
  };
  SH.crane = (ctx, t, lt, d) => {
    const nt = clamp((t - S.nightT + 0.3) / 0.8);
    alpDay(); skyA(ctx, t, 61); alps(ctx, 820);
    forest(ctx, 880, 21, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const top = spur(ctx, 600, 1120, 640, 1440, 7);
    castle(ctx, 600, top, 0.85, { k: 0.5, glow: nt });
    const [jx, jy] = crane(ctx, 260, top, 560, t, { reach: 300 });
    const ly = lerp(top - 40, jy + 200, eio((t - S.liftedT + 0.4) / 2));
    ln(ctx, [[jx, jy], [jx, ly - 90]], 4, '#2A2420'); sblock(ctx, jx, ly, 120, 80);
    for (const [x, i] of [[430, 1], [700, 2], [820, 3]]) BW(ctx, x, top - 4, 0.28, { t: t + i, i, pose: i === 2 ? 'carry' : 'ram', flip: x > 600 });
    forest(ctx, 1340, 9, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1440, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 8 });
    if (nt > 0) { ctx.save(); ctx.globalAlpha = 0.62 * nt; ctx.fillStyle = '#141838'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); for (const [x, y] of [[420, top - 120], [600, top - 230], [780, top - 160], [300, top - 20]]) { lamp(ctx, x, y, 0.55, t); L.glow(ctx, x, y, 140 * nt, '255,180,90', 0.6 * nt, 'screen'); } }
    T2.longShadow(ctx, 920, G0, 140, 90, 0.3);
    K(ctx, { x: 920, y: G0, t, flip: true, pose: t >= S.craneT - 0.2 ? 'point' : 'down' });
    if (t < S.threeHT) label(ctx, 'A STEAM CRANE', 540, 360, { t, t0: S.craneT, size: 52 });
    else if (t < S.nightT) label(ctx, 'UP TO 300 MEN', 540, 360, { t, t0: S.threeHT, size: 54 });
    else label(ctx, 'NIGHT SHIFTS BY OIL LAMP', 540, 360, { t, t0: S.nightT, size: 48, red: true });
  };
  SH.steel = (ctx, t) => {
    light({ haze: '#E4E8EE', warm: '#FFE8C4' });
    // the Throne Hall as a cut-away: two storeys high, apse at the back
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#D8D2C4'], [1, '#B4AC9C']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    const yb = 1460, x0 = 110, x1 = 970, yt = 520;
    const gold = clamp((t - S.steel2T + 0.1) / 0.8);
    rect(ctx, x0, yt, x1 - x0, yb - yt, T2.vGrad(ctx, yt, yb, [[0, '#E9E2D2'], [1, '#CFC6B4']]), 6, 0);
    ctx.fillStyle = T2.vGrad(ctx, yb, H, [[0, '#9A8E7E'], [1, '#6E6458']]); ctx.fillRect(-200, yb, W + 400, H); ln(ctx, [[-200, yb], [1280, yb]], 5, OL);
    // steel columns and beams, one per hit
    const cols = [x0 + 40, 400, 680, x1 - 40];
    S.beamHits.forEach((h, i) => { const k = clamp((t - h + 0.25) / 0.25); if (i < 3) { ibeam(ctx, cols[i + (i > 1 ? 1 : 0)], yb, cols[i + (i > 1 ? 1 : 0)], yt, k); } if (i === 3) { ibeam(ctx, cols[2], yb, cols[2], yt, k); ibeam(ctx, x0 + 20, yt + 20, x1 - 20, yt + 20, k, 30); ibeam(ctx, x0 + 20, 990, x1 - 20, 990, k, 24); } });
    if (t >= S.bigT) for (let i = 0; i < 2; i++) ibeam(ctx, x0 + 40, yb - 0, x1 - 40, yt + 20, clamp((t - S.bigT) / 0.6) * (i ? 0 : 0));
    // what visitors see: gold and blue painted arches over the frame
    if (gold > 0) { ctx.save(); ctx.globalAlpha = 0.8 * gold; for (let i = 0; i < 4; i++) { const ax = x0 + 60 + i * 215; rect(ctx, ax, 760, 150, yb - 760, T2.vGrad(ctx, 760, yb, [[0, '#3A5A9A'], [1, '#22346A']]), 4, 0); ctx.beginPath(); ctx.arc(ax + 75, 760, 75, Math.PI, 0); ctx.fillStyle = '#D9A93A'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); } rect(ctx, x0, yt, x1 - x0, 90, '#D9A93A', 4, 0); for (let i = 0; i < 9; i++) ell(ctx, x0 + 50 + i * 96, yt + 45, 16, 16, '#F4EED6', 3); ctx.restore(); }
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.throneT - 0.2 ? 'point' : 'down' });
    if (t < S.frameT) label(ctx, 'THRONE HALL: TOO BIG', 540, 360, { t, t0: S.throneT, size: 52 });
    else label(ctx, 'A FRAME OF STEEL', 540, 360, { t, t0: S.frameT, size: 54, red: true });
  };
  SH.tech = (ctx, t) => {
    light({ haze: '#E8D8C4', warm: '#FFE0B0' });
    // a panelled room with a window
    ctx.fillStyle = T2.vGrad(ctx, 0, 1380, [[0, '#7A4E34'], [1, '#5A3826']]); ctx.fillRect(-200, -200, W + 400, 1580);
    for (let i = 0; i < 7; i++) rect(ctx, 40 + i * 150, 560, 120, 700, T2.litGrad(ctx, 40 + i * 150, 560, 120, 700, '#8A5A3A'), 3, 6);
    rect(ctx, -200, 500, W + 400, 40, '#D9A93A', 4, 0);
    ctx.fillStyle = T2.vGrad(ctx, 1380, H, [[0, '#9A6A44'], [1, '#5E3E2A']]); ctx.fillRect(-200, 1380, W + 400, H); ln(ctx, [[-200, 1380], [1280, 1380]], 6, OL); for (let i = 0; i < 12; i++) ln(ctx, [[i * 100 - 40, 1380], [i * 140 - 300, H + 40]], 3, 'rgba(40,20,14,0.4)');
    vent(ctx, 190, 1310, t, pop(t, S.heatingT - 0.15));
    tap(ctx, 450, 1200, t, pop(t, S.waterT - 0.15));
    loo(ctx, 720, 1380, t, pop(t, S.toiletsT - 0.15));
    phone(ctx, 930, 820, t, pop(t, S.phoneT - 0.15), t >= S.phoneT && t < S.phoneT + 1.4);
    const L0 = [[S.heatingT, 'CENTRAL HEATING'], [S.waterT, 'RUNNING WARM WATER'], [S.toiletsT, 'FLUSHING TOILETS'], [S.phoneT, 'A TELEPHONE!']].filter((a) => t >= a[0] - 0.15).pop();
    if (L0) label(ctx, L0[1], 540, 360, { t, t0: L0[0] - 0.15, size: 52, red: L0[0] === S.phoneT });
  };
  SH.rooms = (ctx, t) => {
    light({ haze: '#E4E8EE', warm: '#FFE8C4' });
    ctx.fillStyle = '#2A3A5A'; ctx.fillRect(-200, -200, W + 400, H + 400);
    // blueprint: the planned castle floor plan as a grid of rooms
    rect(ctx, 90, 470, 900, 1080, T2.vGrad(ctx, 470, 1550, [[0, '#2F5C9A'], [1, '#244A80']]), 6, 8);
    const n = Math.round(210 * clamp((t - S.plannedT + 0.2) / (S.roomsT - S.plannedT + 0.3))), fin = t >= S.fifteenT - 0.1;
    const lit = new Set([3, 17, 22, 40, 41, 58, 63, 77, 96, 101, 118, 133, 150, 171, 188]);
    for (let i = 0; i < n; i++) { const c = i % 14, r = Math.floor(i / 14), x = 130 + c * 59, y = 510 + r * 66; const on = lit.has(i);
      rect(ctx, x, y, 52, 58, fin ? (on ? '#E8B830' : 'rgba(200,220,255,0.12)') : 'rgba(220,236,255,0.25)', 2.5, 3); ctx.strokeStyle = '#DCEBFF'; }
    if (t >= S.twoHT - 0.2) bigText(ctx, fin ? '15' : Math.min(200, n) + (n >= 200 ? '+' : ''), 540, 1660, 120, fin ? '#E8B830' : '#FFFFFF');
    if (!fin) label(ctx, 'PLANNED: 200+ ROOMS', 540, 360, { t, t0: S.plannedT, size: 52 });
    else label(ctx, 'FINISHED: ABOUT 15', 540, 360, { t, t0: S.fifteenT - 0.1, size: 54, red: true });
  };
  SH.cost = (ctx, t) => {
    light({ haze: '#EEE2CC', warm: '#FFE2A8' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#5A3A2A'], [1, '#2E1E18']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    rect(ctx, -200, 1450, W + 400, H, T2.vGrad(ctx, 1450, H, [[0, '#8A5A3A'], [1, '#4A2E22']]), 5, 0);
    const g = clamp((t - S.costT) / 1.4), g2 = clamp((t - S.millionT) / 1.2);
    coins(ctx, 380, 1450, Math.round(14 * g), 1.1); coins(ctx, 700, 1450, Math.round(28 * g2), 1.1);
    if (g > 0.95) bigText(ctx, '3.2 M', 380, 1450 - 14 * 24 - 80, 54);
    if (g2 > 0.95) bigText(ctx, '6.2 M', 700, 1450 - 28 * 24 - 80, 60, '#FFD25A');
    bigText(ctx, 'PLAN', 380, 1530, 40); bigText(ctx, 'REAL', 700, 1530, 40);
    if (t >= S.twiceT) { const k = pop(t, S.twiceT); ctx.save(); ctx.translate(880, 900); ctx.rotate(-0.15); ctx.scale(k, k); rect(ctx, -90, -60, 180, 120, null, 10, 14, '#C8372D'); ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#C8372D'; ctx.fillText('×2', 0, 4); ctx.restore(); }
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: t >= S.costT - 0.2 ? 'point' : 'down' });
    label(ctx, '6.2 MILLION GOLD MARKS', 540, 360, { t, t0: S.sixT, size: 50, red: t >= S.twiceT });
  };
  SH.death = (ctx, t) => {
    light({ haze: '#C8B8C8', warm: '#FFB890', back: true });
    daySky(ctx, t, { top: '#2A2A5A', mid: '#8A6A8A', bot: '#F0A070', seed: 71, n: 2, y0: 300 });
    alps(ctx, 820, 0.4);
    forest(ctx, 880, 23, { n: 30, h0: 40, h1: 70, depth: 0.5 });
    const top = spur(ctx, 600, 1060, 640, 1420, 5);
    castle(ctx, 600, top, 0.9, { glow: 0.5 });
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#9AA070', c1: '#6E8048', c2: '#44562C', seed: 9 });
    // visitors walk up after "opened"
    if (t >= S.openedT - 0.4) for (let i = 0; i < 6; i++) { const u = (t - S.openedT + 0.4) * 0.12 + i * 0.12; const x = 1150 - u * 700, y = 1520 + i * 14; if (x > -60 && x < 1140) BW(ctx, x, y, 0.42, { t: t + i * 0.3, i: i + 1, pose: 'walk', flip: true }); }
    if (t < S.weeksT) label(ctx, '1886: THE KING DIES', 540, 360, { t, t0: S.diedYT, size: 52 });
    else label(ctx, '6 WEEKS LATER: OPEN', 540, 360, { t, t0: S.weeksT, size: 52, red: true });
  };
  SH.today = (ctx, t) => {
    view(ctx, t, { seed: 81, cx: 600 });
    // crowds at the gate and along the path
    for (let i = 0; i < 9; i++) BW(ctx, 120 + i * 105 + 20 * Math.sin(i * 2), 1700 + (i % 3) * 40, 0.5, { t: t + i * 0.4, i, pose: i % 3 ? 'walk' : 'stand', flip: i % 2 === 0 });
    if (t >= S.millionPT - 0.2) { const k = clamp((t - S.millionPT + 0.2) / 0.9); bigText(ctx, Math.round(1000000 * k).toLocaleString('en-US') + (k >= 1 ? '+' : ''), 540, 560, 92); bigText(ctx, 'VISITORS A YEAR', 540, 650, 44); }
    label(ctx, t < S.dreamT ? 'TODAY' : 'AN UNFINISHED DREAM', 540, 360, { t, t0: t < S.dreamT ? S.todayT : S.dreamT, size: 54, red: t >= S.dreamT });
  };
  SH.end = (ctx, t) => {
    light({ haze: '#C8B8C8', warm: '#FFB890', back: true });
    daySky(ctx, t, { top: '#2E3A6A', mid: '#9A7A9A', bot: '#F4B07A', seed: 91, n: 2, y0: 300 });
    alps(ctx, 820, 0.4);
    forest(ctx, 880, 29, { n: 30, h0: 40, h1: 70, depth: 0.5 });
    const top = spur(ctx, 600, 1060, 640, 1420, 5);
    castle(ctx, 600, top, 0.9, { glow: 0.6, xray: clamp((t - S.heartT + 0.3) / 0.6) });
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#9AA070', c1: '#6E8048', c2: '#44562C', seed: 10 });
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.heartT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) { if (t < S.finishedQT) label(ctx, 'A STEEL HEART', 540, 360, { t, t0: S.heartT, size: 54 }); else label(ctx, 'FINISH IT OR NOT?', 540, 360, { t, t0: S.finishedQT, size: 54, red: true }); }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = {};
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [11.5, 48.5, 34], to: [10.9, 47.2, 150],
        light: [{ text: 'Adriatic Sea', lon: 13.6, lat: 44.6, at: s.t0 + 0.2, size: 38, spacing: 1, zmin: 100 }, { text: 'Mediterranean Sea', lon: 8.0, lat: 41.0, at: s.t0 + 0.2, size: 38, spacing: 1, zmax: 90 }, { text: 'A L P S', lon: 13.3, lat: 46.4, at: wt(1, 'alps') - 0.2, size: 40, spacing: 4, zmin: 60 }],
        big: [{ text: 'GERMANY', lon: 10.4, lat: 50.6, at: s.t0 + 0.1, size: 70, spacing: 12, zmax: 120 }, { text: 'BAVARIA', lon: 12.2, lat: 48.7, at: wt(1, 'gorge') - 0.2, size: 50, spacing: 6 }, { text: 'AUSTRIA', lon: 13.1, lat: 47.75, at: wt(1, 'fssen') - 0.2, size: 44, spacing: 6 }],
        site: { lon: 10.7498, lat: 47.5576, name: 'NEUSCHWANSTEIN', at: wt(1, 'neuschwanstein') - 0.1, dx: 0, dy: 230, size: 46 } });
    },
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      ctx.save(); PUNCH.base = ctx.getTransform(); PUNCH.on = false; PUNCH.used = [];
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore();
      if (t >= S.endCard) {
        label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
        label(ctx, 'next: Panama Canal', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
      }
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
