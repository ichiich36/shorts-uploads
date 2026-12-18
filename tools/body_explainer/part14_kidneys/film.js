// THE FILM: How Your Body Works, part 14 (the kidneys), in the fixed explainer look. Pure function of t.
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

  // ======================= 1: 180 litres a day (tech) =======================
  function sceneFilter(ctx, t) {
    const P = S.filter;
    blueprint(ctx);
    const f = tw(t, P.fill0, P.fill1 - P.fill0, ease.inOutQuad);
    // big tank (filtered)
    const tx = 150, ty = 560, tw0 = 380, th = 620;
    box(ctx, tx, ty, tw0, th, 24, { lw: 4 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(tx + 6, ty + 6, tw0 - 12, th - 12, 20); ctx.clip();
    ctx.fillStyle = 'rgba(159,195,230,0.45)'; const lvl = (th - 12) * f; ctx.fillRect(tx + 6, ty + th - 6 - lvl, tw0 - 12, lvl);
    crisp(ctx, (c) => { for (let x = tx; x <= tx + tw0; x += 8) c.lineTo(x, ty + th - 6 - lvl + 6 * Math.sin(x * 0.04 + t * 4)); }, { lw: 3, stroke: WATER });
    ctx.restore();
    mono(ctx, `${Math.round(180 * f)} L`, tx + tw0 / 2, ty + th / 2 + 30, { size: 92, color: BP.line, align: 'center' });
    bpLabel(ctx, 'filtered per day', tx + tw0 / 2, ty + th + 60, { alpha: tw(t, P.fill0, 0.4) });
    // small jar (urine)
    const u = tw(t, P.urine, 0.6, ease.outBack);
    if (u > 0.01) {
      const jx = 690, jy = ty + th - 150;
      ctx.save(); ctx.translate(jx, jy + 75); ctx.scale(u, u); ctx.translate(-jx, -(jy + 75));
      box(ctx, jx - 70, jy, 140, 150, 18, { lw: 4 });
      ctx.fillStyle = 'rgba(242,211,107,0.6)'; ctx.fillRect(jx - 64, jy + 110, 128, 34);
      mono(ctx, '1.5 L', jx, jy - 30, { size: 56, color: BP.acc, align: 'center' });
      ctx.restore();
      bpLabel(ctx, 'urine per day', jx, ty + th + 60, { alpha: u > 0.5 ? 1 : 0, col: BP.acc });
    }
    if (t > P.back) bpLabel(ctx, '~99 % goes back into your blood', 500, 1360, { alpha: tw(t, P.back, 0.4), col: BP.acc, size: 28 });
  }

  // ======================= 2: in your lower back (story) =======================
  function sceneWhere(ctx, t) {
    const P = S.where;
    storybook(ctx);
    const k = tw(t, P.torso, 0.5, ease.outBack);
    if (k > 0.01) {
      ctx.save(); ctx.translate(500, 930); ctx.scale(k, k);
      G.ellipse(ctx, 0, -470, 95, 110, { fill: SKIN, seed: 2101, lw: 4 });
      G.rrect(ctx, -250, -350, 500, 640, 160, { fill: SKIN, seed: 2102, lw: 4.5 });
      // spine
      for (let i = 0; i < 11; i++) G.rrect(ctx, -18, -330 + i * 56, 36, 40, 10, { fill: '#FFF6E8', seed: 2110 + i, lw: 2.5 });
      ctx.restore();
    }
    const rk = tw(t, P.ribs, 0.5);
    if (rk > 0) for (let i = 0; i < 3; i++) for (const sg of [-1, 1]) { ctx.save(); ctx.globalAlpha = rk; G.line(ctx, [[500 + sg * 30, 700 + i * 50], [500 + sg * 150, 690 + i * 50 + 20], [500 + sg * 230, 730 + i * 50 + 40]], { lw: 5, seed: 2130 + i * 2 + (sg > 0) }); ctx.restore(); }
    P.kid.forEach((p, i) => {
      const s = tw(t, p, 0.5, ease.outBack); if (s <= 0.01) return;
      const x = i ? 640 : 360;
      ctx.save(); ctx.translate(x, 880); ctx.scale(s * 0.85, s * 0.85); kidney(ctx, 0, 0, 1, 2120 + i, i ? -1 : 1); face(ctx, i ? -6 : 6, -10, 0.8); ctx.restore();
    });
    if (rk > 0) label(ctx, 'lower ribs', 500, 640, { size: 26, alpha: rk });
    label(ctx, 'seen from behind', 500, 1330, { size: 26, alpha: tw(t, P.torso, 0.4) });
    if (t > P.fist) {
      const fk = tw(t, P.fist, 0.5, ease.outBack);
      label(ctx, 'each about the size of a fist', 500, 1200, { size: 28, col: SB.red, alpha: fk });
    }
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: the nephron (tech, real anatomy) =======================
  function sceneNephron(ctx, t) {
    const P = S.nephron;
    blueprint(ctx);
    const kk = tw(t, P.kidney, 0.5);
    // kidney cross-section on the left: cortex (outer) and medulla pyramids
    const kp = kidneyPts(260, 900, 0.95, 1);
    crisp(ctx, (c) => polyPath(c, kp), { lw: 4, alpha: kk, fill: 'rgba(224,100,90,0.15)' });
    crisp(ctx, (c) => polyPath(c, kidneyPts(260, 900, 0.72, 1)), { lw: 2, stroke: BP.dim, dash: [8, 8], alpha: kk });
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6, cx = 290, cy = 900; crisp(ctx, (c) => { c.moveTo(cx + 15, cy + a * 30); c.lineTo(cx - 95 + Math.abs(a) * 45, cy + a * 140 - 28); c.lineTo(cx - 95 + Math.abs(a) * 45, cy + a * 140 + 28); c.closePath(); }, { lw: 2.5, alpha: kk, fill: 'rgba(232,236,255,0.08)' }); }
    if (kk > 0) { bpLabel(ctx, 'cortex', 150, 640, { alpha: kk, size: 24 }); bpLabel(ctx, 'medulla', 300, 1200, { alpha: kk, size: 24 }); }
    // zoom box on the right with one nephron
    const z = tw(t, P.zoom, 0.5);
    if (z <= 0) return;
    crisp(ctx, (c) => { c.moveTo(200, 760); c.lineTo(520, 560); c.moveTo(200, 800); c.lineTo(520, 1360); }, { lw: 2, stroke: BP.dim, dash: [6, 8], alpha: z });
    box(ctx, 520, 560, 420, 800, 24, { lw: 3, alpha: z, fill: 'rgba(15,22,64,0.92)' });
    const pk = P.parts.map((p) => tw(t, p, 0.5));
    // glomerulus + capsule
    if (pk[0] > 0) {
      for (let q = 0; q < 7; q++) { const a = q * 0.9; crisp(ctx, (c) => c.arc(620 + Math.cos(a) * 18, 680 + Math.sin(a) * 18, 18, 0, Math.PI * 2), { lw: 2.5, stroke: BP.acc, alpha: pk[0] }); }
      crisp(ctx, (c) => c.arc(620, 680, 60, -1.1, 4.0), { lw: 3, alpha: pk[0] });
      bpLabel(ctx, 'glomerulus', 640, 780, { alpha: pk[0], size: 24, col: BP.acc });
    }
    // tubule: wiggly out of capsule, loop down, back up
    const tub = [[680, 650], [740, 640], [780, 680], [760, 720], [800, 760], [820, 800], [820, 1180], [860, 1230], [880, 1180], [880, 820], [900, 760]];
    if (pk[1] > 0) { crisp(ctx, (c) => { const n = Math.max(2, Math.ceil(tub.length * pk[1])); tub.slice(0, n).forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); }, { lw: 10, stroke: 'rgba(159,195,230,0.6)' }); bpLabel(ctx, 'tubule', 700, 880, { alpha: pk[1], size: 24 }); }
    if (pk[2] > 0) bpLabel(ctx, 'loop of Henle', 760, 1290, { alpha: pk[2], size: 24 });
    if (pk[3] > 0) { crisp(ctx, (c) => { c.moveTo(915, 740); c.lineTo(915, 1320); }, { lw: 12, stroke: 'rgba(242,211,107,0.7)', alpha: pk[3] }); bpLabel(ctx, 'to the bladder', 760, 1340, { alpha: pk[3], size: 22, col: UREA }); }
    if (t > P.flow) for (let i = 0; i < 5; i++) { const u = ((t - P.flow) * 0.35 + i / 5) % 1; const idx = u * (tub.length - 1), j = Math.floor(idx), fr = idx - j; const [x0, y0] = tub[j], [x1, y1] = tub[Math.min(tub.length - 1, j + 1)]; dot(ctx, lerp(x0, x1, fr), lerp(y0, y1, fr), 7, WATER); }
    bpLabel(ctx, 'nephron = tiny filter', 730, 610, { alpha: z, size: 24 });
  }

  // ======================= 4: the sieve (story) =======================
  function sceneSieve(ctx, t) {
    const P = S.sieve;
    storybook(ctx);
    const k = tw(t, P.knot, 0.5, ease.outBack);
    const cx = 500, cy = 860;
    if (k > 0.01) {
      // capsule (cup) around the knot
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
      G.ellipse(ctx, 0, 0, 260, 240, { fill: '#F6E7D6', seed: 2201, lw: 5 });
      // capillary knot: loops of red tube
      for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2; G.ellipse(ctx, Math.cos(a) * 60, Math.sin(a) * 55, 62, 50, { fill: '#E58A7E', seed: 2210 + q, lw: 3.5 }); }
      G.ellipse(ctx, 0, 0, 55, 50, { fill: '#E58A7E', seed: 2220, lw: 3.5 });
      ctx.restore();
      // blood cells inside the knot (they stay)
      for (let q = 0; q < 5; q++) { const a = q * 1.3 + t * 0.6; redCell(ctx, cx + Math.cos(a) * 70, cy + Math.sin(a) * 60, 0.75 * k, 2230 + q); }
    }
    // small things squeeze out to the cup and flow down the exit
    const kinds = [WATER, WATER, SALT, SUGAR, WATER, SALT, WATER, SUGAR];
    P.out.forEach((p, i) => {
      const u = clamp((t - p) / 1.4); if (u <= 0) return;
      const a = -0.6 + i * 0.45, r0 = 110, r1 = 210;
      let x = cx + Math.cos(a) * lerp(r0, r1, Math.min(1, u * 2)), y = cy + Math.sin(a) * lerp(r0, r1, Math.min(1, u * 2));
      if (u > 0.5) { const v = (u - 0.5) * 2; x = lerp(x, cx + 200, v); y = lerp(y, cy + 330, v); }
      if (u >= 1) return;
      G.ellipse(ctx, x, y, 12, 12, { fill: kinds[i], seed: 2240 + i, lw: 2.5 });
    });
    crisp(ctx, (c) => { c.moveTo(cx + 180, cy + 170); c.lineTo(cx + 230, cy + 360); }, { lw: 26, stroke: 'rgba(159,195,230,0.5)' });
    label(ctx, 'glomerulus = capillary knot', 500, 560, { size: 28, alpha: k });
    if (t > P.out[0]) label(ctx, 'water, salt, sugar squeeze out', 430, 1210, { size: 26, alpha: tw(t, P.out[0], 0.4) });
    if (t > P.stay) label(ctx, 'blood cells stay in', 430, 1270, { size: 26, col: SB.red, alpha: tw(t, P.stay, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: taking it back (tech) =======================
  function sceneReabsorb(ctx, t) {
    const P = S.reabsorb;
    blueprint(ctx);
    const k = tw(t, P.tube, 0.5);
    const ty = 1000, vy = 700;
    // tubule (bottom) and blood vessel (top)
    box(ctx, 90, ty - 50, 820 * k, 100, 50, { lw: 4, fill: 'rgba(159,195,230,0.12)' });
    box(ctx, 90, vy - 45, 820 * k, 90, 45, { lw: 4, stroke: BP.acc, fill: 'rgba(224,100,90,0.15)' });
    if (k > 0.5) { bpLabel(ctx, 'tubule', 170, ty + 100, { size: 24 }); bpLabel(ctx, 'blood vessel', 220, vy + 90, { size: 24, col: BP.acc }); }
    const cols = [WATER, SUGAR, SALT, WATER, WATER, SALT, SUGAR, WATER, WATER, SALT];
    for (let i = 0; i < 10; i++) {
      const x = 140 + ((i * 87 + (t - P.tube) * 70) % 760);
      const pull = P.pull[i % 5];
      const u = tw(t, pull + (i > 4 ? 0.3 : 0), 0.6);
      const y = lerp(ty, vy, u);
      if (k > 0.5) dot(ctx, x, y, 11, cols[i]);
      if (u > 0 && u < 1) arrowHead(ctx, x, y - 22, -Math.PI / 2, 12, BP.line);
    }
    // the waste keeps going: yellow
    if (k > 0.5) for (let i = 0; i < 2; i++) dot(ctx, 140 + ((i * 380 + (t - P.tube) * 70) % 760), ty + 18, 11, UREA);
    const pc = tw(t, P.pull[0], P.pct - P.pull[0], ease.inOutQuad);
    mono(ctx, `${Math.round(99 * pc)} %`, 500, 1300, { size: 104, color: pc >= 0.999 ? BP.acc : BP.line, align: 'center' });
    mono(ctx, 'of the water goes back', 500, 1360, { size: 26, color: BP.line, align: 'center', alpha: tw(t, P.pull[0], 0.4) });
    // legend
    if (k > 0.5) { [[WATER, 'water'], [SUGAR, 'sugar'], [SALT, 'salt']].forEach(([c, s], j) => { dot(ctx, 140 + j * 230, 560, 11, c); mono(ctx, s, 162 + j * 230, 569, { size: 24, color: BP.line, weight: 400 }); }); }
  }

  // ======================= 6: what stays out (story) =======================
  function sceneWaste(ctx, t) {
    const P = S.waste;
    storybook(ctx);
    // tube from left to a drop on the right
    G.rrect(ctx, 80, 840, 620, 110, 55, { fill: '#DCEAF2', seed: 2301, lw: 4 });
    P.urea.forEach((p, i) => {
      const s = tw(t, p, 0.4, ease.outBack); if (s <= 0.01) return;
      const x = Math.min(640, 160 + i * 130 + (t - p) * 70), y = 895 + 6 * Math.sin(t * 5 + i);
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.ellipse(ctx, 0, 0, 34, 30, { fill: UREA, seed: 2310 + i, lw: 3 }); face(ctx, 0, -4, 0.6); ctx.restore();
    });
    const d = tw(t, P.drop, 0.6, ease.outBack);
    if (d > 0.01) {
      ctx.save(); ctx.translate(810, 900); ctx.scale(d, d);
      G.shape(ctx, Array.from({ length: 40 }, (_, j) => { const a = (j / 40) * Math.PI * 2; const r = 80 * (1 - 0.45 * Math.max(0, -Math.sin(a)) ** 3); return [Math.cos(a) * r * (1 - 0.6 * Math.max(0, -Math.sin(a))), Math.sin(a) * 100 + 10]; }), { fill: '#F2E08E', seed: 2320, lw: 4 });
      ctx.restore();
      label(ctx, 'urine', 810, 1060, { size: 28, alpha: d });
    }
    label(ctx, 'urea = waste from your liver', 500, 640, { size: 28, alpha: tw(t, P.urea[0], 0.4) });
    if (t > P.label) label(ctx, 'too big a load for the blood: it leaves', 480, 1200, { size: 24, col: SB.red, alpha: tw(t, P.label, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: drink more, pee more (tech) =======================
  function sceneWater(ctx, t) {
    const P = S.water;
    blueprint(ctx);
    // glass that empties
    const gk = tw(t, P.glass, 0.4), dr = tw(t, P.drink, 1.2);
    const gx = 230, gy = 620;
    crisp(ctx, (c) => { c.moveTo(gx - 80, gy); c.lineTo(gx - 60, gy + 260); c.lineTo(gx + 60, gy + 260); c.lineTo(gx + 80, gy); }, { lw: 4, alpha: gk });
    const lv = 220 * (1 - dr);
    if (lv > 2) { ctx.save(); ctx.globalAlpha = gk; ctx.fillStyle = 'rgba(159,195,230,0.55)'; ctx.beginPath(); ctx.moveTo(gx - 62 - (lv / 260) * 14, gy + 256 - lv); ctx.lineTo(gx - 62, gy + 256); ctx.lineTo(gx + 62, gy + 256); ctx.lineTo(gx + 62 + (lv / 260) * 14, gy + 256 - lv); ctx.closePath(); ctx.fill(); ctx.restore(); }
    bpLabel(ctx, 'you drink a lot', gx, gy + 320, { alpha: gk, size: 24 });
    // ADH gauge
    const ak = tw(t, P.adh, 0.4), drop = tw(t, P.adh + 0.3, 1.0);
    const ax = 700, ay = 620;
    box(ctx, ax - 50, ay, 100, 300, 30, { lw: 3, alpha: ak });
    const h = 280 * lerp(0.8, 0.2, drop);
    if (ak > 0) { ctx.save(); ctx.globalAlpha = ak; ctx.fillStyle = 'rgba(224,100,90,0.6)'; ctx.fillRect(ax - 44, ay + 290 - h, 88, h); ctx.restore(); }
    if (drop > 0.05) arrowHead(ctx, ax + 90, ay + 150 + 60 * drop, Math.PI / 2, 22, BP.acc);
    bpLabel(ctx, 'ADH = water-saving hormone', 560, ay + 360, { alpha: ak, size: 24, col: BP.acc });
    // more water lets go: drops falling
    const mk = tw(t, P.more, 0.4);
    if (mk > 0) { for (let i = 0; i < 8; i++) { const u = ((t - P.more) * 0.9 + i / 8) % 1; dot(ctx, 420 + (i % 4) * 60, lerp(1050, 1250, u), 10, WATER); } bpLabel(ctx, 'more water lets go', 510, 1300, { alpha: mk, size: 26 }); }
    if (t > P.feel) bpLabel(ctx, 'you feel it: more trips to the toilet', 500, 1370, { alpha: tw(t, P.feel, 0.4), size: 26, col: BP.acc });
  }

  // ======================= 8: down to the bladder (story) =======================
  function sceneBladder(ctx, t) {
    const P = S.bladder;
    storybook(ctx);
    const k = tw(t, P.kid, 0.5, ease.outBack);
    for (const i of [0, 1]) { if (k <= 0.01) break; ctx.save(); ctx.translate(i ? 700 : 300, 680); ctx.scale(k * 0.7, k * 0.7); kidney(ctx, 0, 0, 1, 2401 + i, i ? -1 : 1); ctx.restore(); }
    const tk = tw(t, P.tubes, 0.6);
    if (tk > 0) for (const i of [0, 1]) { const x0 = i ? 660 : 340, x1 = i ? 560 : 440; G.line(ctx, [[x0, 720], [lerp(x0, (x0 + x1) / 2, 1), lerp(720, 900, tk)], [lerp(x0, x1, tk), lerp(720, 1030, tk)]], { lw: 7, seed: 2410 + i, color: '#C99A6A' }); }
    const n = P.drops.filter((d) => t > d).length;
    const fill = n / P.drops.length;
    const r = 80 + 60 * fill + 4 * wobble(t, P.drops[Math.max(0, n - 1)]);
    if (tk > 0.5) { G.ellipse(ctx, 500, 1110, r * 1.1, r, { fill: '#F2E08E', seed: 2420, lw: 4.5 }); face(ctx, 500, 1100, 1); }
    P.drops.forEach((d, i) => { const u = clamp((t - d + 0.6) / 0.6); if (u <= 0 || u >= 1) return; const sg = i % 2 ? 1 : -1; G.ellipse(ctx, lerp(500 + sg * 160, 500 + sg * 60, u), lerp(760, 1030, u), 9, 12, { fill: '#F2E08E', seed: 2430 + i, lw: 2.5 }); });
    if (tk > 0.5) label(ctx, 'ureters = two thin tubes', 500, 880, { size: 26, alpha: tw(t, P.tubes + 0.4, 0.4) });
    if (t > P.full) label(ctx, 'the bladder stretches as it fills', 500, 1330, { size: 26, col: SB.red, alpha: tw(t, P.full, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 9: two more jobs (tech) =======================
  function sceneJobs(ctx, t) {
    const P = S.jobs;
    blueprint(ctx);
    // blood pressure gauge (top)
    const gk = tw(t, P.gauge, 0.4), cx = 500, cy = 820;
    crisp(ctx, (c) => c.arc(cx, cy, 170, Math.PI, 0), { lw: 5, alpha: gk });
    for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; crisp(ctx, (c) => { c.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); c.lineTo(cx + Math.cos(a) * 170, cy + Math.sin(a) * 170); }, { lw: 3, alpha: gk }); }
    crisp(ctx, (c) => c.arc(cx, cy, 170, Math.PI * 1.4, Math.PI * 1.6), { lw: 10, stroke: BP.acc, alpha: gk });
    const st = tw(t, P.settle, 1.2, ease.outBack);
    const ang = Math.PI + lerp(0.9, 0.5, st) * Math.PI + 0.06 * Math.sin(t * 5) * (1 - st);
    crisp(ctx, (c) => { c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * 140, cy + Math.sin(ang) * 140); }, { lw: 6, stroke: BP.acc, alpha: gk });
    dot(ctx, cx, cy, 12, BP.line);
    bpLabel(ctx, 'helps steer blood pressure', cx, cy + 60, { alpha: gk, size: 26 });
    // EPO: kidney -> bone marrow -> red cells
    const ek = tw(t, P.epo, 0.4);
    if (ek <= 0) return;
    crisp(ctx, (c) => polyPath(c, kidneyPts(220, 1110, 0.45, 1)), { lw: 3, alpha: ek, fill: 'rgba(224,100,90,0.15)' });
    // bone: two knobs and a shaft
    crisp(ctx, (c) => { c.roundRect(640, 1080, 220, 60, 30); c.moveTo(660, 1080); c.arc(640, 1080, 30, 0, Math.PI * 2); c.moveTo(670, 1140); c.arc(640, 1140, 30, 0, Math.PI * 2); c.moveTo(890, 1080); c.arc(860, 1080, 30, 0, Math.PI * 2); c.moveTo(890, 1140); c.arc(860, 1140, 30, 0, Math.PI * 2); }, { lw: 3, alpha: ek, fill: 'rgba(232,236,255,0.1)' });
    for (let i = 0; i < 4; i++) { const u = ((t - P.epo) * 0.8 + i / 4) % 1; dot(ctx, lerp(300, 620, u), 1110 - 50 * Math.sin(u * Math.PI), 8, BP.line); }
    bpLabel(ctx, 'EPO hormone', 450, 1010, { alpha: ek, size: 24 });
    bpLabel(ctx, 'bone marrow', 750, 1210, { alpha: ek, size: 24 });
    P.cells.forEach((c, i) => { const s = tw(t, c, 0.4, ease.outBack); if (s <= 0.01) return; const x = 680 + i * 55, y = 1290; crisp(ctx, (cc) => cc.ellipse(x, y, 22 * s, 16 * s, 0, 0, Math.PI * 2), { lw: 2.5, stroke: BP.acc, fill: 'rgba(224,100,90,0.5)' }); });
    if (t > P.cells[0]) bpLabel(ctx, 'new red blood cells', 760, 1360, { alpha: tw(t, P.cells[0], 0.4), size: 24, col: BP.acc });
  }

  // ======================= 10: next: nerves & reflexes (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const k = tw(t, X.knee, 0.5, ease.outBack);
    if (k > 0.01) {
      // thigh (horizontal) and lower leg that kicks
      const kick = t > X.kick ? Math.sin(clamp((t - X.kick) / 0.7) * Math.PI) * 0.6 : 0;
      ctx.save(); ctx.translate(380, 800); ctx.scale(k, k);
      G.rrect(ctx, -260, -45, 280, 90, 45, { fill: SKIN, seed: 2501, lw: 4.5 });
      ctx.save(); ctx.rotate(-kick); G.rrect(ctx, -40, 0, 90, 330, 45, { fill: SKIN, seed: 2502, lw: 4.5 }); G.rrect(ctx, -40, 290, 150, 60, 28, { fill: '#7A5A3A', seed: 2503, lw: 4 }); ctx.restore();
      G.ellipse(ctx, 5, 0, 52, 52, { fill: SKIN, seed: 2504, lw: 4.5 });
      ctx.restore();
      // reflex hammer
      const sw = t < X.tap ? tw(t, X.knee + 0.4, X.tap - X.knee - 0.4) : 1 - tw(t, X.tap, 0.4);
      ctx.save(); ctx.translate(520, 640); ctx.rotate(lerp(-0.25, 0.42, sw));
      G.rrect(ctx, -8, 0, 16, 200, 8, { fill: '#C9D6E0', seed: 2510, lw: 3 }); G.rrect(ctx, -60, 190, 120, 50, 22, { fill: SB.red, seed: 2511, lw: 3.5 });
      ctx.restore();
    }
    // nerve signal zig-zag from knee up to spinal cord and back
    if (t > X.signal) { const u = clamp((t - X.signal) / 0.8); ctx.save(); ctx.strokeStyle = '#E8954A'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 12 * u; i++) { const x = lerp(440, 130, i / 12), y = lerp(760, 560, i / 12) + (i % 2 ? 14 : -14); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
    if (t > X.kick) label(ctx, 'a reflex: faster than thinking', 500, 560, { size: 28, col: SB.red, alpha: tw(t, X.kick, 0.4) });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1300); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 15', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { filter: sceneFilter, where: sceneWhere, nephron: sceneNephron, sieve: sceneSieve, reabsorb: sceneReabsorb, waste: sceneWaste, water: sceneWater, bladder: sceneBladder, jobs: sceneJobs, next: sceneNext };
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
