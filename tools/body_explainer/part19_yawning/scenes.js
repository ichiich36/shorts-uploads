  const { catch_: CA, breath: BR, stretch: ST, cool: CO, temp: TE, size: SZ, womb: WO, family: FA, dogs: DO, next: NX } = S;
  const yawnK = (t, t0, d = 4.2) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : u < 0.35 ? ease.inOutCubic(u / 0.35) : u < 0.75 ? 1 : 1 - ease.inOutCubic((u - 0.75) / 0.25); };

  // ======================= 1: catching a yawn (story) =======================
  function sceneCatch(ctx, t) {
    const k = yawnK(t, CA.yawn - 1.7, 5.4);
    L.cam(ctx, t, { z: 1.0 + 0.04 * tw(t, 0, 6.6), fy: 980, sy: 980, drift: 3 }, (cx) => {
      L.layer(cx, 'bedroom19', bedroom, { x: -100, y: -100, w: W + 200, h: H + 200 });
      person2(cx, { x: 540, y: 900, s: 0.95, t, yawn: k, eyes: k > 0.1 ? 'open' : 'sleepy', blush: 0.3 });
      yawnHand(cx, 540, 900, 0.95, tw(t, CA.yawn + 0.4, 0.5) * (1 - tw(t, CA.yawn + 3.4, 0.6)));
      L.layer(cx, 'quilt19', (c) => quilt(c, 1370), { x: -100, y: 0, w: W + 200, h: H + 200 });
      L.dust(cx, t, { col: '#FFF0C8', al: 0.6, y0: 400, y1: 1300 });
    });
    veil(ctx, false);
    const n = lerp(36, 50, tw(t, 0, CA.num + 0.8, ease.outCubic)); counter(ctx, `${Math.round(n)}%`, 1, 'chance you yawn too', 580);
    L.tag(ctx, 'contagious', 300, 760, { col: RED, size: 38, k: tw(t, CA.friend, 0.35) });
  }

  // ======================= 3: full stretch (story, the main character big) =======================
  function sceneStretch(ctx, t) {
    const k = yawnK(t, ST.face - 0.8, 6.4);
    L.cam(ctx, t, { z: 1, fy: 900, sy: 900, drift: 3 }, (cx) => {
      L.layer(cx, 'bedroom19b', bedroom, { x: -100, y: -100, w: W + 200, h: H + 200, blur: 9 });
      cx.fillStyle = 'rgba(250,236,210,0.18)'; cx.fillRect(-100, -100, W + 200, H + 200);
      person2(cx, { x: 540, y: 880, s: 2.05, t, yawn: k, lookX: -0.2 });
      // ear pop rings
      const e = tw(t, ST.ear, 0.6); if (e > 0 && e < 1) for (let r = 0; r < 3; r++) { const rr = 40 + (e + r * 0.25) * 120; cx.strokeStyle = `rgba(229,82,63,${(1 - e) * 0.8})`; cx.lineWidth = 6; cx.beginPath(); cx.arc(540 + 112 * 2.05, 880 - 6 * 2.05, rr, -0.9, 0.9); cx.stroke(); }
    });
    veil(ctx, false);
    L.tag(ctx, 'jaw muscles', 230, 1180, { col: RED, size: 36, k: tw(t, ST.face, 0.35), to: [540 - 82 * 2.05, 880 + 110 * 2.05] });
    L.tag(ctx, 'throat opens', 830, 1270, { size: 36, k: tw(t, ST.throat, 0.35), to: [540, 880 + 150 * 2.05] });
    L.tag(ctx, 'ears pop', 860, 690, { col: RED, size: 36, k: tw(t, ST.ear, 0.35), to: [540 + 118 * 2.05, 870] });
  }

  // ======================= 4: a brain cooler? (tech, cutaway close-up) =======================
  function sceneCool(ctx, t) {
    const k = 0.25 + 0.75 * tw(t, CO.idea - 0.6, 1.4) * (1 - tw(t, CO.blood + 2.6, 1.0));
    L.cam(ctx, t, { z: 1.06 + 0.04 * tw(t, 0, 6.6), fx: 580, fy: 920, sx: 540, sy: 930, drift: 3 }, (cx) => {
      navyBase(cx); L.rays(cx, 820, 300, t, { col: '#9FC8FF', al: 0.08 });
      cutHead(cx, t, { k, air: tw(t, CO.air, 0.6), blood: tw(t, CO.blood, 0.6) });
      L.dust(cx, t, { col: '#BFD8FF', al: 0.4, y0: 500, y1: 1400 });
    });
    veil(ctx, true);
    L.tag(ctx, 'cool air in', 860, 1050, { tech: true, col: ICE, size: 36, k: tw(t, CO.air, 0.35), to: [840, 905] });
    L.tag(ctx, 'warm blood out', 260, 1260, { tech: true, col: '#FF8A7A', size: 36, k: tw(t, CO.blood, 0.35), to: [470, 1150] });
    L.tag(ctx, 'jaw muscle', 880, 1190, { tech: true, col: YEL, size: 34, k: tw(t, CO.idea + 0.6, 0.35), to: [650, 980] });
  }

  // ======================= 8: it spreads (story, living room) =======================
  function sceneFamily(ctx, t) {
    const ka = yawnK(t, FA.a - 0.4, 3.4), kb = yawnK(t, FA.b - 0.4, 3.4), kc = yawnK(t, FA.c - 0.4, 3.0);
    L.cam(ctx, t, { z: 1.0 + 0.03 * tw(t, 0, 6.6), fy: 1100, sy: 1100, drift: 3 }, (cx) => {
      L.layer(cx, 'living19', livingRoom, { x: -100, y: -100, w: W + 200, h: H + 200 });
      person2(cx, { x: 250, y: 1010, s: 0.62, t, look: 'mum', yawn: ka, lookX: 0.4, blush: 0.25 });
      person2(cx, { x: 810, y: 990, s: 0.66, t, look: 'dad', yawn: kb, lookX: -0.5, blush: 0.15 });
      person2(cx, { x: 540, y: 1110, s: 0.52, t, look: 'kid', yawn: kc, lookX: ka > 0.3 ? -0.6 : kb > 0.3 ? 0.6 : 0, blush: 0.4 });
      L.layer(cx, 'livingF19', livingFront, { x: -100, y: 0, w: W + 200, h: H + 200 });
      L.dust(cx, t, { col: '#FFF0C8', al: 0.5, y0: 400, y1: 1400 });
    });
    veil(ctx, false);
    L.tag(ctx, 'family: fast', 540, 760, { col: RED, size: 36, k: tw(t, FA.b, 0.35) });
    L.tag(ctx, 'strangers: slower', 540, 850, { size: 34, k: tw(t, FA.stranger, 0.35) });
  }

  // ======================= 2: one long breath (tech, x-ray chest) =======================
  function sceneBreath(ctx, t) {
    const k = clamp(tw(t, BR.jaw - 0.3, 1.0) * (1 - tw(t, BR.out, 0.7))), inf = tw(t, BR.lungs - 0.6, BR.peak - BR.lungs + 0.6, ease.inOutSine) * (1 - tw(t, BR.out, 0.7));
    L.cam(ctx, t, { z: 1.0 + 0.04 * inf, fy: 1000, sy: 1000, drift: 3 }, (cx) => {
      L.layer(cx, 'navy', navyBase); L.rays(cx, 900, 260, t, { col: '#9FC8FF', al: 0.07 });
      person2(cx, { x: 540, y: 760, s: 1.0, t, yawn: k, blush: 0.2 });
      // x-ray window over the chest
      const win = L.rr(250, 1000, 580, 640, 70); cx.save(); cx.clip(win); cx.fillStyle = 'rgba(8,14,46,0.86)'; cx.fillRect(250, 1000, 580, 640);
      cx.strokeStyle = 'rgba(160,190,255,0.25)'; cx.lineWidth = 10; for (let r = 0; r < 6; r++) { cx.beginPath(); cx.ellipse(540, 1140 + r * 70, 250, 60, 0, 0.15, Math.PI - 0.15); cx.stroke(); }
      for (const sg of [-1, 1]) { const lx = 540 + sg * (120 + inf * 16); const lp = L.ell(lx, 1300 + inf * 10, 110 + inf * 22, 200 + inf * 30, sg * 0.06); L.solid(cx, lp, { fill: L.rad(cx, lx, 1250, 260, ['#FFB4B4', '#E07A84', '#9A3E52']), alpha: 0.9 }); cx.save(); cx.clip(lp); for (let i = 0; i < 60; i++) { cx.fillStyle = 'rgba(255,220,220,0.25)'; cx.beginPath(); cx.arc(lx + (H2(86, i, sg) - 0.5) * 220, 1120 + H2(87, i, sg) * 380, 8 + H2(88, i) * 10, 0, TAU); cx.fill(); } const tw2 = (x, y, a, l, d) => { if (d <= 0) return; const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; cx.strokeStyle = 'rgba(255,240,240,0.7)'; cx.lineWidth = d * 2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(ex, ey); cx.stroke(); tw2(ex, ey, a - 0.45, l * 0.72, d - 1); tw2(ex, ey, a + 0.45, l * 0.72, d - 1); }; tw2(540 + sg * 20, 1150, Math.PI / 2 - sg * 0.6, 80, 5); cx.restore(); }
      L.solid(cx, L.rr(526, 1000, 28, 160, 12), { fill: 'rgba(255,230,230,0.8)' });
      L.solid(cx, L.path([[300, 1560 - inf * 40], [540, 1500 - inf * 50], [780, 1560 - inf * 40], [780, 1600], [300, 1600]]), { fill: 'rgba(229,82,63,0.75)' });
      cx.restore(); cx.strokeStyle = 'rgba(160,200,255,0.7)'; cx.lineWidth = 4; cx.stroke(win); fg(cx, true, 1660);
    });
    veil(ctx, true);
    // a 6 second ring
    const r = tw(t, BR.jaw, 5.6, (x) => x) * (1 - tw(t, BR.out + 0.4, 0.3)); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(160,190,255,0.25)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(870, 700, 70, 0, TAU); ctx.stroke(); ctx.strokeStyle = YEL; ctx.beginPath(); ctx.arc(870, 700, 70, -Math.PI / 2, -Math.PI / 2 + TAU * r); ctx.stroke(); ctx.restore(); mono(ctx, `${(r * 6).toFixed(1)} s`, 870, 714, { size: 36, color: '#E8ECFF', align: 'center' });
    L.tag(ctx, 'lungs fill up', 300, 960, { tech: true, col: YEL, size: 36, k: tw(t, BR.lungs, 0.35), to: [420, 1200] });
    L.tag(ctx, 'diaphragm drops', 780, 1700, { tech: true, col: '#FF8A7A', size: 34, k: tw(t, BR.peak - 0.8, 0.35), to: [620, 1530] });
  }

  // ======================= 5: cool air, more yawns (story, split screen) =======================
  function sceneTemp(ctx, t) {
    const sp = tw(t, TE.split - 0.6, 0.7), kc = yawnK(t, TE.cool - 0.6, 3.2), kc2 = yawnK(t, TE.cool + 2.4, 2.6), kh = 0;
    L.cam(ctx, t, { z: 1, fy: 960, sy: 960, drift: 2 }, (cx) => {
      L.layer(cx, 'tempC', (c) => tempPanel(c, 0, 540, false)); L.layer(cx, 'tempH', (c) => tempPanel(c, 540, 540, true));
      person2(cx, { x: 270, y: 1110, s: 0.62, t, look: 'main', yawn: Math.max(kc, kc2), blush: 0.15 });
      person2(cx, { x: 810, y: 1110, s: 0.62, t, look: 'mum', yawn: kh, eyes: 'sleepy', mouth: 'soft', blush: 0.55 });
      L.snow(cx, t, { n: 30, vx: 60, vy: 140, al: 0.4, y0: 300, y1: 1300 }); cx.save(); cx.beginPath(); cx.rect(540, 0, 540, 1920); cx.clip(); for (let i = 0; i < 6; i++) { const yy = 1200 - ((t * 60 + i * 120) % 700); cx.strokeStyle = 'rgba(255,170,90,0.25)'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(620 + i * 70, yy); cx.quadraticCurveTo(640 + i * 70, yy - 40, 620 + i * 70, yy - 80); cx.stroke(); } cx.restore();
      fg(cx, false, 1470); cx.fillStyle = '#FFFDF6'; cx.fillRect(536, 0, 8, 1920);
    });
    veil(ctx, false);
    const n = Math.floor(tw(t, TE.cool, 3.0, (x) => x) * 5);
    L.tag(ctx, 'cool: ' + '✓'.repeat(Math.max(1, n)), 270, 1430, { col: '#4A7EB0', size: 36, k: tw(t, TE.cool, 0.35) });
    L.tag(ctx, 'very hot: fewer', 810, 1430, { col: RED, size: 36, k: tw(t, TE.hot, 0.35) });
  }

  // ======================= 6: bigger brain, longer yawn (tech) =======================
  function sceneSize(ctx, t) {
    const items = [['mouse', 0.9, 14, 0.22], ['cat', 0.75, 24, 0.45], ['human', 0, 40, 0.95], ['elephant', 0.55, 56, 0.9]];
    L.cam(ctx, t, { z: 1, fy: 960, sy: 960, drift: 3 }, (cx) => {
      L.layer(cx, 'navy', navyBase);
      items.forEach(([kind, s, br, len], i) => {
        const k = tw(t, SZ.items[i], 0.45, back), y = 640 + i * 230; if (k <= 0.01) return;
        cx.save(); cx.translate(200, y); cx.scale(k, k); cx.translate(-200, -y);
        L.solid(cx, L.rr(60, y - 100, 960, 200, 30), { fill: 'rgba(20,30,80,0.7)', ink: 'rgba(120,150,255,0.35)', lw: 3 });
        if (kind === 'human') { cx.save(); cx.clip(L.rr(60, y - 100, 960, 200, 30)); person2(cx, { x: 190, y: y - 10, s: 0.34, t, yawn: yawnK(t, SZ.items[i] + 0.3, 3.0) }); cx.restore(); }
        else animalSil(cx, kind, kind === 'elephant' ? 170 : 190, y + (kind === 'elephant' ? -10 : 10), kind === 'elephant' ? 0.36 : s * 0.85, '#888');
        brainIcon(cx, 400, y - 30, br * 0.9);
        const b = tw(t, SZ.bars + i * 0.12, 0.8); L.solid(cx, L.rr(470, y + 30, 500 * len * b + 4, 34, 17), { fill: L.grad(cx, 470, 0, 970, 0, ['#FFD166', '#FF8A5A']) }); mono(cx, kind, 470, y - 10, { size: 32, color: '#E8ECFF' });
        cx.restore();
      });
    });
    veil(ctx, true);
    L.tag(ctx, 'yawn length', 720, 1560, { tech: true, col: YEL, size: 34, k: tw(t, SZ.bars, 0.35) });
  }

  // ======================= 7: before birth (tech, ultrasound) =======================
  function sceneWomb(ctx, t) {
    const P = WO, sc = tw(t, P.show - 0.3, 0.6, back), ky = Math.max(...P.yawns.map((d) => yawnK(t, d - 0.3, 1.8)));
    L.layer(ctx, 'navy', navyBase); L.glow(ctx, 540, 900, 700, '#FF9A6A', 0.18);
    L.cam(ctx, t, { fx: 540, fy: 920, sx: 540, sy: 920, z: lerp(1, 1.1, tw(t, P.weeks - 0.4, 1.2)), drift: 4 }, (cx) => {
      cx.save(); cx.translate(540, 920); cx.scale(sc, sc); cx.translate(-540, -920);
      L.solid(cx, L.rr(110, 560, 860, 720, 40), { fill: L.grad(cx, 110, 560, 970, 1280, ['#3A4256', '#20242F', '#0E1016']), ink: '#05060A', lw: 6, drop: [20, 26, 40, 'rgba(0,0,0,0.6)'], lit: ['#7A86A8', 10, 0.5] });
      for (let i = 0; i < 4; i++) L.solid(cx, L.ell(200 + i * 60, 1245, 14), { fill: L.rad(cx, 196 + i * 60, 1241, 16, ['#8A92A8', '#2A2E3A']) });
      cx.save(); cx.beginPath(); cx.roundRect(150, 600, 780, 600, 22); cx.clip(); cx.fillStyle = '#030406'; cx.fillRect(150, 600, 780, 600);
      cx.save(); cx.beginPath(); cx.moveTo(540, 620); cx.arc(540, 620, 560, Math.PI * 0.27, Math.PI * 0.73); cx.closePath(); cx.clip(); cx.fillStyle = L.rad(cx, 540, 900, 420, ['#6A6A66', '#3A3A38', '#141414']); cx.fillRect(150, 600, 780, 600);
      for (let i = 0; i < 1400; i++) { const x = 150 + H2(71, i) * 780, y = 620 + H2(72, i) * 580, f = 0.3 + 0.7 * H2(73, i + Math.floor(t * 12)); cx.fillStyle = `rgba(220,220,210,${0.08 * f})`; cx.fillRect(x, y, 3, 2); }
      cx.strokeStyle = 'rgba(230,230,220,0.6)'; cx.lineWidth = 16; cx.beginPath(); cx.ellipse(540, 930, 300, 220, 0, 0, TAU); cx.stroke();
      cx.fillStyle = 'rgba(235,235,225,0.85)'; cx.save(); cx.translate(540, 950); cx.rotate(-0.15);
      cx.beginPath(); cx.arc(-110, -40, 86, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(40, 20, 130, 92, 0.3, 0, TAU); cx.fill(); cx.lineWidth = 28; cx.lineCap = 'round'; cx.strokeStyle = 'rgba(235,235,225,0.85)'; cx.beginPath(); cx.moveTo(110, 70); cx.quadraticCurveTo(40, 150, -30, 110); cx.stroke(); cx.beginPath(); cx.moveTo(-40, 30); cx.quadraticCurveTo(-60, 90, -120, 60); cx.stroke();
      cx.fillStyle = 'rgba(20,20,20,0.7)'; cx.beginPath(); cx.arc(-140, -60, 9, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(-168, -6 + ky * 6, 10 + ky * 6, 3 + ky * 20, 0.3, 0, TAU); cx.fill(); cx.restore();
      cx.restore();
      mono(cx, 'ULTRASOUND', 180, 650, { size: 28, color: '#9FE0C8' }); mono(cx, `${Math.round(lerp(11, 12, tw(t, P.weeks, 3)))} wk`, 900, 650, { size: 28, color: '#9FE0C8', align: 'right' });
      cx.strokeStyle = '#4FE0A0'; cx.lineWidth = 4; cx.beginPath(); for (let x = 0; x <= 740; x += 6) { const ph = (x / 740 * 6 + t * 2.4) % 1, y = 1160 - (ph < 0.06 ? 40 * Math.sin(ph / 0.06 * Math.PI) : 0); x ? cx.lineTo(170 + x, y) : cx.moveTo(170, y); } cx.stroke();
      cx.restore(); cx.restore();
    });
    veil(ctx, true);
    L.tag(ctx, 'from ~11 weeks', 540, 1360, { tech: true, col: YEL, size: 40, k: tw(t, P.weeks, 0.35) });
    L.tag(ctx, 'yawn', 260, 900, { tech: true, col: '#FF8A7A', size: 34, k: tw(t, P.yawns[0], 0.35), to: [385, 935] });
  }

  // ======================= 9: animals too (tech) =======================
  function sceneDogs(ctx, t) {
    const ko = yawnK(t, DO.owner - 0.4, 3.0), kd = yawnK(t, DO.dog - 0.2, 2.6);
    L.cam(ctx, t, { z: 1, fy: 1000, sy: 1000, drift: 3 }, (cx) => {
      L.layer(cx, 'navy', navyBase); L.glow(cx, 540, 1100, 700, '#FFB86A', 0.12);
      L.solid(cx, L.ell(540, 1560, 520, 70), { fill: 'rgba(0,0,0,0.3)' });
      person2(cx, { x: 330, y: 1020, s: 0.78, t, yawn: ko, lookX: 0.5 });
      dog(cx, 790, 1340, 0.95, t, kd); fg(cx, true, 1580);
      // chimp and bird badges
      const b = (i, x, y, str) => { const k = tw(t, DO.chimp + i * 0.5, 0.4, back); if (k <= 0.01) return; cx.save(); cx.translate(x, y); cx.scale(k, k); L.solid(cx, L.ell(0, 0, 80), { fill: L.rad(cx, -20, -20, 100, ['#2A3A8A', '#141E50']), ink: 'rgba(160,190,255,0.6)', lw: 4 }); if (i === 0) { L.solid(cx, L.ell(0, 6, 48, 52), { fill: L.rad(cx, -10, -6, 60, ['#6A4A3A', '#2A1A12']) }); L.solid(cx, L.ell(0, 20, 32, 28), { fill: '#D8A88A' }); L.solid(cx, L.ell(0, 26, 14, 18), { fill: '#3A0E12' }); for (const sg of [-1, 1]) { cx.strokeStyle = '#1A0E08'; cx.lineWidth = 4; cx.beginPath(); cx.arc(sg * 16, -6, 7, 0.3, Math.PI - 0.3); cx.stroke(); } } else { L.solid(cx, L.ell(0, 10, 40, 34), { fill: L.rad(cx, -10, 0, 50, ['#9FD0F0', '#3A80B8']) }); L.solid(cx, L.ell(12, -22, 26), { fill: L.rad(cx, 6, -28, 30, ['#BFE0F8', '#4A90C8']) }); L.solid(cx, [[34, -26], [62, -30], [36, -16]], { fill: '#F4B040' }); L.solid(cx, [[34, -14], [58, -4], [34, -8]], { fill: '#D88A20' }); cx.fillStyle = '#100808'; cx.beginPath(); cx.arc(18, -28, 4, 0, TAU); cx.fill(); } cx.restore(); mono(cx, str, x, y + 118, { size: 30, color: '#E8ECFF', align: 'center', alpha: k }); };
      b(0, 760, 720, 'chimps'); b(1, 950, 860, 'birds');
    });
    veil(ctx, true);
    L.tag(ctx, 'dogs catch it', 790, 1050, { tech: true, col: YEL, size: 38, k: tw(t, DO.dog, 0.35) });
  }

  // ======================= 10: next: shivering (story) =======================
  function sceneNext(ctx, t) {
    const X = NX, sh = tw(t, X.shiver - 0.2, 0.4) * (1 - tw(t, X.shiver + 3, 0.6)), k = tw(t, X.pop, 0.5, back), jit = Math.sin(t * 60) * 5 * sh;
    L.cam(ctx, t, { z: 1.0, fy: 1000, sy: 1000, drift: 3 }, (cx) => {
      L.layer(cx, 'living19', livingRoom, { x: -100, y: -100, w: W + 200, h: H + 200, blur: 4 });
      cx.save(); cx.translate(540, 1000); cx.scale(k, k); cx.translate(-540, -1000);
      person2(cx, { x: 540 + jit, y: 940, s: 1.0, t, mouth: sh > 0.3 ? 'soft' : 'smile', eyes: 'open', blush: 0.3 + sh * 0.3, lookX: sh > 0.3 ? -0.3 : 0 });
      cx.restore();
      L.layer(cx, 'livingF19', livingFront, { x: -100, y: 0, w: W + 200, h: H + 200 });
      if (sh > 0.1) for (let i = 0; i < 4; i++) { cx.strokeStyle = `rgba(110,150,220,${sh * 0.8})`; cx.lineWidth = 5; cx.beginPath(); const sx = i < 2 ? 280 : 800; cx.moveTo(sx, 820 + i % 2 * 120); cx.lineTo(sx + (i < 2 ? -30 : 30), 840 + i % 2 * 120); cx.stroke(); }
      L.snow(cx, t, { n: 24, vx: 40, vy: 120, al: 0.35 * sh });
    });
    veil(ctx, false);
    L.tag(ctx, 'why do we shiver?', 540, 1215, { col: RED, size: 42, k: tw(t, X.shiver - 0.4, 0.35) });
    const f = tw(t, X.follow, 0.4, back);
    if (f > 0.001) { const pu = 1 + 0.025 * Math.sin((t - X.follow) * 7); ctx.save(); ctx.translate(500, 1222); ctx.scale(f * pu, f * pu); L.solid(ctx, L.rr(-300, -54, 600, 108, 54), { fill: L.grad(ctx, 0, -54, 0, 54, ['#FF8068', RED, '#B8321F']), ink: SB.ink, lw: 5, drop: [6, 16, 28, 'rgba(60,20,0,0.5)'], lit: ['#FFD9CC', 12, 0.6] }); mono(ctx, 'follow for part 20', 0, 15, { size: 46, color: '#FFFDF6', align: 'center' }); ctx.restore(); }
    const wave = t > X.follow; mascot(ctx, { eyes: 'happy', armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, mouth: 'smile', x: 965, y: 1352 });
  }

  // simple stand-in for scenes still to be drawn
  const stub = (tech) => (ctx, t) => { L.cam(ctx, t, {}, (cx) => { if (tech) { cx.fillStyle = '#16205A'; cx.fillRect(-100, -100, W + 200, H + 200); } else L.layer(cx, 'bedroom19', bedroom, { x: -100, y: -100, w: W + 200, h: H + 200 }); }); veil(ctx, tech); };
  const DRAW = { catch: sceneCatch, breath: sceneBreath, stretch: sceneStretch, cool: sceneCool, temp: sceneTemp, size: sceneSize, womb: sceneWomb, family: sceneFamily, dogs: sceneDogs, next: sceneNext };
