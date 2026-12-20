// THE FILM: How Your Body Works, part 16 (taste), in the fixed explainer look. Pure function of t.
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

  // ---------- part 16 actors (taste) ----------
  const TONGUE = '#E58A9A', TONGUE_D = '#C9667A', SWEET = '#F2A6C8', SALTY = '#FFFDF6', SOUR = '#F2D36B', BITTER = '#8A6A4A', UMAMI = '#E8954A';
  const TASTES = [['sweet', SWEET, 'sugar'], ['salty', '#9FC3E6', 'sodium (salt)'], ['sour', SOUR, 'acids (lemon)'], ['bitter', BITTER, 'e.g. caffeine'], ['umami', UMAMI, 'glutamate (broth)']];
  const zig = (ctx, pts, u, col = UMAMI, lw = 6) => { if (u <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const n = (pts.length - 1) * clamp(u); for (let i = 0; i <= Math.floor(n); i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } const j = Math.floor(n), f = n - j; if (j < pts.length - 1) ctx.lineTo(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)); ctx.stroke(); ctx.restore(); };
  const along = (pts, u) => { const n = (pts.length - 1) * clamp(u), j = Math.min(pts.length - 2, Math.floor(n)), f = n - j; return [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; };
  // tongue outline seen from above: tip at the bottom
  function tonguePts(cx, cy, s) {
    const pts = [];
    for (let j = 0; j < 64; j++) { const a = (j / 64) * Math.PI * 2; const down = Math.sin(a) > 0; pts.push([cx + Math.cos(a) * 200 * s * (down ? 1 - 0.25 * Math.sin(a) : 1), cy + Math.sin(a) * (down ? 300 : 170) * s]); }
    return pts;
  }
  // deterministic bud positions inside the tongue
  const BUD_PTS = (() => { const P = []; for (let i = 0; P.length < 70 && i < 400; i++) { const x = (U.hash(i * 7 + 1) - 0.5) * 2, y = (U.hash(i * 13 + 5) - 0.5) * 2; const lim = y > 0 ? 1 - 0.3 * y : 1; if (x * x + y * y < 0.8 && Math.abs(x) < 0.85 * lim) P.push([x, y]); } return P; })();
  // a friendly taste bud (story): onion shape with face
  function budChar(ctx, x, y, s, seed, { happy = false, open = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const pts = []; for (let j = 0; j < 40; j++) { const a = (j / 40) * Math.PI * 2; pts.push([Math.cos(a) * 80 * (1 - 0.25 * Math.max(0, -Math.sin(a))), Math.sin(a) * 100]); }
    G.shape(ctx, pts, { fill: '#F6C6BC', seed, lw: 4, hatch: { color: 'rgba(122,90,58,0.12)', gap: 9 } });
    for (const k of [-1, 0, 1]) G.line(ctx, [[k * 30, -70], [k * 40, 60]], { lw: 2.5, seed: seed + 3 + k, color: 'rgba(59,42,30,0.45)' });
    G.ellipse(ctx, 0, -98, 18 + 8 * open, 9 + 4 * open, { fill: '#7A3A2E', seed: seed + 9, lw: 3 });
    face(ctx, 0, 0, 1.2, happy);
    ctx.restore();
  }
  function headProfile(ctx, alpha = 1) {
    // facing left; mouth at ~(300,900), nose at ~(250,760), brain region top
    crisp(ctx, (c) => {
      c.moveTo(560, 1250); c.lineTo(560, 1120); c.bezierCurveTo(470, 1100, 420, 1060, 400, 1010);
      c.lineTo(330, 1000); c.lineTo(300, 960); c.lineTo(318, 930); c.lineTo(290, 905); c.lineTo(300, 860);
      c.lineTo(250, 790); c.lineTo(300, 760); c.bezierCurveTo(300, 700, 280, 640, 330, 600);
      c.bezierCurveTo(400, 480, 700, 470, 800, 580); c.bezierCurveTo(880, 680, 860, 860, 790, 960); c.bezierCurveTo(760, 1020, 740, 1100, 740, 1250);
    }, { lw: 4, alpha, fill: 'rgba(232,236,255,0.06)' });
  }

  // ======================= 1: taste vs flavour (tech) =======================
  function sceneBuds(ctx, t) {
    const P = S.buds;
    blueprint(ctx);
    const cx = 380, cy = 880;
    const pts = tonguePts(cx, cy, 1);
    crisp(ctx, (c) => polyPath(c, pts), { lw: 4, fill: 'rgba(229,138,154,0.22)', stroke: BP.line });
    crisp(ctx, (c) => { c.moveTo(cx, cy - 150); c.lineTo(cx, cy + 180); }, { lw: 2.5, stroke: BP.dim });
    const u = clamp((t - P.count) / (P.done - P.count));
    const n = Math.floor(lerp(18, BUD_PTS.length, u));
    for (let i = 0; i < n; i++) { const [x, y] = BUD_PTS[i]; const pop = clamp((t - P.count) * 3 - i * 0.04 + 1); dot(ctx, cx + x * 175, cy + y * 210, 7 * pop, BP.acc); }
    const val = lerp(2000, 10000, io(u));
    mono(ctx, num(val), 800, 760, { size: 92, color: BP.acc, align: 'center' });
    mono(ctx, 'taste buds', 800, 810, { size: 30, color: BP.line, align: 'center' });
    bpLabel(ctx, 'tongue = taste', cx, 1240, { size: 28 });
    // nose arrives: flavour mostly from smell
    const k = tw(t, P.nose, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(800, 1000); ctx.scale(k, k);
      crisp(ctx, (c) => { c.moveTo(-20, -110); c.lineTo(-60, 40); c.quadraticCurveTo(-70, 70, -30, 70); c.lineTo(40, 70); }, { lw: 5, stroke: BP.line });
      crisp(ctx, (c) => { c.moveTo(-5, 60); c.arc(-15, 58, 10, 0, Math.PI * 2); }, { lw: 3, stroke: BP.line });
      ctx.restore();
      bpLabel(ctx, 'nose = smell', 800, 1140, { size: 28, alpha: k });
    }
    const a = tw(t, P.arrow, 0.5);
    if (a > 0) bpLabel(ctx, 'most of "flavour" = smell', 560, 1330, { size: 30, col: BP.acc, alpha: a });
  }

  // ======================= 2: the bumps (story) =======================
  function sceneBumps(ctx, t) {
    const P = S.bumps;
    storybook(ctx);
    const k = tw(t, P.face, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(330, 760); ctx.scale(k, k);
      G.rrect(ctx, -190, -230, 380, 460, 190, { fill: '#DCE7EC', seed: 3101, lw: 5 }); // mirror
      G.ellipse(ctx, 0, -20, 130, 150, { fill: SKIN, seed: 3102, lw: 4 });
      face(ctx, 0, -60, 1.3, true);
      G.ellipse(ctx, 0, 60, 46, 26, { fill: '#7A3A2E', seed: 3103, lw: 3 });
      G.rrect(ctx, -34, 60, 68, 110, 34, { fill: TONGUE, seed: 3104, lw: 3.5 });
      for (let i = 0; i < 9; i++) { ctx.fillStyle = TONGUE_D; ctx.beginPath(); ctx.arc(-18 + (i % 3) * 18, 90 + Math.floor(i / 3) * 24, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      label(ctx, 'little bumps', 330, 1080, { size: 28, alpha: k });
    }
    // magnifier: cross-section of the tongue surface with papillae
    const z = tw(t, P.zoom, 0.7, ease.outBack);
    if (z > 0.01) {
      crisp(ctx, (c) => { c.moveTo(370, 880); c.lineTo(560, 860); }, { lw: 4, stroke: SB.ink, alpha: z });
      ctx.save(); ctx.translate(740, 900); ctx.scale(z, z);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#FFF6EC'; ctx.fillRect(-220, -220, 440, 440);
      const pts = [[-220, 220], [-220, 40]];
      for (let i = 0; i < 3; i++) { const x = -150 + i * 150; pts.push([x - 55, 40], [x - 40, -70], [x, -100], [x + 40, -70], [x + 55, 40]); }
      pts.push([220, 40], [220, 220]);
      G.shape(ctx, pts, { fill: TONGUE, seed: 3110, lw: 4 });
      const b = tw(t, P.buds, 0.5, ease.outBack);
      for (let i = 0; i < 3; i++) { const x = -150 + i * 150; for (const sd of [-1, 1]) { if (b < 0.01) continue; ctx.save(); ctx.translate(x + sd * 46, -15); ctx.rotate(sd * 0.25); G.ellipse(ctx, 0, 0, 13 * b, 22 * b, { fill: '#F6C6BC', seed: 3120 + i * 2 + (sd > 0), lw: 3 }); ctx.restore(); } }
      ctx.restore();
      G.ellipse(ctx, 0, 0, 210, 210, { fill: null, seed: 3130, lw: 7 });
      ctx.restore();
      label(ctx, 'papillae = the bumps', 740, 640, { size: 28, alpha: z });
      if (b > 0.01) label(ctx, 'taste buds in the walls', 740, 1170, { size: 28, col: SB.red, alpha: b });
    }
    const b = tw(t, P.buds, 0.5);
    if (t > P.note) label(ctx, 'the bumps are not the buds', 540, 1300, { size: 28, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: a taste bud (tech, real anatomy) =======================
  function sceneBud(ctx, t) {
    const P = S.bud;
    blueprint(ctx);
    const k = P.parts.map((p) => tw(t, p, 0.6));
    const cx = 480, cy = 920;
    // tongue surface (epithelium) band with a hole for the pore
    crisp(ctx, (c) => { c.moveTo(90, 700); c.lineTo(cx - 30, 700); c.moveTo(cx + 30, 700); c.lineTo(900, 700); }, { lw: 4 });
    crisp(ctx, (c) => { c.moveTo(90, 740); c.lineTo(cx - 140, 740); c.moveTo(cx + 140, 740); c.lineTo(900, 740); }, { lw: 2, stroke: BP.dim });
    bpLabel(ctx, 'surface of the tongue', 760, 670, { size: 24 });
    // bud outline (onion)
    const bud = (c) => { c.moveTo(cx, 705); c.bezierCurveTo(cx + 210, 760, cx + 210, 1100, cx, 1140); c.bezierCurveTo(cx - 210, 1100, cx - 210, 760, cx, 705); };
    crisp(ctx, bud, { lw: 4, fill: 'rgba(232,236,255,0.06)' });
    // receptor cells (part 0)
    if (k[0] > 0) {
      for (let i = 0; i < 7; i++) { const off = (i - 3) * 44; const cx2 = cx + off * 0.9; ctx.save(); ctx.globalAlpha *= k[0]; crisp(ctx, (c) => { c.moveTo(cx + off * 0.25, 720); c.bezierCurveTo(cx2 + off * 0.5, 820, cx2 + off * 0.5, 1020, cx + off * 0.7, 1110); }, { lw: 3, stroke: i % 2 ? BP.acc : BP.line }); dot(ctx, cx + off * 0.62, 960, 9, i % 2 ? 'rgba(224,100,90,0.7)' : 'rgba(232,236,255,0.5)'); ctx.restore(); }
      bpLabel(ctx, 'receptor cells: 50–150', 230, 900, { size: 24, col: BP.acc, alpha: k[0] });
    }
    // pore (part 1)
    if (k[1] > 0) { crisp(ctx, (c) => c.ellipse(cx, 702, 26 * k[1], 10 * k[1], 0, 0, Math.PI * 2), { lw: 3, stroke: BP.acc, fill: BP.bg }); bpLabel(ctx, 'taste pore', 330, 620, { size: 24, alpha: k[1] }); crisp(ctx, (c) => { c.moveTo(390, 630); c.lineTo(cx - 20, 696); }, { lw: 2, stroke: BP.dim, alpha: k[1] }); }
    // taste hairs (part 2)
    if (k[2] > 0) { crisp(ctx, (c) => { for (let i = -3; i <= 3; i++) { c.moveTo(cx + i * 5, 712); c.lineTo(cx + i * 7, 712 - 26 * k[2]); } }, { lw: 2.5, stroke: UREA }); bpLabel(ctx, 'taste hairs (microvilli)', 700, 800, { size: 24, col: UREA, alpha: k[2] }); }
    // nerve fibres (part 3)
    if (k[3] > 0) { for (let i = 0; i < 3; i++) zig(ctx, [[cx - 60 + i * 60, 1100], [cx - 70 + i * 70, 1180], [cx - 120 + i * 120, 1260]], k[3], UMAMI, 5); bpLabel(ctx, 'nerve fibres', 760, 1210, { size: 24, col: UMAMI, alpha: k[3] }); }
    // renewal (part 4)
    if (k[4] > 0) bpLabel(ctx, 'cells are replaced about every 10 days', 500, 1330, { size: 24, col: BP.acc, alpha: k[4] });
  }

  // ======================= 4: dissolve first (story) =======================
  function sceneSaliva(ctx, t) {
    const P = S.saliva;
    storybook(ctx);
    // taste bud character at the bottom
    budChar(ctx, 500, 1100, 1.1, 3201, { happy: t > P.happy, open: tw(t, P.enter, 0.3) * (1 - tw(t, P.enter + 1.4, 0.3)) });
    // crumb falls in
    const c = tw(t, P.crumb, 0.5, ease.outBack);
    const melt = tw(t, P.melt, 1.2);
    if (c > 0.01 && melt < 1) { ctx.save(); ctx.globalAlpha *= 1 - melt; ctx.translate(500, lerp(520, 720, c)); ctx.rotate(0.3); G.rrect(ctx, -60, -60, 120, 120, 14, { fill: '#FFFDF6', seed: 3210, lw: 4, hatch: { color: 'rgba(122,90,58,0.2)', gap: 12 } }); ctx.restore(); }
    if (c > 0.5) label(ctx, 'sugar crumb', 760, 640, { size: 26, alpha: c * (1 - melt) });
    // saliva drop surrounds
    const d = tw(t, P.drop, 0.6, ease.outBack);
    if (d > 0.01) { ctx.save(); ctx.globalAlpha *= 0.55; G.ellipse(ctx, 500, 740, 190 * d, 150 * d, { fill: '#BFDDF2', seed: 3220, lw: 3 }); ctx.restore(); label(ctx, 'saliva', 260, 700, { size: 28, alpha: d }); }
    // dissolved dots drift and then slip into the pore
    if (melt > 0) {
      const e = clamp((t - P.enter) / 1.6);
      for (let i = 0; i < 14; i++) {
        const a = i * 2.3, r = 40 + (i % 4) * 30;
        const x0 = 500 + Math.cos(a) * r * melt + Math.sin(t * 2 + i) * 6, y0 = 740 + Math.sin(a) * r * 0.8 * melt;
        const u = clamp(e * 1.5 - i * 0.04);
        const x = lerp(x0, 500, u), y = lerp(y0, 992, io(u));
        if (u < 1) dot(ctx, x, y, 9, SWEET, SB.ink, 2);
      }
    }
    if (melt > 0.3) label(ctx, 'dissolved = tiny molecules', 500, 560, { size: 26, alpha: melt });
    if (t > P.enter) label(ctx, 'they slip into the pore', 500, 1300, { size: 28, col: SB.red, alpha: tw(t, P.enter, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.happy ? 'happy' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: five tastes (tech) =======================
  function sceneFive(ctx, t) {
    const P = S.five;
    blueprint(ctx);
    TASTES.forEach(([name, col, what], i) => {
      const k = tw(t, P.rows[i], 0.45, ease.outBack);
      const y = 620 + i * 140;
      box(ctx, 110, y - 52, 800, 104, 26, { lw: 3, stroke: k > 0.5 ? col : BP.dim, fill: k > 0.5 ? 'rgba(232,236,255,0.06)' : null });
      if (k > 0.01) {
        ctx.save(); ctx.translate(180, y); ctx.scale(k, k);
        crisp(ctx, (c) => c.arc(0, 0, 30, 0, Math.PI * 2), { lw: 3, stroke: col, fill: 'rgba(232,236,255,0.08)' });
        // receptor "lock" icon: a cup that the molecule fits into
        crisp(ctx, (c) => { c.moveTo(-14, -4); c.lineTo(-14, 14); c.lineTo(14, 14); c.lineTo(14, -4); }, { lw: 3, stroke: col });
        dot(ctx, 0, lerp(-30, 2, k), 8, col);
        ctx.restore();
        mono(ctx, name, 250, y + 12, { size: 40, color: col === BITTER ? '#C9A27A' : col, alpha: k });
        mono(ctx, what, 880, y + 10, { size: 26, color: BP.line, align: 'right', alpha: k });
      }
    });
    if (t > P.note) bpLabel(ctx, 'umami = savoury, like broth', 510, 1330, { size: 28, col: UMAMI, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 6: the tongue map? (story) =======================
  function sceneMap(ctx, t) {
    const P = S.map;
    storybook(ctx);
    const k = tw(t, P.old, 0.5, ease.outBack);
    const cx = 480, cy = 880;
    if (k > 0.01) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
      G.shape(ctx, tonguePts(cx, cy, 1), { fill: TONGUE, seed: 3301, lw: 5 });
      G.line(ctx, [[cx, cy - 150], [cx, cy + 200]], { lw: 3, seed: 3302 });
      const mix = tw(t, P.mix, 1.2);
      // old zones fade out
      ctx.save(); ctx.globalAlpha *= 1 - mix;
      const zones = [[cx, cy + 230, 'sweet', SWEET], [cx - 140, cy + 60, 'salty', '#9FC3E6'], [cx + 140, cy + 60, 'salty', '#9FC3E6'], [cx - 150, cy - 70, 'sour', SOUR], [cx + 150, cy - 70, 'sour', SOUR], [cx, cy - 130, 'bitter', '#C9A27A']];
      zones.forEach(([x, y, n, c], i) => { G.ellipse(ctx, x, y, 55, 40, { fill: c, seed: 3310 + i, lw: 3 }); });
      ctx.restore();
      // all five everywhere
      if (mix > 0) BUD_PTS.forEach(([x, y], i) => { const u = clamp(mix * 1.6 - i * 0.008); if (u <= 0) return; G.ellipse(ctx, cx + x * 170, cy + y * 200, 11 * u, 11 * u, { fill: TASTES[i % 5][1], seed: 3400 + i, lw: 2 }); });
      ctx.restore();
    }
    label(ctx, 'the old "tongue map"', 480, 560, { size: 28, alpha: k * (1 - tw(t, P.mix, 0.5)) });
    const x = tw(t, P.cross, 0.35, ease.outBack);
    if (x > 0.01 && t < P.mix + 0.8) { ctx.save(); ctx.globalAlpha *= 1 - tw(t, P.mix + 0.3, 0.5); ctx.strokeStyle = SB.red; ctx.lineWidth = 18 * x; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(280, 650); ctx.lineTo(680, 1150); ctx.moveTo(680, 650); ctx.lineTo(280, 1150); ctx.stroke(); ctx.restore(); label(ctx, 'myth!', 480, 1270, { size: 40, col: SB.red, alpha: x * (1 - tw(t, P.mix + 0.3, 0.5)) }); }
    if (t > P.mix) label(ctx, 'every area senses all five', 480, 560, { size: 28, col: SB.red, alpha: tw(t, P.mix, 0.5) });
    if (t > P.note) label(ctx, 'some spots are a bit more sensitive', 500, 1300, { size: 26, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.cross ? 'wide' : 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: to the brain (tech) =======================
  function sceneNerve(ctx, t) {
    const P = S.nerve;
    blueprint(ctx);
    headProfile(ctx);
    // tongue inside the mouth
    crisp(ctx, (c) => { c.moveTo(330, 965); c.bezierCurveTo(380, 920, 500, 920, 560, 980); c.bezierCurveTo(500, 1000, 400, 1000, 330, 965); }, { lw: 3, stroke: BP.acc, fill: 'rgba(229,138,154,0.35)' });
    bpLabel(ctx, 'tongue', 300, 1080, { size: 24 });
    const fr = [[380, 950], [430, 900], [560, 860], [640, 840]]; // front 2/3: facial nerve
    const bk = [[540, 975], [600, 940], [640, 870], [650, 840]]; // back 1/3: glossopharyngeal
    const up = [[650, 840], [660, 780], [660, 740]]; // to the brainstem
    const f = tw(t, P.fire, 1.6);
    zig(ctx, fr, f, UMAMI, 5); zig(ctx, bk, f, UREA, 5);
    if (f > 0) { bpLabel(ctx, 'facial nerve (front)', 300, 820, { size: 22, col: UMAMI, alpha: f }); bpLabel(ctx, 'glossopharyngeal (back)', 640, 1060, { size: 22, col: UREA, alpha: f }); }
    const st = tw(t, P.stem, 0.6);
    // brainstem + brain
    crisp(ctx, (c) => { c.moveTo(640, 860); c.lineTo(650, 720); c.lineTo(690, 720); c.lineTo(690, 860); }, { lw: 3, stroke: st > 0 ? BP.acc : BP.dim, fill: `rgba(224,100,90,${0.25 * st})` });
    crisp(ctx, (c) => c.ellipse(600, 620, 200, 105, 0, 0, Math.PI * 2), { lw: 3, stroke: BP.dim });
    zig(ctx, up, st, BP.acc, 5);
    if (st > 0) bpLabel(ctx, 'brainstem', 820, 820, { size: 22, col: BP.acc, alpha: st });
    const co = tw(t, P.cortex, 0.5);
    if (co > 0) {
      zig(ctx, [[670, 720], [640, 660], [590, 630]], co, BP.acc, 5);
      ctx.save(); const g = ctx.createRadialGradient(580, 625, 5, 580, 625, 90); g.addColorStop(0, `rgba(242,211,107,${0.85 * co})`); g.addColorStop(1, 'rgba(242,211,107,0)'); ctx.fillStyle = g; ctx.fillRect(480, 525, 200, 200); ctx.restore();
      bpLabel(ctx, 'taste cortex', 560, 540, { size: 24, col: UREA, alpha: co });
    }
    if (t > P.note) bpLabel(ctx, 'now you know: sweet!', 500, 1330, { size: 28, col: BP.acc, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 8: try it yourself (story) =======================
  function scenePinch(ctx, t) {
    const P = S.pinch;
    storybook(ctx);
    const k = tw(t, P.face, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(440, 860); ctx.scale(k, k);
      G.ellipse(ctx, 0, 0, 220, 250, { fill: SKIN, seed: 3501, lw: 5 });
      face(ctx, 0, -70, 1.6, t > P.sweet && t < P.gone);
      G.ellipse(ctx, 0, -10, 30, 44, { fill: '#E9A58E', seed: 3502, lw: 3.5 }); // nose
      // mouth chewing
      const chew = t > P.bean + 0.5 && t < P.sweet + 0.8 ? Math.abs(Math.sin((t - P.bean) * 9)) : 0.2;
      G.ellipse(ctx, 0, 110, 60, 14 + 22 * chew, { fill: '#7A3A2E', seed: 3503, lw: 3.5 });
      ctx.restore();
    }
    // pinching fingers
    const n = tw(t, P.nose, 0.4, ease.outBack);
    if (n > 0.01) {
      G.rrect(ctx, lerp(700, 470, n), 820, 160, 56, 28, { fill: SKIN, seed: 3510, lw: 4 });
      G.rrect(ctx, lerp(700, 470, n), 880, 160, 56, 28, { fill: SKIN, seed: 3511, lw: 4 });
      label(ctx, 'pinch your nose', 700, 760, { size: 28, alpha: n });
    }
    // jelly bean
    const b = tw(t, P.bean, 0.7);
    if (b > 0 && b < 1) { ctx.save(); ctx.translate(lerp(760, 440, b), lerp(1260, 980, b) - Math.sin(b * Math.PI) * 120); ctx.rotate(b * 4); G.ellipse(ctx, 0, 0, 34, 22, { fill: '#E5523F', seed: 3520, lw: 3 }); ctx.restore(); }
    if (t < P.bean) G.ellipse(ctx, 760, 1260, 34, 22, { fill: '#E5523F', seed: 3520, lw: 3 });
    if (t < P.bean + 0.7) label(ctx, 'strawberry jelly bean', 760, 1340, { size: 24, alpha: k });
    const sw = tw(t, P.sweet, 0.4, ease.outBack);
    if (sw > 0.01) label(ctx, 'sweet ✓', 250, 1240, { size: 34, col: '#3F7A3A', alpha: sw });
    const g = tw(t, P.gone, 0.4, ease.outBack);
    if (g > 0.01) label(ctx, 'strawberry? ✗', 600, 1240, { size: 34, col: SB.red, alpha: g });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.gone ? 'wide' : 'happy', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 9: taste + smell (tech) =======================
  function sceneFlavour(ctx, t) {
    const P = S.flavour;
    blueprint(ctx);
    headProfile(ctx);
    // nasal cavity + throat connection
    crisp(ctx, (c) => { c.moveTo(300, 800); c.bezierCurveTo(380, 760, 480, 760, 560, 800); c.lineTo(580, 900); }, { lw: 3, stroke: BP.dim, dash: [8, 8] });
    crisp(ctx, (c) => { c.moveTo(330, 965); c.bezierCurveTo(380, 920, 500, 920, 560, 980); c.bezierCurveTo(500, 1000, 400, 1000, 330, 965); }, { lw: 3, stroke: BP.acc, fill: 'rgba(229,138,154,0.35)' });
    // smell cells at the roof of the nose
    const sm = tw(t, P.smell, 0.5);
    crisp(ctx, (c) => { for (let i = 0; i < 7; i++) { c.moveTo(380 + i * 22, 770); c.lineTo(380 + i * 22, 750); } }, { lw: 3, stroke: sm > 0 ? UREA : BP.dim });
    bpLabel(ctx, 'smell cells', 430, 700, { size: 24, col: sm > 0 ? UREA : BP.line });
    if (sm > 0) { ctx.save(); const g = ctx.createRadialGradient(445, 760, 5, 445, 760, 90); g.addColorStop(0, `rgba(242,211,107,${0.7 * sm})`); g.addColorStop(1, 'rgba(242,211,107,0)'); ctx.fillStyle = g; ctx.fillRect(355, 670, 180, 180); ctx.restore(); }
    // aroma dots rise from the back of the mouth up behind the palate into the nose
    const path = [[520, 960], [585, 920], [580, 830], [520, 790], [450, 772]];
    const r = clamp((t - P.rise) / 2.2);
    if (t > P.open) for (let i = 0; i < 10; i++) { const u = clamp(r * 1.6 - i * 0.07); if (u <= 0 || u >= 1) continue; const [x, y] = along(path, u); dot(ctx, x + Math.sin(t * 5 + i) * 6, y, 8, SWEET); }
    if (t > P.rise) bpLabel(ctx, 'aroma from the back of the mouth', 520, 1090, { size: 24, col: SWEET, alpha: tw(t, P.rise, 0.4) });
    const s = tw(t, P.sum, 0.5, ease.outBack);
    if (s > 0.01) { ctx.save(); ctx.translate(500, 1260); ctx.scale(s, s); box(ctx, -380, -50, 760, 100, 50, { lw: 4, stroke: BP.acc, fill: 'rgba(15,22,64,0.92)' }); mono(ctx, 'taste + smell = flavour', 0, 12, { size: 38, color: BP.line, align: 'center' }); ctx.restore(); }
  }

  // ======================= 10: next: goosebumps (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const s = tw(t, X.pop, 0.5, ease.outBack);
    if (s > 0.01) {
      ctx.save(); ctx.translate(500, 880); ctx.scale(s, s);
      G.rrect(ctx, -330, -120, 660, 240, 120, { fill: SKIN, seed: 3601, lw: 5 }); // forearm
      ctx.restore();
    }
    X.dots.forEach((d, i) => {
      const k = tw(t, d, 0.4, ease.outBack); if (k <= 0.01) return;
      for (let j = 0; j < 3; j++) {
        const x = 260 + i * 120 + j * 36, y = 820 + ((i + j) % 3) * 50;
        G.ellipse(ctx, x, y, 12 * k, 12 * k, { fill: '#E9A58E', seed: 3610 + i * 3 + j, lw: 2.5 });
        ctx.save(); ctx.strokeStyle = SB.ink; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 8); const a = lerp(1.2, 0.1, k); ctx.lineTo(x + Math.sin(a) * 40, y - 8 - Math.cos(a) * 40); ctx.stroke(); ctx.restore();
      }
    });
    label(ctx, 'why do hairs stand up?', 500, 640, { size: 28, col: SB.red, alpha: tw(t, X.dots[0], 0.4) });
    if (s > 0.5) label(ctx, 'goosebumps', 500, 1080, { size: 34 });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1300); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 17', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { buds: sceneBuds, bumps: sceneBumps, bud: sceneBud, saliva: sceneSaliva, five: sceneFive, map: sceneMap, nerve: sceneNerve, pinch: scenePinch, flavour: sceneFlavour, next: sceneNext };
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
