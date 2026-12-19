// THE FILM: How Your Body Works, part 15 (nerves and reflexes), in the fixed explainer look. Pure function of t.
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
    clockPill(ctx, sc, x, y + 108);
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

  // ---------- part 13 actors (liver) ----------
  const BLUE = '#9FC3E6', SKIN = '#F2B8A0', LIVER = '#B5524A', CELL = '#E9B49A', BILE = '#C9B03A', UREA = '#F2D36B';
  const wobble = (t, t0, f = 26, d = 3) => (t > t0 ? Math.sin((t - t0) * f) * Math.exp(-(t - t0) * d) : 0);
  // clock pill under the title (doctor's view: the real time / size scale)
  function clockPill(ctx, sc, x, y) {
    if (!sc.clock) return;
    const tech = sc.kind === 'tech';
    const col = tech ? BP.line : SB.ink, acc = tech ? BP.acc : SB.red;
    const w = G.measure(ctx, sc.clock, 26, MONO, 700) + 76;
    box(ctx, x, y - 26, w, 48, 24, { stroke: acc, lw: 3, fill: tech ? 'rgba(15,22,64,0.9)' : 'rgba(255,253,246,0.92)' });
    crisp(ctx, (c) => { c.moveTo(x + 42, y - 2); c.arc(x + 30, y - 2, 12, 0, Math.PI * 2); c.moveTo(x + 30, y - 2); c.lineTo(x + 30, y - 10); c.moveTo(x + 30, y - 2); c.lineTo(x + 36, y + 1); }, { stroke: acc, lw: 2.5 });
    mono(ctx, sc.clock, x + 54, y + 7, { size: 26, color: col });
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

  // ---------- part 15 actors (nerves) ----------
  const NERVE = '#E8954A', PAN = '#4A4F5C', HOT = '#E5523F';
  function leg(ctx, x, y, s, kick, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -280, -45, 300, 90, 45, { fill: SKIN, seed, lw: 4.5 });
    ctx.save(); ctx.rotate(-kick); G.rrect(ctx, -40, 0, 90, 330, 45, { fill: SKIN, seed: seed + 1, lw: 4.5 }); G.rrect(ctx, -40, 290, 150, 60, 28, { fill: '#7A5A3A', seed: seed + 2, lw: 4 }); ctx.restore();
    G.ellipse(ctx, 5, 0, 52, 52, { fill: SKIN, seed: seed + 3, lw: 4.5 });
    ctx.restore();
  }
  function hammer(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    G.rrect(ctx, -8, 0, 16, 200, 8, { fill: '#C9D6E0', seed: 2510, lw: 3 }); G.rrect(ctx, -60, 190, 120, 50, 22, { fill: SB.red, seed: 2511, lw: 3.5 });
    ctx.restore();
  }
  const zig = (ctx, pts, u, col = NERVE, lw = 6) => { if (u <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const n = (pts.length - 1) * clamp(u); for (let i = 0; i <= Math.floor(n); i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } const j = Math.floor(n), f = n - j; if (j < pts.length - 1) ctx.lineTo(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)); ctx.stroke(); ctx.restore(); };
  const along = (pts, u) => { const n = (pts.length - 1) * clamp(u), j = Math.min(pts.length - 2, Math.floor(n)), f = n - j; return [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; };

  // ======================= 1: faster than thinking (tech) =======================
  function scenePan(ctx, t) {
    const P = S.pan;
    blueprint(ctx);
    // pan with heat waves (visible from frame 0)
    box(ctx, 120, 820, 360, 60, 20, { lw: 4, stroke: BP.line, fill: 'rgba(224,100,90,0.35)' });
    crisp(ctx, (c) => { c.moveTo(480, 850); c.lineTo(640, 850); }, { lw: 14, stroke: BP.line });
    for (let i = 0; i < 4; i++) crisp(ctx, (c) => { for (let y = 0; y <= 120; y += 6) c.lineTo(170 + i * 80 + 10 * Math.sin(y * 0.08 + t * 6 + i), 790 - y); }, { lw: 3, stroke: BP.acc, alpha: 0.7 });
    // hand outline: palm + fingers, jerks up/back
    const j = tw(t, P.jerk, 0.25, ease.outCubic);
    ctx.save(); ctx.translate(lerp(300, 420, j), lerp(760, 560, j)); ctx.rotate(-0.5 * j);
    box(ctx, -70, -50, 140, 100, 40, { lw: 4, fill: 'rgba(242,184,160,0.25)' });
    for (let f = 0; f < 4; f++) box(ctx, -66 + f * 36, 30, 28, 70, 14, { lw: 3, fill: 'rgba(242,184,160,0.25)' });
    ctx.restore();
    if (j > 0.3) bpLabel(ctx, 'jerk!', 560, 520, { col: BP.acc, size: 34, alpha: j });
    // race bars
    const y0 = 1060;
    const r = tw(t, P.reflex, 0.6), b = tw(t, P.brain, 1.6);
    mono(ctx, 'reflex', 120, y0, { size: 28, color: BP.line });
    box(ctx, 300, y0 - 30, 560, 40, 20, { lw: 3 }); ctx.fillStyle = BP.acc; ctx.fillRect(304, y0 - 26, 552 * r, 32);
    mono(ctx, 'pain felt', 120, y0 + 90, { size: 28, color: BP.line });
    box(ctx, 300, y0 + 60, 560, 40, 20, { lw: 3 }); ctx.fillStyle = 'rgba(232,236,255,0.6)'; ctx.fillRect(304, y0 + 64, 552 * b, 32);
    if (t > P.win) bpLabel(ctx, 'the hand moves first', 500, 1300, { col: BP.acc, size: 30, alpha: tw(t, P.win, 0.4) });
  }

  // ======================= 2: your wiring (story) =======================
  const WIRE_PATHS = (() => {
    const cx = 500, top = 700, hip = 1080;
    const P = [];
    for (const sg of [-1, 1]) {
      P.push([[cx, 760], [cx + sg * 100, 770], [cx + sg * 165, 820], [cx + sg * 175, 960], [cx + sg * 175, 1110]]); // arms
      P.push([[cx, hip], [cx + sg * 60, 1150], [cx + sg * 80, 1260], [cx + sg * 90, 1360]]); // legs
      P.push([[cx, 900], [cx + sg * 80, 930], [cx + sg * 130, 960]]); // trunk
    }
    return P;
  })();
  function sceneWires(ctx, t) {
    const P = S.wires;
    storybook(ctx);
    const k = tw(t, P.body, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.globalAlpha = k;
      G.ellipse(ctx, 500, 620, 80, 92, { fill: SKIN, seed: 2601, lw: 4 });
      G.rrect(ctx, 370, 710, 260, 390, 90, { fill: SKIN, seed: 2602, lw: 4 });
      for (const sg of [-1, 1]) { G.rrect(ctx, 500 + sg * 175 - 35, 740, 70, 400, 35, { fill: SKIN, seed: 2603 + sg, lw: 4 }); G.rrect(ctx, 500 + sg * 75 - 40, 1060, 80, 330, 40, { fill: SKIN, seed: 2606 + sg, lw: 4 }); }
      ctx.restore();
    }
    const c = tw(t, P.cord, 0.6);
    if (c > 0) { G.ellipse(ctx, 500, 610, 52, 44, { fill: '#F4C6D0', seed: 2610, lw: 3 }); zig(ctx, [[500, 650], [500, 1080]], c, NERVE, 9); }
    const g = tw(t, P.grow, 3);
    WIRE_PATHS.forEach((p) => zig(ctx, p, g, NERVE, 5));
    if (c > 0) label(ctx, 'brain + spinal cord', 500, 520, { size: 26, alpha: c });
    if (t > P.done) label(ctx, 'nerves = living cables', 500, 1450, { size: 28, col: SB.red, alpha: tw(t, P.done, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: the neuron (tech, real anatomy) =======================
  function sceneNeuron(ctx, t) {
    const P = S.neuron;
    blueprint(ctx);
    const k = P.parts.map((p) => tw(t, p, 0.6));
    const cx = 240, cy = 800;
    // dendrites
    if (k[0] > 0) { for (let i = 0; i < 7; i++) { const a = 1.6 + i * 0.5; const x1 = cx + Math.cos(a) * 140 * k[0], y1 = cy + Math.sin(a) * 140 * k[0]; crisp(ctx, (c) => { c.moveTo(cx, cy); c.lineTo(x1, y1); c.moveTo(x1, y1); c.lineTo(x1 + Math.cos(a - 0.5) * 40 * k[0], y1 + Math.sin(a - 0.5) * 40 * k[0]); c.moveTo(x1, y1); c.lineTo(x1 + Math.cos(a + 0.5) * 40 * k[0], y1 + Math.sin(a + 0.5) * 40 * k[0]); }, { lw: 3 }); } bpLabel(ctx, 'dendrites = receivers', 260, 600, { alpha: k[0], size: 24 }); }
    // cell body
    if (k[1] > 0) { crisp(ctx, (c) => c.arc(cx, cy, 60 * k[1], 0, Math.PI * 2), { lw: 4, fill: 'rgba(224,100,90,0.3)', stroke: BP.acc }); crisp(ctx, (c) => c.arc(cx, cy, 20 * k[1], 0, Math.PI * 2), { lw: 3, fill: 'rgba(232,236,255,0.3)' }); bpLabel(ctx, 'cell body', 240, 920, { alpha: k[1], size: 24, col: BP.acc }); }
    // axon: from cell body diagonally down-right
    const ax = [[cx + 60, cy + 20], [520, 980], [760, 1160]];
    if (k[2] > 0) { zig(ctx, ax, k[2], BP.line, 6); bpLabel(ctx, 'axon = the long cable', 640, 1290, { alpha: k[2], size: 24 }); }
    // myelin segments
    if (k[3] > 0) { for (let i = 0; i < 5; i++) { const u = 0.12 + i * 0.18; if (u > k[3] * 1.0) continue; const [x, y] = along(ax, u); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(180, 240)); box(ctx, -34, -14, 68, 28, 14, { lw: 3, fill: 'rgba(242,211,107,0.45)', stroke: UREA }); ctx.restore(); } bpLabel(ctx, 'myelin = insulation', 700, 900, { alpha: k[3], size: 24, col: UREA }); }
    // terminals
    if (k[4] > 0) { for (let i = 0; i < 4; i++) { const a = -0.2 + i * 0.35; const x1 = 760 + Math.cos(a) * 70 * k[4], y1 = 1160 + Math.sin(a) * 70 * k[4]; crisp(ctx, (c) => { c.moveTo(760, 1160); c.lineTo(x1, y1); }, { lw: 3 }); dot(ctx, x1, y1, 9 * k[4], BP.acc); } bpLabel(ctx, 'terminals', 840, 1080, { alpha: k[4], size: 24 }); }
  }

  // ======================= 4: the spark (story) =======================
  function sceneSpark(ctx, t) {
    const P = S.spark;
    storybook(ctx);
    const k = tw(t, P.axon, 0.5);
    const y = 880, x0 = 90, x1 = 910;
    if (k > 0) {
      G.rrect(ctx, x0, y - 16, (x1 - x0) * k, 32, 16, { fill: '#F6E7D6', seed: 2701, lw: 3 });
      for (let i = 0; i < 6; i++) { const x = x0 + 30 + i * 140; if (x + 110 > x0 + (x1 - x0) * k) continue; G.rrect(ctx, x, y - 38, 110, 76, 36, { fill: '#F2E08E', seed: 2710 + i, lw: 3.5 }); }
    }
    P.pulses.forEach((p) => {
      const u = clamp((t - p) / 1.2); if (u <= 0 || u >= 1) return;
      // jumps node to node
      const step = Math.floor(u * 7), x = x0 + 20 + step * 140;
      ctx.save(); const g = ctx.createRadialGradient(x, y, 4, x, y, 60); g.addColorStop(0, 'rgba(232,149,74,0.95)'); g.addColorStop(1, 'rgba(232,149,74,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); ctx.restore();
      zig(ctx, [[x - 30, y - 70], [x - 10, y - 100], [x + 10, y - 70], [x + 30, y - 100]], 1, NERVE, 4);
    });
    if (k > 0.5) label(ctx, 'the signal jumps from gap to gap', 500, 1030, { size: 26, alpha: tw(t, P.pulses[0], 0.4) });
    if (t > P.speed) { const s = tw(t, P.speed, 0.5, ease.outBack); ctx.save(); ctx.translate(500, 1220); ctx.scale(s, s); mono(ctx, '120 m/s', 0, 0, { size: 96, color: SB.red, align: 'center' }); ctx.restore(); label(ctx, '≈ 430 km/h', 500, 1300, { size: 28, alpha: s }); }
    label(ctx, 'tiny electric wave', 500, 640, { size: 30, alpha: k });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: the gap (tech) =======================
  function sceneSynapse(ctx, t) {
    const P = S.synapse;
    blueprint(ctx);
    // sender terminal (top) and receiver (bottom)
    crisp(ctx, (c) => { c.moveTo(380, 520); c.lineTo(380, 700); c.arc(500, 700, 120, Math.PI, 0, true); c.lineTo(620, 520); }, { lw: 4, fill: 'rgba(232,236,255,0.08)' });
    crisp(ctx, (c) => { c.moveTo(340, 1200); c.lineTo(340, 940); c.quadraticCurveTo(500, 880, 660, 940); c.lineTo(660, 1200); }, { lw: 4, fill: 'rgba(224,100,90,0.12)', stroke: BP.acc });
    bpLabel(ctx, 'sender', 740, 620, { size: 24 }); bpLabel(ctx, 'receiver', 760, 1060, { size: 24, col: BP.acc });
    const ar = tw(t, P.arrive, 0.6);
    if (ar > 0 && ar < 1) zig(ctx, [[500, 520], [520, 580], [480, 640], [500, 700]], ar, NERVE, 5);
    // vesicles
    const rel = tw(t, P.release, 0.6);
    for (let i = 0; i < 5; i++) { const x = 430 + i * 35, y = lerp(730, 800, rel) + (i % 2) * 12; crisp(ctx, (c) => c.arc(x, y, 16 * (1 - 0.5 * rel), 0, Math.PI * 2), { lw: 2.5, stroke: UREA }); }
    // crossing dots
    const cr = clamp((t - P.cross) / 2);
    if (cr > 0) for (let i = 0; i < 10; i++) { const x = 420 + i * 18, u = clamp(cr * 1.4 - i * 0.04); dot(ctx, x, lerp(830, 905, u), 6, UREA); }
    if (t > P.release) bpLabel(ctx, 'neurotransmitters', 500, 860, { size: 22, col: UREA, alpha: rel });
    const fi = tw(t, P.fire, 0.4);
    if (fi > 0) { ctx.save(); const g = ctx.createRadialGradient(500, 1050, 10, 500, 1050, 160); g.addColorStop(0, `rgba(224,100,90,${0.6 * fi})`); g.addColorStop(1, 'rgba(224,100,90,0)'); ctx.fillStyle = g; ctx.fillRect(340, 890, 320, 310); ctx.restore(); zig(ctx, [[500, 1000], [520, 1060], [480, 1120], [500, 1200]], fi, NERVE, 5); }
    bpLabel(ctx, 'the gap (synapse): ~20 nm', 500, 1330, { size: 26, alpha: tw(t, S.SCENES[4].t0 + 0.2, 0.4) });
  }

  // ======================= 6: the knee tap (story) =======================
  function sceneTap(ctx, t) {
    const P = S.tap;
    storybook(ctx);
    const k = tw(t, P.leg, 0.5, ease.outBack);
    if (k > 0.01) {
      leg(ctx, 470, 820, k, 0, 2801);
      const sw = t < P.hit ? tw(t, P.leg + 0.3, P.hit - P.leg - 0.3) : 1 - tw(t, P.hit, 0.5);
      hammer(ctx, 610, 640, lerp(-0.25, 0.42, sw));
    }
    // stretched thigh muscle highlight + sensor spark
    const st = tw(t, P.stretch, 0.3) * (1 - tw(t, P.stretch + 1.5, 0.6));
    if (st > 0) { ctx.save(); ctx.globalAlpha = st; G.rrect(ctx, 210, 790, 240, 60, 30, { fill: '#E58A7E', seed: 2810, lw: 3 }); ctx.restore(); label(ctx, 'thigh muscle stretched', 330, 720, { size: 24, alpha: st }); }
    const se = tw(t, P.sensor, 0.4);
    if (se > 0) { zig(ctx, [[300, 820], [280, 780], [320, 760], [300, 720], [330, 690]], se, NERVE, 5); label(ctx, 'a sensor in it fires', 470, 1300, { size: 28, col: SB.red, alpha: se }); }
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: the shortcut (tech) =======================
  function sceneLoop(ctx, t) {
    const P = S.loop;
    blueprint(ctx);
    // spinal cord cross-section (butterfly) at top right, brain greyed above
    const sx = 700, sy = 720;
    crisp(ctx, (c) => c.ellipse(sx, sy, 110, 80, 0, 0, Math.PI * 2), { lw: 4 });
    crisp(ctx, (c) => { c.moveTo(sx, sy - 50); c.bezierCurveTo(sx - 80, sy - 70, sx - 60, sy + 70, sx, sy + 40); c.bezierCurveTo(sx + 60, sy + 70, sx + 80, sy - 70, sx, sy - 50); }, { lw: 3, fill: 'rgba(232,236,255,0.12)' });
    bpLabel(ctx, 'spinal cord', sx, sy + 130, { size: 24 });
    crisp(ctx, (c) => c.ellipse(sx, 540, 70, 40, 0, 0, Math.PI * 2), { lw: 2, stroke: BP.dim, dash: [6, 6] });
    mono(ctx, 'brain: not needed', sx, 470, { size: 22, color: BP.dim, align: 'center', weight: 400 });
    // knee/leg schematic bottom left
    const kick = t > P.kick ? Math.sin(clamp((t - P.kick) / 0.7) * Math.PI) * 0.6 : 0;
    crisp(ctx, (c) => { c.moveTo(120, 1120); c.lineTo(340, 1120); }, { lw: 30, stroke: 'rgba(232,236,255,0.25)' });
    ctx.save(); ctx.translate(340, 1120); ctx.rotate(-kick); crisp(ctx, (c) => { c.moveTo(0, 0); c.lineTo(0, 230); }, { lw: 30, stroke: 'rgba(232,236,255,0.25)' }); ctx.restore();
    crisp(ctx, (c) => c.arc(340, 1120, 22, 0, Math.PI * 2), { lw: 3, fill: BP.bg });
    // sensory path (up) and motor path (down)
    const up = [[230, 1110], [260, 960], [420, 820], [sx - 60, sy]];
    const dn = [[sx + 10, sy + 20], [560, 900], [330, 1030], [240, 1100]];
    zig(ctx, up, tw(t, P.up, 2), NERVE, 6);
    if (t > P.up) bpLabel(ctx, 'sensory nerve: in', 300, 900, { size: 24, col: NERVE, alpha: tw(t, P.up, 0.4) });
    const sw = tw(t, P.sw, 0.3);
    if (sw > 0) { dot(ctx, sx, sy, 16 * (1 + 0.3 * wobble(t, P.sw)), BP.acc); bpLabel(ctx, 'switch', sx + 150, sy - 40, { size: 24, col: BP.acc, alpha: sw }); }
    zig(ctx, dn, tw(t, P.down, 1.8), BP.acc, 6);
    if (t > P.down) bpLabel(ctx, 'motor nerve: out', 640, 1000, { size: 24, col: BP.acc, alpha: tw(t, P.down, 0.4) });
    if (t > P.kick) bpLabel(ctx, 'kick!', 500, 1330, { size: 34, col: BP.acc, alpha: tw(t, P.kick, 0.3) });
  }

  // ======================= 8: feel it yourself (story) =======================
  function sceneFeel(ctx, t) {
    const P = S.feel;
    storybook(ctx);
    const k = tw(t, P.legs, 0.5, ease.outBack);
    // chair, lower leg crossed over: just show one leg hanging with small kicks
    if (k > 0.01) {
      G.rrect(ctx, 160, 880, 360, 40, 12, { fill: '#C99A6A', seed: 2901, lw: 4 });
      G.rrect(ctx, 180, 920, 30, 360, 10, { fill: '#C99A6A', seed: 2902, lw: 3 });
      const last = P.taps.filter((p) => t > p).pop();
      const kick = last ? Math.sin(clamp((t - last) / 0.5) * Math.PI) * 0.3 : 0;
      leg(ctx, 560, 820, 0.95 * k, kick, 2910);
    }
    // finger tapping below the kneecap
    P.taps.forEach((p) => { const u = clamp((t - p + 0.3) / 0.6); if (u <= 0 || u >= 1) return; const dy = Math.sin(u * Math.PI) * 50; G.rrect(ctx, 650, 780 + dy - 50, 36, 90, 18, { fill: SKIN, seed: 2920, lw: 3.5 }); });
    if (t > P.taps[0]) label(ctx, 'tap just below the kneecap', 500, 600, { size: 28, alpha: tw(t, P.taps[0], 0.4) });
    label(ctx, 'doctors use it to test the loop', 500, 1300, { size: 26, alpha: tw(t, P.legs, 0.4) });
    if (t > P.note) label(ctx, 'you feel the kick yourself', 500, 1370, { size: 28, col: SB.red, alpha: tw(t, P.note, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: t > P.taps[0] ? 'happy' : 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 9: pain comes later (tech) =======================
  function scenePain(ctx, t) {
    const P = S.pain;
    blueprint(ctx);
    // timeline
    const x0 = 120, x1 = 880, y = 1100;
    crisp(ctx, (c) => { c.moveTo(x0, y); c.lineTo(x1, y); }, { lw: 4 });
    arrowHead(ctx, x1 + 10, y, 0, 18, BP.line);
    mono(ctx, 'time →', x1 - 40, y + 50, { size: 22, color: BP.dim, align: 'right', weight: 400 });
    const hk = tw(t, P.hand, 0.4);
    // event 1: touch
    if (hk > 0) { crisp(ctx, (c) => c.arc(x0 + 40, y, 14, 0, Math.PI * 2), { fill: BP.line, stroke: null }); bpLabel(ctx, 'touch', x0 + 40, y - 40, { size: 24, alpha: hk }); }
    const pk = tw(t, P.pull, 0.4);
    if (pk > 0) { crisp(ctx, (c) => c.arc(x0 + 260, y, 14, 0, Math.PI * 2), { fill: BP.acc, stroke: null }); bpLabel(ctx, 'hand pulls away', x0 + 260, y + 70, { size: 24, col: BP.acc, alpha: pk }); }
    const ak = tw(t, P.pain, 0.4);
    if (ak > 0) { crisp(ctx, (c) => c.arc(x0 + 600, y, 14, 0, Math.PI * 2), { fill: UREA, stroke: null }); bpLabel(ctx, '"ouch!" in the brain', x0 + 560, y - 40, { size: 24, col: UREA, alpha: ak }); }
    // big picture: hand moving up, brain glowing later
    const lift = tw(t, P.pull, 0.3, ease.outCubic);
    ctx.save(); ctx.translate(300, lerp(820, 640, lift)); box(ctx, -70, -45, 140, 90, 40, { lw: 4, fill: 'rgba(242,184,160,0.25)' }); ctx.restore();
    box(ctx, 160, 860, 300, 50, 18, { lw: 3, fill: 'rgba(224,100,90,0.35)' });
    const bk = ak;
    crisp(ctx, (c) => c.ellipse(720, 700, 120, 90, 0, 0, Math.PI * 2), { lw: 4, stroke: bk > 0 ? UREA : BP.dim, fill: `rgba(242,211,107,${0.35 * bk})` });
    mono(ctx, 'brain', 720, 712, { size: 26, color: BP.line, align: 'center' });
    if (t > P.note) bpLabel(ctx, 'reflex first, pain a moment later', 500, 1330, { size: 26, col: BP.acc, alpha: tw(t, P.note, 0.4) });
  }

  // ======================= 10: next: how you taste (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const s = tw(t, X.pop, 0.5, ease.outBack);
    if (s > 0.01) {
      ctx.save(); ctx.translate(500, 860); ctx.scale(s, s);
      G.shape(ctx, Array.from({ length: 48 }, (_, j) => { const a = (j / 48) * Math.PI * 2; return [Math.cos(a) * 170, Math.sin(a) * 230 * (Math.sin(a) > 0 ? 1 : 0.7)]; }), { fill: '#E58A9A', seed: 3001, lw: 5 });
      G.line(ctx, [[0, -150], [0, 150]], { lw: 3, seed: 3002 });
      face(ctx, 0, -60, 1.3);
      ctx.restore();
    }
    const cols = ['#F2D36B', '#9DBF94', '#E5523F', '#9FC3E6', '#C99A6A'];
    X.dots.forEach((d, i) => { const k = tw(t, d, 0.4, ease.outBack); if (k <= 0.01) return; const a = -2.4 + i * 0.95; G.ellipse(ctx, 500 + Math.cos(a) * 120, 900 + Math.sin(a) * 140, 22 * k, 22 * k, { fill: cols[i], seed: 3010 + i, lw: 3 }); });
    label(ctx, 'thousands of taste buds', 500, 560, { size: 28, col: SB.red, alpha: tw(t, X.dots[0], 0.4) });
    if (s > 0.5) label(ctx, 'your tongue', 500, 1160, { size: 30 });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1300); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 16', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { pan: scenePan, wires: sceneWires, neuron: sceneNeuron, spark: sceneSpark, synapse: sceneSynapse, tap: sceneTap, loop: sceneLoop, feel: sceneFeel, pain: scenePain, next: sceneNext };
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
