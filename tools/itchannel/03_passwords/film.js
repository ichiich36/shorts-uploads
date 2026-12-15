// THE FILM: how passwords are stored (hashing + salt). Every visual is a pure function of t.
// Technical scenes: navy blueprint. Story scenes: cream storybook. Events come from score.js.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, SCENES, WIPE } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const io = ease.inOutCubic;
  const tw = (t, t0, dur, e = io) => { const u = clamp((t - t0) / dur); return u <= 0 ? 0 : u >= 1 ? 1 : e(u); }; // 0..1 eased progress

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
    // badge
    const bx = V ? W - 200 : W - 116, by = V ? 285 : 92, r = 42;
    ctx.save();
    ctx.fillStyle = tech ? 'rgba(15,22,64,0.9)' : 'rgba(243,235,217,0.95)';
    ctx.beginPath(); ctx.arc(bx, by, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.strokeStyle = tech ? BP.grid : SB.s1; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = acc; ctx.beginPath(); ctx.arc(bx, by, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, u) * Math.PI * 2); ctx.stroke();
    ctx.restore();
    mono(ctx, `${sc.i + 1}/6`, bx, by + 9, { size: 26, color: col, align: 'center' });
  }

  // ---------- small icons ----------
  // a key: tech = crisp outline, story = storybook fill
  function keyIcon(ctx, x, y, s, { tech = true, col = null } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (tech) {
      const c = col || BP.acc;
      crisp(ctx, (q) => { q.arc(-40, 0, 26, 0, Math.PI * 2); }, { stroke: c, lw: 5, fill: 'rgba(224,100,90,0.15)' });
      crisp(ctx, (q) => { q.moveTo(-14, 0); q.lineTo(56, 0); q.moveTo(36, 0); q.lineTo(36, 20); q.moveTo(52, 0); q.lineTo(52, 16); }, { stroke: c, lw: 6 });
    } else {
      G.ellipse(ctx, -40, 0, 26, 26, { fill: col || '#F7C56B', seed: 90, lw: 4 });
      G.ellipse(ctx, -40, 0, 9, 9, { fill: SB.paper, seed: 91, lw: 3 });
      G.rrect(ctx, -16, -7, 74, 14, 4, { fill: col || '#F7C56B', seed: 92, lw: 3.5 });
      G.rrect(ctx, 30, 5, 10, 18, 2, { fill: col || '#F7C56B', seed: 93, lw: 3 });
      G.rrect(ctx, 46, 5, 10, 14, 2, { fill: col || '#F7C56B', seed: 94, lw: 3 });
    }
    ctx.restore();
  }
  // a padlock; shut 0 = open shackle, 1 = closed
  function padlock(ctx, x, y, s, shut, fill = SB.red) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const lift = (1 - shut) * 26;
    ctx.strokeStyle = SB.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -30 - lift + (1 - shut) * 0); ctx.lineTo(-22, -50 - lift); ctx.arc(0, -50 - lift, 22, Math.PI, 0); ctx.lineTo(22, -30 - (1 - shut) * 30); ctx.stroke();
    G.rrect(ctx, -38, -34, 76, 64, 10, { fill, seed: 95, lw: 4 });
    ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(0, -8, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-3, -6, 6, 18);
    ctx.restore();
  }
  // a little storybook house
  function house(ctx, x, y, s, wall, roof, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -90, -120, 180, 120, 6, { fill: wall, seed, lw: 4, hatch: { color: 'rgba(0,0,0,0.08)', gap: 10 } });
    G.poly(ctx, [[-108, -120], [0, -200], [108, -120]], { fill: roof, seed: seed + 1, lw: 4 });
    G.rrect(ctx, -22, -70, 44, 70, 20, { fill: SB.wood, seed: seed + 2, lw: 3.5 });
    G.rrect(ctx, 38, -96, 36, 32, 4, { fill: '#FFFDF6', seed: seed + 3, lw: 3 });
    ctx.restore();
  }

  // a small paper/blueprint tag with text
  function tagT(ctx, x, y, w, txt, { tech = true, hot = false, size = 30, k = 1, seed = 300 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (tech) box(ctx, -w / 2, -38, w, 76, 14, { stroke: hot ? BP.acc : BP.line, lw: 3.5, fill: hot ? 'rgba(224,100,90,0.15)' : BP.bg });
    else G.rrect(ctx, -w / 2, -38, w, 76, 14, { fill: hot ? '#F6C9BF' : '#FFFDF6', seed, lw: 4 });
    mono(ctx, txt, 0, size * 0.35, { size, color: tech ? (hot ? BP.acc : BP.line) : SB.ink, align: 'center' });
    ctx.restore();
  }
  function grey(ctx, o) { const old = G.C.claude; G.C.claude = '#9AA0AD'; Ch.claude(ctx, o); G.C.claude = old; }

  // ======================= scene 1: plaintext table (tech) =======================
  function scenePlain(ctx, t) {
    const P = S.plain;
    blueprint(ctx);
    const k = tw(t, P.table - 0.1, 0.4, ease.outBack);
    if (k > 0) {
      ctx.save(); ctx.translate(520, 440); ctx.scale(k, k); ctx.translate(-520, -440);
      box(ctx, 110, 440, 820, 470, 16, { lw: 3.5, fill: 'rgba(15,22,64,0.9)' });
      mono(ctx, 'table: users', 140, 495, { size: 30, color: BP.acc });
      mono(ctx, 'name', 160, 565, { size: 26, color: BP.dim, weight: 400 }); mono(ctx, 'password', 420, 565, { size: 26, color: BP.dim, weight: 400 });
      crisp(ctx, (c) => { c.moveTo(130, 585); c.lineTo(910, 585); c.moveTo(380, 540); c.lineTo(380, 890); }, { stroke: BP.dim, lw: 2 });
      ctx.restore();
    }
    P.rows.forEach((r, i) => {
      const a = tw(t, r.t - 0.1, 0.3); if (a <= 0) return;
      const y = 650 + i * 70;
      mono(ctx, r.u, 160, y, { size: 32, color: BP.line, alpha: a, weight: 400 });
      const lk = tw(t, P.leak[i] - 0.3, 0.6);
      mono(ctx, r.p, 420, y, { size: 32, color: lk > 0 ? BP.acc : BP.line, alpha: a });
      if (lk > 0) { // a copy falls out into the leak pile
        const x = lerp(420, 170 + (i % 2) * 380, lk), yy = lerp(y, 1120 + Math.floor(i / 2) * 90, lk);
        mono(ctx, r.p, x, yy, { size: 34, color: BP.acc });
      }
    });
    const cr = tw(t, P.crack, 0.35);
    if (cr > 0) {
      const pts = [[110, 760], [260, 735], [330, 790], [480, 750], [560, 810], [700, 760], [800, 820], [930, 790]];
      const n = Math.max(2, Math.ceil(pts.length * cr));
      crisp(ctx, (c) => { c.moveTo(...pts[0]); for (let j = 1; j < n; j++) c.lineTo(...pts[j]); }, { stroke: BP.acc, lw: 6 });
      box(ctx, 110, 1040, 820, 230, 16, { stroke: BP.acc, lw: 3, dash: [12, 8], alpha: cr });
      mono(ctx, 'leaked', 140, 1025, { size: 26, color: BP.acc, alpha: cr, weight: 400 });
    }
    const st = tw(t, P.stamp - 0.1, 0.35, ease.outBack);
    if (st > 0) {
      ctx.save(); ctx.translate(520, 1380); ctx.rotate(-0.06); ctx.scale(st, st);
      box(ctx, -330, -50, 660, 100, 12, { stroke: BP.acc, lw: 5, fill: 'rgba(224,100,90,0.18)' });
      mono(ctx, 'every password exposed', 0, 13, { size: 34, color: BP.acc, align: 'center' });
      ctx.restore();
    }
  }

  // ======================= scene 2: the hash blender (story) =======================
  function sceneHash(ctx, t) {
    const B = S.hash;
    storybook(ctx);
    const jx = 520, jt = 600, jb = 1000;
    const spin = t > B.spin0 && t < B.spin1;
    // card dropping in
    const dk = tw(t, B.drop - 0.6, 0.6, ease.inQuad);
    if (t < B.spin0 + 0.2) {
      const y = lerp(470, 900, dk);
      ctx.save(); ctx.translate(jx, y); ctx.rotate(dk * 0.3);
      G.rrect(ctx, -110, -36, 220, 72, 10, { fill: '#FFFDF6', seed: 310, lw: 4 });
      mono(ctx, 'hunter2', 0, 11, { size: 32, color: SB.ink, align: 'center' });
      ctx.restore();
    }
    // jar (glass) + swirling bits while spinning
    if (spin || (t >= B.spin0 && t < B.out)) {
      for (let j = 0; j < 14; j++) {
        const an = t * 9 + j * 0.9, r = 60 + (j % 4) * 28, y = 900 - (j % 5) * 50 - Math.sin(t * 6 + j) * 20;
        ctx.fillStyle = [SB.red, SB.s1, SB.s3, '#F7C56B'][j % 4];
        ctx.fillRect(jx + Math.cos(an) * r - 10, y - 8, 20, 16);
      }
    }
    G.poly(ctx, [[jx - 180, jt], [jx + 180, jt], [jx + 140, jb], [jx - 140, jb]], { fill: 'rgba(201,214,224,0.45)', seed: 311, lw: 5 });
    G.rrect(ctx, jx - 200, jt - 40, 400, 44, 12, { fill: SB.s2, seed: 312, lw: 4 });
    // blades
    ctx.save(); ctx.translate(jx, jb - 30); ctx.rotate(spin ? t * 25 : 0.4);
    ctx.fillStyle = SB.ink; ctx.fillRect(-70, -5, 140, 10); ctx.fillRect(-5, -30, 10, 60); ctx.restore();
    // base
    G.rrect(ctx, jx - 190, jb, 380, 110, 16, { fill: SB.wood, seed: 313, lw: 4.5, hatch: { color: 'rgba(0,0,0,0.18)', gap: 9 } });
    G.ellipse(ctx, jx, jb + 55, 26, 26, { fill: spin ? SB.red : SB.s2, seed: 314, lw: 4 });
    mono(ctx, 'hash()', jx - 120, jb + 66, { size: 26, color: '#FFFDF6' });
    // output digest
    const o = tw(t, B.out - 0.1, 0.4, ease.outBack);
    tagT(ctx, jx, 1230, 470, B.digest, { tech: false, k: o, seed: 315 });
    if (o > 0) mono(ctx, 'fingerprint', jx, 1310, { size: 24, color: SB.wood, align: 'center', alpha: clamp(o) });
    // the way back is blocked
    const bk = tw(t, B.back - 0.1, 0.6);
    if (bk > 0) {
      ctx.save(); ctx.globalAlpha *= bk;
      ctx.strokeStyle = SB.ink; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(jx + 250, 1210); ctx.quadraticCurveTo(900, 1000, jx + 230, 760); ctx.stroke(); ctx.restore();
      arrowHead(ctx, jx + 230, 760, -2.4, 22, SB.ink);
      mono(ctx, 'reverse?', 830, 1000, { size: 26, color: SB.ink, align: 'center', alpha: bk });
    }
    const cx = tw(t, B.cross - 0.1, 0.3, ease.outBack);
    if (cx > 0) {
      ctx.save(); ctx.translate(840, 930); ctx.scale(cx, cx); ctx.strokeStyle = SB.red; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(50, 50); ctx.moveTo(50, -50); ctx.lineTo(-50, 50); ctx.stroke(); ctx.restore();
    }
    const done = t > B.out;
    Ch.claude(ctx, { x: 180, y: 1460, s: 0.5, eyes: done ? 'wide' : 'normal', look: 0.8, lookY: -0.6, armR: spin ? 0.6 + 0.4 * Math.sin(t * 12) : 0.3, armL: 0.2, blush: 0.5, mouth: done ? 'open' : 'none' });
  }

  // ======================= scene 3: checking a login (tech) =======================
  function sceneLogin(ctx, t) {
    const L = S.login;
    blueprint(ctx);
    box(ctx, 110, 420, 820, 170, 18, { lw: 3.5, fill: BP.bg });
    mono(ctx, 'log in', 140, 470, { size: 28, color: BP.acc });
    box(ctx, 140, 495, 760, 70, 12, { lw: 2.5, stroke: BP.dim });
    const n = Math.round(clamp((t - L.typeStart) / (L.typeEnd - L.typeStart)) * 7);
    mono(ctx, '●'.repeat(n), 170, 543, { size: 34, color: BP.line });
    if (t < L.hashed && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = BP.acc; ctx.fillRect(176 + n * 21, 510, 4, 42); }
    // two columns: typed -> hash, and the stored hash from the database
    const LX = 300, RX = 740;
    const h1 = tw(t, L.hashed - 0.35, 0.5);
    if (h1 > 0) crisp(ctx, (c) => { c.moveTo(LX, 590); c.lineTo(LX, lerp(590, 760, h1)); }, { stroke: BP.dim, lw: 2.5, dash: [8, 8] });
    mono(ctx, 'hash(typed)', LX, 720, { size: 24, color: BP.dim, align: 'center', weight: 400, alpha: h1 });
    tagT(ctx, LX, 800, 380, '5e88…a2f1', { k: tw(t, L.hashed, 0.35, ease.outBack) });
    const s1 = tw(t, L.stored - 0.1, 0.35, ease.outBack);
    if (s1 > 0) {
      ctx.save(); ctx.translate(RX, 620); ctx.scale(s1, s1);
      crisp(ctx, (c) => { c.ellipse(0, -30, 110, 26, 0, 0, Math.PI * 2); c.moveTo(-110, -30); c.lineTo(-110, 30); c.moveTo(110, -30); c.lineTo(110, 30); c.ellipse(0, 30, 110, 26, 0, 0, Math.PI); }, { lw: 3.5 });
      mono(ctx, 'db', 0, 20, { size: 28, color: BP.line, align: 'center' });
      ctx.restore();
      mono(ctx, 'stored', RX, 720, { size: 24, color: BP.dim, align: 'center', weight: 400, alpha: s1 });
    }
    tagT(ctx, RX, 800, 380, '5e88…a2f1', { k: s1 });
    const cp = tw(t, L.compare - 0.2, 0.6);
    if (cp > 0) {
      crisp(ctx, (c) => { c.moveTo(LX, 838); c.quadraticCurveTo(LX, 1000, lerp(LX, 520, cp), lerp(838, 1000, cp)); c.moveTo(RX, 838); c.quadraticCurveTo(RX, 1000, lerp(RX, 520, cp), lerp(838, 1000, cp)); }, { stroke: BP.acc, lw: 3 });
      if (cp >= 1) { crisp(ctx, (c) => c.arc(520, 1020, 46, 0, Math.PI * 2), { stroke: BP.acc, lw: 4, fill: BP.bg }); mono(ctx, '=', 520, 1036, { size: 48, color: BP.acc, align: 'center' }); }
    }
    const m = tw(t, L.match - 0.1, 0.4, ease.outBack);
    if (m > 0) {
      ctx.save(); ctx.translate(520, 1220); ctx.scale(m, m);
      box(ctx, -320, -55, 640, 110, 18, { stroke: BP.acc, lw: 4, fill: 'rgba(224,100,90,0.15)' });
      mono(ctx, 'match ✓ welcome in', 0, 13, { size: 38, color: BP.line, align: 'center' });
      ctx.restore();
      mono(ctx, '› the password itself is never stored', 110, 1380, { size: 26, color: BP.dim, weight: 400, alpha: tw(t, L.match + 0.3, 0.4) });
    }
  }

  // ======================= scene 4: lookup tables (story) =======================
  function sceneRainbow(ctx, t) {
    const R = S.rainbow;
    storybook(ctx);
    const rows = [['sam', '5e88…a2f1'], ['mia', 'a3f1…09cc'], ['leo', '5e88…a2f1']];
    const same = t > R.same;
    rows.forEach(([u, h], i) => {
      const a = tw(t, R.hashes[i] - 0.1, 0.35, ease.outBack); if (a <= 0) return;
      const y = 460 + i * 110;
      ctx.save(); ctx.translate(500, y); ctx.scale(a, a);
      G.rrect(ctx, -380, -42, 760, 84, 14, { fill: same && i !== 1 ? '#F6C9BF' : '#FFFDF6', seed: 320 + i, lw: 4 });
      mono(ctx, u, -340, 12, { size: 32, color: SB.wood });
      mono(ctx, h, -150, 12, { size: 34, color: SB.ink });
      if (t > R.found && i !== 1) mono(ctx, '= hunter2', 250, 12, { size: 28, color: SB.red, align: 'center' });
      ctx.restore();
    });
    if (same) {
      const a = tw(t, R.same, 0.3);
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = SB.red; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(900, 460); ctx.quadraticCurveTo(960, 570, 900, 680); ctx.stroke(); ctx.restore();
      mono(ctx, 'same!', 860, 790, { size: 30, color: SB.red, align: 'center', alpha: a });
    }
    // the attacker's giant book
    const bk = tw(t, R.book - 0.15, 0.45, ease.outBack);
    if (bk > 0) {
      ctx.save(); ctx.translate(400, 1100); ctx.scale(bk, bk);
      G.rrect(ctx, -300, -170, 600, 340, 16, { fill: SB.wood, seed: 330, lw: 4.5 });
      G.rrect(ctx, -285, -160, 282, 316, 8, { fill: '#FFFDF6', seed: 331, lw: 3.5 });
      G.rrect(ctx, 3, -160, 282, 316, 8, { fill: '#FFFDF6', seed: 332, lw: 3.5 });
      const flips = R.pages.filter((p) => t > p).length;
      const lines = [['000…', '1234'], ['3c9a…', 'qwerty'], ['5e88…', 'hunter2'], ['8d96…', 'letmein'], ['b1c4…', 'monkey']];
      lines.forEach(([h, p], i) => {
        const hot = t > R.found && i === 2;
        const y = -100 + i * 56;
        if (hot) { ctx.fillStyle = 'rgba(229,82,63,0.25)'; ctx.fillRect(-275, y - 30, 550, 44); }
        mono(ctx, h, -255, y, { size: 24, color: SB.ink, weight: 400 });
        mono(ctx, flips >= 1 || i < 2 ? p : '', 30, y, { size: 24, color: hot ? SB.red : SB.ink });
      });
      // a page flipping
      const fl = R.pages.find((p) => t > p - 0.05 && t < p + 0.35);
      if (fl) { const u = (t - fl + 0.05) / 0.4; ctx.save(); ctx.scale(Math.cos(u * Math.PI), 1); G.rrect(ctx, 0, -160, 282, 316, 8, { fill: '#F3EBD9', seed: 333, lw: 3 }); ctx.restore(); }
      ctx.restore();
      mono(ctx, 'precomputed table', 400, 1310, { size: 28, color: SB.ink, align: 'center', alpha: clamp(bk) });
    }
    const found = t > R.found;
    grey(ctx, { x: 820, y: 1460, s: 0.55, eyes: found ? 'happy' : 'focus', look: -0.8, lookY: -0.4, armL: bk > 0 ? 1.0 : 0.3, armR: found ? 1.4 : 0.3, mouth: found ? 'smile' : 'none', seed: 160 });
  }

  // ======================= scene 5: add salt (tech) =======================
  function sceneSalt(ctx, t) {
    const A = S.salt;
    blueprint(ctx);
    const LX = 300, RX = 740;
    [[LX, 'sam'], [RX, 'leo']].forEach(([x, l]) => {
      box(ctx, x - 190, 410, 380, 86, 16, { lw: 3.5, fill: BP.bg });
      mono(ctx, l, x, 465, { size: 34, color: BP.line, align: 'center' });
      crisp(ctx, (c) => { c.moveTo(x, 496); c.lineTo(x, 1240); }, { stroke: BP.grid, lw: 3 });
    });
    const salts = ['x7Qa', 'p2Lm'], outs = ['9c1d…77e0', 'e07b…3b15'];
    [0, 1].forEach((i) => {
      const x = i ? RX : LX;
      tagT(ctx, x, 600, 300, 'hunter2', { k: tw(t, A.pw[i] - 0.1, 0.35, ease.outBack) });
      const sa = tw(t, A.salt[i] - 0.1, 0.35, ease.outBack);
      tagT(ctx, x, 720, 300, `+ ${salts[i]}`, { k: sa, hot: true });
      if (sa > 0) for (let g = 0; g < 7; g++) { // salt grains sprinkle
        const u = clamp((t - A.salt[i]) / 0.8); if (u >= 1) break;
        ctx.fillStyle = BP.line; ctx.fillRect(x - 60 + g * 20, 660 + u * 100 + (g % 3) * 8, 6, 6);
      }
      const mx = tw(t, A.mix[i] - 0.1, 0.35, ease.outBack);
      if (mx > 0) {
        ctx.save(); ctx.translate(x, 880); ctx.scale(mx, mx);
        box(ctx, -150, -46, 300, 92, 16, { stroke: BP.line, lw: 3.5, fill: BP.bg });
        mono(ctx, 'hash()', 0, 11, { size: 32, color: BP.line, align: 'center' });
        ctx.restore();
      }
      tagT(ctx, x, 1060, 360, outs[i], { k: tw(t, A.out[i] - 0.1, 0.35, ease.outBack), size: 30 });
    });
    const d = tw(t, A.diff, 0.4, ease.outBack);
    if (d > 0) {
      ctx.save(); ctx.translate(520, 1060); ctx.scale(d, d); mono(ctx, '≠', 0, 18, { size: 60, color: BP.acc, align: 'center' }); ctx.restore();
      mono(ctx, 'same password, different hash ✓', 520, 1260, { size: 30, color: BP.acc, align: 'center', alpha: clamp(d) });
      mono(ctx, '› the lookup table is useless now', 110, 1390, { size: 26, color: BP.dim, weight: 400, alpha: tw(t, A.diff + 0.4, 0.4) });
    }
  }

  // ======================= scene 6: slow on purpose (story) =======================
  function sceneSlow(ctx, t) {
    const Z = S.slow;
    storybook(ctx);
    const mk = tw(t, Z.machine - 0.15, 0.45, ease.outBack);
    const turns = Z.turns.filter((q) => t > q).length;
    const crank = Z.turns.reduce((acc, q) => acc + tw(t, q - 0.3, 0.6), 0) * Math.PI * 2;
    if (mk > 0) {
      ctx.save(); ctx.translate(430, 720); ctx.scale(mk, mk);
      G.rrect(ctx, -240, -190, 480, 330, 20, { fill: SB.s1, seed: 340, lw: 5, hatch: { color: 'rgba(0,0,0,0.08)', gap: 10 } });
      G.rrect(ctx, -200, -150, 400, 90, 12, { fill: '#FFFDF6', seed: 341, lw: 4 });
      mono(ctx, 'bcrypt', 0, -90, { size: 46, color: SB.ink, align: 'center' });
      // cost dial
      G.ellipse(ctx, -110, 40, 60, 60, { fill: '#FFFDF6', seed: 342, lw: 4 });
      ctx.strokeStyle = SB.red; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-110, 40); ctx.lineTo(-110 + Math.cos(-2.4 + turns * 0.9) * 44, 40 + Math.sin(-2.4 + turns * 0.9) * 44); ctx.stroke();
      mono(ctx, 'cost 12', 70, 55, { size: 30, color: SB.ink, align: 'center' });
      // crank on the right side
      ctx.save(); ctx.translate(240, 0); ctx.rotate(crank);
      G.rrect(ctx, -8, -8, 110, 16, 6, { fill: SB.wood, seed: 343, lw: 3 }); G.ellipse(ctx, 100, 0, 16, 16, { fill: SB.red, seed: 344, lw: 3 });
      ctx.restore(); G.ellipse(ctx, 240, 0, 18, 18, { fill: SB.ink, seed: 345, lw: 2 });
      G.rrect(ctx, -220, 140, 40, 60, 6, { fill: SB.wood, seed: 346, lw: 3.5 }); G.rrect(ctx, 180, 140, 40, 60, 6, { fill: SB.wood, seed: 347, lw: 3.5 });
      ctx.restore();
    }
    const c1 = tw(t, Z.counter - 0.1, 0.4, ease.outBack);
    if (c1 > 0) { ctx.save(); ctx.translate(430, 1060); ctx.scale(c1, c1); G.rrect(ctx, -330, -44, 660, 88, 30, { fill: '#FFFDF6', seed: 350, lw: 4 }); mono(ctx, '1 guess ≈ 0.1 s', 0, 12, { size: 36, color: SB.ink, align: 'center' }); ctx.restore(); }
    const c2 = tw(t, Z.years - 0.1, 0.4, ease.outBack);
    if (c2 > 0) { ctx.save(); ctx.translate(430, 1180); ctx.scale(c2, c2); G.rrect(ctx, -330, -44, 660, 88, 30, { fill: '#F6C9BF', seed: 351, lw: 4 }); mono(ctx, 'billions ≈ centuries', 0, 12, { size: 36, color: SB.red, align: 'center' }); ctx.restore(); }
    // the attacker falls asleep, our mascot cheers
    const sleepy = t > Z.years;
    grey(ctx, { x: 800, y: 1460, s: 0.5, eyes: sleepy ? 'closed' : 'normal', look: -0.6, armL: 0.2, armR: 0.2, mouth: 'none', seed: 160, sy: sleepy ? 0.94 : 1 });
    if (sleepy) [0, 1, 2].forEach((i) => { const u = ((t - Z.years) * 0.8 + i / 3) % 1; mono(ctx, 'z', 830 + u * 60 + i * 6, 1340 - u * 120, { size: 28 + i * 6, color: SB.ink, alpha: 1 - u }); });
    const ch = t > Z.cheer;
    const hop = ch ? Math.abs(Math.sin((t - Z.cheer) * Math.PI / BEAT)) * 30 : 0;
    Ch.claude(ctx, { x: 230, y: 1460 - hop, s: 0.55, eyes: ch ? 'happy' : 'normal', look: 0.6, lookY: -0.5, armR: ch ? 1.4 + 0.2 * Math.sin(t * 8) : 0.3, armL: ch ? 1.4 : 0.2, blush: 0.6, mouth: ch ? 'open' : 'smile' });
  }

  const DRAW = { plain: scenePlain, hash: sceneHash, login: sceneLogin, rainbow: sceneRainbow, salt: sceneSalt, slow: sceneSlow };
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
