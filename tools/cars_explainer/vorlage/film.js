// THE FILM: How Cars Work, part 15 (hybrid), in the fixed explainer look. Pure function of t.
// Technical scenes: navy blueprint. Story scenes: cream storybook. Events come from score.js.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, SCENES, WIPE } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const io = ease.inOutCubic;
  const tw = (t, t0, dur, e = io) => e(clamp((t - t0) / dur)); // 0..1 eased progress

  const BP = { bg: '#0F1640', grid: '#1C2A6B', line: '#E8ECFF', acc: '#E0645A', dim: 'rgba(232,236,255,0.45)' };
  const SB = { paper: '#F3EBD9', s1: '#C9D6E0', s2: '#F2D9B8', s3: '#D6E8D0', wood: '#7A5A3A', red: '#E5523F', ink: '#3B2A1E' };
  const MONO = 'JetBrains Mono';
  const V = H > W; // 9:16: every scene is re-staged for the phone inside G.SAFE (same look, same timing)

  // ---------- shared helpers ----------
  const mono = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: MONO, weight: 700, boil: 0, ...o });
  function crisp(ctx, fn, { stroke = BP.line, lw = 3, fill = null, dash = null, alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.beginPath(); fn(ctx);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  }
  const box = (ctx, x, y, w, h, r, o) => crisp(ctx, (c) => c.roundRect(x, y, w, h, r), o);
  const arrowHead = (ctx, x, y, ang, s, col) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s, -s * 0.55); ctx.lineTo(-s, s * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
  };

  // blueprint background: navy + grid (cached)
  function blueprint(ctx) {
    const c = Studio.cache('blueprint', (cx) => {
      cx.fillStyle = BP.bg; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = BP.grid;
      for (let x = 0; x <= W; x += 40) { cx.lineWidth = x % 200 === 0 ? 2.5 : 1; cx.beginPath(); cx.moveTo(x + 0.5, 0); cx.lineTo(x + 0.5, H); cx.stroke(); }
      for (let y = 0; y <= H; y += 40) { cx.lineWidth = y % 200 === 0 ? 2.5 : 1; cx.beginPath(); cx.moveTo(0, y + 0.5); cx.lineTo(W, y + 0.5); cx.stroke(); }
    }, { variants: 1 });
    ctx.drawImage(c, 0, 0, W, H);
  }
  // storybook background: cream paper with soft pastel diagonal stripes (cached)
  function storybook(ctx) {
    const c = Studio.cache('storybook', (cx) => {
      cx.fillStyle = SB.paper; cx.fillRect(0, 0, W, H);
      const cols = [SB.s1, SB.s2, SB.s3];
      cx.save(); cx.globalAlpha = 0.55;
      for (let i = -20, k = 0; i < 40; i++, k++) {
        const x = i * 120;
        cx.fillStyle = cols[((k % 3) + 3) % 3];
        cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 60, 0); cx.lineTo(x + 60 - H * 0.6, H); cx.lineTo(x - H * 0.6, H); cx.closePath(); cx.fill();
      }
      cx.restore();
    }, { variants: 1 });
    ctx.drawImage(c, 0, 0, W, H);
  }

  // title top left, progress badge top right
  function chrome(ctx, sc, t) {
    const tech = sc.kind === 'tech';
    const u = clamp((t - sc.t0) / (sc.t1 - sc.t0));
    const col = tech ? BP.line : SB.ink, acc = tech ? BP.acc : SB.red;
    const x = V ? 70 : 96, y = V ? 300 : 104;
    mono(ctx, sc.title, x, y, { size: 38, color: col, weight: 700 });
    const tw0 = G.measure(ctx, sc.title, 38, MONO, 700);
    ctx.fillStyle = acc; ctx.fillRect(x, y + 16, Math.min(tw0, 70), 5);
    if (S.SERIES) mono(ctx, S.SERIES, x, y + 54, { size: 22, color: tech ? BP.dim : 'rgba(59,42,30,0.6)', weight: 400 });
    // badge
    const bx = V ? W - 200 : W - 116, by = V ? 285 : 92, r = 42;
    ctx.save();
    ctx.fillStyle = tech ? 'rgba(15,22,64,0.9)' : 'rgba(243,235,217,0.95)';
    ctx.beginPath(); ctx.arc(bx, by, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.strokeStyle = tech ? BP.grid : SB.s1; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = acc; ctx.beginPath(); ctx.arc(bx, by, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, u) * Math.PI * 2); ctx.stroke();
    ctx.restore();
    mono(ctx, `${sc.i + 1}/${SCENES.length}`, bx, by + 9, { size: 26, color: col, align: 'center' });
  }



  // ---------- shared actors ----------
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const label = (ctx, str, x, y, { size = 26, col = SB.ink, bg = 'rgba(255,253,246,0.92)', align = 'center', alpha = 1 } = {}) => {
    if (alpha <= 0.01) return;
    const w = G.measure(ctx, str, size, MONO, 700), x0 = align === 'center' ? x - w / 2 : x;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = bg; ctx.fillRect(x0 - 10, y - size, w + 20, size + 12); ctx.restore();
    mono(ctx, str, x, y, { size, color: col, align, alpha });
  };
  const tlabel = (ctx, str, x, y, o = {}) => label(ctx, str, x, y, { col: BP.line, bg: 'rgba(15,22,64,0.92)', ...o });
  const COPPER = '#D9A06B', STEEL = '#B9C4CF', GREEN = '#9DBF94';

  // a car in blueprint lines (side view), wheels turn with `roll` (radians)
  function carTech(ctx, x, y, s, roll = 0, { hot = null } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    crisp(ctx, (c) => { c.moveTo(-230, -40); c.lineTo(-215, -95); c.lineTo(-120, -105); c.lineTo(-60, -170); c.lineTo(90, -170); c.lineTo(160, -105); c.lineTo(225, -95); c.lineTo(240, -40); c.closePath(); }, { lw: 3.5, fill: 'rgba(232,236,255,0.06)' });
    crisp(ctx, (c) => { c.moveTo(-45, -155); c.lineTo(10, -155); c.lineTo(10, -108); c.lineTo(-95, -108); c.closePath(); c.moveTo(25, -155); c.lineTo(80, -155); c.lineTo(135, -108); c.lineTo(25, -108); c.closePath(); }, { lw: 2.5, stroke: BP.dim });
    if (hot) crisp(ctx, (c) => c.roundRect(-225, -95, 95, 50, 6), { stroke: hot, lw: 3, fill: 'rgba(224,100,90,0.15)' });
    for (const wx of [-150, 155]) {
      crisp(ctx, (c) => c.arc(wx, -35, 45, 0, Math.PI * 2), { lw: 3.5, fill: BP.bg });
      crisp(ctx, (c) => { for (let k = 0; k < 3; k++) { const a = roll + (k * Math.PI * 2) / 3; c.moveTo(wx, -35); c.lineTo(wx + Math.cos(a) * 40, -35 + Math.sin(a) * 40); } }, { lw: 2.5, stroke: BP.dim });
    }
    ctx.restore();
  }
  // a storybook car (side view)
  function carStory(ctx, x, y, s, t, roll = 0, { brakeLight = 0, seed = 700, body = SB.s1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.poly(ctx, [[-240, -40], [-225, -100], [-120, -112], [-60, -180], [95, -180], [165, -112], [235, -100], [250, -40]], { fill: body, seed, lw: 4.5, hatch: { color: 'rgba(0,0,0,0.08)', gap: 10 } });
    G.poly(ctx, [[-45, -162], [10, -162], [10, -116], [-95, -116]], { fill: '#FFFDF6', seed: seed + 1, lw: 3 });
    G.poly(ctx, [[25, -162], [85, -162], [140, -116], [25, -116]], { fill: '#FFFDF6', seed: seed + 2, lw: 3 });
    G.ellipse(ctx, 228, -78, 12, 10, { fill: '#F7C56B', seed: seed + 3, lw: 3 });
    if (brakeLight > 0.02) { ctx.fillStyle = `rgba(229,82,63,${brakeLight})`; ctx.beginPath(); ctx.arc(-232, -80, 22, 0, Math.PI * 2); ctx.fill(); }
    G.ellipse(ctx, -232, -80, 10, 12, { fill: SB.red, seed: seed + 4, lw: 3 });
    for (const wx of [-150, 160]) {
      G.ellipse(ctx, wx, -35, 48, 48, { fill: '#4A4038', seed: seed + 5 + wx, lw: 4 });
      G.ellipse(ctx, wx, -35, 22, 22, { fill: STEEL, seed: seed + 7 + wx, lw: 3 });
      ctx.strokeStyle = SB.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx, -35); ctx.lineTo(wx + Math.cos(roll) * 20, -35 + Math.sin(roll) * 20); ctx.stroke();
    }
    ctx.restore();
  }
  // characters: petrol engine block, electric motor, battery (storybook, with faces)
  const face = (ctx, x, y, s, { eyes = 'dot', mouth = 0 } = {}) => {
    ctx.fillStyle = SB.ink; ctx.strokeStyle = SB.ink; ctx.lineWidth = 3.5 * s;
    if (eyes === 'happy') for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(x + k * 14 * s, y, 7 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (eyes === 'sleep') for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * 14 * s - 7 * s, y); ctx.lineTo(x + k * 14 * s + 7 * s, y); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x - 14 * s, y, 4.5 * s, 0, Math.PI * 2); ctx.arc(x + 14 * s, y, 4.5 * s, 0, Math.PI * 2); ctx.fill(); }
    if (mouth > 0) { ctx.beginPath(); ctx.ellipse(x, y + 18 * s, 8 * s, 6 * s * mouth, 0, 0, Math.PI * 2); ctx.fillStyle = '#7A3A2E'; ctx.fill(); }
  };
  function engineChar(ctx, x, y, s, t, { run = 0, eyes = 'dot' } = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 14) * 3 * run); ctx.scale(s, s);
    for (let k = 0; k < 3; k++) { const up = run * Math.max(0, Math.sin(t * 14 + k * 2)) * 14; G.rrect(ctx, -60 + k * 42, -110 - up, 34, 40, 6, { fill: STEEL, seed: 720 + k, lw: 3 }); }
    G.rrect(ctx, -75, -80, 150, 110, 14, { fill: '#8FA3B8', seed: 725, lw: 4.5, hatch: { color: 'rgba(0,0,0,0.12)', gap: 8 } });
    face(ctx, 0, -35, 1, { eyes, mouth: run > 0.5 ? 0.8 : 0 });
    ctx.restore();
  }
  function motorChar(ctx, x, y, s, t, { spin = 0, eyes = 'dot' } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.ellipse(ctx, 0, -50, 62, 62, { fill: COPPER, seed: 730, lw: 4.5, hatch: { color: 'rgba(0,0,0,0.12)', gap: 8 } });
    ctx.save(); ctx.translate(0, -50); ctx.rotate(t * spin * 6); ctx.strokeStyle = 'rgba(59,42,30,0.6)'; ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.arc(0, 0, 50, -0.2, 0.2); ctx.stroke(); } ctx.restore();
    face(ctx, 0, -55, 0.9, { eyes });
    ctx.restore();
  }
  function batteryChar(ctx, x, y, s, level, { eyes = 'dot' } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -70, -110, 140, 110, 12, { fill: '#FFFDF6', seed: 740, lw: 4.5 });
    G.rrect(ctx, -22, -124, 44, 16, 4, { fill: STEEL, seed: 741, lw: 3 });
    ctx.fillStyle = GREEN; ctx.fillRect(-62, -8 - 94 * level, 124, 94 * level);
    face(ctx, 0, -62, 0.9, { eyes });
    ctx.restore();
  }
  const spark = (ctx, x, y, r, col = '#F7C56B') => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = SB.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r); ctx.lineTo(r * 0.5, -r * 0.1); ctx.lineTo(0, -r * 0.1); ctx.lineTo(r * 0.3, r); ctx.lineTo(-r * 0.5, r * 0.1); ctx.lineTo(0, r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  // energy dots flowing along a polyline (tech)
  function flow(ctx, pts, t, { col = BP.acc, n = 6, speed = 0.6, dir = 1, alpha = 1 } = {}) {
    const L = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    crisp(ctx, (c) => { c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); }, { stroke: col, lw: 3, alpha: 0.5 * alpha });
    for (let k = 0; k < n; k++) {
      let u = ((t * speed + k / n) % 1); if (dir < 0) u = 1 - u;
      let d = u * tot, i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
      const f = d / L[i], x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
      ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  const road = (ctx, y, t, speed) => { crisp(ctx, (c) => { c.moveTo(0, y); c.lineTo(W, y); }, { lw: 3 }); for (let k = 0; k < 8; k++) { const x = ((k * 180 - t * speed) % 1440 + 1440) % 1440 - 180; crisp(ctx, (c) => { c.moveTo(x, y + 40); c.lineTo(x + 90, y + 40); }, { lw: 3, stroke: BP.dim }); } };

  // ======================= 1: silent at the light (tech) =======================
  function sceneLight(ctx, t) {
    const L = S.light, t0 = S.SCENES[0].t0;
    blueprint(ctx);
    const gy = 1180;
    road(ctx, gy, Math.min(t, L.stop) - t0, 300 * (1 - tw(t, t0, L.stop - t0)));
    // traffic light
    crisp(ctx, (c) => { c.moveTo(900, gy); c.lineTo(900, 820); }, { lw: 3.5 });
    box(ctx, 860, 640, 80, 190, 14, { lw: 3.5, fill: BP.bg });
    const red = t >= L.red;
    [[0, BP.acc], [1, '#F7C56B'], [2, '#8FD19E']].forEach(([k, col]) => crisp(ctx, (c) => c.arc(900, 680 + k * 55, 20, 0, Math.PI * 2), { lw: 2.5, stroke: BP.dim, fill: (red ? k === 0 : k === 2) ? col : null }));
    // the car rolls in and stops
    const k = tw(t, t0, L.stop - t0, ease.outCubic);
    const x = lerp(140, 470, k);
    carTech(ctx, x, gy, 1.2, k * 7, { hot: t >= L.off ? null : BP.acc });
    tlabel(ctx, 'engine', x - 212, gy - 155, { size: 22, alpha: 1 });
    // rpm counter: 2,400 -> 800 idle -> 0 (engine off)
    const rpm = t < L.stop ? lerp(2400, 800, k) : t < L.off ? 800 + Math.sin(t * 30) * 20 : 800 * (1 - tw(t, L.off, 0.5));
    mono(ctx, num(rpm), 540, 520, { size: 120, color: t >= L.off ? BP.acc : BP.line, align: 'center' });
    mono(ctx, 'engine rpm', 540, 580, { size: 30, color: BP.dim, align: 'center' });
    const off = t < L.off ? 0 : tw(t, L.off, 0.35, ease.outBack);
    if (off > 0.001) { ctx.save(); ctx.translate(540, 700); ctx.scale(off, off); box(ctx, -160, -42, 320, 84, 42, { stroke: BP.acc, lw: 4, fill: 'rgba(224,100,90,0.15)' }); mono(ctx, 'engine off', 0, 12, { size: 34, color: BP.line, align: 'center' }); ctx.restore(); }
  }

  // ======================= 2: two hearts (story) =======================
  function sceneHearts(ctx, t) {
    const H2 = S.hearts;
    storybook(ctx);
    carStory(ctx, 540, 1240, 1.9, t, 0, { seed: 700 });
    // the open "x-ray" under the bonnet
    G.rrect(ctx, 110, 560, 860, 420, 30, { fill: 'rgba(255,253,246,0.9)', seed: 760, lw: 4 });
    const items = [[H2.engine, 260, 860, 'petrol engine'], [H2.motor, 560, 860, 'electric motor'], [H2.battery, 820, 860, 'battery']];
    items.forEach(([ts, x, y, name], i) => {
      const p = t < ts ? 0 : tw(t, ts, 0.4, ease.outBack);
      if (p <= 0.001) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.translate(-x, -y);
      if (i === 0) engineChar(ctx, x, y, 1, t, { run: 0.3, eyes: 'happy' });
      if (i === 1) motorChar(ctx, x, y, 1, t, { spin: 0.3, eyes: 'happy' });
      if (i === 2) batteryChar(ctx, x, y, 0.9, 0.6, { eyes: 'happy' });
      ctx.restore();
      label(ctx, name, x, y + 60, { size: 24, alpha: p });
    });
    if (t > H2.motor) { // a heart between them
      const hb = 1 + 0.15 * Math.abs(Math.sin(t * 5));
      ctx.save(); ctx.translate(410, 680); ctx.scale(hb, hb); ctx.fillStyle = SB.red; ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -6, -14, -30, 0, -14); ctx.bezierCurveTo(14, -30, 30, -6, 0, 14); ctx.fill(); ctx.restore();
    }
    Ch.claude(ctx, { x: 160, y: 1470, s: 0.4, eyes: t > H2.battery ? 'happy' : 'wide', look: 0.6, lookY: -0.5, armL: 0.3, armR: t > H2.battery ? 1.3 : 0.4, blush: 0.5 });
  }

  // ======================= 3: pulling away (tech) =======================
  function scenePull(ctx, t) {
    const P = S.pull;
    blueprint(ctx);
    const B = [230, 820], M = [540, 820], Wh = [850, 820], E = [540, 1120];
    box(ctx, B[0] - 100, B[1] - 70, 200, 140, 14, { lw: 3.5 });
    crisp(ctx, (c) => c.rect(B[0] - 80, B[1] - 50, 160 * lerp(0.7, 0.55, tw(t, P.go, P.end - P.go)), 100), { stroke: null, fill: 'rgba(143,209,158,0.45)' });
    mono(ctx, 'battery', B[0], B[1] + 110, { size: 24, color: BP.line, align: 'center' });
    crisp(ctx, (c) => c.arc(M[0], M[1], 80, 0, Math.PI * 2), { lw: 3.5 });
    crisp(ctx, (c) => { for (let k = 0; k < 4; k++) { const a = t * 6 * (t > P.go ? 1 : 0) + (k * Math.PI) / 2; c.moveTo(M[0], M[1]); c.lineTo(M[0] + Math.cos(a) * 65, M[1] + Math.sin(a) * 65); } }, { lw: 2.5, stroke: BP.dim });
    mono(ctx, 'motor', M[0], M[1] + 120, { size: 24, color: BP.line, align: 'center' });
    crisp(ctx, (c) => c.arc(Wh[0], Wh[1], 90, 0, Math.PI * 2), { lw: 3.5 });
    crisp(ctx, (c) => { for (let k = 0; k < 3; k++) { const a = (t - P.go) * 5 * (t > P.go ? 1 : 0) + (k * Math.PI * 2) / 3; c.moveTo(Wh[0], Wh[1]); c.lineTo(Wh[0] + Math.cos(a) * 80, Wh[1] + Math.sin(a) * 80); } }, { lw: 2.5, stroke: BP.dim });
    mono(ctx, 'wheels', Wh[0], Wh[1] + 130, { size: 24, color: BP.line, align: 'center' });
    // the engine waits, switched off
    box(ctx, E[0] - 110, E[1] - 60, 220, 120, 14, { lw: 2.5, stroke: BP.dim, dash: [10, 8] });
    mono(ctx, 'engine: off', E[0], E[1] + 10, { size: 26, color: BP.dim, align: 'center' });
    if (t > P.go) { const a = tw(t, P.go, 0.4); flow(ctx, [[B[0] + 100, B[1]], [M[0] - 80, M[1]]], t, { alpha: a }); flow(ctx, [[M[0] + 80, M[1]], [Wh[0] - 90, Wh[1]]], t, { alpha: a }); }
    const mph = 20 * tw(t, P.go, P.end - P.go, ease.inOutQuad);
    mono(ctx, `${Math.round(mph)}`, 540, 520, { size: 120, color: BP.acc, align: 'center' });
    mono(ctx, 'mph, on electricity', 540, 580, { size: 30, color: BP.line, align: 'center' });
  }

  // ======================= 4: on the highway (story) =======================
  function sceneCruise(ctx, t) {
    const C = S.cruise;
    storybook(ctx);
    const gy = 1290;
    G.rrect(ctx, -20, gy, W + 40, 120, 0, { fill: '#BFB3A3', seed: 800, lw: 4 });
    for (let k = 0; k < 8; k++) { const x = ((k * 200 - t * 500) % 1600 + 1600) % 1600 - 200; ctx.fillStyle = '#FFFDF6'; ctx.fillRect(x, gy + 55, 100, 12); }
    carStory(ctx, 540, gy, 1.2, t, t * 12, { seed: 810 });
    // speed lines
    for (let k = 0; k < 4; k++) G.line(ctx, [[150 - k * 20, gy - 160 + k * 30], [40 - k * 20, gy - 160 + k * 30]], { color: 'rgba(59,42,30,0.5)', lw: 4, seed: 820 + k });
    // the two hearts above: engine works, motor naps
    const on = t >= C.on;
    engineChar(ctx, 320, 900, 1.1, t, { run: on ? 1 : 0, eyes: on ? 'happy' : 'dot' });
    label(ctx, on ? 'engine: working' : 'engine', 320, 960, { size: 24 });
    const nap = t >= C.nap;
    motorChar(ctx, 760, 900, 1.0, t, { spin: nap ? 0 : 0.5, eyes: nap ? 'sleep' : 'dot' });
    label(ctx, nap ? 'motor: resting' : 'motor', 760, 960, { size: 24 });
    if (nap) for (let k = 0; k < 3; k++) { const a = ((t - C.nap) * 0.6 + k / 3) % 1; mono(ctx, 'z', 820 + a * 60, 780 - a * 120, { size: 30 + k * 6, color: SB.ink, alpha: 1 - a }); }
    for (const p of C.puffs) { const a = t - p; if (a > 0 && a < 1.2) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - a / 1.2)})`; ctx.beginPath(); ctx.arc(290 - a * 60, 760 - a * 90, 18 + a * 20, 0, Math.PI * 2); ctx.fill(); } }
    if (t > C.puffs[0]) label(ctx, 'most efficient at steady speed', 540, 560, { size: 26, alpha: tw(t, C.puffs[0], 0.4) });
  }

  // ======================= 5: full power (tech) =======================
  function gear(ctx, x, y, r, teeth, rot, col = BP.line, lw = 3) {
    crisp(ctx, (c) => { for (let k = 0; k <= teeth * 2; k++) { const a = rot + (k / (teeth * 2)) * Math.PI * 2, rr = r + (k % 2 ? 0 : 12); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }, { stroke: col, lw });
  }
  function sceneSplit(ctx, t) {
    const P = S.split;
    blueprint(ctx);
    const cx = 540, cy = 900, sp = 0.6 + 1.6 * tw(t, P.both, 0.8);
    // ring (wheels), planets on carrier (engine), sun (motor)
    crisp(ctx, (c) => c.arc(cx, cy, 300, 0, Math.PI * 2), { lw: 3.5 });
    gear(ctx, cx, cy, 270, 36, -t * 0.4 * sp, BP.line, 2.5);
    for (let k = 0; k < 4; k++) { const a = t * 0.5 * sp + (k * Math.PI) / 2; gear(ctx, cx + Math.cos(a) * 170, cy + Math.sin(a) * 170, 72, 9, -t * 1.6 * sp, t >= P.engine ? BP.line : BP.dim, 3); }
    gear(ctx, cx, cy, 72, 9, t * 1.6 * sp, t >= P.motor ? BP.acc : BP.dim, 3.5);
    tlabel(ctx, 'sun gear = motor', cx, cy + 8, { size: 22, col: t >= P.motor ? BP.acc : BP.dim });
    tlabel(ctx, 'planets = engine', cx + 220, cy - 240, { size: 22 });
    tlabel(ctx, 'ring = wheels', cx - 200, cy + 350, { size: 22 });
    const pe = t < P.engine ? 0 : tw(t, P.engine, 0.4), pm = t < P.motor ? 0 : tw(t, P.motor, 0.4);
    if (pe) { crisp(ctx, (c) => { c.moveTo(120, 520); c.lineTo(120 + 220 * pe, 520 + 160 * pe); }, { stroke: BP.line, lw: 5 }); mono(ctx, 'engine', 120, 500, { size: 28, color: BP.line }); }
    if (pm) { crisp(ctx, (c) => { c.moveTo(960, 520); c.lineTo(960 - 300 * pm, 520 + 300 * pm); }, { stroke: BP.acc, lw: 5 }); mono(ctx, 'motor', 960, 500, { size: 28, color: BP.acc, align: 'right' }); }
    const b = t < P.both ? 0 : tw(t, P.both, 0.35, ease.outBack);
    if (b > 0.001) { ctx.save(); ctx.translate(cx, 1300); ctx.scale(b, b); box(ctx, -190, -42, 380, 84, 42, { stroke: BP.acc, lw: 4, fill: 'rgba(224,100,90,0.15)' }); mono(ctx, 'both push', 0, 12, { size: 34, color: BP.line, align: 'center' }); ctx.restore(); }
  }

  // ======================= 6: braking (story) =======================
  function sceneBrake(ctx, t) {
    const B = S.brake;
    storybook(ctx);
    const gy = 1290;
    G.rrect(ctx, -20, gy, W + 40, 120, 0, { fill: '#BFB3A3', seed: 840, lw: 4 });
    const slow = tw(t, B.on, B.sparks[5] - B.on);
    carStory(ctx, 540, gy, 1.2, t, t * 12 * (1 - slow), { seed: 850, brakeLight: t >= B.on ? 0.8 : 0 });
    // the motor turns backwards, sparks fly to the battery
    motorChar(ctx, 330, 880, 1.0, t, { spin: t >= B.on ? -1 : 0, eyes: t >= B.on ? 'happy' : 'dot' });
    label(ctx, 'motor = generator', 330, 940, { size: 24, alpha: tw(t, B.on, 0.4) });
    const lvl = 0.35 + 0.5 * B.sparks.filter((s) => t >= s).length / B.sparks.length;
    batteryChar(ctx, 770, 900, 1.0, lvl, { eyes: lvl > 0.7 ? 'happy' : 'dot' });
    label(ctx, 'battery', 770, 960, { size: 24 });
    for (const s of B.sparks) { const a = (t - (s - 0.5)) / 0.5; if (a > 0 && a < 1) spark(ctx, lerp(400, 720, io(a)), lerp(820, 830, a) - Math.sin(Math.PI * a) * 160, 26); }
    Ch.claude(ctx, { x: 920, y: 1460, s: 0.4, eyes: 'happy', look: -0.6, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: regenerative braking (tech) =======================
  function sceneRegen(ctx, t) {
    const R = S.regen;
    blueprint(ctx);
    const Wh = [230, 900], M = [540, 900], B = [850, 900];
    crisp(ctx, (c) => c.arc(Wh[0], Wh[1], 90, 0, Math.PI * 2), { lw: 3.5 });
    mono(ctx, 'wheels', Wh[0], Wh[1] + 130, { size: 24, color: BP.line, align: 'center' });
    crisp(ctx, (c) => c.arc(M[0], M[1], 80, 0, Math.PI * 2), { lw: 3.5 });
    crisp(ctx, (c) => { for (let k = 0; k < 4; k++) { const a = -t * 6 + (k * Math.PI) / 2; c.moveTo(M[0], M[1]); c.lineTo(M[0] + Math.cos(a) * 65, M[1] + Math.sin(a) * 65); } }, { lw: 2.5, stroke: BP.dim });
    mono(ctx, 'generator', M[0], M[1] + 120, { size: 24, color: BP.line, align: 'center' });
    box(ctx, B[0] - 100, B[1] - 70, 200, 140, 14, { lw: 3.5 });
    const pct = lerp(40, 58, R.ticks.filter((x) => t >= x).length / R.ticks.length);
    crisp(ctx, (c) => c.rect(B[0] - 80, B[1] - 50, 160 * pct / 100, 100), { stroke: null, fill: 'rgba(143,209,158,0.5)' });
    mono(ctx, 'battery', B[0], B[1] + 110, { size: 24, color: BP.line, align: 'center' });
    if (t > R.start) { const a = tw(t, R.start, 0.4); flow(ctx, [[Wh[0] + 90, Wh[1]], [M[0] - 80, M[1]]], t, { alpha: a }); flow(ctx, [[M[0] + 80, M[1]], [B[0] - 100, B[1]]], t, { alpha: a }); }
    mono(ctx, `${Math.round(pct)}%`, 540, 520, { size: 120, color: BP.acc, align: 'center' });
    mono(ctx, 'battery charge', 540, 580, { size: 30, color: BP.line, align: 'center' });
    // heat at the brake disc, crossed out
    const hx = 230, hy = 1260;
    for (let k = 0; k < 3; k++) crisp(ctx, (c) => { c.moveTo(hx - 40 + k * 40, hy + 30); c.bezierCurveTo(hx - 60 + k * 40, hy, hx - 20 + k * 40, hy - 20, hx - 40 + k * 40, hy - 50); }, { stroke: BP.dim, lw: 3 });
    mono(ctx, 'heat', hx + 90, hy, { size: 28, color: BP.dim });
    const x = t < R.heat ? 0 : tw(t, R.heat, 0.3);
    if (x > 0) { crisp(ctx, (c) => { c.moveTo(hx - 80, hy - 70); c.lineTo(lerp(hx - 80, hx + 180, x), lerp(hy - 70, hy + 40, x)); }, { stroke: BP.acc, lw: 6 }); mono(ctx, '→ battery', 640, hy, { size: 30, color: BP.acc, alpha: x }); }
  }

  // ======================= 8: the brain (story) =======================
  function sceneBrain(ctx, t) {
    const R = S.brain;
    storybook(ctx);
    const n = R.flips.filter((f) => t >= f).length;
    const engineOn = n % 2 === 1;
    // computer character
    G.rrect(ctx, 340, 520, 400, 290, 24, { fill: SB.s1, seed: 870, lw: 4.5 });
    G.rrect(ctx, 380, 560, 320, 200, 14, { fill: '#2F3A5A', seed: 871, lw: 3.5 });
    ctx.save(); ctx.fillStyle = '#8FD19E'; ctx.strokeStyle = '#8FD19E'; ctx.lineWidth = 4;
    const look = engineOn ? -1 : 1;
    ctx.beginPath(); ctx.arc(490 + look * 12, 640, 12, 0, Math.PI * 2); ctx.arc(590 + look * 12, 640, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(540, 690, 26, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
    G.rrect(ctx, 500, 810, 80, 50, 6, { fill: SB.wood, seed: 872, lw: 3.5 });
    label(ctx, 'control unit', 540, 910, { size: 26 });
    // the two hearts with lamps
    engineChar(ctx, 260, 1260, 0.95, t, { run: engineOn ? 1 : 0, eyes: engineOn ? 'happy' : 'dot' });
    motorChar(ctx, 820, 1260, 0.9, t, { spin: engineOn ? 0 : 1, eyes: engineOn ? 'dot' : 'happy' });
    for (const [x, on] of [[260, engineOn], [820, !engineOn]]) { G.ellipse(ctx, x, 1060, 26, 26, { fill: on && n > 0 ? '#F7C56B' : '#FFFDF6', seed: 880 + x, lw: 3.5 }); G.line(ctx, [[540, 860], [x, 1035]], { color: on && n > 0 ? SB.red : 'rgba(59,42,30,0.35)', lw: 4, seed: 890 + x }); }
    label(ctx, `${n} decisions`, 540, 1100, { size: 30, col: SB.red, alpha: n > 0 ? 1 : 0 });
    Ch.claude(ctx, { x: 900, y: 860, s: 0.38, eyes: 'wide', look: -0.8, armL: 0.6, armR: 0.2, blush: 0.5 });
  }

  // ======================= 9: city traffic (tech) =======================
  function sceneFuel(ctx, t) {
    const F = S.fuel;
    blueprint(ctx);
    const base = 1250, maxH = 600;
    const a = tw(t, F.a0, F.a1 - F.a0), b = tw(t, F.b0, F.b1 - F.b0);
    crisp(ctx, (c) => { c.moveTo(120, base); c.lineTo(960, base); }, { lw: 3 });
    box(ctx, 220, base - maxH * a, 220, maxH * a, 8, { stroke: BP.line, lw: 3.5, fill: 'rgba(232,236,255,0.12)' });
    box(ctx, 640, base - maxH * 0.65 * b, 220, maxH * 0.65 * b, 8, { stroke: BP.acc, lw: 3.5, fill: 'rgba(224,100,90,0.2)' });
    mono(ctx, 'petrol only', 330, base + 50, { size: 26, color: BP.line, align: 'center' });
    mono(ctx, 'hybrid', 750, base + 50, { size: 26, color: BP.acc, align: 'center' });
    mono(ctx, 'fuel used in city traffic', 540, 520, { size: 32, color: BP.line, align: 'center' });
    mono(ctx, '(stop and go)', 540, 570, { size: 24, color: BP.dim, align: 'center', weight: 400 });
    // stop-go icons drip fuel drops into the bars
    for (let k = 0; k < 6; k++) { const p = ((t * 0.8 + k / 6) % 1); if (t > F.a0) crisp(ctx, (c) => c.ellipse(330 + Math.sin(k) * 40, 640 + p * 200, 8, 12, 0, 0, Math.PI * 2), { stroke: BP.dim, lw: 2, alpha: 1 - p }); }
    const l = t < F.less ? 0 : tw(t, F.less, 0.35, ease.outBack);
    if (l > 0.001) { ctx.save(); ctx.translate(750, base - maxH * 0.65 - 70); ctx.scale(l, l); box(ctx, -150, -38, 300, 76, 38, { stroke: BP.acc, lw: 4, fill: 'rgba(15,22,64,0.95)' }); mono(ctx, 'less fuel', 0, 11, { size: 32, color: BP.line, align: 'center' }); ctx.restore(); }
  }

  // ======================= 10: next: squeaky brakes (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const cx = 540, cy = 860;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.8);
    G.ellipse(ctx, 0, 0, 230, 230, { fill: STEEL, seed: 900, lw: 5, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
    G.ellipse(ctx, 0, 0, 80, 80, { fill: '#8FA3B8', seed: 901, lw: 4 });
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; G.ellipse(ctx, Math.cos(a) * 150, Math.sin(a) * 150, 12, 12, { fill: '#FFFDF6', seed: 902 + k, lw: 2.5 }); }
    ctx.restore();
    G.rrect(ctx, cx + 150, cy - 140, 110, 280, 24, { fill: SB.red, seed: 910, lw: 4.5 });
    label(ctx, 'brake pad', cx + 205, cy + 190, { size: 24 });
    label(ctx, 'brake disc', cx - 60, cy + 290, { size: 24 });
    for (const s of X.squeaks) { const a = t - s; if (a > 0 && a < 0.9) for (let k = 1; k <= 3; k++) { ctx.strokeStyle = `rgba(229,82,63,${(1 - a / 0.9) * 0.9})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + 280, cy - 150, 30 + k * 28 + a * 60, -1.3, 0.2); ctx.stroke(); } }
    if (t > X.squeaks[0]) mono(ctx, 'eeee!', cx + 300, cy - 250, { size: 40, color: SB.red, alpha: 1 - tw(t, X.follow, 0.4) });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) { ctx.save(); ctx.translate(540, 1300); ctx.scale(f, f); G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 }); mono(ctx, 'follow for part 16', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' }); ctx.restore(); }
    Ch.claude(ctx, { x: 170, y: 1460, s: 0.42, eyes: t > X.follow ? 'happy' : 'worried', look: 0.6, armR: t > X.follow ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: t > X.follow ? 'smile' : 'none' });
  }

  const DRAW = { light: sceneLight, hearts: sceneHearts, pull: scenePull, cruise: sceneCruise, split: sceneSplit, brake: sceneBrake, regen: sceneRegen, brain: sceneBrain, fuel: sceneFuel, next: sceneNext };
  function drawScene(ctx, sc, t) {
    ctx.save();
    // a slow ease-in-out push-in during each scene
    const z = 1 + 0.025 * io(clamp((t - sc.t0) / (sc.t1 - sc.t0)));
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    DRAW[sc.id](ctx, t);
    ctx.restore();
    chrome(ctx, sc, t);
  }

  Studio.film({
    async init() {
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Bold.ttf', '700');
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Regular.ttf', '400');
      G.C.claude = SB.red; // the red mascot
      G.C.ink = SB.ink;
    },
    draw(ctx, t) {
      const k = Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)));
      const cur = SCENES[k], nxt = SCENES[k + 1];
      // wipe: the next scene sweeps in diagonally, centred on the boundary
      if (nxt && nxt.in === 'wipe' && t > nxt.t0 - WIPE / 2) {
        drawWipe(ctx, cur, nxt, t, io(clamp((t - (nxt.t0 - WIPE / 2)) / WIPE)));
        return;
      }
      if (cur.in === 'wipe' && t < cur.t0 + WIPE / 2 && k > 0) {
        drawWipe(ctx, SCENES[k - 1], cur, t, io(clamp((t - (cur.t0 - WIPE / 2)) / WIPE)));
        return;
      }
      drawScene(ctx, cur, t);
    },
    post: (t) => {
      const k = Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)));
      return SCENES[k].kind === 'story' ? { paper: 0.45, vignette: 0.25, grain: 0.04 } : { paper: 0, vignette: 0.3, grain: 0.03 };
    },
    fadeOut: 1.2,
  });

  function drawWipe(ctx, a, b, t, p) {
    const slant = 300, edge = lerp(-slant - 60, W + 60, p);
    drawScene(ctx, a, t);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(edge + slant, -10); ctx.lineTo(edge, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.clip();
    drawScene(ctx, b, t);
    ctx.restore();
    // the wipe's leading edge: three pastel bands
    const cols = b.kind === 'story' ? [SB.s1, SB.s2, SB.s3] : [BP.acc, BP.grid, BP.line];
    cols.forEach((c, i) => {
      const e = edge + 14 + i * 16;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(e + slant, -10); ctx.lineTo(e + slant + 14, -10); ctx.lineTo(e + 14, H + 10); ctx.lineTo(e, H + 10); ctx.closePath(); ctx.fill();
    });
  }
})();
