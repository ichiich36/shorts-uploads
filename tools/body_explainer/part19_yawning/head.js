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