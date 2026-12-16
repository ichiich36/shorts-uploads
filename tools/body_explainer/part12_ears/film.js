// THE FILM: How Your Body Works, part 12 (ears: how you hear, channel-status test 15.12.), in the fixed explainer look. Pure function of t.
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

  // ---------- part 13 actors (ears) ----------
  const BLUE = '#9FC3E6', SKIN = '#F2B8A0';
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
  // ear anatomy in blueprint (scene 3): outer ear, canal, eardrum, middle ear, cochlea
  const EA = { canalY: 900, drumX: 560 };
  function earSection(ctx, t, { drumOff = 0, lab = [1, 1, 1] } = {}) {
    const y = EA.canalY, dx = EA.drumX;
    // pinna: a big C-curve on the left
    crisp(ctx, (c) => { c.moveTo(200, y - 60); c.bezierCurveTo(60, y - 380, 360, y - 470, 330, y - 170); c.moveTo(200, y + 60); c.bezierCurveTo(70, y + 300, 300, y + 360, 300, y + 160); }, { lw: 4 });
    // canal
    crisp(ctx, (c) => { c.moveTo(200, y - 60); c.bezierCurveTo(330, y - 70, 450, y - 50, dx, y - 70); c.moveTo(200, y + 60); c.bezierCurveTo(330, y + 70, 450, y + 55, dx, y + 70); }, { lw: 3.5 });
    // eardrum: a slightly cone-shaped membrane
    crisp(ctx, (c) => { c.moveTo(dx, y - 90); c.quadraticCurveTo(dx + 26 + drumOff, y, dx, y + 90); }, { lw: 5, stroke: BP.acc });
    // middle ear box + oval window + cochlea spiral
    box(ctx, dx + 10, y - 150, 200, 300, 30, { lw: 2.5, stroke: BP.dim });
    crisp(ctx, (c) => { for (let a = 0; a < 6 * Math.PI; a += 0.15) { const r = 80 - a * 3.6; const px = 830 + Math.cos(a) * r, py = y + Math.sin(a) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } }, { lw: 3.5 });
    // nerve
    crisp(ctx, (c) => { c.moveTo(860, y - 70); c.bezierCurveTo(890, y - 200, 900, y - 300, 940, y - 380); }, { lw: 3, stroke: BP.dim, dash: [8, 8] });
    if (lab[0] > 0) bpLabel(ctx, 'pinna = outer ear', 260, y - 400, { alpha: lab[0] });
    if (lab[1] > 0) bpLabel(ctx, 'ear canal', 360, y + 150, { alpha: lab[1] });
    if (lab[2] > 0) { bpLabel(ctx, 'tympanic membrane', dx, y + 290, { alpha: lab[2], col: BP.acc }); mono(ctx, '= eardrum', dx, y + 330, { size: 24, color: BP.line, align: 'center', weight: 400, alpha: lab[2] }); }
    mono(ctx, 'middle ear', dx + 110, y - 170, { size: 22, color: BP.dim, align: 'center', weight: 400 });
    mono(ctx, 'cochlea', 830, y + 130, { size: 22, color: BP.dim, align: 'center', weight: 400 });
  }
  // a hair cell (story): soft column with a face and a bundle of hairs on top; bend -1..1
  function hairCell(ctx, x, y, s, seed, { bend = 0, fire = 0, tired = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (fire > 0.02) { const g = ctx.createRadialGradient(0, 40, 10, 0, 40, 120); g.addColorStop(0, `rgba(229,82,63,${0.5 * fire})`); g.addColorStop(1, 'rgba(229,82,63,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -80, 240, 240); }
    G.rrect(ctx, -34, 0, 68, 140, 30, { fill: tired > 0.5 ? '#E5D3C6' : SKIN, seed: 1200 + seed, lw: 3.5 });
    for (let k = 0; k < 5; k++) {
      const hx = -16 + k * 8, h = 34 + k * 9;
      ctx.strokeStyle = SB.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, 0); ctx.quadraticCurveTo(hx + bend * 10, -h / 2, hx + bend * h * 0.6, -h); ctx.stroke();
    }
    ctx.fillStyle = SB.ink;
    if (tired > 0.5) { ctx.lineWidth = 3; ctx.strokeStyle = SB.ink; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 12 - 6, 44); ctx.lineTo(k * 12 + 6, 44); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.arc(-12, 44, 4, 0, Math.PI * 2); ctx.arc(12, 44, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  // ======================= 1: a sound (tech) =======================
  function sceneClap(ctx, t) {
    const P = S.clap;
    blueprint(ctx);
    const cx = 500, cy = 760;
    // two hands (outlined palms) clap together on every clap beat
    const last = P.claps.filter((c) => t >= c - 0.25).pop();
    const k = last !== undefined ? clamp((t - (last - 0.25)) / 0.25) : 0;
    const closed = k < 1 ? k : Math.max(0, 1 - (t - last) / 0.5);
    const gap = 150 * (1 - closed) + 8;
    for (const sgn of [-1, 1]) {
      ctx.save(); ctx.translate(cx + sgn * (gap / 2 + 60), cy); ctx.rotate(sgn * 0.12);
      box(ctx, -60, -110, 120, 200, 50, { lw: 3.5, fill: 'rgba(232,236,255,0.08)' });
      for (let f = 0; f < 4; f++) box(ctx, -52 + f * 28, -190, 22, 90, 11, { lw: 2.5 });
      box(ctx, sgn > 0 ? 50 : -96, -40, 46, 24, 12, { lw: 2.5 });
      ctx.restore();
    }
    // sound rings from each clap
    P.claps.forEach((c) => {
      const age = t - c; if (age < 0 || age > 1.6) return;
      for (let r = 0; r < 3; r++) { const rr = 60 + (age - r * 0.12) * 420; if (rr < 60) continue; crisp(ctx, (cc) => cc.arc(cx, cy, rr, 0, Math.PI * 2), { lw: 3, stroke: BP.acc, alpha: Math.max(0, 1 - age / 1.6) }); }
    });
    // hook number: what you can hear, 20 -> 20,000 vibrations per second (log sweep)
    const u = tw(t, P.count0, P.count1 - P.count0, ease.inOutQuad);
    const hz = 20 * Math.pow(1000, u);
    const pop = t > P.count1 ? Math.exp(-(t - P.count1) * 6) : 0;
    ctx.save(); ctx.translate(500, 1130); ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    mono(ctx, `${num(hz)} Hz`, 0, 0, { size: 118, color: u >= 1 ? BP.acc : BP.line, align: 'center' });
    ctx.restore();
    mono(ctx, 'vibrations per second you can hear', 500, 1190, { size: 28, color: BP.line, align: 'center' });
    const a = tw(t, P.atom, 0.4);
    if (a > 0) bpLabel(ctx, 'quietest sound: eardrum moves < 1 atom', 500, 1340, { alpha: a, col: BP.acc, size: 26 });
  }

  // ======================= 2: the wave (story) =======================
  function sceneWave(ctx, t) {
    const P = S.wave;
    storybook(ctx);
    const y = 920;
    // the ear on the right: a soft pinna with the canal opening
    const ear = []; for (let j = 0; j <= 40; j++) { const a = -Math.PI / 2 + (j / 40) * Math.PI * 1.6; ear.push([820 + Math.cos(a) * 120, y + Math.sin(a) * 230]); }
    G.shape(ctx, ear.concat([[790, y + 40], [790, y - 40]]), { fill: SKIN, seed: 1101, lw: 4.5, hatch: { color: 'rgba(122,90,58,0.12)', gap: 10 } });
    G.ellipse(ctx, 800, y, 26, 40, { fill: '#7A3A2E', seed: 1102, lw: 3 });
    // molecules: a grid of dots; a compression band travels right, each bump nudges the column
    const bandX = lerp(120, 800, tw(t, P.bumps[0] - 0.4, P.enter - P.bumps[0] + 0.4, ease.linear || ((x) => x)));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
      const x0 = 110 + i * 72, y0 = y - 230 + j * 76;
      const d = x0 - bandX, push = 26 * Math.exp(-(d * d) / 3000) * (t > P.bumps[0] - 0.4 ? 1 : 0);
      G.ellipse(ctx, x0 + push, y0, 14, 14, { fill: BLUE, seed: 1110 + i * 7 + j, lw: 2.5 });
    }
    label(ctx, 'air molecules', 330, y + 330, { size: 28 });
    if (t > P.enter) label(ctx, 'into the ear canal', 700, y - 300, { size: 28, col: SB.red, alpha: tw(t, P.enter, 0.4) });
    if (t > P.canal) label(ctx, 'sound: 343 m per second', 500, 1330, { size: 28, alpha: tw(t, P.canal, 0.4) });
    Ch.claude(ctx, { x: 150, y: 1450, s: 0.42, eyes: 'happy', look: 0.6, lookY: -0.4, armL: 1.2, armR: 1.2 + 0.2 * Math.sin(t * 10), blush: 0.5, mouth: 'smile' });
  }

  // ======================= 3: the eardrum (tech) =======================
  function sceneDrum(ctx, t) {
    const P = S.drum;
    blueprint(ctx);
    const off = P.wobble.reduce((acc, w) => acc + 18 * wobble(t, w), 0);
    earSection(ctx, t, { drumOff: off, lab: P.labels.map((l) => tw(t, l, 0.35)) });
    // incoming wave arrows in the canal
    const k = tw(t, P.hit - 1.2, 1.2);
    if (k > 0 && k < 1) for (let i = 0; i < 3; i++) crisp(ctx, (c) => { const x = lerp(240, 520, k) - i * 40; c.arc(x, EA.canalY, 40, -0.6, 0.6); }, { lw: 3, stroke: BP.acc, alpha: 1 - i * 0.3 });
    if (t > P.hit) bpLabel(ctx, 'it vibrates', EA.drumX, 560, { col: BP.acc, alpha: tw(t, P.hit, 0.3), size: 30 });
  }

  // ======================= 4: three tiny bones (story) =======================
  function sceneBones(ctx, t) {
    const P = S.bones;
    storybook(ctx);
    const y = 930;
    // eardrum on the left, oval window on the right
    G.line(ctx, [[150, y - 200], [175, y], [150, y + 200]], { lw: 6, seed: 1201 });
    G.rrect(ctx, 830, y - 90, 40, 180, 16, { fill: BLUE, seed: 1202, lw: 4 });
    label(ctx, 'eardrum', 160, y + 270, { size: 26 });
    label(ctx, 'oval window', 850, y + 150, { size: 24 });
    const names = [['malleus', 'hammer'], ['incus', 'anvil'], ['stapes', 'stirrup']];
    const xs = [300, 500, 700];
    names.forEach(([lat, en], i) => {
      const s = tw(t, P.pop[i], 0.4, ease.outBack); if (s <= 0.01) return;
      const sh = P.shake.reduce((acc, w, j) => acc + (j === i ? wobble(t, w, 30, 4) * 14 : 0), 0);
      ctx.save(); ctx.translate(xs[i] + sh, y); ctx.scale(s * (i === 2 ? 0.75 : 1), s * (i === 2 ? 0.75 : 1));
      if (i === 0) { G.rrect(ctx, -30, -120, 60, 170, 28, { fill: '#F3E2C0', seed: 1210, lw: 4 }); G.ellipse(ctx, 0, -130, 58, 44, { fill: '#F3E2C0', seed: 1211, lw: 4 }); }
      if (i === 1) { G.ellipse(ctx, 0, -40, 70, 60, { fill: '#F3E2C0', seed: 1212, lw: 4 }); G.rrect(ctx, -18, 0, 36, 120, 18, { fill: '#F3E2C0', seed: 1213, lw: 4 }); }
      if (i === 2) { const pts = []; for (let j = 0; j <= 24; j++) { const a = Math.PI + (j / 24) * Math.PI; pts.push([Math.cos(a) * 80, Math.sin(a) * 110]); } G.shape(ctx, pts.concat([[80, 0], [80, 30], [-80, 30], [-80, 0]]), { fill: '#F3E2C0', seed: 1214, lw: 4 }); }
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(-12, -60, 4.5, 0, Math.PI * 2); ctx.arc(12, -60, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      label(ctx, `${lat} = ${en}`, xs[i], y + (i % 2 ? 230 : 330), { size: 26, alpha: s > 0.9 ? 1 : s });
    });
    if (t > P.small) label(ctx, 'stirrup: ~3 mm, smallest bone', 500, 620, { size: 30, col: SB.red, alpha: tw(t, P.small, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1450, s: 0.42, eyes: 'wide', look: -0.6, lookY: -0.5, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 5: the booster (tech) =======================
  function sceneBoost(ctx, t) {
    const P = S.boost;
    blueprint(ctx);
    const y = 800;
    const a1 = tw(t, P.big, 0.4, ease.outBack), a2 = tw(t, P.small, 0.4, ease.outBack);
    if (a1 > 0) { crisp(ctx, (c) => c.arc(280, y, 170 * a1, 0, Math.PI * 2), { lw: 4, fill: 'rgba(232,236,255,0.08)' }); bpLabel(ctx, 'eardrum ~55 mm²', 280, y + 230, { alpha: clamp(a1) }); }
    if (a2 > 0) { crisp(ctx, (c) => c.arc(760, y, 42 * a2, 0, Math.PI * 2), { lw: 4, stroke: BP.acc, fill: 'rgba(224,100,90,0.25)' }); bpLabel(ctx, 'oval window ~3 mm²', 760, y + 230, { alpha: clamp(a2), col: BP.acc }); }
    // the same force squeezed onto a small spot: arrow from big to small
    const pk = tw(t, P.push, 0.5);
    if (pk > 0) { crisp(ctx, (c) => { c.moveTo(470, y); c.lineTo(lerp(470, 690, pk), y); }, { lw: 6, stroke: BP.acc }); arrowHead(ctx, lerp(470, 690, pk) + 10, y, 0, 22, BP.acc); mono(ctx, 'same force', 580, y - 30, { size: 24, color: BP.line, align: 'center', weight: 400, alpha: pk }); }
    // pressure gauge bar x1 -> x20
    const g = tw(t, P.gauge0, P.gauge1 - P.gauge0, ease.inOutQuad);
    if (t > P.gauge0 - 0.3) {
      box(ctx, 120, 1180, 760, 60, 30, { lw: 3 });
      ctx.fillStyle = BP.acc; ctx.fillRect(126, 1186, Math.max(0, 748 * (0.05 + 0.95 * g)), 48);
      mono(ctx, `pressure ×${Math.round(lerp(1, 20, g))}`, 500, 1150, { size: 44, color: g >= 1 ? BP.acc : BP.line, align: 'center' });
      mono(ctx, 'area ×17 · bone lever ×1.3', 500, 1300, { size: 24, color: BP.dim, align: 'center', weight: 400 });
    }
  }

  // ======================= 6: the snail (story) =======================
  function sceneSnail(ctx, t) {
    const P = S.snail;
    storybook(ctx);
    const cx = 560, cy = 930, s = tw(t, P.show, 0.6, ease.outBack);
    if (s > 0.01) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
      const pts = [];
      for (let a = 0; a <= 5.2 * Math.PI; a += 0.08) { const r = 250 - a * 14; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      for (let a = 5.2 * Math.PI; a >= 0; a -= 0.08) { const r = 190 - a * 10; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      G.shape(ctx, pts, { fill: BLUE, seed: 1301, lw: 4.5, hatch: { color: 'rgba(59,42,30,0.12)', gap: 10 } });
      // little waves inside the fluid after each pump
      P.pumps.forEach((p, i) => { const age = t - p; if (age < 0 || age > 1.4) return; const a = age * 5; const r = 220 - a * 12; ctx.fillStyle = `rgba(229,82,63,${0.8 * (1 - age / 1.4)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 14, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(-30, -20, 6, 0, Math.PI * 2); ctx.arc(10, -20, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // the stirrup piston on the left, pumping
    const pump = P.pumps.reduce((acc, p) => acc + Math.max(0, Math.sin(Math.PI * clamp((t - p) / 0.4))), 0);
    G.rrect(ctx, 150 + 30 * pump, cy + 140, 110, 70, 18, { fill: '#F3E2C0', seed: 1302, lw: 4 });
    label(ctx, 'stirrup = piston', 210, cy + 290, { size: 26 });
    if (t > P.label) { label(ctx, 'cochlea = snail', 560, 600, { size: 32, col: SB.red, alpha: tw(t, P.label, 0.4) }); }
    label(ctx, 'filled with fluid', 700, 1300, { size: 26, alpha: tw(t, P.pumps[0], 0.4) });
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 7: the piano inside (tech) =======================
  function scenePiano(ctx, t) {
    const P = S.piano;
    blueprint(ctx);
    const x0 = 110, x1 = 900, y = 880;
    // uncoiled basilar membrane: narrow + stiff at the base (left), wide + floppy at the apex (right)
    const wAt = (x) => lerp(16, 70, (x - x0) / (x1 - x0));
    const tones = [[0.12, '8,000 Hz'], [0.5, '1,000 Hz'], [0.88, '200 Hz']];
    const bump = (x) => tones.reduce((acc, [p, _], i) => { const age = t - P.tones[i]; if (age < 0 || age > 1.8) return acc; const px = lerp(x0, x1, p); return acc + 60 * Math.exp(-((x - px) ** 2) / 2500) * Math.sin(age * 22) * Math.exp(-age * 1.6); }, 0);
    crisp(ctx, (c) => { for (let x = x0; x <= x1; x += 6) { const yy = y - wAt(x) + bump(x); x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } for (let x = x1; x >= x0; x -= 6) c.lineTo(x, y + wAt(x) + bump(x)); c.closePath(); }, { lw: 3.5, fill: 'rgba(232,236,255,0.1)' });
    bpLabel(ctx, 'basilar membrane (uncoiled)', 500, 640);
    mono(ctx, 'base', x0, y + 130, { size: 26, color: BP.line, weight: 700 });
    mono(ctx, 'apex', x1, y + 130, { size: 26, color: BP.line, align: 'right', weight: 700 });
    tones.forEach(([p, lab], i) => { const a = tw(t, P.tones[i], 0.3); if (a > 0) bpLabel(ctx, lab, lerp(x0, x1, p), y - 140, { alpha: a, col: BP.acc }); });
    mono(ctx, 'high', x0, y + 170, { size: 24, color: BP.acc, weight: 400 });
    mono(ctx, 'low', x1, y + 170, { size: 24, color: BP.acc, align: 'right', weight: 400 });
    // piano keys underneath (high on the left, like the cochlea)
    const kk = tw(t, P.keys, 0.4);
    if (kk > 0) for (let i = 0; i < 14; i++) { const x = x0 + i * 56; box(ctx, x, 1180, 50, 200, 6, { lw: 2.5, alpha: kk }); if (i % 7 !== 2 && i % 7 !== 6) ctx.save(), ctx.globalAlpha = kk, ctx.fillStyle = BP.line, ctx.fillRect(x + 36, 1180, 28, 120), ctx.restore(); }
  }

  // ======================= 8: hair cells (story) =======================
  function sceneHairs(ctx, t) {
    const P = S.hairs;
    storybook(ctx);
    const y = 900;
    G.rrect(ctx, 60, y + 130, 880, 80, 20, { fill: BLUE, seed: 1401, lw: 4 });
    const conc = tw(t, P.concert, 0.4);
    for (let i = 0; i < 6; i++) {
      const x = 130 + i * 148;
      const hit = P.bends.map((b) => Math.max(0, Math.sin(Math.PI * clamp((t - b - i * 0.05) / 0.5)))).reduce((a, b) => a + b, 0);
      const shake = conc > 0 ? Math.sin(t * 30 + i) * 0.8 * conc : 0;
      hairCell(ctx, x, y - 20, 1, i, { bend: hit + shake, fire: Math.min(1, hit) , tired: t > P.ring ? 1 : 0 });
    }
    label(ctx, 'hair cells', 500, y + 290, { size: 30 });
    label(ctx, '~15,000 per ear', 500, y + 340, { size: 24, col: SB.wood });
    if (conc > 0) {
      // a loudspeaker blasting on the upper left
      G.rrect(ctx, 90, 560, 130, 170, 18, { fill: '#5B6070', seed: 1410, lw: 4 });
      G.ellipse(ctx, 155, 645, 40, 40, { fill: '#2E3240', seed: 1411, lw: 3 });
      for (let r = 0; r < 3; r++) { ctx.strokeStyle = SB.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(230, 645, 40 + r * 34 + ((t * 120) % 34), -0.6, 0.6); ctx.stroke(); }
      label(ctx, 'loud concert', 520, 600, { size: 28, alpha: conc });
    }
    if (t > P.ring) { const r = tw(t, P.ring, 0.4); label(ctx, 'overworked = ears ring', 560, 690, { size: 30, col: SB.red, alpha: r }); for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(229,82,63,${0.6 * r})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(860, 1450, 50 + k * 26 + 8 * Math.sin(t * 12), -2.4, -0.8); ctx.stroke(); } }
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: t > P.ring ? 'focus' : 'happy', look: -0.5, lookY: -0.4, armL: t > P.concert ? 1.5 : 0.3, armR: t > P.concert ? 1.5 : 0.3, blush: 0.5 });
  }

  // ======================= 9: to the brain (tech) =======================
  function sceneBrain(ctx, t) {
    const P = S.brain;
    blueprint(ctx);
    // cochlea bottom left, brain outline top right, nerve between
    crisp(ctx, (c) => { for (let a = 0; a < 5 * Math.PI; a += 0.15) { const r = 90 - a * 5; const px = 230 + Math.cos(a) * r, py = 1180 + Math.sin(a) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } }, { lw: 3.5 });
    mono(ctx, 'cochlea', 230, 1320, { size: 24, color: BP.line, align: 'center', weight: 400 });
    const lit = tw(t, P.lit, 0.5);
    const bpts = []; for (let j = 0; j <= 60; j++) { const a = (j / 60) * Math.PI * 2; const r = 1 + 0.06 * Math.sin(a * 9); bpts.push([620 + Math.cos(a) * 260 * r, 700 + Math.sin(a) * 180 * r]); }
    crisp(ctx, (c) => { bpts.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, { lw: 3.5, fill: 'rgba(232,236,255,0.06)' });
    crisp(ctx, (c) => { c.moveTo(380, 700); c.bezierCurveTo(500, 640, 700, 760, 860, 690); c.moveTo(450, 600); c.bezierCurveTo(560, 560, 700, 640, 820, 590); }, { lw: 2, stroke: BP.dim });
    crisp(ctx, (c) => c.ellipse(640, 760, 90, 50, -0.2, 0, Math.PI * 2), { lw: 3, stroke: BP.acc, fill: `rgba(224,100,90,${0.15 + 0.5 * lit})` });
    const path = (u) => [lerp(300, 600, u) + Math.sin(u * 3) * 30, lerp(1130, 800, u)];
    crisp(ctx, (c) => { for (let u = 0; u <= 1.001; u += 0.05) { const [x, y] = path(u); u ? c.lineTo(x, y) : c.moveTo(x, y); } }, { lw: 4 });
    P.pulses.forEach((p) => { const u = clamp((t - p) / 0.8); if (u <= 0 || u >= 1) return; const [x, y] = path(u); crisp(ctx, (c) => c.arc(x, y, 12, 0, Math.PI * 2), { stroke: BP.acc, fill: BP.acc }); });
    bpLabel(ctx, 'auditory nerve', 260, 960, { alpha: tw(t, P.pulses[0], 0.4) });
    if (lit > 0) { bpLabel(ctx, 'auditory cortex', 640, 470, { alpha: lit, col: BP.acc, size: 30 }); mono(ctx, '"a clap!"', 640, 1000, { size: 40, color: BP.acc, align: 'center', alpha: lit }); }
  }

  // ======================= 10: next: your liver (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next;
    storybook(ctx);
    const s = tw(t, X.pop[0], 0.5, ease.outBack);
    if (s > 0.01) {
      ctx.save(); ctx.translate(500, 800); ctx.scale(s, s);
      const pts = []; for (let j = 0; j < 60; j++) { const a = (j / 60) * Math.PI * 2; const r = 1 + 0.25 * Math.cos(a) - 0.12 * Math.sin(2 * a); pts.push([Math.cos(a) * 280 * r, Math.sin(a) * 150 * (1 - 0.35 * Math.max(0, Math.cos(a)))]); }
      G.shape(ctx, pts, { fill: '#B5524A', seed: 1501, lw: 4.5, hatch: { color: 'rgba(59,42,30,0.18)', gap: 9 } });
      ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(-60, -20, 7, 0, Math.PI * 2); ctx.arc(-10, -20, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    X.drops.forEach((d, i) => { const k = clamp((t - d) / 0.9); if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - k; G.ellipse(ctx, 330 + i * 70, lerp(960, 1140, k), 12, 16, { fill: '#C9D6E0', seed: 1510 + i, lw: 3 }); ctx.restore(); });
    if (s > 0.9) label(ctx, 'your liver', 500, 1040, { size: 32 });
    label(ctx, 'biggest inner organ · ~1.5 kg', 500, 560, { size: 28, col: SB.red, alpha: tw(t, X.drops[0], 0.4) });
    const f = t < X.follow ? 0 : tw(t, X.follow, 0.4, ease.outBack);
    if (f > 0.001) {
      ctx.save(); ctx.translate(500, 1270); ctx.scale(f, f);
      G.rrect(ctx, -300, -55, 600, 110, 55, { fill: SB.red, seed: 950, lw: 4 });
      mono(ctx, 'follow for part 13', 0, 12, { size: 36, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    const wave = t > X.follow;
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { clap: sceneClap, wave: sceneWave, drum: sceneDrum, bones: sceneBones, boost: sceneBoost, snail: sceneSnail, piano: scenePiano, hairs: sceneHairs, brain: sceneBrain, next: sceneNext };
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
