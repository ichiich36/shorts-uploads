// THE FILM: How Your Body Works, part 10 (immune system), in the fixed explainer look. Pure function of t.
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
  const GREEN = '#9DBF94', GREEN_D = '#5E8A57';
  // a germ: rounded rod with dot eyes (story) or a clean outline (tech)
  function germ(ctx, x, y, s, t, seed, { tech = false, alpha = 1, rot } = {}) {
    if (s <= 0.01 || alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot ?? (U.hash(seed) - 0.5) * 2 + Math.sin(t * 2 + seed) * 0.15); ctx.scale(s, s);
    if (tech) {
      box(ctx, -22, -11, 44, 22, 11, { stroke: BP.acc, lw: 3, fill: 'rgba(224,100,90,0.18)' });
      crisp(ctx, (c) => { for (const k of [-1, 1]) { c.moveTo(k * 22, 0); c.lineTo(k * 32, Math.sin(t * 8 + seed) * 5); } }, { stroke: BP.acc, lw: 2 });
    } else {
      G.rrect(ctx, -26, -14, 52, 28, 14, { fill: GREEN, seed: 300 + seed, lw: 3 });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(-6, -3, 3, 0, Math.PI * 2); ctx.arc(6, -3, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // a neutrophil (tech): circle with a 3-lobed nucleus
  function neutrophil(ctx, x, y, r, { sx = 1, sy = 1, hot = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
    crisp(ctx, (c) => c.arc(0, 0, r, 0, Math.PI * 2), { stroke: hot > 0.2 ? BP.acc : BP.line, lw: 3, fill: 'rgba(232,236,255,0.12)' });
    crisp(ctx, (c) => { for (const [dx, dy] of [[-r * 0.35, -r * 0.1], [0, r * 0.25], [r * 0.35, -r * 0.1]]) { c.moveTo(dx + r * 0.22, dy); c.arc(dx, dy, r * 0.22, 0, Math.PI * 2); } }, { stroke: BP.line, lw: 2.5, fill: 'rgba(224,100,90,0.35)' });
    ctx.restore();
  }
  // a big friendly eater (story): wobbly blob with a face; mouth 0..1
  function eater(ctx, x, y, r, t, { mouth = 0, look = 0, seed = 400, happy = false } = {}) {
    const pts = [];
    for (let j = 0; j < 40; j++) {
      const a = (j / 40) * Math.PI * 2;
      const rr = r * (1 + 0.07 * Math.sin(a * 5 + t * 2) + 0.05 * Math.sin(a * 3 - t * 1.3));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9]);
    }
    G.shape(ctx, pts, { fill: SB.s2, seed, lw: 4.5, hatch: { color: 'rgba(122,90,58,0.15)', gap: 9 } });
    const ex = x + look * r * 0.18;
    ctx.fillStyle = SB.ink;
    if (happy) { ctx.lineWidth = 5; ctx.strokeStyle = SB.ink; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(ex + k * r * 0.28, y - r * 0.2, r * 0.08, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.arc(ex - r * 0.28, y - r * 0.2, r * 0.07, 0, Math.PI * 2); ctx.arc(ex + r * 0.28, y - r * 0.2, r * 0.07, 0, Math.PI * 2); ctx.fill(); }
    const mh = r * (0.06 + 0.3 * mouth), mw = r * (0.25 + 0.15 * mouth);
    ctx.fillStyle = mouth > 0.1 ? '#7A3A2E' : SB.ink;
    ctx.beginPath(); ctx.ellipse(ex, y + r * 0.22, mw, mh, 0, 0, Math.PI * 2); ctx.fill();
  }
  // T cell (story) with a receptor shape on top
  function receptor(ctx, kind, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = col; ctx.strokeStyle = SB.ink; ctx.lineWidth = 3.5; ctx.beginPath();
    if (kind === 0) { ctx.moveTo(-18, 14); ctx.lineTo(0, -16); ctx.lineTo(18, 14); ctx.closePath(); }
    else if (kind === 1) ctx.rect(-15, -15, 30, 30);
    else if (kind === 2) ctx.arc(0, 0, 16, 0, Math.PI * 2);
    else if (kind === 3) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 8 : 19; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
    else if (kind === 4) { ctx.moveTo(-18, -10); ctx.lineTo(18, -10); ctx.lineTo(18, 10); ctx.lineTo(-18, 10); ctx.closePath(); }
    else { ctx.moveTo(0, -18); ctx.lineTo(18, 0); ctx.lineTo(0, 18); ctx.lineTo(-18, 0); ctx.closePath(); }
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const KINDS = [1, 2, 4, 5, 2, 3, 1, 4]; // receptor per T cell; the poster shows kind 3 (the star), cell 5 matches
  function tcell(ctx, x, y, s, kind, seed, { glow = 0, bounce = 0, eyes = 'dot' } = {}) {
    ctx.save(); ctx.translate(x, y - bounce * 18); ctx.scale(s, s);
    if (glow > 0.02) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 110); g.addColorStop(0, `rgba(229,82,63,${0.45 * glow})`); g.addColorStop(1, 'rgba(229,82,63,0)'); ctx.fillStyle = g; ctx.fillRect(-110, -110, 220, 220); }
    G.ellipse(ctx, 0, 0, 52, 52, { fill: glow > 0.5 ? '#F6C6BC' : SB.s1, seed, lw: 4 });
    ctx.fillStyle = SB.ink;
    if (eyes === 'happy') { ctx.lineWidth = 4; ctx.strokeStyle = SB.ink; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 16, -2, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.arc(-16, -4, 5, 0, Math.PI * 2); ctx.arc(16, -4, 5, 0, Math.PI * 2); ctx.fill(); }
    receptor(ctx, kind, 0, -70, 1, glow > 0.5 ? SB.red : '#FFFDF6');
    ctx.restore();
  }
  // an antibody: a Y
  function yShape(ctx, x, y, s, rot, col, lw = 4) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 0); ctx.lineTo(-12, -16); ctx.moveTo(0, 0); ctx.lineTo(12, -16); ctx.stroke();
    ctx.restore();
  }
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const label = (ctx, str, x, y, { size = 26, col = SB.ink, bg = 'rgba(255,253,246,0.92)', align = 'center', alpha = 1 } = {}) => {
    if (alpha <= 0.01) return;
    const w = G.measure(ctx, str, size, MONO, 700), x0 = align === 'center' ? x - w / 2 : x;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = bg; ctx.fillRect(x0 - 10, y - size, w + 20, size + 12); ctx.restore();
    mono(ctx, str, x, y, { size, color: col, align, alpha });
  };

  // ======================= 1: a splinter (tech) =======================
  function sceneSplinter(ctx, t) {
    const P = S.splinter;
    blueprint(ctx);
    const surf = 720, derm = 820, ves = 1260;
    // skin layers
    crisp(ctx, (c) => { c.moveTo(40, surf); for (let x = 40; x <= 1040; x += 20) c.lineTo(x, surf + Math.sin(x * 0.03) * 6); }, { lw: 3.5 });
    crisp(ctx, (c) => { c.moveTo(40, derm); for (let x = 40; x <= 1040; x += 20) c.lineTo(x, derm + Math.sin(x * 0.02 + 1) * 10); }, { lw: 2.5, stroke: BP.dim });
    for (let x = 60; x < 1040; x += 70) crisp(ctx, (c) => { c.moveTo(x, surf + 18); c.lineTo(x + 30, surf + 18); c.moveTo(x + 15, surf + 50); c.lineTo(x + 45, surf + 50); }, { lw: 2, stroke: BP.grid });
    crisp(ctx, (c) => { c.moveTo(40, ves - 40); c.bezierCurveTo(400, ves - 70, 700, ves - 10, 1040, ves - 40); c.moveTo(40, ves + 40); c.bezierCurveTo(400, ves + 10, 700, ves + 70, 1040, ves + 40); }, { lw: 3 });
    for (let k = 0; k < 7; k++) { const x = ((t * 90 + k * 160) % 1100) - 40; crisp(ctx, (c) => c.ellipse(x, ves + Math.sin(x * 0.01) * 10, 22, 12, 0, 0, Math.PI * 2), { lw: 2, stroke: BP.dim }); }
    mono(ctx, 'skin surface', 70, surf - 24, { size: 22, color: BP.dim, weight: 400 });
    mono(ctx, 'blood vessel', 70, ves - 62, { size: 22, color: BP.dim, weight: 400 });
    // splinter slides in
    const k = tw(t, P.poke - 0.5, 0.5);
    const tipX = 470, tipY = 900, ang = -0.75, len = 520;
    const dx = Math.cos(ang), dy = Math.sin(ang), off = (1 - k) * 360;
    const tx = tipX - dx * off, ty = tipY - dy * off;
    crisp(ctx, (c) => { c.moveTo(tx, ty); c.lineTo(tx + dx * len - dy * 26, ty + dy * len + dx * 26); c.lineTo(tx + dx * len + dy * 26, ty + dy * len - dx * 26); c.closePath(); }, { lw: 3.5, stroke: BP.line, fill: 'rgba(232,236,255,0.10)' });
    for (let j = 1; j < 5; j++) crisp(ctx, (c) => { c.moveTo(tx + dx * j * 100, ty + dy * j * 100); c.lineTo(tx + dx * (j * 100 + 60), ty + dy * (j * 100 + 60)); }, { lw: 1.5, stroke: BP.dim });
    // germs: 2, then doubling
    let n = t >= P.germs ? 2 : 0;
    for (const d of P.doubles) if (t >= d) n *= 2;
    const shown = Math.min(n, 64);
    for (let i = 0; i < shown; i++) {
      const g = P.germPos[i];
      const born = i < 2 ? P.germs : P.doubles[Math.floor(Math.log2(i))] ?? P.germs; // the double that made it
      const s = tw(t, born, 0.3, ease.outBack) * 0.75;
      germ(ctx, tipX + Math.cos(g.a) * g.r * 1.4, Math.max(surf + 40, tipY + Math.sin(g.a) * g.r * 0.7), s, t, i, { tech: true });
    }
    // hook counter
    const lastD = [...P.doubles].reverse().find((d) => t >= d);
    const pop = lastD ? Math.exp(-(t - lastD) * 7) : 0;
    ctx.save(); ctx.translate(540, 520); ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    mono(ctx, `${n}`, 0, 0, { size: 120, color: n ? BP.acc : BP.dim, align: 'center' });
    ctx.restore();
    mono(ctx, 'bacteria', 540, 580, { size: 30, color: BP.line, align: 'center' });
    if (lastD && t - lastD < 0.5) mono(ctx, '×2', 760, 470, { size: 44, color: BP.acc, alpha: 1 - (t - lastD) / 0.5 });
    mono(ctx, 'can double every ~20 min', 540, 1400, { size: 26, color: BP.dim, align: 'center', weight: 400, alpha: tw(t, P.doubles[0], 0.4) });
  }

  // ======================= 2: the alarm (story) =======================
  function sceneAlarm(ctx, t) {
    const A = S.alarm;
    storybook(ctx);
    // a row of skin cells, the middle one hurt
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 152, y = 640, hurt = i === 3;
      G.rrect(ctx, x, y, 136, 120, 22, { fill: hurt ? '#F6C6BC' : SB.s3, seed: 500 + i, lw: 4 });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(x + 50, y + 55, 5, 0, Math.PI * 2); ctx.arc(x + 86, y + 55, 5, 0, Math.PI * 2); ctx.fill();
      if (hurt) G.line(ctx, [[x + 30, y + 10], [x + 55, y + 45], [x + 40, y + 70], [x + 70, y + 110]], { color: SB.ink, lw: 4, seed: 510 });
    }
    // bell above the hurt cell, swinging on each ring
    const last = [...A.rings].reverse().find((r) => t >= r);
    const sw = last ? Math.sin((t - last) * 18) * Math.exp(-(t - last) * 4) * 0.5 : 0;
    const bx = 70 + 3 * 152 + 68, by = 540;
    ctx.save(); ctx.translate(bx, by - 60); ctx.rotate(sw);
    G.poly(ctx, [[-40, 50], [-30, 0], [0, -14], [30, 0], [40, 50]], { fill: '#F7C56B', seed: 520, lw: 4 });
    G.ellipse(ctx, 0, 58, 10, 10, { fill: SB.wood, seed: 521, lw: 3 });
    ctx.restore();
    for (const r of A.rings) { const a = t - r; if (a > 0 && a < 1) for (let k = 1; k <= 2; k++) { ctx.strokeStyle = `rgba(229,82,63,${(1 - a) * 0.8})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(bx, by - 30, 60 + a * 120 * k, -2.6, -0.5); ctx.stroke(); } }
    // the vessel widens
    const wv = tw(t, A.widen0, A.widen1 - A.widen0), vy = 1020, vh = lerp(80, 170, wv);
    G.rrect(ctx, 30, vy - vh / 2, 1020, vh, vh / 2, { fill: '#F2B5A8', seed: 530, lw: 4.5 });
    for (let k = 0; k < 9; k++) { const x = ((t * 140 + k * 130) % 1150) - 40; G.ellipse(ctx, x, vy + Math.sin(k * 2) * vh * 0.2, 26, 16, { fill: SB.red, seed: 540 + k, lw: 3 }); }
    for (const sgn of [-1, 1]) if (wv > 0 && wv < 1) G.line(ctx, [[540, vy + sgn * (vh / 2 + 20)], [540, vy + sgn * (vh / 2 + 70)]], { color: SB.ink, lw: 4, seed: 550 + sgn });
    mono(ctx, 'blood vessel', 540, vy - vh / 2 - 26, { size: 24, color: SB.ink, align: 'center', alpha: 0.8 });
    // red, warm, swollen
    const words = ['red', 'warm', 'swollen'], cols = ['#F2B5A8', SB.s2, SB.s1];
    A.words.forEach((w, i) => {
      const p = t < w ? 0 : tw(t, w, 0.35, ease.outBack);
      if (p <= 0.001) return;
      const x = 200 + i * 340, y = 1270;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
      G.rrect(ctx, -120, -50, 240, 90, 20, { fill: cols[i], seed: 560 + i, lw: 4 });
      mono(ctx, words[i], 0, 12, { size: 38, color: SB.ink, align: 'center' });
      ctx.restore();
    });
    Ch.claude(ctx, { x: 880, y: 1440, s: 0.42, eyes: t > A.words[2] ? 'happy' : 'worried', look: -0.6, lookY: -0.6, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: first responders (tech) =======================
  function sceneResponders(ctx, t) {
    const R = S.responders;
    blueprint(ctx);
    const vy = 1180, vh = 170, gx = 540, gy = 640;
    // the germs and their chemical trail
    for (let k = 1; k <= 4; k++) crisp(ctx, (c) => c.arc(gx, gy, 80 + k * 90 + ((t * 30) % 90), 0, Math.PI * 2), { stroke: BP.acc, lw: 2, dash: [6, 12], alpha: 0.5 - k * 0.1 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05; germ(ctx, gx + Math.cos(a) * 60, gy + Math.sin(a) * 40, 0.8, t, i, { tech: true }); }
    mono(ctx, 'chemical trail', gx + 210, gy - 170, { size: 24, color: BP.acc, weight: 400 });
    // the vessel
    crisp(ctx, (c) => { c.moveTo(30, vy - vh / 2); c.lineTo(1050, vy - vh / 2); c.moveTo(30, vy + vh / 2); c.lineTo(1050, vy + vh / 2); }, { lw: 3.5 });
    for (let k = 0; k < 8; k++) { const x = ((t * 160 + k * 140) % 1120) - 40; crisp(ctx, (c) => c.ellipse(x, vy + 30 * Math.sin(k), 24, 13, 0, 0, Math.PI * 2), { lw: 2, stroke: BP.dim }); }
    mono(ctx, 'blood vessel', 60, vy + vh / 2 + 44, { size: 22, color: BP.dim, weight: 400 });
    // neutrophils: roll in, squeeze through the wall, follow the trail
    const xs = [240, 420, 640, 820];
    R.squeeze.forEach((ts, i) => {
      const roll = tw(t, ts - 1.6, 1.1);
      const sq = clamp((t - (ts - 0.5)) / 0.5);
      let x = lerp(-80, xs[i], roll), y = vy, sx = 1, sy = 1;
      if (sq > 0) { y = lerp(vy, vy - vh / 2 - 50, io(sq)); const pinch = Math.sin(Math.PI * sq); sx = 1 - 0.45 * pinch; sy = 1 + 0.35 * pinch; }
      if (t > ts) { // follow the trail up to the germs
        const f = tw(t, ts + 0.1, R.arrive - ts - 0.1);
        const ang = Math.PI * 0.55 + i * 0.6, ex = gx + Math.cos(ang) * 150, ey = gy + Math.sin(ang) * 110;
        x = lerp(xs[i], ex, f); y = lerp(vy - vh / 2 - 50, ey, f) + Math.sin(f * Math.PI * 2) * 20;
      }
      neutrophil(ctx, x, y, 36, { sx, sy, hot: Math.exp(-Math.abs(t - ts) * 5) });
    });
    const lp = tw(t, R.squeeze[0], 0.4);
    if (lp > 0) label(ctx, 'neutrophil', 260, 960, { col: BP.line, bg: 'rgba(15,22,64,0.9)', alpha: lp * (1 - tw(t, R.squeeze[3], 0.4)) });
  }

  // ======================= 4: the big eaters (story) =======================
  function sceneEaters(ctx, t) {
    const E = S.eaters;
    storybook(ctx);
    const cx = 540, cy = 960, R0 = 200;
    const near = E.gulps.find((g) => t >= g - 0.45 && t < g + 0.15);
    const mouth = near ? Math.sin(Math.PI * clamp((t - (near - 0.45)) / 0.6)) : 0;
    const ngone = E.gulps.filter((g) => t >= g).length;
    // germs around, pulled in one by one
    E.gulps.forEach((g, i) => {
      const a = -Math.PI / 2 + (i - 2.5) * 0.55 + (i % 2 ? Math.PI : 0) * 0;
      const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const ox = cx + Math.cos(ang) * 360, oy = cy + Math.sin(ang) * 330;
      const k = tw(t, g - 0.45, 0.45);
      if (t >= g) return;
      germ(ctx, lerp(ox, cx, k), lerp(oy, cy + R0 * 0.22, k), 1.3 * (1 - 0.6 * k), t, i);
    });
    eater(ctx, cx, cy, R0, t, { mouth, happy: t > E.digest, look: Math.sin(t * 1.5) * 0.5 });
    // eaten germs inside bubbles, digested at the end
    const dig = tw(t, E.digest, 0.8);
    for (let i = 0; i < ngone; i++) {
      const a = i * 1.1 + t * 0.4, x = cx + Math.cos(a) * 80, y = cy + 70 + Math.sin(a) * 40;
      ctx.strokeStyle = 'rgba(59,42,30,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 30 * (1 - 0.5 * dig), 0, Math.PI * 2); ctx.stroke();
      germ(ctx, x, y, 0.55 * (1 - dig), t, i, { alpha: 0.85 });
    }
    label(ctx, 'macrophage', cx, cy - R0 - 40, { size: 30 });
    if (dig > 0) label(ctx, 'phagocytosis', cx, 1390, { size: 32, col: SB.red, alpha: dig });
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: dig > 0 ? 'happy' : 'wide', look: 0.7, lookY: -0.5, armL: 0.3, armR: dig > 0 ? 1.3 : 0.4, blush: 0.5 });
  }

  // ======================= 5: the wanted poster (tech) =======================
  function scenePoster(ctx, t) {
    const P = S.poster;
    blueprint(ctx);
    const path = [[200, 560], [330, 760], [260, 960], [520, 1060], [700, 1180], [760, 1290]];
    const along = (u) => { const seg = (path.length - 1) * u, i = Math.min(path.length - 2, Math.floor(seg)), f = seg - i; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; };
    crisp(ctx, (c) => { c.moveTo(...path[0]); for (const p of path.slice(1)) c.lineTo(...p); }, { stroke: BP.dim, lw: 3, dash: [12, 10] });
    mono(ctx, 'lymph vessel', 370, 900, { size: 22, color: BP.dim, weight: 400 });
    // infection spot
    crisp(ctx, (c) => c.arc(200, 560, 90, 0, Math.PI * 2), { stroke: BP.acc, lw: 2.5, dash: [6, 8] });
    for (let i = 0; i < 3; i++) germ(ctx, 160 + i * 40, 540 + (i % 2) * 40, 0.6, t, i, { tech: true });
    mono(ctx, 'infection', 200, 690, { size: 22, color: BP.acc, align: 'center', weight: 400 });
    // lymph node (bean)
    crisp(ctx, (c) => { c.ellipse(770, 1330, 170, 110, -0.3, 0, Math.PI * 2); }, { lw: 3.5, fill: 'rgba(232,236,255,0.06)' });
    crisp(ctx, (c) => { c.arc(690, 1300, 40, -1, 1.4); }, { lw: 2, stroke: BP.dim });
    mono(ctx, 'lymph node', 770, 1475, { size: 26, color: BP.line, align: 'center' });
    // the dendritic cell carrying the poster
    const u = tw(t, P.go0, P.go1 - P.go0);
    const [x, y] = along(u);
    const bob = Math.sin(t * 6) * 4;
    // a dendritic cell: body with long branching arms
    crisp(ctx, (c) => { for (let k = 0; k < 7; k++) { const a = k * 0.9 + Math.sin(t * 2 + k) * 0.08, r = 34, L = 58 + (k % 3) * 12; c.moveTo(x + Math.cos(a) * r, y + bob + Math.sin(a) * r); c.quadraticCurveTo(x + Math.cos(a + 0.3) * (r + L * 0.6), y + bob + Math.sin(a + 0.3) * (r + L * 0.6), x + Math.cos(a) * (r + L), y + bob + Math.sin(a) * (r + L)); } }, { lw: 3, stroke: BP.line });
    crisp(ctx, (c) => c.arc(x, y + bob, 36, 0, Math.PI * 2), { lw: 3.5, fill: 'rgba(232,236,255,0.12)' });
    crisp(ctx, (c) => c.ellipse(x - 4, y + bob + 4, 15, 11, 0.4, 0, Math.PI * 2), { lw: 2.5, fill: 'rgba(224,100,90,0.35)' });
    label(ctx, 'dendritic cell', x, y + bob + 140, { size: 26, col: BP.line, bg: 'rgba(15,22,64,0.9)', alpha: tw(t, P.show, 0.4) * (1 - tw(t, P.arrive - 0.4, 0.4)) });
    const ps = t < P.show ? 0 : tw(t, P.show, 0.35, ease.outBack);
    if (ps > 0.001) {
      ctx.save(); ctx.translate(x + 120, y - 120 + bob); ctx.scale(ps, ps);
      box(ctx, -95, -80, 190, 160, 10, { stroke: BP.acc, lw: 3.5, fill: 'rgba(15,22,64,0.95)' });
      mono(ctx, 'wanted', 0, -46, { size: 26, color: BP.acc, align: 'center' });
      // the invader's piece: a star-shaped antigen
      ctx.strokeStyle = BP.line; ctx.lineWidth = 3; ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 14 : 34; k ? ctx.lineTo(Math.cos(a) * rr, 18 + Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, 18 + Math.sin(a) * rr); }
      ctx.closePath(); ctx.stroke();
      ctx.restore();
      crisp(ctx, (c) => { c.moveTo(x + 25, y - 25 + bob); c.lineTo(x + 60, y - 60 + bob); }, { lw: 2.5 });
    }
    if (t > P.arrive) { const f = Math.exp(-(t - P.arrive) * 3); crisp(ctx, (c) => c.ellipse(770, 1330, 170 + 60 * (1 - f), 110 + 40 * (1 - f), -0.3, 0, Math.PI * 2), { stroke: BP.acc, lw: 3, alpha: f }); }
  }

  // ======================= 6: the lymph node (story) =======================
  function sceneNode(ctx, t) {
    const N = S.nodeS;
    storybook(ctx);
    G.ellipse(ctx, 540, 900, 470, 440, { fill: '#EAD7E8', seed: 600, lw: 5, hatch: { color: 'rgba(122,90,58,0.1)', gap: 12 } });
    // the poster on top
    G.rrect(ctx, 420, 420, 240, 150, 10, { fill: '#FFFDF6', seed: 601, lw: 4 });
    mono(ctx, 'wanted', 540, 460, { size: 26, color: SB.red, align: 'center' });
    receptor(ctx, 3, 540, 515, 1.4, '#FFFDF6');
    // 8 T cells, two rows; a scan ring visits each
    const pos = (i) => [190 + (i % 4) * 233, 720 + Math.floor(i / 4) * 230];
    const cur = [...N.scans].reverse().findIndex((s) => t >= s);
    const scanI = cur < 0 ? -1 : N.scans.length - 1 - cur;
    const matched = t >= N.match;
    const clones = N.clones.filter((c) => t >= c).length;
    for (let i = 0; i < 8; i++) {
      const [x, y] = pos(i);
      const hit = matched && i === N.matchIdx;
      const glow = hit ? tw(t, N.match, 0.3) : 0;
      const bounce = t >= N.scans[i] ? Math.exp(-(t - N.scans[i]) * 8) : 0;
      tcell(ctx, x, y, 0.85, KINDS[i], 610 + i, { glow, bounce, eyes: hit ? 'happy' : 'dot' });
      if (scanI === i && !matched) { ctx.strokeStyle = SB.red; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(x, y - 20, 95, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      if (t >= N.scans[i] + 0.15 && !hit && i !== N.matchIdx) mono(ctx, '×', x + 46, y - 60, { size: 30, color: 'rgba(59,42,30,0.55)' });
    }
    if (matched) label(ctx, 'match ✓', pos(N.matchIdx)[0], pos(N.matchIdx)[1] + 110, { size: 28, col: SB.red });
    // clones: 2, 4, 8, 16 copies stream out along the bottom
    const nC = clones ? 2 ** clones : 0;
    for (let i = 0; i < nC; i++) {
      const born = N.clones[Math.floor(Math.log2(Math.max(1, i))) ] ?? N.clones[0];
      const p = tw(t, born, 0.3, ease.outBack);
      const x = 120 + (i % 8) * 108, y = 1240 + Math.floor(i / 8) * 120;
      tcell(ctx, x, y, 0.42 * p, 3, 700 + i, { glow: 1, eyes: 'happy' });
    }
    if (nC) label(ctx, `×${nC}`, 950, 1200, { size: 34, col: SB.red });
  }

  // ======================= 7: antibodies (tech) =======================
  function sceneAntibodies(ctx, t) {
    const A = S.anti;
    blueprint(ctx);
    const fx = 250, fy = 880;
    // the plasma cell factory
    crisp(ctx, (c) => c.arc(fx, fy, 120, 0, Math.PI * 2), { lw: 3.5, fill: 'rgba(232,236,255,0.08)' });
    crisp(ctx, (c) => c.arc(fx - 20, fy, 45, 0, Math.PI * 2), { lw: 2.5, stroke: BP.dim });
    for (let k = 0; k < 4; k++) crisp(ctx, (c) => { c.arc(fx + 30, fy - 60 + k * 30, 40, -0.6, 0.6); }, { lw: 2, stroke: BP.grid });
    mono(ctx, 'b cell', fx, fy + 165, { size: 26, color: BP.line, align: 'center' });
    // the stream of Ys
    if (t > A.start) {
      for (let k = 0; k < 90; k++) {
        const born = A.start + k * 0.055;
        const a = t - born;
        if (a < 0 || a > 3.2) continue;
        const dir = -0.9 + U.hash(k, 3) * 1.6, sp = 230 + U.hash(k, 4) * 120;
        const x = fx + 120 + Math.cos(dir) * a * sp, y = fy + Math.sin(dir) * a * sp;
        if (x > 1060 || y < 380 || y > 1480) continue;
        yShape(ctx, x, y, 1, dir + Math.PI / 2 + a * 1.5, k % 5 ? BP.line : BP.acc, 3);
      }
    }
    // counter
    const n = Math.max(0, (t - A.start) * 2000);
    mono(ctx, num(n), 540, 520, { size: 100, color: BP.acc, align: 'center' });
    mono(ctx, 'antibodies made', 540, 580, { size: 30, color: BP.line, align: 'center' });
    mono(ctx, '≈ 2,000 per second, per cell', 540, 1420, { size: 26, color: BP.dim, align: 'center', weight: 400, alpha: tw(t, A.start + 0.5, 0.4) });
  }

  // ======================= 8: tag and catch (story) =======================
  function sceneTag(ctx, t) {
    const G8 = S.tag;
    storybook(ctx);
    const gp = [[260, 640], [540, 560], [820, 650], [330, 880], [640, 830], [860, 950]];
    const eaten = (i) => { const c = G8.catches[Math.floor(i / 2)]; return t >= c; };
    gp.forEach(([x0, y0], i) => {
      if (eaten(i)) return;
      const c = G8.catches[Math.floor(i / 2)];
      const k = tw(t, c - 0.55, 0.55);
      const ex = 540, ey = 1180;
      const x = lerp(x0, ex, k), y = lerp(y0 + Math.sin(t * 2 + i) * 10, ey, k);
      germ(ctx, x, y, 1.5 * (1 - 0.5 * k), t, i);
      // the antibody that tagged it
      const st = G8.sticks[i];
      const fly = tw(t, st - 0.4, 0.4);
      if (t >= st - 0.4) {
        const sx = lerp(x0 + 220 * (i % 2 ? 1 : -1), x, fly), sy = lerp(y0 - 260, y - 34, fly);
        yShape(ctx, sx, sy, 1.4 * (1 - 0.5 * k), Math.PI, SB.red, 5);
      }
      if (t >= st) { const f = Math.exp(-(t - st) * 6); if (f > 0.05) { ctx.strokeStyle = `rgba(229,82,63,${f})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 50 + 30 * (1 - f), 0, Math.PI * 2); ctx.stroke(); } }
    });
    // an eater rises from the bottom and catches tagged germs
    const rise = tw(t, G8.catches[0] - 1.2, 0.8);
    const near = G8.catches.find((c) => t >= c - 0.45 && t < c + 0.15);
    eater(ctx, 540, lerp(1600, 1260, rise), 150, t, { mouth: near ? Math.sin(Math.PI * clamp((t - (near - 0.45)) / 0.6)) : 0, happy: t > G8.catches[2] + 0.2, seed: 800 });
    if (t > G8.sticks[0]) label(ctx, 'tagged', 540, 470, { size: 30, col: SB.red, alpha: tw(t, G8.sticks[0], 0.3) * (1 - tw(t, G8.catches[0] - 0.8, 0.4)) });
    const cheer = t > G8.catches[2];
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: cheer ? 'happy' : 'normal', look: 0.6, armL: cheer ? 1.3 : 0.2, armR: cheer ? 1.3 + 0.3 * Math.sin(t * 9) : 0.3, blush: 0.5, mouth: cheer ? 'open' : 'none' });
  }

  // ======================= 9: memory (tech) =======================
  function sceneMemory(ctx, t) {
    const M = S.memory;
    blueprint(ctx);
    const x0 = 120, x1 = 960, y0 = 1180, y1 = 560;
    crisp(ctx, (c) => { c.moveTo(x0, y1 - 20); c.lineTo(x0, y0); c.lineTo(x1, y0); }, { lw: 3 });
    arrowHead(ctx, x1 + 6, y0, 0, 16, BP.line); arrowHead(ctx, x0, y1 - 26, -Math.PI / 2, 16, BP.line);
    mono(ctx, 'time', x1 - 10, y0 + 46, { size: 24, color: BP.dim, align: 'right', weight: 400 });
    mono(ctx, 'antibodies', x0 + 16, y1 - 10, { size: 24, color: BP.dim, weight: 400 });
    const curve = (u0, u1, peak, w) => (u) => { const z = (u - u0) / (u1 - u0); return z < 0 || z > 1.6 ? 0 : peak * Math.exp(-((z - 0.6) ** 2) / w); };
    const first = curve(0.02, 0.42, 0.25, 0.12), second = curve(0.55, 0.72, 0.95, 0.05);
    const draw = (fn, prog, uA, uB, col, lw) => {
      if (prog <= 0) return;
      crisp(ctx, (c) => { for (let k = 0; k <= 120 * prog; k++) { const u = lerp(uA, uB, k / 120); const x = lerp(x0, x1, u), y = y0 - fn(u) * (y0 - y1); k ? c.lineTo(x, y) : c.moveTo(x, y); } }, { stroke: col, lw });
    };
    draw(first, tw(t, M.first0, M.first1 - M.first0), 0, 0.52, BP.line, 4);
    draw(second, tw(t, M.second0, M.second1 - M.second0), 0.52, 1, BP.acc, 5);
    mono(ctx, '1st time: slow, small', 150, y0 - 330, { size: 24, color: BP.line, weight: 400, alpha: tw(t, M.first1 - 0.5, 0.4) });
    if (t > M.big) mono(ctx, 'next time: fast, strong', 520, y1 + 20, { size: 26, color: BP.acc, alpha: tw(t, M.big, 0.3) });
    // memory cell saved
    const sv = t < M.save ? 0 : tw(t, M.save, 0.35, ease.outBack);
    if (sv > 0.001) {
      ctx.save(); ctx.translate(540, 1330); ctx.scale(sv, sv);
      box(ctx, -250, -50, 500, 100, 50, { stroke: BP.acc, lw: 3.5, fill: 'rgba(224,100,90,0.12)' });
      neutrophil(ctx, -190, 0, 28);
      mono(ctx, 'memory cell saved', 30, 10, { size: 30, color: BP.line, align: 'center' });
      ctx.restore();
    }
    if (t > M.big) { const f = Math.exp(-(t - M.big) * 3); const px = lerp(x0, x1, 0.55 + 0.6 * 0.17), py = y0 - 0.95 * (y0 - y1); crisp(ctx, (c) => c.arc(px, py, 20 + 60 * (1 - f), 0, Math.PI * 2), { stroke: BP.acc, lw: 3, alpha: f }); }
  }

  // ======================= 10: next: your skin (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    // the skin wall: 12 bricks, 3 rows of 4
    const bw = 210, bh = 90, wx = 540 - 2 * bw - 10, wy = 1000;
    X.bricks.forEach((b, i) => {
      const r = Math.floor(i / 4), c = i % 4;
      const drop = t < b ? 0 : tw(t, b - 0.05, 0.3);
      if (drop <= 0) return;
      const x = wx + c * (bw + 6) + (r % 2 ? bw / 2 - 50 : 0), y = wy - r * (bh + 6);
      G.rrect(ctx, x, lerp(y - 300, y, ease.outBounce(drop)), bw - 10, bh, 10, { fill: [SB.s2, '#F6C6BC', SB.s2][r], seed: 900 + i, lw: 4, hatch: { color: 'rgba(122,90,58,0.15)', gap: 8 } });
    });
    if (t > X.bricks[11]) label(ctx, 'your skin', 540, wy + bh + 60, { size: 32 });
    // germs bounce off the top of the wall
    for (let i = 0; i < 3; i++) {
      const ph = ((t - X.bricks[11]) * 0.9 + i / 3) % 1;
      if (t < X.bricks[11]) break;
      const x = 280 + i * 260, y = 560 + Math.abs(Math.sin(ph * Math.PI)) * -0 + (1 - Math.abs(Math.cos(ph * Math.PI))) * 180;
      germ(ctx, x, y, 1.1, t, 20 + i);
    }
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(540, 1270); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 11', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 880, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { splinter: sceneSplinter, alarm: sceneAlarm, responders: sceneResponders, eaters: sceneEaters, poster: scenePoster, node: sceneNode, antibodies: sceneAntibodies, tag: sceneTag, memory: sceneMemory, next: sceneNext };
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
