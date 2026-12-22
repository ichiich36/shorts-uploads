// KARIM — the channel's recurring character, ported 1:1 from tools/howitwasbuilt/stick2.py (pycairo) to canvas.
// Units: the figure is drawn in its own space, feet at (0,0), head top around y=-1300. Scale with ctx.scale.
(function () {
  const OL = '#0d0d12', LW = 16, HY = -940, HR = 215, LEG = 120, SH = [110, -668];
  const hx = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  const rgb = (c) => `rgb(${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(',')})`;
  const dk = (h, f = 0.78) => hx(h).map((c) => c * f);
  const O = {
    china: { to: '#3A6FB0' }, stone: { to: '#8C6B47' }, greek: { to: '#E6DCC4' }, inca: { to: '#B04A36' }, egypt: { to: '#F4EEDD' }, romeb: { to: '#D9C7A0' }, modern: { to: '#FF7A1A' }, medieval: { to: '#5F7390' }, belle: { to: '#3F6496' }, roman: { to: '#B0533C' }, khmer: { to: '#6E4A82' }, mughal: { to: '#EFE4CC' }, maya: { to: '#F1E9D6' },
  };
  // path builders return {f(ctx), bb:[x1,y1,x2,y2]}
  const polyP = (pts) => ({ f: (c) => { c.moveTo(...pts[0]); pts.slice(1).forEach((p) => c.lineTo(...p)); c.closePath(); }, bb: [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))] });
  const rrP = (x, y, w, h, r) => ({ f: (c) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }, bb: [x, y, x + w, y + h] });
  const ellP = (x, y, rx, ry, rot = 0) => ({ f: (c) => { c.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }, bb: [x - rx, y - ry, x + rx, y + ry] });
  function shape(ctx, p, base, lw = LW, dark) {
    const b = hx(base), d = dark || dk(base, 0.72);
    const [x1, y1, x2, y2] = p.bb;
    const g = ctx.createLinearGradient(x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.1, x2, y2);
    g.addColorStop(0, rgb(b.map((c) => c * 1.04 + 0.03))); g.addColorStop(0.5, rgb(b)); g.addColorStop(1, rgb(d));
    ctx.beginPath(); p.f(ctx); ctx.fillStyle = g; ctx.fill();
    if (lw) { ctx.beginPath(); p.f(ctx); ctx.strokeStyle = OL; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function line(ctx, pts, w, col) {
    ctx.beginPath(); ctx.strokeStyle = col ? (typeof col === 'string' ? col : rgb(col)) : OL; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.moveTo(...pts[0]); pts.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.stroke();
  }
  let TAN = 0;
  function taper(ctx, p0, c, p1, w0, w1, n = 14) {
    const P = [], N = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const x = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], y = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1];
      const dx = 2 * (1 - u) * (c[0] - p0[0]) + 2 * u * (p1[0] - c[0]), dy = 2 * (1 - u) * (c[1] - p0[1]) + 2 * u * (p1[1] - c[1]); const L = Math.hypot(dx, dy) || 1;
      P.push([x, y]); N.push([-dy / L, dx / L]);
    }
    const Wd = P.map((_, i) => (w0 + (w1 - w0) * i / (n - 1)) / 2);
    ctx.beginPath(); ctx.moveTo(P[0][0] + N[0][0] * Wd[0], P[0][1] + N[0][1] * Wd[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(P[i][0] + N[i][0] * Wd[i], P[i][1] + N[i][1] * Wd[i]);
    const ang = Math.atan2(N[n - 1][1], N[n - 1][0]); ctx.arc(P[n - 1][0], P[n - 1][1], Wd[n - 1], ang, ang - Math.PI, true);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(P[i][0] - N[i][0] * Wd[i], P[i][1] - N[i][1] * Wd[i]);
    ctx.closePath(); ctx.fill();
  }
  function glove(ctx, x, y, ang, kind = 'fist', s = 1) {
    if (ang == null) ang = TAN;
    if (kind === 'thumb') ang *= 0.25;
    s *= 1.75;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(x > 0 ? -s : s, s);
    if (globalThis.ST) { hand2(ctx, kind); ctx.restore(); return; }
    ctx.fillStyle = OL;
    const hw = (LW + 2) / 2 / s;
    ctx.beginPath(); ctx.moveTo(-hw, 10); ctx.lineTo(-hw, 0); ctx.bezierCurveTo(-hw, -10, -14, -14, -14, -22); ctx.bezierCurveTo(-14, -29, -8, -31, 0, -31);
    ctx.bezierCurveTo(8, -31, 14, -29, 14, -22); ctx.bezierCurveTo(14, -14, hw, -10, hw, 0); ctx.lineTo(hw, 10); ctx.closePath(); ctx.fill();
    const T = (a, b, c, w0, w1) => taper(ctx, a, b, c, w0, w1);
    if (kind === 'open') { T([-9, -22], [-11, -44], [-12, -58], 10, 7.5); T([0, -24], [0, -48], [0, -63], 10, 7.5); T([9, -22], [11, -44], [12, -57], 10, 7.5); T([-5, -12], [-23, -15], [-28, -32], 12, 7.5); }
    else if (kind === 'point') { T([-7, -24], [-8, -48], [-7, -68], 10, 7.5); T([3, -26], [8, -40], [12, -30], 10, 8); T([10, -22], [17, -34], [18, -24], 10, 8); T([-9, -10], [-20, -18], [-14, -28], 10, 8); }
    else if (kind === 'thumb') { for (const bx of [-5, 4, 12]) T([bx, -24], [bx + 4, -38], [bx + 7, -28], 10, 8); T([-9, -16], [-20, -36], [-14, -54], 11, 8); }
    else { for (const bx of [-9, 0, 9]) T([bx, -24], [bx + 4, -38], [bx + 6, -28], 10, 8); T([-9, -8], [-20, -20], [-9, -24], 10, 8); }
    ctx.restore();
  }
  // simple cartoon hands (Ali 09.12.: no more black "forks"): palm + fingers + thumb, skin = head white, one outer outline,
  // shaded like the head. Local frame: wrist at (0,0), fingers point to -y. kind: fist | open | point | thumb
  function hand2(ctx, kind) {
    const SK = '#F4F5F8', lw = 6.5, FW = 11;
    const parts = []; // [type, data]
    const cap = (a, b, w = FW) => parts.push(['c', a, b, w]);
    if (kind === 'open') { cap([-11, -26], [-15, -50]); cap([-4, -28], [-5, -57]); cap([4, -28], [5, -56]); cap([11, -26], [15, -48], 10); cap([-12, -10], [-27, -27], 12); }
    if (kind === 'point') { cap([-7, -26], [-9, -64]); }
    if (kind === 'thumb') { cap([-12, -14], [-17, -50], 12); }
    const palm = (k) => { k.moveTo(-15, -6); k.bezierCurveTo(-17, -20, -15, -33, -3, -34); k.bezierCurveTo(10, -35, 17, -26, 16, -12); k.bezierCurveTo(15, -2, 8, 4, 0, 4); k.bezierCurveTo(-9, 4, -14, 1, -15, -6); k.closePath(); };
    const thumbFist = kind === 'fist' || kind === 'point';
    // pass 1: outline of everything, pass 2: skin on top -> one clean silhouette
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? SK : OL; ctx.fillStyle = pass ? SK : OL; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [, a, b, w] of parts) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineWidth = w + (pass ? 0 : 2 * lw); ctx.stroke(); }
      ctx.beginPath(); palm(ctx); if (!pass) { ctx.lineWidth = 2 * lw; ctx.stroke(); } ctx.fill();
    }
    // shading (cool side away from the light, like the head)
    ctx.save(); ctx.beginPath(); palm(ctx); ctx.clip(); const g = ctx.createLinearGradient(-16, -34, 16, 4); g.addColorStop(0, 'rgba(255,240,210,0.0)'); g.addColorStop(1, 'rgba(60,45,90,0.35)'); ctx.fillStyle = g; ctx.fillRect(-20, -40, 40, 48); ctx.restore();
    ctx.strokeStyle = 'rgba(40,30,50,0.55)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    if (kind === 'fist' || kind === 'point' || kind === 'thumb') { for (const x of (kind === 'point' ? [1, 9] : [-8, 1, 9])) { ctx.beginPath(); ctx.moveTo(x - 3, -33); ctx.lineTo(x - 2, -24); ctx.stroke(); } }
    if (thumbFist) { // thumb folded across the front
      ctx.beginPath(); ctx.moveTo(-15, -10); ctx.bezierCurveTo(-10, -20, 0, -22, 6, -18); ctx.lineWidth = 9 + 2 * 3; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = SK; ctx.stroke();
    }
  }
  function chain(p0, p1, bend, n = 9) {
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
    const cx = mx + dy / L * bend * 2, cy = my - dx / L * bend * 2, out = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); out.push([(1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * cx + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * cy + u * u * p1[1]]); }
    return out;
  }
  function spline(ctx, pts, w) {
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    ctx.strokeStyle = OL; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function legs(ctx, step, t) {
    for (const sx of [-1, 1]) {
      const hx_ = sx * 38, hy_ = -330 - LEG; let ax = sx * 48, ay = -40;
      let bend = sx * (10 + 4 * Math.sin(t * 2 * Math.PI * 0.24 + sx));
      if (step > 0) { const lift = Math.max(0, Math.sin(t * 2 * Math.PI * 1.5 + (sx < 0 ? 0 : Math.PI))) * step; ay -= 55 * lift; ax += sx * 6 * lift; bend += sx * 35 * lift; }
      spline(ctx, chain([hx_, hy_], [ax, ay], bend, 7), LW + 2);
      ctx.beginPath(); ctx.moveTo(ax - sx * 14, ay - 18); ctx.bezierCurveTo(ax + sx * 20, ay - 30, ax + sx * 62, ay - 22, ax + sx * 66, ay + 4);
      ctx.bezierCurveTo(ax + sx * 66, ay + 18, ax + sx * 50, ay + 22, ax + sx * 20, ay + 22); ctx.bezierCurveTo(ax - sx * 14, ay + 22, ax - sx * 22, ay + 6, ax - sx * 14, ay - 18); ctx.closePath();
      ctx.fillStyle = OL; ctx.fill();
    }
  }
  const ARMPTS = {};
  function along(pts, L) {
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const seg = Math.hypot(x1 - x0, y1 - y0) || 1e-6;
      if (acc + seg >= L) { const u = (L - acc) / seg; return [[x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], [(x1 - x0) / seg, (y1 - y0) / seg]]; }
      acc += seg;
    }
    const [x0, y0] = pts[pts.length - 2], [x1, y1] = pts[pts.length - 1]; const seg = Math.hypot(x1 - x0, y1 - y0) || 1e-6;
    return [[x1, y1], [(x1 - x0) / seg, (y1 - y0) / seg]];
  }
  const ARMP = {
    down: { '-1': [-168, -400, -22, 'fist'], 1: [168, -400, 22, 'fist'] },
    point: { '-1': [-168, -400, -22, 'fist'], 1: [250, -930, -20, 'point'] },
    pointlow: { '-1': [-168, -400, -22, 'fist'], 1: [290, -640, -40, 'point'] },
    wave: { '-1': [-168, -400, -22, 'fist'], 1: ['wave'] },
    thumb: { '-1': [-168, -400, -22, 'fist'], 1: [265, -690, -60, 'thumb'] },
    shrug: { '-1': [-265, -730, 55, 'open'], 1: [265, -730, -55, 'open'] },
    toss: { '-1': [-168, -400, -22, 'fist'], 1: ['toss'] },
    lift: { '-1': [-150, -1240, 30, 'open'], 1: [150, -1240, -30, 'open'] },
    push: { '-1': [215, -650, 25, 'open'], 1: [265, -650, -15, 'open'] },
    carry: { '-1': [-150, -540, 30, 'open'], 1: [150, -540, -30, 'open'] },   // hands together in front (basket / brick)
    ram: { '-1': ['ramL'], 1: ['ramR'] },                                      // both hands on a rammer pole, pounding
    stir: { '-1': [-168, -400, -22, 'fist'], 1: ['stir'] },
    pass: { '-1': ['passL'], 1: ['passR'] },
    hold: { '-1': [-168, -400, -22, 'fist'], 1: [235, -620, -40, 'fist'] },     // one hand holds something at the side
    throw: { '-1': [-168, -400, -22, 'fist'], 1: [290, -1000, -25, 'open'] },                                   // brick hand to hand, up the slope
  };
  function armTarget(pose, side, t) {
    const p = ARMP[pose][side];
    if (p[0] === 'wave') { const a = Math.sin(t * 7) * 0.25; return [265 + 60 * a, -950, -22, 'open']; }
    if (p[0] === 'toss') { const ph = (t * 1.1) % 1; return [230, -690 + 26 * (1 - Math.sin(Math.PI * ph)) ** 3, -45, 'open']; }
    if (p[0] === 'ramL' || p[0] === 'ramR') { const q = ((((t + 0.1 - 2 / 3) / 1.1) % 1) + 1)  % 1; /* +0.1: the hand lags its target by 0.1 s (ropeArm) */ const k = q < 0.6 ? 1 - (q / 0.6) * (q / 0.6) * (3 - 2 * q / 0.6) : q < 0.82 ? 0 : ((q - 0.82) / 0.18) ** 2; const y = -760 + 230 * k; return p[0] === 'ramL' ? [200, y + 70, 30, 'fist'] : [205, y - 40, -20, 'fist']; }
    if (p[0] === 'stir') { const a = t * 2 * Math.PI * 0.7; return [210 + 40 * Math.cos(a), -560 + 18 * Math.sin(a), -40, 'fist']; }
    if (p[0] === 'passL' || p[0] === 'passR') { const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.6); return p[0] === 'passL' ? [-168, -400, -22, 'fist'] : [230 + 60 * k, -520 - 560 * k, -30 + 10 * k, 'open']; }
    return p;
  }
  function ropeArm(ctx, side, targetAt, t, lag = 0.1, n = 9) {
    const sh = [side * SH[0], SH[1]], pts = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); const [ex, ey, bd] = targetAt(t - lag * u); pts.push(chain(sh, [ex, ey], bd, n)[i]); }
    ARMPTS[side] = pts;
    spline(ctx, pts, LW + 2);
    TAN = Math.atan2(pts[n - 1][0] - pts[n - 2][0], -(pts[n - 1][1] - pts[n - 2][1]));
    glove(ctx, pts[n - 1][0], pts[n - 1][1], null, targetAt(t)[3]);
    return pts[n - 1];
  }
  function body(ctx, out) {
    const c = O[out];
    const robe = (k) => { k.moveTo(-50, -702); k.bezierCurveTo(-92, -702, -116, -680, -116, -635); k.bezierCurveTo(-118, -540, -112, -470, -110, -425);
      k.bezierCurveTo(-116, -350, -146, -285, -170, -232); k.bezierCurveTo(-92, -206, 92, -206, 170, -232); k.bezierCurveTo(146, -285, 116, -350, 110, -425);
      k.bezierCurveTo(112, -470, 118, -540, 116, -635); k.bezierCurveTo(116, -680, 92, -702, 50, -702); k.closePath(); };
    const torso0 = (k) => { k.moveTo(-50, -702); k.bezierCurveTo(-92, -702, -116, -680, -116, -635); k.bezierCurveTo(-118, -540, -112, -450, -104, -380); k.lineTo(104, -380); k.bezierCurveTo(112, -450, 118, -540, 116, -635); k.bezierCurveTo(116, -680, 92, -702, 50, -702); k.closePath(); };
    const sleeve = (sd) => {
      let Op, d;
      if (ARMPTS[sd]) {
        let L = 64;
        for (;;) { [Op, d] = along(ARMPTS[sd], L); const n = [-d[1], d[0]]; const inner = Math.min(Math.abs(Op[0] + n[0] * 30), Math.abs(Op[0] - n[0] * 30)); if (inner >= 126 || L >= 110) break; L += 3; }
        const [Q] = along(ARMPTS[sd], L + 45); const qx = Q[0] - Op[0], qy = Q[1] - Op[1], ql = Math.hypot(qx, qy) || 1;
        d = [(d[0] + qx / ql) / 2, (d[1] + qy / ql) / 2]; const dl = Math.hypot(...d); d = [d[0] / dl, d[1] / dl];
      } else { d = [0.3 * sd, 1]; Op = [sd * 124, -600]; }
      const n = [-d[1], d[0]];
      let A = [Op[0] + n[0] * 32, Op[1] + n[1] * 32], B = [Op[0] - n[0] * 32, Op[1] - n[1] * 32];
      const S1 = [sd * 62, -702], S2 = [sd * 115, -590];
      if (Math.hypot(B[0] - S2[0], B[1] - S2[1]) > Math.hypot(A[0] - S2[0], A[1] - S2[1])) [A, B] = [B, A];
      return (k) => { k.moveTo(...S1); k.bezierCurveTo(S1[0] + sd * 24, S1[1] - 4, (S1[0] + A[0]) / 2, (S1[1] + A[1]) / 2 - 6, ...A); k.lineTo(...B); k.bezierCurveTo((B[0] + S2[0]) / 2, (B[1] + S2[1]) / 2, S2[0], S2[1] - 10, ...S2); k.lineTo(sd * 40, -640); k.closePath(); };
    };
    const ROBE = out === 'china' || out === 'stone' || out === 'greek' || out === 'inca' || out === 'medieval' || out === 'roman' || out === 'khmer' || out === 'mughal' || out === 'maya';
    const torso = ROBE ? robe : torso0;
    const parts = [torso, sleeve(-1), sleeve(1)];
    for (const pf of parts) { ctx.beginPath(); pf(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 2 * LW; ctx.lineJoin = 'round'; ctx.stroke(); }
    const g = ctx.createLinearGradient(-110, -700, 120, ROBE ? -230 : -380); g.addColorStop(0, rgb(hx(c.to).map((x) => Math.min(255, x * 1.16 + 12)))); g.addColorStop(0.5, c.to); g.addColorStop(1, rgb(dk(c.to, 0.62)));
    for (const pf of parts) { ctx.beginPath(); pf(ctx); ctx.fillStyle = g; ctx.fill(); }
    if (globalThis.ST) for (const pf of parts) globalThis.ST.backLit(ctx, pf, -702, -230, { a: 0.35, w: 14 });
    const nt = HY + HR - 40;
    const skin = (k) => { k.moveTo(-30, nt); k.lineTo(-30, -716); k.bezierCurveTo(-30, -704, -40, -702, -50, -702); k.bezierCurveTo(-40, -660, 40, -660, 50, -702); k.bezierCurveTo(40, -702, 30, -704, 30, -716); k.lineTo(30, nt); };
    ctx.beginPath(); skin(ctx); ctx.closePath(); const sg = ctx.createLinearGradient(-30, 0, 40, 0); sg.addColorStop(0, '#fff'); sg.addColorStop(1, '#D3D8E2'); ctx.fillStyle = sg; ctx.fill();
    ctx.beginPath(); skin(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW - 2; ctx.lineJoin = 'round'; ctx.stroke();
    if (out === 'china') {
      // soft folds in the skirt part of the robe
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = rgb(dk(c.to, 0.6)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-60, -96], [0, 0], [60, 96]]) { ctx.beginPath(); ctx.moveTo(x0, -385); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -226); ctx.stroke(); }
      ctx.restore();
      // crossed collar: one smooth band from the neck down to the belt, following the chest
      const band = (k) => { k.moveTo(-44, -690); k.bezierCurveTo(-20, -600, 40, -500, 92, -428); };
      ctx.lineCap = 'round'; ctx.beginPath(); band(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 40; ctx.stroke();
      ctx.beginPath(); band(ctx); ctx.strokeStyle = '#DCE6F2'; ctx.lineWidth = 24; ctx.stroke();
      // sash belt, slightly curved with the body
      const belt = (k) => { k.moveTo(-114, -432); k.quadraticCurveTo(0, -418, 114, -432); k.lineTo(112, -392); k.quadraticCurveTo(0, -378, -112, -392); k.closePath(); };
      ctx.beginPath(); belt(ctx); ctx.fillStyle = '#C8372D'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.stroke();
      ln0(ctx, [[30, -392], [44, -330]], 18, '#C8372D'); 
    }
    if (out === 'stone') {
      // Neolithic wool tunic: one flowing piece, soft folds, a rounded neckline and a twisted cord belt
      ctx.save(); ctx.globalAlpha = 0.33; ctx.strokeStyle = rgb(dk(c.to, 0.6)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-60, -98], [0, 4], [60, 98]]) { ctx.beginPath(); ctx.moveTo(x0, -385); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -226); ctx.stroke(); }
      ctx.restore();
      // ragged hem stitches
      ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 5; for (let x = -150; x <= 150; x += 30) { ctx.beginPath(); ctx.moveTo(x, -236 + Math.abs(x) * 0.05); ctx.lineTo(x + 6, -254 + Math.abs(x) * 0.05); ctx.stroke(); } ctx.restore();
      const cord = (k) => { k.moveTo(-114, -414); k.quadraticCurveTo(0, -398, 114, -414); };
      ctx.lineCap = 'round'; ctx.beginPath(); cord(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 30; ctx.stroke();
      ctx.beginPath(); cord(ctx); ctx.strokeStyle = '#C9A86A'; ctx.lineWidth = 16; ctx.stroke();
      ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 4; for (let x = -100; x <= 100; x += 22) { const y = -414 + 16 * (1 - (x / 114) ** 2) * 0.5 + 8; ctx.beginPath(); ctx.moveTo(x - 6, y - 7); ctx.lineTo(x + 6, y + 5); ctx.stroke(); } ctx.restore();
      ln0(ctx, [[34, -404], [40, -330]], 12, '#C9A86A'); ln0(ctx, [[50, -404], [62, -340]], 12, '#C9A86A');
    }
    if (out === 'greek') {
      // Greek chiton: cream linen with soft vertical folds, a blue key-pattern hem, a terracotta himation draped
      // from the left shoulder to the right hip, and a thin belt
      ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-70, -110], [-25, -34], [25, 34], [70, 110]]) { ctx.beginPath(); ctx.moveTo(x0, -400); ctx.quadraticCurveTo((x0 + x1) / 2 + 5, -310, x1, -228); ctx.stroke(); }
      ctx.restore();
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      ctx.beginPath(); ctx.moveTo(-190, -262); ctx.bezierCurveTo(-90, -238, 90, -238, 190, -262); ctx.lineTo(190, -200); ctx.lineTo(-190, -200); ctx.closePath(); ctx.fillStyle = '#2F5E9E'; ctx.fill();
      ctx.strokeStyle = '#E6DCC4'; ctx.lineWidth = 5; for (let x = -160; x <= 160; x += 34) { const y = -236 + Math.abs(x) * 0.02; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - 8); ctx.lineTo(x + 16, y - 8); ctx.lineTo(x + 16, y); ctx.lineTo(x + 8, y); ctx.stroke(); }
      const drape = (k) => { k.moveTo(-60, -706); k.bezierCurveTo(-130, -690, -40, -520, 40, -470); k.bezierCurveTo(90, -440, 130, -420, 130, -390); k.lineTo(130, -330); k.bezierCurveTo(60, -380, -40, -470, -116, -560); k.lineTo(-116, -680); k.closePath(); };
      ctx.beginPath(); drape(ctx); ctx.fillStyle = '#B5563A'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.globalAlpha = 0.3; ctx.strokeStyle = '#6E2E1C'; ctx.lineWidth = 6; for (const o of [0, 30]) { ctx.beginPath(); ctx.moveTo(-90 + o, -640 + o); ctx.bezierCurveTo(-60 + o, -560, 10 + o, -500, 90, -430 + o * 0.5); ctx.stroke(); }
      ctx.restore();
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'medieval') {
      // medieval mason (Paris, 1160s): slate-blue wool tunic to the knee with soft folds, a linen collar,
      // a leather belt with a pouch and a mason's square tucked in
      ctx.save(); ctx.globalAlpha = 0.32; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-64, -104], [-8, -10], [52, 92]]) { ctx.beginPath(); ctx.moveTo(x0, -392); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -228); ctx.stroke(); }
      ctx.restore();
      const collar = (k) => { k.moveTo(-58, -704); k.bezierCurveTo(-40, -650, 40, -650, 58, -704); k.lineTo(44, -712); k.bezierCurveTo(20, -676, -20, -676, -44, -712); k.closePath(); };
      ctx.beginPath(); collar(ctx); ctx.fillStyle = '#EDE3CC'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke();
      const belt = (k) => { k.moveTo(-112, -436); k.quadraticCurveTo(0, -420, 112, -436); k.lineTo(110, -402); k.quadraticCurveTo(0, -386, -110, -402); k.closePath(); };
      ctx.beginPath(); belt(ctx); ctx.fillStyle = '#6B4325'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-22, -432, 40, 34, 6); ctx.fillStyle = '#C9A24A'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.stroke();
      // pouch on the right hip
      ctx.beginPath(); ctx.moveTo(46, -398); ctx.quadraticCurveTo(44, -330, 76, -326); ctx.quadraticCurveTo(108, -330, 104, -400); ctx.closePath(); ctx.fillStyle = '#7C5131'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.stroke();
      // iron mason's square tucked into the belt on the left
      ctx.lineCap = 'round'; line(ctx, [[-70, -470], [-70, -360], [-20, -360]], 22); line(ctx, [[-70, -470], [-70, -360], [-20, -360]], 10, '#9AA0A8');
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'mughal') {
      // Mughal craftsman (17th century): cream cotton jama with soft folds, a saffron patka sash whose end hangs down the front
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      ctx.globalAlpha = 0.25; ctx.strokeStyle = rgb(dk(c.to, 0.5)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-80, -116], [0, -6], [84, 112]]) { ctx.beginPath(); ctx.moveTo(x0, -392); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -228); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -700); ctx.quadraticCurveTo(10, -600, 40, -460); ctx.stroke();
      ctx.restore();
      const sash = (k) => { k.moveTo(-112, -446); k.quadraticCurveTo(0, -430, 112, -446); k.lineTo(110, -406); k.quadraticCurveTo(0, -390, -110, -406); k.closePath(); };
      const end = (k) => { k.moveTo(-26, -410); k.lineTo(14, -410); k.lineTo(20, -250); k.lineTo(-30, -250); k.closePath(); };
      for (const pf of [end, sash]) { ctx.beginPath(); pf(ctx); ctx.fillStyle = '#E0922E'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); }
      ctx.fillStyle = '#B5361F'; ctx.fillRect(-29, -282, 47, 12);
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'maya') {
      // Maya worker (10th century): white cotton tunic with soft folds, a woven band with a turquoise/red step-fret
      // across the waist and the hem, a red cloth sash knotted at the side
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      ctx.globalAlpha = 0.25; ctx.strokeStyle = rgb(dk(c.to, 0.5)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-70, -108], [70, 108]]) { ctx.beginPath(); ctx.moveTo(x0, -392); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -228); ctx.stroke(); }
      ctx.globalAlpha = 1;
      const band = (y, h) => { ctx.fillStyle = '#2E8C8A'; ctx.fillRect(-220, y, 440, h); ctx.strokeStyle = '#C23B2E'; ctx.lineWidth = 6; ctx.lineJoin = 'miter'; ctx.beginPath();
        for (let x = -220; x < 220; x += 40) { ctx.moveTo(x + 4, y + h - 8); ctx.lineTo(x + 4, y + 8); ctx.lineTo(x + 24, y + 8); ctx.lineTo(x + 24, y + h - 16); ctx.lineTo(x + 14, y + h - 16); } ctx.stroke();
        ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-220, y); ctx.lineTo(220, y); ctx.moveTo(-220, y + h); ctx.lineTo(220, y + h); ctx.stroke(); };
      band(-448, 44); band(-282, 36);
      ctx.restore();
      const knot = (k) => { k.moveTo(70, -440); k.quadraticCurveTo(96, -380, 84, -300); k.lineTo(112, -306); k.quadraticCurveTo(116, -380, 96, -444); k.closePath(); };
      ctx.beginPath(); knot(ctx); ctx.fillStyle = '#B5361F'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'khmer') {
      // Khmer worker (12th century): plum cotton sampot-style tunic with soft folds, a red-and-white checked krama scarf
      // around the neck with one end over the chest, and a cloth sash
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      ctx.globalAlpha = 0.3; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-90, -120], [-10, -14], [80, 110]]) { ctx.beginPath(); ctx.moveTo(x0, -392); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -228); ctx.stroke(); }
      ctx.restore();
      const sash = (k) => { k.moveTo(-112, -440); k.quadraticCurveTo(0, -424, 112, -440); k.lineTo(110, -404); k.quadraticCurveTo(0, -388, -110, -404); k.closePath(); };
      ctx.beginPath(); sash(ctx); ctx.fillStyle = '#D9A441'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.stroke();
      const krama = (k) => { k.moveTo(-60, -712); k.bezierCurveTo(-40, -660, 40, -660, 60, -712); k.lineTo(48, -724); k.bezierCurveTo(20, -690, -20, -690, -48, -724); k.closePath(); };
      const tail = (k) => { k.moveTo(20, -680); k.lineTo(58, -680); k.quadraticCurveTo(70, -600, 62, -520); k.lineTo(26, -524); k.quadraticCurveTo(34, -600, 20, -680); k.closePath(); };
      for (const pf of [tail, krama]) { ctx.save(); ctx.beginPath(); pf(ctx); ctx.fillStyle = '#F2E6DA'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#C23B2E'; for (let x = -80; x < 90; x += 22) ctx.fillRect(x, -740, 9, 240); for (let y = -740; y < -500; y += 22) ctx.fillRect(-90, y, 190, 9); ctx.restore(); ctx.beginPath(); pf(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(); }
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'roman') {
      // Roman worker's tunica (1st century AD): rust-red wool to the knee, two darker clavi stripes from the shoulders,
      // soft folds and a plain leather belt (cingulum) with a bronze buckle
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      ctx.globalAlpha = 0.55; ctx.strokeStyle = '#6E2A1E'; ctx.lineWidth = 16; ctx.lineCap = 'butt';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 52, -716); ctx.quadraticCurveTo(sd * 60, -520, sd * 74, -230); ctx.stroke(); }
      ctx.globalAlpha = 0.3; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-96, -126], [-14, -16], [100, 124]]) { ctx.beginPath(); ctx.moveTo(x0, -392); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, -300, x1, -228); ctx.stroke(); }
      ctx.restore();
      const belt = (k) => { k.moveTo(-112, -436); k.quadraticCurveTo(0, -420, 112, -436); k.lineTo(110, -406); k.quadraticCurveTo(0, -390, -110, -406); k.closePath(); };
      ctx.beginPath(); belt(ctx); ctx.fillStyle = '#5E3B22'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-18, -434, 34, 30, 6); ctx.fillStyle = '#C99A44'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'belle') {
      // Paris ironworker, 1887: blue cotton work shirt (bleu de travail), brown waistcoat open at the front,
      // red neckerchief, a pencil behind... no: a folded rule in the waistcoat pocket
      const vest = (sd) => (k) => { k.moveTo(sd * 46, -700); k.bezierCurveTo(sd * 90, -700, sd * 112, -680, sd * 112, -636); k.bezierCurveTo(sd * 114, -540, sd * 110, -450, sd * 104, -384); k.lineTo(sd * 20, -384); k.lineTo(sd * 26, -520); k.lineTo(sd * 30, -660); k.closePath(); };
      for (const sd of [-1, 1]) { ctx.beginPath(); vest(sd)(ctx); const g2 = ctx.createLinearGradient(-110, -700, 110, -384); g2.addColorStop(0, '#8A6242'); g2.addColorStop(1, '#4E3320'); ctx.fillStyle = g2; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke(); }
      for (const y of [-600, -540, -480]) { ctx.beginPath(); ctx.arc(30, y, 7, 0, Math.PI * 2); ctx.fillStyle = '#C9A24A'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(-92, -560, 46, 10, 3); ctx.fillStyle = '#3A2414'; ctx.fill();
      ctx.lineCap = 'round'; line(ctx, [[-70, -580], [-70, -552]], 12); line(ctx, [[-70, -580], [-70, -552]], 6, '#E6D7A8');
      const scarf = (k) => { k.moveTo(-52, -704); k.bezierCurveTo(-36, -662, 36, -662, 52, -704); k.lineTo(40, -716); k.bezierCurveTo(20, -690, -20, -690, -40, -716); k.closePath(); };
      ctx.beginPath(); scarf(ctx); ctx.fillStyle = '#C23B2E'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -676); ctx.lineTo(-26, -626); ctx.lineTo(4, -634); ctx.closePath(); ctx.fillStyle = '#A9302A'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.stroke();
    }
    if (out === 'inca') {
      // Inca unku: a knee-length woven tunic in deep red with soft folds, a black-and-white checkerboard yoke at the neck
      // (the classic Inca key tunic) and a band of small tocapu squares across the waist
      ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = rgb(dk(c.to, 0.55)); ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const [x0, x1] of [[-62, -100], [62, 100]]) { ctx.beginPath(); ctx.moveTo(x0, -380); ctx.quadraticCurveTo((x0 + x1) / 2 + 5, -300, x1, -228); ctx.stroke(); }
      ctx.restore();
      ctx.save(); ctx.beginPath(); robe(ctx); ctx.clip();
      // checkerboard V-yoke
      const yoke = (k) => { k.moveTo(-120, -700); k.lineTo(120, -700); k.lineTo(0, -540); k.closePath(); };
      ctx.save(); ctx.beginPath(); yoke(ctx); ctx.clip();
      for (let yy = -710; yy < -530; yy += 30) for (let xx = -130; xx < 130; xx += 30) { ctx.fillStyle = ((xx + yy) / 30) % 2 ? '#F2EBDD' : '#1E1A1A'; ctx.fillRect(xx, yy, 30, 30); }
      ctx.restore();
      ctx.beginPath(); yoke(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.stroke();
      // tocapu band at the waist: little squares in gold, ochre and cream with simple marks
      const by = -440; ctx.fillStyle = '#E2B13C'; ctx.fillRect(-200, by, 400, 46);
      const TC = ['#F2EBDD', '#2E4D7A', '#E2B13C', '#1E1A1A'];
      for (let i = 0; i < 10; i++) { const x = -190 + i * 40; ctx.fillStyle = TC[i % 4]; ctx.fillRect(x, by + 6, 34, 34); ctx.strokeStyle = i % 4 === 3 ? '#E2B13C' : OL; ctx.lineWidth = 4; ctx.beginPath(); if (i % 2) { ctx.moveTo(x + 6, by + 23); ctx.lineTo(x + 28, by + 23); } else { ctx.rect(x + 11, by + 13, 12, 20); } ctx.stroke(); }
      ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-200, by); ctx.lineTo(200, by); ctx.moveTo(-200, by + 46); ctx.lineTo(200, by + 46); ctx.stroke();
      // zigzag hem
      ctx.strokeStyle = '#E2B13C'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -180; x <= 180; x += 24) { const y = -250 + Math.abs(x) * 0.03; ctx.lineTo(x, y + ((x / 24) % 2 ? 10 : -6)); } ctx.stroke();
      ctx.restore();
      ctx.beginPath(); robe(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
  }
  function ln0(ctx, pts, w, col) { line(ctx, pts, w + 22); line(ctx, pts, w, col); }
  function head(ctx) {
    ctx.beginPath(); ctx.arc(0, HY, HR, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(-70, HY - 80, 10, 10, HY + 10, HR * 1.12);
    g.addColorStop(0, '#fff'); g.addColorStop(0.45, rgb([0.97, 0.975, 0.985])); g.addColorStop(0.8, rgb([0.86, 0.88, 0.92])); g.addColorStop(1, rgb([0.74, 0.77, 0.83]));
    ctx.fillStyle = g; ctx.fill();
    if (globalThis.ST) globalThis.ST.headShade(ctx, 0, HY, HR);
    ctx.beginPath(); ctx.arc(0, HY, HR, 0, Math.PI * 2); ctx.strokeStyle = OL; ctx.lineWidth = LW + 2; ctx.stroke();
    for (const s of [-1, 1]) { const rg = ctx.createRadialGradient(s * 120, HY + 70, 2, s * 120, HY + 70, 55); rg.addColorStop(0, 'rgba(255,140,140,0.35)'); rg.addColorStop(1, 'rgba(255,140,140,0)'); ctx.beginPath(); ctx.arc(s * 120, HY + 70, 55, 0, Math.PI * 2); ctx.fillStyle = rg; ctx.fill(); }
  }
  // neutral face only (Ali's rule). blink: eyes become short lines.
  function face(ctx, blink, look = 0, mouth = 0) {
    const ey = HY + 5;
    for (const s of [-1, 1]) {
      const ex = s * 72 + look * 10;
      if (blink) line(ctx, [[ex - 30, ey + 12], [ex + 30, ey + 12]], 12);
      else { ctx.beginPath(); ctx.ellipse(ex, ey, 26, 42, 0, 0, Math.PI * 2); ctx.fillStyle = OL; ctx.fill(); ctx.beginPath(); ctx.arc(ex + 9, ey - 16, 8, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); }
      ctx.save(); ctx.translate(s * 72, ey - 72); ctx.beginPath(); ctx.moveTo(-40, 10); ctx.bezierCurveTo(-14, -2, 14, -2, 40, 10); ctx.strokeStyle = OL; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    }
    const my = HY + 95;
    if (mouth > 0.08) {
      // talking: a neutral open mouth whose height follows the voice (no smile, no frown)
      const h = 5 + 19 * Math.min(1, mouth), w = 42 - 4 * Math.min(1, mouth);
      ctx.beginPath(); ctx.ellipse(2, my + 18, w, h, 0, 0, Math.PI * 2); ctx.fillStyle = '#5A2A26'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(2, my + 18 + h * 0.9, w * 0.7, h * 0.55, 0, 0, Math.PI * 2); ctx.fillStyle = '#C96F6A'; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(2, my + 18, w, h, 0, 0, Math.PI * 2); ctx.strokeStyle = OL; ctx.lineWidth = 11; ctx.stroke();
      return;
    }
    ctx.beginPath(); ctx.moveTo(-42, my + 14); ctx.bezierCurveTo(-14, my + 24, 16, my + 24, 46, my + 12); ctx.strokeStyle = OL; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  }
  function hat(ctx, out) {
    if (out === 'stone') {
      // leather headband around the head
      const band = (k) => { k.moveTo(-HR - 20, HY - 170); k.quadraticCurveTo(0, HY - 100, HR + 20, HY - 170); };
      ctx.save(); ctx.beginPath(); ctx.arc(0, HY, HR + LW / 2 + 1, 0, Math.PI * 2); ctx.clip();
      ctx.lineCap = 'butt'; ctx.beginPath(); band(ctx); ctx.strokeStyle = OL; ctx.lineWidth = 50; ctx.stroke();
      ctx.beginPath(); band(ctx); ctx.strokeStyle = '#7A5230'; ctx.lineWidth = 30; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(0, HY, HR, 0, Math.PI * 2); ctx.strokeStyle = OL; ctx.lineWidth = LW + 2; ctx.stroke();
    }
    if (out === 'maya') {
      // white cloth headband with a turquoise bead at the front
      ctx.save(); ctx.beginPath(); ctx.arc(0, HY, HR, 0, Math.PI * 2); ctx.clip();
      ctx.beginPath(); ctx.moveTo(-HR - 10, HY - 118); ctx.quadraticCurveTo(0, HY - 86, HR + 10, HY - 118); ctx.lineWidth = 46; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 32; ctx.strokeStyle = '#F4EEDD'; ctx.stroke();
      ctx.restore(); ctx.beginPath(); ctx.arc(0, HY, HR, 0, Math.PI * 2); ctx.strokeStyle = OL; ctx.lineWidth = LW + 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(30, HY - 100, 20, 0, Math.PI * 2); ctx.fillStyle = '#2EA6A0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
    }
    if (out === 'mughal') {
      // saffron turban wrapped around the top of the head, wraps shown as curved bands
      const tb = (k) => { k.moveTo(-HR - 6, HY - 100); k.bezierCurveTo(-HR - 14, HY - 340, HR + 14, HY - 340, HR + 6, HY - 100); k.bezierCurveTo(HR * 0.5, HY - 140, -HR * 0.5, HY - 140, -HR - 6, HY - 100); k.closePath(); };
      ctx.beginPath(); tb(ctx); const g = ctx.createLinearGradient(-HR, HY - 300, HR, HY - 100); g.addColorStop(0, '#F2B04A'); g.addColorStop(1, '#C9782A'); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); tb(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(120,60,20,0.5)'; ctx.lineWidth = 6;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-HR - 10, HY - 130 - k * 36); ctx.quadraticCurveTo(0, HY - 170 - k * 30, HR + 10, HY - 150 - k * 30); ctx.stroke(); } ctx.restore();
      ctx.beginPath(); tb(ctx); ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (out === 'belle') {
      // flat cap (casquette) on the top of the head, short brim to the front-right
      const cap = (k) => { k.moveTo(-HR + 4, HY - 64); k.bezierCurveTo(-HR + 4, HY - 210, HR - 4, HY - 210, HR + 6, HY - 70); k.bezierCurveTo(HR * 0.4, HY - 100, -HR * 0.4, HY - 100, -HR + 4, HY - 64); k.closePath(); };
      ctx.beginPath(); cap(ctx); const g = ctx.createLinearGradient(-HR, HY - 200, HR, HY - 70); g.addColorStop(0, '#5B5E66'); g.addColorStop(1, '#2E3036'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(HR * 0.1, HY - 82); ctx.quadraticCurveTo(HR + 40, HY - 92, HR + 46, HY - 62); ctx.quadraticCurveTo(HR * 0.6, HY - 58, HR * 0.1, HY - 70); ctx.closePath(); ctx.fillStyle = '#26282D'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.stroke();
    }
    if (out === 'medieval') {
      // soft brown felt cap sitting on the top of the head (follows the skull, never floats)
      const cap = (k) => { k.moveTo(-HR + 6, HY - 70); k.bezierCurveTo(-HR + 10, HY - 250, HR - 10, HY - 250, HR - 6, HY - 70); k.bezierCurveTo(HR * 0.5, HY - 112, -HR * 0.5, HY - 112, -HR + 6, HY - 70); k.closePath(); };
      ctx.beginPath(); cap(ctx); const g = ctx.createLinearGradient(-HR, HY - 230, HR, HY - 70); g.addColorStop(0, '#9A6E45'); g.addColorStop(1, '#5E3F24'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-HR + 20, HY - 96); ctx.bezierCurveTo(-HR * 0.4, HY - 128, HR * 0.4, HY - 128, HR - 20, HY - 96); ctx.strokeStyle = 'rgba(40,25,15,0.45)'; ctx.lineWidth = 9; ctx.stroke();
    }
    if (out === 'china') {
      shape(ctx, polyP([[-340, HY - 150], [0, HY - 420], [340, HY - 150], [305, HY - 124], [-305, HY - 124]]), '#E3C16F', LW);
      for (let k = 1; k < 6; k++) line(ctx, [[0, HY - 412], [-340 + k * 113, HY - 146]], 5, '#B8913F');
    }
  }
  // o: {x, y (feet), s (scale: 1 = 1300px tall), pose, pose2, k (blend 0..1), t, step (walk 0..1), flip, out, blink, look, prop(ctx, hands)}
  function draw(ctx, o) {
    const t = o.t || 0, out = o.out || 'china';
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * o.s, o.s);
    if (o.rot) ctx.rotate(o.rot);
    // soft contact shadow
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, 10, 230, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const bob = o.step ? -Math.abs(Math.sin(t * Math.PI * 1.5)) * 14 * o.step : Math.sin(t * 2.1) * 4;
    legs(ctx, o.step || 0, t);
    ctx.save(); ctx.translate(0, -LEG + bob);
    const hands = {};
    for (const side of [-1, 1]) {
      const tgt = (tt) => {
        if (o.arms) return o.arms(side, tt);
        if (!o.pose2) return armTarget(o.pose || 'down', side, tt);
        const A = armTarget(o.pose, side, tt), B = armTarget(o.pose2, side, tt), k = o.k;
        return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, k > 0.5 ? B[3] : A[3]];
      };
      hands[side] = ropeArm(ctx, side, tgt, t);
    }
    body(ctx, out); ctx.save(); if (o.tilt) { ctx.translate(0, -716); ctx.rotate(o.tilt); ctx.translate(0, 716); } head(ctx); face(ctx, o.blink, o.look || 0, o.mouth || 0); hat(ctx, out); ctx.restore();
    if (o.prop) o.prop(ctx, hands);
    ctx.restore(); ctx.restore();
  }
  const Karim = { draw, HEIGHT: 1300 };
  globalThis.Karim = Karim;
})();
