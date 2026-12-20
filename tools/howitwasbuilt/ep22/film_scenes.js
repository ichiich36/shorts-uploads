  // ======================================================================================
  // Ep 22 TERRACOTTA ARMY — Stil v3 parts
  // ======================================================================================
  const CLAY_RAW = '#9C765A', CLAY_F = '#A8988A', EARTH = '#B99B6E', EARTH_D = '#8C7050', LOESS = '#CDB487';
  const PAINT = { robe: '#B8402E', trous: '#4F7A4A', armor: '#3A302C', face: '#EDBFA6', hair: '#2A2220', shoe: '#3A2E2A', scarf: '#6A4A8A', cuff: '#3E6A9A', rivet: '#E07A62', plinth: null };
  const ROBES = ['#B8402E', '#4F7A4A', '#6A4A8A', '#3E6A9A', '#C4782E'];
  const TROUS = ['#4F7A4A', '#3E6A9A', '#B8402E', '#6A4A8A', '#7A8A4A'];
  // a terracotta warrior standing on its plinth; ground at (x, yb); about 470 units tall at s = 1 (~1.85 m next to a 1.7 m worker at 0.95)
  // o.parts: {plinth, legs, skirt, torso, arms, head} 0..1 (legs grow upward), o.raw: wet clay, o.paint 0..1 or o.pk(part), o.seed: face,
  // o.coils: cut-away torso built from clay coils (0..6), o.hollow 0..1 shows the empty inside, o.det: {beard, hair, ears} 0..1, o.weapon: 'spear', o.wk 0..1
  function warrior(ctx, x, yb, s, o = {}) {
    const P = o.parts || {}, has = (k) => (P[k] === undefined ? 1 : P[k]);
    const sd = o.seed || 0, base = o.raw ? CLAY_RAW : CLAY_F;
    const pal = Object.assign({}, PAINT, { robe: ROBES[sd % ROBES.length], trous: TROUS[(sd + 2) % TROUS.length] }, o.pal || {});
    const pk = (part) => (o.pk ? o.pk(part) : o.paint || 0);
    const C = (part) => { const k = pk(part); return k > 0 && pal[part] ? T2.mix(base, pal[part], clamp(k)) : base; };
    const det = Object.assign({ beard: 1, hair: 1, ears: 1 }, o.det || {});
    ctx.save(); ctx.translate(x, yb); ctx.scale((o.flip ? -1 : 1) * s, s);
    if (o.shadow !== false) T2.cast(ctx, 0, 0, 92, 30, 0.32);
    if (has('plinth')) { T2.roundPoly(ctx, [[-68, -26], [68, -26], [68, 0], [-68, 0]], 4, 3); ctx.fillStyle = T2.litGrad(ctx, -68, -26, 136, 26, base); ctx.fill(); T2.stroke(ctx, 5); }
    // legs: solid clay pillars, wrapped shins (puttees), square-toed shoes
    const lg = has('legs');
    if (lg > 0) for (const sx of [-1, 1]) {
      const lh = 148 * lg, lx = sx * 28;
      T2.roundPoly(ctx, [[lx - 17, -40], [lx + 17, -40], [lx + 16, -40 - lh], [lx - 16, -40 - lh]], 6, 4 + sx); ctx.fillStyle = T2.litGrad(ctx, lx - 17, -40 - lh, 34, lh, C('trous')); ctx.fill(); T2.stroke(ctx, 5);
      ctx.save(); ctx.globalAlpha = 0.3; for (let yy = -52; yy > -40 - Math.min(lh, 90); yy -= 13) ln(ctx, [[lx - 15, yy], [lx + 15, yy - 6]], 2.5, T2.lo(C('trous'), 0.6)); ctx.restore();
      T2.roundPoly(ctx, [[lx - 22 + sx * 2, -26], [lx + 22 + sx * 6, -26], [lx + 24 + sx * 6, -40], [lx - 20, -44]], 5, 7 + sx); ctx.fillStyle = T2.litGrad(ctx, lx - 22, -44, 46, 18, C('shoe')); ctx.fill(); T2.stroke(ctx, 4);
    }
    // robe hem (skirt) over the knees
    if (has('skirt') > 0) {
      ctx.save(); ctx.globalAlpha = has('skirt');
      T2.roundPoly(ctx, [[-60, -178], [60, -178], [52, -256], [-52, -256]], 10, 9); ctx.fillStyle = T2.litGrad(ctx, -60, -256, 120, 78, C('robe')); ctx.fill(); T2.stroke(ctx, 5);
      ctx.globalAlpha *= 0.3; for (const fx of [-30, -8, 16, 38]) ln(ctx, [[fx * 0.9, -248], [fx * 1.1, -184]], 3, T2.lo(C('robe'), 0.6)); ctx.restore();
    }
    // torso: armour vest over the robe, or the cut-away coil build
    const coilH = 17, tTop = -350;
    const torsoPath = (k) => { k.moveTo(-52, -250); k.lineTo(52, -250); k.quadraticCurveTo(58, -300, 50, -336); k.quadraticCurveTo(40, -354, 0, -354); k.quadraticCurveTo(-40, -354, -50, -336); k.quadraticCurveTo(-58, -300, -52, -250); k.closePath(); };
    if (o.coils !== undefined) {
      const n = Math.min(6, o.coils);
      ctx.save(); ctx.beginPath(); torsoPath(ctx); ctx.clip();
      for (let i = 0; i < Math.floor(n); i++) { const y = -250 - (i + 1) * coilH; T2.roundPoly(ctx, [[-62, y], [62, y], [62, y + coilH], [-62, y + coilH]], 8, i + 2); ctx.fillStyle = T2.litGrad(ctx, -62, y, 124, coilH, CLAY_RAW, { k1: 0.4, k2: 0.45 }); ctx.fill(); T2.stroke(ctx, 3); }
      const fr = n - Math.floor(n); if (fr > 0 && n < 6) { const y = -250 - (Math.floor(n) + 1) * coilH; ctx.save(); ctx.translate(0, -(1 - fr) * 60); ctx.globalAlpha = fr; T2.roundPoly(ctx, [[-62, y], [62, y], [62, y + coilH], [-62, y + coilH]], 8, 9); ctx.fillStyle = CLAY_RAW; ctx.fill(); T2.stroke(ctx, 3); ctx.restore(); }
      if (o.hollow > 0) { ctx.globalAlpha = clamp(o.hollow); const hTop = -250 - Math.floor(n) * coilH; T2.roundPoly(ctx, [[-36, -254], [36, -254], [36, hTop + 4], [-36, hTop + 4]], 10, 5); ctx.fillStyle = T2.vGrad(ctx, hTop, -250, [[0, '#2A1C14'], [1, '#4A3426']]); ctx.fill(); T2.stroke(ctx, 3, '#2A1C14'); }
      ctx.restore();
      ctx.save(); ctx.setLineDash([12, 10]); ctx.beginPath(); torsoPath(ctx); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke(); ctx.restore();
    } else if (has('torso') > 0) {
      ctx.save(); ctx.globalAlpha = has('torso');
      ctx.beginPath(); torsoPath(ctx); ctx.fillStyle = T2.litGrad(ctx, -58, -354, 116, 104, C('robe')); ctx.fill(); T2.stroke(ctx, 5);
      // armour: rows of small lacquered plates with rivets
      const vest = [[-44, -258], [44, -258], [47, -326], [24, -340], [-24, -340], [-47, -326]];
      T2.roundPoly(ctx, vest, 8, 11); ctx.fillStyle = T2.litGrad(ctx, -47, -340, 94, 82, C('armor')); ctx.fill(); T2.stroke(ctx, 4);
      ctx.save(); T2.roundPoly(ctx, vest, 8, 11); ctx.clip(); ctx.globalAlpha = 0.55;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const px = -44 + c * 16 + (r % 2) * 8, py = -336 + r * 13; ctx.strokeStyle = T2.lo(C('armor'), 0.5); ctx.lineWidth = 2; ctx.strokeRect(px, py, 14, 11); ell(ctx, px + 7, py + 3, 1.8, 1.8, pk('armor') > 0.5 ? PAINT.rivet : T2.hi(base, 0.4)); }
      ctx.restore();
      ctx.restore();
    }
    // arms: one fist at the waist (holds the spear), one hanging; wide sleeves with coloured cuffs
    if (has('arms') > 0) {
      ctx.save(); ctx.globalAlpha = has('arms');
      const arm = (pts, hand) => { ln(ctx, pts, 36, OL); ln(ctx, pts, 27, C('robe')); ctx.save(); ctx.globalAlpha *= 0.35; ln(ctx, pts.map(([a, b]) => [a + 4, b + 5]), 9, T2.lo(C('robe'), 0.6)); ctx.restore();
        const [ex, ey] = pts[pts.length - 1]; ell(ctx, ex, ey, 16, 12, C('cuff'), 4); ell(ctx, hand[0], hand[1], 13, 12, C('face'), 4); };
      arm([[-50, -336], [-72, -288], [-44, -258]], [-36, -250]);
      arm([[50, -336], [66, -286], [62, -244]], [62, -230]);
      ctx.restore();
    }
    if (o.weapon === 'spear' && (o.wk === undefined || o.wk > 0)) {
      const dy = -(1 - (o.wk === undefined ? 1 : clamp(o.wk))) * 260;
      ctx.save(); ctx.translate(0, dy); ln(ctx, [[-36, -40], [-36, -610]], 14, OL); ln(ctx, [[-36, -40], [-36, -610]], 8, '#7A5230');
      poly(ctx, [[-36, -660], [-48, -612], [-24, -612]], '#B8863A', 4); ln(ctx, [[-44, -604], [-28, -604]], 6, '#8E6A2A'); ctx.restore();
      ell(ctx, -36, -250, 13, 12, C('face'), 4); // fist closes over the shaft
    }
    // head
    if (has('head') > 0) {
      ctx.save(); ctx.globalAlpha = has('head');
      ell(ctx, 0, -358, 30, 11, C('scarf'), 4);
      head(ctx, 0, -404, 1, { C, det, seed: sd, pk, base, bald: o.bald });
      ctx.restore();
    }
    if (o.front) o.front(ctx);
    ctx.restore();
  }
  // a warrior's head, face centre (x, y): every seed gets its own face (brows, moustache, beard, face width)
  function head(ctx, x, y, s, o) {
    const sd = o.seed || 0, det = o.det || { beard: 1, hair: 1, ears: 1 }, C = o.C, pk = o.pk || (() => 0);
    const fw = 38 + 6 * hash(sd, 1), fh = 48;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (det.ears > 0) for (const sx of [-1, 1]) { ctx.save(); ctx.globalAlpha *= clamp(det.ears); ell(ctx, sx * (fw + 2), 2, 9, 14, C('face'), 4); ctx.restore(); }
    ell(ctx, 0, 0, fw, fh, null, 0); ctx.fillStyle = T2.litGrad(ctx, -fw, -fh, fw * 2, fh * 2, C('face'), { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    // hair: cap with a side topknot (Qin infantry style), combed lines
    if (!o.bald && det.hair > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(det.hair);
      ctx.beginPath(); ctx.ellipse(0, 0, fw + 2, fh + 2, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.quadraticCurveTo(fw * 0.6, -fh * 0.55, 0, -fh * 0.62); ctx.quadraticCurveTo(-fw * 0.6, -fh * 0.55, -fw - 2, -6); ctx.closePath();
      ctx.fillStyle = T2.litGrad(ctx, -fw, -fh, fw * 2, fh, C('hair')); ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.4; for (let i = -3; i <= 3; i++) ln(ctx, [[i * 9, -fh * 0.62], [i * 13, -fh + 4]], 2, T2.hi(C('hair'), 0.4)); ctx.restore();
      const kx = (hash(sd, 2) > 0.5 ? 1 : -1) * fw * 0.5; ell(ctx, kx, -fh - 10, 17, 14, C('hair'), 4.5); ln(ctx, [[kx - 14, -fh - 2], [kx + 14, -fh - 2]], 5, pk('hair') > 0.5 ? '#B8402E' : T2.lo(C('hair'), 0.3));
      ctx.restore();
    }
    // face: statue eyes (no white highlight until painted), brows, nose, moustache, mouth, optional goatee
    const ba = (hash(sd, 3) - 0.5) * 0.5, ink = pk('face') > 0.5 ? '#2A1E1A' : T2.lo(C('face'), 0.7);
    for (const sx of [-1, 1]) {
      ln(ctx, [[sx * 8, -16 + sx * ba * 4], [sx * 26, -18 - sx * ba * 6]], 4, ink);
      ctx.beginPath(); ctx.moveTo(sx * 9, -6); ctx.quadraticCurveTo(sx * 17, -12, sx * 25, -6); ctx.quadraticCurveTo(sx * 17, -2, sx * 9, -6); ctx.fillStyle = pk('face') > 0.5 ? '#FFFFFF' : T2.lo(C('face'), 0.25); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = ink; ctx.stroke();
      ell(ctx, sx * 17 + 1, -6, 3, 3, ink);
    }
    ln(ctx, [[1, -8], [5, 10], [-3, 13]], 3, ink);
    const mt = Math.floor(hash(sd, 4) * 3);
    if (mt === 0) { for (const sx of [-1, 1]) ln(ctx, [[sx * 2, 21], [sx * 14, 20], [sx * 22, 12]], 4.5, ink); }
    else if (mt === 1) { for (const sx of [-1, 1]) ln(ctx, [[sx * 2, 21], [sx * 15, 23], [sx * 20, 30]], 4.5, ink); }
    else ln(ctx, [[-13, 21], [13, 21]], 5, ink);
    ln(ctx, [[-7, 31], [7, 31]], 3, ink);
    if ((hash(sd, 5) > 0.45 || o.forceBeard) && det.beard > 0) { ctx.save(); ctx.globalAlpha *= clamp(det.beard); poly(ctx, [[-8, 38], [8, 38], [2, 54], [-2, 54]], C('hair'), 3); ctx.restore(); }
    ctx.restore();
  }
  const HEADC = (o = {}) => { const base = o.raw ? CLAY_RAW : CLAY_F; return (part) => (o.paint && PAINT[part] ? T2.mix(base, PAINT[part], o.paint) : base); };

  // rammed earth: layered tan with thin dark seams
  function rammed(ctx, pts, seed = 1, col = EARTH) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    poly(ctx, pts, T2.litGrad(ctx, x0, y0, x1 - x0, y1 - y0, col, { k1: 0.2, k2: 0.3 }), 4);
    ctx.save(); poly(ctx, pts, null, 0); ctx.clip(); ctx.globalAlpha = 0.22; for (let y = y0 + 8; y < y1; y += Math.max(6, (y1 - y0) / 14)) ln(ctx, [[x0, y + (hash(seed, y | 0) - 0.5) * 3], [x1, y]], 2, EARTH_D); ctx.restore();
  }
  // the excavated pit seen along its corridors: rows of warriors between earth walls
  function pitView(ctx, t, o = {}) {
    light({ haze: '#E8DCC8' });
    daySky(ctx, t, { top: '#86B4DA', mid: '#C2DAEC', bot: '#F2E6CE', seed: 21, n: 3, y0: 230 });
    T2.range(ctx, 22, 560, 50, '#9AA6A2', { depth: 0.75, lw: 2 });
    T2.range(ctx, 23, 590, 30, '#A8A68A', { depth: 0.55, lw: 2 });
    const VY = 650, GY = 1500, fy = (f) => VY + (GY - VY) * f;
    // field edge + far wall of the pit
    ctx.fillStyle = T2.vGrad(ctx, 600, 640, [[0, '#B9B27A'], [1, '#A89A62']]); ctx.fillRect(-200, 600, 1480, 40);
    rammed(ctx, [[-200, 636], [1280, 636], [1280, fy(0.1) + 2], [-200, fy(0.1) + 2]], 5, '#AD9068');
    // floor: brick paving converging to the far wall
    ctx.fillStyle = T2.vGrad(ctx, fy(0.1), H, [[0, '#A88E6A'], [1, '#8E7454']]); ctx.fillRect(-200, fy(0.1), 1480, H - fy(0.1));
    ctx.save(); ctx.globalAlpha = 0.18; for (let c = -2000; c <= 2000; c += 90) ln(ctx, [[540 + c * 0.1, fy(0.1)], [540 + c * 1.4, fy(1.4)]], 2, '#4A3626'); let f = 0.1; while (f < 1.4) { ln(ctx, [[-200, fy(f)], [1280, fy(f)]], 2, '#4A3626'); f *= 1.13; } ctx.restore();
    const rows = [0.1, 0.13, 0.165, 0.21, 0.265, 0.335, 0.42, 0.53, 0.67, 0.84, 1.06, 1.35];
    const WALLS = [-880, -300, 300, 880], WW = 170, WH = 300, FILES = [-700, -470, -125, 125, 470, 700];
    const wallSeg = (off, fa, fb) => {
      const L = (f) => 540 + (off - WW / 2) * f, R = (f) => 540 + (off + WW / 2) * f, fl = (f) => fy(f), tp = (f) => fy(f) - WH * f;
      const side = off < 0 ? [[R(fa), tp(fa)], [R(fb), tp(fb)], [R(fb), fl(fb)], [R(fa), fl(fa)]] : [[L(fa), tp(fa)], [L(fb), tp(fb)], [L(fb), fl(fb)], [L(fa), fl(fa)]];
      rammed(ctx, side, off + fa * 100, '#9C7C58');
      poly(ctx, [[L(fa), tp(fa)], [R(fa), tp(fa)], [R(fb), tp(fb)], [L(fb), tp(fb)]], T2.hi('#B8996C', 0.2), 4);
    };
    for (let i = 0; i < rows.length - 1; i++) {
      const f = rows[i];
      if (o.ghost !== false) for (let c = 0; c < FILES.length; c++) {
        const s = 0.78 * f, x = 540 + FILES[c] * f;
        if (x - 72 * s < 6 || x + 72 * s > 1074) continue;
        const sd = i * 7 + c * 3 + 1, hi2 = o.high && o.high(i, c);
        warrior(ctx, x, fy(f), s, { seed: sd, shadow: f > 0.3 });
        if (hi2) { ctx.save(); ctx.globalAlpha = hi2; ctx.beginPath(); ctx.arc(x, fy(f) - 404 * s, 64 * s, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = '#FFD23F'; ctx.stroke(); ctx.restore(); }
      }
      for (const off of WALLS) wallSeg(off, f, rows[i + 1]);
    }
    return { fy, VY, GY };
  }
  // workshop yard: timber frame with plaster panels, tiled roof edge, packed-earth floor, props
  function shed(ctx, t, o = {}) {
    light({ haze: '#E6D8C4', warm: '#FFE2B0' });
    const FY = o.floor || 1180;
    ctx.fillStyle = T2.vGrad(ctx, 0, FY, [[0, '#D9C6A4'], [1, '#C4AE88']]); ctx.fillRect(0, 0, W, FY);
    // plaster panels between posts
    for (let i = 0; i < 6; i++) { const x0 = -60 + i * 240; ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#E8D9BC'; ctx.fillRect(x0 + 30, 420, 180, FY - 470); ctx.restore(); }
    for (let i = 0; i < 7; i++) { const x = -60 + i * 240; T2.roundPoly(ctx, [[x - 20, 340], [x + 20, 340], [x + 20, FY], [x - 20, FY]], 6, i); ctx.fillStyle = T2.litGrad(ctx, x - 20, 340, 40, FY - 340, OAK); ctx.fill(); T2.stroke(ctx, 5); }
    // a window opening with the sky + a kiln's smoke outside
    if (o.window !== false) { const wx = o.wx || 560; rect(ctx, wx - 120, 520, 240, 230, '#BFD8EA', 6, 6); ctx.save(); ctx.beginPath(); ctx.rect(wx - 117, 523, 234, 224); ctx.clip(); T2.range(ctx, 31, 700, 30, '#9AA6A2', { depth: 0.6, x0: wx - 140, x1: wx + 140 }); smoke(ctx, wx + 40, 740, t, 3, { s: 0.5, n: 5, a: 0.4 }); ctx.restore(); ln(ctx, [[wx, 523], [wx, 747]], 6, OAK_D); ln(ctx, [[wx - 117, 635], [wx + 117, 635]], 6, OAK_D); }
    // roof beam + grey tiles along the top
    rect(ctx, -40, 320, 1160, 34, OAK_D, 6, 4);
    for (let i = 0; i < 24; i++) { const x = -40 + i * 50; T2.roundPoly(ctx, [[x, 250], [x + 48, 250], [x + 48, 324], [x, 324]], 10, i); ctx.fillStyle = T2.litGrad(ctx, x, 250, 48, 74, '#6E6A66'); ctx.fill(); T2.stroke(ctx, 4); }
    // floor
    ctx.fillStyle = T2.vGrad(ctx, FY, H, [[0, '#B89E78'], [1, '#9A805C']]); ctx.fillRect(-200, FY, 1480, H - FY + 20); ln(ctx, [[-200, FY], [1280, FY]], 6, OL);
    for (let i = 0; i < 18; i++) T2.pebble(ctx, hash(51, i) * 1080, FY + 40 + hash(52, i) * 600, 5 + 7 * hash(53, i), 60 + i, '#A89070');
    if (o.props !== false) { claypile(ctx, 120, FY + 40, 0.9); jar(ctx, 980, FY + 60, 0.8); }
  }
  function claypile(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 90, 20, 0.3); T2.smooth(ctx, T2.wobble([[-90, 0], [-60, -50], [-10, -72], [40, -58], [90, 0]], 6, 3, 14)); ctx.fillStyle = T2.litGrad(ctx, -90, -72, 180, 72, CLAY_RAW); ctx.fill(); T2.stroke(ctx, 5); ctx.restore(); }
  function jar(ctx, x, y, s = 1, col = '#8E5A3A') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 60, 16, 0.3); T2.smooth(ctx, [[-30, 0], [-58, -60], [-46, -120], [-26, -136], [26, -136], [46, -120], [58, -60], [30, 0]]); ctx.fillStyle = T2.litGrad(ctx, -58, -136, 116, 136, col); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -30, -150, 60, 16, T2.lo(col, 0.2), 4, 4); ctx.restore(); }
  // red chalk arrow on the floor/board
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  // a cross-section through the pit: ground surface GS, four corridors between rammed-earth walls, floor FL
  const GS = 780, FL = 1190, WALLX = [-35, 235, 505, 775, 1045], WTOP = FL - 236;
  function section(ctx, t, o = {}) {
    light({ haze: '#E8DCC8' });
    daySky(ctx, t, { top: '#86B4DA', mid: '#C2DAEC', bot: '#F2E6CE', seed: 31, n: 2, y0: 300 });
    T2.range(ctx, 32, GS - 60, 40, '#9AA6A2', { depth: 0.7, lw: 2 });
    // earth body with strata
    ctx.fillStyle = T2.vGrad(ctx, GS, H, [[0, LOESS], [0.4, EARTH], [1, '#8C7454']]); ctx.fillRect(-200, GS, 1480, H - GS + 20);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 10; i++) { const y = GS + 40 + i * 110; ctx.beginPath(); for (let x = -200; x <= 1280; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 8); ctx.lineWidth = 3; ctx.strokeStyle = EARTH_D; ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 26; i++) T2.pebble(ctx, hash(61, i) * 1080, FL + 60 + hash(62, i) * 640, 5 + 8 * hash(63, i), 70 + i, '#9A8462');
    // surface: field strip
    const fill = o.fill || 0; // 0 = open pit, 1 = filled with earth (forgotten)
    const pitL = -200, pitR = 1280;
    // the open pit: back wall (shadowed earth)
    if (fill < 1) { rammed(ctx, [[pitL, GS], [pitR, GS], [pitR, FL], [pitL, FL]], 7, '#8E7356'); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#2A1E18'; ctx.fillRect(pitL, GS, pitR - pitL, FL - GS); ctx.restore(); }
    // floor bricks
    const bk = o.bricks === undefined ? 1 : o.bricks;
    rect(ctx, -200, FL, 1480, 22, '#7A5E44', 4);
    if (bk > 0) for (let x = -40; x < -40 + 1180 * bk; x += 46) rect(ctx, x, FL, 44, 22, T2.mix('#9A5A3E', '#B8704E', hash(71, x)), 3, 2);
    // warriors in the corridors (two per corridor, seen head-on)
    for (let c = 0; c < 4; c++) { const cx = (WALLX[c] + WALLX[c + 1]) / 2; for (const dx of [-46, 46]) {
      const tilt = o.broken ? (hash(c, dx) - 0.5) * 0.5 : 0;
      ctx.save(); ctx.translate(cx + dx, FL); ctx.rotate(tilt); warrior(ctx, 0, 0, 0.42, { seed: c * 5 + (dx > 0 ? 2 : 0) + 3, weapon: o.spears ? 'spear' : null, paint: o.paint || 0 }); ctx.restore(); } }
    // partition walls (rammed earth)
    for (const x of WALLX) rammed(ctx, [[x - 35, WTOP], [x + 35, WTOP], [x + 35, FL], [x - 35, FL]], x, '#B49470');
    // roof: beams on the wall tops, reed mats, then earth up to (and above) the surface
    const beams = o.beams || [];
    beams.forEach((k, i) => { if (k <= 0) return; const y = lerp(WTOP - 420, WTOP - 26, eo(k)); const x0 = -200 + i * 300; ctx.save(); ctx.translate(0, 0);
      for (let j = 0; j < 3; j++) { const bx = x0 + j * 100; T2.roundPoly(ctx, [[bx, y], [bx + 96, y], [bx + 96, y + 26], [bx, y + 26]], 8, i * 3 + j); ctx.fillStyle = T2.litGrad(ctx, bx, y, 96, 26, OAK); ctx.fill(); T2.stroke(ctx, 4); ell(ctx, bx + 48, y + 13, 7, 7, OAK_D); }
      ctx.restore(); });
    if (o.mats > 0) { const y = WTOP - 26, x1 = lerp(-200, 1280, eo(o.mats)); ctx.save(); ctx.beginPath(); ctx.rect(-200, y - 22, x1 + 200, 24); ctx.clip(); rect(ctx, -200, y - 20, 1480, 20, '#D8BE6A', 4); ctx.globalAlpha = 0.5; for (let x = -200; x < 1280; x += 14) ln(ctx, [[x, y - 18], [x + 8, y - 2]], 3, '#9A7E30'); ctx.restore(); }
    if (o.earth > 0) { const top = lerp(WTOP - 46, GS - 50, eo(o.earth)); rammed(ctx, [[-200, WTOP - 46], [1280, WTOP - 46], [1280, top + 20], [800, top], [300, top + 6], [-200, top + 24]], 9, LOESS); }
    if (fill > 0) { ctx.save(); ctx.globalAlpha = fill; rammed(ctx, [[-200, GS], [1280, GS], [1280, FL - 1], [-200, FL - 1]], 13, EARTH); ctx.restore(); }
    // ground surface line + grass
    if (!o.mound) { ctx.fillStyle = '#A8A060'; ctx.fillRect(-200, GS - 10, 1480, 14); ln(ctx, [[-200, GS - 10], [1280, GS - 10]], 5, OL); for (let i = 0; i < 40; i++) T2.tuft(ctx, hash(81, i) * 1100, GS - 8, 0.6 + 0.4 * hash(82, i), 90 + i); }
  }
  // kiln in cross-section: brick dome, fire under the floor, chimney
  function kiln(ctx, cx, yb, glow, t) {
    const R = 330;
    T2.cast(ctx, cx, yb, R + 60, 40, 0.3);
    rect(ctx, cx + 120, yb - 560, 64, 200, '#9A5636', 5, 4); smoke(ctx, cx + 152, yb - 570, t, 7, { s: 0.7, n: 6, a: 0.5 });
    ctx.save(); ctx.beginPath(); ctx.arc(cx, yb - 120, R + 50, Math.PI, 0); ctx.lineTo(cx + R + 50, yb); ctx.lineTo(cx - R - 50, yb); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, cx - R - 50, yb - R - 170, 2 * R + 100, R + 170, '#A8603E'); ctx.fill(); T2.stroke(ctx, 6); ctx.clip();
    ctx.globalAlpha = 0.35; for (let r = 0; r < 14; r++) { const y = yb - 20 - r * 34; ln(ctx, [[cx - R - 60, y], [cx + R + 60, y]], 3, '#5A2E1E'); for (let x = cx - R - 60 + (r % 2) * 30; x < cx + R + 60; x += 60) ln(ctx, [[x, y], [x, y - 34]], 3, '#5A2E1E'); } ctx.restore();
    // chamber (cut open)
    ctx.save(); ctx.beginPath(); ctx.arc(cx, yb - 120, R - 10, Math.PI, 0); ctx.lineTo(cx + R - 10, yb - 120); ctx.closePath(); ctx.lineTo(cx - R + 10, yb - 120); ctx.closePath();
    const g = ctx.createRadialGradient(cx, yb - 200, 20, cx, yb - 200, R); g.addColorStop(0, T2.mix('#3A2A22', '#FFB060', glow)); g.addColorStop(1, T2.mix('#20140E', '#C24A1E', glow)); ctx.fillStyle = g; ctx.fill(); T2.stroke(ctx, 5); ctx.restore();
    rect(ctx, cx - R + 10, yb - 120, 2 * R - 20, 20, '#7A4A32', 5);
    // fire box under the floor
    rect(ctx, cx - 160, yb - 100, 320, 100, '#1E1410', 5, 8);
    fire(ctx, cx - 60, yb - 4, 0.55, t, 0.5 + glow); fire(ctx, cx + 60, yb - 4, 0.5, t + 0.4, 0.5 + glow);
  }
  function thermo(ctx, x, y, h, k) {
    rect(ctx, x - 26, y - h, 52, h, '#F4EEE2', 6, 26); ell(ctx, x, y + 10, 44, 44, '#C8372D', 6);
    const fh = (h - 40) * clamp(k); rect(ctx, x - 12, y - 20 - fh, 24, fh + 30, '#C8372D', 0, 12);
    ctx.save(); ctx.globalAlpha = 0.5; for (let i = 1; i < 6; i++) ln(ctx, [[x + 26, y - 20 - i * (h - 40) / 6], [x + 44, y - 20 - i * (h - 40) / 6]], 4, OL); ctx.restore();
  }
  function counter(ctx, text, x, y, size, col = '#FFFFFF') { bigText(ctx, text, x, y, size, col); }
  // a little bronze arrowhead bundle on a table
  function bundle(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 9; i++) { const dx = -40 + (i % 5) * 20 + (i > 4 ? 10 : 0), dy = i > 4 ? -18 : 0; ln(ctx, [[dx, dy], [dx + 70, dy - 6]], 8, OL); ln(ctx, [[dx, dy], [dx + 70, dy - 6]], 4, '#8E6A3A'); poly(ctx, [[dx + 70, dy - 12], [dx + 92, dy - 7], [dx + 70, dy]], '#C99A44', 3); } rect(ctx, 0, -24, 14, 30, '#C49A5C', 3, 3); ctx.restore(); }
  function pot(ctx, x, y, s = 1) { jar(ctx, x, y, s, CLAY_RAW); ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 5; i++) ln(ctx, [[x - 50 * s, y - (25 + i * 22) * s], [x + 50 * s, y - (25 + i * 22) * s]], 3, '#5A3A26'); ctx.restore(); }
  function stopwatch(ctx, x, y, r, k, txt) { ell(ctx, x, y, r, r, '#F4EEE2', 7); rect(ctx, x - 14, y - r - 26, 28, 22, '#6C7078', 5, 4); ln(ctx, [[x, y], [x + Math.sin(k * Math.PI * 2) * r * 0.75, y - Math.cos(k * Math.PI * 2) * r * 0.75]], 8, '#C8372D'); ell(ctx, x, y, 8, 8, OL); if (txt) { ctx.save(); ctx.font = `800 ${r * 0.42}px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = OL; ctx.fillText(txt, x, y + r * 0.6); ctx.restore(); } }

  // ======================= the scenes =======================
  const HOOKTXT = '8,000 SOLDIERS. NO TWINS.';
  const PW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: ['#5F7390', '#7D5A3C', '#8C6B47', '#6B7F5A', '#9A5A3E', '#5A6A7A'][(o.i || 0) % 6] }, o));
  SH.hook = (ctx, t) => {
    pitView(ctx, t, { high: (i, c) => (t >= S.faceT - 0.1 && i >= 6 && i <= 9 && (c === 2 || c === 3) ? clamp((t - S.faceT + 0.1 - (i - 6) * 0.12) / 0.2) : 0) });
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.eightT - 0.25 ? 'point' : 'down' });
    label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.faceT });
    if (t < S.faceT) label(ctx, '8,000 CLAY SOLDIERS', 540, 480, { t, t0: S.soldiersT, size: 48 });
    else label(ctx, 'EVERY FACE DIFFERENT', 540, 480, { t, t0: S.faceT, size: 48 });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  // the assembly line: four stations, each one step further
  SH.line = (ctx, t) => {
    shed(ctx, t, { floor: 1170, wx: 820 });
    const xs = [320, 535, 750, 965], hits = [S.trickT, S.assemblyT, S.assemblyT + 0.35, S.assemblyT + 0.7];
    const stage = [{ parts: { skirt: 0, torso: 0, arms: 0, head: 0 } }, { parts: { arms: 0, head: 0 } }, { parts: {}, bald: true, det: { beard: 0, hair: 0, ears: 0 } }, { parts: {} }];
    // workers at the stations (behind the line, between the figures)
    for (const [x, i, flip] of [[428, 1, false], [642, 2, true], [858, 3, false]]) { T2.longShadow(ctx, x, 1205, 60, 40, 0.25); PW(ctx, x, 1205, 0.62, { t: t + i, i, flip, pose: 'trowel', look: flip ? -0.4 : 0.4 }); }
    xs.forEach((x, i) => { const k = pop(t, hits[i] - 0.1); if (k <= 0) { warrior(ctx, x, 1250, 0.8, { raw: true, parts: { legs: 0, skirt: 0, torso: 0, arms: 0, head: 0 } }); return; }
      warrior(ctx, x, 1250, 0.8, Object.assign({ raw: i < 3, seed: 4 + i }, stage[i])); });
    for (let i = 0; i < 3; i++) rArrow(ctx, xs[i] + 50, 1230, xs[i + 1] - 50, 1230, (t - S.assemblyT - i * 0.25) / 0.3, 10);
    T2.longShadow(ctx, 130, G0, 140, 90, 0.3);
    K(ctx, { x: 130, y: G0, t, pose: t >= S.trickT - 0.2 ? 'point' : 'down' });
    label(ctx, 'ASSEMBLY LINE', 540, 360, { t, t0: S.assemblyT, size: 54 });
    label(ctx, '2,000 YEARS EARLY', 540, 480, { t, t0: S.twoT, size: 50, red: true });
  };
  const STX = 560, STY = 1480, STS = 1.1; // the statue on the work floor
  SH.legs = (ctx, t, lt) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const lg = lerp(0.35, 1, eio((t - S.legsT) / 1.4));
    warrior(ctx, STX, STY, STS, { raw: true, seed: 9, parts: { legs: lg, skirt: 0, torso: 0, arms: 0, head: 0 } });
    // a worker presses clay onto the legs
    T2.longShadow(ctx, 380, G0, 110, 70, 0.3);
    PW(ctx, 380, G0, 0.95, { t, i: 1, look: 0.5, face: t >= S.heavyT ? 'wow' : 'neutral', hands: (tt) => { const k = Math.sin(tt * 6) * 6, yT = (STY - (40 + 148 * lg) * STS - G0) / 0.95; return [[138, yT - 4 + k], [168, yT - 10 + k]]; } });
    // SOLID: the near leg cut open shows clay all the way through
    if (t >= S.solidT - 0.1) { const a = clamp((t - S.solidT + 0.1) / 0.3); ctx.save(); ctx.globalAlpha = a; const x0 = STX + 28 * STS - 15, y0 = STY - (40 + 148) * STS; ctx.beginPath(); ctx.rect(x0 + 15, y0, 16, 148 * STS); ctx.fillStyle = '#6E4E36'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke(); for (let y = y0 + 8; y < y0 + 148 * STS; y += 12) ln(ctx, [[x0 + 16, y], [x0 + 30, y - 8]], 2, '#4A3020'); ctx.restore(); }
    // the whole heavy body above, as a dashed ghost, pressing down
    if (t >= S.carryT - 0.1) { const a = clamp((t - S.carryT + 0.1) / 0.35); ctx.save(); ctx.globalAlpha = a * 0.55; ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.roundRect(STX - 62 * STS, STY - 460 * STS, 124 * STS, 276 * STS, 30); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(STX, STY - 404 * STS, 42 * STS, 48 * STS, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      for (const dx of [-90, 90]) rArrow(ctx, STX + dx, STY - 400, STX + dx * 0.5, STY - 230, (t - S.heavyT + 0.1) / 0.3, 10); }
    label(ctx, 'SOLID CLAY LEGS', 540, 360, { t, t0: S.solidT, size: 52 });
    label(ctx, '~200 KG ON TOP', 540, 480, { t, t0: S.heavyT, size: 50, red: true });
  };
  SH.torso = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const n = S.coilHits.reduce((a, h) => a + clamp((t - h + 0.15) / 0.15), 0);
    warrior(ctx, STX, STY, STS, { raw: true, seed: 9, parts: { arms: 0, head: 0 }, coils: n, hollow: clamp((t - S.hollowT + 0.1) / 0.3) });
    // a worker rolls the next rope of clay between the hands
    T2.longShadow(ctx, 360, G0, 110, 70, 0.3);
    const rk = Math.sin(t * 7) * 18;
    PW(ctx, 360, G0, 0.95, { t, i: 2, look: 0.4, face: t >= S.potT ? 'smile' : 'neutral', hands: () => [[20 + rk, -250], [130 - rk, -250]], front: (k) => { ln(k, [[0, -246], [150, -246]], 30, OL); ln(k, [[0, -246], [150, -246]], 21, CLAY_RAW); } });
    if (t >= S.potT - 0.15) { const k = pop(t, S.potT - 0.15); ctx.save(); ctx.translate(820, 1060); ctx.scale(k, k); pot(ctx, 0, 0, 1.1); ctx.restore(); }
    if (t < S.hollowT) label(ctx, 'ROPES OF CLAY', 540, 360, { t, t0: S.ropesT, size: 52 });
    else label(ctx, 'HOLLOW INSIDE', 540, 360, { t, t0: S.hollowT, size: 52, red: true });
    label(ctx, 'LIKE A GIANT POT', 540, 480, { t, t0: S.potT, size: 46 });
  };
  // heads: a two-part mould, then the sculptor adds beard, hair and ears
  SH.heads = (ctx, t) => {
    shed(ctx, t, { floor: 1240, window: false, props: false });
    // workbench
    rect(ctx, 40, 1180, 1000, 46, OAK, 6, 6); for (const x of [90, 990]) rect(ctx, x - 18, 1226, 36, 300, OAK_D, 5, 4);
    T2.cast(ctx, 540, 1530, 520, 40, 0.25);
    // the mould (left): two halves close around the clay, then open on "molds"
    const close = eio((t - S.headsT + 0.2) / 0.35) * (1 - eio((t - S.moldsT) / 0.35));
    const mx = 270, my = 1180;
    head(ctx, mx, my - 110, 1.4, { C: HEADC({ raw: true }), det: { beard: 0, hair: 0, ears: 0 }, seed: 3, bald: true });
    for (const sx of [-1, 1]) { const off = lerp(150, 62, close); T2.roundPoly(ctx, [[mx + sx * off - 60, my - 220], [mx + sx * off + 60, my - 220], [mx + sx * off + 60, my], [mx + sx * off - 60, my]], 14, sx + 3); ctx.fillStyle = T2.litGrad(ctx, mx + sx * off - 60, my - 220, 120, 220, '#8E7A62'); ctx.fill(); T2.stroke(ctx, 6); }
    // "about ten" mould types along the top shelf
    const tk = clamp((t - S.tenT + 0.1) / 0.6);
    if (tk > 0) { rect(ctx, 60, 610, 960, 20, OAK_D, 5, 4); for (let i = 0; i < 10; i++) { if (i / 10 > tk) break; const x = 108 + i * 96; T2.roundPoly(ctx, [[x - 36, 540], [x + 36, 540], [x + 36, 610], [x - 36, 610]], 10, i); ctx.fillStyle = T2.litGrad(ctx, x - 36, 540, 72, 70, '#8E7A62'); ctx.fill(); T2.stroke(ctx, 4); ell(ctx, x, 575, 16 + (i % 3) * 3, 22, '#5E4C3A', 3); } }
    // the big head on the right: details appear on beard / hair / ears
    const D = S.detailHits, dk = (i) => clamp((t - D[i] + 0.12) / 0.2);
    rect(ctx, 640, 1100, 120, 80, CLAY_RAW, 5, 6);
    head(ctx, 700, 960, 2.3, { C: HEADC({ raw: true }), det: { beard: dk(0), hair: dk(1), ears: dk(2) }, seed: 5, forceBeard: true });
    for (let i = 0; i < 3; i++) if (t >= D[i] - 0.12) chips(ctx, [700, 640, 790][i], [1080, 830, 970][i], t, D[i] - 0.12, 0.6, i + 3, '156,118,90');
    // the sculptor with a wooden tool
    T2.longShadow(ctx, 930, G0, 110, 70, 0.3);
    PW(ctx, 930, G0, 0.95, { t, i: 4, flip: true, look: 0.4, face: t >= S.earsT ? 'smile' : 'neutral', hands: (tt) => [[60, -300], [150 + Math.sin(tt * 8) * 12, -420 + Math.cos(tt * 8) * 10]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 50, hr[1] - 20]], 10, OAK); } });
    label(ctx, 'ONLY ~10 MOLDS', 540, 360, { t, t0: S.tenT, size: 52 });
    label(ctx, 'DETAILS BY HAND', 540, 480, { t, t0: S.beardsT, size: 48, red: true });
  };
  // every workshop scratched its name into the clay
  SH.mark = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const cracked = t >= S.badT;
    warrior(ctx, STX, STY, STS, { raw: true, seed: 11, front: (k) => {
      // the mark on the robe hem: strokes appear while the stylus scratches
      const p = clamp((t - S.scratchedT + 0.1) / 1.0); k.save(); k.translate(-22, -214);
      const strokes = [[[-14, -14], [14, -14]], [[0, -14], [0, 14]], [[-14, 2], [14, 2]], [[-12, 14], [12, 14]], [[20, -14], [34, -14]], [[20, -14], [20, 14]], [[34, -14], [34, 14]]];
      strokes.forEach((sg, i) => { const q = clamp(p * strokes.length - i); if (q > 0) ln(k, [sg[0], [lerp(sg[0][0], sg[1][0], q), lerp(sg[0][1], sg[1][1], q)]], 3.5, '#3A2418'); }); k.restore();
      if (cracked) { const a = clamp((t - S.badT) / 0.15); k.save(); k.globalAlpha = a; ln(k, [[12, -350], [-4, -320], [14, -296], [-6, -270]], 5, OL); k.restore(); }
    } });
    // stylus worker
    T2.longShadow(ctx, 330, G0, 110, 70, 0.3);
    const sk = Math.sin(t * 9) * 8;
    PW(ctx, 330, G0, 0.95, { t, i: 3, look: 0.5, face: cracked ? 'wow' : 'neutral', hands: () => [[90, -300], [170 + sk, -330]], front: (k, hl, hr) => ln(k, [hr, [hr[0] + 44, hr[1] + 8]], 7, OAK_D) });
    // magnifier on the mark
    const mg = clamp((t - S.nameT + 0.1) / 0.3);
    if (mg > 0) { const mx0 = STX - 22, my0 = STY - 214; ctx.save(); ctx.globalAlpha = mg; ctx.beginPath(); ctx.arc(760, 760, 120, 0, Math.PI * 2); ctx.fillStyle = CLAY_RAW; ctx.fill(); ctx.clip();
      ctx.translate(760, 760); ctx.scale(3.2, 3.2); ctx.translate(-mx0, -my0); warrior(ctx, STX, STY, STS, { raw: true, seed: 11, parts: { arms: 0, head: 0 }, front: (k) => { k.save(); k.translate(-22, -214); [[[-14, -14], [14, -14]], [[0, -14], [0, 14]], [[-14, 2], [14, 2]], [[-12, 14], [12, 14]], [[20, -14], [34, -14]], [[20, -14], [20, 14]], [[34, -14], [34, 14]]].forEach((sg) => ln(k, sg, 3.5, '#3A2418')); k.restore(); } }); ctx.restore();
      ctx.save(); ctx.globalAlpha = mg; ctx.beginPath(); ctx.arc(760, 760, 120, 0, Math.PI * 2); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#C9A85A'; ctx.stroke(); ln(ctx, [[675, 845], [STX - 10, STY - 205]], 6, 'rgba(255,255,255,0.6)'); ctx.restore(); }
    if (t >= S.tracedT - 0.1) rArrow(ctx, 860, 860, 960, 1000, (t - S.tracedT + 0.1) / 0.3, 10);
    T2.longShadow(ctx, 935, G0, 140, 90, 0.3);
    PW(ctx, 935, G0, 0.95, { t, i: 0, flip: true, look: -0.3, face: t >= S.tracedT ? 'wow' : 'neutral', hat: true, hatCol: '#6A5A3A' });
    label(ctx, 'WORKSHOP NAME', 540, 360, { t, t0: S.nameT, size: 52 });
    label(ctx, 'TRACED BACK', 540, 480, { t, t0: S.tracedT, size: 50, red: true });
  };
  // fired in the kiln, then painted
  SH.kiln = (ctx, t) => {
    if (t < S.paintedT - 0.12) {
      shed(ctx, t, { floor: 1180, window: false, props: false });
      const glow = clamp((t - S.firedT) / (S.degreesT - S.firedT + 0.3));
      kiln(ctx, 420, 1420, glow, t);
      ctx.save(); ctx.beginPath(); ctx.arc(420, 1300, 310, Math.PI, 0); ctx.closePath(); ctx.clip(); warrior(ctx, 420, 1300, 0.72, { seed: 13, raw: glow < 0.5, shadow: false }); ctx.save(); ctx.globalAlpha = 0.35 * glow; ctx.fillStyle = '#FF8A3A'; ctx.fillRect(100, 900, 740, 420); ctx.restore(); ctx.restore();
      thermo(ctx, 935, 930, 360, glow);
      T2.longShadow(ctx, 915, G0, 140, 90, 0.3); K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.firedT - 0.2 ? 'point' : 'down' });
      label(ctx, '~1,000 °C', 540, 360, { t, t0: S.thousandT, size: 58, red: true });
    } else {
      shed(ctx, t, { floor: 1180, wx: 300 });
      const p0 = S.paintedT - 0.12, order = { robe: 0, trous: 0.3, armor: 0.6, cuff: 0.8, scarf: 0.9, face: 1.0, hair: 1.2, shoe: 0.5, rivet: 1.3 };
      const pkf = (part) => clamp((t - p0 - (order[part] || 0) * (S.colorsT - p0) / 1.3) / 0.25);
      warrior(ctx, STX, STY, STS, { seed: 0, pk: pkf });
      T2.longShadow(ctx, 300, G0, 110, 70, 0.3);
      const bk = Math.sin(t * 8) * 14;
      PW(ctx, 300, G0, 0.95, { t, i: 1, look: 0.5, face: 'smile', hands: () => [[100, -260], [200 + bk, -330 + bk * 0.5]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 46, hr[1] - 30]], 8, OAK); ell(k, hr[0] + 50, hr[1] - 33, 8, 8, '#B8402E', 3); } });
      for (const [x, c] of [[160, '#B8402E'], [210, '#4F7A4A'], [260, '#6A4A8A']]) { ell(ctx, x, 1640, 26, 12, c, 4); }
      T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
      K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.brightT - 0.2 ? 'point' : 'down' });
      label(ctx, '~1,000 °C', 540, 360, { t: 99, t0: 0, size: 58, red: true });
      label(ctx, 'BRIGHT COLORS', 540, 480, { t, t0: S.brightT, size: 52 });
    }
  };
  SH.weapons = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 820, props: false });
    const wk = (i) => eio((t - S.weaponsT + 0.1 - i * 0.25) / 0.35);
    warrior(ctx, 300, 1330, 0.78, { seed: 2, paint: 1, weapon: 'spear', wk: wk(1) });
    warrior(ctx, 780, 1330, 0.78, { seed: 3, paint: 1, weapon: 'spear', wk: wk(2) });
    warrior(ctx, 540, 1470, 0.95, { seed: 1, paint: 1, weapon: 'spear', wk: wk(0) });
    // a table with bundles of 100 bronze arrowheads
    rect(ctx, 700, 1500, 340, 30, OAK, 5, 5); for (const x of [720, 1020]) rect(ctx, x - 12, 1530, 24, 120, OAK_D, 4, 3);
    const nb = Math.floor(clamp((t - S.fortyT + 0.2) / 0.8) * 6); for (let i = 0; i < nb; i++) bundle(ctx, 740 + (i % 3) * 90, 1490 - Math.floor(i / 3) * 28, 0.8);
    if (t >= S.fortyT) { const n = Math.round(lerp(0, 40000, eio((t - S.fortyT) / 0.9)) / 100) * 100; counter(ctx, n.toLocaleString('en-US') + (n >= 40000 ? '+' : ''), 870, 1400, 70, '#FFD23F'); }
    T2.longShadow(ctx, 140, G0, 140, 90, 0.3);
    K(ctx, { x: 140, y: G0, t, pose: t >= S.bronzeT - 0.2 ? 'point' : 'down' });
    label(ctx, 'REAL BRONZE', 540, 360, { t, t0: S.bronzeT, size: 54 });
    label(ctx, '40,000+ PIECES', 540, 480, { t, t0: S.fortyT, size: 50, red: true });
  };
  SH.pit = (ctx, t) => {
    section(ctx, t, { bricks: clamp((t - S.floorT + 0.1) / 0.8), spears: true, paint: 1 });
    // corridor numbers 1..4, then "... 11" off to the right
    for (let c = 0; c < 4; c++) { const tc = S.elevenT - 0.2 + c * 0.18; if (t >= tc) { const k = pop(t, tc); ctx.save(); ctx.translate((WALLX[c] + WALLX[c + 1]) / 2, WTOP - 60); ctx.scale(k, k); bigText(ctx, String(c + 1), 0, 0, 58, '#FFD23F'); ctx.restore(); } }
    if (t >= S.corridorsT) { rArrow(ctx, 860, WTOP - 130, 1010, WTOP - 130, (t - S.corridorsT) / 0.3, 10); bigText(ctx, '…11', 930, WTOP - 200, 50, '#FFD23F'); }
    label(ctx, '11 CORRIDORS', 540, 360, { t, t0: S.elevenT, size: 54 });
    label(ctx, 'BRICK FLOOR', 540, 480, { t, t0: S.bricksT, size: 50, red: true });
  };
  SH.roof = (ctx, t) => {
    const beams = S.beamHits.map((h) => clamp((t - h + 0.3) / 0.3));
    section(ctx, t, { spears: true, paint: 1, beams, mats: clamp((t - S.reedT + 0.1) / 0.6), earth: clamp((t - S.earthT + 0.1) / 0.8) });
    // two workers shovel earth on the surface
    for (const [x, i, flip] of [[160, 1, false], [920, 2, true]]) { T2.longShadow(ctx, x, GS - 4, 60, 40, 0.25); PW(ctx, x, GS - 4, 0.42, { t: t + i, i, flip, pose: 'ram' }); }
    if (t < S.matsT) label(ctx, 'WOODEN BEAMS', 540, 360, { t, t0: S.beamsT, size: 54 });
    else label(ctx, 'REED MATS', 540, 360, { t, t0: S.matsT, size: 54 });
    label(ctx, 'EARTH ON TOP', 540, 480, { t, t0: S.earthT, size: 50, red: true });
  };
  SH.found = (ctx, t) => {
    section(ctx, t, { fill: 0.8, broken: true, paint: 0.25, beams: [1, 1, 1, 1, 1] });
    // the well shaft goes down step by step until it hits a head
    const wx = 640, dug = S.digHits.reduce((a, h) => a + clamp((t - h) / 0.15), 0), depth = Math.min(FL - 150 - GS, 30 + dug * ((FL - 150 - GS - 30) / S.digHits.length) + clamp((t - S.hitT + 0.3) / 0.3) * 60);
    ctx.save(); ctx.beginPath(); ctx.rect(wx - 52, GS - 10, 104, depth + 10); ctx.fillStyle = T2.vGrad(ctx, GS, GS + depth, [[0, '#5A4430'], [1, '#2E2218']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
    if (t >= S.hitT - 0.05) { const a = clamp((t - S.hitT + 0.05) / 0.2); ctx.save(); ctx.globalAlpha = a; head(ctx, wx + 10, GS + depth + 26, 0.8, { C: HEADC({}), seed: 7 }); ctx.restore(); chips(ctx, wx, GS + depth, t, S.hitT, 0.8, 9, '200,170,130'); }
    // field: wheat + a persimmon tree, two farmers at the well
    for (let i = 0; i < 30; i++) { const x = hash(91, i) * 1080; if (Math.abs(x - wx) < 140) continue; ln(ctx, [[x, GS - 10], [x + 4, GS - 60]], 4, '#C9A84A'); ell(ctx, x + 5, GS - 64, 5, 12, '#D9B85A', 2); }
    ln(ctx, [[180, GS - 10], [190, GS - 220]], 22, OL); ln(ctx, [[180, GS - 10], [190, GS - 220]], 14, '#6B4526'); for (const [dx, dy, r] of [[-60, 10, 70], [50, 0, 75], [0, -50, 80], [-20, 30, 70]]) { ell(ctx, 190 + dx, GS - 260 + dy, r, r * 0.8, null, 0); ctx.fillStyle = T2.litGrad(ctx, 190 + dx - r, GS - 260 + dy - r, 2 * r, 2 * r, '#5E7A3A'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); }
    for (let i = 0; i < 6; i++) ell(ctx, 130 + hash(93, i) * 120, GS - 300 + hash(94, i) * 90, 10, 10, '#E8802E', 3);
    const fw = t >= S.hitT ? 'wow' : 'neutral';
    T2.longShadow(ctx, 520, GS - 6, 50, 30, 0.25); PW(ctx, 520, GS - 6, 0.42, { t, i: 1, look: 0.5, face: fw, hands: () => [[110, -230], [150, -250]], front: (k, hl, hr) => rope(k, [hr, [235, 40]], 5) });
    T2.longShadow(ctx, 780, GS - 6, 50, 30, 0.25); PW(ctx, 780, GS - 6, 0.42, { t: t + 0.5, i: 2, flip: true, look: 0.5, face: fw, pose: 'ram' });
    if (t >= S.y1974T - 0.1) bigText(ctx, '1974', 540, 360, 110 * (1 + 0.15 * (1 - clamp((t - S.y1974T + 0.1) / 0.2))), '#FFD23F');
    if (t < S.y1974T - 0.1) label(ctx, 'BURIED & FORGOTTEN', 540, 360, { t, t0: S.vanishedT, size: 48 });
    label(ctx, 'A CLAY HEAD!', 540, 480, { t, t0: S.cheadT, size: 54, red: true });
  };
  // paint flakes off in the dry air within seconds
  SH.paint = (ctx, t) => {
    shed(ctx, t, { floor: 1500, window: false, props: false });
    const fl = clamp((t - S.curlT + 0.1) / (S.secondsT - S.curlT + 0.4));
    // the painted head, big; flakes lift where the paint goes
    head(ctx, 470, 960, 5.2, { C: HEADC({ paint: 1 - fl * 0.85 }), seed: 1, pk: () => 1 - fl * 0.6, forceBeard: true });
    for (let i = 0; i < 16; i++) { const q = clamp(fl * 1.3 - hash(101, i) * 0.5); if (q <= 0) continue; const x = 470 + (hash(102, i) - 0.5) * 360, y = 960 + (hash(103, i) - 0.5) * 380 + q * q * 500, r = q * 6;
      ctx.save(); ctx.translate(x + q * 60 * (hash(104, i) - 0.5), y); ctx.rotate(r); poly(ctx, [[-16, -6], [14, -10], [18, 6], [-12, 10]], i % 2 ? '#EDBFA6' : '#B8402E', 3); ctx.restore(); }
    stopwatch(ctx, 900, 760, 110, fl, Math.round(15 * fl) + ' s');
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.dryT - 0.2 ? 'point' : 'down' });
    label(ctx, 'DRY AIR', 540, 360, { t, t0: S.dryT, size: 54 });
    label(ctx, 'GONE IN ~15 SECONDS', 540, 480, { t, t0: S.fifteenT, size: 48, red: true });
  };
  SH.end = (ctx, t) => {
    pitView(ctx, t, {});
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.buildT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) {
      label(ctx, 'BUILD THE BODIES?', 540, 360, { t, t0: S.bodiesT, size: 50 });
      label(ctx, 'OR CARVE 8,000 FACES?', 540, 480, { t, t0: S.facesT, size: 46, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = { hook: [], map: [], line: [], legs: [[S.shot('legs').t0, 1.6, 600, 1345]], torso: [[S.shot('torso').t0, 1.6, 600, 1345]], heads: [], mark: [], kiln: [], weapons: [], pit: [], roof: [], found: [], paint: [], end: [] };
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [111.0, 34.6, 55], to: [109.15, 34.32, 700],
        light: [{ text: 'Yellow River', lon: 110.6, lat: 35.2, at: s.t0 + 0.3, size: 34, spacing: 1, zmin: 160, zmax: 420 }],
        big: [{ text: 'CHINA', lon: 110.2, lat: 38.4, at: s.t0 + 0.1, size: 72, spacing: 14, zmax: 170 }, { text: "XI'AN", lon: 108.85, lat: 34.2, at: wt(1, 'xian') - 0.1, size: 54, spacing: 6 }],
        site: { lon: 109.273, lat: 34.385, name: 'TERRACOTTA ARMY', at: wt(1, 'terracotta') - 0.1, dx: 0, dy: 230, size: 50 } });
    },
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1; PUNCH.used = [];
      if (A) {
        const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (t - ta)), fx0 = typeof fxa === 'function' ? fxa(t) : fxa;
        const fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0));
        ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-fx, -fy);
      } else if (s.name !== 'map') {
        const z = 1 + 0.012 * (t - s.t0); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
      }
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore(); PUNCH.on = false;
      if (t >= S.endCard) {
        label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
        label(ctx, 'next: Ellora Caves', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
      }
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
