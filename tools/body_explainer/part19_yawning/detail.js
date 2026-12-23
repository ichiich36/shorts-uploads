  // ======================= DETAIL KIT (part 19): finer people and rooms =======================
  // person2: a person drawn at "tissue level" of detail: strand hair, skin with pores and freckles,
  // eyes with iris and lashes, knit sweater with ribs, seams and folds. Origin = centre of the face.
  const LOOKS = {
    main: { skin: ['#FFE0C4', '#F2B48E', '#C47A5C'], hair: ['#7A4A32', '#4B2C22', '#24130E'], hairHi: '#C9906A', iris: ['#8FB36A', '#5E7E3E', '#2E3E1E'], top: ['#FFD27A', '#E8AC45', '#A86E22'], freck: 0.6 },
    mum: { skin: ['#F6D2B4', '#DDA584', '#A96D55'], hair: ['#C98A4E', '#8E5428', '#4A2810'], hairHi: '#F0C080', iris: ['#7FA4C8', '#4A6E92', '#22364A'], top: ['#9CC7C0', '#5E9A92', '#2E5A54'], freck: 0.3, long: 1 },
    dad: { skin: ['#C99070', '#A86E50', '#6E4030'], hair: ['#3A3030', '#1E1818', '#0A0808'], hairHi: '#7A6A66', iris: ['#8A6038', '#5A3A1E', '#2A1A0C'], top: ['#9DA8D8', '#6672B0', '#323C70'], freck: 0, short: 1, beard: 1 },
    kid: { skin: ['#FFE6D0', '#F4BE9C', '#CC8466'], hair: ['#F2D18A', '#D4A452', '#8E6424'], hairHi: '#FFF0C0', iris: ['#7FB0D8', '#4A7EB0', '#203C5A'], top: ['#F4A0A0', '#D96A6A', '#8E3434'], freck: 0.9 },
  };
  function person2(ctx, { x, y, s = 1, t = 0, look = 'main', yawn = 0, eyes = 'open', lookX = 0, lookY = 0, tilt = 0, torso = true, mouth = 'soft', blush = 0.3 } = {}) {
    const P = LOOKS[look], SKN = P.skin, HC = P.hair, k = clamp(yawn), seed = look.length * 7;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // ---- back hair (behind everything) ----
    const hb = P.long ? [[-150, -60], [-168, 120], [-150, 300], [-80, 330], [80, 330], [150, 300], [168, 120], [150, -60], [0, -250]] : [[-138, -40], [-150, -150], [-100, -232], [0, -258], [100, -232], [150, -150], [138, -40], [120, 10], [-120, 10]];
    L.solid(ctx, hb, { fill: L.grad(ctx, -140, -250, 140, 300, HC), shade: [HC[2], 50, 0.6] });
    if (P.long) { ctx.save(); ctx.clip(L.path(hb)); for (let i = 0; i < 160; i++) { const u = H2(seed + 3, i), xx = lerp(-160, 160, u), c = i % 3 ? HC[1] : P.hairHi; ctx.strokeStyle = L.a(c, 0.45); ctx.lineWidth = 2 + H2(seed + 4, i) * 2; ctx.beginPath(); ctx.moveTo(xx * 0.7, -200); ctx.quadraticCurveTo(xx * 1.1, 60, xx * 0.95 + Math.sin(t + i) * 2, 330); ctx.stroke(); } ctx.restore(); }
    // ---- torso: knit sweater ----
    if (torso) {
      const TT = [[-70, 205], [-190, 232], [-282, 290], [-318, 420], [-330, 760], [-340, 1300], [340, 1300], [330, 760], [318, 420], [282, 290], [190, 232], [70, 205], [0, 222]];
      const tp = L.path(TT);
      L.solid(ctx, tp, { fill: L.grad(ctx, -300, 240, 300, 900, P.top), tex: 'fiber', ta: 0.22, ts: 0.7, shade: [P.top[2], 110, 0.6], lit: ['#FFF6DC', 50, 0.3] });
      ctx.save(); ctx.clip(tp);
      for (let i = -40; i <= 40; i++) { const xx = i * 8.5; ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xx + Math.sin(i) * 2, 230); ctx.quadraticCurveTo(xx * 1.06, 700, xx * 1.1, 1300); ctx.stroke(); }
      // cable knit: four twisted ropes with seed stitch between them
      for (const cxl of [-200, -70, 70, 200]) {
        ctx.fillStyle = L.a(P.top[2], 0.16); ctx.fillRect(cxl - 34, 230, 68, 1100);
        for (let r = 0; r < 30; r++) { const yy = 250 + r * 40; for (const [ph, col] of [[0, L.a(P.top[2], 0.55)], [1, L.a(P.top[2], 0.55)]]) { ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); const d = ph ? 1 : -1; ctx.moveTo(cxl + d * 16, yy); ctx.bezierCurveTo(cxl + d * 16, yy + 14, cxl - d * 16, yy + 26, cxl - d * 16, yy + 40); ctx.stroke(); ctx.strokeStyle = ph ? 'rgba(255,248,226,0.55)' : L.a(P.top[0], 0.9); ctx.lineWidth = 9; ctx.stroke(); } }
        for (const sg of [-1, 1]) { ctx.strokeStyle = L.a(P.top[2], 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cxl + sg * 36, 230); ctx.lineTo(cxl + sg * 38, 1330); ctx.stroke(); }
      }
      for (let i = 0; i < 1600; i++) { const xx = (H2(seed + 40, i) - 0.5) * 660, yy = 240 + H2(seed + 41, i) * 1080; if ([-200, -70, 70, 200].some((c) => Math.abs(xx - c) < 40)) continue; ctx.fillStyle = i % 2 ? L.a(P.top[2], 0.28) : 'rgba(255,250,230,0.28)'; ctx.beginPath(); ctx.ellipse(xx, yy, 3.2, 2.2, 0, 0, TAU); ctx.fill(); }
      // folds: a dark crease with a lit lip beside it
      const folds = [[-250, 520, -150, 600, -90, 760], [250, 480, 160, 560, 120, 720], [-220, 900, -120, 960, -40, 1100], [230, 880, 140, 940, 60, 1080], [-60, 420, -20, 520, 10, 640]];
      for (const [a, b, c, d, e, f] of folds) { for (const [col, w, dx] of [[L.a(P.top[2], 0.16), 30, 0], [L.a(P.top[2], 0.28), 8, 0], ['rgba(255,246,220,0.22)', 14, 16]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a + dx, b); ctx.quadraticCurveTo(c + dx, d, e + dx, f); ctx.stroke(); } }
      // raglan seams with stitches
      for (const sg of [-1, 1]) { ctx.strokeStyle = L.a(P.top[2], 0.5); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sg * 120, 228); ctx.quadraticCurveTo(sg * 230, 330, sg * 300, 520); ctx.stroke(); ctx.setLineDash([7, 7]); ctx.strokeStyle = 'rgba(255,250,235,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sg * 128, 234); ctx.quadraticCurveTo(sg * 238, 334, sg * 308, 522); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore();
      // ribbed crew collar
      ctx.save(); ctx.lineCap = 'butt';
      ctx.strokeStyle = P.top[2]; ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(0, 196, 112, 52, 0, 0.12, Math.PI - 0.12); ctx.stroke();
      ctx.strokeStyle = P.top[1]; ctx.lineWidth = 26; ctx.stroke();
      for (let i = 0; i <= 40; i++) { const a = 0.15 + (Math.PI - 0.3) * i / 40, cx0 = Math.cos(a), sy0 = Math.sin(a); ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx0 * 100, 196 + sy0 * 41); ctx.lineTo(cx0 * 124, 196 + sy0 * 63); ctx.stroke(); }
      ctx.restore();
    }
    // ---- neck ----
    ctx.save(); ctx.rotate(tilt * 0.3);
    const np = L.rr(-54, 70, 108, 150, 44);
    L.solid(ctx, np, { fill: L.grad(ctx, -66, 0, 66, 0, [SKN[1], SKN[0], SKN[2]]), tex: 'grain', ta: 0.04, ts: 0.6 });
    ctx.save(); ctx.clip(np); ctx.fillStyle = L.a(SKN[2], 0.55); ctx.beginPath(); ctx.ellipse(0, 120 + k * 40, 110, 70, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = L.a(SKN[2], 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, 196); ctx.quadraticCurveTo(-30, 150, -46, 110); ctx.moveTo(40, 196); ctx.quadraticCurveTo(30, 150, 46, 110); ctx.stroke(); ctx.restore();
    ctx.restore();
    ctx.rotate(tilt);
    // ---- ears ----
    for (const sg of [-1, 1]) {
      const ex = sg * 112, ey = -6;
      L.solid(ctx, L.ell(ex, ey, 26, 40, sg * 0.18), { fill: L.rad(ctx, ex - sg * 6, ey - 10, 50, [SKN[0], SKN[1], SKN[2]]), shade: [SKN[2], 14, 0.5] });
      ctx.strokeStyle = L.a(SKN[2], 0.8); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(ex + sg * 4, ey - 2, 15, 28, sg * 0.18, sg > 0 ? -1.9 : -1.25, sg > 0 ? 1.25 : 1.9 + Math.PI * 0.4); ctx.stroke();
      ctx.fillStyle = L.a(SKN[2], 0.55); ctx.beginPath(); ctx.ellipse(ex + sg * 2, ey + 4, 8, 12, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,225,0.5)'; ctx.beginPath(); ctx.ellipse(ex + sg * 14, ey - 18, 4, 9, sg * 0.3, 0, TAU); ctx.fill();
    }
    // ---- face ----
    const cy = 142 + k * 52, jw = 92 - k * 6;
    const FP = [[-96, -128], [-110, -50], [-108, 14], [-96, 68], [-jw * 0.74, cy - 40], [-40, cy - 8], [0, cy], [40, cy - 8], [jw * 0.74, cy - 40], [96, 68], [108, 14], [110, -50], [96, -128], [0, -156]];
    const fp = L.path(FP);
    L.solid(ctx, fp, { fill: L.rad(ctx, -30, -30, 230, [[0, SKN[0]], [0.55, SKN[1]], [1, SKN[2]]]), tex: 'grain', ta: 0.05, ts: 0.6, shade: [SKN[2], 46, 0.55], lit: ['#FFF4E6', 26, 0.35] });
    ctx.save(); ctx.clip(fp);
    for (const sg of [-1, 1]) L.glow(ctx, sg * 60, 44, 54, '#F07A6A', blush + k * 0.15, 'source-over');
    // pores and freckles
    for (let i = 0; i < 260; i++) { const px = (H2(seed, i) - 0.5) * 200, py = -120 + H2(seed, i, 2) * 260; ctx.fillStyle = `rgba(150,80,60,${0.05 + H2(seed, i, 3) * 0.06})`; ctx.beginPath(); ctx.arc(px, py, 1.2 + H2(seed, i, 4) * 1.3, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 30 * P.freck; i++) { const px = (H2(seed + 1, i) - 0.5) * 150, py = 0 + H2(seed + 1, i, 2) * 50; ctx.fillStyle = `rgba(150,82,52,${0.18 + H2(seed + 1, i, 3) * 0.2})`; ctx.beginPath(); ctx.arc(px, py, 2 + H2(seed + 1, i, 4) * 2.4, 0, TAU); ctx.fill(); }
    // soft planes: temples, under the cheekbones, jaw
    ctx.fillStyle = L.a(SKN[2], 0.16); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 78, 70, 26, 50, sg * 0.3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,244,230,0.22)'; ctx.beginPath(); ctx.ellipse(0, cy - 22, 26, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = L.grad(ctx, -110, 0, 110, 0, ['rgba(255,245,235,0.12)', 'rgba(0,0,0,0)', L.a(SKN[2], 0.32)]); ctx.fillRect(-120, -170, 240, 340);
    ctx.fillStyle = L.rad(ctx, 0, -100, 160, [[0, L.a(HC[2], 0.30)], [0.5, L.a(HC[2], 0.12)], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.ellipse(0, -112, 150, 44, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = L.a(SKN[2], 0.16); ctx.lineWidth = 3; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 44, -2, 20, 0.6, Math.PI - 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sg * 26, 62); ctx.quadraticCurveTo(sg * (44 + k * 6), 86 + k * 10, sg * (36 + k * 14), 110 + k * 30); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,140,120,0.18)'; ctx.beginPath(); ctx.ellipse(4, 54, 16, 12, 0, 0, TAU); ctx.fill();
    if (P.beard) { for (let i = 0; i < 900; i++) { const a = H2(seed + 9, i) * Math.PI, r = 0.75 + H2(seed + 9, i, 2) * 0.25, bx = Math.cos(a) * jw * r, by = 40 + Math.sin(a) * (cy - 40) * r; ctx.fillStyle = 'rgba(30,22,20,0.35)'; ctx.fillRect(bx, by, 1.6, 2.6); } }
    ctx.restore();
    // ---- eyes ----
    const EY = -14 + (k > 0.5 ? (k - 0.5) * 6 : 0);
    for (const sg of [-1, 1]) {
      const ex = sg * 44, shut = eyes === 'shut' || k > 0.55, sleepy = eyes === 'sleepy' ? 0.45 : k * 0.8;
      // socket shadow
      ctx.fillStyle = L.a(SKN[2], 0.22); ctx.beginPath(); ctx.ellipse(ex, EY - 4, 36, 26, 0, 0, TAU); ctx.fill();
      if (shut) {
        ctx.strokeStyle = '#3A2018'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(ex, EY - 4 - k * 4, 24, 10 - k * 4, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        for (let l = 0; l < 7; l++) { const a = 0.4 + l * 0.38, lx = ex + Math.cos(a) * 24, ly = EY - 4 + Math.sin(a) * 6; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(a) * 5, ly + 7); ctx.stroke(); }
        if (k > 0.55) { ctx.strokeStyle = L.a(SKN[2], 0.6); ctx.lineWidth = 2.5; for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.moveTo(ex + sg * 28, EY - 8 + c * 8); ctx.lineTo(ex + sg * 40, EY - 14 + c * 11); ctx.stroke(); } if (k > 0.8) { ctx.fillStyle = 'rgba(200,235,255,0.85)'; ctx.beginPath(); ctx.ellipse(ex + sg * 22, EY + 10, 4, 6, 0, 0, TAU); ctx.fill(); } }
      } else {
        const oh = 17 * (1 - sleepy);
        const eye = new Path2D(); eye.moveTo(ex - 26, EY); eye.quadraticCurveTo(ex - 4, EY - oh * 1.7, ex + 26, EY - 2); eye.quadraticCurveTo(ex + 2, EY + 15, ex - 26, EY); eye.closePath();
        ctx.save(); ctx.fillStyle = '#FBF6F0'; ctx.fill(eye); ctx.clip(eye);
        ctx.fillStyle = 'rgba(150,110,110,0.35)'; ctx.fillRect(ex - 30, EY - 30, 60, 12);
        const ix = ex + lookX * 9, iy = EY - 2 + lookY * 5;
        ctx.fillStyle = L.rad(ctx, ix, iy, 15, [[0, P.iris[0]], [0.6, P.iris[1]], [1, P.iris[2]]]); ctx.beginPath(); ctx.arc(ix, iy, 14, 0, TAU); ctx.fill();
        ctx.strokeStyle = L.a(P.iris[2], 0.6); ctx.lineWidth = 1.2; for (let r = 0; r < 18; r++) { const a = r / 18 * TAU; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 6, iy + Math.sin(a) * 6); ctx.lineTo(ix + Math.cos(a) * 13, iy + Math.sin(a) * 13); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,14,10,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ix, iy, 14, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#100806'; ctx.beginPath(); ctx.arc(ix, iy, 6, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ix - 5, iy - 5, 3.6, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(ix + 5, iy + 4, 1.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.restore();
        ctx.strokeStyle = '#2A1610'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 27, EY + 1); ctx.quadraticCurveTo(ex - 4, EY - oh * 1.75, ex + 27, EY - 2); ctx.stroke();
        ctx.lineWidth = 2.2; for (let l = 0; l < 8; l++) { const u = l / 7, lx = lerp(ex - 22, ex + 24, u), ly = EY - oh * 1.5 * Math.sin(Math.PI * (0.15 + u * 0.75)) + 1; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + sg * 2, ly - 6, lx + (u - 0.4) * 9, ly - 8); ctx.stroke(); }
        ctx.strokeStyle = L.a(SKN[2], 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 22, EY + 6); ctx.quadraticCurveTo(ex, EY + 14, ex + 22, EY + 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex - 22, EY - oh * 1.5 - 8); ctx.quadraticCurveTo(ex, EY - oh * 2.1 - 10, ex + 24, EY - oh * 1.3 - 8); ctx.stroke();
      }
      // brows from single hairs
      const by0 = EY - 44 - k * 10;
      for (let h = 0; h < 34; h++) { const u = h / 33, bx = ex + sg * lerp(-24, 30, u), by = by0 - Math.sin(u * Math.PI) * 8 + H2(seed + 5, h, sg) * 4; ctx.strokeStyle = h % 4 ? HC[1] : HC[2]; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(bx, by + 5); ctx.lineTo(bx + sg * (5 + u * 6), by - 3 + u * 3); ctx.stroke(); }
    }
    // ---- nose ----
    ctx.strokeStyle = L.a(SKN[2], 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.quadraticCurveTo(-16, 30, -20, 48); ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,236,0.55)'; ctx.beginPath(); ctx.ellipse(4, 20, 6, 26, 0.05, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(4, 52, 8, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = L.a(SKN[2], 0.75); ctx.lineWidth = 3.5; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 16, 56, 9, sg > 0 ? -0.6 : Math.PI - 1.2, sg > 0 ? 1.2 : Math.PI + 0.6); ctx.stroke(); }
    ctx.fillStyle = 'rgba(70,30,24,0.75)'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 9, 62, 5, 3, sg * 0.4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = L.a(SKN[2], 0.35); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, 70); ctx.lineTo(-5, 84 + k * 10); ctx.moveTo(6, 70); ctx.lineTo(5, 84 + k * 10); ctx.stroke();
    // ---- mouth ----
    const my = 96 + k * 26;
    if (k > 0.05) {
      const mw = 26 + 22 * k, mh = 8 + 70 * k;
      const mp = L.ell(0, my, mw, mh);
      ctx.save(); ctx.fillStyle = L.rad(ctx, 0, my + mh * 0.2, mh, ['#3A0E12', '#5E1A1E', '#8A3434']); ctx.fill(mp); ctx.clip(mp);
      ctx.fillStyle = '#2A080A'; ctx.beginPath(); ctx.ellipse(0, my - mh * 0.05, mw * 0.5, mh * 0.55, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = L.grad(ctx, 0, my - 20, 0, my + 20, ['#9A3A3A', '#6E2226']); ctx.beginPath(); ctx.ellipse(0, my - mh * 0.62, 7, 10 * k, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = L.grad(ctx, 0, my + mh * 0.3, 0, my + mh, ['#E07A78', '#B84E52']); ctx.beginPath(); ctx.ellipse(0, my + mh * 0.82, mw * 0.85, mh * 0.42, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(120,30,36,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, my + mh * 0.5); ctx.lineTo(0, my + mh * 0.95); ctx.stroke();
      ctx.fillStyle = '#FFFBF2'; for (const sg of [-1, 1]) { for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.roundRect(sg > 0 ? q * 11 - 1 : -q * 11 - 10, my - mh + 1, 11, 9, 3); ctx.fill(); ctx.beginPath(); ctx.roundRect(sg > 0 ? q * 10 : -q * 10 - 9, my + mh - 9, 9, 8, 3); ctx.fill(); } }
      ctx.restore();
      ctx.strokeStyle = '#B85A56'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, my, mw + 2, mh + 2, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,210,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, my, mw + 4, mh + 4, 0, 1.1, 2.0); ctx.stroke();
    } else {
      const sm = mouth === 'smile' ? 1 : 0;
      ctx.fillStyle = L.grad(ctx, 0, 84, 0, 110, ['#D9827A', '#B8605C']);
      ctx.beginPath(); ctx.moveTo(-30, 96 - sm * 4); ctx.quadraticCurveTo(-14, 86, 0, 90); ctx.quadraticCurveTo(14, 86, 30, 96 - sm * 4); ctx.quadraticCurveTo(0, 100 + sm * 6, -30, 96 - sm * 4); ctx.fill();
      ctx.fillStyle = L.grad(ctx, 0, 96, 0, 116, ['#E99A90', '#C8706A']); ctx.beginPath(); ctx.moveTo(-28, 97 - sm * 4); ctx.quadraticCurveTo(0, 101 + sm * 7, 28, 97 - sm * 4); ctx.quadraticCurveTo(0, 120 + sm * 4, -28, 97 - sm * 4); ctx.fill();
      ctx.strokeStyle = '#7A3430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-31, 96 - sm * 5); ctx.quadraticCurveTo(0, 101 + sm * 7, 31, 96 - sm * 5); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,235,0.6)'; ctx.beginPath(); ctx.ellipse(-6, 108, 9, 3, 0, 0, TAU); ctx.fill();
    }
    // ---- front hair: a cap, then locks with uneven tips, then strands along the locks ----
    const cap = P.short ? [[-114, -40], [-126, -140], [-80, -218], [0, -240], [82, -218], [128, -140], [114, -40], [96, -130], [0, -160], [-96, -130]] : [[-118, -10], [-130, -130], [-96, -222], [-10, -256], [86, -230], [134, -140], [122, -20], [104, -70], [80, -150], [0, -172], [-84, -150], [-106, -60]];
    L.solid(ctx, cap, { fill: L.grad(ctx, -120, -250, 120, -40, HC), shade: [HC[2], 34, 0.5], lit: [P.hairHi, 18, 0.3] });
    const NL = P.short ? 9 : 13, tipBase = P.short ? -112 : -74;
    const locks = [];
    for (let i = 0; i < NL; i++) {
      const u = i / (NL - 1), rx = lerp(-76, 70, u), side = Math.abs(u - 0.5) * 2, sweep = P.short ? 0.4 : 1;
      const tx = lerp(-118, 116, u) + 26 * sweep * (1 - side) + (H2(seed + 20, i) - 0.5) * 16;
      const ty = tipBase - 40 * sweep * (1 - u) + 18 * sweep * u - 18 * side + (H2(seed + 21, i) - 0.5) * 34 + (side > 0.75 ? 70 * (side - 0.75) / 0.25 : 0), wR = 36 - side * 8;
      locks.push({ rx, ry: -222 + side * 34, tx, ty, wR, u });
    }
    locks.sort((p, q) => Math.abs(q.u - 0.42) - Math.abs(p.u - 0.42));
    for (const lk of locks) {
      const { rx, ry, tx, ty, wR } = lk, mx = lerp(rx, tx, 0.5) + (tx - rx) * 0.25, my = lerp(ry, ty, 0.45) - 8;
      const ang = Math.atan2(ty - ry, tx - rx), nx = -Math.sin(ang), ny = Math.cos(ang);
      const sh = [[rx - nx * wR, ry - ny * wR], [mx - nx * wR * 0.7, my - ny * wR * 0.7], [tx + Math.cos(ang) * 6, ty + Math.sin(ang) * 6], [mx + nx * wR * 0.6, my + ny * wR * 0.6], [rx + nx * wR, ry + ny * wR]];
      L.solid(ctx, sh, { fill: L.grad(ctx, rx - nx * wR, ry, rx + nx * wR, ty, [P.hairHi, HC[0], HC[1], HC[2]]), shade: [HC[2], 12, 0.55] });
      ctx.save(); ctx.clip(L.path(sh)); ctx.lineCap = 'round';
      for (let q = 0; q < 26; q++) { const v = (q / 25 - 0.5) * 1.7, c = H2(seed + 22, q, Math.round(rx)); ctx.strokeStyle = c < 0.2 ? L.a(P.hairHi, 0.75) : c < 0.65 ? L.a(HC[1], 0.7) : L.a(HC[2], 0.6); ctx.lineWidth = 1.3 + c * 1.6; ctx.beginPath(); ctx.moveTo(rx + nx * wR * v, ry + ny * wR * v); ctx.quadraticCurveTo(mx + nx * wR * v * 0.65, my + ny * wR * v * 0.65, tx + nx * v * 4, ty); ctx.stroke(); }
      ctx.restore();
    }
    // strands over the crown and a soft sheen
    ctx.save(); ctx.clip(L.path(cap)); ctx.lineCap = 'round';
    for (let i = 0; i < 220; i++) { const u = H2(seed + 7, i), a0 = lerp(-2.9, -0.25, u), r = 150 + H2(seed + 8, i) * 90, c = H2(seed + 11, i); ctx.strokeStyle = c < 0.2 ? L.a(P.hairHi, 0.6) : c < 0.6 ? L.a(HC[1], 0.6) : L.a(HC[2], 0.5); ctx.lineWidth = 1.2 + H2(seed + 12, i) * 2; ctx.beginPath(); ctx.moveTo(10, -232); ctx.quadraticCurveTo(Math.cos(a0) * r * 0.55, -150 + Math.sin(a0) * r * 0.62 - 30, Math.cos(a0) * r * 0.78, -120 + Math.sin(a0) * r * 0.5); ctx.stroke(); }
    ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = L.a(P.hairHi, 0.22); ctx.lineWidth = 24; ctx.beginPath(); ctx.ellipse(0, -150, 104, 62, 0, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    ctx.restore();
    // sideburns over the top of the ears
    for (const sg of [-1, 1]) L.solid(ctx, [[sg * 98, -110], [sg * 124, -96], [sg * 120, -30], [sg * 108, -10], [sg * 100, -60]], { fill: L.grad(ctx, sg * 100, -110, sg * 120, -10, [HC[1], HC[2]]) });
    // a few flyaways
    ctx.strokeStyle = L.a(HC[1], 0.7); ctx.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = -2.6 + i * 0.22, r = P.short ? 214 : 238; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.55, -110 + Math.sin(a) * r * 0.55); ctx.quadraticCurveTo(Math.cos(a) * r * 0.62, -110 + Math.sin(a) * r * 0.62 - 6, Math.cos(a + 0.1) * r * 0.66, -110 + Math.sin(a + 0.1) * r * 0.66 + Math.sin(t * 1.5 + i) * 3); ctx.stroke(); }
    ctx.restore();
  }

  // a hand coming up to cover a yawn (k 0..1), palm facing the viewer, in face coordinates of person2
  function yawnHand(ctx, x, y, s, k, look = 'main') {
    if (k <= 0.01) return; const SKN = LOOKS[look].skin;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(lerp(150, 70, k), lerp(420, 150, k)); ctx.rotate(lerp(0.5, -0.35, k));
    L.limb(ctx, 0, 360, 46, 0, 60, 40, [SKN[0], SKN[1], SKN[2]]);
    const palm = L.rr(-46, -20, 92, 100, 36); L.solid(ctx, palm, { fill: L.rad(ctx, -10, 20, 90, SKN), shade: [SKN[2], 18, 0.5], tex: 'skin', ta: 0.06, ts: 0.3 });
    for (let f = 0; f < 4; f++) { const fx = -36 + f * 24; L.limb(ctx, fx, -10, 12, fx + (f - 1.5) * 3, -70 - (f === 1 || f === 2 ? 14 : 0), 10, SKN); ctx.strokeStyle = L.a(SKN[2], 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx - 6, -44); ctx.lineTo(fx + 6, -44); ctx.stroke(); ctx.fillStyle = 'rgba(255,236,226,0.8)'; ctx.beginPath(); ctx.ellipse(fx + (f - 1.5) * 3, -72 - (f === 1 || f === 2 ? 14 : 0), 6, 7, 0, 0, TAU); ctx.fill(); }
    L.limb(ctx, 40, 50, 14, 72, 0, 11, SKN);
    ctx.strokeStyle = L.a(SKN[2], 0.4); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-30, 30); ctx.quadraticCurveTo(0, 50, 30, 24); ctx.moveTo(-20, 56); ctx.quadraticCurveTo(10, 40, 34, 60); ctx.stroke();
    ctx.restore();
  }

  // ---------- rooms with no empty walls ----------
  function wallpaper(cx, x0, y0, x1, y1, base, motif, seed = 1) {
    cx.fillStyle = L.grad(cx, 0, y0, 0, y1, base); cx.fillRect(x0, y0, x1 - x0, y1 - y0);
    cx.save(); cx.beginPath(); cx.rect(x0, y0, x1 - x0, y1 - y0); cx.clip(); L.tex(cx, 'cloud', 0.12, { s: 2 });
    for (let x = x0; x < x1; x += 44) { cx.fillStyle = 'rgba(255,255,255,0.07)'; cx.fillRect(x, y0, 18, y1 - y0); }
    for (let r = 0; (y0 + r * 96) < y1; r++) for (let q = 0; (x0 + q * 88) < x1 + 88; q++) {
      const fx = x0 + q * 88 + (r % 2) * 44, fy = y0 + r * 96 + 40;
      cx.fillStyle = motif[1]; for (let p = 0; p < 2; p++) { cx.beginPath(); cx.ellipse(fx + (p ? 10 : -10), fy + 12, 9, 4, p ? 0.6 : -0.6, 0, TAU); cx.fill(); }
      cx.strokeStyle = motif[1]; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(fx, fy + 4); cx.quadraticCurveTo(fx + 3, fy + 14, fx, fy + 24); cx.stroke();
      cx.fillStyle = motif[0]; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; cx.beginPath(); cx.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 3.4, a, 0, TAU); cx.fill(); }
      cx.fillStyle = motif[2]; cx.beginPath(); cx.arc(fx, fy, 3, 0, TAU); cx.fill();
    }
    cx.restore();
  }
  function frame(cx, x, y, w, h, paint) {
    L.solid(cx, L.rr(x - 18, y - 18, w + 36, h + 36, 4), { fill: L.grad(cx, x, y, x + w, y + h, ['#F4D78A', '#C8963E', '#7A5420']), tex: 'wood', ta: 0.25, drop: [8, 14, 22, 'rgba(50,25,5,0.4)'], shade: ['#5A3A10', 10, 0.5] });
    cx.strokeStyle = 'rgba(255,240,190,0.7)'; cx.lineWidth = 2; cx.strokeRect(x - 10, y - 10, w + 20, h + 20);
    cx.fillStyle = '#F6EEDC'; cx.fillRect(x - 6, y - 6, w + 12, h + 12);
    cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); paint(cx, x, y, w, h); L.tex(cx, 'fiber', 0.08, { s: 0.5 }); cx.restore();
    cx.fillStyle = 'rgba(255,255,255,0.12)'; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + w * 0.5, y); cx.lineTo(x, y + h * 0.6); cx.fill();
  }
  const landscape = (c, x, y, w, h) => { c.fillStyle = L.grad(c, 0, y, 0, y + h, ['#9EC6E6', '#F6E0B8']); c.fillRect(x, y, w, h); c.fillStyle = '#FFF2C8'; c.beginPath(); c.arc(x + w * 0.7, y + h * 0.35, w * 0.09, 0, TAU); c.fill(); c.fillStyle = '#8A9CC0'; c.beginPath(); c.moveTo(x, y + h * 0.7); c.lineTo(x + w * 0.3, y + h * 0.4); c.lineTo(x + w * 0.55, y + h * 0.65); c.lineTo(x + w * 0.8, y + h * 0.45); c.lineTo(x + w, y + h * 0.6); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = '#6E9A5A'; c.beginPath(); c.moveTo(x, y + h * 0.82); c.quadraticCurveTo(x + w * 0.5, y + h * 0.68, x + w, y + h * 0.8); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); for (let i = 0; i < 6; i++) { const tx = x + w * (0.1 + i * 0.15), ty = y + h * 0.84; c.fillStyle = '#3E6A3E'; c.beginPath(); c.moveTo(tx, ty - h * 0.14); c.lineTo(tx - 7, ty); c.lineTo(tx + 7, ty); c.fill(); } };
  const portrait = (c, x, y, w, h) => { c.fillStyle = L.grad(c, 0, y, 0, y + h, ['#E8D2B0', '#C9A880']); c.fillRect(x, y, w, h); c.fillStyle = '#5E3A2A'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.42, w * 0.24, h * 0.26, 0, 0, TAU); c.fill(); c.fillStyle = '#F0C8A4'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.48, w * 0.17, h * 0.2, 0, 0, TAU); c.fill(); c.fillStyle = '#6E86B8'; c.beginPath(); c.ellipse(x + w / 2, y + h * 1.02, w * 0.4, h * 0.36, 0, 0, TAU); c.fill(); };
  function books(cx, x, y, wTot, seed) {
    let bx = x; const pal = ['#C9594A', '#4E7FA0', '#E0B252', '#6F9E78', '#8E6AA6', '#D98A5A', '#3E5A7A', '#B9A074'];
    while (bx < x + wTot - 20) {
      const i = Math.round(bx), bw = 22 + H2(seed, i) * 22, bh = 110 + H2(seed, i, 2) * 70, col = pal[Math.floor(H2(seed, i, 3) * pal.length)], lean = bx > x + wTot - 80 ? 0.22 : 0;
      cx.save(); cx.translate(bx + bw / 2, y); cx.rotate(lean);
      L.solid(cx, L.rr(-bw / 2, -bh, bw, bh, 3), { fill: L.grad(cx, -bw / 2, 0, bw / 2, 0, [L.mix(col, '#FFFFFF', 0.25), col, L.mix(col, '#200C08', 0.45)]), tex: 'fiber', ta: 0.15, ts: 0.4, ink: 'rgba(40,24,16,0.45)', lw: 2 });
      cx.fillStyle = 'rgba(255,236,180,0.75)'; cx.fillRect(-bw / 2 + 3, -bh + 14, bw - 6, 4); cx.fillRect(-bw / 2 + 3, -22, bw - 6, 4);
      cx.fillStyle = 'rgba(255,250,235,0.55)'; for (let l = 0; l < 3; l++) cx.fillRect(-3, -bh + 34 + l * 12, 6 + (l % 2) * 4 - 3, 6);
      cx.restore(); bx += bw + 2 + (lean ? 40 : 0);
    }
  }
  function lamp(cx, x, y, on = 1) {
    L.glow(cx, x, y - 60, 420, '#FFC873', 0.55 * on);
    L.solid(cx, L.rr(x - 12, y - 10, 24, 150, 8), { fill: L.grad(cx, x - 12, 0, x + 12, 0, ['#F4E0B0', '#B08A40', '#6A4A1A']) });
    L.solid(cx, L.ell(x, y + 150, 70, 20), { fill: L.grad(cx, x - 70, 0, x + 70, 0, ['#F4E0B0', '#B08A40', '#5A3A10']), drop: [0, 10, 20, 'rgba(40,20,0,0.4)'] });
    const sh = [[x - 70, y - 150], [x + 70, y - 150], [x + 120, y], [x - 120, y]];
    L.solid(cx, sh, { fill: L.grad(cx, 0, y - 150, 0, y, ['#FFF2C8', '#FFD98A']), tex: 'fiber', ta: 0.3, ts: 0.5, ink: 'rgba(120,80,20,0.5)', lw: 3 });
    cx.save(); cx.clip(L.path(sh, { smooth: false })); for (let i = 0; i < 18; i++) { cx.strokeStyle = 'rgba(200,140,60,0.18)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x - 70 + i * 8, y - 150); cx.lineTo(x - 120 + i * 13.5, y); cx.stroke(); } cx.restore();
    L.glow(cx, x, y + 10, 160, '#FFF0C0', 0.7 * on);
  }
  function curtain(cx, x, y, w, h, col, side) {
    const n = 7; for (let i = 0; i < n; i++) { const fx = x + i * w / n; cx.fillStyle = L.grad(cx, fx, 0, fx + w / n, 0, [L.mix(col, '#2A1008', 0.35), col, L.mix(col, '#FFFFFF', 0.25), col]); cx.beginPath(); cx.moveTo(fx, y); cx.lineTo(fx + w / n + 1, y); cx.quadraticCurveTo(fx + w / n + side * 18, y + h * 0.7, fx + w / n + side * (i * 6), y + h); cx.lineTo(fx + side * (i * 6 - 6), y + h); cx.quadraticCurveTo(fx + side * 14, y + h * 0.7, fx, y); cx.fill(); }
    cx.save(); cx.globalAlpha = 0.12; cx.beginPath(); cx.rect(x - 40, y, w + 80, h); cx.clip(); L.tex(cx, 'fiber', 1, { s: 0.6 }); cx.restore();
  }
  function quilt(cx, y) {
    const pal = [['#F2C6A6', '#E39A7A'], ['#BFD8C8', '#8EB8A2'], ['#F4E2A6', '#E2C470'], ['#C8CDEB', '#9EA6D6']];
    cx.save(); const qp = L.path([[-60, y + 40], [300, y - 10], [780, y - 10], [1140, y + 40], [1140, 2200], [-60, 2200]]); cx.fillStyle = '#F4E6D0'; cx.fill(qp); cx.clip(qp);
    for (let r = 0; r < 10; r++) for (let q = 0; q < 10; q++) { const px = -60 + q * 124, py = y - 10 + r * 124, p = pal[(r * 3 + q) % 4]; cx.fillStyle = L.grad(cx, px, py, px + 124, py + 124, p); cx.fillRect(px, py, 124, 124); cx.fillStyle = 'rgba(255,255,255,0.35)'; cx.beginPath(); cx.moveTo(px + 62, py + 18); cx.lineTo(px + 106, py + 62); cx.lineTo(px + 62, py + 106); cx.lineTo(px + 18, py + 62); cx.fill(); cx.setLineDash([6, 6]); cx.strokeStyle = 'rgba(120,80,60,0.45)'; cx.lineWidth = 2.5; cx.strokeRect(px + 8, py + 8, 108, 108); cx.setLineDash([]); }
    L.tex(cx, 'fiber', 0.2, { s: 0.5 }); L.tex(cx, 'cloud', 0.18, { s: 3 });
    for (let i = 0; i < 6; i++) { cx.strokeStyle = 'rgba(90,50,30,0.10)'; cx.lineWidth = 40; cx.beginPath(); cx.moveTo(-60 + i * 230, y + 20); cx.quadraticCurveTo(i * 230 + 40, y + 300, i * 230 - 30, 1950); cx.stroke(); }
    cx.restore();
  }
  // evening bedroom: wallpaper, frames, shelf with books, lamp, window with curtains, headboard and pillows
  const bedroom = (cx) => {
    wallpaper(cx, -100, -100, 1180, 1500, ['#F4E2C6', '#EED2AE'], ['rgba(214,120,110,0.32)', 'rgba(110,150,100,0.34)', 'rgba(220,170,80,0.5)'], 3);
    // window, dusk outside
    windowFrame(cx, 690, 420, 330, 440, (c) => { c.fillStyle = L.grad(c, 0, 420, 0, 860, ['#4A4E96', '#C77A8A', '#F6B880']); c.fillRect(660, 400, 400, 480); L.glow(c, 860, 640, 120, '#FFF4D0', 0.5); c.fillStyle = '#FFF8E0'; c.beginPath(); c.arc(930, 520, 16, 0, TAU); c.fill(); for (let i = 0; i < 7; i++) { const x = 680 + i * 50, h = 90 + H2(91, i) * 140; c.fillStyle = L.grad(c, x, 0, x + 48, 0, ['#5A4A7A', '#3A2E5A']); c.fillRect(x, 870 - h, 46, h); for (let r = 0; r < h / 26 - 1; r++) for (let q = 0; q < 2; q++) if (H2(92, i, r * 2 + q) > 0.5) { c.fillStyle = '#FFD98A'; c.fillRect(x + 8 + q * 18, 880 - h + r * 26, 10, 13); } } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(680 + H2(93, i) * 330, 430 + H2(94, i) * 160, 2, 2); } });
    curtain(cx, 600, 360, 120, 640, '#C9665A', -1); curtain(cx, 990, 360, 130, 640, '#C9665A', 1);
    L.solid(cx, L.rr(570, 340, 580, 18, 9), { fill: L.grad(cx, 0, 340, 0, 358, ['#F4D78A', '#8A6424']) }); for (const fx of [566, 1150]) L.solid(cx, L.ell(fx, 349, 18), { fill: L.rad(cx, fx - 6, 343, 22, ['#FFF0B0', '#B08A40', '#6A4A10']) });
    // frames on the left
    frame(cx, 60, 430, 190, 150, landscape); frame(cx, 300, 470, 110, 140, portrait);
    // shelf with books, clock and a small plant
    L.solid(cx, L.rr(20, 820, 420, 24, 4), { fill: L.grad(cx, 0, 820, 0, 844, ['#C99A62', '#7A4E24']), tex: 'wood', ta: 0.35, drop: [6, 16, 18, 'rgba(60,30,0,0.4)'] });
    for (const bx of [70, 380]) L.solid(cx, [[bx, 844], [bx + 20, 844], [bx + 20, 900], [bx, 870]], { fill: '#6A4A2A' });
    books(cx, 30, 820, 250, 17);
    L.solid(cx, L.ell(345, 770, 38), { fill: L.rad(cx, 335, 760, 46, ['#FFFDF6', '#E8DCC4']), ink: '#8A3A30', lw: 7, drop: [4, 8, 12, 'rgba(60,30,0,0.35)'] }); cx.strokeStyle = '#3A2A20'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(345, 770); cx.lineTo(345, 744); cx.moveTo(345, 770); cx.lineTo(364, 778); cx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cx.fillStyle = '#5A4030'; cx.fillRect(345 + Math.cos(a) * 30 - 1.5, 770 + Math.sin(a) * 30 - 1.5, 3, 3); } for (const sg of [-1, 1]) L.solid(cx, L.ell(345 + sg * 26, 732, 12), { fill: '#D9A040', ink: '#7A5420', lw: 2 });
    plant(cx, 410, 818, 0.55);
    // headboard with buttons and pillows
    L.solid(cx, L.rr(150, 1010, 780, 420, 60), { fill: L.grad(cx, 150, 1010, 930, 1400, ['#A9C4D6', '#7E9EB6', '#4E6E86']), tex: 'fiber', ta: 0.3, ts: 0.6, drop: [0, 20, 30, 'rgba(40,30,30,0.35)'], shade: ['#2E4A5E', 40, 0.5] });
    for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) { const bx = 230 + q * 124 + (r % 2) * 62, by = 1080 + r * 90; if (bx > 900) continue; cx.fillStyle = 'rgba(30,50,66,0.5)'; cx.beginPath(); cx.arc(bx, by, 8, 0, TAU); cx.fill(); cx.strokeStyle = 'rgba(30,50,66,0.25)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(bx + 62, by + 90); cx.moveTo(bx, by); cx.lineTo(bx - 62, by + 90); cx.stroke(); }
    for (const [px, rot] of [[300, -0.06], [780, 0.06]]) { L.solid(cx, L.rr(px - 170, 1200, 340, 190, 70), { fill: L.rad(cx, px - 40, 1250, 260, ['#FFFFFF', '#EEE6DA', '#C8BBA8']), tex: 'fiber', ta: 0.15, shade: ['#9A8A78', 30, 0.5], drop: [0, 12, 20, 'rgba(40,30,20,0.3)'] }); cx.strokeStyle = 'rgba(150,130,110,0.35)'; cx.lineWidth = 4; for (let f = 0; f < 3; f++) { cx.beginPath(); cx.moveTo(px - 140 + f * 20, 1220 + f * 40); cx.quadraticCurveTo(px - 60, 1260 + f * 30, px - 110 + f * 30, 1350); cx.stroke(); } }
    // bedside table with lamp, mug and book
    L.solid(cx, L.rr(870, 1180, 260, 300, 10), { fill: L.grad(cx, 870, 0, 1130, 0, ['#D8A870', '#A8743F', '#6A4220']), tex: 'wood', ta: 0.35, drop: [0, 14, 20, 'rgba(40,20,0,0.4)'] });
    cx.strokeStyle = 'rgba(60,30,10,0.5)'; cx.lineWidth = 3; cx.strokeRect(890, 1260, 220, 90); L.solid(cx, L.ell(1000, 1305, 16, 8), { fill: '#E8C56A' });
    lamp(cx, 1010, 1010, 1);
    L.solid(cx, L.rr(890, 1150, 110, 30, 4), { fill: L.grad(cx, 0, 1150, 0, 1180, ['#4E7FA0', '#2E5A7A']), ink: 'rgba(30,20,10,0.4)', lw: 2 }); cx.fillStyle = '#F6EEDC'; cx.fillRect(894, 1170, 102, 6);
    // warm light falloff and vignette
    L.glow(cx, 1000, 980, 900, '#FFB860', 0.22);
    cx.fillStyle = L.rad(cx, 540, 900, 1300, [[0, 'rgba(0,0,0,0)'], [0.65, 'rgba(40,20,10,0.12)'], [1, 'rgba(40,20,10,0.5)']]); cx.fillRect(-100, -100, 1300, 2200);
  };

  // ---------- cutaway head in profile (facing right): skull, brain, airway, jaw muscle, vessels ----------
  function cutHead(ctx, t, { k = 0, air = 0, blood = 0 } = {}) {
    const jaw = k * 0.36, PX = 560, PY = 905; // jaw hinge
    const rotJ = (p) => { const dx = p[0] - PX, dy = p[1] - PY, c = Math.cos(jaw), s = Math.sin(jaw); return [PX + dx * c - dy * s, PY + dx * s + dy * c]; };
    const upper = [[300, 960], [292, 760], [360, 610], [480, 540], [620, 556], [720, 628], [768, 726], [774, 772], [800, 820], [838, 872], [800, 898], [796, 920], [610, 930]];
    const lower = [[610, 930], [794, 934], [800, 960], [786, 1010], [772, 1060], [720, 1092], [640, 1090]].map(rotJ);
    const neck = [[640, 1090], ...[[640, 1090]].map(rotJ), [660, 1300], [380, 1300], [360, 1120], [300, 960]];
    const outline = [...upper, ...lower, [650, 1180], [660, 1320], [370, 1320], [350, 1110]];
    const torso = [[360, 1240], [210, 1320], [70, 1420], [-60, 1620], [-60, 2000], [1140, 2000], [1140, 1620], [1010, 1420], [870, 1320], [680, 1240]];
    L.solid(ctx, torso, { fill: L.grad(ctx, 0, 1240, 0, 1920, ['rgba(255,214,190,0.24)', 'rgba(200,150,140,0.12)']), ink: 'rgba(255,214,190,0.6)', lw: 5 });
    ctx.save(); ctx.clip(L.path(torso)); L.tex(ctx, 'skin', 0.05, { s: 0.5 });
    for (const sg of [-1, 1]) { const x0 = 530 + sg * 40; L.solid(ctx, [[x0, 1400], [x0 + sg * 120, 1380], [x0 + sg * 300, 1400], [x0 + sg * 420, 1440], [x0 + sg * 416, 1468], [x0 + sg * 300, 1430], [x0 + sg * 120, 1414], [x0, 1430]], { fill: L.grad(ctx, x0, 1380, x0 + sg * 420, 1460, ['#F6EAD2', '#D8C29C']), shade: ['#7A6248', 8, 0.5] }); }
    for (const sg of [-1, 1]) L.solid(ctx, L.ell(530 + sg * 230, 1760, 190, 260, sg * 0.1), { fill: L.rad(ctx, 530 + sg * 200, 1700, 300, ['rgba(255,170,170,0.55)', 'rgba(200,90,100,0.35)']) });
    ctx.restore();
    L.solid(ctx, L.rr(556, 1300, 56, 520, 26), { fill: L.grad(ctx, 556, 0, 612, 0, ['#F2C8C0', '#C88C8C']) }); for (let r = 0; r < 20; r++) { ctx.strokeStyle = 'rgba(255,240,235,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(560, 1312 + r * 25); ctx.lineTo(608, 1312 + r * 25); ctx.stroke(); }
    // skin silhouette, translucent
    L.solid(ctx, outline, { fill: L.grad(ctx, 300, 540, 840, 1300, ['rgba(255,214,190,0.30)', 'rgba(230,160,140,0.22)']), ink: 'rgba(255,214,190,0.75)', lw: 5 });
    ctx.save(); ctx.clip(L.path(outline)); L.tex(ctx, 'skin', 0.06, { s: 0.5 }); ctx.restore();
    // skull with porous bone texture
    const skull = [[330, 900], [324, 760], [384, 640], [488, 584], [610, 596], [692, 650], [730, 730], [726, 790], [690, 830], [640, 850], [560, 880], [470, 930], [380, 950]];
    L.solid(ctx, skull, { fill: L.grad(ctx, 330, 580, 730, 950, ['#F6EAD2', '#E2CFAE', '#B89E78']), shade: ['#7A6248', 30, 0.5] });
    ctx.save(); ctx.clip(L.path(skull)); for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(140,110,80,${0.15 + H2(51, i) * 0.2})`; ctx.beginPath(); ctx.arc(330 + H2(52, i) * 400, 580 + H2(53, i) * 370, 1.5 + H2(54, i) * 2.5, 0, TAU); ctx.fill(); } ctx.restore();
    // brain with gyri
    const brain = [[360, 820], [358, 730], [410, 650], [500, 612], [600, 622], [668, 668], [694, 740], [670, 800], [600, 826], [520, 838], [440, 846]];
    const bp = L.path(brain);
    L.solid(ctx, bp, { fill: L.rad(ctx, 520, 700, 240, ['#FFC4C0', '#F09A9C', '#C86A74']), shade: ['#8E3E4E', 22, 0.5] });
    ctx.save(); ctx.clip(bp); ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x0 = 360 + H2(55, i) * 330, y0 = 620 + H2(56, i) * 220; ctx.strokeStyle = 'rgba(140,50,66,0.55)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x0, y0); let x = x0, y = y0, a = H2(57, i) * TAU; for (let q = 0; q < 6; q++) { a += (H2(58, i, q) - 0.5) * 2.2; const nx = x + Math.cos(a) * 18, ny = y + Math.sin(a) * 18; ctx.quadraticCurveTo(x + Math.cos(a + 1) * 10, y + Math.sin(a + 1) * 10, nx, ny); x = nx; y = ny; } ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,230,230,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const x0 = 370 + H2(59, i) * 300, y0 = 630 + H2(60, i) * 160; ctx.beginPath(); ctx.arc(x0, y0, 10 + H2(61, i) * 10, -2.6, -0.6); ctx.stroke(); }
    ctx.restore();
    // cerebellum with fine folds and the brainstem
    const cb = L.ell(430, 860, 70, 40, -0.15); L.solid(ctx, cb, { fill: L.rad(ctx, 420, 850, 80, ['#F4A6A8', '#C26A76']) }); ctx.save(); ctx.clip(cb); ctx.strokeStyle = 'rgba(130,46,62,0.6)'; ctx.lineWidth = 2.5; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(430, 860, 70 - i * 5, 40 - i * 3, -0.15, 0.1, Math.PI - 0.1); ctx.stroke(); } ctx.restore();
    L.solid(ctx, [[490, 840], [530, 836], [540, 960], [520, 1060], [490, 1060], [484, 960]], { fill: L.grad(ctx, 484, 0, 540, 0, ['#F6C2B8', '#D98C8C']) });
    // nasal cavity with curled turbinates and the airway down the throat
    const nas = [[680, 790], [752, 818], [784, 862], [766, 884], [700, 896], [626, 902], [616, 858]];
    L.solid(ctx, nas, { fill: 'rgba(70,24,34,0.72)', ink: 'rgba(232,138,140,0.6)', lw: 3 });
    ctx.save(); ctx.clip(L.path(nas)); for (let q = 0; q < 3; q++) { L.solid(ctx, L.ell(670 + q * 8, 824 + q * 24, 46 - q * 4, 9, 0.12), { fill: L.grad(ctx, 620, 0, 720, 0, ['#F4A0A2', '#C8606A']) }); } ctx.restore();
    const mouthTop = 932, mouthBot = rotJ([780, 950])[1];
    const airway = [[610, 900], [560, 905], [548, 960], [552, 1100], [560, 1320], [610, 1320], [612, 1100], [606, 990], [640, mouthBot - 6], [790, mouthBot], [796, mouthTop], [640, mouthTop - 4]];
    L.solid(ctx, airway, { fill: L.grad(ctx, 540, 900, 800, 1320, ['#4A1420', '#2A0A12']), ink: '#E07A82', lw: 4 });
    // tongue on the lower jaw
    L.solid(ctx, [[600, 1000], [700, 970], [780, 965], [760, 1000], [660, 1030]].map(rotJ), { fill: L.grad(ctx, 600, 960, 780, 1030, ['#F49A9A', '#C85A62']) });
    // teeth
    ctx.fillStyle = '#FFFBF0'; for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.roundRect(700 + q * 15, mouthTop - 14, 13, 18, 3); ctx.fill(); const p = rotJ([700 + q * 15, 948]); ctx.beginPath(); ctx.roundRect(p[0], p[1] - 4, 13, 16, 3); ctx.fill(); }
    // lips in profile
    L.solid(ctx, [[790, mouthTop - 26], [812, mouthTop - 14], [806, mouthTop + 2], [786, mouthTop - 2]], { fill: L.grad(ctx, 786, 0, 812, 0, ['#E8968C', '#C46A66']) });
    L.solid(ctx, [[786, 942], [808, 948], [804, 970], [784, 966]].map(rotJ), { fill: L.grad(ctx, 784, 0, 808, 0, ['#EBA29A', '#C8706A']) });
    // lower jaw bone
    L.solid(ctx, [[560, 880], [600, 900], [640, 1040], [770, 1046], [780, 1074], [700, 1086], [610, 1070], [570, 1000]].map(rotJ), { fill: L.grad(ctx, 560, 880, 780, 1080, ['#F6EAD2', '#D8C29C', '#A88A62']), shade: ['#7A6248', 14, 0.5] });
    // masseter: a red muscle with fibres from cheekbone to jaw angle, stretched by the yawn
    const top = [640, 860], bot = rotJ([620, 1040]);
    const ms = [[top[0] - 40, top[1]], [top[0] + 40, top[1] - 6], [bot[0] + 36, bot[1]], [bot[0] - 44, bot[1] - 10]];
    L.solid(ctx, ms, { fill: L.grad(ctx, top[0], top[1], bot[0], bot[1], ['#E86A64', '#C23E3E', '#8E2A2E']), alpha: 0.92, shade: ['#5A1418', 14, 0.6] });
    ctx.save(); ctx.clip(L.path(ms)); for (let f = 0; f < 22; f++) { const u = f / 21; ctx.strokeStyle = f % 2 ? 'rgba(255,200,190,0.45)' : 'rgba(90,20,24,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(lerp(top[0] - 40, top[0] + 40, u), top[1] - 4); ctx.lineTo(lerp(bot[0] - 44, bot[0] + 36, u), bot[1] - 4); ctx.stroke(); } ctx.restore();
    // vessels: warm blood leaving the brain (red, down the neck), cool returning blue, with branching twigs over the brain
    const vessel = (pts, col, w) => { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = w + 5; ctx.lineCap = 'round'; ctx.stroke(L.path(pts, { closed: false })); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(L.path(pts, { closed: false })); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = w * 0.3; ctx.stroke(L.path(pts, { closed: false })); };
    const art = [[470, 1320], [470, 1120], [500, 960], [560, 860], [600, 760]], vein = [[420, 760], [400, 880], [430, 1000], [430, 1320]];
    vessel(art, '#E5523F', 12); vessel(vein, '#5A7AD8', 12);
    const twig = (x, y, a, l, d, col) => { if (d <= 0) return; const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; ctx.strokeStyle = col; ctx.lineWidth = d * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke(); twig(ex, ey, a - 0.5, l * 0.7, d - 1, col); twig(ex, ey, a + 0.45, l * 0.68, d - 1, col); };
    ctx.save(); ctx.clip(bp); twig(600, 760, -1.9, 60, 4, 'rgba(229,82,63,0.9)'); twig(600, 760, -0.6, 50, 4, 'rgba(229,82,63,0.9)'); twig(420, 760, -1.2, 50, 4, 'rgba(90,122,216,0.9)'); ctx.restore();
    // flows
    const flow = (pts, n, sp, col, al) => { if (al <= 0) return; const p = L.path(pts, { closed: false }); ctx.save(); ctx.setLineDash([10, 34]); ctx.lineDashOffset = -t * sp; ctx.strokeStyle = col; ctx.globalAlpha = al; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore(); };
    flow([[900, 870], [830, 900], [760, 940], [640, 940], [585, 960], [580, 1320]], 10, 140, '#BDE6FF', air);
    flow([[900, 830], [830, 840], [760, 820], [680, 830], [600, 890]], 10, 140, '#BDE6FF', air);
    flow(art, 8, -120, '#FFD0C0', blood); flow(vein, 8, 120, '#D0DEFF', blood);
  }

  // ---------- living room in winter evening: bookcase, frames, window with snow, sofa, rug, table ----------
  const livingRoom = (cx) => {
    wallpaper(cx, -100, -100, 1180, 1300, ['#DCE6D8', '#C6D6C4'], ['rgba(250,250,240,0.4)', 'rgba(90,130,100,0.3)', 'rgba(220,170,80,0.45)'], 5);
    // wainscot
    L.solid(cx, L.rr(-100, 1060, 1300, 260, 0), { fill: L.grad(cx, 0, 1060, 0, 1320, ['#F4EEE2', '#D6CCB8']) }); for (let i = 0; i < 6; i++) { cx.strokeStyle = 'rgba(120,100,70,0.35)'; cx.lineWidth = 4; cx.strokeRect(-60 + i * 210, 1100, 170, 180); cx.strokeStyle = 'rgba(255,255,255,0.6)'; cx.lineWidth = 2; cx.strokeRect(-56 + i * 210, 1104, 170, 180); }
    L.solid(cx, L.rr(-100, 1048, 1300, 22, 4), { fill: L.grad(cx, 0, 1048, 0, 1070, ['#FFFFFF', '#C8BCA4']), drop: [0, 6, 10, 'rgba(60,40,20,0.3)'] });
    // window with snowy night street
    windowFrame(cx, 640, 380, 360, 400, (c) => { c.fillStyle = L.grad(c, 0, 380, 0, 780, ['#1E2860', '#3A4A8E', '#6A78B8']); c.fillRect(620, 360, 400, 440); for (let i = 0; i < 4; i++) { const x = 650 + i * 92, h = 120 + H2(71, i) * 90; c.fillStyle = L.grad(c, x, 0, x + 86, 0, ['#4A4070', '#2E2850']); c.beginPath(); c.moveTo(x, 780 - h); c.lineTo(x + 43, 780 - h - 40); c.lineTo(x + 86, 780 - h); c.lineTo(x + 86, 790); c.lineTo(x, 790); c.fill(); c.fillStyle = '#F4F8FF'; c.beginPath(); c.moveTo(x - 4, 782 - h); c.lineTo(x + 43, 776 - h - 40); c.lineTo(x + 90, 782 - h); c.lineTo(x + 86, 790 - h); c.lineTo(x + 43, 754 - h); c.lineTo(x, 790 - h); c.fill(); for (let q = 0; q < 2; q++) { c.fillStyle = '#FFD98A'; c.fillRect(x + 14 + q * 36, 800 - h + 30, 20, 26); } } c.fillStyle = '#F4F8FF'; c.fillRect(620, 760, 400, 40); for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(640 + H2(72, i) * 360, 390 + H2(73, i) * 380, 1.5 + H2(74, i) * 3, 0, TAU); c.fill(); } });
    curtain(cx, 560, 330, 110, 600, '#D9A44E', -1); curtain(cx, 970, 330, 120, 600, '#D9A44E', 1);
    // bookcase on the left, full
    L.solid(cx, L.rr(-30, 360, 400, 700, 6), { fill: L.grad(cx, -30, 0, 370, 0, ['#A8743F', '#7A4E24', '#4A2E14']), tex: 'wood', ta: 0.35, drop: [10, 0, 24, 'rgba(40,20,0,0.4)'] });
    for (let r = 0; r < 4; r++) { const sy = 390 + r * 165; L.solid(cx, L.rr(-10, sy, 360, 150, 4), { fill: L.grad(cx, 0, sy, 0, sy + 150, ['#3A2410', '#5A3A1E']) }); books(cx, -6, sy + 148, r === 2 ? 220 : 350, 30 + r); if (r === 2) { L.solid(cx, L.ell(300, sy + 120, 30, 28), { fill: L.rad(cx, 290, sy + 110, 40, ['#9EC6E6', '#4A7EB0', '#1E3E6A']), ink: '#C8A050', lw: 4 }); cx.fillStyle = '#C8A050'; cx.fillRect(290, sy + 140, 20, 8); } }
    // frames above the sofa
    frame(cx, 420, 470, 120, 150, portrait); frame(cx, 420, 690, 120, 90, landscape);
    // floor lamp and string lights over the window
    L.solid(cx, L.rr(1056, 700, 14, 640, 6), { fill: L.grad(cx, 1056, 0, 1070, 0, ['#E8D2A0', '#7A5A2A']) }); L.solid(cx, [[1000, 560], [1120, 560], [1150, 700], [970, 700]], { fill: L.grad(cx, 0, 560, 0, 700, ['#FFF2C8', '#F4C878']), tex: 'fiber', ta: 0.3, ts: 0.5 }); L.glow(cx, 1060, 700, 380, '#FFC873', 0.5);
    cx.strokeStyle = 'rgba(59,42,30,0.7)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(600, 330); cx.quadraticCurveTo(820, 420, 1040, 330); cx.stroke();
    for (let i = 1; i < 10; i++) { const u = i / 10, x = (1 - u) ** 2 * 600 + 2 * u * (1 - u) * 820 + u * u * 1040, y = (1 - u) ** 2 * 330 + 2 * u * (1 - u) * 420 + u * u * 330; const col = ['#FFC861', '#FF8A7A', '#9FE0B0'][i % 3]; L.glow(cx, x, y + 14, 50, col, 0.9); L.solid(cx, L.ell(x, y + 14, 8, 11), { fill: '#FFF6D8' }); }
    // sofa back (the people sit in front of it, the seat is drawn in the foreground layer)
    L.solid(cx, L.rr(60, 940, 960, 420, 80), { fill: L.grad(cx, 60, 940, 1020, 1360, ['#C86A5A', '#A24A3E', '#6E2A22']), tex: 'fiber', ta: 0.18, ts: 0.5, shade: ['#4A1810', 50, 0.5], drop: [0, 20, 30, 'rgba(40,20,10,0.4)'] });
    for (const x of [380, 700]) { cx.strokeStyle = 'rgba(70,20,14,0.5)'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(x, 960); cx.lineTo(x, 1340); cx.stroke(); }
    L.glow(cx, 1060, 700, 1000, '#FFB860', 0.14);
    cx.fillStyle = L.rad(cx, 540, 900, 1300, [[0, 'rgba(0,0,0,0)'], [0.65, 'rgba(30,20,10,0.1)'], [1, 'rgba(30,20,10,0.45)']]); cx.fillRect(-100, -100, 1300, 2200);
  };
  const livingFront = (cx) => {
    // seat cushions and armrests
    L.solid(cx, L.rr(20, 1330, 1040, 240, 60), { fill: L.grad(cx, 0, 1330, 0, 1570, ['#D47A68', '#A24A3E', '#5A2018']), tex: 'fiber', ta: 0.18, ts: 0.5, shade: ['#3A1008', 40, 0.5] });
    for (const x of [360, 720]) { cx.strokeStyle = 'rgba(60,16,10,0.45)'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(x, 1340); cx.quadraticCurveTo(x + 6, 1450, x, 1560); cx.stroke(); }
    for (const sg of [-1, 1]) L.solid(cx, L.rr(sg < 0 ? -40 : 960, 1180, 160, 420, 70), { fill: L.grad(cx, sg < 0 ? -40 : 960, 0, sg < 0 ? 120 : 1120, 0, ['#D47A68', '#A24A3E', '#6E2A22']), tex: 'fiber', ta: 0.35, ts: 0.5, shade: ['#3A1008', 30, 0.5] });
    // rug and floor
    cx.fillStyle = L.grad(cx, 0, 1560, 0, 1940, ['#8A6440', '#5E4024']); cx.fillRect(-100, 1560, 1300, 460); cx.save(); cx.beginPath(); cx.rect(-100, 1560, 1300, 460); cx.clip(); L.tex(cx, 'wood', 0.3, { s: 1.4 }); for (let i = 0; i < 8; i++) { cx.strokeStyle = 'rgba(40,24,10,0.4)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-100, 1600 + i * 50); cx.lineTo(1200, 1600 + i * 50); cx.stroke(); } cx.restore();
    const rug = L.ell(540, 1800, 620, 160); L.solid(cx, rug, { fill: L.rad(cx, 540, 1800, 620, ['#F4E2C0', '#D9B888', '#A8784A']), tex: 'fiber', ta: 0.3 }); cx.save(); cx.clip(rug); for (let r = 1; r < 6; r++) { cx.strokeStyle = r % 2 ? 'rgba(160,70,50,0.45)' : 'rgba(60,90,120,0.4)'; cx.lineWidth = 10; cx.beginPath(); cx.ellipse(540, 1800, 620 - r * 90, 160 - r * 24, 0, 0, TAU); cx.stroke(); } cx.restore();
    // coffee table with mugs and a book
    L.solid(cx, L.rr(230, 1640, 620, 40, 10), { fill: L.grad(cx, 0, 1640, 0, 1680, ['#D8A870', '#8A5A2A']), tex: 'wood', ta: 0.35, drop: [0, 16, 24, 'rgba(30,15,0,0.45)'] }); for (const x of [270, 790]) L.solid(cx, L.rr(x, 1676, 24, 160, 6), { fill: '#6A4220' });
    for (const [x, col] of [[400, '#E5523F'], [520, '#6FA39B']]) { L.solid(cx, L.rr(x - 30, 1576, 60, 68, 10), { fill: L.grad(cx, x - 30, 0, x + 30, 0, [L.mix(col, '#FFFFFF', 0.3), col, L.mix(col, '#200C08', 0.4)]), drop: [4, 6, 10, 'rgba(30,15,0,0.35)'] }); cx.strokeStyle = col; cx.lineWidth = 8; cx.beginPath(); cx.arc(x + 32, 1608, 16, -1.3, 1.3); cx.stroke(); }
    L.solid(cx, L.rr(620, 1610, 170, 34, 4), { fill: L.grad(cx, 0, 1610, 0, 1644, ['#8E6AA6', '#5A3E74']), ink: 'rgba(30,20,10,0.4)', lw: 2 }); cx.fillStyle = '#F6EEDC'; cx.fillRect(624, 1632, 162, 6);
    plant(cx, 1010, 1600, 1.0);
  };

  // ---------- animals for the size and dog scenes ----------
  function furPatch(cx, path, col, n, seed, len = 10) { cx.save(); cx.clip(path); cx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = H2(seed, i) * 1080, y = H2(seed, i, 2) * 1920; cx.strokeStyle = i % 3 ? L.a(col[0], 0.35) : L.a(col[1], 0.35); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + len * 0.4, y + len); cx.stroke(); } cx.restore(); }
  function dog(cx, x, y, s, t, k = 0) {
    cx.save(); cx.translate(x, y); cx.scale(s, s);
    const C = ['#F2C88A', '#C8904E', '#7A4E22'];
    const body = L.path([[-120, 40], [-140, -60], [-80, -150], [40, -150], [110, -60], [120, 40], [100, 200], [-110, 200]]);
    L.solid(cx, body, { fill: L.grad(cx, -140, -150, 120, 200, C), shade: [C[2], 30, 0.5] });
    cx.save(); cx.translate(0, 0); cx.restore();
    // legs
    for (const lx of [-70, 60]) L.solid(cx, L.rr(lx - 24, 100, 48, 130, 22), { fill: L.grad(cx, lx - 24, 0, lx + 24, 0, C) });
    for (const lx of [-70, 60]) L.solid(cx, L.ell(lx, 228, 34, 16), { fill: C[0], shade: [C[2], 6, 0.5] });
    // head
    const hy = -220 - k * 10; cx.save(); cx.translate(0, hy); cx.rotate(-k * 0.25);
    for (const sg of [-1, 1]) L.solid(cx, [[sg * 60, -60], [sg * 120, -40], [sg * 130, 50], [sg * 96, 70], [sg * 70, 0]], { fill: L.grad(cx, sg * 60, -60, sg * 130, 70, ['#9A6230', '#5A3414']) });
    const hp = L.path([[-80, -60], [-90, 20], [-60, 90], [60, 90], [90, 20], [80, -60], [0, -96]]);
    L.solid(cx, hp, { fill: L.rad(cx, -20, -20, 140, C), shade: [C[2], 20, 0.5] });
    L.solid(cx, L.ell(0, 66 + k * 10, 54, 40 + k * 16), { fill: L.rad(cx, 0, 50, 70, ['#FFF2DC', '#E8C89A']) });
    if (k > 0.1) { L.solid(cx, L.ell(0, 92 + k * 14, 30, 6 + k * 34), { fill: L.rad(cx, 0, 100, 40, ['#6E1E24', '#3A0A10']) }); cx.fillStyle = '#F48A9A'; cx.beginPath(); cx.ellipse(0, 112 + k * 30, 18, 8 + k * 6, 0, 0, TAU); cx.fill(); cx.fillStyle = '#FFFDF6'; for (const sg of [-1, 1]) { cx.beginPath(); cx.moveTo(sg * 22, 90); cx.lineTo(sg * 16, 102); cx.lineTo(sg * 28, 96); cx.fill(); } }
    L.solid(cx, L.ell(0, 40, 18, 13), { fill: L.rad(cx, -4, 36, 20, ['#5A4A4A', '#1A1010']) }); cx.fillStyle = 'rgba(255,255,255,0.7)'; cx.beginPath(); cx.arc(-6, 36, 4, 0, TAU); cx.fill();
    for (const sg of [-1, 1]) { if (k > 0.5) { cx.strokeStyle = '#2A1810'; cx.lineWidth = 5; cx.beginPath(); cx.arc(sg * 34, -10, 12, 0.3, Math.PI - 0.3); cx.stroke(); } else { L.solid(cx, L.ell(sg * 34, -12, 13, 15), { fill: L.rad(cx, sg * 34 - 3, -16, 16, ['#6A4220', '#1A0E06']) }); cx.fillStyle = '#FFF'; cx.beginPath(); cx.arc(sg * 34 - 4, -17, 4, 0, TAU); cx.fill(); } }
    furPatch(cx, hp, ['#FFF0D0', '#7A4E22'], 500, 31, 9);
    cx.restore();
    furPatch(cx, body, ['#FFF0D0', '#7A4E22'], 900, 32, 12);
    // collar with tag
    L.solid(cx, L.rr(-70, -168, 140, 20, 10), { fill: L.grad(cx, 0, -168, 0, -148, ['#E5523F', '#A8321F']) }); L.solid(cx, L.ell(0, -138, 14), { fill: L.rad(cx, -4, -142, 16, ['#FFF0A0', '#D8A030']) });
    cx.restore();
  }
  function animalSil(cx, kind, x, y, s, col) {
    cx.save(); cx.translate(x, y); cx.scale(s, s); cx.fillStyle = col;
    if (kind === 'mouse') { L.solid(cx, L.ell(0, 0, 60, 34), { fill: L.grad(cx, -60, -34, 60, 34, ['#D8D0C8', '#9A928A', '#5A544E']) }); L.solid(cx, L.ell(56, -10, 28, 22), { fill: '#B8B0A8' }); for (const ex of [44, 62]) L.solid(cx, L.ell(ex, -34, 14), { fill: L.rad(cx, ex, -34, 14, ['#F8C8C8', '#A8908A']) }); cx.fillStyle = '#100808'; cx.beginPath(); cx.arc(70, -14, 4, 0, TAU); cx.fill(); cx.strokeStyle = '#C8A0A0'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(-58, 6); cx.quadraticCurveTo(-110, 30, -130, -10); cx.stroke(); }
    if (kind === 'cat') { L.solid(cx, L.ell(0, 0, 90, 56), { fill: L.grad(cx, -90, -56, 90, 56, ['#FFC88A', '#E08A40', '#8E4A18']) }); L.solid(cx, L.ell(86, -40, 46, 40), { fill: L.rad(cx, 80, -50, 50, ['#FFC88A', '#E08A40']) }); for (const sg of [-1, 1]) L.solid(cx, [[86 + sg * 18, -70], [86 + sg * 40, -110], [86 + sg * 44, -60]], { fill: '#C87030' }); for (let i = 0; i < 5; i++) { cx.strokeStyle = 'rgba(140,70,20,0.6)'; cx.lineWidth = 8; cx.beginPath(); cx.moveTo(-60 + i * 28, -50); cx.lineTo(-50 + i * 28, -10); cx.stroke(); } cx.strokeStyle = '#C87030'; cx.lineWidth = 16; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-86, 0); cx.quadraticCurveTo(-150, -20, -140, -90); cx.stroke(); cx.fillStyle = '#2A1808'; for (const ex of [74, 102]) { cx.beginPath(); cx.ellipse(ex, -46, 4, 8, 0, 0, TAU); cx.fill(); } }
    if (kind === 'elephant') { L.solid(cx, L.ell(0, 0, 200, 130), { fill: L.grad(cx, -200, -130, 200, 130, ['#B8BCC8', '#868A98', '#4E525E']), tex: 'skin', ta: 0.12, ts: 0.7 }); for (const lx of [-120, -50, 50, 120]) L.solid(cx, L.rr(lx - 30, 60, 60, 150, 20), { fill: L.grad(cx, lx - 30, 0, lx + 30, 0, ['#A8ACB8', '#6A6E7A']), tex: 'skin', ta: 0.12 }); L.solid(cx, L.ell(190, -50, 90, 84), { fill: L.rad(cx, 170, -70, 100, ['#B8BCC8', '#7A7E8A']), tex: 'skin', ta: 0.12 }); L.solid(cx, L.ell(130, -40, 70, 90), { fill: L.rad(cx, 120, -50, 90, ['#C8A8B0', '#8A7A84']) }); cx.strokeStyle = '#7A7E8A'; cx.lineWidth = 40; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(250, -20); cx.quadraticCurveTo(300, 80, 270, 170); cx.stroke(); cx.strokeStyle = 'rgba(60,60,70,0.4)'; cx.lineWidth = 3; for (let i = 0; i < 8; i++) { cx.beginPath(); cx.moveTo(258 + i * 2, 10 + i * 18); cx.lineTo(290 + i * 1, 14 + i * 18); cx.stroke(); } L.solid(cx, [[230, 20], [300, 40], [236, 46]], { fill: '#FFFDF0' }); cx.fillStyle = '#1A1010'; cx.beginPath(); cx.arc(214, -70, 7, 0, TAU); cx.fill(); }
    cx.restore();
  }
  function brainIcon(cx, x, y, r) { L.solid(cx, L.ell(x, y, r * 1.2, r), { fill: L.rad(cx, x - r * 0.3, y - r * 0.3, r * 1.4, ['#FFC4C0', '#E88A90', '#B05A66']) }); cx.save(); cx.clip(L.ell(x, y, r * 1.2, r)); cx.strokeStyle = 'rgba(140,50,66,0.6)'; cx.lineWidth = Math.max(1.5, r * 0.08); for (let i = 0; i < 8; i++) { cx.beginPath(); cx.arc(x - r + H2(81, i) * r * 2, y - r * 0.6 + H2(82, i) * r * 1.2, r * 0.3, 0, Math.PI * 1.3); cx.stroke(); } cx.restore(); }
  // small room panels for the split screen
  function tempPanel(cx, x0, w, hot) {
    cx.save(); cx.beginPath(); cx.rect(x0, 0, w, 1920); cx.clip();
    wallpaper(cx, x0, 0, x0 + w, 1920, hot ? ['#FFE2B8', '#F6C88A'] : ['#DDE8F2', '#C2D2E2'], hot ? ['rgba(230,140,60,0.35)', 'rgba(200,120,60,0.3)', 'rgba(250,200,90,0.5)'] : ['rgba(250,250,255,0.5)', 'rgba(110,140,180,0.35)', 'rgba(160,190,230,0.6)'], hot ? 9 : 8);
    windowFrame(cx, x0 + 80, 470, w - 160, 360, (c) => {
      if (hot) { c.fillStyle = L.grad(c, 0, 470, 0, 830, ['#5AB0F0', '#BFE6FF']); c.fillRect(x0, 450, w, 400); L.glow(c, x0 + w * 0.65, 560, 160, '#FFF4B0', 1); L.solid(c, L.ell(x0 + w * 0.65, 560, 44), { fill: '#FFF6C0' }); c.fillStyle = '#E8D08A'; c.fillRect(x0, 760, w, 100); for (let i = 0; i < 4; i++) L.solid(c, L.ell(x0 + 60 + i * 110, 770, 50, 40), { fill: L.rad(c, x0 + 60 + i * 110, 760, 60, ['#9BD27A', '#4F8F3E']) }); }
      else { c.fillStyle = L.grad(c, 0, 470, 0, 830, ['#9AA8C8', '#DDE4F0']); c.fillRect(x0, 450, w, 400); c.fillStyle = '#F6F8FF'; c.fillRect(x0, 760, w, 100); for (let i = 0; i < 3; i++) { const tx = x0 + 80 + i * 130; c.fillStyle = '#3E5A4A'; c.beginPath(); c.moveTo(tx, 640); c.lineTo(tx - 40, 770); c.lineTo(tx + 40, 770); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(tx, 640); c.lineTo(tx - 20, 700); c.lineTo(tx + 20, 700); c.fill(); } for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(x0 + H2(83, i) * w, 470 + H2(84, i) * 360, 2 + H2(85, i) * 2, 0, TAU); c.fill(); } }
    });
    // thermometer
    const tx = x0 + w - 90; L.solid(cx, L.rr(tx - 22, 900, 44, 300, 22), { fill: '#FFFDF6', ink: 'rgba(59,42,30,0.6)', lw: 4, drop: [4, 8, 12, 'rgba(40,20,0,0.3)'] }); L.solid(cx, L.ell(tx, 1210, 34), { fill: hot ? '#E5523F' : '#4A7EB0', ink: 'rgba(59,42,30,0.6)', lw: 4 }); cx.fillStyle = hot ? '#E5523F' : '#4A7EB0'; const lv = hot ? 920 : 1110; cx.fillRect(tx - 9, lv, 18, 1210 - lv); for (let i = 0; i < 9; i++) { cx.fillStyle = 'rgba(59,42,30,0.6)'; cx.fillRect(tx + 12, 930 + i * 30, 12, 3); }
    L.solid(cx, L.rr(x0 - 20, 1300, w + 40, 640, 0), { fill: L.grad(cx, 0, 1300, 0, 1920, hot ? ['#E9C48C', '#A8743F', '#5E3A1E'] : ['#D8C8B0', '#9A8468', '#5A4A38']), tex: 'wood', ta: 0.3, ts: 1.4 });
    cx.restore();
  }
  const NAVYDESK = ['#4A5AA0', '#2A3672', '#10183A'];
  const fg = (cx, tech, y = 1290) => L.layer(cx, 'fg' + (tech ? 'n' : 'w') + y, (c) => desk(c, y, tech ? NAVYDESK : undefined), { x: -40, w: W + 80, y: 0, h: H + 60 });
