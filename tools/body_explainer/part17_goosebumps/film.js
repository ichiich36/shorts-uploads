// THE FILM: How Your Body Works, part 17 (goosebumps), in the fixed explainer look. Pure function of t.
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

  // ---------- part 14 actors (kidneys) ----------
  const KID = '#C46A5A', WATER = '#9FC3E6', SALT = '#FFFDF6', SUGAR = '#E8954A';
  // tech kidney outline (bean): x,y centre, s scale, flip 1 = hilum on the right
  function kidneyPts(x, y, s, flip = 1) {
    const pts = [];
    for (let j = 0; j < 64; j++) { const a = (j / 64) * Math.PI * 2; const dent = Math.exp(-((a - Math.PI) ** 2) / 0.25) * 0.42; pts.push([x - flip * Math.cos(a) * 120 * s * (1 - dent), y + Math.sin(a) * 190 * s]); }
    return pts;
  }
  const dot = (ctx, x, y, r, fill, stroke = null, lw = 2) => crisp(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), { fill, stroke, lw });
  function redCell(ctx, x, y, s, seed) { G.ellipse(ctx, x, y, 26 * s, 18 * s, { fill: '#D9534A', seed, lw: 3 }); ctx.fillStyle = 'rgba(120,30,30,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, 10 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill(); }

  // ---------- part 17 actors (goosebumps) ----------
  const NERVE = '#E8954A', MUS = '#E5523F', HAIR = '#3B2A1E', FUR = '#B98A5E', SKIN_D = '#E9A58E';
  const zig = (ctx, pts, u, col = NERVE, lw = 6) => { if (u <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const n = (pts.length - 1) * clamp(u); for (let i = 0; i <= Math.floor(n); i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } const j = Math.floor(n), f = n - j; if (j < pts.length - 1) ctx.lineTo(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)); ctx.stroke(); ctx.restore(); };
  // a hair on skin: base (x,y), lean 0 = flat (lying right), 1 = upright
  function hair(ctx, x, y, len, up, col = HAIR, lw = 4) {
    const a = lerp(1.25, 0.12, up);
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * len * 0.5, y - Math.cos(a) * len * 0.55, x + Math.sin(a) * len, y - Math.cos(a) * len); ctx.stroke(); ctx.restore();
  }
  // storybook skin strip with bumps (k 0..1) under each hair
  function skinStrip(ctx, x0, x1, y, n, up, bumpK, seed, { hairLen = 70, fill = SKIN } = {}) {
    const pts = [[x0, y + 200]];
    const step = (x1 - x0) / n;
    for (let i = 0; i <= n * 4; i++) { const x = x0 + (i / 4) * step; const ph = (i % 4) / 4; const b = Math.exp(-((ph - 0.5) ** 2) / 0.03) * 26 * bumpK; pts.push([x, y - b]); }
    pts.push([x1, y + 200]);
    G.shape(ctx, pts, { fill, seed, lw: 4 });
    for (let i = 0; i < n; i++) hair(ctx, x0 + (i + 0.5) * step, y - 26 * bumpK, hairLen, up);
  }

  // ======================= 1: goosebumps (tech) =======================
  function sceneCold(ctx, t) {
    const P = S.cold;
    blueprint(ctx);
    // cold wind lines from frame 0
    for (let i = 0; i < 6; i++) { const x = ((t * 420 + i * 190) % 1100) - 60, y = 560 + i * 45; crisp(ctx, (c) => { c.moveTo(x, y); c.lineTo(x + 120, y); c.moveTo(x + 40, y + 16); c.lineTo(x + 140, y + 16); }, { lw: 3, stroke: '#9FC3E6', alpha: 0.7 }); }
    const up = tw(t, P.pull, 0.45, ease.outBack);
    const x0 = 90, x1 = 990, y = 960, n = 9, step = (x1 - x0) / n;
    // skin surface (crisp) with bumps
    crisp(ctx, (c) => { c.moveTo(x0, y + 260); c.lineTo(x0, y); for (let i = 0; i <= n * 8; i++) { const x = x0 + (i / 8) * step; const ph = (i % 8) / 8; c.lineTo(x, y - Math.exp(-((ph - 0.5) ** 2) / 0.03) * 30 * up); } c.lineTo(x1, y + 260); }, { lw: 4, fill: 'rgba(242,184,160,0.18)' });
    for (let i = 0; i < n; i++) {
      const hx = x0 + (i + 0.5) * step, hy = y - 30 * up;
      // root + muscle under the skin
      crisp(ctx, (c) => { c.moveTo(hx, hy); c.lineTo(hx - 10, y + 150); }, { lw: 3, stroke: BP.dim });
      crisp(ctx, (c) => { c.moveTo(hx - 8, y + 110); c.lineTo(hx + lerp(40, 22, up), y + lerp(30, 40, up)); }, { lw: lerp(4, 8, up), stroke: BP.acc });
      ctx.save(); ctx.strokeStyle = BP.line; ctx.lineWidth = 4; ctx.lineCap = 'round'; const a = lerp(1.2, 0.1, up); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.sin(a) * 90, hy - Math.cos(a) * 90); ctx.stroke(); ctx.restore();
    }
    const val = lerp(1000000, 5000000, io(clamp(t / P.done)));
    mono(ctx, num(val), 540, 1330, { size: 78, color: BP.acc, align: 'center' });
    mono(ctx, 'tiny muscles, one per hair', 540, 1385, { size: 28, color: BP.line, align: 'center' });
    bpLabel(ctx, 'cold wind', 180, 520, { size: 26, col: '#9FC3E6' });
    if (t > P.pull) bpLabel(ctx, 'they all pull at once', 700, 760, { size: 30, col: BP.acc, alpha: tw(t, P.pull, 0.3) });
  }

  // ======================= 2: one tiny pull (story) =======================
  function sceneBump(ctx, t) {
    const P = S.bump;
    storybook(ctx);
    const k = tw(t, P.show, 0.5, ease.outBack);
    const tight = tw(t, P.tight, 0.4), up = tw(t, P.stand, 0.5, ease.outBack), bl = tw(t, P.bulge, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.translate(-540, -900);
      // skin block
      const pts = [[150, 1250], [150, 820]];
      for (let x = 150; x <= 930; x += 10) { const b = Math.exp(-((x - 540) ** 2) / 9000) * 70 * bl; pts.push([x, 820 - b]); }
      pts.push([930, 1250]);
      G.shape(ctx, pts, { fill: SKIN, seed: 3701, lw: 5 });
      // follicle tube
      G.rrect(ctx, 505, 820 - 70 * bl, 70, 330 + 70 * bl, 35, { fill: '#F6D2C2', seed: 3702, lw: 3.5 });
      // muscle band from follicle to just under the skin, thicker when tight
      G.line(ctx, [[560, 1040], [lerp(760, 700, tight), lerp(880, 900, tight)]], { lw: lerp(14, 26, tight), seed: 3703, color: MUS });
      // hair
      hair(ctx, 540, 820 - 70 * bl, 260, up, HAIR, 9);
      ctx.restore();
    }
    if (tight > 0.01) label(ctx, 'tiny muscle tightens', 760, 1000, { size: 28, col: SB.red, alpha: tight });
    if (up > 0.01) label(ctx, 'hair stands up', 290, 600, { size: 28, alpha: up });
    if (bl > 0.01) label(ctx, 'skin bulges', 780, 700, { size: 28, alpha: bl });
    if (t > P.note) label(ctx, 'bump + upright hair = goosebump', 540, 1320, { size: 28, col: SB.red, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.bulge ? 'wide' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: arrector pili (tech, real anatomy) =======================
  function scenePili(ctx, t) {
    const P = S.pili;
    blueprint(ctx);
    const k = P.parts.map((p) => tw(t, p, 0.6));
    const up = tw(t, P.parts[2] + 0.8, 0.6);
    // layers
    crisp(ctx, (c) => { c.moveTo(100, 640); c.lineTo(980, 640); c.moveTo(100, 720); c.lineTo(980, 720); c.moveTo(100, 1260); c.lineTo(980, 1260); }, { lw: 3, alpha: k[0] });
    if (k[0] > 0) { bpLabel(ctx, 'epidermis', 200, 690, { size: 24, alpha: k[0] }); bpLabel(ctx, 'dermis', 230, 1000, { size: 24, alpha: k[0] }); }
    // follicle + hair (slanted)
    const fx0 = 470, fy0 = 640, fx1 = 600, fy1 = 1150;
    if (k[1] > 0) {
      crisp(ctx, (c) => { c.moveTo(fx0 - 30, fy0); c.lineTo(fx1 - 30, fy1); c.quadraticCurveTo(fx1 + 10, fy1 + 60, fx1 + 50, fy1); c.lineTo(fx0 + 30, fy0); }, { lw: 3, alpha: k[1], fill: 'rgba(232,236,255,0.06)' });
      const a = lerp(0.75, 0.25, up);
      crisp(ctx, (c) => { c.moveTo(fx1 + 10, fy1 - 10); c.lineTo(fx0, fy0); c.lineTo(fx0 - Math.sin(a) * 230, fy0 - Math.cos(a) * 230); }, { lw: 6, stroke: BP.line, alpha: k[1] });
      bpLabel(ctx, 'hair follicle (root)', 760, 1200, { size: 24, alpha: k[1] });
      bpLabel(ctx, 'hair', fx0 - 220, 470, { size: 24, alpha: k[1] });
    }
    // arrector pili: from the follicle bulge up to under the epidermis (on the side the hair leans to)
    if (k[2] > 0) { zig(ctx, [[560, 980], [700, 860], [800, 735]], k[2], BP.acc, lerp(8, 14, up)); bpLabel(ctx, 'arrector pili muscle', 830, 990, { size: 26, col: BP.acc, alpha: k[2] }); }
    // sebaceous gland
    if (k[3] > 0) { crisp(ctx, (c) => c.ellipse(450, 860, 46 * k[3], 32 * k[3], 0.5, 0, Math.PI * 2), { lw: 3, stroke: UREA, fill: 'rgba(242,211,107,0.25)' }); bpLabel(ctx, 'oil gland', 300, 870, { size: 24, col: UREA, alpha: k[3] }); }
    // nerve fibre to the muscle
    if (k[4] > 0) { zig(ctx, [[980, 1180], [880, 1000], [760, 880]], k[4], NERVE, 5); bpLabel(ctx, 'nerve fibre', 880, 1110, { size: 24, col: NERVE, alpha: k[4] }); }
    if (t > P.parts[2] + 0.8) bpLabel(ctx, 'smooth muscle: you can\'t flex it', 540, 1330, { size: 26, col: BP.acc, alpha: tw(t, P.parts[2] + 0.8, 0.4) });
  }

  // ======================= 4: on autopilot (story) =======================
  function sceneAuto(ctx, t) {
    const P = S.auto;
    storybook(ctx);
    const k = tw(t, P.brain, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(260, 700); ctx.scale(k, k);
      G.ellipse(ctx, 0, 0, 120, 90, { fill: '#F4C6D0', seed: 3801, lw: 4 });
      G.line(ctx, [[-60, -20], [-10, 10], [40, -30], [80, 10]], { lw: 3, seed: 3802, color: 'rgba(59,42,30,0.5)' });
      G.rrect(ctx, -16, 80, 32, 420, 16, { fill: '#F2D9B8', seed: 3803, lw: 3.5 });
      ctx.restore();
      label(ctx, 'brain + spinal cord', 260, 570, { size: 26, alpha: k });
    }
    // "on purpose" button crossed out
    const n = tw(t, P.no, 0.35, ease.outBack);
    if (n > 0.01) {
      G.rrect(ctx, 600, 560, 300, 100, 50, { fill: '#FFFDF6', seed: 3810, lw: 4 });
      mono(ctx, 'on purpose', 750, 622, { size: 30, color: SB.ink, align: 'center', alpha: n });
      ctx.save(); ctx.strokeStyle = SB.red; ctx.lineWidth = 12 * n; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(590, 540); ctx.lineTo(910, 680); ctx.moveTo(910, 540); ctx.lineTo(590, 680); ctx.stroke(); ctx.restore();
    }
    // nerve from spinal cord to the skin patch, signal pulse
    const path = [[260, 1000], [420, 1020], [560, 1080], [700, 1060]];
    G.line(ctx, path, { lw: 6, seed: 3820, color: NERVE });
    const f = clamp((t - P.fire) / 1.2);
    if (f > 0 && f < 1) { const [x, y] = (() => { const nn = (path.length - 1) * f, j = Math.min(path.length - 2, Math.floor(nn)), ff = nn - j; return [lerp(path[j][0], path[j + 1][0], ff), lerp(path[j][1], path[j + 1][1], ff)]; })(); ctx.save(); const g = ctx.createRadialGradient(x, y, 3, x, y, 40); g.addColorStop(0, 'rgba(232,149,74,0.95)'); g.addColorStop(1, 'rgba(232,149,74,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80); ctx.restore(); }
    const h = tw(t, P.hairs, 0.5, ease.outBack);
    skinStrip(ctx, 680, 980, 1000, 4, h, h, 3830, { hairLen: 60 });
    if (f > 0) label(ctx, 'automatic signal', 480, 1180, { size: 26, alpha: tw(t, P.fire, 0.3) });
    if (t > P.note) label(ctx, 'same system as fight or flight', 540, 1320, { size: 28, col: SB.red, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.hairs ? 'wide' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: what triggers it (tech) =======================
  function icon(ctx, kind, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (kind === 0) crisp(ctx, (c) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(-Math.cos(a) * 26, -Math.sin(a) * 26); c.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); } }, { lw: 4, stroke: col });
    else if (kind === 1) { crisp(ctx, (c) => { c.moveTo(0, -24); c.lineTo(0, 6); }, { lw: 6, stroke: col }); dot(ctx, 0, 20, 5, col); }
    else if (kind === 2) crisp(ctx, (c) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, { lw: 3, stroke: col });
    else { crisp(ctx, (c) => { c.moveTo(6, 16); c.lineTo(6, -22); c.lineTo(22, -14); }, { lw: 4, stroke: col }); dot(ctx, -2, 16, 9, col); }
    ctx.restore();
  }
  function sceneWhy(ctx, t) {
    const P = S.why;
    blueprint(ctx);
    const rows = [['cold', '#9FC3E6', 'keep warm'], ['fear', BP.acc, 'fight or flight'], ['awe', UREA, 'strong emotion'], ['music', '#9DBF94', 'a song that hits']];
    rows.forEach(([name, col, what], i) => {
      const k = tw(t, P.rows[i], 0.45, ease.outBack);
      const y = 640 + i * 160;
      box(ctx, 110, y - 60, 860, 120, 28, { lw: 3, stroke: k > 0.5 ? col : BP.dim, fill: k > 0.5 ? 'rgba(232,236,255,0.06)' : null });
      if (k > 0.01) {
        crisp(ctx, (c) => c.arc(190, y, 38 * k, 0, Math.PI * 2), { lw: 3, stroke: col, fill: 'rgba(232,236,255,0.08)' });
        icon(ctx, i, 190, y, k, col);
        mono(ctx, name, 260, y + 14, { size: 44, color: col, alpha: k });
        mono(ctx, what, 940, y + 12, { size: 28, color: BP.line, align: 'right', alpha: k });
      }
    });
    if (t > P.note) bpLabel(ctx, 'same tiny muscles every time', 540, 1330, { size: 28, col: BP.acc, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 6: a fur blanket (story) =======================
  function furPatch(ctx, x, y, w, up, seed) {
    G.rrect(ctx, x, y, w, 220, 20, { fill: SKIN, seed, lw: 4 });
    for (let i = 0; i < 14; i++) hair(ctx, x + 18 + i * (w - 36) / 13, y + 4, 110, up, FUR, 7);
  }
  function sceneFur(ctx, t) {
    const P = S.fur;
    storybook(ctx);
    const k = tw(t, P.flat, 0.5, ease.outBack);
    const up = tw(t, P.rise, 0.6, ease.outBack), air = tw(t, P.air, 0.6);
    if (k > 0.01) {
      ctx.save(); ctx.globalAlpha = k;
      furPatch(ctx, 110, 980, 380, 0, 3901);
      furPatch(ctx, 590, 980, 380, up, 3902);
      ctx.restore();
      label(ctx, 'fur flat', 300, 1270, { size: 28, alpha: k });
      label(ctx, 'fur raised', 780, 1270, { size: 28, alpha: k });
      // heat escaping on the flat side
      for (let i = 0; i < 3; i++) { const yy = 900 - ((t * 120 + i * 60) % 260); G.line(ctx, [[220 + i * 80, yy + 40], [235 + i * 80, yy + 20], [220 + i * 80, yy]], { lw: 4, seed: 3910 + i, color: SB.red }); }
    }
    // air layer between raised hairs
    if (air > 0.01) {
      for (let i = 0; i < 22; i++) { const xx = 615 + (i * 53) % 330, yy = 975 - 15 - ((i * 37) % 85) + Math.sin(t * 3 + i) * 4; G.ellipse(ctx, xx, yy, 8 * air, 8 * air, { fill: '#BFDDF2', seed: 3920 + i, lw: 2 }); }
      label(ctx, 'trapped warm air', 780, 760, { size: 28, col: SB.red, alpha: air });
    }
    if (t > P.warm) label(ctx, 'like a puffy jacket', 540, 1340, { size: 28, col: SB.red, alpha: tw(t, P.warm, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.warm ? 'happy' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: look bigger (tech) =======================
  function sceneBig(ctx, t) {
    const P = S.big;
    blueprint(ctx);
    // cat outline: body ellipse + head + ears + tail; spiky fur when puffed
    const kc = tw(t, P.cat, 0.4), pf = tw(t, P.puff, 0.5, ease.outBack);
    if (kc > 0.01) {
      ctx.save(); ctx.globalAlpha = kc; ctx.translate(320, 860);
      const s = 1 + 0.35 * pf;
      crisp(ctx, (c) => { for (let j = 0; j <= 60; j++) { const a = j / 60 * Math.PI * 2; const r = (j % 2 ? 1 : 1 + 0.18 * pf); const x = Math.cos(a) * 150 * s * r, y = Math.sin(a) * 90 * s * r - 30 * pf * Math.max(0, -Math.sin(a)); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }, { lw: 4, fill: 'rgba(232,236,255,0.08)' });
      crisp(ctx, (c) => { c.arc(-170 * s, -90, 60, 0, Math.PI * 2); c.moveTo(-210 * s, -140); c.lineTo(-200 * s, -190); c.lineTo(-170 * s, -150); c.moveTo(-150 * s, -145); c.lineTo(-130 * s, -190); c.lineTo(-120 * s, -130); }, { lw: 4 });
      crisp(ctx, (c) => { c.moveTo(140 * s, -20); c.quadraticCurveTo(260, -120 - 60 * pf, 230, -230 - 40 * pf); }, { lw: 10 + 14 * pf, stroke: BP.line });
      for (const lx of [-90, -40, 50, 100]) crisp(ctx, (c) => { c.moveTo(lx * s, 70 * s); c.lineTo(lx * s, 170); }, { lw: 5 });
      ctx.restore();
      bpLabel(ctx, pf > 0.5 ? 'scared cat: puffed up' : 'cat', 320, 1110, { size: 26, col: pf > 0.5 ? BP.acc : BP.line });
    }
    // porcupine: round body + quills that rise
    const kp = tw(t, P.porc, 0.4), q = tw(t, P.quills, 0.6, ease.outBack);
    if (kp > 0.01) {
      ctx.save(); ctx.globalAlpha = kp; ctx.translate(780, 1200);
      crisp(ctx, (c) => c.ellipse(0, 0, 130, 70, 0, Math.PI, Math.PI * 2), { lw: 4, fill: 'rgba(232,236,255,0.08)' });
      crisp(ctx, (c) => { for (let i = 0; i < 16; i++) { const a = Math.PI + 0.15 + i * (Math.PI - 0.3) / 15; const x = Math.cos(a) * 120, y = Math.sin(a) * 62; const ang = a + lerp(0.9, 0, q) * (i < 8 ? -1 : 1) * 0.6; c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * lerp(40, 110, q), y + Math.sin(ang) * lerp(40, 110, q)); } }, { lw: 3, stroke: BP.acc });
      crisp(ctx, (c) => c.arc(-140, -10, 24, 0, Math.PI * 2), { lw: 3 });
      ctx.restore();
      bpLabel(ctx, 'porcupine: quills = thick hairs', 700, 1300, { size: 24, col: BP.acc, alpha: q });
    }
    if (t > P.note) bpLabel(ctx, 'bigger = scarier', 720, 640, { size: 30, col: BP.acc, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 8: try it yourself (story) =======================
  function sceneSong(ctx, t) {
    const P = S.song;
    storybook(ctx);
    const k = tw(t, P.phone, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(250, 760); ctx.scale(k, k);
      G.rrect(ctx, -80, -150, 160, 300, 26, { fill: '#3B2A1E', seed: 4001, lw: 4 });
      G.rrect(ctx, -64, -128, 128, 240, 14, { fill: '#C9D6E0', seed: 4002, lw: 2.5 });
      G.ellipse(ctx, 0, -10, 40, 40, { fill: SB.red, seed: 4003, lw: 3 });
      ctx.fillStyle = '#FFFDF6'; ctx.beginPath(); ctx.moveTo(-10, -28); ctx.lineTo(18, -10); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // flying notes
    for (let i = 0; i < 4; i++) { const u = clamp((t - P.notes - i * 0.45) / 2.2); if (u <= 0 || u >= 1) continue; const x = lerp(340, 860, u), y = 700 - Math.sin(u * Math.PI) * 120 + i * 20; ctx.save(); ctx.globalAlpha = 1 - u * 0.6; G.ellipse(ctx, x, y, 16, 12, { fill: SB.ink, seed: 4010 + i, lw: 2 }); G.line(ctx, [[x + 14, y], [x + 14, y - 50], [x + 34, y - 40]], { lw: 4, seed: 4020 + i, color: SB.ink }); ctx.restore(); }
    // forearm
    const up = tw(t, P.rise, 0.6, ease.outBack);
    G.rrect(ctx, 130, 1030, 820, 190, 95, { fill: SKIN, seed: 4030, lw: 5 });
    for (let i = 0; i < 12; i++) { const x = 210 + i * 58, yb = 1032 - 12 * up; if (up > 0.05) G.ellipse(ctx, x, 1040, 12 * up, 8 * up, { fill: SKIN_D, seed: 4040 + i, lw: 2 }); hair(ctx, x, yb, 55, up, HAIR, 4); }
    const ch = tw(t, P.chills, 0.4);
    if (ch > 0.01) label(ctx, 'chills!', 640, 620, { size: 34, col: SB.red, alpha: ch });
    if (up > 0.01) label(ctx, 'forearm hairs rise', 540, 1290, { size: 28, alpha: up });
    if (t > P.note) label(ctx, 'you can feel it yourself', 540, 1360, { size: 28, col: SB.red, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: t > P.chills ? 'happy' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.6 });
  }

  // ======================= 9: a leftover (tech) =======================
  function figure(ctx, x, y, s, furK, alpha) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
    crisp(ctx, (c) => { c.arc(0, -210, 45, 0, Math.PI * 2); c.moveTo(0, -165); c.lineTo(0, 10); c.moveTo(0, -130); c.lineTo(-70, -40); c.moveTo(0, -130); c.lineTo(70, -40); c.moveTo(0, 10); c.lineTo(-50, 160); c.moveTo(0, 10); c.lineTo(50, 160); }, { lw: 6 });
    if (furK > 0.01) crisp(ctx, (c) => { for (let i = 0; i < 46; i++) { const u = i / 46; const px = (U.hash(i * 3) - 0.5) * 120, py = -170 + u * 320; c.moveTo(px, py); c.lineTo(px + (U.hash(i * 7) - 0.5) * 30, py - 22); } }, { lw: 3, stroke: FUR, alpha: furK });
    ctx.restore();
  }
  function sceneLeft(ctx, t) {
    const P = S.left;
    blueprint(ctx);
    const ka = tw(t, P.ape, 0.4), lo = tw(t, P.lose, 1.0), kh = tw(t, P.human, 0.4), bu = tw(t, P.bumps, 0.4, ease.outBack);
    figure(ctx, 270, 950, 1.1, 1, ka);
    figure(ctx, 790, 950, 1.1, 0.15 * (1 - lo) + 0.12, kh);
    crisp(ctx, (c) => { c.moveTo(400, 950); c.lineTo(640, 950); }, { lw: 5, alpha: lo });
    if (lo > 0.01) arrowHead(ctx, 660, 950, 0, 22, BP.line);
    bpLabel(ctx, 'lots of fur', 270, 1170, { size: 26, alpha: ka });
    bpLabel(ctx, 'little fur', 790, 1170, { size: 26, alpha: kh });
    if (lo > 0.01) mono(ctx, 'millions of years', 520, 920, { size: 24, color: BP.dim, align: 'center', weight: 400, alpha: lo });
    if (bu > 0.01) { for (let i = 0; i < 5; i++) dot(ctx, 760 + (i % 3) * 30, 860 + Math.floor(i / 3) * 40, 8 * bu, BP.acc); bpLabel(ctx, 'bumps stay, warmth is gone', 790, 640, { size: 26, col: BP.acc, alpha: bu }); }
    if (t > P.note) bpLabel(ctx, 'a leftover reflex', 540, 1320, { size: 32, col: BP.acc, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 10: next: hiccups (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const s = tw(t, X.pop, 0.5, ease.outBack);
    if (s > 0.01) {
      ctx.save(); ctx.translate(540, 900); ctx.scale(s, s);
      G.rrect(ctx, -260, -230, 520, 380, 160, { fill: '#F6D2C2', seed: 4201, lw: 5 }); // chest
      const jerk = X.dots.some((d) => t > d && t < d + 0.2) ? 30 : 0;
      G.shape(ctx, Array.from({ length: 25 }, (_, j) => { const u = j / 24; return [lerp(-230, 230, u), 60 - Math.sin(u * Math.PI) * (110 - jerk)]; }), { fill: null, seed: 4202, lw: 9, color: SB.red });
      ctx.restore();
    }
    X.dots.forEach((d, i) => { const k = tw(t, d, 0.3, ease.outBack); if (k <= 0.01 || t > d + 0.9) return; label(ctx, 'hic!', 300 + (i % 3) * 230, 640 - (i % 2) * 50, { size: 38 * k + 1, col: SB.red, alpha: 1 - clamp((t - d - 0.5) / 0.4) }); });
    if (s > 0.5) label(ctx, 'your diaphragm', 540, 1110, { size: 30 });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(540, 1300); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 18', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { cold: sceneCold, bump: sceneBump, pili: scenePili, auto: sceneAuto, why: sceneWhy, fur: sceneFur, big: sceneBig, song: sceneSong, left: sceneLeft, next: sceneNext };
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
