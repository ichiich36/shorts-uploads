// THE FILM: How Your Body Works, part 17 (goosebumps), in the fixed explainer look. Pure function of t.
// Technical scenes: navy. Story scenes: cream storybook. Look 3: painted light, textures, real environments (look3.js). Events come from score.js.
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
  const L = globalThis.L, H2 = U.hash, TAU = Math.PI * 2;
  const back = ease.outBack, NAVY = '#0F1640', INK = SB.ink, RED = SB.red;
  const YEL = '#FFD166', ICE = '#A9D4F7', WARM = '#FFB35C';
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const dot = (ctx, x, y, r, fill, stroke = null, lw = 2) => crisp(ctx, (c) => c.arc(x, y, r, 0, TAU), { fill, stroke, lw });
  // a pull that overshoots a little and settles, like a real muscle twitch
  const twitch = (t, t0, d = 0.42) => (t <= t0 ? 0 : t < t0 + d ? back(clamp((t - t0) / d), 1.6) : 1 + 0.035 * Math.sin((t - t0 - d) * 11) * Math.exp(-(t - t0 - d) * 2.2));
  // fade a whole picture in as ONE image (no see-through layers): drawn on a scratch canvas first
  const fadeIn = (ctx, k, fn) => {
    if (k <= 0.005) return; if (k >= 0.995) { fn(ctx); return; }
    const c = G.scratch('fade', ctx.canvas.width, ctx.canvas.height), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); x.setTransform(ctx.getTransform()); fn(x);
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  };

  // ---------- shared environments ----------
  // navy with depth: a pool of light, the blueprint grid fading into it, paper fibre
  const navyBase = (cx) => {
    cx.fillStyle = L.rad(cx, W * 0.42, H * 0.36, 1500, [[0, '#24307A'], [0.4, '#151E57'], [1, '#090D2C']]); cx.fillRect(-200, -200, W + 400, H + 400);
    cx.strokeStyle = '#4A5CB8';
    for (let v = 0; v <= H; v += 40) { cx.lineWidth = v % 200 ? 1 : 2.5; cx.globalAlpha = v % 200 ? 0.16 : 0.26; if (v <= W) { cx.beginPath(); cx.moveTo(v, 0); cx.lineTo(v, H); cx.stroke(); } cx.beginPath(); cx.moveTo(0, v); cx.lineTo(W, v); cx.stroke(); }
    cx.globalAlpha = 1; L.tex(cx, 'cloud', 0.13, { s: 2 }); L.tex(cx, 'grain', 0.05);
  };
  // the storybook stripes as sunlit wallpaper
  const stripes = (cx, al = 0.55) => {
    cx.fillStyle = L.rad(cx, 160, 300, 2000, [[0, '#FFF8E6'], [0.45, SB.paper], [1, '#DCC7A2']]); cx.fillRect(-200, -200, W + 400, H + 400);
    const cols = [SB.s1, SB.s2, SB.s3]; cx.save(); cx.globalAlpha = al;
    for (let i = -20, k = 0; i < 40; i++, k++) { const x = i * 120; cx.fillStyle = cols[((k % 3) + 3) % 3]; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 60, 0); cx.lineTo(x + 60 - H * 0.6, H); cx.lineTo(x - H * 0.6, H); cx.closePath(); cx.fill(); }
    cx.restore(); L.tex(cx, 'cloud', 0.1, { s: 1.6 }); L.tex(cx, 'fiber', 0.07);
  };
  // a soft veil behind the header so title and clock stay readable on every background
  const veil = (ctx, tech) => { ctx.fillStyle = L.grad(ctx, 0, 0, 0, 560, tech ? [[0, 'rgba(8,12,42,0.92)'], [0.62, 'rgba(8,12,42,0.66)'], [1, 'rgba(8,12,42,0)']] : [[0, 'rgba(250,243,226,0.94)'], [0.62, 'rgba(250,243,226,0.74)'], [1, 'rgba(250,243,226,0)']]); ctx.fillRect(0, 0, W, 560); };
  // a sunny window with a frame; the light it throws is drawn by the scene
  function windowFrame(cx, x, y, w, h, view) {
    cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); view(cx); cx.restore();
    const bar = (bx, by, bw, bh) => L.solid(cx, L.rr(bx, by, bw, bh, 5), { fill: L.grad(cx, bx, by, bx + bw, by + bh, ['#FFFDF6', '#E6D5B6']), ink: 'rgba(59,42,30,0.5)', lw: 3, tex: 'wood', ta: 0.12 });
    bar(x - 24, y - 24, w + 48, 28); bar(x - 24, y, 26, h); bar(x + w - 2, y, 26, h); bar(x + w / 2 - 9, y, 18, h); bar(x, y + h * 0.45, w, 16);
    L.solid(cx, L.rr(x - 50, y + h, w + 100, 36, 8), { fill: L.grad(cx, 0, y + h, 0, y + h + 36, ['#FFFDF6', '#D6BF98']), ink: 'rgba(59,42,30,0.5)', lw: 3, drop: [6, 14, 24, 'rgba(70,40,10,0.35)'] });
  }

  // ---------- the person of the channel ----------
  const SK = ['#FBCBA6', '#E6A680', '#B06A54'], HAIRC = '#4B2C22', SHIRT = ['#FFD27A', '#E8AC45', '#A86E22'];
  function bust(ctx, { x, y, s = 1, t = 0, eyes = 'open', mouth = 'flat', arms = 'down', wind = 0, shirt = SHIRT, ink = null, brow = 0, tilt = 0, inside = null, blush = 0.25, lookX = 0, lift = 0 } = {}) {
    const o = ink ? { ink, lw: 5 } : {}, fl = (k) => Math.sin(t * 13 + k) * wind;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // torso
    const T = [[-60, -224], [-150, -196], [-226, -150], [-222, 0], [-204, 160], [-214, 420], [-220, 1000], [220, 1000], [214, 420], [204, 160], [222, 0], [226, -150], [150, -196], [60, -224], [0, -204]];
    if (arms === 'down') for (const k of [-1, 1]) { L.limb(ctx, k * 184, -96, 54, k * 234, 170, 44, SK, o); L.limb(ctx, k * 234, 170, 44, k * 238, 430, 34, SK, o); L.limb(ctx, k * 172, -112, 70, k * 218, 40, 60, shirt, o); }
    L.solid(ctx, T, { fill: L.grad(ctx, -220, -160, 220, 460, shirt), tex: 'grain', ta: 0.12, shade: [shirt[2], 90, 0.55], lit: ['#FFF3CF', 40, 0.35], ...o, inside });
    if (!inside) { ctx.strokeStyle = L.a(shirt[2], 0.55); ctx.lineCap = 'round'; for (const [a, b, c, d] of [[-150, 90, -90, 130], [140, 60, 86, 112], [-150, 290, -80, 320], [150, 260, 80, 300]]) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a + fl(a) * 14, b); ctx.quadraticCurveTo((a + c) / 2, b + 6, c, d); ctx.stroke(); } }
    // neck and collar
    L.solid(ctx, L.rr(-54, -282, 108, 116, 44), { fill: L.grad(ctx, -54, 0, 54, 0, SK), inside: (c) => { c.fillStyle = 'rgba(110,44,40,0.45)'; c.beginPath(); c.ellipse(8, -248, 74, 44, 0, 0, TAU); c.fill(); }, ...o });
    ctx.strokeStyle = shirt[2]; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -232, 74, 0.32, Math.PI - 0.32); ctx.stroke(); ctx.strokeStyle = shirt[0]; ctx.lineWidth = 6; ctx.stroke();
    if (arms === 'hug') { // both arms wrapped around the body, hands on the other upper arm
      for (const k of [1, -1]) {
        const by = k > 0 ? 40 : 96; L.limb(ctx, k * 190, -86, 56, k * 214, 128, 50, SK, o);
        L.limb(ctx, k * 214, 136, 50, -k * 118, by, 37, SK, { ...o, tex: 'grain', ta: 0.07 });
        for (let h = 0; h < 34; h++) { const u = 0.08 + H2(k + 5, h) * 0.8, v = H2(k + 6, h) - 0.5; L.hair(ctx, lerp(k * 214, -k * 118, u), lerp(136, by, u) + v * 62, 9, 1.2 + wind * 0.2 * Math.sin(t * 9 + h), 1.5); }
        L.solid(ctx, L.ell(-k * 150, by - 8, 44, 36, k * 0.4), { fill: L.rad(ctx, -k * 160, by - 26, 70, SK), ...o }); ctx.strokeStyle = 'rgba(140,72,56,0.7)'; ctx.lineWidth = 4; for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.moveTo(-k * (166 + f * 2), by - 28 + f * 17); ctx.lineTo(-k * 192, by - 24 + f * 16); ctx.stroke(); }
        L.limb(ctx, k * 168, -114, 74, k * 214, 26, 66, shirt, { ...o, tex: 'grain' });
      }
    }
    // head
    ctx.translate(0, -262); ctx.rotate(tilt); ctx.translate(0, 262 + 22 - lift);
    const hw = (i) => fl(i) * 16;
    L.solid(ctx, [[-122, -350], [-138, -452], [-92, -540], [0, -566], [96, -540], [140, -450], [124, -350], [110, -300], [-110, -300]], { fill: L.grad(ctx, -120, -560, 120, -300, ['#7A4B36', HAIRC, '#2A1612']), ...o });
    for (const k of [-1, 1]) L.solid(ctx, L.ell(k * 113, -370, 22, 31, k * 0.15), { fill: k < 0 ? SK[0] : SK[2], ...o });
    L.solid(ctx, [[-104, -470], [-114, -392], [-100, -312], [-52, -252], [0, -238], [52, -252], [100, -312], [114, -392], [104, -470], [0, -505]], { fill: L.rad(ctx, -40, -430, 230, [[0, '#FFD9B8'], [0.5, SK[1]], [1, SK[2]]]), tex: 'grain', ta: 0.05, shade: [SK[2], 60, 0.55], ...o });
    for (const k of [-1, 1]) L.glow(ctx, k * 62, -324, 46, '#E5523F', blush, 'source-over');
    // fringe with strands
    const fr = [[-118, -420], [-126, -500], [-60, -558], [30, -566], [116, -520], [122, -424], [104, -468 + hw(1)], [66, -486 + hw(2)], [20, -452 + hw(3)], [-24, -488 + hw(4)], [-66, -452 + hw(5)], [-100, -470 + hw(6)]];
    L.solid(ctx, fr, { fill: L.grad(ctx, -120, -560, 120, -420, ['#8A5640', HAIRC, '#301A14']), shade: ['#1E0E0A', 26, 0.5], ...o });
    ctx.strokeStyle = 'rgba(205,140,100,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-80 + i * 19, -548 + Math.abs(i - 4) * 5); ctx.quadraticCurveTo(-96 + i * 23, -510, -92 + i * 22 + hw(i), -474); ctx.stroke(); }
    if (wind) for (let i = 0; i < 6; i++) { ctx.strokeStyle = HAIRC; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(80 + i * 6, -540 + i * 18); ctx.quadraticCurveTo(150 + i * 5, -560 + i * 22 + hw(i), 186 + i * 4 + hw(i), -530 + i * 24 + hw(i + 2)); ctx.stroke(); }
    // face
    const ey = -386, blinkT = ((t + 1.4) % 2.9) < 0.11; ctx.lineCap = 'round';
    for (const k of [-1, 1]) {
      const ex = k * 44; ctx.strokeStyle = '#2A1612';
      if (eyes === 'shut' || eyes === 'happy' || (blinkT && eyes === 'open')) { ctx.lineWidth = 7; ctx.beginPath(); if (eyes === 'happy') ctx.arc(ex, ey + 10, 19, Math.PI * 1.12, Math.PI * 1.88); else ctx.arc(ex, ey - 8, 19, 0.35, Math.PI - 0.35); ctx.stroke(); }
      else { const r = eyes === 'wide' ? 1.22 : 1; L.solid(ctx, L.ell(ex, ey, 19 * r, 23 * r), { fill: '#FFFDF8', shade: ['#9A7A78', 10, 0.5] }); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(ex, ey, 19 * r, 23 * r, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = '#5B3520'; ctx.beginPath(); ctx.arc(ex + lookX * 8, ey + 2, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#1B0E0A'; ctx.beginPath(); ctx.arc(ex + lookX * 8, ey + 2, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(ex + lookX * 8 - 5, ey - 4, 4.5, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = HAIRC; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ex - 22, ey - 40 - k * brow * 11); ctx.quadraticCurveTo(ex, ey - 50, ex + 22, ey - 40 + k * brow * 11); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,80,62,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(4, -362); ctx.quadraticCurveTo(18, -338, 0, -334); ctx.stroke();
    if (mouth === 'chatter') { const q = Math.abs(Math.sin(t * 26)) * 7; L.solid(ctx, L.rr(-30, -306, 60, 20 + q, 9), { fill: '#6E2A28', ink: '#5A2420', lw: 3 }); ctx.fillStyle = '#FFFDF6'; ctx.fillRect(-23, -303, 46, 7); ctx.fillRect(-21, -294 + q, 42, 6); }
    else if (mouth === 'o') L.solid(ctx, L.ell(0, -293, 17, 21), { fill: '#6E2A28', ink: '#5A2420', lw: 4 });
    else { ctx.strokeStyle = '#7A3A30'; ctx.lineWidth = 7; ctx.beginPath(); if (mouth === 'smile') ctx.arc(0, -322, 34, 0.45, Math.PI - 0.45); else { ctx.moveTo(-22, -294); ctx.lineTo(22, -294); } ctx.stroke(); }
    ctx.restore();
  }

  // ======================= 1: goosebumps (tech) =======================
  // a snowy street at night, painted once
  const street = (cx) => {
    cx.fillStyle = L.grad(cx, 0, 0, 0, 1500, ['#0A1036', '#1B2768', '#4A5AA6']); cx.fillRect(-200, -200, W + 400, H + 400);
    for (let i = 0; i < 70; i++) { cx.fillStyle = `rgba(232,236,255,${0.2 + H2(1, i) * 0.6})`; cx.beginPath(); cx.arc(H2(2, i) * W, H2(3, i) * 900, 1 + H2(4, i) * 2.4, 0, TAU); cx.fill(); }
    const house = (x, w, top, col, sd) => {
      L.solid(cx, L.rr(x, top, w, 1500 - top, 0), { fill: L.grad(cx, x, 0, x + w, 0, [L.mix(col, '#5D6CC0', 0.25), col, L.mix(col, '#050820', 0.5)]), tex: 'cloud', ta: 0.2 });
      cx.strokeStyle = 'rgba(8,12,42,0.25)'; cx.lineWidth = 2; for (let y = top + 40, r = 0; y < 1500; y += 22, r++) for (let bx = x + (r % 2) * 24; bx < x + w; bx += 48) cx.strokeRect(bx, y, 48, 22);
      const roof = L.path([[x - 34, top + 14], [x + w / 2, top - w * 0.42], [x + w + 34, top + 14]], { smooth: false }); L.solid(cx, roof, { fill: '#2A2F63', tex: 'wood', ta: 0.3 });
      L.solid(cx, [[x - 46, top + 22], [x + w * 0.2, top - w * 0.24], [x + w / 2, top - w * 0.5], [x + w * 0.8, top - w * 0.24], [x + w + 46, top + 22], [x + w * 0.74, top - w * 0.1], [x + w / 2, top - w * 0.34], [x + w * 0.26, top - w * 0.1]], { fill: L.grad(cx, x, top - w * 0.5, x + w, top, ['#FFFFFF', '#C7D8F8', '#7D90D0']) });
      for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const wx = x + w * (0.17 + q * 0.42), wy = top + 70 + r * 160, on = H2(sd, r, q) > 0.35; L.solid(cx, L.rr(wx, wy, w * 0.25, 96, 5), { fill: on ? L.rad(cx, wx + w * 0.12, wy + 60, 100, ['#FFE9A8', '#FFB347', '#C96F2A']) : '#1A2358' }); cx.strokeStyle = '#121A4A'; cx.lineWidth = 6; cx.strokeRect(wx, wy, w * 0.25, 96); cx.beginPath(); cx.moveTo(wx + w * 0.125, wy); cx.lineTo(wx + w * 0.125, wy + 96); cx.moveTo(wx, wy + 44); cx.lineTo(wx + w * 0.25, wy + 44); cx.stroke(); if (on) L.glow(cx, wx + w * 0.12, wy + 48, 130, '#FFB347', 0.4); cx.fillStyle = '#EAF2FF'; cx.beginPath(); cx.ellipse(wx + w * 0.125, wy + 98, w * 0.16, 10, 0, 0, TAU); cx.fill(); }
    };
    house(-90, 330, 640, '#3A3F7C', 11); house(250, 260, 780, '#4A3A6E', 12); house(520, 270, 700, '#33457F', 13); house(800, 350, 590, '#4B3F70', 14);
    // lamp, pines, snow ground
    cx.fillStyle = '#0D1338'; cx.fillRect(905, 720, 16, 800); L.solid(cx, [[878, 722], [890, 660], [936, 660], [948, 722]], { fill: '#FFE6A0' }); cx.fillStyle = '#EAF2FF'; cx.beginPath(); cx.ellipse(913, 656, 44, 14, 0, 0, TAU); cx.fill(); L.glow(cx, 913, 700, 430, '#FFC766', 0.75);
    for (const [px, py, ps] of [[70, 1500, 1.5], [1010, 1520, 1.2], [330, 1470, 0.8]]) for (let r = 0; r < 5; r++) { const yy = py - r * 62 * ps, ww = (130 - r * 22) * ps; L.solid(cx, [[px - ww, yy], [px, yy - 120 * ps], [px + ww, yy], [px, yy - 14]], { fill: L.grad(cx, px - ww, 0, px + ww, 0, ['#2F5570', '#1C3654', '#0D1B38']) }); cx.fillStyle = 'rgba(234,242,255,0.85)'; cx.beginPath(); cx.ellipse(px - ww * 0.35, yy - 26 * ps, ww * 0.36, 10 * ps, -0.6, 0, TAU); cx.fill(); }
    L.solid(cx, [[-200, 1500], [200, 1452], [520, 1490], [860, 1450], [1280, 1500], [1280, 2300], [-200, 2300]], { fill: L.grad(cx, 0, 1440, 0, 1920, ['#DCE8FF', '#8FA4DE', '#2B3A86']), tex: 'cloud', ta: 0.2 });
    L.glow(cx, 860, 1560, 420, '#FFC766', 0.45); L.tex(cx, 'grain', 0.05);
  };
  function counter(ctx, val, k, sub, y = 560) {
    ctx.save(); ctx.globalAlpha *= k; ctx.shadowColor = 'rgba(4,6,24,0.9)'; ctx.shadowBlur = 26 * G.scale;
    mono(ctx, val, 540, y, { size: 118, color: '#FF7D6E', align: 'center' }); mono(ctx, sub, 540, y + 56, { size: 36, color: BP.line, align: 'center' }); ctx.restore();
  }
  function sceneCold(ctx, t) {
    const P = S.cold, zoomA = 1.05, zoomB = 1.75, z = clamp((t - zoomA) / (zoomB - zoomA)), Z = Math.exp(io(z) * Math.log(9));
    if (t < zoomB) { // outside: cold wind on bare arms
      L.cam(ctx, t, { fx: lerp(540, 650, io(z)), fy: lerp(960, 1352, io(z)), sx: 540, sy: 960, z: (1 + t * 0.05) * Z, drift: 6 }, (c) => {
        L.layer(c, 'street', street, { blur: 5, x: -90, y: -90, w: W + 180, h: H + 180 }); L.snow(c, t, { n: 70, seed: 4, al: 0.6 });
        const sh = Math.sin(t * 42) * 4; bust(c, { x: 540 + sh, y: 1262, s: 1.1, t, eyes: t < 0.6 ? 'wide' : 'shut', brow: 1, mouth: 'chatter', arms: 'hug', wind: 1, blush: 0.5, tilt: 0.03 });
        L.glow(c, 860, 1000, 420, '#FFC766', 0.28); // lamp light on the shoulder
        for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; L.glow(c, 575 + u * 330, 925 - u * 60, 40 + u * 110, '#DCE9FF', 0.5 * (1 - u) * Math.min(1, u * 6)); }
        L.snow(c, t, { n: 46, seed: 8, vx: 900 });
      });
    }
    const m = tw(t, zoomA + 0.42, 0.28);
    fadeIn(ctx, m, (ctx) => { // the same skin, up close
      const wv = (x, d = 1) => twitch(t, P.pull + (x / W) * 0.32 + (1 - d) * 0.1), mk = tw(t, P.muscles - 0.35, 0.7);
      L.cam(ctx, t, { z: lerp(0.8, 1, back(m)) * (1 + (t - zoomB) * 0.012), fy: 1100, sy: 1100, drift: 4 }, (c) => {
        L.layer(c, 'streetBokeh', (cx) => { street(cx); for (let i = 0; i < 26; i++) { const bx = H2(5, i) * W, by = 380 + H2(6, i) * 640; L.glow(cx, bx, by, 40 + H2(7, i) * 70, i % 3 ? '#FFB85C' : '#8FB6FF', 0.6); } }, { blur: 34, x: -90, y: -90, w: W + 180, h: H + 180 });
        L.snow(c, t, { n: 40, seed: 4, al: 0.4, y1: 1000 }); L.wind(c, t, { y0: 640, y1: 960, al: 0.55 });
        const xs = [-150, 250, 650, 1050], pull = twitch(t, P.pull);
        L.skin(c, t, { S: 1040, u: 0.92, back: 200, rows: 3, dep: 0.5, night: 1, wave: wv, wind: 0.16 * (1 - pull * 0.6), units: xs.map((x) => ({ x: x + 60, c: wv(x) })), unit: { mus: mk, glow: Math.max(0, mk - tw(t, P.muscles + 0.5, 0.6) * 0.7) * 0.8 + 0.9 * Math.exp(-Math.max(0, t - P.pull) * 1.6) * (t > P.pull ? 1 : 0), len: 230 } });
        L.glow(c, 1000, 900, 620, '#6F9BFF', 0.32); L.snow(c, t, { n: 22, seed: 14, vx: 1100 });
      });
    });
    veil(ctx, true);
    const v = lerp(1000000, 5000000, tw(t, 0.1, P.done - 0.1, ease.outCubic));
    counter(ctx, num(Math.round(v / 1000) * 1000), 1, 'tiny muscles, one per hair', 580);
    L.tag(ctx, 'they all pull at once', 540, 740, { tech: true, col: YEL, size: 42, k: tw(t, P.note, 0.35) });
  }

  // ======================= 2: one tiny pull (story) =======================
  const sunRoom = (cx) => { stripes(cx); windowFrame(cx, 640, 420, 380, 420, (c) => { c.fillStyle = L.grad(c, 0, 420, 0, 840, ['#BFE0F2', '#EAF4E8', '#CFE6B8']); c.fillRect(600, 400, 460, 460); for (const [x, y, r] of [[700, 790, 90], [850, 800, 120], [980, 770, 80]]) L.solid(c, L.ell(x, y, r), { fill: L.rad(c, x - 30, y - 40, r * 1.6, ['#CFE8A8', '#8FBF6E', '#5C8F4C']) }); }); };
  function sceneBump(ctx, t) {
    const P = S.bump, tight = twitch(t, P.tight, 0.5), st = twitch(t, P.stand, 0.5), bl = twitch(t, P.bulge, 0.45);
    // three steps: the muscle shortens first, then the hair swings up, then the skin rises
    const c = tight * 0.3 + st * 0.35 + bl * 0.35, u = 1.72, S0 = 1010, X = 480;
    L.cam(ctx, t, { fx: 540, fy: 1060, sx: 540, sy: 1060, z: 1 + 0.05 * io(clamp((t - P.tight) / 3.4)), drift: 4 }, (cx) => {
      L.layer(cx, 'sunRoom', sunRoom, { blur: 9, x: -90, y: -90, w: W + 180, h: H + 180 });
      L.rays(cx, 1130, 330, t, { a0: 1.75, a1: 2.6, al: 0.3 });
      L.skin(cx, t, { S: S0, u, back: 250, rows: 2, dep: 0.86, wave: () => c, units: [{ x: X, c }], unit: { len: 265, glow: t > P.tight ? 0.25 + 0.75 * Math.exp(-(t - P.tight) * 1.4) : 0.25 * tw(t, P.show, 0.5) } });
      L.glow(cx, 900, 820, 700, '#FFE3A0', 0.4); L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      // pull arrows along the muscle
      const q = L.unitPoints(X, S0, u, c);
      const ar = tw(t, P.tight, 0.4) * (1 - tw(t, P.note, 0.5)); if (ar > 0.01) { const a = Math.atan2(q.ins[1] - q.bulge[1], q.ins[0] - q.bulge[0]); for (let i = 0; i < 3; i++) { const f = ((t * 1.3 + i / 3) % 1), px = lerp(q.bulge[0], q.ins[0], f), py = lerp(q.bulge[1], q.ins[1], f); cx.save(); cx.globalAlpha *= ar * Math.sin(f * Math.PI); arrowHead(cx, px + Math.cos(a) * 16, py + Math.sin(a) * 16, a, 34, '#FFF6D8'); cx.restore(); } }
      L.tag(cx, 'tiny muscle tightens', 700, 1262, { col: RED, k: tw(t, P.tight, 0.35), to: q.mus, size: 36 });
      L.tag(cx, 'hair stands up', 240, 660, { k: tw(t, P.stand, 0.35), to: [X - 4, 760], size: 38 });
      L.tag(cx, 'skin bulges', 780, 800, { k: tw(t, P.bulge, 0.35), to: [X + 60, S0 - 46], size: 38 });
    });
    veil(ctx, false);
    L.tag(ctx, 'bump + upright hair = goosebump', 540, 560, { col: RED, size: 40, k: tw(t, P.note, 0.4) });
    const hop = Math.max(0, bl) * 26 * Math.exp(-Math.max(0, t - P.bulge) * 3) * Math.abs(Math.sin((t - P.bulge) * 9));
    mascot(ctx, { eyes: t > P.bulge ? 'wide' : 'focus', x: 950, y: 948 - hop });
  }
  const mascot = (ctx, o = {}) => Ch.claude(ctx, { look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5, ...o, x: o.x ?? 905, y: o.y ?? 1462, s: o.s ?? 0.4 });

  // ======================= 3: arrector pili (tech, real anatomy) =======================
  function scenePili(ctx, t) {
    const P = S.pili, k = P.parts.map((p) => tw(t, p, 0.7)), tr = clamp((t - P.trace) / 1.5), c = 0.9 * twitch(t, P.trace + 1.35, 0.4), u = 1.3, S0 = 730, X = 470;
    L.layer(ctx, 'navy', navyBase); L.rays(ctx, 200, 200, t, { col: '#8FA8FF', al: 0.22, a0: 0.7, a1: 1.5 });
    // camera leans in on the muscle while the voice describes it
    const lean = tw(t, P.trace - 0.3, 1.2);
    L.cam(ctx, t, { fx: lerp(540, 552, lean), fy: lerp(900, 880, lean), sx: 540, sy: 900, z: lerp(0.98, 1.05, lean), drift: 5 }, (cx) => {
      cx.save(); cx.fillStyle = 'rgba(3,5,22,0.55)'; cx.filter = 'none'; cx.beginPath(); cx.ellipse(580, 1700, 620, 90, 0, 0, TAU); cx.fill(); cx.restore();
      const rise = (1 - tw(t, P.parts[0] - 0.33, 0.6, ease.outCubic)) * 260; cx.translate(0, rise);
      L.skin(cx, t, { S: S0, x0: 90, x1: 930, u, bottom: 1640, back: 120, rows: 1, side: 1, dep: 0.76, night: 0.4, wave: () => c, units: [{ x: X, c }], unit: { hair: k[1], mus: k[2], gland: k[3], nerve: k[4], len: 215, trace: tr, pulse: clamp((t - P.trace - 0.9) / 0.5), glow: k[2] * (0.35 + 0.35 * Math.sin(t * 5) ** 2) * (t > P.parts[3] && t < P.trace ? 0.3 : 1) } });
      L.glow(cx, 1010, 760, 460, '#7FA2FF', 0.35);
      const q = L.unitPoints(X, S0, u, c), al = (i) => k[i] * (1 - 0);
      L.tag(cx, 'epidermis', 215, 640, { tech: true, k: al(0), to: [150, 770], size: 34 });
      L.tag(cx, 'dermis', 190, 1010, { tech: true, k: al(0), size: 34 });
      L.tag(cx, 'hair', 860, 520, { tech: true, k: al(1), to: [lerp(X + 190, X + 12, clamp(c)), lerp(652, 560, clamp(c))], size: 34 });
      L.tag(cx, 'hair root', 200, 1105, { tech: true, k: al(1), to: q.bulb, size: 34 });
      L.tag(cx, 'arrector pili muscle', 735, 1050, { tech: true, col: '#FF8A7A', k: al(2), to: q.mus, size: 38 });
      L.tag(cx, 'oil gland', 820, 690, { tech: true, col: YEL, k: al(3), to: q.gland, size: 34 });
      L.tag(cx, 'nerve fibre', 760, 1160, { tech: true, col: '#F2A24E', k: al(4), to: [q.nerve[0] + 36, q.nerve[1] + 26], size: 34 });
    });
    L.dust(ctx, t, { col: '#A9BDFF', al: 0.6 }); veil(ctx, true);
    L.tag(ctx, "smooth muscle: you can't flex it", 520, 1262, { tech: true, col: YEL, size: 38, k: tw(t, P.parts[4] + 0.6, 0.4) });
  }

  // ======================= 4: on autopilot (story) =======================
  const DESK = 1190;
  function desk(cx, y, col = ['#C99A62', '#A8743F', '#5E3A1E']) {
    L.solid(cx, L.rr(-40, y, W + 80, 74, 6), { fill: L.grad(cx, 0, y, 0, y + 74, ['#E9C48C', col[0]]), tex: 'wood', ta: 0.3, ts: 1.4 });
    L.solid(cx, L.rr(-40, y + 70, W + 80, 900, 0), { fill: L.grad(cx, 0, y + 70, 0, H, [[0, col[2]], [0.06, col[1]], [1, col[2]]]), tex: 'wood', ta: 0.34, ts: 1.8 });
    cx.strokeStyle = 'rgba(59,42,30,0.55)'; cx.lineWidth = 4; cx.strokeRect(-20, y + 230, 560, 420); cx.strokeRect(560, y + 230, 560, 420); for (const x of [260, 840]) L.solid(cx, L.ell(x, y + 300, 26, 13), { fill: '#E8C56A', ink: 'rgba(59,42,30,0.6)', lw: 3 });
  }
  function plant(cx, x, y, s) {
    for (let i = 0; i < 11; i++) { const a = -1.25 + i * 0.25, l = (150 + H2(8, i) * 90) * s, ex = x + Math.sin(a) * l, ey = y - 60 * s - Math.cos(a) * l; L.solid(cx, [[x, y - 50 * s], [lerp(x, ex, 0.5) - 26 * s, lerp(y - 50 * s, ey, 0.55)], [ex, ey], [lerp(x, ex, 0.55) + 26 * s, lerp(y - 50 * s, ey, 0.45)]], { fill: L.grad(cx, x - 100, ey, x + 100, y, ['#B9D98A', '#6FA05A', '#3F6B40']), ink: 'rgba(40,60,30,0.5)', lw: 3 }); }
    L.solid(cx, [[x - 66 * s, y - 80 * s], [x - 50 * s, y + 4], [x + 50 * s, y + 4], [x + 66 * s, y - 80 * s]], { fill: L.grad(cx, x - 60 * s, 0, x + 60 * s, 0, ['#F08E70', '#D96A4C', '#8E3C2A']), tex: 'cloud', ta: 0.2, ink: SB.ink, lw: 4, drop: [14, 10, 20, 'rgba(50,20,0,0.35)'] });
  }
  const study = (cx) => {
    stripes(cx, 0.5); windowFrame(cx, 700, 470, 420, 400, (c) => { c.fillStyle = L.grad(c, 0, 470, 0, 870, ['#BFE0F2', '#F4F2DC']); c.fillRect(680, 450, 460, 440); for (const [x, y, r] of [[760, 850, 110], [930, 830, 130], [1080, 860, 90]]) L.solid(c, L.ell(x, y, r), { fill: L.rad(c, x - 30, y - 40, r * 1.6, ['#CFE8A8', '#8FBF6E', '#5C8F4C']) }); });
    // shelf with books on the left
    L.solid(cx, L.rr(-30, 690, 190, 24, 4), { fill: '#A8743F', tex: 'wood', ta: 0.3, drop: [6, 16, 18, 'rgba(60,30,0,0.35)'] }); [['#D9705C', 120], ['#6FA39B', 150], ['#E8B75A', 110], ['#7F8FC4', 138]].forEach(([c, h], i) => L.solid(cx, L.rr(-6 + i * 40, 690 - h, 36, h, 4), { fill: L.grad(cx, i * 40, 0, i * 40 + 36, 0, [L.mix(c, '#FFFFFF', 0.25), c, L.mix(c, '#301810', 0.4)]), ink: 'rgba(59,42,30,0.5)', lw: 3 }));
  };
  function sceneAuto(ctx, t) {
    const P = S.auto, OX = 290, OY = 760, o = { ink: SB.ink, lw: 4 };
    L.cam(ctx, t, { z: 1.0 + 0.03 * io(clamp((t - P.fire) / 2.5)), fy: 1000, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'study', study, { blur: 5, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1180, 380, t, { a0: 1.9, a1: 2.7, al: 0.28 });
      const press = tw(t, P.no - 0.2, 0.2) * (1 - tw(t, P.no + 1.1, 0.4)) + 0.6 * Math.max(0, Math.sin((t - P.no) * 14)) * (t > P.no && t < P.no + 1.1 ? 1 : 0);
      cx.save(); cx.translate(OX, OY);
      // torso from the side, then neck and head
      L.solid(cx, [[-64, 170], [-140, 230], [-178, 360], [-170, 520], [130, 520], [128, 380], [96, 250], [54, 186], [0, 200]], { fill: L.grad(cx, -170, 180, 130, 480, SHIRT), tex: 'grain', ta: 0.12, shade: [SHIRT[2], 70, 0.5], ...o });
      const HD = [[-60, 210], [-74, 130], [-128, 60], [-152, -30], [-138, -130], [-60, -190], [40, -186], [108, -136], [124, -74], [120, -42], [156, 18], [150, 34], [124, 36], [132, 56], [122, 70], [128, 92], [106, 126], [52, 130], [40, 160], [50, 212]];
      L.solid(cx, HD, { fill: L.grad(cx, -130, -150, 130, 160, SK), tex: 'grain', ta: 0.05, shade: [SK[2], 60, 0.5], ...o });
      L.solid(cx, [[-70, 130], [-140, 70], [-168, -40], [-146, -150], [-60, -214], [56, -208], [122, -150], [120, -104], [70, -134], [10, -120], [-20, -60], [-36, 10], [-60, 40], [-54, 100]], { fill: L.grad(cx, -160, -200, 100, 60, ['#8A5640', HAIRC, '#2A1612']), shade: ['#1E0E0A', 30, 0.5], ...o });
      L.solid(cx, L.ell(-16, 24, 24, 34, 0.1), { fill: L.rad(cx, -20, 10, 44, SK), ...o });
      // eye, brow, mouth: puzzled first, then surprised
      const sur = tw(t, P.hairs, 0.3); L.solid(cx, L.ell(86, -36, 13, 19 + sur * 5), { fill: '#FFFDF8' }); dot(cx, 91, -34, 8, '#2A1612'); dot(cx, 88, -39, 3, '#FFF');
      cx.strokeStyle = HAIRC; cx.lineWidth = 8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(66, -72 - sur * 12); cx.quadraticCurveTo(90, -84 - sur * 12, 112, -70 - sur * 12); cx.stroke();
      cx.strokeStyle = '#7A3A30'; cx.lineWidth = 6; cx.beginPath(); if (sur > 0.5) { cx.ellipse(104, 78, 9, 12, 0, 0, TAU); } else { cx.moveTo(84, 78); cx.lineTo(118, 74); } cx.stroke();
      // cutaway: skull rim, brain, spine
      const b = tw(t, P.brain, 0.5, back), hot = Math.exp(-Math.max(0, t - P.fire) * 1.4) * (t > P.fire - 0.3 ? 1 : 0);
      if (b > 0.01) {
        for (let i = 0; i < 15; i++) { const k = clamp(b * 2.2 - i * 0.08), y = 96 + i * 29, x = -28 - Math.sin(i * 0.22) * 40; if (k <= 0) continue; L.solid(cx, L.rr(x - 23 * k, y - 11, 46 * k, 22, 9), { fill: L.grad(cx, x - 23, 0, x + 23, 0, ['#FFFBEF', '#EAD9B4', '#A98A5E']), ink: 'rgba(90,60,30,0.75)', lw: 3 }); }
        cx.strokeStyle = '#8A4A16'; cx.lineWidth = 13; const cord = L.path(Array.from({ length: 16 }, (_, i) => [-28 - Math.sin(i * 0.22 - 0.2) * 40, 56 + i * 30]), { closed: false }); cx.save(); cx.globalAlpha *= clamp(b); cx.stroke(cord); cx.strokeStyle = '#FFC46B'; cx.lineWidth = 7; cx.stroke(cord); cx.restore();
        cx.save(); cx.translate(-16, -76); cx.scale(b, b); L.solid(cx, L.ell(0, 0, 122, 94, -0.08), { fill: '#6E2F3C', ink: '#F6E7C8', lw: 13 });
        if (hot > 0) L.glow(cx, 0, 0, 230, '#FFC46B', hot);
        L.solid(cx, L.ell(-62, 56, 38, 26, 0.3), { fill: L.rad(cx, -70, 46, 50, ['#F7B6B0', '#D77F86', '#A04E60']) }); cx.strokeStyle = 'rgba(120,40,60,0.6)'; cx.lineWidth = 3; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(-94, 48 + i * 7); cx.quadraticCurveTo(-62, 40 + i * 9, -30, 52 + i * 7); cx.stroke(); }
        L.solid(cx, [[-100, 10], [-104, -34], [-62, -74], [4, -80], [70, -62], [104, -14], [92, 30], [40, 40], [0, 52], [-60, 44]], { fill: L.rad(cx, -34, -46, 190, ['#FFD3CB', '#F0A0A2', '#B9606E']), shade: ['#8A3A50', 34, 0.5], inside: (c) => { c.lineCap = 'round'; for (const [col, w, d] of [['rgba(140,50,72,0.75)', 6, 0], ['rgba(255,226,218,0.7)', 3, -5]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < 13; i++) { const x = -96 + (i % 5) * 44 + H2(21, i) * 14, y = -58 + Math.floor(i / 5) * 40 + d; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 14, y - 26, x + 30, y + 26, x + 42, y - 4 + H2(22, i) * 12); c.stroke(); } } } });
        cx.restore();
      }
      cx.restore();
      desk(cx, DESK);
      // the button that does nothing
      const bx = 640, by = DESK + 6; L.solid(cx, L.rr(bx - 96, by - 40, 192, 50, 12), { fill: L.grad(cx, bx - 96, 0, bx + 96, 0, ['#FFFDF6', '#D9C7A4', '#8E7750']), ...o, drop: [16, 14, 22, 'rgba(50,20,0,0.4)'] }); L.solid(cx, L.rr(bx - 66, by - 82 + press * 24, 132, 52 - press * 24, 20), { fill: L.grad(cx, bx - 66, 0, bx + 66, 0, ['#FF9A86', RED, '#8E241C']), ...o });
      // arm: shoulder, elbow, hand on the button
      const hy = by - 112 + press * 24, hand = [bx - 30, hy], E = [OX + 120, DESK - 40]; L.limb(cx, OX - 40, OY + 290, 60, E[0], E[1], 50, SK, o); L.limb(cx, E[0], E[1], 48, hand[0] - 26, hand[1], 33, SK, o);
      L.limb(cx, OX - 44, OY + 282, 70, OX + 50, DESK - 104, 64, SHIRT, { ...o, tex: 'grain' }); L.solid(cx, L.ell(hand[0] + 6, hand[1], 46, 34, 0.2), { fill: L.rad(cx, hand[0] - 10, hand[1] - 20, 70, SK), ...o }); L.limb(cx, hand[0] + 28, hand[1] - 2, 13, hand[0] + 40, hand[1] + 34, 11, SK, o);
      // the automatic wire: brain, spinal cord, arm, skin
      const N = [[OX - 30, OY - 60], [OX - 44, OY + 130], [OX - 66, OY + 280], [OX - 30, OY + 300], [E[0] - 10, E[1] - 20], [hand[0] - 90, hand[1] - 2]], f = clamp((t - P.fire) / (P.hairs - P.fire)), seg = f * (N.length - 1), i0 = Math.min(N.length - 2, Math.floor(seg));
      if (t > P.fire) { const p = L.path(N.slice(2), { closed: false }); cx.save(); cx.lineCap = 'round'; cx.setLineDash([Math.max(1, clamp(f * 1.6 - 0.5) * 640), 3000]); cx.strokeStyle = '#8A4A16'; cx.lineWidth = 14; cx.stroke(p); cx.strokeStyle = '#FFC46B'; cx.lineWidth = 8; cx.stroke(p); cx.restore(); }
      if (f > 0 && f < 1) L.glow(cx, lerp(N[i0][0], N[i0 + 1][0], seg - i0), lerp(N[i0][1], N[i0 + 1][1], seg - i0), 130, '#FFD98A', 1);
      // magnifier over the forearm: hairs on the skin
      const c = twitch(t, P.hairs), lx = 800, ly = 800, R = 205, src = [hand[0] - 96, hand[1] - 24], lk = tw(t, P.brain + 0.35, 0.5, back);
      if (lk > 0.01) {
        cx.save(); cx.strokeStyle = 'rgba(59,42,30,0.7)'; cx.lineWidth = 4; cx.setLineDash([14, 12]); for (const k of [-1, 1]) { cx.beginPath(); cx.moveTo(src[0] + k * 22, src[1]); cx.lineTo(lx + k * R * 0.86 * lk - 40, ly + R * 0.62); cx.stroke(); } cx.setLineDash([]); cx.beginPath(); cx.arc(src[0], src[1] + 6, 26, 0, TAU); cx.stroke(); cx.restore();
        cx.save(); cx.translate(lx, ly); cx.scale(lk, lk);
        L.solid(cx, L.ell(0, 0, R + 20), { fill: L.grad(cx, -R, -R, R, R, ['#FFE9A8', '#D9A441', '#7E5418']), ink: SB.ink, lw: 4, drop: [14, 22, 34, 'rgba(50,20,0,0.45)'] });
        cx.beginPath(); cx.arc(0, 0, R, 0, TAU); cx.clip(); cx.fillStyle = L.grad(cx, 0, -R, 0, R, ['#DCEEF6', '#FFF6E0']); cx.fillRect(-R, -R, R * 2, R * 2);
        L.skin(cx, t, { S: 20, x0: -240, x1: 240, u: 0.56, bottom: 330, back: 70, rows: 2, dep: 0.9, wave: () => c, units: [{ x: -90, c }, { x: 95, c }], unit: { len: 260, glow: 0.9 * Math.exp(-Math.max(0, t - P.hairs) * 1.5) * (t > P.hairs ? 1 : 0) } });
        cx.fillStyle = L.grad(cx, -R, -R, R * 0.2, R * 0.2, [[0, 'rgba(255,255,255,0.55)'], [0.45, 'rgba(255,255,255,0.08)'], [0.5, 'rgba(255,255,255,0)']]); cx.fillRect(-R, -R, R * 2, R * 2); cx.restore();
      }
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      const gone = 1 - tw(t, P.fire - 0.1, 0.3);
      L.tag(cx, 'on purpose? nothing happens', 540, 1258, { col: RED, k: tw(t, P.no + 0.15, 0.3) * gone, size: 38 });
      L.tag(cx, 'automatic signal', 540, 1258, { k: tw(t, P.fire + 0.3, 0.3) * (1 - tw(t, P.note - 0.25, 0.2)), size: 38 });
    });
    veil(ctx, false);
    L.tag(ctx, 'same system as fight or flight', 540, 1258, { col: RED, size: 38, k: tw(t, P.note, 0.4) });
    mascot(ctx, { eyes: t > P.hairs ? 'wide' : 'focus', x: 975, y: 1212 });
  }

  // ======================= 5: what triggers it (tech) =======================
  const CARDS = [
    ['cold', ICE, 'keep warm', (cx, w, h) => {
      cx.fillStyle = L.grad(cx, 0, 0, 0, h, ['#3E63A8', '#A9D0F0', '#EAF5FF']); cx.fillRect(0, 0, w, h);
      for (const [x, y, s, a, b] of [[90, 60, 1.2, '#8FAEDD', '#4C6BAA'], [330, 30, 1.5, '#A9C4EA', '#40599A'], [210, 110, 1, '#C4DAF6', '#5D7CBC']]) { L.solid(cx, L.path([[x - 170 * s, h], [x, y], [x + 170 * s, h]], { smooth: false }), { fill: L.grad(cx, x - 90, 0, x + 90, 0, [a, b]), tex: 'cloud', ta: 0.22 }); L.solid(cx, L.path([[x - 44 * s, y + 76 * s], [x, y], [x + 44 * s, y + 76 * s], [x + 18 * s, y + 58 * s], [x, y + 84 * s], [x - 20 * s, y + 56 * s]], { smooth: false }), { fill: '#FFFFFF' }); }
      L.solid(cx, [[-40, h - 70], [120, h - 100], [300, h - 66], [w + 40, h - 96], [w + 40, h + 80], [-40, h + 80]], { fill: L.grad(cx, 0, h - 100, 0, h, ['#FFFFFF', '#9DBCE8']) });
    }, (cx, w, h, t) => { L.snow(cx, t, { n: 90, vx: 300, vy: 120, y1: h }); }],
    ['fear', '#FF7D6E', 'fight or flight', (cx, w, h) => {
      cx.fillStyle = L.rad(cx, 330, 80, 420, ['#7E5A9A', '#33245E', '#0C0A24']); cx.fillRect(0, 0, w, h); L.glow(cx, 340, 78, 150, '#FFE6C0', 0.7); L.solid(cx, L.ell(340, 78, 40), { fill: '#FFF1D0', tex: 'cloud', ta: 0.3 });
      for (let d = 0; d < 3; d++) for (let i = 0; i < 7; i++) { const x = (i + H2(31, d, i)) * w / 6.5 - 20, tw0 = 12 + d * 11; cx.strokeStyle = cx.fillStyle = ['#3A2A62', '#221742', '#0E0A22'][d]; cx.lineCap = 'round'; cx.lineWidth = tw0; cx.beginPath(); cx.moveTo(x, h + 20); cx.quadraticCurveTo(x + 14, h * 0.4, x - 8, -30); cx.stroke(); cx.lineWidth = tw0 * 0.4; for (let b = 0; b < 4; b++) { const y = 20 + b * 52 + H2(32, i, b) * 30, s = b % 2 ? 1 : -1; cx.beginPath(); cx.moveTo(x, y + 26); cx.quadraticCurveTo(x + s * 30, y + 8, x + s * 60, y - 22); cx.moveTo(x + s * 36, y); cx.lineTo(x + s * 66, y + 8); cx.stroke(); } }
    }, (cx, w, h, t) => { cx.fillStyle = 'rgba(160,150,220,0.16)'; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.ellipse((i * 160 + t * 26) % (w + 200) - 100, h - 70 + i * 8, 170, 26, 0, 0, TAU); cx.fill(); } for (const [x, y, s, p] of [[120, 160, 1, 0], [250, 190, 0.75, 1.2]]) { const o = (t + p) % 1.9 < 0.12 ? 0.1 : 1; for (const k of [-1, 1]) { L.glow(cx, x + k * 19 * s, y, 44 * s, '#FF5A3C', 0.9 * o); cx.fillStyle = '#FFE28A'; cx.beginPath(); cx.ellipse(x + k * 19 * s, y, 11 * s, 8 * s * o, k * 0.35, 0, TAU); cx.fill(); cx.fillStyle = '#2A0A0A'; cx.beginPath(); cx.ellipse(x + k * 19 * s, y, 2.5 * s, 7 * s * o, 0, 0, TAU); cx.fill(); } } }],
    ['awe', YEL, 'strong emotion', (cx, w, h) => {
      cx.fillStyle = L.grad(cx, 0, 0, 0, h, ['#0B1140', '#2A3A86', '#7C6BB4']); cx.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { cx.fillStyle = `rgba(255,250,230,${0.3 + H2(33, i) * 0.7})`; cx.beginPath(); cx.arc(H2(34, i) * w, H2(35, i) * h * 0.85, 0.8 + H2(36, i) ** 3 * 3, 0, TAU); cx.fill(); }
    }, (cx, w, h, t) => {
      cx.save(); cx.globalCompositeOperation = 'screen'; for (let b = 0; b < 3; b++) { const col = ['#58F0B0', '#7FD8FF', '#D58CFF'][b]; for (let x = -10; x < w + 10; x += 9) { const y = 66 + b * 24 + Math.sin(x * 0.014 + t * 0.9 + b) * 28 + Math.sin(x * 0.03 - t * 0.6) * 12, l = 80 + 34 * Math.sin(x * 0.05 + t * 1.4 + b * 2); cx.globalAlpha = 0.34; cx.fillStyle = L.grad(cx, 0, y - l, 0, y + 14, [L.a(col, 0), col, L.a(col, 0)]); cx.fillRect(x, y - l, 10, l + 14); } } cx.restore();
      L.solid(cx, [[-30, h - 60], [120, h - 118], [230, h - 128], [340, h - 96], [w + 30, h - 74], [w + 30, h + 60], [-30, h + 60]], { fill: L.grad(cx, 0, h - 130, 0, h, ['#2A2558', '#0A0A26']) });
      cx.strokeStyle = cx.fillStyle = '#05061C'; cx.lineCap = 'round'; cx.lineWidth = 13; const px = 226, py = h - 126; cx.beginPath(); cx.arc(px, py - 66, 11, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(px, py - 46); cx.lineTo(px, py - 24); cx.stroke(); cx.lineWidth = 7; cx.beginPath(); cx.moveTo(px - 5, py - 22); cx.lineTo(px - 8, py + 4); cx.moveTo(px + 5, py - 22); cx.lineTo(px + 8, py + 4); cx.moveTo(px - 4, py - 46); cx.lineTo(px - 30, py - 66); cx.moveTo(px + 4, py - 46); cx.lineTo(px + 30, py - 66); cx.stroke();
    }],
    ['music', '#9DE09A', 'a song that hits', (cx, w, h) => { cx.fillStyle = L.rad(cx, w / 2, h * 0.7, 380, ['#8A3F8E', '#3A1F62', '#100A2C']); cx.fillRect(0, 0, w, h); cx.fillStyle = '#0A0720'; cx.fillRect(0, h - 122, w, 16); for (const x of [20, w - 86]) { L.solid(cx, L.rr(x, h - 236, 66, 118, 6), { fill: L.grad(cx, x, 0, x + 66, 0, ['#3A3560', '#14102E']) }); for (const y of [h - 202, h - 150]) L.solid(cx, L.ell(x + 33, y, 20), { fill: L.rad(cx, x + 28, y - 6, 24, ['#7A74A8', '#1A1638']) }); } },
      (cx, w, h, t) => {
        const bt = Math.exp(-((t / BEAT) % 1) * 4); L.rays(cx, 100, -30, t, { col: '#FF8AD8', al: 0.5, n: 2, a0: 0.8 + Math.sin(t * 1.5) * 0.25, a1: 1.2 + Math.sin(t * 1.5) * 0.25, len: 440 }); L.rays(cx, 360, -30, t, { col: '#7FD8FF', al: 0.5, n: 2, a0: 1.9 - Math.sin(t * 1.3) * 0.25, a1: 2.3 - Math.sin(t * 1.3) * 0.25, len: 440, seed: 3 });
        L.glow(cx, w / 2, h - 150, 130 + bt * 50, '#FFD98A', 0.7); cx.fillStyle = cx.strokeStyle = '#150C30'; cx.lineCap = 'round'; const sx = w / 2, sy = h - 122; cx.lineWidth = 20; cx.beginPath(); cx.moveTo(sx, sy - 66); cx.lineTo(sx, sy - 36); cx.stroke(); cx.beginPath(); cx.arc(sx + 2, sy - 92, 14, 0, TAU); cx.fill(); cx.lineWidth = 8; cx.beginPath(); cx.moveTo(sx - 6, sy - 34); cx.lineTo(sx - 13, sy); cx.moveTo(sx + 6, sy - 34); cx.lineTo(sx + 13, sy); cx.moveTo(sx, sy - 70); cx.lineTo(sx + 26, sy - 58); cx.lineTo(sx + 16, sy - 84); cx.moveTo(sx, sy - 70); cx.lineTo(sx - 30, sy - 92 - bt * 12); cx.stroke();
        for (let i = 0; i < 13; i++) { const x = i * 40 - 6, y = h - 72 - bt * 9 * (i % 2 ? 1 : 0.4) + H2(37, i) * 16; cx.beginPath(); cx.arc(x, y, 19, 0, TAU); cx.fill(); cx.fillRect(x - 27, y + 14, 54, 100); if (i % 3 === 0) { cx.lineWidth = 9; cx.beginPath(); cx.moveTo(x + 20, y + 20); cx.lineTo(x + 28, y - 40); cx.stroke(); } }
      }],
  ];
  function sceneWhy(ctx, t) {
    const P = S.why, cw = 468, ch = 290;
    L.layer(ctx, 'navy', navyBase); L.rays(ctx, 200, 200, t, { col: '#8FA8FF', al: 0.18, a0: 0.7, a1: 1.5 });
    // the same patch of skin reacts to every trigger
    let c = 0, gl = 0; for (const r of P.rows) if (t > r) { const a = t - r - 0.12; c = Math.max(c, a < 0 ? 0 : a < 0.35 ? back(a / 0.35, 1.5) : Math.exp(-Math.max(0, a - 0.5) * 2.6)); gl = Math.max(gl, Math.exp(-a * 2.2)); } if (t > P.note) c = Math.max(c, twitch(t, P.note));
    L.skin(ctx, t, { S: 1262, u: 0.72, back: 110, rows: 2, dep: 0.55, night: 1, wave: () => c, units: [80, 330, 580, 830, 1080].map((x) => ({ x, c })), unit: { glow: gl * 0.8, len: 190 } });
    L.glow(ctx, 900, 1150, 520, '#6F9BFF', 0.3);
    CARDS.forEach(([name, col, what, paint, live], i) => {
      const k = tw(t, P.rows[i] - 0.1, 0.42, back), x = 58 + (i % 2) * (cw + 28), y = 482 + Math.floor(i / 2) * (ch + 20), on = clamp(k), cur = on * (i === 3 || t < P.rows[i + 1] ? 1 : 0.35);
      ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); const s = 0.94 + 0.06 * k; ctx.scale(s, s); ctx.translate(-cw / 2, -ch / 2);
      if (cur > 0.01) L.glow(ctx, cw / 2, ch / 2, 400, col, 0.42 * cur);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24 * G.scale; ctx.shadowOffsetY = 10 * G.scale; ctx.fillStyle = '#0B1136'; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 28); ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 28); ctx.clip(); L.layer(ctx, 'card' + i, (cx) => paint(cx, cw, ch), { w: cw, h: ch }); live(ctx, cw, ch, t);
      ctx.fillStyle = L.grad(ctx, 0, ch * 0.45, 0, ch, ['rgba(6,9,34,0)', 'rgba(6,9,34,0.92)']); ctx.fillRect(0, 0, cw, ch); ctx.fillStyle = `rgba(9,13,44,${0.86 * (1 - on)})`; ctx.fillRect(0, 0, cw, ch); ctx.restore();
      ctx.strokeStyle = on > 0.3 ? col : 'rgba(232,236,255,0.3)'; ctx.lineWidth = 3 + 3 * cur; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 28); ctx.stroke();
      if (on > 0.02) { mono(ctx, name, 26, ch - 62, { size: 52, color: col, alpha: on }); mono(ctx, what, 26, ch - 22, { size: 33, color: BP.line, alpha: on }); } else mono(ctx, '?', cw / 2, ch / 2 + 34, { size: 96, color: 'rgba(232,236,255,0.3)', align: 'center' });
      ctx.restore();
    });
    veil(ctx, true);
    L.tag(ctx, 'same tiny muscles every time', 540, 1150, { tech: true, col: YEL, size: 40, k: tw(t, P.note, 0.4) });
  }

  // ---------- animals built from capsules covered in fur ----------
  const mixC = (A, B, k) => A.map((c, i) => ({ ...c, a: c.a.map((v, j) => lerp(v, B[i].a[j], k)), b: c.b.map((v, j) => lerp(v, B[i].b[j], k)) }));
  const cap = (x0, y0, r0, x1, y1, r1, o = {}) => ({ a: [x0, y0, r0], b: [x1, y1, r1], ...o });
  const TABBY = ['#5A2A18', '#8E4622', '#C96E30', '#EC9A48', '#FFC478', '#FFE2AE'], FOX = ['#6E2A12', '#A8421A', '#DB6A26', '#F29140', '#FFBE72', '#FFE0AE'], CREAM = ['#A98E78', '#D3BBA2', '#F0DFC8', '#FFF6E6', '#FFFFFF'], SOCK = ['#1C100E', '#2C1A16', '#46291F', '#6A4030', '#8A5A44'];
  // facing left, ground at y = 0. puff 0..1: arched back, every hair on end
  function feline(ctx, x, y, s, puff, up, t, { kind = 'cat', rim = '#BFD6FF', rimDir, hiss = 0, wag = 0 } = {}) {
    const fox = kind === 'fox', pal = fox ? FOX : TABBY, st = fox ? {} : { stripe: 21 }, leg = fox ? SOCK : pal, q = Math.sin(t * 38) * 2.5 * puff, w = Math.sin(t * 2.2) * (1 - puff) * 16 + wag;
    const near = mixC([
      cap(120, -178, 58, 10, -182, 52, st), cap(10, -182, 53, -104, -186, 56, st), cap(-112, -196, 46, -158, -238, 38, st),
    ], [cap(112, -222, 60, 12, -300, 58, st), cap(12, -300, 58, -88, -232, 58, st), cap(-96, -226, 48, -158, -226, 40, st)], puff);
    const legs = (dx, dark) => mixC([
      cap(118 + dx, -150, 42, 134 + dx, -80, 24, { pal: dark ? pal.slice(0, 3) : pal }), cap(134 + dx, -80, 22, 116 + dx, -16, 15, { pal: dark ? leg.slice(0, 3) : leg, len: 0.6 }), cap(116 + dx, -13, 14, 98 + dx, -11, 14, { pal: dark ? leg.slice(0, 3) : fox ? leg : CREAM, len: 0.4 }),
      cap(-100 + dx, -150, 32, -98 + dx, -84, 22, { pal: dark ? pal.slice(0, 3) : pal }), cap(-98 + dx, -84, 20, -100 + dx, -16, 15, { pal: dark ? leg.slice(0, 3) : leg, len: 0.6 }), cap(-100 + dx, -13, 14, -118 + dx, -11, 14, { pal: dark ? leg.slice(0, 3) : fox ? leg : CREAM, len: 0.4 }),
    ], [cap(110 + dx, -180, 42, 118 + dx, -90, 24), cap(118 + dx, -90, 22, 108 + dx, -16, 15), cap(108 + dx, -13, 14, 90 + dx, -11, 14), cap(-82 + dx, -180, 32, -76 + dx, -90, 22), cap(-76 + dx, -90, 20, -84 + dx, -16, 15), cap(-84 + dx, -13, 14, -102 + dx, -11, 14)], puff).map((c) => ({ ...c, pal: c.pal || pal }));
    const f = fox ? 1.7 : 1, tail = mixC([cap(160, -200, 16 * f, 222, -196, 18 * f, st), cap(222, -196, 18 * f, 268 + w, -262, 17 * f * (fox ? 1.2 : 1), st), cap(268 + w, -262, 17 * f * (fox ? 1.2 : 1), 262 + w * 1.6, -340, 12 * f, st)], [cap(150, -240, 26 * f, 196, -320, 34 * f, st), cap(196, -320, 36 * f, 206, -420, 38 * f, st), cap(206, -420, 36 * f, 184, -510, 20 * f, st)], puff).map((c, i) => ({ ...c, pal: fox && i === 2 ? CREAM : pal }));
    const hx = lerp(-196, -196, puff), hy = lerp(-276, -240, puff), P = (a) => a.map((c) => ({ ...c, pal: c.pal || pal })), F = { up, t, rim, rimDir, len: 18, lw: 2.5 };
    ctx.save(); ctx.translate(x + q, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(5,6,24,0.45)'; ctx.beginPath(); ctx.ellipse(0, 2, 210, 17, 0, 0, TAU); ctx.fill();
    L.fur(ctx, tail, { ...F, seed: 70, len: 27 }); L.fur(ctx, legs(-26, true), { ...F, seed: 75, rim: null, len: 11 });
    L.fur(ctx, legs(12, false), { ...F, seed: 80, len: 11 }); L.fur(ctx, P(near), { ...F, seed: 85, len: 18 });
    if (fox) L.fur(ctx, mixC([cap(-126, -160, 30, -90, -150, 24, { pal: CREAM })], [cap(-112, -186, 34, -76, -190, 24)], puff), { ...F, seed: 90, base: false });
    // head
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(lerp(0, 0.1, puff) + Math.sin(t * 1.7) * 0.03 * (1 - puff));
    for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * 34, -34); ctx.rotate(k * lerp(0.2, 1.0, puff)); L.solid(ctx, L.path([[-25, 6], [-4, -58], [6, -58], [25, 6]], { smooth: false }), { fill: L.grad(ctx, -20, 0, 20, 0, [pal[3], pal[1]]), ink: rim, lw: 2 }); L.solid(ctx, L.path([[-12, 2], [0, -40], [12, 2]], { smooth: false }), { fill: fox ? '#2C1A16' : '#E88F86' }); ctx.restore(); }
    L.fur(ctx, [cap(-14, 0, 50, 14, 0, 50, { pal, ...(fox ? {} : { stripe: 0 }) }), ...(fox ? [cap(-10, 12, 34, -44, 30, 17, { pal, flow: 0.6 })] : [])], { ...F, seed: 95, len: 12, up: up * 0.7 });
    L.fur(ctx, fox ? [cap(-46, 38, 11, -14, 36, 19, { pal: CREAM }), cap(26, 26, 16, 34, 14, 12, { pal: CREAM })] : [cap(-22, 24, 17, 4, 24, 17, { pal: CREAM })], { ...F, seed: 97, len: 9, up: up * 0.4 });
    const mx = fox ? -56 : -9, my = fox ? 24 : 15;
    if (hiss > 0.05) { L.solid(ctx, L.ell(mx, my + 18, 13, 15 * hiss), { fill: '#5A1420' }); ctx.fillStyle = '#FFF'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + k * 9 - 3, my + 6); ctx.lineTo(mx + k * 8, my + 6 + 13 * hiss); ctx.lineTo(mx + k * 9 + 3, my + 6); ctx.fill(); } }
    else { ctx.strokeStyle = '#3A1A14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx - 7, my + 8, 7, 0, Math.PI * 0.9); ctx.arc(mx + 7, my + 8, 7, 0.1, Math.PI); ctx.stroke(); }
    L.solid(ctx, L.ell(mx, my, 8, 6), { fill: fox ? '#1C100E' : '#D9646A' });
    for (const k of [-1, 1]) { const ex = -8 + k * 24, ey = -6, r = lerp(12, 15.5, puff); if (puff > 0.2) L.glow(ctx, ex, ey, 40, '#FFE28A', 0.5 * puff); L.solid(ctx, L.ell(ex, ey, r), { fill: L.rad(ctx, ex - 4, ey - 4, r * 1.4, fox ? ['#FFD98A', '#C97E2A'] : ['#F4FFB0', '#9CCB4A', '#5A8A2A']) }); ctx.strokeStyle = '#1B0E0A'; ctx.lineWidth = 3; ctx.stroke(L.ell(ex, ey, r)); ctx.fillStyle = '#120808'; ctx.beginPath(); ctx.ellipse(ex - 1, ey, lerp(4, 10, puff), r * 0.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(ex - 5, ey - 5, 3.6, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx + k * 16, my + 6 + i * 5); ctx.quadraticCurveTo(mx + k * 44, my - 2 + i * 9, mx + k * 72, my + i * 13 - 4); ctx.stroke(); }
    ctx.restore(); ctx.restore();
  }

  // ======================= 6: a fur blanket (story) =======================
  const snowland = (cx) => {
    cx.fillStyle = L.grad(cx, 0, 0, 0, 1100, ['#F6EBD2', '#DCE9F0', '#BFD9EC']); cx.fillRect(-200, -200, W + 400, H + 400);
    cx.save(); cx.globalAlpha = 0.35; [SB.s1, SB.s2, SB.s3].forEach((c, k) => { for (let i = 0; i < 6; i++) { const x = i * 360 + k * 120 - 300; cx.fillStyle = c; cx.beginPath(); cx.moveTo(x + 500, 0); cx.lineTo(x + 560, 0); cx.lineTo(x - 80, 1100); cx.lineTo(x - 140, 1100); cx.fill(); } }); cx.restore();
    L.glow(cx, 820, 560, 420, '#FFE3A8', 0.9); L.solid(cx, L.ell(820, 560, 56), { fill: '#FFF8DE' });
    for (const [x, y, s, a, b] of [[160, 640, 2.4, '#DCEAF6', '#9DB9D6'], [620, 700, 2, '#CFE0F0', '#8CA9CA'], [980, 620, 2.6, '#E4EFF8', '#A2BCD8']]) { L.solid(cx, L.path([[x - 190 * s, 1120], [x - 60 * s, y + 90], [x, y], [x + 50 * s, y + 70], [x + 190 * s, 1120]], { smooth: false }), { fill: L.grad(cx, x - 120, y, x + 160, y + 200, ['#FFFFFF', a, b]), tex: 'cloud', ta: 0.18 }); }
    for (let d = 0; d < 2; d++) for (let i = 0; i < 9; i++) { const x = i * 140 + H2(41, d, i) * 80 - 40, base = 1010 + d * 70 + H2(42, d, i) * 30, s = 0.7 + d * 0.5 + H2(43, d, i) * 0.4; if (d && x > 180 && x < 900) continue; for (let r = 0; r < 5; r++) { const yy = base - r * 40 * s, ww = (74 - r * 13) * s; L.solid(cx, [[x - ww, yy], [x, yy - 84 * s], [x + ww, yy], [x, yy - 10]], { fill: L.grad(cx, x - ww, 0, x + ww, 0, d ? ['#8DB59A', '#4F8070', '#2E5652'] : ['#B4CFC4', '#86AFA8', '#6A9696']) }); cx.fillStyle = 'rgba(255,255,255,0.9)'; cx.beginPath(); cx.ellipse(x - ww * 0.35, yy - 20 * s, ww * 0.4, 8 * s, -0.6, 0, TAU); cx.fill(); } }
    L.solid(cx, [[-200, 1090], [260, 1040], [600, 1076], [900, 1036], [1280, 1080], [1280, 2300], [-200, 2300]], { fill: L.grad(cx, 0, 1030, 0, 1800, ['#FFFFFF', '#D3E3F2', '#9CB9DA']), tex: 'cloud', ta: 0.16 });
    for (let i = 0; i < 9; i++) { cx.strokeStyle = 'rgba(130,160,200,0.35)'; cx.lineWidth = 8; cx.beginPath(); cx.moveTo(-40, 1180 + i * 70); cx.bezierCurveTo(300, 1140 + i * 72, 700, 1230 + i * 70, 1140, 1170 + i * 74); cx.stroke(); }
  };
  // a cutaway of thick fur on skin. c = 0 flat, 1 upright
  function furField(ctx, t, { S: y0, c, warm }) {
    const rows = 6; ctx.lineCap = 'round';
    for (let r = 0; r < rows; r++) {
      const d = r / (rows - 1), y = y0 - 70 * (1 - d), n = 74, len = lerp(180, 262, d), a0 = lerp(1.42, 0.08, c), dark = L.mix('#7A2E12', '#C8551E', d), hi = L.mix('#E0883E', '#FFC27A', d), p = new Path2D(), q = new Path2D(), tip = new Path2D();
      for (let i = 0; i < n; i++) { const x = -160 + (i + H2(51, r, i)) * 1360 / n, a = a0 + (H2(52, r, i) - 0.5) * 0.24 + Math.sin(t * 2.6 + x * 0.01 + r) * lerp(0.03, 0.06, c), l = len * (0.8 + H2(53, r, i) * 0.4), b = a + lerp(0.12, 0.3, c), mx = x + Math.sin(a) * l * 0.5, my = y - Math.cos(a) * l * 0.5, ex = mx + Math.sin(b) * l * 0.5, ey = my - Math.cos(b) * l * 0.5; const T = H2(54, r, i) > 0.45 ? p : q; T.moveTo(x, y); T.quadraticCurveTo(lerp(x, mx, 0.6), lerp(y, my, 0.6), lerp(mx, ex, 0.15), lerp(my, ey, 0.15)); tip.moveTo(mx, my); tip.quadraticCurveTo(lerp(mx, ex, 0.5), lerp(my, ey, 0.5) - 3, ex, ey); }
      ctx.lineWidth = 4; ctx.strokeStyle = L.mix('#D9B690', '#FFE9C8', d); ctx.stroke(tip); ctx.lineWidth = 11; ctx.strokeStyle = dark; ctx.stroke(p); ctx.lineWidth = 8; ctx.strokeStyle = hi; ctx.stroke(q);
      if (r === 2 && warm > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha *= warm * 0.75; ctx.fillStyle = L.grad(ctx, 0, y0 - 250, 0, y0, ['rgba(255,150,60,0)', 'rgba(255,150,60,0.75)', '#FF8A3C']); ctx.fillRect(-80, y0 - 250, W + 160, 260); ctx.restore(); }
    }
  }
  function sceneFur(ctx, t) {
    const P = S.fur, cutA = P.rise - 1.15, cutB = P.warm + 0.25, up = twitch(t, P.rise, 0.6), air = tw(t, P.air, 0.6), wide = t >= cutB;
    if (t < cutA + 0.3 || wide) { // the fox in the snow: thin and cold, then puffed and warm
      const z = wide ? 1.02 + 0.05 * tw(t, cutB, 1.6) : 1 + Math.exp(io(clamp((t - cutA + 0.25) / 0.55)) * 1.7) - 1, u2 = wide ? 1 : 0;
      L.cam(ctx, t, { fx: 560, fy: 960, sx: 540, sy: 940, z }, (cx) => {
        L.layer(cx, 'snowland', snowland, { blur: 4, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 820, 520, t, { a0: 1, a1: 2.3, al: 0.24 });
        if (u2) L.glow(cx, 540, 980, 420, '#FFB35C', 0.55);
        feline(cx, 560, 1200, 1.34, 0, u2, t, { kind: 'fox', rim: '#FFF3D0', rimDir: [0.5, -0.85] });
        if (!u2) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; L.glow(cx, 240 - u * 90, 860 - u * 40, 26 + u * 60, '#FFFFFF', 0.7 * (1 - u) * Math.min(1, u * 5), 'source-over'); }
        L.snow(cx, t, { n: 60, vx: 420, col: '#FFFFFF', al: 0.95 });
      });
      if (u2) L.tag(ctx, 'like a puffy jacket', 540, 600, { col: RED, size: 42, k: tw(t, cutB + 0.1, 0.35) });
    }
    if (!wide) fadeIn(ctx, tw(t, cutA, 0.28), (g) => { // inside the fur
      const Sy = 1130;
      L.cam(g, t, { z: 1.03, fy: 1000, sy: 1000 }, (cx) => {
        L.layer(cx, 'snowlandB', snowland, { blur: 30, x: -90, y: -90, w: W + 180, h: H + 180 }); L.glow(cx, 830, 560, 520, '#FFE9B8', 0.7);
        L.skin(cx, t, { S: Sy, u: 1, back: 90, rows: 0, dep: 0.5, units: [], hairs: false });
        // body heat rises from the skin: it escapes over flat fur and is held by raised fur
        const esc = 1 - tw(t, P.rise, 0.6);
        furField(cx, t, { S: Sy, c: up, warm: Math.max(air, 0.25 * (1 - esc)) });
        for (let i = 0; i < 9; i++) { const u = (t * 0.75 + i / 9) % 1, x = 90 + i * 112, a = esc * Math.sin(u * Math.PI); if (a < 0.02) continue; cx.save(); cx.globalAlpha *= a * 0.9; cx.strokeStyle = '#F2643C'; cx.lineWidth = 11; cx.lineCap = 'round'; const y = Sy - 90 - u * 330; cx.beginPath(); cx.moveTo(x, y); cx.bezierCurveTo(x + 34, y - 34, x - 34, y - 66, x, y - 104); cx.stroke(); arrowHead(cx, x, y - 122, -Math.PI / 2, 34, '#F2643C'); cx.restore(); }
        if (air > 0) for (let i = 0; i < 26; i++) { const x = (H2(55, i) * 1100 + Math.sin(t * 1.3 + i) * 26), y = Sy - 40 - H2(56, i) * 160 + Math.cos(t * 1.7 + i * 2) * 16; L.glow(cx, x, y, 34, '#FFC46B', air); dot(cx, x, y, 8 * air, '#FFF0C4', '#F2904A', 3); }
        L.wind(cx, t, { y0: 640, y1: lerp(960, 830, up), n: 9, col: '#5F9BD0', al: 0.75 }); L.snow(cx, t, { n: 34, vx: 700, col: '#FFFFFF', y1: 1000 });
        L.tag(cx, 'cold wind', 220, 690, { col: '#3F78B0', size: 36, k: tw(t, cutA + 0.2, 0.3) });
        L.tag(cx, 'fur flat: heat escapes', 610, 780, { col: RED, size: 38, k: tw(t, cutA + 0.35, 0.3) * esc });
        L.tag(cx, 'trapped warm air', 610, 780, { col: RED, size: 40, k: air, to: [560, 1000] });
        L.tag(cx, 'skin', 150, 1240, { size: 34, k: tw(t, cutA + 0.2, 0.3) });
      });
    });
    veil(ctx, false);
    if (t < cutA || wide) mascot(ctx, { eyes: wide ? 'happy' : 'focus' });
  }

  // ======================= 7: look bigger (tech) =======================
  const WALL = 830;
  const garden = (cx) => {
    cx.fillStyle = L.rad(cx, 560, 560, 1300, ['#5C74CC', '#26347E', '#0B1038']); cx.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 90; i++) { cx.fillStyle = `rgba(232,236,255,${0.25 + H2(61, i) * 0.6})`; cx.beginPath(); cx.arc(H2(62, i) * W, H2(63, i) * 760, 1 + H2(64, i) * 2.4, 0, TAU); cx.fill(); }
    L.glow(cx, 560, 610, 620, '#C9D8FF', 0.75); L.solid(cx, L.ell(560, 610, 262), { fill: L.rad(cx, 480, 520, 420, ['#FFFDF0', '#E9EDFA', '#A9B8E6']), tex: 'cloud', ta: 0.22, ts: 1.4 }); for (const [x, y, r] of [[640, 520, 40], [470, 700, 54], [700, 680, 26], [560, 450, 22]]) { cx.fillStyle = 'rgba(130,146,200,0.28)'; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); }
    // brick wall with an ivy edge
    L.solid(cx, L.rr(-80, WALL, W + 160, 380, 0), { fill: L.grad(cx, 0, WALL, 0, WALL + 380, ['#5A5C94', '#34376E', '#191C48']) });
    for (let r = 0; r < 9; r++) for (let i = -1; i < 11; i++) { const x = i * 112 + (r % 2) * 56 - 40, y = WALL + 34 + r * 40, q = H2(65, r, i); L.solid(cx, L.rr(x + 3, y + 3, 105, 34, 5), { fill: L.mix('#7A5A86', '#3A3C74', q), lit: ['#C9C4F4', 5, 0.4], shade: ['#12143A', 8, 0.5] }); }
    L.solid(cx, L.rr(-80, WALL - 8, W + 160, 42, 8), { fill: L.grad(cx, 0, WALL - 8, 0, WALL + 34, ['#C6CEF6', '#6A70AC']), tex: 'cloud', ta: 0.3 }); L.tex(cx, 'cloud', 0.2, { x: -80, y: WALL, w: W + 160, h: 380 });
    for (let i = 0; i < 150; i++) { const e = H2(66, i), x = e < 0.5 ? H2(67, i) * 210 - 60 : W - H2(67, i) * 190 + 60, y = WALL - 20 + H2(68, i) ** 1.5 * 380; L.solid(cx, L.ell(x, y, 21, 13, H2(69, i) * 3), { fill: L.mix('#2A5A5C', '#7FB6A0', H2(70, i) * 0.8), lw: 1 }); }
    L.solid(cx, [[-80, 1190], [300, 1166], [700, 1190], [1180, 1164], [1280, 2300], [-200, 2300]], { fill: L.grad(cx, 0, 1160, 0, 1700, ['#35607A', '#1B3558', '#0A1230']), tex: 'cloud', ta: 0.12 });
    for (let i = 0; i < 420; i++) { const x = H2(71, i) * 1260 - 80, y = 1180 + H2(72, i) ** 1.6 * 640, l = 26 + H2(73, i) * 40; cx.strokeStyle = L.mix('#17324E', '#6FA6A8', H2(74, i) * (y < 1300 ? 1 : 0.5)); cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 5, y - l * 0.6, x + (H2(75, i) - 0.5) * 34, y - l); cx.stroke(); }
  };
  function porcupine(ctx, x, y, s, q, t) {
    ctx.save(); ctx.translate(x + Math.sin(t * 44) * 2 * q, y); ctx.scale(s, s); const FURP = ['#1E1518', '#35262A', '#54404A', '#7A6170', '#A48CA0'];
    ctx.fillStyle = 'rgba(5,6,24,0.5)'; ctx.beginPath(); ctx.ellipse(0, 4, 210, 17, 0, 0, TAU); ctx.fill();
    L.fur(ctx, [cap(-90, -40, 24, -96, -12, 16, { pal: FURP }), cap(90, -40, 28, 96, -12, 18, { pal: FURP }), cap(-20, -40, 22, -24, -12, 15, { pal: FURP }), cap(-70, -92, 64, 80, -96, 78, { pal: FURP })], { len: 16, seed: 110, rim: '#BFD6FF' });
    // quills: banded, from lying back to standing out
    const B = [['#1A1216', 6.2, 0, 0.34], ['#F6EAD0', 5.6, 0.32, 0.62], ['#4A3438', 4.6, 0.6, 0.84], ['#FFFDF2', 3, 0.82, 1]];
    const Q = []; for (let i = 0; i < 260; i++) { const u = H2(120, i), v = H2(121, i); Q.push([u, v, i]); } Q.sort((a, b) => b[1] - a[1]);
    for (let pass = 0; pass < 3; pass++) { const P2 = B.map(() => new Path2D()); for (const [u, v, i] of Q) { if (i % 3 !== pass) continue; const th = Math.PI * lerp(1.12, 1.98, u), r = lerp(0.35, 1, v), bx = 6 + Math.cos(th) * 142 * r, by = -92 + Math.sin(th) * 74 * r, out = Math.atan2(Math.sin(th) * 1.15 - 0.25, Math.cos(th) + (H2(122, i) - 0.5) * 0.4), lie = -0.3 + (H2(123, i) - 0.5) * 0.3, a = out + (lie - out) * (1 - q) * 0.86, l = (100 + H2(124, i) * 60) * lerp(0.9, 1.35, q); B.forEach((b, k) => { const j = (H2(125, i) - 0.5) * 0.3, f0 = k ? b[2] + j * (1 - b[2]) : 0, f1 = k < 3 ? b[3] + j * (1 - b[3]) + 0.02 : 1; P2[k].moveTo(bx + Math.cos(a) * l * f0, by + Math.sin(a) * l * f0); P2[k].lineTo(bx + Math.cos(a) * l * f1, by + Math.sin(a) * l * f1); }); } ctx.lineCap = 'butt'; B.forEach((b, k) => { ctx.strokeStyle = pass === 0 ? L.mix(b[0], '#20264E', 0.4) : b[0]; ctx.lineWidth = b[1]; ctx.stroke(P2[k]); }); }
    // face
    L.fur(ctx, [cap(-134, -76, 40, -178, -56, 23, { pal: FURP })], { len: 13, seed: 130, rim: '#BFD6FF' }); L.solid(ctx, L.ell(-198, -58, 12, 10), { fill: '#120C10', lit: ['#FFF', 4, 0.7] }); L.solid(ctx, L.ell(-118, -104, 15, 17), { fill: L.rad(ctx, -120, -108, 18, ['#C9A0A8', '#4A3438']) });
    L.solid(ctx, L.ell(-158, -78, 9), { fill: '#0A0608' }); dot(ctx, -161, -81, 3.2, '#FFF'); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-184, -50 + i * 4); ctx.lineTo(-222, -40 + i * 12); ctx.stroke(); } ctx.restore();
  }
  function sceneBig(ctx, t) {
    const P = S.big, pf = twitch(t, P.puff, 0.4), qk = twitch(t, P.quills, 0.4), dn = tw(t, P.porc - 0.25, 0.6), wd = tw(t, P.note - 0.2, 0.7);
    const kick = 0.05 * Math.exp(-Math.max(0, t - P.puff) * 6) * (t > P.puff ? 1 : 0) + 0.05 * Math.exp(-Math.max(0, t - P.quills) * 6) * (t > P.quills ? 1 : 0);
    const fy = lerp(lerp(650, 1080, dn), 832, wd), fx = lerp(lerp(560, 600, dn), 540, wd), z = lerp(lerp(1.5 + 0.08 * clamp((t - S.big.cat) / 3), 1.36, dn), 0.95, wd) + kick;
    L.cam(ctx, t, { fx, fy, z, sx: 540, sy: 880, drift: 4 }, (cx) => {
      L.layer(cx, 'garden', garden, { x: -90, y: -90, w: W + 180, h: H + 180, q: 1.25 });
      feline(cx, 560, WALL + 6, lerp(0.78, 0.82, clamp(pf)), clamp(pf, 0, 1.06), pf, t, { hiss: tw(t, P.puff, 0.2) });
      porcupine(cx, 600, 1235, 1.05, clamp(qk, 0, 1.08), t);
      for (let i = 0; i < 9; i++) { const x = 70 + i * 120, y = 1268 + (i % 3) * 14; cx.strokeStyle = '#3F7488'; cx.lineWidth = 7; cx.lineCap = 'round'; for (let j = -1; j < 2; j++) { cx.beginPath(); cx.moveTo(x + j * 9, y); cx.quadraticCurveTo(x + j * 12, y - 30, x + j * 24 + Math.sin(t * 2 + i) * 5, y - 58); cx.stroke(); } }
      L.rays(cx, 560, 560, t, { col: '#C9D8FF', a0: 0.5, a1: 2.6, al: 0.16, n: 7 }); L.dust(cx, t, { col: '#FFF0A8', al: 0.8, n: 22, r: 5, y0: 800, y1: 1400 });
    });
    veil(ctx, true);
    L.tag(ctx, 'calm cat', 230, 590, { tech: true, size: 38, k: tw(t, P.cat, 0.3) * (1 - tw(t, P.puff - 0.15, 0.15)) });
    L.tag(ctx, 'scared: puffed up', 300, 590, { tech: true, col: '#FF8A7A', size: 40, k: tw(t, P.puff, 0.25) * (1 - dn) });
    L.tag(ctx, 'quills = extra thick hairs', 540, 1262, { tech: true, col: '#FF8A7A', size: 38, k: tw(t, P.quills, 0.3) * (1 - tw(t, P.note - 0.15, 0.15)) });
    L.tag(ctx, 'bigger = scarier', 290, 545, { tech: true, col: YEL, size: 44, k: tw(t, P.note, 0.4) });
  }

  // ======================= 8: try it yourself (story) =======================
  const evening = (cx) => {
    stripes(cx, 0.45); cx.fillStyle = 'rgba(214,120,60,0.16)'; cx.fillRect(-200, -200, W + 400, H + 400);
    windowFrame(cx, 500, 440, 520, 420, (c) => {
      c.fillStyle = L.grad(c, 0, 440, 0, 860, ['#7D86C9', '#F0A488', '#FFD79A']); c.fillRect(480, 420, 580, 460); L.glow(c, 820, 790, 260, '#FFF0B8', 0.9); L.solid(c, L.ell(820, 800, 46), { fill: '#FFF6D0' });
      for (let i = 0; i < 9; i++) { const x = 490 + i * 62, h = 70 + H2(81, i) * 150; L.solid(c, L.rr(x, 870 - h, 58, h, 2), { fill: L.grad(c, x, 0, x + 58, 0, ['#8A6A9C', '#5A4680']) }); for (let r = 0; r < h / 30 - 1; r++) for (let q = 0; q < 2; q++) if (H2(82, i, r * 2 + q) > 0.45) { c.fillStyle = '#FFE08A'; c.fillRect(x + 11 + q * 22, 880 - h + r * 30, 12, 15); } }
    });
    // a string of lights
    cx.strokeStyle = 'rgba(59,42,30,0.7)'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(-60, 470); cx.quadraticCurveTo(220, 640, 480, 480); cx.stroke();
    for (let i = 1; i < 8; i++) { const u = i / 8, x = (1 - u) ** 2 * -60 + 2 * u * (1 - u) * 220 + u * u * 480, y = (1 - u) ** 2 * 470 + 2 * u * (1 - u) * 640 + u * u * 480; L.glow(cx, x, y + 18, 70, '#FFC861', 0.9); L.solid(cx, L.ell(x, y + 18, 12, 16), { fill: '#FFF1B8', ink: 'rgba(120,70,20,0.6)', lw: 2 }); }
    plant(cx, 1010, 1010, 1.15);
  };
  const noteShape = (ctx, x, y, s, col, two) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(15, -4); ctx.lineTo(15, -66); if (two) { ctx.lineTo(62, -78); ctx.lineTo(62, -14); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(15, -62); ctx.lineTo(62, -74); ctx.stroke(); ctx.beginPath(); ctx.ellipse(47, -10, 18, 13, -0.4, 0, TAU); ctx.fill(); } else { ctx.quadraticCurveTo(24, -44, 40, -36); ctx.stroke(); } ctx.restore(); };
  function sceneSong(ctx, t) {
    const P = S.song, k = tw(t, P.phone, 0.45, back), bt = Math.exp(-(((t - S.SCENES[7].t0) / BEAT) % 1) * 3.5) * (t > P.notes ? 1 : 0), zo = tw(t, P.rise - 0.5, 0.9), ch = tw(t, P.chills, 0.5), o = { ink: SB.ink, lw: 4 };
    const TOP = 1120, hairY = (x) => 954 - 16 * clamp((x - 430) / 500) - Math.sin(clamp((x - 430) / 560) * Math.PI) * 14;
    L.cam(ctx, t, { fx: lerp(540, 640, zo), fy: lerp(960, 985, zo), sx: 540, sy: lerp(960, 930, zo), z: lerp(1.02, 1.5, zo), drift: 4 }, (cx) => {
      L.layer(cx, 'evening', evening, { blur: 6, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 840, 640, t, { a0: 1.5, a1: 2.7, al: 0.26, col: '#FFD08A' });
      L.layer(cx, 'deskE', (c) => desk(c, 1070), { x: -40, w: W + 80, y: 0, h: H + 60 });
      // the phone on a little stand, its light pulses with the beat
      if (k > 0.01) {
        L.glow(cx, 230, 860, 360 + bt * 90, '#FF9A6A', 0.45 * clamp(k));
        for (let i = 0; i < 3; i++) { const u = ((t - P.notes) * 0.9 + i / 3) % 1; if (t < P.notes) break; cx.save(); cx.globalAlpha *= (1 - u) * 0.6; cx.strokeStyle = RED; cx.lineWidth = 7 * (1 - u) + 1; cx.beginPath(); cx.arc(230, 850, 150 + u * 240, -0.9, 0.55); cx.stroke(); cx.restore(); }
        cx.save(); cx.translate(230, 1080); cx.rotate(-0.07); cx.scale(k, k * (1 + bt * 0.02)); L.solid(cx, [[-110, 0], [-80, -44], [80, -44], [110, 0]], { fill: L.grad(cx, -100, 0, 100, 0, ['#E9C48C', '#A8743F']), tex: 'wood', ta: 0.3, ...o });
        L.solid(cx, L.rr(-112, -424, 224, 400, 34), { fill: L.grad(cx, -112, -424, 112, -20, ['#6A5A6A', '#2A2028', '#120C12']), ...o, drop: [18, 14, 26, 'rgba(50,20,0,0.45)'] });
        cx.save(); cx.beginPath(); cx.roundRect(-98, -408, 196, 368, 22); cx.clip(); cx.fillStyle = L.grad(cx, -98, -408, 98, -40, ['#FFB38A', '#E5523F', '#7A2E6A']); cx.fillRect(-98, -408, 196, 368); L.solid(cx, L.rr(-64, -384, 128, 128, 16), { fill: L.grad(cx, -64, -384, 64, -256, ['#26347E', '#7C6BB4', '#FFB35C']) }); L.solid(cx, L.ell(20, -330, 26), { fill: '#FFF1D0' }); cx.fillStyle = '#FFFDF6'; for (let i = 0; i < 13; i++) { const h = 10 + (t > P.notes ? 46 * Math.abs(Math.sin(t * 7 + i * 1.3) * Math.sin(t * 3.1 + i * 0.7)) : 4); cx.fillRect(-78 + i * 12.4, -190 - h / 2, 7, h); } cx.beginPath(); cx.arc(0, -96, 32, 0, TAU); cx.fill(); cx.fillStyle = RED; if (t > P.notes) { cx.fillRect(-11, -110, 8, 28); cx.fillRect(4, -110, 8, 28); } else { cx.beginPath(); cx.moveTo(-9, -112); cx.lineTo(16, -96); cx.lineTo(-9, -80); cx.fill(); }
        cx.fillStyle = L.grad(cx, -98, -408, 98, -200, [[0, 'rgba(255,255,255,0.35)'], [0.4, 'rgba(255,255,255,0.05)'], [0.42, 'rgba(255,255,255,0)']]); cx.fillRect(-98, -408, 196, 368); cx.restore(); cx.restore();
      }
      // forearm on the desk
      cx.fillStyle = 'rgba(60,25,8,0.4)'; cx.beginPath(); cx.ellipse(700, TOP + 4, 480, 24, 0, 0, TAU); cx.fill();
      for (let i = 3; i >= 0; i--) { const y0 = 1010 + i * 12, x0 = 440 - i * 4; L.limb(cx, x0, y0, 25, 364 + i * 8, 1040 + i * 12, 22, SK, o); L.limb(cx, 366 + i * 8, 1042 + i * 12, 21, 330 + i * 12, 1082 + i * 7, 18, SK, o); }
      L.solid(cx, [[420, 1078], [404, 1030], [430, 978], [500, 958], [640, 944], [820, 926], [960, 922], [1200, 930], [1240, 1040], [1200, 1130], [940, 1126], [760, 1116], [600, 1100], [500, 1100]], { fill: L.grad(cx, 0, 925, 0, 1130, [[0, '#FFDCBC'], [0.35, SK[1]], [1, '#A05A46']]), tex: 'skin', ta: 0.16, ts: 0.34, shade: [SK[2], 60, 0.5], ...o });
      L.limb(cx, 470, 1068, 22, 410, 1094, 19, SK, o);
      L.solid(cx, [[930, 900], [960, 884], [1240, 880], [1240, 1160], [950, 1150], [924, 1120], [916, 1010]], { fill: L.grad(cx, 0, 880, 0, 1160, SHIRT), tex: 'grain', ta: 0.14, shade: [SHIRT[2], 50, 0.5], ...o }); cx.strokeStyle = 'rgba(120,76,20,0.6)'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(956, 892); cx.quadraticCurveTo(938, 1010, 966, 1144); cx.stroke();
      // hairs in three rows, rising in a wave with a bump under each
      for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) {
        const x = 512 + i * 28 + (r % 2) * 14 + H2(83, r, i) * 8, y = hairY(x) + 8 + r * 34 + H2(84, r, i) * 8; if (x > 908) continue; const c = twitch(t, P.rise + (x - 512) / 900 + r * 0.05, 0.4);
        if (c > 0.02) { const m = 8 * clamp(c, 0, 1.1); cx.fillStyle = 'rgba(130,58,44,0.35)'; cx.beginPath(); cx.ellipse(x + 3, y + 2, 12, m * 0.7, 0, 0, TAU); cx.fill(); cx.fillStyle = L.grad(cx, x - 10, y - m, x + 10, y + 4, ['#FFEAD6', '#D88F70']); cx.beginPath(); cx.ellipse(x, y, 10, m, 0, 0, TAU); cx.fill(); }
        L.hair(cx, x, y - 6 * clamp(c), 44, lerp(1.25, 0.04, c) + Math.sin(t * 3 + i) * 0.03, 3.4, { bend: lerp(0.3, 0.1, c) });
      }
      // notes ride a wave from the phone over the arm
      for (let i = 0; i < 9; i++) { const u = (t - P.notes - i * 0.42) / 2.6; if (u <= 0 || u >= 1) continue; const x = lerp(330, 1010, u), y = 830 - Math.sin(u * Math.PI) * 110 + Math.sin(u * 9 + i) * 26; cx.save(); cx.globalAlpha *= Math.min(1, u * 6, (1 - u) * 4); L.glow(cx, x, y - 20, 60, '#FFD98A', 0.6); noteShape(cx, x, y, 1.05 * (1 + 0.1 * bt), i % 2 ? RED : SB.ink, i % 3 === 0); cx.restore(); }
      L.dust(cx, t, { col: '#FFE9B0', al: 0.9 });
      L.glow(cx, 720, 900, 420, '#FFD08A', 0.25);
    });
    if (ch > 0 && t < P.rise + 1) { ctx.save(); ctx.globalAlpha *= 0.55 * ch * (1 - tw(t, P.rise + 0.4, 0.5)); for (let i = 0; i < 5; i++) { ctx.strokeStyle = L.a('#5F9BD0', 0.8 - i * 0.12); ctx.lineWidth = 9; ctx.lineCap = 'round'; const x = lerp(1100, 300, clamp((t - P.chills) / 1.5)) + i * 44; ctx.beginPath(); for (let y = 0; y <= 10; y++) ctx.lineTo(x + Math.sin(y * 1.6 + t * 12) * 16, 880 + y * 24); ctx.stroke(); } ctx.restore(); }
    veil(ctx, false);
    L.tag(ctx, 'chills!', 540, 590, { col: '#3F78B0', size: 54, k: ch * (1 - tw(t, P.rise - 0.1, 0.2)) });
    L.tag(ctx, 'forearm hairs rise', 540, 590, { size: 44, k: tw(t, P.rise + 0.1, 0.3) });
    L.tag(ctx, 'you can feel it yourself', 540, 1258, { col: RED, size: 40, k: tw(t, P.note, 0.4) });
    mascot(ctx, { eyes: t > P.chills ? 'happy' : 'focus', y: 1462 - bt * 9 });
  }

  // ======================= 9: a leftover (tech) =======================
  // one long night panorama: savanna, camp fire, city. The walker crosses it and loses the fur on the way
  const PANO = W * 3 + 400, GROUND = 1180;
  const pano = (cx) => {
    cx.fillStyle = L.grad(cx, 0, 0, 0, 1200, ['#0A1038', '#26347E', '#8A78B8']); cx.fillRect(-200, -200, PANO + 400, H + 400);
    for (let i = 0; i < 260; i++) { cx.fillStyle = `rgba(232,236,255,${0.2 + H2(91, i) * 0.6})`; cx.beginPath(); cx.arc(H2(92, i) * PANO, H2(93, i) * 900, 1 + H2(94, i) * 2.4, 0, TAU); cx.fill(); }
    L.glow(cx, 700, 720, 420, '#FFE6C0', 0.7); L.solid(cx, L.ell(700, 700, 80), { fill: '#FFF3D8', tex: 'cloud', ta: 0.25 });
    for (const [x, y, s] of [[250, 820, 2], [1050, 760, 2.6], [1750, 840, 2], [2300, 800, 1.8]]) L.solid(cx, L.path([[x - 230 * s, 1200], [x - 70 * s, y + 40], [x - 26 * s, y], [x + 30 * s, y + 6], [x + 90 * s, y + 60], [x + 240 * s, 1200]], { smooth: false }), { fill: L.grad(cx, x - 200, y, x + 200, 1200, ['#8088CC', '#454F9A', '#27306E']), tex: 'cloud', ta: 0.24 });
    for (const [x, s] of [[130, 1.1], [560, 0.75], [980, 1.3]]) { cx.strokeStyle = '#1A1C46'; cx.lineCap = 'round'; for (const [dx, w] of [[-90, 12], [-20, 16], [80, 12]]) { cx.lineWidth = w * s; cx.beginPath(); cx.moveTo(x, 1190); cx.quadraticCurveTo(x + 6, 1060, x + dx * s, 1190 - 250 * s); cx.stroke(); } for (const [dx, dy, r] of [[-100, -262, 100], [30, -290, 130], [110, -250, 90]]) { L.solid(cx, L.ell(x + dx * s, 1190 + dy * s, r * s, 30 * s), { fill: L.grad(cx, 0, 1190 + (dy - 30) * s, 0, 1190 + (dy + 30) * s, ['#6E86A8', '#27365F']), tex: 'cloud', ta: 0.4 }); } }
    // rock shelter with a fire
    L.solid(cx, [[1330, 1200], [1360, 900], [1480, 740], [1700, 720], [1900, 860], [1960, 1200]], { fill: L.grad(cx, 1330, 720, 1960, 1200, ['#7A76B0', '#48457E', '#25244E']), tex: 'cloud', ta: 0.4, shade: ['#14143A', 80, 0.6] }); L.solid(cx, [[1450, 1200], [1470, 1010], [1600, 900], [1750, 930], [1830, 1060], [1840, 1200]], { fill: L.rad(cx, 1660, 1170, 330, ['#FFB35C', '#A8482A', '#2A1530']) });
    cx.fillStyle = 'rgba(80,24,16,0.7)'; for (const [x, y] of [[1560, 1010], [1610, 990], [1700, 1000]]) { cx.beginPath(); cx.ellipse(x, y, 20, 10, 0, 0, TAU); cx.fill(); cx.fillRect(x - 15, y, 4, 22); cx.fillRect(x + 9, y, 4, 22); }
    for (let i = 0; i < 16; i++) { const x = 2060 + i * 104 + H2(95, i) * 20, h = 220 + H2(96, i) * 420, w = 96; L.solid(cx, L.rr(x, 1200 - h, w, h, 3), { fill: L.grad(cx, x, 0, x + w, 0, ['#6A74BC', '#38418A', '#1E2560']) }); for (let r = 0; r < h / 44 - 1; r++) for (let q = 0; q < 3; q++) if (H2(97, i, r * 3 + q) > 0.42) { cx.fillStyle = H2(98, i, r + q) > 0.3 ? '#FFD27A' : '#BFE0FF'; cx.fillRect(x + 13 + q * 27, 1216 - h + r * 44, 16, 24); } }
    for (let i = 0; i < 6; i++) { const x = 2180 + i * 260; cx.fillStyle = '#11163E'; cx.fillRect(x, 960, 10, 240); L.glow(cx, x + 5, 955, 170, '#FFC766', 0.8); dot(cx, x + 5, 955, 15, '#FFF1C0'); }
    // ground: earth, then paving
    cx.fillStyle = L.grad(cx, 0, 0, PANO, 0, [[0, '#6A5A7C'], [0.42, '#5A5080'], [0.6, '#5A62A0'], [1, '#6A74B4']]); cx.fillRect(-200, GROUND - 12, PANO + 400, 1100); cx.fillStyle = L.grad(cx, 0, GROUND - 12, 0, 1800, ['rgba(255,240,220,0.25)', 'rgba(10,14,48,0.35)', 'rgba(8,10,36,0.95)']); cx.fillRect(-200, GROUND - 12, PANO + 400, 1100); L.tex(cx, 'cloud', 0.12, { x: -200, y: GROUND - 12, w: PANO + 400, h: 900 });
    for (let i = 0; i < 260; i++) { const x = H2(99, i) * 1900 - 60, y = GROUND + H2(100, i) ** 1.5 * 500, l = 24 + H2(101, i) * 40; cx.strokeStyle = L.mix('#3A3A6A', '#B0A078', H2(102, i) * 0.8); cx.lineWidth = 5; cx.lineCap = 'round'; for (let j = -1; j < 2; j++) { cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + j * 5, y - l * 0.6, x + j * 15, y - l); cx.stroke(); } }
    cx.strokeStyle = 'rgba(14,18,56,0.45)'; cx.lineWidth = 4; for (let i = 0; i < 18; i++) { cx.beginPath(); cx.moveTo(2060 + i * 110, GROUND); cx.lineTo(1900 + i * 160, 1900); cx.stroke(); } for (let i = 0; i < 6; i++) { cx.beginPath(); cx.moveTo(2040, GROUND + 20 + i * i * 18 + i * 20); cx.lineTo(PANO, GROUND + 20 + i * i * 18 + i * 20); cx.stroke(); }
  };
  const APE = ['#24161A', '#3E2620', '#64402E', '#8E6042', '#BC8A60', '#E2B88A'], APES = ['#8A6250', '#5E3E34', '#38221E'];
  function walker(ctx, x, y, s, m, t, ph) {
    const col = SK.map((c, i) => L.mix(APES[i], c, clamp(m * 1.3))), q = clamp((m - 0.62) / 0.3), far = col.map((c) => L.mix(c, '#1A1E50', 0.45)), len = (a, b) => lerp(a, b, m);
    const TH = len(108, 138), SH = len(106, 138), hipY = -(TH + SH) * len(0.93, 0.985) + Math.abs(Math.sin(ph)) * 7, lean = len(0.62, 0.05), sp = [Math.sin(lean), -Math.cos(lean)], TL = len(182, 176);
    const hip = [0, hipY], che = [hip[0] + sp[0] * TL, hip[1] + sp[1] * TL], sho = [hip[0] + sp[0] * (TL - 12), hip[1] + sp[1] * (TL - 12)], head = [che[0] + len(62, 10), che[1] - len(34, 92)];
    const leg = (p) => { const a = Math.sin(p) * len(0.42, 0.46) + len(0.32, 0), k = Math.max(0, Math.sin(p + 1.9)) * 0.75 + len(0.42, 0.05), kn = [hip[0] + Math.sin(a) * TH, hip[1] + Math.cos(a) * TH], an = [kn[0] + Math.sin(a - k) * SH, kn[1] + Math.cos(a - k) * SH]; return [hip, kn, an]; };
    const arm = (p) => { const a = -Math.sin(p) * 0.5 + len(0.2, 0), U1 = len(128, 104), L1 = len(130, 98), el = [sho[0] + Math.sin(a) * U1, sho[1] + Math.cos(a) * U1], b = a + 0.35 + 0.2 * Math.sin(p); return [sho, el, [el[0] + Math.sin(b) * L1, el[1] + Math.cos(b) * L1]]; };
    const rs = { th: len(47, 39), kn: len(33, 27), an: len(22, 18), up: len(38, 27), el: len(29, 21), wr: len(21, 16) };
    const furOn = (caps, seed) => { const f = clamp(1 - m * 1.12); if (f <= 0.02) return; caps.forEach((c) => { c.pal = APE; c.n = Math.round((Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) + c.a[2] + c.b[2]) * (c.a[2] + c.b[2]) / 15 * f); }); L.fur(ctx, caps, { base: false, len: 26, lw: 2.8, seed, t, rim: '#C9D8FF', alpha: Math.min(1, f * 2.5) }); };
    const legD = (p, c, sd) => { const [h, k, a] = leg(p); const ft = [a[0] + len(40, 38), a[1] + 8]; L.limb(ctx, a[0] - 6, a[1] + 6, len(17, 15), ft[0], ft[1], len(14, 11), q > 0.5 ? (sd < 205 ? ['#4A4A78', '#33335E', '#1E1E40'] : ['#FF9A86', RED, '#8E241C']) : c); L.limb(ctx, k[0], k[1], rs.kn, a[0], a[1], rs.an, c); L.limb(ctx, h[0], h[1], rs.th, k[0], k[1], rs.kn, c); furOn([cap(...h, rs.th, ...k, rs.kn), cap(...k, rs.kn, ...a, rs.an)], sd); if (q > 0) { ctx.save(); ctx.globalAlpha *= q; const pc = sd < 205 ? ['#3E5290', '#2C3C72', '#1A2450'] : ['#7F9BE0', '#4C66B4', '#2C3C7A']; L.limb(ctx, k[0], k[1], rs.kn + 5, lerp(k[0], a[0], 0.8), lerp(k[1], a[1], 0.8), rs.an + 9, pc); L.limb(ctx, h[0], h[1], rs.th + 5, k[0], k[1], rs.kn + 6, pc); ctx.restore(); } };
    const armD = (p, c, sd) => { const [s0, e, w] = arm(p); L.limb(ctx, e[0], e[1], rs.el, w[0], w[1], rs.wr, c); L.limb(ctx, w[0], w[1], rs.wr + 3, w[0] + 9, w[1] + 24, rs.wr - 2, c); L.limb(ctx, s0[0], s0[1], rs.up, e[0], e[1], rs.el, c); furOn([cap(...s0, rs.up, ...e, rs.el), cap(...e, rs.el, ...w, rs.wr)], sd); if (q > 0) { ctx.save(); ctx.globalAlpha *= q; L.limb(ctx, s0[0], s0[1], rs.up + 7, lerp(s0[0], e[0], 0.62), lerp(s0[1], e[1], 0.62), rs.el + 9, sd < 215 ? SHIRT.map((v) => L.mix(v, '#1A1E50', 0.4)) : SHIRT); ctx.restore(); } return w; };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(6,8,32,0.5)'; ctx.beginPath(); ctx.ellipse(0, 8, 150, 18, 0, 0, TAU); ctx.fill();
    armD(ph + Math.PI, far, 210); legD(ph + Math.PI, far, 200);
    L.limb(ctx, che[0], che[1] + 10, len(44, 21), head[0] - 4, head[1] + 20, len(40, 21), col); L.limb(ctx, hip[0], hip[1] - 6, len(62, 47), che[0], che[1] + len(20, 26), len(76, 57), col); furOn([cap(hip[0], hip[1] - 6, 62, che[0], che[1] + 20, 76), cap(che[0], che[1], 48, head[0] - 14, head[1] + 14, 44)], 220);
    if (q > 0) { ctx.save(); ctx.globalAlpha *= q; L.limb(ctx, hip[0], hip[1] + 6, 50, che[0], che[1] + 26, 61, SHIRT, { tex: 'grain' }); ctx.restore(); }
    legD(ph, col, 206);
    if (q > 0) { ctx.save(); ctx.globalAlpha *= q; L.limb(ctx, hip[0], hip[1] - 10, 52, che[0], che[1] + 26, 61, SHIRT, { tex: 'grain' }); ctx.restore(); }
    // head: the muzzle shrinks, the forehead grows
    ctx.save(); ctx.translate(...head); const mz = 1 - m;
    L.solid(ctx, L.ell(-24 * m, len(2, -6), len(50, 56), len(48, 60)), { fill: L.rad(ctx, -20, -26, 110, [col[0], col[1], col[2]]) }); furOn([cap(-14, -8, 48, 8, -6, 46)], 230);
    L.solid(ctx, [[8, -40 + 12 * mz], [34 + 14 * mz, -26 + 8 * mz], [38 + 8 * mz, -8], [48 + 18 * mz, 6 + 6 * mz], [40 + 38 * mz, 20 + 4 * mz], [36 + 40 * mz, 36], [22 + 24 * mz, 52], [-6, 46], [-8, 0]], { fill: L.grad(ctx, 0, -30, 40, 60, col), shade: [col[2], 16, 0.4] });
    if (m > 0.45) { const hq = clamp((m - 0.45) * 3); ctx.save(); ctx.globalAlpha *= hq; L.solid(ctx, [[-40, 44], [-76, 10], [-84, -34], [-54, -70], [0, -76], [40, -54], [34, -34], [-6, -36], [-26, -6], [-28, 26]], { fill: L.grad(ctx, -80, -70, 40, 30, ['#8A5640', HAIRC, '#2A1612']), shade: ['#1E0E0A', 14, 0.5] }); ctx.restore(); }
    L.solid(ctx, L.ell(-22 * m - 6 * mz, 6, 11, 15), { fill: col[1], shade: [col[2], 8, 0.6] }); L.solid(ctx, L.ell(24 + 6 * mz, -9 + 3 * mz, 6, 8), { fill: '#FFFDF8' }); dot(ctx, 27 + 6 * mz, -8 + 3 * mz, 4.4, '#1B0E0A');
    ctx.strokeStyle = m > 0.5 ? HAIRC : APE[1]; ctx.lineWidth = len(9, 5); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(12, -24 + 4 * mz); ctx.lineTo(36 + 10 * mz, -23 + 6 * mz); ctx.stroke(); ctx.strokeStyle = 'rgba(80,30,26,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20 + 20 * mz, 34); ctx.lineTo(37 + 36 * mz, 31); ctx.stroke(); ctx.restore();
    const w = armD(ph, col, 216); ctx.restore(); return [x + w[0] * s, y + w[1] * s];
  }
  function sceneLeft(ctx, t) {
    const P = S.left, t0 = S.SCENES[8].t0, m = io(clamp((t - P.lose) / (P.human - P.lose + 0.5))), run = lerp(0, W * 2 + 60, m) + (t - t0) * 60, lens = tw(t, P.bumps, 0.45, back), lk = clamp(lens), ph = (t - t0) * 5.6;
    ctx.save(); ctx.translate(-Math.min(run, PANO - W - 40), 0); L.layer(ctx, 'pano', pano, { w: PANO, blur: 1.5 });
    const fx = 1660, fl = 1 + 0.12 * Math.sin(t * 19) + 0.08 * Math.sin(t * 31); L.glow(ctx, fx, 1130, 260 * fl, '#FF9A4A', 0.8); for (const [r, c] of [[1, '#FF6A3A'], [0.66, '#FFB347'], [0.36, '#FFF0B0']]) L.solid(ctx, [[fx - 38 * r, 1180], [fx - 44 * r, 1130], [fx - 8 + Math.sin(t * 13) * 10, 1180 - 150 * r * fl], [fx + 42 * r, 1130], [fx + 36 * r, 1180]], { fill: c }); ctx.restore();
    const px = lerp(500, 330, lk), hand = walker(ctx, px, GROUND + 6, lerp(1.06, 1.02, m), m, t, ph);
    // shed fur blows away behind
    const shed = Math.sin(clamp((t - P.lose) / (P.human - P.lose + 0.7)) * Math.PI); if (shed > 0.02) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 70; i++) { const u = (t * 0.9 + H2(103, i)) % 1, x = px - 20 - u * 460 - H2(104, i) * 60, y = 760 + H2(105, i) * 340 + Math.sin(u * 7 + i) * 34 + u * 60, a = u * 9 + i; ctx.globalAlpha = shed * (1 - u) * Math.min(1, u * 8); ctx.strokeStyle = APE[2 + (i % 4)]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14 - 8, x + Math.cos(a) * 28, y + Math.sin(a) * 28); ctx.stroke(); } ctx.restore(); }
    L.glow(ctx, 900, 800, 600, '#7F9BFF', 0.18); L.dust(ctx, t, { col: '#FFE9B0', al: 0.6 });
    if (lk > 0.01) { // the bumps are still there, but hardly any hair holds the warm air
      const lx = 770, ly = 760, R = 215, c = twitch(t, P.bumps + 0.35);
      ctx.save(); ctx.strokeStyle = 'rgba(232,236,255,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); const a = [hand[0] - 8, hand[1] - 46]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lx - R * 0.72 * lk, ly + R * 0.72 * lk); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(lx, ly); ctx.scale(lens, lens); L.solid(ctx, L.ell(0, 0, R + 18), { fill: L.grad(ctx, -R, -R, R, R, ['#F4F7FF', '#A9B8E6', '#4C5A9E']), drop: [10, 20, 40, 'rgba(0,0,0,0.55)'] }); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip(); ctx.fillStyle = L.grad(ctx, 0, -R, 0, R, ['#1B2768', '#5A6AC0']); ctx.fillRect(-R, -R, R * 2, R * 2);
      L.skin(ctx, t, { S: 40, x0: -260, x1: 260, u: 0.6, bottom: 330, back: 80, rows: 2, dep: 0.9, wave: () => c, units: [{ x: -90, c }, { x: 100, c }], unit: { len: 105, glow: 0.6 * Math.exp(-Math.max(0, t - P.bumps - 0.35) * 1.5) * (c > 0 ? 1 : 0) } });
      const e = tw(t, P.bumps + 0.8, 0.4); for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1, x = -150 + i * 76, y = -20 - u * 170; ctx.save(); ctx.globalAlpha *= e * Math.sin(u * Math.PI); ctx.strokeStyle = '#FF9A5A'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 18, y - 16, x - 18, y - 32, x, y - 50); ctx.stroke(); arrowHead(ctx, x, y - 64, -Math.PI / 2, 24, '#FF9A5A'); ctx.restore(); }
      ctx.fillStyle = L.grad(ctx, -R, -R, R * 0.2, R * 0.2, [[0, 'rgba(255,255,255,0.4)'], [0.45, 'rgba(255,255,255,0.05)'], [0.5, 'rgba(255,255,255,0)']]); ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore();
    }
    veil(ctx, true);
    L.tag(ctx, 'lots of fur', 230, 560, { tech: true, size: 40, k: tw(t, P.ape - 0.2, 0.3) * (1 - tw(t, P.lose + 0.7, 0.3)) });
    L.tag(ctx, 'little fur', 230, 545, { tech: true, size: 40, k: tw(t, P.human, 0.3) });
    L.tag(ctx, 'bumps stay, warmth escapes', 700, 1062, { tech: true, col: '#FFB58A', size: 36, k: tw(t, P.bumps + 0.7, 0.35) });
    // time line: from long ago to today
    const n = tw(t, P.note, 0.4), al = 1 - n; if (al > 0.01) { ctx.save(); ctx.globalAlpha *= al * tw(t, t0 + 0.2, 0.3); box(ctx, 90, 1196, 900, 84, 22, { fill: 'rgba(11,17,54,0.9)', stroke: 'rgba(232,236,255,0.35)', lw: 3 }); mono(ctx, 'long ago', 120, 1250, { size: 32, color: BP.line }); mono(ctx, 'today', 960, 1250, { size: 32, color: BP.line, align: 'right' }); ctx.fillStyle = 'rgba(232,236,255,0.3)'; ctx.fillRect(300, 1235, 540, 6); ctx.fillStyle = YEL; ctx.fillRect(300, 1235, 540 * m, 6); L.glow(ctx, 300 + 540 * m, 1238, 50, YEL, 0.9); dot(ctx, 300 + 540 * m, 1238, 13, '#FFF6D8', YEL, 5); ctx.restore(); }
    L.tag(ctx, 'a leftover reflex', 540, 1256, { tech: true, col: YEL, size: 48, k: n });
  }

  // ======================= 10: next: hiccups (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next, last = X.dots.filter((d) => t > d).pop(), a = last === undefined ? 9 : t - last, j = a < 0.07 ? a / 0.07 : Math.exp(-(a - 0.07) * 7) * Math.cos((a - 0.07) * 16), k = tw(t, X.pop, 0.5, back), open = a < 0.4, s = 0.98;
    // slow breathing between the jerks
    const br = Math.sin(t * 2.1) * 0.5 + 0.5, dome = lerp(20, 46, br) + j * 70;
    L.cam(ctx, t, { z: 1 + 0.03 * Math.abs(j), fy: 1000, sy: 1000, drift: 3 }, (cx) => {
      L.layer(cx, 'study', study, { blur: 5, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1180, 380, t, { a0: 1.9, a1: 2.7, al: 0.28 });
      bust(cx, { x: 500, y: 1066 - Math.max(0, j) * 26, s, t, ink: SB.ink, eyes: open ? 'wide' : 'open', mouth: open ? 'o' : 'smile', brow: open ? 0.6 : 0, lift: Math.max(0, j) * 14, blush: 0.35, inside: (c) => {
        if (k <= 0.01) return; c.save(); c.globalAlpha *= clamp(k); c.beginPath(); c.roundRect(-172, -150, 344, 420, 90); c.fillStyle = L.rad(c, 0, 0, 330, ['#8E3E48', '#5A2436', '#341626']); c.fill(); c.strokeStyle = '#FFF1D8'; c.lineWidth = 9; c.stroke(); c.clip();
        const bot = 96 + dome * 0.5, sw = 1 + 0.05 * br - 0.06 * Math.max(0, j);
        c.strokeStyle = '#F6D2C2'; c.lineWidth = 24; c.beginPath(); c.moveTo(0, -170); c.lineTo(0, -66); c.stroke(); c.strokeStyle = 'rgba(150,70,70,0.6)'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-12, -150 + i * 13); c.lineTo(12, -150 + i * 13); c.stroke(); }
        for (const d of [-1, 1]) { c.save(); c.scale(d * sw, 1); L.solid(c, [[20, -50], [44, -116], [92, -124], [136, -60], [154, 30], [148, bot], [86, bot - 40], [26, bot - 20], [22, 20]], { fill: L.rad(c, 60, -60, 230, ['#FFC4BC', '#EE8D8C', '#B0505E']), tex: 'skin', ta: 0.22, ts: 0.5, shade: ['#7A2A42', 40, 0.5], lit: ['#FFE9E2', 16, 0.5] }); c.strokeStyle = 'rgba(255,226,214,0.75)'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, -66); c.quadraticCurveTo(40, -50, 70, -10); c.stroke(); c.lineWidth = 4; for (const [x, y, x2, y2] of [[48, -40, 96, -66], [70, -10, 118, -10], [70, -10, 84, 44], [96, -10, 124, 40]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } c.restore(); }
        L.solid(c, [[4, -20], [44, -36], [66, 0], [40, 46], [4, 50], [-22, 14]], { fill: L.rad(c, 10, -14, 90, ['#FF8A7A', '#D43E3A', '#7E1C24']), lit: ['#FFD0C4', 8, 0.5] });
        // the diaphragm: a muscle dome under the lungs
        const dm = []; for (let i = 0; i <= 12; i++) { const u = i / 12; dm.push([-180 + 360 * u, 150 - Math.sin(u * Math.PI) * (104 - dome)]); } const lo = dm.map(([x, y]) => [x, y + 32]).reverse();
        if (open) L.glow(c, 0, 90 + dome, 260, '#FF6A4A', 0.9 * Math.exp(-a * 3)); L.solid(c, [...dm, ...lo], { fill: L.grad(c, 0, 40, 0, 190, ['#FF9A80', '#E0443A', '#8E1F24']), shade: ['#5E0F14', 14, 0.5], lit: ['#FFE0D2', 8, 0.6] }); c.strokeStyle = 'rgba(255,206,190,0.6)'; c.lineWidth = 2.5; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 26, 158 - Math.cos(i / 6.6 * 1.4) * (100 - dome)); c.lineTo(i * 28, 186 - Math.cos(i / 6.6 * 1.4) * (100 - dome)); c.stroke(); }
        L.solid(c, [[40, 150], [110, 150], [130, 220], [60, 280], [-20, 260], [0, 220], [50, 210]], { fill: L.grad(c, 0, 150, 60, 280, ['#F2B27A', '#B5683E']), shade: ['#6E3418', 20, 0.5] }); c.restore();
      } });
      L.layer(cx, 'desk10', (c) => desk(c, 1330), { x: -40, w: W + 80, y: 0, h: H + 60 });
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      X.dots.forEach((d, i) => { const q = tw(t, d, 0.22, back), out = clamp((t - d - 0.55) / 0.3); if (q <= 0.01 || out >= 1) return; const x = i % 2 ? 800 : 780, y = 700 - (i % 2) * 40 - (t - d) * 40; cx.save(); cx.globalAlpha *= 1 - out; cx.translate(x, y); cx.rotate(i % 2 ? 0.1 : -0.08); cx.scale(q, q); L.solid(cx, [[-130, -58], [0, -76], [130, -58], [146, 0], [126, 56], [0, 74], [-70, 62], [-134, 104], [-118, 44], [-146, 0]], { fill: '#FFFDF6', ink: SB.ink, lw: 5, drop: [8, 14, 24, 'rgba(60,30,0,0.35)'] }); mono(cx, 'hic!', 0, 24, { size: 76, color: RED, align: 'center' }); cx.restore(); });
      L.tag(cx, 'diaphragm', 900, 1030, { col: RED, size: 40, k: tw(t, X.pop + 0.5, 0.35), to: [590, 1066 + (84 + dome * 0.6) * s] });
    });
    veil(ctx, false);
    const f = tw(t, X.follow, 0.4, back);
    if (f > 0.001) { const pu = 1 + 0.025 * Math.sin((t - X.follow) * 7); ctx.save(); ctx.translate(500, 1222); ctx.scale(f * pu, f * pu); L.solid(ctx, L.rr(-300, -54, 600, 108, 54), { fill: L.grad(ctx, 0, -54, 0, 54, ['#FF8068', RED, '#B8321F']), ink: SB.ink, lw: 5, drop: [6, 16, 28, 'rgba(60,20,0,0.5)'], lit: ['#FFD9CC', 12, 0.6] }); mono(ctx, 'follow for part 18', 0, 15, { size: 46, color: '#FFFDF6', align: 'center' }); ctx.restore(); }
    const wave = t > X.follow; mascot(ctx, { eyes: 'happy', armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, mouth: 'smile', x: 965, y: 1352 - Math.max(0, j) * 14 });
  }

  const DRAW = { cold: sceneCold, bump: sceneBump, pili: scenePili, auto: sceneAuto, why: sceneWhy, fur: sceneFur, big: sceneBig, song: sceneSong, left: sceneLeft, next: sceneNext };
  const SUBS = {};
  function drawScene(ctx, sc, t) { ctx.save(); DRAW[sc.id](ctx, t); ctx.restore(); chrome(ctx, sc, t); }

  // CAPTIONS: big word-by-word subtitles of the voice (many watch muted). Times come from caps.js
  // (node engine/tools/caps.js writes it from the vo/*.wav files), otherwise estimated from the line length.
  function captionLines() {
    if (SUBS.list) return SUBS.list;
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
    return (SUBS.list = out);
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
      L.initTextures();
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
