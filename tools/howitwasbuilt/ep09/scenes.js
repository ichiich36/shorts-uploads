  // ---------- the shots (Ep 09 Notre-Dame) ----------
  const SH = {};
  const G0 = 1500; // ground line in every site scene: Karim's head stays above the subtitle line (y 1260)
  const KY = G0 + 6;
  const iconBadge = (ctx, x, y, kind, t, t0) => {
    if (t < t0 - 0.35 || PUNCH.on) return;
    ell(ctx, x, y, 92, 92, '#F4E6C4', 6);
    ctx.save(); ctx.translate(x, y);
    if (kind === 'engine') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ln(ctx, [[Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 52, Math.sin(a) * 52]], 15, '#5E6068'); } ell(ctx, 0, 0, 38, 38, '#7A7E88', 5); ell(ctx, 0, 0, 14, 14, '#F4E6C4', 4); }
    if (kind === 'steel') { rect(ctx, -50, -46, 100, 18, '#7A7E88', 5); rect(ctx, -50, 28, 100, 18, '#7A7E88', 5); rect(ctx, -12, -30, 24, 60, '#7A7E88', 5); }
    if (kind === 'tool') { rect(ctx, -46, -12, 70, 34, '#E2A23C', 5, 6); ln(ctx, [[24, 5], [58, 5]], 10, '#5E6068'); rect(ctx, -22, 20, 26, 40, '#E2A23C', 5, 5); }
    ctx.restore(); redX(ctx, x, y, 62, t, t0);
  };
  const pickProp = (hl, hr) => (k) => { const e = held(k, hl, hr, 50, 190 - (hr[1] - hl[1]) * 0.2, 10, '#7A4E2D'); ln(k, [[e[0] - 46, e[1] + 6], [e[0] + 46, e[1] - 10]], 15, '#5E6068'); };

  // 1. the hook: the facade rises through 182 years while the counter runs
  SH.hook = (ctx, t, lt, d) => {
    dayLight();
    const p = 0.16 + 0.84 * eio(clamp(lt / (d * 0.86)));
    const c = { x: 540, y: lerp(1050, 1000, eio(lt / d)), z: lerp(1.18, 1.0, eio(lt / d)) };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 31, 1180, 140, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      for (let i = 0; i < 9; i++) { const hx = -120 + i * 170 + (i % 2) * 20, hh = 120 + 50 * U.hash(5, i); T2.cast(ctx, hx + 70, G0 - 20, 150, 60, 0.18); poly(ctx, [[hx, G0 - 16], [hx, G0 - 16 - hh], [hx + 70, G0 - 16 - hh - 52], [hx + 140, G0 - 16 - hh], [hx + 140, G0 - 16]], ['#D9C9A8', '#CDB894', '#E0D0AE'][i % 3], 5); rect(ctx, hx + 50, G0 - 16 - hh * 0.6, 28, 40, '#4B3F50', 3); }
      pGround(ctx, G0, { seed: 3 });
      facade(ctx, 540, G0 - 6, 1.02, { st: p, t, scaf: true });
      dsh(ctx, 240, G0 + 280, 70, 130, 0.35);
      K(ctx, { x: 240, y: G0 + 280, s: 0.3, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.3) / 0.5) });
    });
    const yr = Math.round(lerp(1163, 1345, p));
    if (t >= S.stamp182) label(ctx, '182 YEARS', 540, 470, { size: 74, t, t0: S.stamp182, red: true, rot: -0.03 });
    else label(ctx, String(yr), 540, 470, { size: 74, t, t0: -9, rot: -0.03 });
  };

  // 2. the first stone: a trench, a carried block, three things they did not have
  SH.stone = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.85] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 32, 1130, 120, '#A9B6CC', { depth: 0.6, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 8 });
      // the foundation trench: dark earth, a first course of rubble stone already in it
      const TX0 = 470, TX1 = 1100, TD = 150;
      ctx.beginPath(); ctx.rect(TX0, G0 - 4, TX1 - TX0, TD + 8); ctx.fillStyle = T2.vGrad(ctx, G0, G0 + TD, [[0, '#6E5638'], [1, '#3E2E20']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
      for (let i = 0; i < 6; i++) limeBlock(ctx, TX0 + 40 + i * 98, G0 + 70, 90 + (i % 3) * 8, 76, 20 + i, { col: i % 2 ? LM : '#C4B696' });
      // the first stone, laid by Karim at the trench corner
      const down = t >= S.downT; const drop = down ? Math.max(0, 1 - (t - S.downT) / 0.16) : 0;
      if (down) { limeBlock(ctx, TX0 - 4, G0 + 80 - drop * 60, 128, 72, 41, { col: '#EFE3C8' }); }
      dust(ctx, TX0 + 60, G0 + 80, t, S.downT, 1.0, 4);
      // two diggers with picks and one with a barrow of rubble
      for (const [wx, i, ph] of [[760, 2, 0], [900, 4, 0.5]]) { const sw = (t * 1.0 + ph) % 1, up = sw < 0.6 ? Math.sin(sw / 0.6 * Math.PI * 0.5) : 1 - (sw - 0.6) / 0.4;
        worker(ctx, wx, G0 - 4, 0.62, { t, i, col: ['#8F3E2E', '#5E6E8C'][i % 2], hands: () => [[70, -250 - 120 * up], [120, -210 - 140 * up]], front: (k, hl, hr) => pickProp(hl, hr)(k), face: t > S.stamp1163 ? 'wow' : 'neutral' }); }
      dsh(ctx, 250, G0 + 6, 120, 200, 0.4);
      const kx = lerp(170, 330, eio(clamp((t - S.shot('stone').t0 - 0.2) / (S.downT - S.shot('stone').t0 - 0.5))));
      K(ctx, { x: kx, y: KY, t, out: 'med', pose: down ? 'down' : 'carry', step: down ? 0 : 1,
        prop: down ? null : (k) => limeBlock(k, -160, -650, 320, 210, 55, { col: '#EFE3C8', lw: 9 }) });
    });
    iconBadge(ctx, 200, 650, 'engine', t, S.xEng); iconBadge(ctx, 540, 650, 'steel', t, S.xSteel); iconBadge(ctx, 880, 650, 'tool', t, S.xTools);
    label(ctx, '1163', 540, 470, { size: 80, t, t0: S.stamp1163, rot: -0.03 });
  };

  // 3. quarries under Paris, boats on the Seine
  SH.quarry = (ctx, t, lt, d) => {
    dayLight();
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => {
      const SURF = 880, FLOOR = 1480;
      // earth cross-section: surface grass, layered earth, the quarry cave cut into it
      const earth = [[-100, SURF], [640, SURF], [700, 1160], [1180, 1250], [1180, 1960], [-100, 1960]];
      T2.smooth(ctx, T2.wobble(earth, 6, 3, 60), true); ctx.fillStyle = T2.vGrad(ctx, SURF, 1960, [[0, '#A08A66'], [0.3, '#8A7456'], [1, '#4E3E2C']]); ctx.fill(); T2.stroke(ctx, 6);
      ctx.save(); ctx.clip(); for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.2; ctx.fillStyle = i % 2 ? '#5E4A32' : '#D2B88C'; const px = U.hash(60, i) * 1100, py = SURF + 70 + U.hash(61, i) * 900; ell(ctx, px, py, 30 + U.hash(62, i) * 70, 8 + U.hash(63, i) * 14, ctx.fillStyle); } ctx.globalAlpha = 1; ctx.restore();
      T2.grassBand(ctx, -100, 660, () => SURF + 2, 22, 61, '#6F8F3F', 0, 0.35);
      // Paris above: small houses and the first walls of the cathedral far away
      for (let i = 0; i < 5; i++) { const hx = 20 + i * 120, hh = 70 + 40 * U.hash(7, i); poly(ctx, [[hx, SURF], [hx, SURF - hh], [hx + 50, SURF - hh - 44], [hx + 100, SURF - hh], [hx + 100, SURF]], ['#D9C9A8', '#CDB894', '#E0D0AE'][i % 3], 5); rect(ctx, hx + 36, SURF - hh * 0.6, 24, 34, '#4B3F50', 3); }
      // the cave: dark, lamp-lit, pillars of uncut rock left standing
      const cave = [[40, FLOOR], [40, 1080], [180, 1000], [560, 990], [650, 1090], [650, FLOOR]];
      T2.smooth(ctx, T2.wobble(cave, 6, 7, 50), true); ctx.fillStyle = T2.vGrad(ctx, 990, FLOOR, [[0, '#2E2434'], [1, '#54402C']]); ctx.fill(); T2.stroke(ctx, 6);
      ctx.save(); ctx.clip();
      for (const px of [120, 330, 560]) { ctx.beginPath(); ctx.rect(px - 38, 990, 76, FLOOR - 990); ctx.fillStyle = T2.litGrad(ctx, px - 38, 990, 76, 500, '#B7A98B', { k1: 0.2, k2: 0.4 }); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); }
      const glow = ctx.createRadialGradient(240, 1240, 20, 240, 1240, 460); glow.addColorStop(0, 'rgba(255,200,110,0.5)'); glow.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 980, 700, 560);
      ctx.restore();
      // a lantern hanging from the roof of the cave
      ln(ctx, [[240, 1000], [240, 1090]], 5); rect(ctx, 226, 1090, 28, 36, '#E2A23C', 4, 4); ell(ctx, 240, 1108, 7, 10, '#FFF1B8');
      // the block being cut free, and a finished one
      const BX = 200, BY = FLOOR - 210;
      limeBlock(ctx, BX, BY, 260, 210, 71, { col: LS });
      for (const h of S.sawHits) chips(ctx, BX + 50, BY + 10, t, h, 0.7, Math.round(h * 10));
      const kx = 120, LY = (BY + 40 - KY) / KS + 120, LX = (BX + 40 - kx) / KS;
      K(ctx, { x: kx, y: FLOOR + 6, t, out: 'med', arms: (side, tt) => side < 0 ? [LX - 40, LY, 30, 'fist'] : [LX + 40, poundY(tt + 0.1, -1000, LY + 120), -20, 'fist'], prop: (k, hands) => { ln(k, [[hands[-1][0], hands[-1][1] - 30], [hands[-1][0] + 40, hands[-1][1] + 230]], 24, '#5E6068'); ln(k, [[hands[1][0], hands[1][1] + 50], [hands[1][0] - 10, hands[1][1] - 170]], 26, '#7A4E2D'); rect(k, hands[1][0] - 80, hands[1][1] - 230, 140, 80, '#5E6068', 14, 14); } });
      worker(ctx, 500, FLOOR + 4, 0.62, { t, i: 3, flip: true, col: '#5E6E8C', face: t > S.stampQ ? 'smile' : 'neutral', nod: 1 });
      // the Seine: a band on the right, a barge loaded with blocks drifts in
      ctx.save(); ctx.beginPath(); ctx.rect(770, 1250, 420, 230); ctx.clip(); seine(ctx, 1250, 1480, t, {}); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(770, 1250, 420, 230); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
      const bx = lerp(1500, 840, eio(clamp((t - S.boatT + 0.9) / 1.7)));
      ctx.save(); ctx.beginPath(); ctx.rect(770, 1150, 420, 330); ctx.clip(); ctx.translate(bx, 1368);
      dsh(ctx, 0, 112, 360, 40, 0.3);
      T2.smooth(ctx, [[-190, 40], [-170, 108], [180, 108], [200, 30], [190, 20], [-180, 20]], true); ctx.fillStyle = T2.litGrad(ctx, -190, 20, 390, 90, '#8A6038', { k1: 0.2, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6);
      for (let i = 0; i < 3; i++) limeBlock(ctx, -150 + i * 108, -56 - (i === 1 ? 52 : 0), 100, 76 + (i === 1 ? 0 : 0), 80 + i, { col: LS, lw: 6 }); limeBlock(ctx, -150 + 54 + 108 * 0.0 + 108 - 54, -56, 100, 76, 90, { col: LM, lw: 6 });
      ln(ctx, [[-200, 40], [-230, 60]], 6, WOOD2);
      ctx.restore();
    });
    label(ctx, 'QUARRIES UNDER PARIS', 540, 470, { size: 52, t, t0: S.stampQ, red: true, rot: -0.02 });
  };

  // 4. treadwheel crane: men walk inside the wheel, a block rises up the wall
  SH.crane = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.4, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 41, 1160, 150, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 12 });
      // the wall under construction with scaffold; masons stand on its top
      const WX0 = 700, WX1 = 1090, WTOP = 700;
      ctx.beginPath(); ctx.rect(WX0, WTOP, WX1 - WX0, G0 - WTOP); ctx.fillStyle = T2.litGrad(ctx, WX0, WTOP, WX1 - WX0, G0 - WTOP, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, WX0, WTOP, WX1 - WX0, G0 - WTOP, 14, 9, 0.35); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      wallScaffold(ctx, WX0 - 30, WX0 + 90, G0, 640);
      T2.cast(ctx, WX0 + 190, G0 - 6, 400, 120, 0.25);
      // the jib: a timber post with a pulley beam over the wall
      post(ctx, 610, G0, 610, 470, 18, WOOD2); post(ctx, 610, 470, 840, 470, 16, WOOD1); post(ctx, 610, 700, 760, 470, 11, WOOD2);
      ell(ctx, 800, 484, 20, 20, '#2A2A2E', 5);
      // the wheel: Karim and a worker walk inside it, the rope runs up over the pulley to the block
      const WXc = 270, WYc = 1130, WR = 300, rot = -(t - S.shot('crane').t0) * 0.5;
      post(ctx, WXc - 200, G0, WXc - 30, WYc, 14, WOOD2); post(ctx, WXc + 200, G0, WXc + 30, WYc, 14, WOOD2);
      wheelBack(ctx, WXc, WYc, WR, rot);
      rope(ctx, [[WXc, WYc], [800, 484]], 7);
      worker(ctx, WXc - 150, WYc + WR - 24, 0.6, { t, i: 3, flip: false, col: '#8F3E2E', pose: 'walk', step: 1 });
      K(ctx, { x: WXc + 20, y: WYc + WR - 24, t, out: 'med', step: 1, pose: 'down' });
      wheelFront(ctx, WXc, WYc, WR, rot);
      // block: rises from the ground to the wall top between liftT and landT
      const u = eio(clamp((t - S.liftT) / (S.landT - S.liftT))), by = lerp(G0 - 80, WTOP - 70, u), bxx = 800;
      rope(ctx, [[800, 484], [bxx, by - 4]], 7);
      ln(ctx, [[bxx - 40, by - 4], [bxx, by - 40], [bxx + 40, by - 4]], 5);
      limeBlock(ctx, bxx - 56, by - 4, 112, 80, 33, { col: '#EFE3C8', lw: 6 });
      if (t >= S.landT) dust(ctx, bxx, WTOP - 4, t, S.landT, 0.9, 9);
      // two masons on top of the wall guide the block home
      for (const [mx, i] of [[960, 1], [1040, 5]]) worker(ctx, mx, WTOP + 2, 0.58, { t: t + i * 0.3, i, flip: true, col: ['#5E6E8C', '#8F3E2E'][i % 2], face: t > S.hamsterT ? 'laugh' : 'neutral', nod: 0.6 });
    });
    label(ctx, 'TREADWHEEL', 540, 470, { size: 66, t, t0: S.stampTW, red: true, rot: -0.03 });
  };

  // 5. wooden templates: each stone cut to a pattern so it fits
  SH.template = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.85] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 51, 1150, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 14 });
      // trestle bench with the stone block being cut to the template
      const BX0 = 320, BX1 = 660, BT = G0 - 200;
      post(ctx, BX0 + 30, BT + 4, BX0 + 30, G0, 20, WOOD2); post(ctx, BX1 - 30, BT + 4, BX1 - 30, G0, 20, WOOD2);
      const nh = S.tplHits.filter((h) => t >= h).length;
      T2.cast(ctx, (BX0 + BX1) / 2 + 120, G0, 420, 130, 0.25);
      limeBlock(ctx, BX0, BT - 160, BX1 - BX0, 164, 61, { col: '#D2C5A8', lw: 7 });
      // the carved profile (a pointed moulding) grows with every hit
      chalk(ctx, [[BX0 + 40, BT - 20], [BX0 + 40, BT - 90], [BX0 + 120, BT - 140], [BX0 + 200, BT - 90], [BX0 + 200, BT - 20]], Math.min(1, 0.15 + nh * 0.38), { w: 7, col: '#8E8270', seed: 3 });
      for (const h of S.tplHits) chips(ctx, BX0 + 70, BT - 150, t, h, 0.7, Math.round(h * 10));
      const kx = 190, LY = (BT - 140 - KY) / KS + 120, LX = (BX0 + 70 - kx) / KS;
      K(ctx, { x: kx, y: KY, t, out: 'med', arms: (side, tt) => side < 0 ? [LX - 40, LY, 30, 'fist'] : [LX + 40, poundY(tt + 0.1, -1000, LY + 120), -20, 'fist'], prop: (k, hands) => { ln(k, [[hands[-1][0], hands[-1][1] - 30], [hands[-1][0] + 40, hands[-1][1] + 230]], 24, '#5E6068'); ln(k, [[hands[1][0], hands[1][1] + 50], [hands[1][0] - 10, hands[1][1] - 170]], 26, '#7A4E2D'); rect(k, hands[1][0] - 80, hands[1][1] - 230, 140, 80, '#5E6068', 14, 14); } });
      // the wooden template: a thin board with the same pointed profile cut out, held up by a mason
      const tx = 760;
      worker(ctx, tx + 90, G0 + 2, 0.66, { t, i: 2, flip: true, col: '#5E6E8C', face: t >= S.fitT ? 'smile' : 'neutral', nod: t >= S.tplT ? 0.7 : 0, hands: () => [[-80, -300], [-30, -300]] });
      ctx.save(); ctx.translate(tx, 1180); T2.smooth(ctx, [[-60, 240], [-60, 80], [0, 16], [60, 80], [60, 240]], true); ctx.fillStyle = T2.litGrad(ctx, -60, 16, 120, 224, '#C99A5C', { k1: 0.2, k2: 0.3 }); ctx.fill(); T2.stroke(ctx, 6);
      T2.smooth(ctx, [[-34, 240], [-34, 96], [0, 52], [34, 96], [34, 240]], true); ctx.fillStyle = '#35302C'; ctx.fill(); T2.stroke(ctx, 4); ctx.restore();
      // the wall: a gap in the lowest course, the finished stone slides in at "exactly"
      const WX0 = 870, WY = G0 - 340; ctx.beginPath(); ctx.rect(WX0, WY, 260, 340); ctx.fillStyle = T2.litGrad(ctx, WX0, WY, 260, 340, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, WX0, WY, 260, 340, 4, 17, 0.4); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      const fit = t >= S.fitT, slide = fit ? 0 : lerp(1, 0, eio(clamp((t - S.fitT + 0.7) / 0.7)));
      if (!fit) rect(ctx, WX0 + 70, G0 - 85, 120, 85, '#3E3440', 0);
      limeBlock(ctx, WX0 + 70, G0 - 85 - slide * 140, 120, 85, 99, { col: '#EFE3C8', lw: 6 });
      dust(ctx, WX0 + 130, G0 - 4, t, S.fitT, 0.8, 5);
    });
    label(ctx, 'WOODEN TEMPLATE', 540, 470, { size: 56, t, t0: S.tplT, red: true, rot: -0.03 });
  };

  // 6. THE BOARD: a vault pushes the walls outward (chalk cross-section)
  const SECX = 540, SECY = 1150; // section origin: nave centre line at the floor line
  function sectionNave(ctx, o) {
    // o: p (build 0..1), lean (0..1 walls tilt outward), crack, aisle (0..1), butt (0..1)
    const WH = 400, WX = 130, TH = 34;
    const col = '#F6F0E0';
    ctx.save(); ctx.translate(SECX, SECY);
    chalk(ctx, [[-520, 0], [520, 0]], 1, { w: 8, seed: 2 });
    // walls (rotate about their base when leaning outward)
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * (WX + TH / 2), 0); ctx.rotate(sd * o.lean * 0.22);
      const x0 = -TH / 2, x1 = TH / 2;
      chalk(ctx, [[x0, 0], [x0, -WH], [x1, -WH], [x1, 0]], o.p, { w: 8, col, seed: 3 + sd });
      if (o.crack > 0) chalk(ctx, [[x0, -140], [x1 - 6, -170], [x0 + 6, -210], [x1, -240]], o.crack, { w: 6, col: '#FF8A6E', seed: 9 });
      ctx.restore();
    }
    // the pointed vault arch on top of the walls (broken stones when it falls)
    const topL = [-WX, -WH], topR = [WX, -WH];
    const arch = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30, x = lerp(-WX, WX, u), y = -WH - 150 * Math.sin(Math.PI * u) ** 0.8; arch.push([x, y]); }
    ctx.save(); ctx.translate(0, 0 + o.sag * 60);
    chalk(ctx, arch, o.p, { w: 9, col, seed: 5 });
    for (let i = 3; i < 29; i += 4) chalk(ctx, [arch[i], [arch[i][0] * 0.9, arch[i][1] + 34]], o.p, { w: 5, col: '#CFC8B6', seed: i });
    ctx.restore();
    // aisle, pier, flying buttress (the fix)
    if (o.aisle > 0) for (const sd of [-1, 1]) {
      chalk(ctx, [[sd * (WX + TH), -200], [sd * 330, -200], [sd * 330, 0]], o.aisle, { w: 8, col, seed: 20 + sd });
      chalk(ctx, [[sd * 330, 0], [sd * 330, -270], [sd * 386, -270], [sd * 386, 0]], o.aisle, { w: 8, col, seed: 24 + sd });
    }
    if (o.butt > 0) for (const sd of [-1, 1]) {
      const arc = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arc.push([sd * lerp(358, WX + TH, u), -270 - 190 * Math.sin(u * Math.PI * 0.5) * 0.0 - 130 * u - 60 * Math.sin(Math.PI * u)]); }
      chalk(ctx, arc, o.butt, { w: 11, col: '#9FD2FF', seed: 30 + sd });
      chalk(ctx, arc.map((q) => [q[0], q[1] + 30]), o.butt, { w: 8, col: '#9FD2FF', seed: 33 + sd });
    }
    ctx.restore();
  }
  SH.thrust = (ctx, t, lt, d) => {
    board(ctx, t);
    const build = clamp(lt / 1.4), arrow = clamp((t - S.pushT) / 0.9), lean = eio(clamp((t - S.fallT + 0.9) / 1.0));
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1170); ctx.clip();
    sectionNave(ctx, { p: build, lean, sag: lean, crack: clamp((t - S.pushT - 0.6) / 0.6), aisle: 0, butt: 0 });
    // outward arrows at the top of the walls
    const k = arrow * (1 - 0.0);
    for (const sd of [-1, 1]) { chalkArrow(ctx, SECX + sd * 130, SECY - 400, SECX + sd * (130 + 170 * k), SECY - 400 - 6, arrow, '#FF8A6E', 14); }
    // vault weight: a downward arrow
    chalkArrow(ctx, SECX, SECY - 640, SECX, SECY - 500, arrow, '#FFD23F', 12);
    ctx.restore();
    label(ctx, 'THE VAULT PUSHES OUT', 540, 470, { size: 50, t, t0: S.pushT - 0.1, red: true, rot: -0.02 });
    if (t >= S.fallT) { const a = t - S.fallT; chalk(ctx, [[SECX - 300, SECY - 130], [SECX - 250, SECY - 30], [SECX - 200, SECY - 140]], 1, { w: 5, col: '#CFC8B6', seed: 4 }); }
  };

  // 7. THE BOARD: the flying buttress pushes back
  SH.buttress = (ctx, t, lt, d) => {
    board(ctx, t);
    const aisle = clamp((t - S.butT + 0.6) / 0.9), butt = clamp((t - S.butT) / 1.0), back = clamp((t - S.backT) / 0.8);
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1170); ctx.clip();
    sectionNave(ctx, { p: 1, lean: 0, sag: 0, crack: 0, aisle, butt });
    for (const sd of [-1, 1]) {
      chalkArrow(ctx, SECX + sd * 130, SECY - 400, SECX + sd * 300, SECY - 406, 1 - back * 0.55, '#FF8A6E', 14);
      chalkArrow(ctx, SECX + sd * 400, SECY - 440, SECX + sd * (400 - 150 * back), SECY - 440, back, '#9FD2FF', 16);
    }
    ctx.restore();
    label(ctx, 'FLYING BUTTRESS', 540, 470, { size: 60, t, t0: S.butT, red: true, rot: -0.03 });
  };

  // 8. arches grow on a wooden frame (centering), then the frame is struck
  SH.frame = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.45, -0.88] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 61, 1130, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 17 });
      // two stone piers, the arch springs from their tops at y = SPR
      const SPR = 960, PL = 230, PR = 850, PW = 120;
      for (const [px, sd] of [[PL, -1], [PR, 1]]) { ctx.beginPath(); ctx.rect(px - PW / 2, SPR, PW, G0 - SPR); ctx.fillStyle = T2.litGrad(ctx, px - PW / 2, SPR, PW, G0 - SPR, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, px - PW / 2, SPR, PW, G0 - SPR, 9, 30 + sd, 0.4); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); T2.cast(ctx, px + 60, G0 - 4, 160, 90, 0.2); }
      const free = t >= S.freeT, drop = free ? Math.min(1, (t - S.freeT) / 0.5) : 0;
      // the wooden frame (centering): props from the ground, a curved timber rib, cross braces
      const R = (PR - PL) / 2, CX = (PL + PR) / 2, apex = SPR - 250;
      const ribY = (u) => SPR - 250 * Math.sin(Math.PI * u) ** 0.8 + drop * 36;
      if (drop < 1) {
        ctx.save(); ctx.globalAlpha = 1 - drop * 0.9;
        for (const [px, py] of [[CX - 160, 1100], [CX, 1000], [CX + 160, 1100]]) { post(ctx, px, G0, px, py + drop * 36, 16, WOOD2); }
        post(ctx, CX - 250, G0, CX - 250, SPR + 90 + drop * 36, 14, WOOD2); post(ctx, CX + 250, G0, CX + 250, SPR + 90 + drop * 36, 14, WOOD2);
        const rib = []; for (let i = 0; i <= 24; i++) { const u = i / 24; rib.push([lerp(PL + PW / 2, PR - PW / 2, u), ribY(u)]); }
        ln(ctx, rib, 30, OL); ln(ctx, rib, 22, WOOD1); ln(ctx, rib.map((q) => [q[0], q[1] - 6]), 5, T2.hi(WOOD1, 0.3));
        for (let i = 2; i < 23; i += 4) ln(ctx, [rib[i], [CX, 1030 + drop * 36]], 8, WOOD2);
        ctx.restore();
      }
      // voussoirs (arch stones) set one after another; the last one in the middle is the keystone
      const N = 9;
      S.vOrder.forEach((idx, j) => {
        const tv = S.vTimes[j];
        if (t < tv) return;
        const u0 = idx / N, u1 = (idx + 1) / N, a = t - tv, bounce = a < 0.18 ? (1 - a / 0.18) * 46 : 0;
        const mk = (u, rr) => { const x = lerp(PL + PW / 2, PR - PW / 2, u), y = ribY(u) + drop * 0; const nx = Math.cos(Math.PI * (1 - u)) * 0, ny = 0; return [x, y]; };
        const inn0 = mk(u0), inn1 = mk(u1);
        const o0 = [inn0[0] - (0.5 - u0) * 22, inn0[1] - 70], o1 = [inn1[0] - (0.5 - u1) * 22, inn1[1] - 70];
        ctx.save(); ctx.translate(0, -bounce); T2.roundPoly(ctx, [inn0, inn1, o1, o0], 6, 40 + idx); ctx.fillStyle = T2.litGrad(ctx, o0[0], o0[1], 100, 80, idx === 4 ? '#F2E5C4' : LS, { k1: 0.2, k2: 0.3 }); ctx.fill(); T2.stroke(ctx, 5, T2.ink(LINK)); ctx.restore();
      });
      dust(ctx, CX, apex - 20, t, S.keyT, 1.0, 2);
      for (const h of S.frameHits) chips(ctx, 780, 1210, t, h, 0.6, Math.round(h * 10));
      // masons on a scaffold plank beside the left pier set the stones, Karim points at the frame
      post(ctx, 420, G0, 420, 1180, 10, WOOD2); post(ctx, 640, G0, 640, 1180, 10, WOOD2); plank(ctx, 100, 1180, 560, 14);
      dsh(ctx, 330, KY, 120, 200, 0.4);
      K(ctx, { x: 330, y: KY, t, out: 'med', pose: 'pointlow', pose2: 'down', k: 1 - clamp((t - S.freeT - 0.3) / 0.5) });
      worker(ctx, 560, 1182, 0.52, { t, i: 3, col: '#8F3E2E', face: free ? 'laugh' : 'neutral' });
      worker(ctx, 900, G0 + 2, 0.62, { t, i: 1, flip: true, col: '#5E6E8C', face: free ? 'smile' : 'wow', nod: free ? 1 : 0, look: -0.5 });
    });
    label(ctx, 'WOODEN FRAME', 540, 470, { size: 62, t, t0: S.shot('frame').t0 + 0.5, red: true, rot: -0.03 });
  };

  // 9. thin walls full of stained glass, thirty-three meters up
  SH.glass = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.86] });
    const c = { x: 540, y: lerp(1020, 990, eio(lt / d)), z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 71, 1160, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 19 });
      // the nave seen from the side: a tall wall, windows between buttress piers, flying arms
      const TOP = 640, BAY = 300, glow = clamp((t - S.glassT + 0.2) / 0.8);
      ctx.beginPath(); ctx.rect(-40, TOP, 1160, G0 - TOP); ctx.fillStyle = T2.litGrad(ctx, -40, TOP, 1160, G0 - TOP, LS, { k1: 0.25, k2: 0.3 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, -40, TOP, 1160, G0 - TOP, 20, 73, 0.3); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      for (let b = 0; b < 4; b++) {
        const px = -40 + b * BAY + 60; // pier x
        ctx.beginPath(); ctx.rect(px - 34, TOP + 40, 68, G0 - TOP - 40); ctx.fillStyle = T2.litGrad(ctx, px - 34, TOP + 40, 68, G0 - TOP - 40, LM, { k1: 0.2, k2: 0.4 }); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
        poly(ctx, [[px - 40, TOP + 40], [px, TOP - 40], [px + 40, TOP + 40]], LS, 5);
        rect(ctx, px - 40, TOP + 36, 80, 14, LM, 4);
        // window between this pier and the next
        glassWindow(ctx, px + BAY / 2 + 18, G0 - 120, 62, 560, 0.35 + 0.65 * glow, 100 + b);
        T2.cast(ctx, px + 20, G0 - 4, 70, 90, 0.2);
      }
      // height: red measure line, ground to the top of the vault
      if (t >= S.h33T) { const k = clamp((t - S.h33T) / 0.4); ln(ctx, [[1030, G0], [1030, G0 - (G0 - TOP) * k]], 9, '#C8372D'); if (k >= 1) { poly(ctx, [[1012, TOP + 22], [1048, TOP + 22], [1030, TOP - 4]], '#C8372D', 0); poly(ctx, [[1012, G0 - 22], [1048, G0 - 22], [1030, G0 + 4]], '#C8372D', 0); } }
      dsh(ctx, 150, G0 + 80, 70, 100, 0.3);
      K(ctx, { x: 150, y: G0 + 80, s: 0.34, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.4) / 0.5) });
      worker(ctx, 330, G0 + 80, 0.42, { t, i: 4, col: '#5E6E8C', face: t > S.glassT ? 'wow' : 'neutral', look: -0.3, point: [-85, -490], pointHand: 'l' });
    });
    if (t >= S.glassT) { ctx.save(); ctx.globalAlpha = 0.14 * clamp((t - S.glassT) / 0.6); const g = ctx.createLinearGradient(0, 600, 700, 1500); g.addColorStop(0, '#FF8A6E'); g.addColorStop(0.5, '#6FA6FF'); g.addColorStop(1, '#FFD23F'); ctx.fillStyle = g; ctx.fillRect(0, 600, W, 900); ctx.restore(); }
    label(ctx, '33 METERS', 540, 470, { size: 70, t, t0: S.h33T, red: true, rot: -0.03 });
    label(ctx, 'STAINED GLASS', 540, 600, { size: 46, t, t0: S.glassT, rot: 0.02 });
  };

  // 10. the forest: a roof frame of oak, row after row of trusses in warm light
  SH.forest = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.3, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#2A1D14'], [0.5, '#5A3E26'], [1, '#2E2016']]); ctx.fillRect(0, 0, W, H);
    // dust-lit shafts from the gaps in the roof
    ctx.save(); for (let i = 0; i < 4; i++) { const x0 = 140 + i * 240; const g = ctx.createLinearGradient(x0, 300, x0 + 220, 1500); g.addColorStop(0, 'rgba(255,214,140,0.34)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 300); ctx.lineTo(x0 + 70, 300); ctx.lineTo(x0 + 330, 1500); ctx.lineTo(x0 + 90, 1500); ctx.closePath(); ctx.fill(); } ctx.restore();
    // trusses receding to a vanishing point at the centre
    const VPX = 540, VPY = 900, base = 1330;
    for (let i = 9; i >= 0; i--) {
      const z = 1 / (1 + i * 0.42), s = z, cx = VPX, wy = VPY + (base - VPY) * z; // floor y of this truss
      const hw = 470 * s, ht = 640 * s; const shade = clamp(1 - i * 0.09);
      const wc = T2.mix ? WOOD1 : WOOD1;
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * shade;
      // tie beam (floor), two rafters, collar beam, king post
      const lw = Math.max(6, 22 * s);
      post(ctx, cx - hw, wy, cx - 4 * s, wy - ht, lw, WOOD1); post(ctx, cx + hw, wy, cx + 4 * s, wy - ht, lw, WOOD2);
      post(ctx, cx - hw, wy, cx + hw, wy, lw * 1.2, WOOD2);
      post(ctx, cx - hw * 0.55, wy - ht * 0.45, cx + hw * 0.55, wy - ht * 0.45, lw * 0.9, WOOD1);
      post(ctx, cx, wy - ht, cx, wy, lw * 0.8, WOOD3);
      post(ctx, cx - hw * 0.7, wy, cx - hw * 0.25, wy - ht * 0.6, lw * 0.6, WOOD3); post(ctx, cx + hw * 0.7, wy, cx + hw * 0.25, wy - ht * 0.6, lw * 0.6, WOOD3);
      ctx.restore();
    }
    // the floor: planks leading away
    ctx.save(); ctx.globalAlpha = 0.9; poly(ctx, [[60, 1500], [VPX - 40, VPY + 60], [VPX + 40, VPY + 60], [1020, 1500]], '#4A3220', 0); ctx.restore();
    // Karim and a worker carry an oak beam along the tie beam walkway
    const bx = 540 + Math.sin(lt * 0.5) * 0; const KY2 = 1480;
    plank(ctx, -20, 1480, 1120, 30, WOOD2);
    dsh(ctx, 330, KY2 + 30, 100, 160, 0.3);
    worker(ctx, 760, 1680, 0.55, { t, i: 1, flip: true, col: '#5E6E8C', face: t > S.forestT ? 'laugh' : 'neutral', pose: 'stand' });
    K(ctx, { x: 330, y: KY2, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.4) / 0.5), step: 0 });
    // thirteen hundred oaks: a stamped tag with a little grove
    label(ctx, '~1,300 OAKS', 540, 470, { size: 70, t, t0: S.oakT, red: true, rot: -0.03 });
    if (t >= S.oakT + 0.1 && !PUNCH.on) { const a = clamp((t - S.oakT - 0.1) / 0.3); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 9; i++) oakIcon(ctx, 150 + i * 96, 700 + (i % 2) * 24, 0.85 + 0.2 * U.hash(3, i)); ctx.restore(); }
    label(ctx, 'THE FOREST', 540, 590, { size: 54, t, t0: S.forestT, rot: 0.02 });
  };

  // 11. gargoyles are water spouts
  SH.gargoyle = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.4, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'rain');
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 21, col0: '#9BA878', col1: '#5E7048' });
      // tower wall on the left with the gargoyle sticking out near the top
      const WX1 = 400;
      ctx.beginPath(); ctx.rect(-60, 300, WX1 + 60, G0 - 300); ctx.fillStyle = T2.litGrad(ctx, -60, 300, WX1 + 60, G0 - 300, LS, { k1: 0.25, k2: 0.38 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, -60, 300, WX1 + 60, G0 - 300, 22, 81, 0.35); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      for (let i = 0; i < 3; i++) rect(ctx, -60 + i * 20, 300 - 30 + i * 0, WX1 + 60, 36, css(LM, 0.9), 4);
      // water spout: gargoyle head leans out, water arcs down and away from the wall
      const w = clamp((t - S.throwT + 0.2) / 0.5);
      gargoyle(ctx, WX1 - 10, 700, 1.0, t, { water: w });
      // splash where the water lands, far from the wall
      const lx = 370 + 330 + 420 * 1, ly = G0 + 20;
      if (w > 0.9) { for (let i = 0; i < 8; i++) { const ph = (t * 2.2 + i / 8) % 1; ell(ctx, 790 + (i - 4) * 14, G0 + 10 - Math.sin(ph * Math.PI) * 26, 6, 6, css('#BFE2F4', 0.9)); } ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 790, G0 + 18, 70, 14, '#8FB4CF'); ctx.restore(); }
      // the dry strip along the wall (nothing runs down the stone)
      worker(ctx, 150, G0 + 4, 0.66, { t, i: 2, col: '#8F3E2E', face: t > S.spoutT ? 'smile' : 'neutral', nod: t > S.spoutT ? 1 : 0 });
      dsh(ctx, 860, KY, 110, 160, 0.3);
      K(ctx, { x: 860, y: KY, t, out: 'med', flip: true, pose: 'pointlow', pose2: 'down', k: 1 - clamp((t - S.spoutT) / 0.6 + 0.2) });
    });
    rainStreaks(ctx, t, 0.5, 120);
    label(ctx, 'WATER SPOUT', 540, 470, { size: 66, t, t0: S.spoutT, red: true, rot: -0.03 });
  };

  // 12. 2019: fire in the forest, the stone vault holds
  SH.fire = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFC27A', cool: '#3A2A54', haze: '#F2B48A', dir: [0.2, -0.95], sun: [540, 900], back: true, rim: '#FFB070' });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'dusk');
    const k = eio(clamp((t - S.fireT) / 1.0)), calm = eio(clamp((t - S.survT) / 1.4));
    // smoke columns behind the towers
    cam(ctx, c, () => { smoke(ctx, 540, 860, t, 3, { s: 1.6, rise: 1200, n: 10, col: '60,50,60', a: 0.6 * k * (1 - 0.6 * calm), rate: 0.2 }); }, 0.6);
    cam(ctx, c, () => T2.range(ctx, 81, 1250, 110, '#6A5070', { depth: 0.5, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      seine(ctx, 1480, 1700, t, { col: '#5C4A6E', glow: 'rgba(255,170,90,0.45)' });
      pGround(ctx, G0 + 190, { seed: 23, col0: '#6A5A56', col1: '#3C3040' });
      // the cathedral in silhouette against the glow, the roof burning between the towers
      { const fall = clamp((t - S.fireT - 1.4) / 1.0); // the roof and the old spire behind the towers
        poly(ctx, [[335, 900], [540, 668], [745, 900]], '#3A2C3C', 6);
        ctx.save(); ctx.translate(540, 668); ctx.rotate(eio(fall) * 1.25 * (k > 0 ? 1 : 0)); ctx.globalAlpha = 1 - clamp(fall - 0.7) * 3.3; poly(ctx, [[-9, 0], [0, -250], [9, 0]], '#2E2232', 5); ctx.restore(); }
      facade(ctx, 540, G0 + 30, 1.0, { st: 1, glow: 0.8, dark: 0.55, t });
      const fx = [[410, 1.1, 0], [540, 1.6, 1.3], [670, 1.2, 2.2], [480, 0.9, 3.1], [610, 1.0, 4.0], [345, 0.8, 5.0], [735, 0.8, 6.0]];
      for (const [x, s, ph] of fx) fire(ctx, x, 892 - (x > 450 && x < 640 ? 70 : 0), s * 1.8, t + ph, k * (1 - 0.7 * calm));
      // the fire's reflection on the Seine
      ctx.save(); ctx.globalAlpha = 0.28 * k * (1 - calm * 0.7); const rg = ctx.createLinearGradient(0, 1480, 0, 1700); rg.addColorStop(0, '#FF9A3A'); rg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = rg; ctx.fillRect(300, 1480, 480, 220); ctx.restore();
      // Karim and two workers watch from the quay (backlit: dark fronts, glowing rims)
      dsh(ctx, 200, G0 + 190, 90, 150, 0.35);
      worker(ctx, 330, G0 + 190, 0.5, { t, i: 3, col: '#5E6E8C', face: 'wow', look: 0.4 });
      K(ctx, { x: 200, y: G0 + 190, s: 0.34, t, out: 'med', pose: 'down' });
      worker(ctx, 860, G0 + 190, 0.5, { t, i: 1, flip: true, col: '#8F3E2E', face: t >= S.survT ? 'neutral' : 'wow', look: -0.4 });
    });
    label(ctx, '2019', 540, 470, { size: 84, t, t0: S.y2019T, red: true, rot: -0.03 });
    label(ctx, 'THE STONE VAULT HELD', 540, 600, { size: 46, t, t0: S.survT, rot: 0.02 });
  };

  // 13. outro: the finished cathedral at dusk, a bench by the Seine
  SH.outro = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFE2A8', cool: '#4A3460', haze: '#F2C6A8', dir: [-0.33, -0.94], sun: [300, 820], back: true, rim: '#FFD592' });
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    pSky(ctx, t, c, 'dusk');
    { const g = ctx.createRadialGradient(300, 820, 40, 300, 820, 620); g.addColorStop(0, 'rgba(255,244,210,0.9)'); g.addColorStop(0.2, 'rgba(255,226,160,0.5)'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.arc(300, 820, 80, 0, Math.PI * 2); ctx.fillStyle = '#FFF3D2'; ctx.fill(); }
    cam(ctx, c, () => T2.range(ctx, 91, 1100, 150, '#8B6F88', { depth: 0.55, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      facade(ctx, 700, 1330, 0.62, { st: 1, glow: 0.7, dark: 0.35, t });
      seine(ctx, 1300, 1420, t, { col: '#7A6490', glow: 'rgba(255,196,130,0.5)' });
      pGround(ctx, 1420, { seed: 27, col0: '#B9A06A', col1: '#5E5032' });
      T2.cast(ctx, 760, 1610, 440, 260, 0.35);
      const BX0 = 470, BX1 = 790;
      dsh(ctx, (BX0 + BX1) / 2, 1710, BX1 - BX0, 300, 0.42);
      T2.stone(ctx, BX0, 1620, BX1 - BX0, 90, { col: '#CFC5B0', seed: 44, lw: 6, moss: 0.4 });
      { const top = [[BX0 + 4, 1624], [BX1 - 4, 1624], [BX1 + 12, 1578], [BX0 + 22, 1578]]; T2.roundPoly(ctx, top, 14, 45); ctx.fillStyle = T2.vGrad(ctx, 1578, 1624, [[0, '#FBEBC8'], [1, '#D9CDB2']]); ctx.fill(); T2.roundPoly(ctx, top, 14, 45); T2.stroke(ctx, 6, T2.ink('#CFC5B0')); }
      const tW = S.doneT, tP = S.neverT;
      const W1f = t >= tW ? 'laugh' : t >= tP + 0.6 ? 'smile' : 'neutral', W2f = t >= tW ? 'smile' : t >= tP ? 'wow' : 'neutral';
      for (const [wx, wti, wi, wc, o2] of [[550, t, 1, '#8F3E2E', { face: W1f, nod: t >= tP + 0.6 ? 1 : 0, look: -0.6 }], [710, t + 0.6, 4, '#5E6E8C', Object.assign({ face: W2f, look: -1, nod: t >= tW ? 1 : 0 }, t >= tP && t < tW ? { point: [-85, -490], pointHand: 'l' } : {})]]) {
        dsh(ctx, wx, 1712, 95, 260, 0.38);
        worker(ctx, wx, 1600, 0.9, Object.assign({ t: wti, pose: 'perch', knee: 34, drop: 112 / 0.9, i: wi, col: wc }, o2));
      }
      dsh(ctx, 290, 1517, 150, 420, 0.42);
      K(ctx, { x: 290, y: 1515, t, out: 'med', pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
      T2.grassBand(ctx, 170, 420, () => 1527, 26, 77, '#748C40', 0, 0.35);
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Eiffel Tower', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'NEVER FINISHED BY THEM', 540, 470, { size: 50, t, t0: S.neverT, red: true, rot: -0.03 });
  };
