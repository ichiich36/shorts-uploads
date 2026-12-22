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
  const sunRoom = (cx) => { stripes(cx); windowFrame(cx, 640, 420, 380, 420, (c) => { c.fillStyle = L.grad(c, 0, 420, 0, 840, ['#BFE0F2', '#EAF4E8', '#CFE6B8']); c.fillRect(600, 400, 460, 460); for (const [x, y, r] of [[700, 790, 90], [850, 800, 120], [980, 770, 80]]) L.solid(c, L.ell(x, y, r), { fill: L.rad(c, x - 30, y - 40, r * 1.6, ['#CFE8A8', '#8FBF6E', '#5C8F4C']) }); }); };
  const mascot = (ctx, o = {}) => Ch.claude(ctx, { look: -0.6, lookY: -0.4, armL: 0.3, armR: 0.3, blush: 0.5, ...o, x: o.x ?? 905, y: o.y ?? 1462, s: o.s ?? 0.4 });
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

  // ---------- part 18: the chest window (lungs, heart, diaphragm, stomach), drawn in bust coordinates ----------
  // dome: 0 = high relaxed dome, larger = flatter (pulled down). j = jerk (-1..1). k = window opacity. glowD = diaphragm glow
  function chest(c, { k = 1, dome = 30, j = 0, glowD = 0, air = 0, t = 0, stomach = 1, nerve = 0 } = {}) {
    if (k <= 0.01) return; c.save(); c.globalAlpha *= clamp(k); c.beginPath(); c.roundRect(-172, -150, 344, 440, 90); c.fillStyle = L.rad(c, 0, 0, 330, ['#8E3E48', '#5A2436', '#341626']); c.fill(); c.strokeStyle = '#FFF1D8'; c.lineWidth = 9; c.stroke(); c.clip();
    // ribs in the back
    c.strokeStyle = 'rgba(255,230,210,0.18)'; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 10, -110 + i * 38); c.quadraticCurveTo(d * 150, -120 + i * 40, d * 170, -60 + i * 40); c.stroke(); }
    const bot = 96 + dome * 0.5, sw = 1 + 0.004 * (dome - 30) - 0.05 * Math.min(0, j);
    // windpipe with rings
    c.strokeStyle = '#F6D2C2'; c.lineWidth = 26; c.beginPath(); c.moveTo(0, -170); c.lineTo(0, -66); c.stroke(); c.strokeStyle = 'rgba(150,70,70,0.6)'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-13, -150 + i * 13); c.lineTo(13, -150 + i * 13); c.stroke(); }
    if (air > 0.01) for (let i = 0; i < 6; i++) { const u = ((t * 2.4 + i / 6) % 1); c.save(); c.globalAlpha *= air * Math.sin(u * Math.PI); c.fillStyle = '#DDF2FF'; c.beginPath(); c.arc(Math.sin(i * 2.1) * 5, -170 + u * 150, 7, 0, TAU); c.fill(); c.restore(); }
    for (const d of [-1, 1]) { c.save(); c.scale(d * sw, 1); L.solid(c, [[20, -50], [44, -116], [92, -124], [136, -60], [154, 30], [148, bot], [86, bot - 40], [26, bot - 20], [22, 20]], { fill: L.rad(c, 60, -60, 230, ['#FFC4BC', '#EE8D8C', '#B0505E']), tex: 'skin', ta: 0.22, ts: 0.5, shade: ['#7A2A42', 40, 0.5], lit: ['#FFE9E2', 16, 0.5] }); c.strokeStyle = 'rgba(255,226,214,0.75)'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, -66); c.quadraticCurveTo(40, -50, 70, -10); c.stroke(); c.lineWidth = 4; for (const [x, y, x2, y2] of [[48, -40, 96, -66], [70, -10, 118, -10], [70, -10, 84, 44], [96, -10, 124, 40]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } c.restore(); }
    const beat = Math.exp(-((t * 1.2) % 1) * 5); L.solid(c, [[4, -20], [44, -36], [66, 0], [40, 46], [4, 50], [-22, 14]].map(([x, y]) => [x * (1 + 0.04 * beat), y * (1 + 0.04 * beat)]), { fill: L.rad(c, 10, -14, 90, ['#FF8A7A', '#D43E3A', '#7E1C24']), lit: ['#FFD0C4', 8, 0.5] });
    // the diaphragm: a muscle dome under the lungs
    const dm = []; for (let i = 0; i <= 12; i++) { const u = i / 12; dm.push([-180 + 360 * u, 150 - Math.sin(u * Math.PI) * (104 - dome)]); } const lo = dm.map(([x, y]) => [x, y + 32]).reverse();
    if (glowD > 0.01) L.glow(c, 0, 90 + dome, 280, '#FF6A4A', glowD);
    L.solid(c, [...dm, ...lo], { fill: L.grad(c, 0, 40, 0, 190, ['#FF9A80', '#E0443A', '#8E1F24']), shade: ['#5E0F14', 14, 0.5], lit: ['#FFE0D2', 8, 0.6] }); c.strokeStyle = 'rgba(255,206,190,0.6)'; c.lineWidth = 2.5; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 26, 158 - Math.cos(i / 6.6 * 1.4) * (100 - dome)); c.lineTo(i * 28, 186 - Math.cos(i / 6.6 * 1.4) * (100 - dome)); c.stroke(); }
    if (stomach) L.solid(c, [[40, 156 + dome * 0.3], [118, 160 + dome * 0.3], [136, 236], [66, 292], [-20, 274], [0, 232], [50, 220]], { fill: L.grad(c, 0, 150, 60, 280, ['#F2B27A', '#B5683E']), shade: ['#6E3418', 20, 0.5] });
    if (nerve > 0.01) { c.save(); c.globalAlpha *= nerve; c.strokeStyle = '#FFC46B'; c.lineWidth = 6; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 30, -170); c.quadraticCurveTo(d * 70, -20, d * 96, 120 + dome * 0.4); c.stroke(); } c.restore(); }
    c.restore();
  }
  const jerkAt = (t, list) => { const last = list.filter((d) => t > d).pop(), a = last === undefined ? 9 : t - last; return { a, j: a < 0.07 ? a / 0.07 : Math.exp(-(a - 0.07) * 7) * Math.cos((a - 0.07) * 16) }; };
  function hicBubble(cx, x, y, q, out, rot = 0, txt = 'hic!') { if (q <= 0.01 || out >= 1) return; cx.save(); cx.globalAlpha *= 1 - out; cx.translate(x, y); cx.rotate(rot); cx.scale(q, q); L.solid(cx, [[-130, -58], [0, -76], [130, -58], [146, 0], [126, 56], [0, 74], [-70, 62], [-134, 104], [-118, 44], [-146, 0]], { fill: '#FFFDF6', ink: SB.ink, lw: 5, drop: [8, 14, 24, 'rgba(60,30,0,0.35)'] }); mono(cx, txt, 0, 24, { size: 76, color: RED, align: 'center' }); cx.restore(); }
  const BX = 540, BY = 1000, BS = 0.85;       // where the person stands in the chest scenes: window centre ~ y 1050, diaphragm ~ y 1130
  const chestPt = (x, y, bx = BX, by = BY, s = BS) => [bx + x * s, by + y * s];
  const NAVYDESK = ['#4A5AA0', '#2A3672', '#10183A'];
  const fg = (cx, tech, y = 1290) => L.layer(cx, 'fg' + (tech ? 'n' : 'w') + y, (c) => desk(c, y, tech ? NAVYDESK : undefined), { x: -40, w: W + 80, y: 0, h: H + 60 });

  // ======================= 1: hiccups (tech) =======================
  function sceneHic(ctx, t) {
    const P = S.hic, { a, j } = jerkAt(t, P.jerks), open = a < 0.4, br = Math.sin(t * 2.1) * 0.5 + 0.5;
    L.cam(ctx, t, { z: 1.02 + 0.03 * Math.abs(j), fy: 1000, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'street18', street, { blur: 6, x: -90, y: -90, w: W + 180, h: H + 180 }); L.snow(cx, t, { n: 50, seed: 4, al: 0.5 });
      bust(cx, { x: BX, y: 1130 - Math.max(0, j) * 26, s: BS, t, eyes: open ? 'wide' : 'open', mouth: open ? 'o' : 'flat', brow: open ? 0.7 : 0.2, lift: Math.max(0, j) * 14, blush: 0.4, inside: (c) => chest(c, { dome: lerp(24, 40, br) + j * 70, j, glowD: open ? 0.9 * Math.exp(-a * 3) : 0, t }) });
      L.glow(cx, 860, 900, 420, '#FFC766', 0.22);
      P.jerks.forEach((d, i) => { if (i === 0) return; hicBubble(cx, i % 2 ? 850 : 230, 860 - (t - d) * 40, tw(t, d, 0.22, back), clamp((t - d - 0.6) / 0.3), i % 2 ? 0.1 : -0.1); });
      L.tag(cx, 'diaphragm', 860, 1190, { tech: true, col: '#FF8A7A', size: 38, k: tw(t, P.twitch - 0.6, 0.35), to: chestPt(60, 160, BX, 1130) }); fg(cx, true, 1420);
    });
    veil(ctx, true);
    const n = lerp(4, 60, tw(t, 0.05, P.num - 0.05, ease.outCubic)); counter(ctx, `${Math.round(n)}×`, 1, 'jerks per minute, up to', 580);
    L.tag(ctx, 'it twitches on its own', 540, 700, { tech: true, col: YEL, size: 40, k: tw(t, P.twitch, 0.35) });
  }

  // ======================= 2: the diaphragm (story) =======================
  function sceneDome(ctx, t) {
    const P = S.dome, ph = (t - P.show) * 1.05, br = t < P.dome ? 0 : 0.5 - 0.5 * Math.cos(ph * 2.2), dome = lerp(18, 72, br), win = tw(t, P.show - 0.5, 0.6, back);
    L.cam(ctx, t, { z: lerp(1, 1.18, tw(t, P.name - 0.4, 1.2)), fx: 540, fy: lerp(1000, 1080, tw(t, P.name - 0.4, 1.2)), sx: 540, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'sunRoom18', sunRoom, { blur: 8, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1130, 330, t, { a0: 1.75, a1: 2.6, al: 0.3 });
      bust(cx, { x: BX, y: BY, s: BS, t, ink: SB.ink, eyes: br > 0.6 ? 'shut' : 'open', mouth: 'smile', blush: 0.3, lift: br * 6, inside: (c) => chest(c, { k: win, dome, t, air: t > P.dome ? Math.max(0, Math.sin(ph * 2.2)) : 0, glowD: 0.35 * tw(t, P.name, 0.4) * (1 - tw(t, P.dome, 0.6)) }) }); fg(cx, false);
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      const dy = 150 - (104 - dome); const ar = tw(t, P.pull, 0.35) * (t > P.pull ? Math.max(0, Math.sin(ph * 2.2)) : 0);
      if (ar > 0.01) for (const x of [-90, 90]) { const [px, py] = chestPt(x, dy + 10); cx.save(); cx.globalAlpha *= ar; arrowHead(cx, px, py + 50, Math.PI / 2, 36, RED); cx.restore(); }
      L.tag(cx, 'diaphragm', 850, 1250, { col: RED, size: 40, k: tw(t, P.name, 0.35), to: chestPt(80, dy + 14) });
      L.tag(cx, 'a dome of muscle', 270, 1250, { size: 36, k: tw(t, P.dome, 0.35), to: chestPt(-60, dy + 6) });
      L.tag(cx, 'lungs fill', 230, 760, { size: 36, k: tw(t, P.breathe, 0.35), to: chestPt(-100, -40) });
    });
    veil(ctx, false);
    L.tag(ctx, 'breathe in = dome pulls down', 540, 560, { col: RED, size: 40, k: tw(t, P.pull + 0.3, 0.4) });
    mascot(ctx, { eyes: 'focus', x: 965, y: 1180 });
  }

  // ======================= 3: a sudden spasm (tech) =======================
  function sceneSpasm(ctx, t) {
    const P = S.spasm, { a, j } = jerkAt(t, [P.jerk, P.jerk2]), hit = a < 0.5, gulp = tw(t, P.gulp - 0.2, 0.3) * (1 - tw(t, P.fast + 0.8, 0.6));
    L.layer(ctx, 'navy', navyBase); L.rays(ctx, 200, 200, t, { col: '#8FA8FF', al: 0.22, a0: 0.7, a1: 1.5 });
    L.cam(ctx, t, { fx: 540, fy: 1080, sx: 540, sy: 900, z: 1.9 + 0.08 * Math.abs(j), drift: 3 }, (cx) => {
      bust(cx, { x: BX, y: BY, s: BS, t, eyes: hit ? 'wide' : 'open', mouth: hit ? 'o' : 'flat', inside: (c) => chest(c, { dome: 26 + j * 80, j, glowD: hit ? 1.0 * Math.exp(-a * 2.5) : 0.1, t, air: Math.max(gulp, hit ? 1 - a * 2 : 0) }) });
    });
    // shock lines when it jerks
    if (hit) { ctx.save(); ctx.globalAlpha *= Math.exp(-a * 4); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, r0 = 330 + a * 200; ctx.beginPath(); ctx.moveTo(540 + Math.cos(an) * r0, 1080 + Math.sin(an) * r0 * 0.7); ctx.lineTo(540 + Math.cos(an) * (r0 + 70), 1080 + Math.sin(an) * (r0 + 70) * 0.7); ctx.stroke(); } ctx.restore(); }
    L.dust(ctx, t, { col: '#A9BDFF', al: 0.6 }); veil(ctx, true);
    L.tag(ctx, 'sudden spasm', 540, 600, { tech: true, col: '#FF8A7A', size: 46, k: tw(t, P.jerk, 0.3) });
    L.tag(ctx, 'air rushes in', 300, 720, { tech: true, col: ICE, size: 40, k: gulp, to: [540, 820] });
    L.tag(ctx, 'hard and fast', 780, 1240, { tech: true, col: YEL, size: 38, k: tw(t, P.fast, 0.35) });
  }

  // ======================= 4: vocal cords snap (story) =======================
  // the airway seen from above, like a tiny camera in the throat
  function throat(cx, x, y, R, close, t, flash) {
    cx.save(); cx.translate(x, y);
    L.solid(cx, L.ell(0, 0, R + 26), { fill: L.grad(cx, -R, -R, R, R, ['#E8E3D8', '#9A9488', '#4A463E']), ink: SB.ink, lw: 5, drop: [14, 20, 34, 'rgba(50,20,0,0.45)'] });
    cx.beginPath(); cx.arc(0, 0, R, 0, TAU); cx.clip();
    cx.fillStyle = L.rad(cx, 0, 0, R, ['#F4A79C', '#D86C6E', '#7A2838']); cx.fillRect(-R, -R, 2 * R, 2 * R); L.tex(cx, 'skin', 0.15, { s: 0.6 });
    // airway opening between the cords (a V): wide open -> closed
    const op = (1 - close) * 0.42 + 0.02, h = R * 0.78;
    cx.fillStyle = L.rad(cx, 0, 30, R * 0.7, ['#0A0306', '#2A0B12', '#5A1E28']); cx.beginPath(); cx.moveTo(0, -h); cx.lineTo(Math.sin(op) * h * 1.6, h * 0.9); cx.quadraticCurveTo(0, h * 1.05, -Math.sin(op) * h * 1.6, h * 0.9); cx.closePath(); cx.fill();
    // the two vocal cords: white-pink bands along the edges of the V
    for (const d of [-1, 1]) L.solid(cx, [[0, -h], [d * (Math.sin(op) * h * 1.6 + 8), h * 0.9], [d * (Math.sin(op) * h * 1.6 + 48), h * 0.86], [d * 30, -h * 0.9]], { fill: L.grad(cx, d * 10, -h, d * 60, h, ['#FFF6F0', '#F6D3CF', '#D9A1A0']), lit: ['#FFFFFF', 6, 0.6], shade: ['#A8606A', 10, 0.5] });
    // epiglottis at the front, ring of tissue at the back
    L.solid(cx, L.ell(0, -h - 30, 120, 46), { fill: L.grad(cx, 0, -h - 70, 0, -h + 10, ['#F7B8AA', '#D7786E']), shade: ['#8A3A40', 14, 0.5] });
    for (const d of [-1, 1]) L.solid(cx, L.ell(d * 70, h + 40, 70, 48, d * 0.3), { fill: L.rad(cx, d * 70, h + 20, 80, ['#F7B8AA', '#C9606A']) });
    if (flash > 0.01) L.glow(cx, 0, 0, R, '#FFE08A', flash);
    cx.fillStyle = L.grad(cx, -R, -R, R * 0.2, R * 0.2, [[0, 'rgba(255,255,255,0.5)'], [0.45, 'rgba(255,255,255,0.06)'], [0.5, 'rgba(255,255,255,0)']]); cx.fillRect(-R, -R, 2 * R, 2 * R);
    cx.restore();
  }
  function sceneSnap(ctx, t) {
    const P = S.snap, ms = clamp((t - P.timer) / (P.slam - P.timer)), close = tw(t, P.slam - 0.06, 0.08) * (1 - tw(t, P.slam + 0.9, 0.5)) + tw(t, P.hic - 0.05, 0.06) * (1 - tw(t, P.hic + 0.35, 0.3)) + tw(t, P.hic2 - 0.05, 0.06) * (1 - tw(t, P.hic2 + 0.35, 0.3)), fl = Math.exp(-Math.max(0, t - P.slam) * 3) * (t > P.slam ? 1 : 0);
    L.cam(ctx, t, { z: 1 + 0.04 * close, fy: 1000, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'study18', study, { blur: 6, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1180, 380, t, { a0: 1.9, a1: 2.7, al: 0.28 });
      throat(cx, 520, 930, 300, clamp(close), t, fl * 0.7);
      // small side view: where the camera looks
      cx.save(); cx.translate(190, 1170); cx.scale(0.42, 0.42); L.solid(cx, L.ell(0, 0, 190), { fill: '#FFFDF6', ink: SB.ink, lw: 8 }); L.solid(cx, [[-60, -120], [60, -120], [50, 150], [-50, 150]], { fill: L.grad(cx, -60, 0, 60, 0, ['#F6D2C2', '#D9A08A']), ink: SB.ink, lw: 6 }); cx.strokeStyle = RED; cx.lineWidth = 14; cx.beginPath(); cx.moveTo(-50, 10 - close * 0); cx.lineTo(-6 + 0 * close, 10); cx.moveTo(50, 10); cx.lineTo(6, 10); cx.stroke(); mono(cx, 'throat', 0, -140, { size: 48, color: SB.ink, align: 'center' }); cx.restore();
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      [P.slam, P.hic, P.hic2].forEach((d, i) => hicBubble(cx, i % 2 ? 260 : 820, 640 - (t - d) * 40, tw(t, d, 0.2, back), clamp((t - d - 0.6) / 0.3), i % 2 ? -0.1 : 0.1, i ? 'hic!' : 'snap!'));
      L.tag(cx, 'vocal cords', 860, 1240, { col: RED, size: 38, k: tw(t, P.cords, 0.35), to: [600, 1040] });
    });
    veil(ctx, false);
    // the 35 ms timer
    const tk = tw(t, P.timer - 0.2, 0.3); if (tk > 0.01) { ctx.save(); ctx.globalAlpha *= tk; box(ctx, 140, 520, 800, 92, 22, { fill: 'rgba(255,253,246,0.95)', stroke: 'rgba(59,42,30,0.5)', lw: 3 }); mono(ctx, 'spasm', 170, 578, { size: 32, color: SB.ink }); mono(ctx, `${Math.round(35 * ms)} ms`, 910, 578, { size: 38, color: RED, align: 'right' }); ctx.fillStyle = 'rgba(59,42,30,0.2)'; ctx.fillRect(320, 560, 420, 8); ctx.fillStyle = RED; ctx.fillRect(320, 560, 420 * ms, 8); dot(ctx, 320 + 420 * ms, 564, 13, '#FFFDF6', RED, 5); ctx.restore(); }
  }

  // ======================= 5: a reflex loop (tech) =======================
  function sceneLoop(ctx, t) {
    const P = S.loop, up = clamp((t - P.up) / (P.stem - P.up)), dn = clamp((t - P.back) / 0.9), stem = tw(t, P.stem - 0.2, 0.3);
    L.layer(ctx, 'navy', navyBase); L.rays(ctx, 200, 200, t, { col: '#8FA8FF', al: 0.22, a0: 0.7, a1: 1.5 });
    const { j } = jerkAt(t, [P.back + 0.9]), hitT = t > P.back + 0.9 && t < P.back + 1.4;
    L.cam(ctx, t, { fx: 540, fy: 900, sx: 540, sy: 900, z: 1.0, drift: 4 }, (cx) => {
      bust(cx, { x: BX, y: BY, s: BS, t, eyes: hitT ? 'wide' : 'open', mouth: hitT ? 'o' : 'flat', inside: (c) => chest(c, { dome: 26 + j * 70, j, t, glowD: hitT ? 0.9 : 0, nerve: tw(t, P.show, 0.5) * 0.5 }) }); fg(cx, true);
      // brainstem inside the head
      const bs = chestPt(18, -350), st = chestPt(70, 250), ch = chestPt(-60, 0), dia = chestPt(-100, 150);
      L.solid(cx, L.ell(bs[0] - 4, bs[1] - 60, 92, 64), { fill: 'rgba(240,160,170,0.35)', ink: 'rgba(255,241,216,0.7)', lw: 4 }); L.solid(cx, L.rr(bs[0] - 14, bs[1] - 20, 28, 70, 12), { fill: L.grad(cx, bs[0] - 14, 0, bs[0] + 14, 0, ['#FFD3CB', '#C86A78']) });
      if (stem > 0.01) L.glow(cx, bs[0], bs[1] + 10, 140, '#FFC46B', stem * (0.6 + 0.4 * Math.sin(t * 9)));
      const path = (pts, f, col) => { if (f <= 0) return; const p = L.path(pts, { closed: false }); cx.save(); cx.lineCap = 'round'; cx.setLineDash([Math.max(1, f * 1400), 4000]); cx.strokeStyle = '#3A1E06'; cx.lineWidth = 16; cx.stroke(p); cx.strokeStyle = col; cx.lineWidth = 9; cx.stroke(p); cx.restore(); const n = pts.length - 1, s2 = f * n, i0 = Math.min(n - 1, Math.floor(s2)); if (f < 1) L.glow(cx, lerp(pts[i0][0], pts[i0 + 1][0], s2 - i0), lerp(pts[i0][1], pts[i0 + 1][1], s2 - i0), 110, '#FFE7A8', 1); };
      path([st, [st[0] + 40, st[1] - 160], [bs[0] + 60, bs[1] + 200], [bs[0] + 10, bs[1] + 40]], up, '#FFC46B');
      path([ch, [ch[0] + 10, ch[1] - 150], [bs[0] - 20, bs[1] + 120], [bs[0] - 6, bs[1] + 40]], clamp(up * 1.15), '#FFC46B');
      path([[bs[0] - 10, bs[1] + 40], [bs[0] - 80, bs[1] + 220], [dia[0] - 20, dia[1] - 200], dia], dn, '#FF8A7A');
      L.tag(cx, 'stomach', 880, 1230, { tech: true, size: 34, k: tw(t, P.up - 0.2, 0.35), to: st });
      L.tag(cx, 'chest', 190, 960, { tech: true, size: 34, k: tw(t, P.up - 0.2, 0.35), to: ch });
      L.tag(cx, 'brainstem', 860, 640, { tech: true, col: YEL, size: 38, k: stem, to: [bs[0] + 10, bs[1]] });
      L.tag(cx, 'fires back', 200, 1240, { tech: true, col: '#FF8A7A', size: 38, k: tw(t, P.back, 0.35), to: dia });
    });
    L.dust(ctx, t, { col: '#A9BDFF', al: 0.6 }); veil(ctx, true);
    L.tag(ctx, 'reflex loop', 540, 600, { tech: true, col: YEL, size: 46, k: tw(t, P.show + 0.3, 0.35) });
  }

  // ======================= 6: common triggers (story) =======================
  const kitchen = (cx) => { stripes(cx, 0.45); windowFrame(cx, 620, 440, 420, 380, (c) => { c.fillStyle = L.grad(c, 0, 440, 0, 820, ['#BFE0F2', '#F4F2DC']); c.fillRect(600, 420, 460, 420); for (const [x, y, r] of [[700, 800, 100], [880, 780, 130], [1020, 810, 90]]) L.solid(c, L.ell(x, y, r), { fill: L.rad(c, x - 30, y - 40, r * 1.6, ['#CFE8A8', '#8FBF6E', '#5C8F4C']) }); }); plant(cx, 110, 900, 0.9); };
  function plate(cx, x, y, r, food) { L.solid(cx, L.ell(x, y, r, r * 0.42), { fill: L.rad(cx, x - r * 0.3, y - r * 0.2, r * 1.3, ['#FFFFFF', '#E9E3D6', '#B9AE98']), ink: 'rgba(59,42,30,0.6)', lw: 4, drop: [10, 12, 18, 'rgba(60,30,0,0.35)'] }); L.solid(cx, L.ell(x, y, r * 0.74, r * 0.3), { fill: '#F4EFE4', ink: 'rgba(59,42,30,0.25)', lw: 2 }); food(cx); }
  function sceneTrig(ctx, t) {
    const P = S.trig, k = P.items.map((d) => tw(t, d - 0.15, 0.4, back)), o = { ink: SB.ink, lw: 4 }, TY = 1110;
    L.cam(ctx, t, { z: 1.0 + 0.03 * io(clamp((t - P.items[0]) / 5)), fy: 1000, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'kitchen18', kitchen, { blur: 6, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1100, 360, t, { a0: 1.9, a1: 2.7, al: 0.26 });
      L.layer(cx, 'table18', (c) => desk(c, TY, ['#E6C39A', '#C49A6A', '#6E4A2A']), { x: -40, w: W + 80, y: 0, h: H + 60 });
      const pop = (i, x, y, fn) => { if (k[i] <= 0.01) return; cx.save(); cx.translate(x, y); cx.scale(k[i], k[i]); cx.translate(-x, -y); fn(); cx.restore(); };
      // 1 eating fast: plate + fork moving quickly
      pop(0, 250, TY - 10, () => { plate(cx, 250, TY - 10, 130, (c) => { for (let i = 0; i < 5; i++) L.solid(c, L.ell(210 + i * 22, TY - 20 + (i % 2) * 10, 22, 14), { fill: L.rad(c, 205 + i * 22, TY - 26, 30, ['#FFE08A', '#E8A33A']) }); }); const fy = TY - 150 + Math.abs(Math.sin(t * 14)) * 70; cx.strokeStyle = '#9AA0A8'; cx.lineWidth = 10; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(330, fy - 120); cx.lineTo(290, fy); cx.stroke(); for (let q = -1; q <= 1; q++) { cx.lineWidth = 5; cx.beginPath(); cx.moveTo(290 + q * 8, fy); cx.lineTo(282 + q * 10, fy + 34); cx.stroke(); } cx.strokeStyle = 'rgba(59,42,30,0.5)'; cx.lineWidth = 4; for (let q = 0; q < 3; q++) { cx.beginPath(); cx.moveTo(360 + q * 14, fy - 90 + q * 22); cx.lineTo(400 + q * 14, fy - 100 + q * 22); cx.stroke(); } });
      // 2 big meal: a huge stacked plate
      pop(1, 780, TY - 10, () => { plate(cx, 780, TY - 10, 170, (c) => { L.solid(c, L.ell(780, TY - 60, 120, 80), { fill: L.rad(c, 750, TY - 110, 150, ['#FFC27A', '#D9783A', '#8E3E1A']), tex: 'grain', ta: 0.2, ...o }); for (let i = 0; i < 6; i++) L.solid(c, L.ell(700 + i * 32, TY - 120 - (i % 3) * 24, 30, 22), { fill: L.rad(c, 700 + i * 32, TY - 130, 36, ['#9BD27A', '#4F8F3E']), ...o }); }); });
      // 3 fizzy drink: glass with rising bubbles
      pop(2, 330, 820, () => { L.solid(cx, [[260, 640], [400, 640], [385, 900], [275, 900]], { fill: L.grad(cx, 0, 640, 0, 900, ['rgba(255,240,200,0.5)', 'rgba(230,140,60,0.85)']), ink: SB.ink, lw: 5, drop: [10, 14, 20, 'rgba(60,30,0,0.35)'] }); for (let i = 0; i < 14; i++) { const u = (t * 0.8 + H2(61, i)) % 1; dot(cx, 285 + H2(62, i) * 90, 890 - u * 240, 4 + H2(63, i) * 5, 'rgba(255,255,255,0.85)'); } cx.strokeStyle = RED; cx.lineWidth = 12; cx.beginPath(); cx.moveTo(360, 560); cx.lineTo(345, 760); cx.stroke(); });
      // 4 excitement: a party popper with confetti
      pop(3, 780, 780, () => { L.solid(cx, [[700, 880], [860, 700], [890, 740]], { fill: L.grad(cx, 700, 880, 890, 720, ['#FFD166', '#E5523F']), ...o }); for (let i = 0; i < 26; i++) { const u = clamp((t - P.items[3]) * 0.9 + H2(64, i) * 0.2), an = -1.2 + H2(65, i) * 1.4, r = u * (150 + H2(66, i) * 200); cx.save(); cx.translate(880 + Math.cos(an) * r, 720 + Math.sin(an) * r + u * u * 120); cx.rotate(t * 6 + i); cx.fillStyle = ['#E5523F', '#FFD166', '#6FA39B', '#7F8FC4'][i % 4]; cx.fillRect(-9, -5, 18, 10); cx.restore(); } });
      L.tag(cx, 'eating fast', 250, 860, { col: RED, size: 36, k: k[0] });
      L.tag(cx, 'a big meal', 780, 860, { col: RED, size: 36, k: k[1] });
      L.tag(cx, 'fizzy drinks', 330, 520, { size: 36, k: k[2] });
      L.tag(cx, 'excitement', 780, 600, { size: 36, k: k[3] });
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
    });
    veil(ctx, false);
    mascot(ctx, { eyes: t > P.items[3] ? 'wide' : 'focus', x: 980, y: 1080 });
  }

  // ======================= 7: before birth (tech) =======================
  function sceneWomb(ctx, t) {
    const P = S.womb, { a, j } = jerkAt(t, P.jerks), sc = tw(t, P.show - 0.3, 0.6, back);
    L.layer(ctx, 'navy', navyBase); L.glow(ctx, 540, 900, 700, '#FF9A6A', 0.18);
    L.cam(ctx, t, { fx: 540, fy: 920, sx: 540, sy: 920, z: lerp(1, 1.12, tw(t, P.screen - 0.4, 1.2)), drift: 4 }, (cx) => {
      // the ultrasound monitor
      cx.save(); cx.translate(540, 920); cx.scale(sc, sc); cx.translate(-540, -920);
      L.solid(cx, L.rr(110, 560, 860, 720, 40), { fill: L.grad(cx, 110, 560, 970, 1280, ['#3A4256', '#20242F', '#0E1016']), ink: '#05060A', lw: 6, drop: [20, 26, 40, 'rgba(0,0,0,0.6)'], lit: ['#7A86A8', 10, 0.5] });
      cx.save(); cx.beginPath(); cx.roundRect(150, 600, 780, 600, 22); cx.clip(); cx.fillStyle = '#030406'; cx.fillRect(150, 600, 780, 600);
      // fan-shaped scan with speckle
      cx.save(); cx.beginPath(); cx.moveTo(540, 620); cx.arc(540, 620, 560, Math.PI * 0.27, Math.PI * 0.73); cx.closePath(); cx.clip(); cx.fillStyle = L.rad(cx, 540, 900, 420, ['#6A6A66', '#3A3A38', '#141414']); cx.fillRect(150, 600, 780, 600);
      for (let i = 0; i < 900; i++) { const x = 150 + H2(71, i) * 780, y = 620 + H2(72, i) * 580, f = 0.3 + 0.7 * H2(73, i + Math.floor(t * 12)); cx.fillStyle = `rgba(220,220,210,${0.08 * f})`; cx.fillRect(x, y, 3, 2); }
      // womb wall, then the baby curled up; hiccups jerk the chest
      cx.strokeStyle = 'rgba(230,230,220,0.6)'; cx.lineWidth = 16; cx.beginPath(); cx.ellipse(540, 930, 300, 220, 0, 0, TAU); cx.stroke();
      const by = 950 - Math.max(0, j) * 16; cx.fillStyle = 'rgba(235,235,225,0.85)'; cx.save(); cx.translate(540, by); cx.rotate(-0.15);
      cx.beginPath(); cx.arc(-110, -40, 86, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(40, 20 + j * 6, 130, 92 + j * 8, 0.3, 0, TAU); cx.fill(); cx.lineWidth = 28; cx.lineCap = 'round'; cx.strokeStyle = 'rgba(235,235,225,0.85)'; cx.beginPath(); cx.moveTo(110, 70); cx.quadraticCurveTo(40, 150, -30, 110); cx.stroke(); cx.beginPath(); cx.moveTo(-40, 30); cx.quadraticCurveTo(-60, 90, -120, 60); cx.stroke();
      cx.fillStyle = 'rgba(20,20,20,0.7)'; cx.beginPath(); cx.arc(-140, -50, 9, 0, TAU); cx.fill(); cx.restore();
      if (a < 0.4) L.glow(cx, 560, by + 20, 160, '#FFB070', 0.6 * Math.exp(-a * 5));
      cx.restore();
      // screen text
      mono(cx, 'ULTRASOUND', 180, 650, { size: 28, color: '#9FE0C8' }); mono(cx, `${(20 + t * 0.1).toFixed(0)} wk`, 900, 650, { size: 28, color: '#9FE0C8', align: 'right' });
      cx.strokeStyle = '#4FE0A0'; cx.lineWidth = 4; cx.beginPath(); for (let x = 0; x <= 740; x += 6) { const ph = (x / 740 * 6 + t * 2.2) % 1, y = 1160 - (ph < 0.06 ? 40 * Math.sin(ph / 0.06 * Math.PI) : 0); x ? cx.lineTo(170 + x, y) : cx.moveTo(170, y); } cx.stroke();
      cx.restore(); cx.restore();
      P.jerks.forEach((d, i) => hicBubble(cx, i % 2 ? 820 : 260, 560 - (t - d) * 40, tw(t, d, 0.2, back) * 0.8, clamp((t - d - 0.55) / 0.3), i % 2 ? 0.1 : -0.1));
    });
    veil(ctx, true);
    L.tag(ctx, 'babies hiccup before birth', 540, 1250, { tech: true, col: YEL, size: 40, k: tw(t, P.birth, 0.35) });
  }

  // ======================= 8: minutes or years (story) =======================
  function sceneRecord(ctx, t) {
    const P = S.record, wk = tw(t, P.watch - 0.3, 0.5, back), yk = tw(t, P.man - 0.2, 0.5, back), yrs = Math.round(68 * tw(t, P.man, P.years - P.man + 0.2, ease.outCubic)), { a, j } = jerkAt(t, [P.man + 0.4, P.man + 1.4, P.years, P.years + 1.0]);
    L.cam(ctx, t, { z: 1 + 0.03 * io(clamp((t - P.watch) / 5)), fy: 1000, sy: 1000, drift: 4 }, (cx) => {
      L.layer(cx, 'evening18', evening, { blur: 7, x: -90, y: -90, w: W + 180, h: H + 180 });
      // the stopwatch: a few minutes, then stop
      if (wk > 0.01) { cx.save(); cx.translate(300, 900); cx.scale(wk * (1 - yk * 0.35), wk * (1 - yk * 0.35)); cx.translate(-yk * 200, -yk * 260);
        L.solid(cx, L.rr(-30, -250, 60, 50, 10), { fill: '#C9CED6', ink: SB.ink, lw: 4 }); L.solid(cx, L.ell(0, 0, 200), { fill: L.rad(cx, -60, -60, 260, ['#FFFFFF', '#E6E2D8', '#A9A292']), ink: SB.ink, lw: 6, drop: [12, 18, 30, 'rgba(60,30,0,0.4)'] });
        for (let i = 0; i < 60; i++) { const an = i / 60 * TAU; cx.strokeStyle = SB.ink; cx.lineWidth = i % 5 ? 2 : 5; cx.beginPath(); cx.moveTo(Math.sin(an) * 170, -Math.cos(an) * 170); cx.lineTo(Math.sin(an) * (i % 5 ? 160 : 148), -Math.cos(an) * (i % 5 ? 160 : 148)); cx.stroke(); }
        const sweep = clamp((t - P.watch) / (P.min - P.watch)) * 5 / 60 * TAU; cx.strokeStyle = RED; cx.lineWidth = 8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.sin(sweep) * 150, -Math.cos(sweep) * 150); cx.stroke(); cx.fillStyle = 'rgba(229,82,63,0.25)'; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, 150, -Math.PI / 2, -Math.PI / 2 + sweep); cx.closePath(); cx.fill(); dot(cx, 0, 0, 12, SB.ink);
        mono(cx, 'minutes', 0, 90, { size: 40, color: SB.ink, align: 'center' }); cx.restore(); }
      // a calendar whose pages fly off, years counting up
      if (yk > 0.01) { cx.save(); cx.translate(640, 880); cx.scale(yk, yk);
        for (let i = 0; i < 6; i++) { const u = ((t - P.man) * 3 + i / 6) % 1; if (t < P.man) break; cx.save(); cx.globalAlpha *= 1 - u; cx.translate(u * 260, -u * 320); cx.rotate(u * 1.4); L.solid(cx, L.rr(-110, -120, 220, 230, 12), { fill: '#FFFDF6', ink: SB.ink, lw: 3 }); cx.restore(); }
        L.solid(cx, L.rr(-150, -170, 300, 320, 18), { fill: '#FFFDF6', ink: SB.ink, lw: 5, drop: [12, 18, 30, 'rgba(60,30,0,0.4)'] }); L.solid(cx, L.rr(-150, -170, 300, 80, 18), { fill: L.grad(cx, 0, -170, 0, -90, ['#FF8068', RED]) }); mono(cx, 'years', 0, -118, { size: 36, color: '#FFFDF6', align: 'center' });
        mono(cx, `${yrs}`, 0, 60, { size: 150, color: SB.ink, align: 'center' }); cx.restore(); }
      // the person, small, hiccuping along
      bust(cx, { x: 860, y: 1290 - Math.max(0, j) * 16, s: 0.5, t, ink: SB.ink, eyes: a < 0.4 ? 'wide' : 'open', mouth: a < 0.4 ? 'o' : 'flat', brow: 0.4, lift: Math.max(0, j) * 10 });
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      L.tag(cx, 'one man: 68 years', 640, 1180, { col: RED, size: 40, k: tw(t, P.years, 0.35) });
    });
    veil(ctx, false);
    L.tag(ctx, 'most stop within minutes', 540, 560, { size: 38, k: tw(t, P.min - 0.2, 0.35) });
  }

  // ======================= 9: still a mystery (tech) =======================
  const pond = (cx) => { cx.fillStyle = L.grad(cx, 0, 0, 0, H, ['#0B2A3A', '#0E4A52', '#1C6A5E', '#0A2A2A']); cx.fillRect(-200, -200, W + 400, H + 400); L.tex(cx, 'cloud', 0.18, { s: 2 }); for (let i = 0; i < 14; i++) { const x = H2(91, i) * W; cx.strokeStyle = `rgba(120,200,140,${0.25 + H2(92, i) * 0.3})`; cx.lineWidth = 10 + H2(93, i) * 14; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, H + 20); cx.quadraticCurveTo(x + 60, H * 0.6, x - 30, H * (0.25 + H2(94, i) * 0.3)); cx.stroke(); } L.tex(cx, 'grain', 0.05); };
  function tadpole(cx, x, y, s, t, gulp) { cx.save(); cx.translate(x, y); cx.scale(s, s); const w = Math.sin(t * 10) * 0.35; cx.strokeStyle = '#3A5A3A'; cx.lineWidth = 28; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(60, 0); cx.quadraticCurveTo(160, 40 * w, 250, -60 * w); cx.stroke(); L.solid(cx, L.ell(0, 0, 110, 80 + gulp * 10), { fill: L.rad(cx, -30, -30, 150, ['#9FC28A', '#5E8A50', '#2E4A2A']), tex: 'skin', ta: 0.2, shade: ['#1E3A1E', 20, 0.5], lit: ['#D8F0C0', 10, 0.5] }); dot(cx, -60, -20, 14, '#101810'); dot(cx, -64, -24, 5, '#FFF'); for (let i = 0; i < 3; i++) { cx.strokeStyle = `rgba(255,150,130,${0.5 + gulp * 0.5})`; cx.lineWidth = 6; cx.beginPath(); cx.arc(20 + i * 18, 10, 30, -1, 1); cx.stroke(); } cx.restore(); }
  function sceneWhy(ctx, t) {
    const P = S.why, ev = tw(t, P.left - 0.4, 0.8), g = Math.max(0, Math.sin(t * 6)) * (t > P.anc - 0.5 ? 1 : 0.3);
    L.cam(ctx, t, { fx: 540, fy: 950, sx: 540, sy: 950, z: 1.02, drift: 4 }, (cx) => {
      L.layer(cx, 'pond18', pond, { blur: 4, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 300, -40, t, { col: '#BFF0D0', al: 0.25, a0: 1.2, a1: 1.9 });
      for (let i = 0; i < 18; i++) { const u = (t * 0.25 + H2(95, i)) % 1; cx.strokeStyle = 'rgba(220,255,240,0.5)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(H2(96, i) * W, H * (1 - u), 6 + H2(97, i) * 10, 0, TAU); cx.stroke(); }
      // question marks while scientists debate
      for (let i = 0; i < 5; i++) { const q = tw(t, P.q + i * 0.25, 0.3, back) * (1 - ev); if (q <= 0.01) continue; cx.save(); cx.translate(200 + i * 170, 700 + Math.sin(t * 2 + i) * 20); cx.scale(q, q); mono(cx, '?', 0, 0, { size: 120, color: i % 2 ? YEL : '#9FE0C8', align: 'center' }); cx.restore(); }
      // tadpole -> human
      const tk = tw(t, P.left - 0.2, 0.5, back); if (tk > 0.01) { tadpole(cx, 300, 950, 0.95 * tk, t, g); }
      if (tk > 0.01) { cx.save(); cx.globalAlpha *= tw(t, P.left + 0.4, 0.4); cx.strokeStyle = YEL; cx.lineWidth = 8; cx.setLineDash([18, 14]); cx.beginPath(); cx.moveTo(470, 950); cx.lineTo(640, 950); cx.stroke(); cx.setLineDash([]); arrowHead(cx, 650, 950, 0, 34, YEL); cx.restore(); }
      const hk = tw(t, P.left + 0.5, 0.5, back); if (hk > 0.01) { cx.save(); cx.translate(820, 1000); cx.scale(hk, hk); cx.translate(-820, -1000); bust(cx, { x: 820, y: 1230, s: 0.5, t, eyes: 'open', mouth: 'flat', inside: (c) => chest(c, { dome: 28 + 40 * Math.exp(-((t - P.anc) % 1.2) * 6) * (t > P.anc ? 1 : 0), t, stomach: 0 }) }); cx.restore(); }
      L.tag(cx, 'early ancestors', 300, 1200, { tech: true, col: '#9FE0C8', size: 36, k: tw(t, P.anc - 0.6, 0.35) });
      L.tag(cx, 'gulp + shut', 300, 780, { tech: true, size: 34, k: tw(t, P.anc, 0.35) });
    });
    veil(ctx, true);
    L.tag(ctx, 'scientists still debate', 540, 600, { tech: true, col: YEL, size: 42, k: tw(t, P.q, 0.35) * (1 - ev) });
    L.tag(ctx, 'a leftover? maybe', 540, 600, { tech: true, col: YEL, size: 44, k: ev });
  }

  // ======================= 10: next: yawning (story) =======================
  function sceneNext(ctx, t) {
    const X = S.next, y = tw(t, X.yawn - 0.2, 0.8) * (1 - tw(t, X.yawn + 2.2, 0.8)), k = tw(t, X.pop, 0.5, back);
    L.cam(ctx, t, { z: 1 + 0.04 * y, fy: 1000, sy: 1000, drift: 3 }, (cx) => {
      L.layer(cx, 'study18', study, { blur: 5, x: -90, y: -90, w: W + 180, h: H + 180 }); L.rays(cx, 1180, 380, t, { a0: 1.9, a1: 2.7, al: 0.28 });
      cx.save(); cx.translate(500, 1066); cx.scale(k, k); cx.translate(-500, -1066);
      bust(cx, { x: 500, y: 1066, s: 0.98, t, ink: SB.ink, eyes: y > 0.3 ? 'shut' : 'open', mouth: y > 0.3 ? 'o' : 'smile', brow: -y * 0.5, tilt: -0.08 * y, lift: y * 10, blush: 0.35 });
      // a big yawn mouth on top of the face
      if (y > 0.3) { const mx = 500, my = 1066 + 0.98 * (-293 + 22) - y * 10; L.solid(cx, L.ell(mx, my + 6, 30 + 14 * y, 34 + 40 * y), { fill: L.rad(cx, mx, my, 70, ['#8E3A3A', '#5A1E22']), ink: '#5A2420', lw: 4 }); }
      cx.restore();
      L.layer(cx, 'desk10', (c) => desk(c, 1330), { x: -40, w: W + 80, y: 0, h: H + 60 });
      L.dust(cx, t, { col: '#FFF6D8', al: 0.8 });
      for (let i = 0; i < 3; i++) { const q = tw(t, X.yawn + 0.3 + i * 0.35, 0.3, back) * (1 - tw(t, X.yawn + 2.6, 0.5)); if (q <= 0.01) continue; cx.save(); cx.translate(760 + i * 60, 760 - i * 70); cx.scale(q, q); mono(cx, 'z', 0, 0, { size: 60 + i * 18, color: '#7F8FC4', align: 'center' }); cx.restore(); }
      L.tag(cx, 'why do we yawn?', 540, 640, { col: RED, size: 42, k: tw(t, X.yawn - 0.4, 0.35) });
    });
    veil(ctx, false);
    const f = tw(t, X.follow, 0.4, back);
    if (f > 0.001) { const pu = 1 + 0.025 * Math.sin((t - X.follow) * 7); ctx.save(); ctx.translate(500, 1222); ctx.scale(f * pu, f * pu); L.solid(ctx, L.rr(-300, -54, 600, 108, 54), { fill: L.grad(ctx, 0, -54, 0, 54, ['#FF8068', RED, '#B8321F']), ink: SB.ink, lw: 5, drop: [6, 16, 28, 'rgba(60,20,0,0.5)'], lit: ['#FFD9CC', 12, 0.6] }); mono(ctx, 'follow for part 19', 0, 15, { size: 46, color: '#FFFDF6', align: 'center' }); ctx.restore(); }
    const wave = t > X.follow; mascot(ctx, { eyes: 'happy', armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, mouth: 'smile', x: 965, y: 1352 });
  }

  const DRAW = { hic: sceneHic, dome: sceneDome, spasm: sceneSpasm, snap: sceneSnap, loop: sceneLoop, trig: sceneTrig, womb: sceneWomb, record: sceneRecord, why: sceneWhy, next: sceneNext };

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
