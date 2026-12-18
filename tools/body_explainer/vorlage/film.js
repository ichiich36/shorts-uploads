// THE FILM: How Your Body Works, part 11 (skin: how a cut heals), in the fixed explainer look. Pure function of t.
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

  // ---------- part 11 actors ----------
  const YEL = '#F2D27A';
  // a platelet (story): small lemon disc with dot eyes
  function platelet(ctx, x, y, s, seed, { sticky = 0 } = {}) {
    if (s <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate((U.hash(seed) - 0.5) * 0.8); ctx.scale(s, s);
    G.ellipse(ctx, 0, 0, 26, 17, { fill: sticky > 0.5 ? '#F5C46A' : YEL, seed: 500 + seed, lw: 3 });
    ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(-7, -2, 2.6, 0, Math.PI * 2); ctx.arc(7, -2, 2.6, 0, Math.PI * 2); ctx.fill();
    if (sticky > 0.02) { ctx.strokeStyle = `rgba(122,90,58,${0.6 * sticky})`; ctx.lineWidth = 2.5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 24, 6); ctx.lineTo(k * 34, 12); ctx.stroke(); } }
    ctx.restore();
  }
  // a neutrophil (story): pale round cell, 3-lobed nucleus, dot eyes
  function neuStory(ctx, x, y, r, seed, { mouth = 0 } = {}) {
    G.ellipse(ctx, x, y, r, r * 0.95, { fill: '#E9EEF7', seed: 600 + seed, lw: 4 });
    for (const [dx, dy] of [[-0.35, 0.25], [0, 0.4], [0.35, 0.25]]) { ctx.fillStyle = 'rgba(160,120,200,0.55)'; ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.22, r * 0.08, 0, Math.PI * 2); ctx.arc(x + r * 0.25, y - r * 0.22, r * 0.08, 0, Math.PI * 2); ctx.fill();
    if (mouth > 0.05) { ctx.fillStyle = '#7A3A2E'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.02, r * 0.2, r * 0.18 * mouth, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // clock pill under the title (doctor's view: the real time scale)
  function clockPill(ctx, sc, x, y) {
    if (!sc.clock) return;
    const tech = sc.kind === 'tech';
    const col = tech ? BP.line : SB.ink, acc = tech ? BP.acc : SB.red;
    const w = G.measure(ctx, sc.clock, 30, MONO, 700) + 84;
    box(ctx, x, y - 29, w, 54, 27, { stroke: acc, lw: 3, fill: tech ? 'rgba(15,22,64,0.9)' : 'rgba(255,253,246,0.92)' });
    crisp(ctx, (c) => { c.moveTo(x + 42, y - 2); c.arc(x + 30, y - 2, 12, 0, Math.PI * 2); c.moveTo(x + 30, y - 2); c.lineTo(x + 30, y - 10); c.moveTo(x + 30, y - 2); c.lineTo(x + 36, y + 1); }, { stroke: acc, lw: 2.5 });
    mono(ctx, sc.clock, x + 58, y + 9, { size: 30, color: col });
  }
  // skin cross-section in blueprint (used by 1 and 7): returns geometry
  const SK = { surf: 700, epi: 780, derm: 1090, sub: 1260, cx: 500, half: 130, depth: 1010 };
  function skinLayers(ctx, open, { labels = 1 } = {}) {
    const { surf, epi, derm, sub, cx, depth } = SK, half = SK.half * open;
    const d = surf + (depth - surf) * open;
    const L = (y, wob, lw, st) => crisp(ctx, (c) => {
      c.moveTo(60, y); for (let x = 60; x <= 940; x += 20) {
        const inCut = open > 0.01 && x > cx - half - 10 && x < cx + half + 10;
        if (inCut && y < d) { c.moveTo(x, y + Math.sin(x * 0.03) * wob); continue; }
        c.lineTo(x, y + Math.sin(x * 0.03 + y) * wob);
      }
    }, { lw, stroke: st });
    L(surf, 5, 3.5, BP.line); L(epi, 6, 2.5, BP.dim); L(derm, 8, 2.5, BP.dim); L(sub, 6, 2, BP.grid);
    // little fat lobules in the subcutis
    for (let x = 90; x < 930; x += 90) crisp(ctx, (c) => c.ellipse(x, (derm + sub) / 2, 34, 50, 0, 0, Math.PI * 2), { lw: 1.5, stroke: BP.grid });
    // a vessel in the dermis
    crisp(ctx, (c) => { c.moveTo(60, 960); c.bezierCurveTo(300, 930, 700, 990, 940, 950); c.moveTo(60, 1000); c.bezierCurveTo(300, 970, 700, 1030, 940, 990); }, { lw: 2.5 });
    if (open > 0.01) crisp(ctx, (c) => { c.moveTo(cx - half, surf); c.lineTo(cx, d); c.lineTo(cx + half, surf); }, { lw: 3.5, stroke: BP.acc });
    if (labels > 0) {
      mono(ctx, 'epidermis', 940, surf + 52, { size: 24, color: BP.line, align: 'right', weight: 400, alpha: labels });
      mono(ctx, 'dermis', 940, derm - 30, { size: 24, color: BP.line, align: 'right', weight: 400, alpha: labels });
      mono(ctx, 'subcutis (fat)', 940, sub - 30, { size: 24, color: BP.line, align: 'right', weight: 400, alpha: labels });
    }
  }

  // ======================= 1: a cut (tech) =======================
  function sceneCut(ctx, t) {
    const P = S.cut;
    blueprint(ctx);
    const open = tw(t, P.slice0, P.slice1 - P.slice0);
    const lab = Math.min(...[0, 1, 2].map((i) => tw(t, P.layers[i], 0.4)));
    // layers: labels pop one by one
    skinLayers(ctx, open, { labels: 0 });
    ['epidermis', 'dermis', 'subcutis (fat)'].forEach((s, i) => {
      const y = [SK.surf + 52, SK.derm - 30, SK.sub - 30][i];
      const a = tw(t, P.layers[i], 0.35);
      if (a > 0) label(ctx, s, 935, y, { size: 26, col: BP.line, bg: 'rgba(15,22,64,0.9)', align: 'right', alpha: a });
    });
    // the blade: comes in from the upper right, presses into the cut, then lifts away
    const down = tw(t, 0, P.slice1 * 0.6), up = tw(t, P.slice1 * 0.75, 0.6);
    const tipY = lerp(SK.surf - 4, SK.depth - 30, down) - up * 400, tipX = SK.cx + up * 260;
    if (up < 0.99) {
      ctx.save(); ctx.globalAlpha = 1 - up; ctx.translate(tipX, tipY); ctx.rotate(-0.34);
      crisp(ctx, (c) => { c.moveTo(0, 0); c.lineTo(190, -22); c.lineTo(190, 18); c.closePath(); }, { lw: 3.5, fill: 'rgba(232,236,255,0.15)' });
      box(ctx, 190, -16, 200, 32, 10, { lw: 3, fill: 'rgba(232,236,255,0.08)' });
      ctx.restore();
    }
    // blood wells up out of the cut
    P.drops.forEach((d, i) => {
      const k = tw(t, d, 0.5, ease.outBack); if (k <= 0) return;
      const x = SK.cx + (i - 1) * 50, y = SK.surf - 10 - k * (30 + i * 12);
      crisp(ctx, (c) => { c.moveTo(x, y - 30); c.bezierCurveTo(x + 26, y, x + 22, y + 22, x, y + 22); c.bezierCurveTo(x - 22, y + 22, x - 26, y, x, y - 30); }, { stroke: BP.acc, lw: 3, fill: 'rgba(224,100,90,0.45)' });
    });
    // hook number: skin strength 100 % -> a scar gets back only ~80 %
    const c = tw(t, P.count0, P.count1 - P.count0, ease.inOutQuad);
    const n = Math.round(lerp(100, 80, c));
    const scarMode = t >= P.count0;
    const pop = scarMode && c >= 1 ? Math.exp(-(t - P.count1) * 6) : 0;
    ctx.save(); ctx.translate(500, 510); ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    mono(ctx, `${n}%`, 0, 0, { size: 130, color: scarMode ? BP.acc : BP.line, align: 'center' });
    ctx.restore();
    mono(ctx, scarMode ? 'max strength of a scar' : 'strength of your skin', 500, 568, { size: 30, color: BP.line, align: 'center' });
    mono(ctx, 'tensile strength vs. unhurt skin', 500, 1400, { size: 24, color: BP.dim, align: 'center', weight: 400, alpha: tw(t, P.count0, 0.5) });
  }

  // ======================= 2: the plug (story) =======================
  function scenePlug(ctx, t) {
    const P = S.plug;
    storybook(ctx);
    const vy = 1000, sq = tw(t, P.squeeze, 0.6) * (1 - 0.0), h0 = 220, h = h0 * (1 - 0.28 * sq);
    const hole0 = 470, hole1 = 590;
    // vessel walls (a gap in the top wall)
    G.line(ctx, [[60, vy - h / 2], [hole0, vy - h / 2]], { lw: 6, seed: 701 });
    G.line(ctx, [[hole1, vy - h / 2], [940, vy - h / 2]], { lw: 6, seed: 702 });
    G.line(ctx, [[60, vy + h / 2], [940, vy + h / 2]], { lw: 6, seed: 703 });
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#F6C6BC'; ctx.fillRect(60, vy - h / 2 + 4, 880, h - 8); ctx.restore();
    // squeeze arrows
    if (sq > 0 && t < P.platelets[2]) for (const k of [-1, 1]) { const y = vy + k * (h / 2 + 60); crisp(ctx, (c) => { c.moveTo(250, y); c.lineTo(250, y - k * 34); c.moveTo(750, y); c.lineTo(750, y - k * 34); }, { stroke: SB.red, lw: 5 }); arrowHead(ctx, 250, y - k * 40, k > 0 ? -Math.PI / 2 : Math.PI / 2, 16, SB.red); arrowHead(ctx, 750, y - k * 40, k > 0 ? -Math.PI / 2 : Math.PI / 2, 16, SB.red); }
    // red cells drifting
    for (let k = 0; k < 6; k++) { const x = ((t * 120 + k * 170) % 980) + 20; G.ellipse(ctx, x, vy + Math.sin(k * 2) * 40, 30, 18, { fill: '#E98A7E', seed: 720 + k, lw: 3 }); }
    // platelets fly to the hole and stack
    const slots = [[495, vy - h / 2], [565, vy - h / 2], [530, vy - h / 2 - 22], [470, vy - h / 2 - 40], [590, vy - h / 2 - 40], [530, vy - h / 2 - 64], [490, vy - h / 2 - 90], [570, vy - h / 2 - 90]];
    P.platelets.forEach((p, i) => {
      const k = tw(t, p - 0.6, 0.6);
      const sx = 80 + (i % 4) * 30, sy = vy + (i % 2 ? 40 : -30);
      const [ex, ey] = slots[i];
      platelet(ctx, lerp(sx, ex, k), lerp(sy, ey, k) - Math.sin(k * Math.PI) * 60, t < p - 0.6 ? 0 : 1.15, i, { sticky: tw(t, p, 0.3) });
    });
    label(ctx, 'blood vessel', 500, vy + h / 2 + 70, { size: 26 });
    label(ctx, 'platelets', 300, 690, { size: 28, alpha: tw(t, P.platelets[0], 0.4) });
    if (t > P.done) label(ctx, 'platelet plug', 530, 790, { size: 30, col: SB.red, alpha: tw(t, P.done, 0.4) });
    const ok = t > P.done;
    Ch.claude(ctx, { x: 850, y: 1440, s: 0.42, eyes: ok ? 'happy' : 'wide', look: -0.6, lookY: -0.6, armL: 0.3, armR: ok ? 1.3 : 0.3, blush: 0.5 });
  }

  // ======================= 3: the fibrin net (tech) =======================
  function sceneNet(ctx, t) {
    const P = S.net;
    blueprint(ctx);
    const cx = 500, cy = 950, R = 330;
    // magnifier ring
    crisp(ctx, (c) => c.arc(cx, cy, R, 0, Math.PI * 2), { lw: 4 });
    crisp(ctx, (c) => { c.moveTo(cx + R * 0.72, cy + R * 0.72); c.lineTo(cx + R * 0.95, cy + R * 0.95); }, { lw: 10 });
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, Math.PI * 2); ctx.clip();
    // platelets + red cells inside
    const rng = U.mulberry32(31);
    for (let i = 0; i < 16; i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * (R - 50); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; crisp(ctx, (c) => c.ellipse(x, y, 28, 16, a, 0, Math.PI * 2), { lw: 2.5, stroke: BP.acc, fill: 'rgba(224,100,90,0.2)' }); }
    for (let i = 0; i < 12; i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * (R - 40); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; crisp(ctx, (c) => c.ellipse(x, y, 12, 8, a, 0, Math.PI * 2), { lw: 2, stroke: '#F2D27A', fill: 'rgba(242,210,122,0.25)' }); }
    // fibrin threads draw in
    const rt = U.mulberry32(77);
    P.threads.forEach((ts, i) => {
      const a0 = rt() * 6.28, a1 = a0 + 2 + rt() * 2.2;
      const k = tw(t, ts, 0.45); if (k <= 0) return;
      const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
      crisp(ctx, (c) => { c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); }, { lw: 2.5, stroke: BP.line });
    });
    // scab: the top dries
    const sc = tw(t, P.scab, 0.8);
    if (sc > 0) { ctx.fillStyle = `rgba(122,90,58,${0.75 * sc})`; ctx.fillRect(cx - R, cy - R, 2 * R, R * 0.55); for (let x = cx - R; x < cx + R; x += 22) crisp(ctx, (c) => { c.moveTo(x, cy - R); c.lineTo(x + 30, cy - R * 0.45); }, { lw: 1.5, stroke: 'rgba(232,236,255,0.3)', alpha: sc }); }
    ctx.restore();
    label(ctx, 'fibrin', 160, 560, { size: 28, col: BP.line, bg: 'rgba(15,22,64,0.9)', alpha: tw(t, P.threads[0], 0.4) });
    label(ctx, 'red cells + platelets', 500, 1340, { size: 24, col: BP.dim, bg: 'rgba(15,22,64,0.9)' });
    if (sc > 0) label(ctx, 'scab = dried clot', 720, 560, { size: 28, col: BP.acc, bg: 'rgba(15,22,64,0.9)', alpha: sc });
  }

  // ======================= 4: clean-up crew (story) =======================
  function sceneClean(ctx, t) {
    const P = S.clean;
    storybook(ctx);
    // the wound bed
    const pts = []; for (let j = 0; j <= 30; j++) { const a = Math.PI * (j / 30); pts.push([500 - Math.cos(a) * 400, 820 + Math.sin(a) * 420]); }
    G.shape(ctx, pts, { fill: '#F6C6BC', seed: 810, lw: 4.5, hatch: { color: 'rgba(122,90,58,0.12)', gap: 10 } });
    label(ctx, 'the wound', 500, 790, { size: 26 });
    const homes = [[300, 960], [500, 1080], [700, 960]];
    P.gulps.forEach((g, i) => {
      if (t >= g) return;
      const k = tw(t, g - 0.4, 0.4);
      const [hx, hy] = homes[i];
      germ(ctx, lerp(hx, hx, k), lerp(hy + 60, hy, k), 1.2 * (1 - 0.7 * k), t, 40 + i);
    });
    P.arrive.forEach((a, i) => {
      const s = tw(t, a, 0.4, ease.outBack); if (s <= 0) return;
      const [hx, hy] = homes[i];
      const g = P.gulps[i];
      const mouth = t > g - 0.4 && t < g + 0.2 ? Math.sin(Math.PI * clamp((t - (g - 0.4)) / 0.6)) : 0;
      neuStory(ctx, hx, hy - 10 + (1 - s) * 60, 62 * s, i, { mouth });
    });
    if (t > P.arrive[0]) label(ctx, 'neutrophils', 500, 1270, { size: 28, alpha: tw(t, P.arrive[0], 0.4) * (1 - tw(t, P.macro, 0.3)) });
    // the macrophage rolls in
    const m0 = tw(t, P.macro, 0.8);
    if (m0 > 0) { eater(ctx, lerp(1200, 760, m0), 620, 120, t, { happy: true, look: -0.6 }); label(ctx, 'macrophage', lerp(1200, 760, m0), 470, { size: 28, col: SB.red }); }
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: t > P.gulps[2] ? 'happy' : 'normal', look: 0.6, lookY: -0.4, armL: 0.3, armR: t > P.gulps[2] ? 1.3 : 0.3, blush: 0.5 });
  }

  // ======================= 5: the foreman (tech) =======================
  function sceneBoss(ctx, t) {
    const P = S.boss;
    blueprint(ctx);
    const mx = 500, my = 620;
    // the macrophage (tech outline)
    crisp(ctx, (c) => { for (let j = 0; j <= 40; j++) { const a = (j / 40) * 6.283, r = 110 * (1 + 0.08 * Math.sin(a * 5 + t * 2)); j ? c.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.85) : c.moveTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.85); } c.closePath(); }, { lw: 3.5, fill: 'rgba(232,236,255,0.08)' });
    crisp(ctx, (c) => c.ellipse(mx - 10, my + 5, 40, 30, 0.3, 0, Math.PI * 2), { lw: 2.5, fill: 'rgba(224,100,90,0.3)' });
    label(ctx, 'macrophage', mx, my - 130, { size: 28, col: BP.line, bg: 'rgba(15,22,64,0.9)' });
    // three workers
    const W3 = [{ x: 200, y: 1150, name: 'fibroblast' }, { x: 500, y: 1240, name: 'skin cell' }, { x: 800, y: 1150, name: 'vessel cell' }];
    W3.forEach((w, i) => {
      const s0 = P.signals[i], on = tw(t, P.wake[i], 0.3);
      // signal: dashed line + travelling dot
      const k = tw(t, s0, P.wake[i] - s0, ease.linear || ((x) => x));
      if (t > s0) {
        crisp(ctx, (c) => { c.moveTo(mx, my + 100); c.lineTo(lerp(mx, w.x, k), lerp(my + 100, w.y - 80, k)); }, { stroke: BP.acc, lw: 3, dash: [8, 10] });
        if (k < 1) crisp(ctx, (c) => c.arc(lerp(mx, w.x, k), lerp(my + 100, w.y - 80, k), 10, 0, Math.PI * 2), { stroke: BP.acc, fill: BP.acc });
      }
      const col = on > 0.5 ? BP.acc : BP.line;
      const bob = on > 0 ? Math.sin((t - P.wake[i]) * 8) * 6 * (1 - tw(t, P.wake[i] + 0.6, 0.5)) : 0;
      if (i === 0) crisp(ctx, (c) => { c.moveTo(w.x - 90, w.y + bob); c.quadraticCurveTo(w.x, w.y - 50 + bob, w.x + 90, w.y + bob); c.quadraticCurveTo(w.x, w.y + 50 + bob, w.x - 90, w.y + bob); }, { stroke: col, lw: 3.5, fill: on > 0.5 ? 'rgba(224,100,90,0.2)' : null });
      if (i === 1) box(ctx, w.x - 60, w.y - 45 + bob, 120, 90, 14, { stroke: col, lw: 3.5, fill: on > 0.5 ? 'rgba(224,100,90,0.2)' : null });
      if (i === 2) crisp(ctx, (c) => { c.moveTo(w.x - 80, w.y - 30 + bob); c.lineTo(w.x + 80, w.y - 30 + bob); c.moveTo(w.x - 80, w.y + 30 + bob); c.lineTo(w.x + 80, w.y + 30 + bob); }, { stroke: col, lw: 3.5 });
      label(ctx, w.name, w.x, w.y + 110, { size: 26, col: BP.line, bg: 'rgba(15,22,64,0.9)' });
      if (on > 0) mono(ctx, ['build!', 'close!', 'grow!'][i], w.x, w.y - 90, { size: 30, color: BP.acc, align: 'center', alpha: on });
    });
    mono(ctx, 'growth factors', 860, my + 20, { size: 24, color: BP.acc, align: 'right', weight: 400, alpha: tw(t, P.signals[0], 0.4) });
  }

  // ======================= 6: closing the gap (story) =======================
  function sceneCrawl(ctx, t) {
    const P = S.crawl;
    storybook(ctx);
    const y0 = 900, bh = 70, bw = 110, gapL = 230, gapR = 770;
    // wound bed below
    G.rrect(ctx, 60, y0 + bh + 10, 880, 300, 20, { fill: '#F6C6BC', seed: 840, lw: 4, hatch: { color: 'rgba(122,90,58,0.12)', gap: 10 } });
    mono(ctx, 'wound bed', 500, y0 + bh + 180, { size: 26, color: SB.ink, align: 'center', weight: 400 });
    // fixed skin on both sides
    for (let x = 60; x < gapL; x += bw + 6) G.rrect(ctx, x, y0, Math.min(bw, gapL - x), bh, 10, { fill: SB.s2, seed: 850 + x, lw: 4 });
    for (let x = gapR; x < 940; x += bw + 6) G.rrect(ctx, x, y0, Math.min(bw, 940 - x), bh, 10, { fill: SB.s2, seed: 860 + x, lw: 4 });
    // new cells crawl in from both edges, alternating
    const nL = [gapL + 6, gapL + 6 + 70, gapL + 6 + 140, gapL + 6 + 210], nR = [gapR - 76, gapR - 146, gapR - 216, gapR - 286];
    P.steps.forEach((s, i) => {
      const k = tw(t, s - 0.5, 0.5); if (k <= 0) return;
      const left = i % 2 === 0, j = i >> 1;
      const tx = left ? nL[j] : nR[j], sx = left ? gapL - 70 : gapR;
      const x = lerp(sx, tx, k);
      G.rrect(ctx, x, y0 + 6, 66, bh - 6, 14, { fill: '#F6C6BC', seed: 870 + i, lw: 3.5 });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(x + 24, y0 + 32, 3, 0, Math.PI * 2); ctx.arc(x + 42, y0 + 32, 3, 0, Math.PI * 2); ctx.fill();
    });
    // the scab lid on top
    const lid = []; for (let j = 0; j <= 20; j++) { const x = lerp(gapL - 40, gapR + 40, j / 20); lid.push([x, y0 - 6 - Math.sin((j / 20) * Math.PI) * 60]); }
    for (let j = 20; j >= 0; j--) { const x = lerp(gapL - 40, gapR + 40, j / 20); lid.push([x, y0 + 2]); }
    const lift = tw(t, P.closed, 0.8);
    ctx.save(); ctx.translate(0, -lift * 120); ctx.globalAlpha = 1 - 0.5 * lift;
    G.shape(ctx, lid, { fill: '#8A5A3E', seed: 880, lw: 4, hatch: { color: 'rgba(243,235,217,0.25)', gap: 9 } });
    ctx.restore();
    label(ctx, 'scab', 500, 760 - lift * 120, { size: 28 });
    label(ctx, 'new skin cells crawl in', 500, 1330, { size: 28, alpha: tw(t, P.steps[0], 0.4) });
    if (lift > 0) label(ctx, 'gap closed', 500, 640, { size: 32, col: SB.red, alpha: lift });
    Ch.claude(ctx, { x: 850, y: 1450, s: 0.42, eyes: lift > 0 ? 'happy' : 'focus', look: -0.6, lookY: -0.5, armL: lift > 0 ? 1.3 : 0.3, armR: lift > 0 ? 1.3 + 0.3 * Math.sin(t * 9) : 0.3, blush: 0.5, mouth: lift > 0 ? 'open' : 'none' });
  }

  // ======================= 7: new tissue (tech) =======================
  function sceneFill(ctx, t) {
    const P = S.fill;
    blueprint(ctx);
    skinLayers(ctx, 1, { labels: 0 });
    const { surf, cx, depth } = SK, half = SK.half;
    const pk = tw(t, P.pink, 0.8);
    // fibres stack from the bottom of the V
    P.fibres.forEach((f, i) => {
      const k = tw(t, f, 0.45); if (k <= 0) return;
      const y = depth - 30 - i * 36, hw = half * ((depth - y) / (depth - surf)) - 8;
      crisp(ctx, (c) => { c.moveTo(cx - hw, y); for (let x = -hw; x <= -hw + 2 * hw * k; x += 8) c.lineTo(cx + x, y + Math.sin(x * 0.12 + i) * 5); }, { stroke: BP.line, lw: 2.5 });
    });
    // sprouting capillary loops
    P.sprouts.forEach((s, i) => {
      const k = tw(t, s, 0.6); if (k <= 0) return;
      const x = cx + (i - 1) * 60, yb = 975, ht = 170 * k;
      crisp(ctx, (c) => { c.moveTo(x - 10, yb); c.lineTo(x - 10, yb - ht); c.arc(x, yb - ht, 10, Math.PI, 0); c.lineTo(x + 10, yb); }, { stroke: BP.acc, lw: 3 });
    });
    if (pk > 0) { ctx.save(); ctx.globalAlpha = 0.28 * pk; ctx.fillStyle = BP.acc; ctx.beginPath(); ctx.moveTo(cx - half, surf); ctx.lineTo(cx, depth); ctx.lineTo(cx + half, surf); ctx.closePath(); ctx.fill(); ctx.restore(); }
    label(ctx, 'collagen', 210, 860, { size: 28, col: BP.line, bg: 'rgba(15,22,64,0.9)', alpha: tw(t, P.fibres[0], 0.4) });
    label(ctx, 'new vessels', 800, 860, { size: 28, col: BP.acc, bg: 'rgba(15,22,64,0.9)', alpha: tw(t, P.sprouts[0], 0.4) });
    if (pk > 0) { label(ctx, 'granulation tissue', 500, 560, { size: 32, col: BP.acc, bg: 'rgba(15,22,64,0.9)', alpha: pk }); mono(ctx, 'why a healing wound looks pink', 500, 615, { size: 24, color: BP.line, align: 'center', weight: 400, alpha: pk }); }
    mono(ctx, 'fibroblasts at work', 500, 1400, { size: 24, color: BP.dim, align: 'center', weight: 400 });
  }

  // ======================= 8: the drawstring (story) =======================
  function scenePull(ctx, t) {
    const P = S.pull;
    storybook(ctx);
    const n = P.tugs.filter((g) => t >= g).length;
    const last = P.tugs[n - 1];
    const gap0 = 420, gap = lerp(gap0, 120, (n + (last ? tw(t, last, 0.35, ease.outBack) - 1 : 0)) / 3);
    const cy = 960, lx = 500 - gap / 2, rx = 500 + gap / 2;
    // the two skin edges
    G.rrect(ctx, 40, cy - 140, lx - 40, 280, 22, { fill: SB.s2, seed: 901, lw: 4.5, hatch: { color: 'rgba(122,90,58,0.15)', gap: 9 } });
    G.rrect(ctx, rx, cy - 140, 960 - rx, 280, 22, { fill: SB.s2, seed: 902, lw: 4.5, hatch: { color: 'rgba(122,90,58,0.15)', gap: 9 } });
    // ropes and three red puller cells in the gap
    const jerk = last ? Math.exp(-(t - last) * 6) : 0;
    [-80, 0, 80].forEach((dy, i) => {
      const y = cy + dy;
      ctx.strokeStyle = SB.wood; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(rx, y); ctx.stroke();
      const x = 500, sq = 1 + 0.25 * jerk;
      ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1 / sq);
      G.ellipse(ctx, 0, 0, Math.min(34, gap / 2 - 6), 22, { fill: '#F2A79A', seed: 910 + i, lw: 3 });
      ctx.restore();
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(x - 8, y - 4, 3, 0, Math.PI * 2); ctx.arc(x + 8, y - 4, 3, 0, Math.PI * 2); ctx.fill();
    });
    label(ctx, 'myofibroblasts', 500, cy + 230, { size: 28 });
    mono(ctx, `gap ${Math.round(gap / 4.2)}%`, 500, 700, { size: 40, color: SB.red, align: 'center' });
    if (t > P.done) label(ctx, 'wound contraction', 500, 1320, { size: 30, col: SB.red, alpha: tw(t, P.done, 0.4) });
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: n ? 'focus' : 'normal', look: 0.6, lookY: -0.4, armL: 0.6 + 0.4 * jerk, armR: 0.6 + 0.4 * jerk, blush: 0.5 });
  }

  // ======================= 9: the scar (tech) =======================
  function sceneScar(ctx, t) {
    const P = S.scar;
    blueprint(ctx);
    const x0 = 140, x1 = 900, y0 = 1250, y1 = 640;
    const Y = (p) => lerp(y0, y1, p / 100);
    crisp(ctx, (c) => { c.moveTo(x0, y1 - 40); c.lineTo(x0, y0); c.lineTo(x1 + 20, y0); }, { lw: 3 });
    arrowHead(ctx, x0, y1 - 46, -Math.PI / 2, 16, BP.line); arrowHead(ctx, x1 + 26, y0, 0, 16, BP.line);
    mono(ctx, 'strength', x0 + 14, y1 - 50, { size: 22, color: BP.dim, weight: 400 });
    // unhurt skin = 100 %
    crisp(ctx, (c) => { c.moveTo(x0, Y(100)); c.lineTo(x1, Y(100)); }, { lw: 2.5, dash: [10, 10], stroke: BP.line });
    mono(ctx, 'unhurt skin 100%', x1, Y(100) - 14, { size: 24, color: BP.line, align: 'right', weight: 400 });
    const D = [['1 wk', 3], ['3 wk', 20], ['3 mo', 50], ['1 yr', 80]];
    const xs = D.map((_, i) => lerp(x0 + 90, x1 - 40, i / 3));
    D.forEach(([lab, p], i) => {
      const k = tw(t, P.pts[i], 0.4, ease.outBack); if (k <= 0) return;
      if (i > 0) { const kk = tw(t, P.pts[i] - 0.4, 0.4); crisp(ctx, (c) => { c.moveTo(xs[i - 1], Y(D[i - 1][1])); c.lineTo(lerp(xs[i - 1], xs[i], kk), lerp(Y(D[i - 1][1]), Y(p), kk)); }, { stroke: BP.acc, lw: 4 }); }
      crisp(ctx, (c) => c.arc(xs[i], Y(p), 12 * k, 0, Math.PI * 2), { stroke: BP.acc, fill: BP.acc });
      mono(ctx, `${p}%`, xs[i], Y(p) - 26, { size: 30, color: BP.acc, align: 'center', alpha: clamp(k) });
      mono(ctx, lab, xs[i], y0 + 44, { size: 24, color: BP.line, align: 'center', weight: 400, alpha: clamp(k) });
    });
    const ce = tw(t, P.ceiling, 0.5);
    if (ce > 0) { crisp(ctx, (c) => { c.moveTo(x0, Y(80)); c.lineTo(lerp(x0, x1, ce), Y(80)); }, { stroke: BP.acc, lw: 2.5, dash: [6, 8] }); }
    if (t > P.stamp) { label(ctx, 'scar tissue: no hair, no sweat glands', 520, 1390, { size: 26, col: BP.line, bg: 'rgba(15,22,64,0.9)', alpha: tw(t, P.stamp, 0.4) }); }
  }

  // ======================= 10: next: your kidneys (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const bean = (cx, cy, s, seed, flip) => {
      if (s <= 0.01) return;
      const pts = []; for (let j = 0; j < 48; j++) { const a = (j / 48) * Math.PI * 2; let r = 1 - 0.35 * Math.max(0, Math.cos(a)) ** 3; pts.push([cx + flip * Math.cos(a) * 110 * r * s, cy + Math.sin(a) * 170 * s]); }
      G.shape(ctx, pts, { fill: '#D98A7A', seed, lw: 4.5, hatch: { color: 'rgba(122,58,46,0.2)', gap: 9 } });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(cx - 22 * flip * s, cy - 30 * s, 6 * s, 0, Math.PI * 2); ctx.arc(cx + 14 * flip * s, cy - 30 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    };
    bean(330, 780, tw(t, X.pop[0], 0.4, ease.outBack), 960, -1);
    bean(670, 780, tw(t, X.pop[1], 0.4, ease.outBack), 961, 1);
    X.drops.forEach((d, i) => {
      const k = clamp((t - d) / 0.9); if (k <= 0 || k >= 1) return;
      const x = i % 2 ? 640 : 360, y = lerp(980, 1180, k);
      ctx.save(); ctx.globalAlpha = 1 - k; G.ellipse(ctx, x, y, 12, 16, { fill: '#C9D6E0', seed: 970 + i, lw: 3 }); ctx.restore();
    });
    if (t > X.pop[1]) label(ctx, 'your kidneys', 500, 1050, { size: 32 });
    label(ctx, '~180 litres filtered a day', 500, 560, { size: 28, col: SB.red, alpha: tw(t, X.drops[0], 0.4) });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1270); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 12', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { cut: sceneCut, plug: scenePlug, net: sceneNet, clean: sceneClean, boss: sceneBoss, crawl: sceneCrawl, fill: sceneFill, pull: scenePull, scar: sceneScar, next: sceneNext };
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
