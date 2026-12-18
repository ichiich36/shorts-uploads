// THE FILM: How Your Body Works, part 13 (the liver), in the fixed explainer look. Pure function of t.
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
  // v2: inside a zoomed scene no text is smaller than 32 px on the phone screen
  const minSize = (size) => (FIT.inScene && size ? Math.max(size, 32 / FIT.s) : size);
  const mono = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: MONO, weight: 700, boil: 0, ...o, ...(o.size ? { size: minSize(o.size) } : {}) });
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
    ctx.save(); if (FIT.base) ctx.setTransform(FIT.base); ctx.drawImage(c, 0, 0, W, H); ctx.restore();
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
    ctx.save(); if (FIT.base) ctx.setTransform(FIT.base); ctx.drawImage(c, 0, 0, W, H); ctx.restore();
  }

  // title top left, progress badge top right
  function chrome(ctx, sc, t) {
    const tech = sc.kind === 'tech';
    const u = clamp((t - sc.t0) / (sc.t1 - sc.t0));
    const col = tech ? BP.line : SB.ink, acc = tech ? BP.acc : SB.red;
    const x = V ? 70 : 96, y = V ? 300 : 104;
    const tsz = Math.min(54, Math.floor(54 * (V ? 680 : 1400) / Math.max(1, G.measure(ctx, sc.title, 54, MONO, 700))));
    mono(ctx, sc.title, x, y, { size: tsz, color: col, weight: 700 });
    const tw0 = G.measure(ctx, sc.title, tsz, MONO, 700);
    ctx.fillStyle = acc; ctx.fillRect(x, y + 18, Math.min(tw0, 70 + 900 * io(clamp((t - sc.t0) / 0.6))), 7);
    if (S.SERIES) mono(ctx, S.SERIES, x, y + 62, { size: 27, color: tech ? BP.dim : 'rgba(59,42,30,0.6)', weight: 400 });
    // badge
    const bx = V ? W - 205 : W - 116, by = V ? 280 : 92, r = 50;
    ctx.save();
    ctx.fillStyle = tech ? 'rgba(15,22,64,0.9)' : 'rgba(243,235,217,0.95)';
    ctx.beginPath(); ctx.arc(bx, by, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.strokeStyle = tech ? BP.grid : SB.s1; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = acc; ctx.beginPath(); ctx.arc(bx, by, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, u) * Math.PI * 2); ctx.stroke();
    ctx.restore();
    mono(ctx, `${sc.i + 1}/${SCENES.length}`, bx, by + 11, { size: 31, color: col, align: 'center' });
    clockPill(ctx, sc, x, y + 124);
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
  const label = (ctx, str, x, y, { size: size0 = 26, col = SB.ink, bg = 'rgba(255,253,246,0.92)', align = 'center', alpha = 1 } = {}) => {
    if (alpha <= 0.01) return;
    const size = minSize(size0);
    const w = G.measure(ctx, str, size, MONO, 700), x0 = align === 'center' ? x - w / 2 : x;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = bg; ctx.fillRect(x0 - 10, y - size, w + 20, size + 12); ctx.restore();
    mono(ctx, str, x, y, { size, color: col, align, alpha });
  };

  // ---------- part 13 actors (liver) ----------
  const BLUE = '#9FC3E6', SKIN = '#F2B8A0', LIVER = '#B5524A', CELL = '#E9B49A', BILE = '#C9B03A', UREA = '#F2D36B';
  const wobble = (t, t0, f = 26, d = 3) => (t > t0 ? Math.sin((t - t0) * f) * Math.exp(-(t - t0) * d) : 0);
  // clock pill under the title (doctor's view: the real time / size scale)
  function clockPill(ctx, sc, x, y) {
    if (!sc.clock) return;
    const tech = sc.kind === 'tech';
    const col = tech ? BP.line : SB.ink, acc = tech ? BP.acc : SB.red;
    const w = G.measure(ctx, sc.clock, 30, MONO, 700) + 84;
    box(ctx, x, y - 29, w, 54, 27, { stroke: acc, lw: 3, fill: tech ? 'rgba(15,22,64,0.9)' : 'rgba(255,253,246,0.92)' });
    crisp(ctx, (c) => { c.moveTo(x + 42, y - 2); c.arc(x + 30, y - 2, 12, 0, Math.PI * 2); c.moveTo(x + 30, y - 2); c.lineTo(x + 30, y - 10); c.moveTo(x + 30, y - 2); c.lineTo(x + 36, y + 1); }, { stroke: acc, lw: 2.5 });
    mono(ctx, sc.clock, x + 58, y + 9, { size: 30, color: col });
  }
  const bpLabel = (ctx, s, x, y, o = {}) => label(ctx, s, x, y, { size: 26, col: BP.line, bg: 'rgba(15,22,64,0.9)', ...o });
  // liver outline: big right lobe on the left of the picture (viewer faces the person), thin left lobe to the right
  function liverPts(cx, cy, s) {
    const pts = [];
    for (let j = 0; j < 72; j++) {
      const a = (j / 72) * Math.PI * 2;
      const r = 1 + 0.25 * Math.cos(a) - 0.12 * Math.sin(2 * a);
      pts.push([cx - Math.cos(a) * 280 * r * s, cy + Math.sin(a) * 150 * s * (1 - 0.35 * Math.max(0, Math.cos(a)))]);
    }
    return pts;
  }
  const polyPath = (c, pts) => { pts.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  function bbox(pts) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
  const face = (ctx, x, y, s = 1, happy = true) => {
    ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(x - 12 * s, y, 4.5 * s, 0, Math.PI * 2); ctx.arc(x + 12 * s, y, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = SB.ink; ctx.lineWidth = 3 * s; ctx.beginPath();
    if (happy) ctx.arc(x, y + 8 * s, 8 * s, 0.2, Math.PI - 0.2); else ctx.arc(x, y + 20 * s, 8 * s, Math.PI + 0.3, -0.3);
    ctx.stroke();
  };
  function kidney(ctx, x, y, s, seed, flip = 1) {
    const pts = []; for (let j = 0; j <= 48; j++) { const a = (j / 48) * Math.PI * 2; const dent = Math.exp(-((a - Math.PI) ** 2) / 0.25) * 0.45; pts.push([x + flip * Math.cos(a) * 70 * s * (1 - dent), y + Math.sin(a) * 110 * s]); }
    G.shape(ctx, pts, { fill: '#C46A5A', seed, lw: 4, hatch: { color: 'rgba(59,42,30,0.15)', gap: 9 } });
  }
  // growth fill of a liver outline: drawn region = left part of the bbox up to fraction f
  function liverFill(ctx, pts, f, fill, alpha = 1) {
    const [x0, y0, x1, y1] = bbox(pts);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.beginPath(); ctx.rect(x0 - 10, y0 - 10, (x1 - x0 + 20) * f, y1 - y0 + 20); ctx.clip();
    crisp(ctx, (c) => polyPath(c, pts), { fill, lw: 4, stroke: BP.acc }); ctx.restore();
  }

  // ======================= 1: it grows back (tech) =======================
  function sceneRegrow(ctx, t) {
    const P = S.regrow;
    blueprint(ctx);
    const pts = liverPts(570, 790, 1.15), [x0, , x1] = bbox(pts), xc = x0 + (x1 - x0) / 3;
    crisp(ctx, (c) => polyPath(c, pts), { lw: 3, stroke: BP.dim, dash: [10, 10] });
    const grow = tw(t, P.count0, P.count1 - P.count0, ease.inOutQuad);
    const cutK = tw(t, P.cut, 0.3), fall = tw(t, P.fall, 0.8);
    if (t < P.count0) {
      liverFill(ctx, pts, 1 / 3, 'rgba(224,100,90,0.35)');
      // the removed two thirds slide down and fade
      if (fall < 1) { ctx.save(); ctx.translate(0, 160 * fall); ctx.globalAlpha = 1 - fall; ctx.beginPath(); ctx.rect(xc, 0, W, H); ctx.clip(); crisp(ctx, (c) => polyPath(c, pts), { fill: 'rgba(232,236,255,0.18)', lw: 4 }); ctx.restore(); }
      if (cutK > 0) crisp(ctx, (c) => { c.moveTo(xc, 560); c.lineTo(xc, 560 + 480 * cutK); }, { lw: 4, stroke: BP.acc, dash: [14, 10] });
    } else liverFill(ctx, pts, 1 / 3 + (2 / 3) * grow, 'rgba(224,100,90,0.35)');
    const pct = t < P.count0 ? (t > P.fall ? 33 : 100) : 33 + 67 * grow;
    const pop = t > P.count1 ? Math.exp(-(t - P.count1) * 6) : 0;
    ctx.save(); ctx.translate(500, 1170); ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    mono(ctx, `${Math.round(pct)} %`, 0, 0, { size: 118, color: pct >= 99.5 ? BP.acc : BP.line, align: 'center' });
    ctx.restore();
    mono(ctx, 'liver size', 500, 1230, { size: 28, color: BP.line, align: 'center' });
    if (t > P.fall) bpLabel(ctx, '2/3 removed', 720, 1010, { alpha: tw(t, P.fall, 0.3) * (1 - tw(t, P.count0, 0.3)), col: BP.acc });
    if (t > P.done) bpLabel(ctx, 'grows back to full size', 500, 1340, { alpha: tw(t, P.done, 0.3), col: BP.acc, size: 28 });
  }

  // ======================= 2: under your ribs (story) =======================
  function sceneWhere(ctx, t) {
    const P = S.where;
    storybook(ctx);
    const k = tw(t, P.torso, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(500, 930); ctx.scale(k, k);
      G.ellipse(ctx, 0, -470, 95, 110, { fill: SKIN, seed: 1601, lw: 4 });
      G.rrect(ctx, -250, -350, 500, 640, 160, { fill: SKIN, seed: 1602, lw: 4.5 });
      ctx.restore();
    }
    const lk = tw(t, P.liver, 0.5, ease.outBack);
    if (lk > 0.01) {
      ctx.save(); ctx.translate(420, 860); ctx.scale(lk * 0.55, lk * 0.55);
      G.shape(ctx, liverPts(0, 0, 1), { fill: LIVER, seed: 1603, lw: 6, hatch: { color: 'rgba(59,42,30,0.18)', gap: 9 } });
      face(ctx, -60, -20, 1.6);
      ctx.restore();
    }
    const rk = tw(t, P.ribs, 0.5);
    if (rk > 0) for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = rk; G.line(ctx, [[290, 650 + i * 52], [500, 690 + i * 52 + 30], [710, 650 + i * 52]], { lw: 5, seed: 1610 + i }); ctx.restore(); }
    if (rk > 0) label(ctx, 'ribs protect it', 500, 590, { size: 28, alpha: rk });
    label(ctx, 'your right side', 300, 1300, { size: 26, alpha: tw(t, P.liver, 0.4) });
    if (t > P.kg) label(ctx, 'largest internal organ · ~1.5 kg', 500, 1200, { size: 28, col: SB.red, alpha: tw(t, P.kg, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: two pipes in (tech) =======================
  function scenePipes(ctx, t) {
    const P = S.pipes;
    blueprint(ctx);
    const pts = liverPts(560, 780, 1.05);
    crisp(ctx, (c) => polyPath(c, pts), { lw: 4, fill: 'rgba(232,236,255,0.06)' });
    const L = P.labels.map((l) => tw(t, l, 0.35));
    const pipe = (x0, y0, x1, y1, w, col, dash) => crisp(ctx, (c) => { c.moveTo(x0, y0); c.bezierCurveTo(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, x1, y1); }, { lw: w, stroke: col, dash });
    pipe(380, 1340, 450, 900, 6, BP.acc);          // hepatic artery
    pipe(540, 1340, 520, 910, 16, BP.line);       // portal vein
    pipe(600, 470, 580, 650, 12, BP.dim);         // hepatic vein (out)
    pipe(660, 905, 760, 1340, 5, '#9DBF94', [10, 8]);   // bile duct
    // flow dots
    if (t > P.flow) for (let i = 0; i < 6; i++) {
      const u = ((t - P.flow) * 0.6 + i / 6) % 1;
      crisp(ctx, (c) => c.arc(lerp(540, 522, u), lerp(1330, 920, u), 9, 0, Math.PI * 2), { fill: BP.line, stroke: null });
      if (i % 2 === 0) crisp(ctx, (c) => c.arc(lerp(380, 450, u), lerp(1330, 905, u), 7, 0, Math.PI * 2), { fill: BP.acc, stroke: null });
    }
    bpLabel(ctx, 'hepatic artery = oxygen', 260, 1180, { alpha: L[0], col: BP.acc });
    bpLabel(ctx, 'portal vein = from the gut', 560, 1395, { alpha: L[1] });
    bpLabel(ctx, 'hepatic vein = out', 620, 520, { alpha: L[2] });
    bpLabel(ctx, 'bile duct', 800, 1180, { alpha: L[3], col: '#9DBF94' });
    bpLabel(ctx, '~75 % of its blood comes from the gut', 540, 1040, { alpha: L[1], size: 24 });
  }

  // ======================= 4: the lobules (story) =======================
  function sceneLobule(ctx, t) {
    const P = S.lobule;
    storybook(ctx);
    const cx = 480, cy = 900, R = 300, hk = tw(t, P.hex, 0.5, ease.outBack);
    if (hk > 0.01) {
      const hex = []; for (let j = 0; j < 6; j++) { const a = Math.PI / 6 + (j * Math.PI) / 3; hex.push([cx + Math.cos(a) * R * hk, cy + Math.sin(a) * R * hk]); }
      G.shape(ctx, hex, { fill: '#F6DCCB', seed: 1701, lw: 5 });
      // portal triads at the corners: artery, vein, bile duct
      hex.forEach(([x, y], j) => { [[SB.red, -10], [BLUE, 6], ['#9DBF94', 0]].forEach(([c, dx], q) => G.ellipse(ctx, x + dx, y + (q === 2 ? 12 : -4), 8, 8, { fill: c, seed: 1710 + j * 3 + q, lw: 2 })); });
      // cell rows: spokes from the corners toward the central vein
      for (let sp = 0; sp < 6; sp++) {
        const s = tw(t, P.rows[Math.min(sp, 4)] + (sp === 5 ? 0.35 : 0), 0.4, ease.outBack); if (s <= 0.01) continue;
        const a = (sp * Math.PI) / 3;
        for (let q = 1; q <= 4; q++) {
          const r = R * 0.2 + q * R * 0.15, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
          G.rrect(ctx, -22, -18, 44, 36, 10, { fill: CELL, seed: 1720 + sp * 5 + q, lw: 2.5 });
          if (q === 2) face(ctx, 0, -2, 0.55);
          ctx.restore();
        }
      }
      const v = tw(t, P.vein, 0.4, ease.outBack);
      G.ellipse(ctx, cx, cy, 34 + 6 * v, 34 + 6 * v, { fill: '#6E8FB5', seed: 1702, lw: 4 });
    }
    label(ctx, 'hepatocytes = liver cells', 480, 1300, { size: 26, alpha: tw(t, P.rows[0], 0.4) });
    if (t > P.vein) label(ctx, 'central vein', 480, 830, { size: 26, col: SB.red, alpha: tw(t, P.vein, 0.3) });
    label(ctx, 'lobule: tiny hexagon', 480, 560, { size: 30, alpha: hk });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: the sugar bank (tech) =======================
  function sceneSugar(ctx, t) {
    const P = S.sugar;
    blueprint(ctx);
    // glycogen: a branching tree of glucose beads
    const root = [330, 1150];
    const tips = [];
    const branch = (x, y, a, len, d) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; crisp(ctx, (c) => { c.moveTo(x, y); c.lineTo(x2, y2); }, { lw: 3 }); if (d === 0) { tips.push([x2, y2]); return; } branch(x2, y2, a - 0.45, len * 0.72, d - 1); branch(x2, y2, a + 0.45, len * 0.72, d - 1); };
    branch(root[0], root[1], -Math.PI / 2, 170, 3);
    const nStore = P.store.filter((s) => t > s).length, nRel = P.release.filter((s) => t > s).length;
    tips.forEach(([x, y], i) => {
      const filled = i < nStore * 2 && i >= nRel * 1.6;
      if (filled) crisp(ctx, (c) => c.arc(x, y, 14, 0, Math.PI * 2), { fill: BP.acc, stroke: BP.line, lw: 2 });
    });
    bpLabel(ctx, 'glycogen = stored sugar', 330, 1250, { alpha: tw(t, P.store[0], 0.4) });
    // flying dots: meal -> tree, then tree -> blood
    P.store.forEach((s, i) => { const u = clamp((t - (s - 0.5)) / 0.5); if (u <= 0 || u >= 1) return; const [tx, ty] = tips[i * 2]; crisp(ctx, (c) => c.arc(lerp(120, tx, u), lerp(560, ty, u), 12, 0, Math.PI * 2), { fill: BP.acc, stroke: null }); });
    P.release.forEach((s, i) => { const u = clamp((t - s) / 0.6); if (u <= 0 || u >= 1) return; const [tx, ty] = tips[Math.min(tips.length - 1, i * 2)]; crisp(ctx, (c) => c.arc(lerp(tx, 780, u), lerp(ty, 900, u), 12, 0, Math.PI * 2), { fill: BP.acc, stroke: null }); });
    if (t > P.meal) bpLabel(ctx, 'after a meal', 200, 520, { alpha: tw(t, P.meal, 0.3) * (1 - tw(t, P.skip, 0.3)) });
    // blood sugar gauge: stays level
    box(ctx, 740, 620, 80, 600, 40, { lw: 3 });
    ctx.fillStyle = 'rgba(224,100,90,0.55)'; ctx.fillRect(746, 920 + 8 * Math.sin(t * 2), 68, 294 - 8 * Math.sin(t * 2));
    crisp(ctx, (c) => { c.moveTo(700, 920); c.lineTo(860, 920); }, { lw: 2, stroke: BP.dim, dash: [8, 8] });
    mono(ctx, 'blood sugar', 780, 1270, { size: 24, color: BP.line, align: 'center' });
    if (t > P.skip) { bpLabel(ctx, 'breakfast skipped', 560, 520, { alpha: tw(t, P.skip, 0.3), col: BP.acc }); bpLabel(ctx, 'stays level', 780, 1320, { alpha: tw(t, P.release[2], 0.3), col: BP.acc }); }
  }

  // ======================= 6: the clean-up (story) =======================
  function sceneAmmonia(ctx, t) {
    const P = S.ammonia;
    storybook(ctx);
    const cx = 470, cy = 880;
    G.rrect(ctx, cx - 140, cy - 130, 280, 260, 70, { fill: CELL, seed: 1801, lw: 4.5 });
    face(ctx, cx, cy - 30, 1.5, true);
    label(ctx, 'liver cell', cx, cy + 190, { size: 26 });
    P.toxins.forEach((s, i) => {
      const u = clamp((t - s) / 1.2), conv = P.convert[i];
      if (t < s || t > conv + 0.1) return;
      const x = lerp(90, cx - 120, u), y = cy - 80 + i * 80;
      G.ellipse(ctx, x, y, 34, 30, { fill: '#9DBF94', seed: 1810 + i, lw: 3 });
      face(ctx, x, y - 6, 0.6, false);
    });
    P.convert.forEach((s, i) => {
      const u = clamp((t - s) / 1.4); if (u <= 0) return;
      const x = lerp(cx + 120, 800, u), y = lerp(cy - 60 + i * 60, 1100 + (i - 1) * 40, u * u);
      if (t > P.kidney + 0.6) return;
      G.ellipse(ctx, x, y, 22, 28, { fill: UREA, seed: 1820 + i, lw: 3 });
    });
    if (t > P.toxins[0]) label(ctx, 'ammonia (toxic)', 200, 690, { size: 26, col: SB.red, alpha: tw(t, P.toxins[0], 0.3) });
    if (t > P.convert[0]) label(ctx, 'urea (harmless)', 770, 690, { size: 26, alpha: tw(t, P.convert[0], 0.3) });
    const kk = tw(t, P.kidney - 0.4, 0.5, ease.outBack);
    if (kk > 0.01) { ctx.save(); ctx.translate(800, 1180); ctx.scale(kk, kk); kidney(ctx, -60, 0, 0.6, 1830, 1); kidney(ctx, 60, 0, 0.6, 1831, -1); ctx.restore(); label(ctx, 'kidneys flush it out', 700, 1330, { size: 26, alpha: kk }); }
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: 'happy', look: 0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5, mouth: 'smile' });
  }

  // ======================= 7: bile (tech) =======================
  function sceneBile(ctx, t) {
    const P = S.bile;
    blueprint(ctx);
    // gallbladder: pear shape with a rising fill
    const gx = 280, gy = 820;
    const pear = []; for (let j = 0; j <= 48; j++) { const a = (j / 48) * Math.PI * 2; const r = 1 + 0.35 * Math.sin(a); pear.push([gx + Math.cos(a) * 110 * r * 0.8, gy + Math.sin(a) * 170]); }
    const f = tw(t, P.fill, 1.8);
    ctx.save(); ctx.beginPath(); polyPath(ctx, pear); ctx.clip(); ctx.fillStyle = 'rgba(201,176,58,0.75)'; ctx.fillRect(gx - 200, gy + 180 - 360 * f, 400, 400); ctx.restore();
    crisp(ctx, (c) => polyPath(c, pear), { lw: 4 });
    bpLabel(ctx, 'gallbladder (storage)', gx, gy + 250);
    if (t > P.litre) bpLabel(ctx, 'bile: up to ~1 L a day', 500, 560, { alpha: tw(t, P.litre, 0.3), col: BP.acc, size: 30 });
    // duct to the gut, bile squirts along it
    crisp(ctx, (c) => { c.moveTo(gx, gy - 170); c.bezierCurveTo(gx + 120, gy - 300, 560, gy - 150, 580, gy + 60); }, { lw: 4, stroke: BP.dim });
    const sq = tw(t, P.squirt, 0.6);
    if (sq > 0 && sq < 1) for (let i = 0; i < 4; i++) { const u = clamp(sq * 1.3 - i * 0.1); const x = lerp(gx, 580, u), y = lerp(gy - 170, gy + 60, u) - Math.sin(u * Math.PI) * 120; crisp(ctx, (c) => c.arc(x, y, 9, 0, Math.PI * 2), { fill: BILE, stroke: null }); }
    // fat: one big drop -> many small droplets
    const stage = P.split.filter((s) => t > s).length;
    const n = [1, 4, 12, 30][stage], R = [120, 62, 36, 22][stage];
    const pop = stage ? Math.exp(-(t - P.split[stage - 1]) * 6) : 0;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, rr = n === 1 ? 0 : 34 * Math.sqrt(i + 0.5) * (R / 22) * 0.55;
      const x = 730 + Math.cos(a) * rr * (1 + 0.15 * pop), y = 1060 + Math.sin(a) * rr * (1 + 0.15 * pop);
      crisp(ctx, (c) => c.arc(x, y, R, 0, Math.PI * 2), { lw: 3, stroke: '#F2D36B', fill: 'rgba(242,211,107,0.18)' });
    }
    bpLabel(ctx, stage ? 'emulsified = tiny droplets' : 'a fat drop', 730, 1330, { col: stage ? BP.acc : BP.line });
    if (t > P.squirt) mono(ctx, 'bile works like dish soap on fat', 500, 1400, { size: 24, color: BP.line, align: 'center', weight: 400, alpha: tw(t, P.squirt, 0.3) });
  }

  // ======================= 8: blood builders (story) =======================
  function sceneProteins(ctx, t) {
    const P = S.proteins;
    storybook(ctx);
    // blood vessel band
    G.rrect(ctx, 60, 1010, 880, 120, 60, { fill: '#F2C4BC', seed: 1901, lw: 4 });
    label(ctx, 'blood', 140, 1180, { size: 24 });
    G.rrect(ctx, 120, 620, 260, 250, 70, { fill: CELL, seed: 1902, lw: 4.5 });
    face(ctx, 250, 720, 1.4, true);
    label(ctx, 'liver cell', 250, 600, { size: 26 });
    P.beads.forEach((s, i) => {
      const u = clamp((t - s) / 1.6); if (u <= 0) return;
      const x = lerp(330, 560 + i * 120, u), y = lerp(800, 1070, Math.min(1, u * 1.4));
      for (let b = 0; b < 3; b++) G.ellipse(ctx, x + b * 22, y, 13, 13, { fill: BLUE, seed: 1910 + i * 3 + b, lw: 2.5 });
    });
    if (t > P.beads[0]) label(ctx, 'albumin', 640, 960, { size: 28, col: SB.ink, alpha: tw(t, P.beads[0], 0.3) });
    // clotting factors (little orange stars) travel to a cut on the right
    const fk = clamp((t - P.factors) / 1.6);
    if (fk > 0) for (let i = 0; i < 4; i++) { const u = clamp(fk * 1.2 - i * 0.07); const x = lerp(330, 800, u), y = lerp(780, 700 + i * 20, u) - Math.sin(u * Math.PI) * 80; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillStyle = '#E8954A'; ctx.beginPath(); for (let q = 0; q < 10; q++) { const r = q % 2 ? 7 : 16; ctx.lineTo(Math.cos((q * Math.PI) / 5) * r, Math.sin((q * Math.PI) / 5) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (t > P.factors) label(ctx, 'clotting factors', 640, 560, { size: 28, col: SB.red, alpha: tw(t, P.factors, 0.3) });
    // skin with a cut, sealed by a net
    const seal = tw(t, P.seal, 0.6);
    G.rrect(ctx, 640, 760, 130, 90, 14, { fill: SKIN, seed: 1920, lw: 3.5 });
    G.rrect(ctx, 800 - 20 * seal, 760, 130, 90, 14, { fill: SKIN, seed: 1921, lw: 3.5 });
    if (seal < 1) { ctx.fillStyle = `rgba(200,40,40,${0.8 * (1 - seal)})`; ctx.fillRect(772, 800, 28 - 20 * seal, 70 + 40 * (1 - seal)); }
    if (seal > 0) { ctx.strokeStyle = `rgba(232,149,74,${seal})`; ctx.lineWidth = 3; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.moveTo(760, 770 + q * 16); ctx.lineTo(800, 778 + q * 16); ctx.stroke(); } label(ctx, 'cut sealed', 780, 910, { size: 26, col: SB.red, alpha: seal }); }
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.seal ? 'happy' : 'focus', look: -0.5, lookY: -0.4, armL: 0.3, armR: t > P.seal ? 1.4 : 0.3, blush: 0.5 });
  }

  // ======================= 9: growing back (tech) =======================
  const REGEN_PTS = liverPts(570, 830, 1.15);
  const REGEN_CELLS = (() => { const [x0, y0, x1, y1] = bbox(REGEN_PTS); const p = new Path2D(); REGEN_PTS.forEach(([x, y], j) => (j ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath();
    const c = document.createElement('canvas').getContext('2d'); const out = [];
    for (let y = y0 + 22; y < y1; y += 40) for (let x = x0 + 22 + ((y / 40) % 2) * 20; x < x1; x += 40) if (c.isPointInPath(p, x, y)) out.push([x, y, (x - x0) / (x1 - x0)]);
    return out; })();
  function sceneRegen(ctx, t) {
    const P = S.regen;
    blueprint(ctx);
    crisp(ctx, (c) => polyPath(c, REGEN_PTS), { lw: 3, stroke: BP.dim, dash: [10, 10] });
    const nDiv = P.divide.filter((d) => t > d).length;
    const frontier = (k) => 1 / 3 + (2 / 3) * (k / P.divide.length);
    const f = frontier(nDiv);
    REGEN_CELLS.forEach(([x, y, fx]) => {
      if (fx > f) return;
      const born = fx > 1 / 3 ? P.divide[Math.min(P.divide.length - 1, Math.max(0, Math.ceil((fx - 1 / 3) / (2 / 3) * P.divide.length) - 1))] : -1;
      const s = born < 0 ? 1 : tw(t, born, 0.35, ease.outBack);
      crisp(ctx, (c) => c.arc(x, y, 15 * s, 0, Math.PI * 2), { lw: 2.5, stroke: BP.acc, fill: 'rgba(224,100,90,0.3)' });
    });
    // one cell splitting in two, zoomed, top right
    const ph = nDiv ? clamp((t - P.divide[nDiv - 1]) / 0.6) : 0;
    const zx = 780, zy = 560;
    box(ctx, zx - 130, zy - 80, 260, 160, 20, { lw: 2.5, stroke: BP.dim, fill: 'rgba(15,22,64,0.9)' });
    const sep = 40 * ph;
    for (const sgn of nDiv ? [-1, 1] : [0]) crisp(ctx, (c) => c.arc(zx + sgn * sep, zy, 44 - 8 * ph * (nDiv ? 1 : 0), 0, Math.PI * 2), { lw: 3, stroke: BP.acc, fill: 'rgba(224,100,90,0.3)' });
    mono(ctx, 'mitosis = cell splits', zx, zy + 115, { size: 22, color: BP.line, align: 'center', weight: 400 });
    const pct = Math.round(100 * f);
    const pop = t > P.full ? Math.exp(-(t - P.full) * 6) : 0;
    ctx.save(); ctx.translate(500, 1210); ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    mono(ctx, `${pct} %`, 0, 0, { size: 104, color: pct >= 100 ? BP.acc : BP.line, align: 'center' });
    ctx.restore();
    bpLabel(ctx, t > P.full ? 'full size again' : 'remaining cells divide', 500, 1330, { col: t > P.full ? BP.acc : BP.line, size: 28 });
  }

  // ======================= 10: next: your kidneys (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    X.pop.forEach((p, i) => {
      const s = tw(t, p, 0.5, ease.outBack); if (s <= 0.01) return;
      ctx.save(); ctx.translate(i ? 640 : 360, 820); ctx.scale(s * 1.6, s * 1.6); kidney(ctx, 0, 0, 1, 2001 + i, i ? -1 : 1); face(ctx, i ? -8 : 8, -10, 0.9); ctx.restore();
    });
    X.drops.forEach((d, i) => { const k = clamp((t - d) / 0.9); if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - k; G.ellipse(ctx, 330 + i * 70, lerp(1040, 1160, k), 12, 16, { fill: '#C9D6E0', seed: 2010 + i, lw: 3 }); ctx.restore(); });
    if (t > X.pop[1] + 0.4) label(ctx, 'your kidneys', 500, 1080, { size: 32 });
    label(ctx, 'filter ~180 litres a day', 500, 560, { size: 28, col: SB.red, alpha: tw(t, X.drops[0], 0.4) });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1270); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 14', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { regrow: sceneRegrow, where: sceneWhere, pipes: scenePipes, lobule: sceneLobule, sugar: sceneSugar, ammonia: sceneAmmonia, bile: sceneBile, proteins: sceneProteins, regen: sceneRegen, next: sceneNext };
  // ---------- v2 (Ali 18.12.: "100x better"): auto-fit, mascot, captions ----------
  // AUTO-FIT: every scene is measured once (content bounding box at 3 moments, without background, mascot
  // and header) and then zoomed so the picture fills the free phone area. Scene functions stay unchanged.
  const FIT = { base: null, cache: {}, measuring: false, inScene: false, s: 1,
    box: V ? { x0: 46, x1: W - 46, y0: 478, y1: 1262 } : { x0: 80, x1: W - 80, y0: 200, y1: H - 170 }, max: 1.75 };
  function measureScene(sc, guess = 1.3) {
    const cv = document.createElement('canvas'); cv.width = W / 2; cv.height = H / 2;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const bgc = document.createElement('canvas'); bgc.width = W / 2; bgc.height = H / 2;
    const bx = bgc.getContext('2d', { willReadFrequently: true });
    bx.scale(0.5, 0.5); FIT.base = bx.getTransform(); (sc.kind === 'tech' ? blueprint : storybook)(bx);
    const bg = bx.getImageData(0, 0, W / 2, H / 2).data;
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    const keep = Ch.claude; Ch.claude = () => {}; FIT.measuring = true; FIT.inScene = true; FIT.s = guess;
    for (const f of [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.87, 0.97]) {
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W / 2, H / 2); cx.scale(0.5, 0.5); FIT.base = cx.getTransform();
      try { DRAW[sc.id](cx, lerp(sc.t0, sc.t1, f)); } catch (e) { /* measuring is best effort */ }
      const d = cx.getImageData(0, 0, W / 2, H / 2).data, w2 = W / 2, h2 = H / 2;
      const rows = new Uint16Array(h2), cols = new Uint16Array(w2);
      for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
        const i = (y * w2 + x) * 4;
        if (Math.abs(d[i] - bg[i]) + Math.abs(d[i + 1] - bg[i + 1]) + Math.abs(d[i + 2] - bg[i + 2]) > 28) { rows[y]++; cols[x]++; }
      }
      for (let y = 0; y < h2; y++) if (rows[y] > 2) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let x = 0; x < w2; x++) if (cols[x] > 2) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    }
    Ch.claude = keep; FIT.measuring = false; FIT.inScene = false;
    if (x1 < 0) return { s: 1, dx: 0, dy: 0 };
    const b = { x0: x0 * 2 - 10, x1: x1 * 2 + 10, y0: y0 * 2 - 10, y1: y1 * 2 + 10 }, T = FIT.box;
    const s = Math.max(0.8, Math.min(FIT.max, (T.x1 - T.x0) / (b.x1 - b.x0), (T.y1 - T.y0) / (b.y1 - b.y0)));
    return { s, dx: (T.x0 + T.x1) / 2 - ((b.x0 + b.x1) / 2) * s, dy: (T.y0 + T.y1) / 2 - ((b.y0 + b.y1) / 2) * s };
  }
  // two passes: text grows to 32 px on screen, so the box depends on the zoom; measure again with the found zoom
  const fitFor = (sc) => FIT.cache[sc.id] || (FIT.cache[sc.id] = (() => { let f = measureScene(sc, 1.3); for (let k = 0; k < 2; k++) { const g = measureScene(sc, f.s); if (Math.abs(g.s - f.s) < 0.02) return g; f = g; } return f; })());

  function drawScene(ctx, sc, t) {
    const fit = fitFor(sc);
    ctx.save();
    FIT.base = ctx.getTransform();
    // a slow ease-in-out push-in during each scene (a bit stronger than v1, so nothing stands still)
    const u = clamp((t - sc.t0) / (sc.t1 - sc.t0));
    const z = 1 + 0.045 * io(u);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.translate(fit.dx, fit.dy); ctx.scale(fit.s, fit.s);
    // the mascot is drawn outside the zoom, at its usual size, in the bottom corner
    const calls = [], keep = Ch.claude; Ch.claude = (c, o) => calls.push(o);
    FIT.inScene = true; FIT.s = fit.s;
    DRAW[sc.id](ctx, t);
    FIT.inScene = false; Ch.claude = keep;
    ctx.restore();
    for (const o of calls) keep(ctx, { ...o, x: V ? 905 : o.x, y: V ? 1462 : o.y, s: V ? 0.4 : o.s });
    chrome(ctx, sc, t);
  }

  // CAPTIONS: big word-by-word subtitles of the voice (many watch muted). Times come from caps.js
  // (node engine/tools/caps.js writes it from the vo/*.wav files), otherwise estimated from the line length.
  function captionLines() {
    if (FIT.subs) return FIT.subs;
    const src = globalThis.CAPS || (S.VO || []).map((v) => ({ t: v.at, end: v.at + v.text.split(/\s+/).length / 2.9, text: v.text }));
    const out = [];
    for (const l of src) {
      const ws = (l.words && l.words.length ? l.words.map((w, i, a) => ({ w: w.w, t: w.t, end: w.end ?? (a[i + 1] ? a[i + 1].t : l.end) })) : Subs.words(l));
      let i = 0;
      while (i < ws.length) {
        let n = Math.min(4, ws.length - i);
        if (ws.length - i - n > 0 && ws.length - i - n < 2) n = Math.min(ws.length - i, n + 1); // no lonely last word
        for (let k = n; k >= 2; k--) if (/[,.;:!?]$/.test(ws[i + k - 1].w)) { n = k; break; }
        const ch = ws.slice(i, i + n);
        const next = ws[i + n];
        out.push({ t: ch[0].t, end: Math.min(next ? next.t : l.end + 0.35, ch[ch.length - 1].end + 0.6), words: ch });
        i += n;
      }
    }
    return (FIT.subs = out);
  }
  function captions(ctx, t) {
    const sc = SCENES[Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)))];
    const ln = captionLines().find((c) => t >= c.t - 0.03 && t < c.end);
    if (!ln) return;
    const tech = sc.kind === 'tech';
    const size = V ? 58 : 50, cx = V ? 470 : W / 2, yTop = V ? 1352 : H - 170, maxW = V ? 790 : W * 0.7;
    const ws = ln.words.map((w) => ({ ...w, s: w.w.toLowerCase().replace(/[.,;:!]$/, '') }));
    const sp = size * 0.55;
    const wid = ws.map((w) => G.measure(ctx, w.s, size, MONO, 700));
    // wrap into max 2 lines
    const rows = [[]]; let rw = 0;
    ws.forEach((w, i) => { if (rw + wid[i] > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(i); rw += wid[i] + sp; });
    const lh = size * 1.18, top = yTop, y = top + (rows.length - 1) * lh;
    const pin = ease.outBack(clamp((t - ln.t + 0.03) / 0.16));
    const widest = Math.max(...rows.map((r) => r.reduce((a, i) => a + wid[i], 0) + sp * (r.length - 1)));
    ctx.save();
    ctx.translate(cx, y - size * 0.3); ctx.scale(0.9 + 0.1 * pin, 0.9 + 0.1 * pin); ctx.translate(-cx, -(y - size * 0.3));
    ctx.globalAlpha *= clamp((t - ln.t + 0.03) / 0.08) * (1 - clamp((t - ln.end + 0.08) / 0.08));
    // a card behind the words (navy on blueprint, paper on storybook), with a soft drop shadow
    ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = tech ? 'rgba(10,15,48,0.92)' : 'rgba(255,253,246,0.96)';
    ctx.beginPath(); ctx.roundRect(cx - widest / 2 - 30, top - size * 0.95, widest + 60, rows.length * lh + size * 0.32, 22); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = tech ? 'rgba(232,236,255,0.35)' : 'rgba(59,42,30,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    rows.forEach((r, ri) => {
      const tot = r.reduce((a, i) => a + wid[i], 0) + sp * (r.length - 1);
      let x = cx - tot / 2;
      for (const i of r) {
        const w = ws[i], said = t >= w.t - 0.02, cur = said && (i === ws.length - 1 || t < ws[i + 1].t);
        const base = tech ? BP.line : SB.ink, hot = tech ? '#FFD166' : SB.red;
        const pop = cur ? 1 + 0.12 * Math.max(0, 1 - (t - w.t) / 0.14) : 1;
        ctx.save(); ctx.translate(x + wid[i] / 2, top + ri * lh - size * 0.32); ctx.scale(pop, pop);
        ctx.globalAlpha *= said ? 1 : 0.38;
        mono(ctx, w.s, 0, size * 0.32, { size, color: cur ? hot : base, align: 'center' });
        ctx.restore();
        x += wid[i] + sp;
      }
    });
    ctx.restore();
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
        captions(ctx, t);
        return;
      }
      if (cur.in === 'wipe' && t < cur.t0 + WIPE / 2 && k > 0) {
        drawWipe(ctx, SCENES[k - 1], cur, t, io(clamp((t - (cur.t0 - WIPE / 2)) / WIPE)));
        captions(ctx, t);
        return;
      }
      drawScene(ctx, cur, t);
      captions(ctx, t);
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
