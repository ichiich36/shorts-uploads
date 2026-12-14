// THE FILM: how HTTPS keeps you safe (TLS handshake). Every visual is a pure function of t.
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

  // ======================= scene 1: client hello (tech) =======================
  function sceneHello(ctx, t) {
    const D = S.hello;
    blueprint(ctx);
    const nodeBox = (y, label, k, hot) => {
      if (k <= 0) return;
      ctx.save(); ctx.translate(520, y); ctx.scale(k, k);
      box(ctx, -390, -55, 780, 110, 20, { stroke: hot ? BP.acc : BP.line, lw: 3.5, fill: BP.bg });
      if (label === 'browser') { box(ctx, -350, -28, 70, 56, 8, { lw: 3 }); crisp(ctx, (c) => { c.moveTo(-350, -12); c.lineTo(-280, -12); }, { lw: 2.5 }); }
      else { [-24, 0, 24].forEach((dy) => box(ctx, -350, dy - 9, 70, 18, 4, { lw: 2.5 })); }
      mono(ctx, label, -250, 13, { size: 36, color: BP.line });
      ctx.restore();
    };
    const top = 450, bot = 1360;
    nodeBox(top, 'browser', tw(t, D.nodes[0] - 0.1, 0.35, ease.outBack), false);
    nodeBox(bot, 'server', tw(t, D.nodes[1] - 0.1, 0.35, ease.outBack), t > D.pick);
    // the hello card
    const k = tw(t, D.card - 0.15, 0.4, ease.outBack);
    const sent = tw(t, D.send0, D.send1 - D.send0);
    if (k > 0) {
      const cy = lerp(570, 690, sent), cx0 = 200, cw = 640, ch = 470;
      ctx.save(); ctx.translate(cx0 + cw / 2, cy); ctx.scale(k, k); ctx.translate(-(cx0 + cw / 2), -cy);
      box(ctx, cx0, cy, cw, ch, 18, { stroke: BP.line, lw: 3, fill: 'rgba(15,22,64,0.92)' });
      mono(ctx, 'client hello', cx0 + 34, cy + 60, { size: 34, color: BP.acc });
      crisp(ctx, (c) => { c.moveTo(cx0 + 34, cy + 86); c.lineTo(cx0 + cw - 34, cy + 86); }, { stroke: BP.dim, lw: 2 });
      mono(ctx, 'i speak:', cx0 + 34, cy + 136, { size: 26, color: BP.dim, weight: 400 });
      D.ciphers.forEach((c, i) => {
        const a = tw(t, c.t - 0.12, 0.3, ease.outBack);
        if (a <= 0) return;
        const picked = i === 1 && t > D.pick;
        const y = cy + 200 + i * 66;
        ctx.save(); ctx.translate(cx0 + 60, y); ctx.scale(a, a);
        if (picked) box(ctx, -20, -40, cw - 90, 56, 10, { stroke: BP.acc, lw: 3, fill: 'rgba(224,100,90,0.18)' });
        mono(ctx, `› ${c.c}`, 0, 0, { size: 32, color: picked ? BP.acc : BP.line, weight: picked ? 700 : 400 });
        ctx.restore();
      });
      ctx.restore();
    }
    // the dashed wire on the left with the packet going down, then the reply coming up
    if (sent > 0) {
      const x = 140, y0 = top + 55, y1 = bot - 55;
      crisp(ctx, (c) => { c.moveTo(x, y0); c.lineTo(x, y1); }, { stroke: BP.dim, lw: 2.5, dash: [8, 8] });
      if (sent < 1) { ctx.fillStyle = BP.acc; ctx.beginPath(); ctx.arc(x, lerp(y0, y1, sent), 12, 0, Math.PI * 2); ctx.fill(); }
      const r = tw(t, D.reply - 0.3, 0.8);
      if (r > 0 && r < 1) { ctx.fillStyle = BP.line; ctx.beginPath(); ctx.arc(x, lerp(y1, y0, r), 12, 0, Math.PI * 2); ctx.fill(); }
    }
    const rp = tw(t, D.reply, 0.4, ease.outBack);
    if (rp > 0) {
      ctx.save(); ctx.translate(520, 1225); ctx.scale(rp, rp);
      box(ctx, -330, -40, 660, 80, 14, { stroke: BP.acc, lw: 3.5, fill: BP.bg });
      mono(ctx, 'server hello: aes-128-gcm ✓', 0, 11, { size: 28, color: BP.line, align: 'center' });
      ctx.restore();
    }
  }

  // ======================= scene 2: the certificate (story) =======================
  function sceneCert(ctx, t) {
    const C = S.cert;
    storybook(ctx);
    // the certificate unrolls downwards
    const u = tw(t, C.unroll - 0.2, 0.7);
    const cx = 150, cy = 420, cw = 740, chFull = 500, ch = Math.max(40, chFull * u);
    G.rrect(ctx, cx, cy, cw, ch, 10, { fill: '#FFFDF6', seed: 110, lw: 4.5 });
    G.rrect(ctx, cx - 16, cy - 18, cw + 32, 36, 16, { fill: SB.s2, seed: 111, lw: 4 });
    G.rrect(ctx, cx - 16, cy + ch - 18, cw + 32, 36, 16, { fill: SB.s2, seed: 112, lw: 4 });
    if (u > 0.85) {
      const a = clamp((u - 0.85) / 0.15);
      mono(ctx, 'certificate', cx + cw / 2, cy + 90, { size: 40, color: SB.ink, align: 'center', alpha: a });
      [['site', 'example.com'], ['key', 'public key ab:12:…'], ['valid', 'until 2027']].forEach(([k, v], i) => {
        mono(ctx, k, cx + 60, cy + 180 + i * 64, { size: 26, color: SB.wood, alpha: a, weight: 400 });
        mono(ctx, v, cx + 210, cy + 180 + i * 64, { size: 28, color: SB.ink, alpha: a });
      });
      mono(ctx, 'signed:', cx + 60, cy + 420, { size: 26, color: SB.wood, alpha: a, weight: 400 });
    }
    // the wax seal stamps down
    const sl = tw(t, C.seal - 0.15, 0.3, ease.outBack);
    if (sl > 0) {
      const big = 1 + 0.6 * (1 - sl);
      ctx.save(); ctx.translate(cx + cw - 140, cy + 400); ctx.scale(big, big); ctx.globalAlpha *= clamp(sl * 1.5);
      G.ellipse(ctx, 0, 0, 62, 62, { fill: SB.red, seed: 113, lw: 4 });
      G.ellipse(ctx, 0, 0, 40, 40, { fill: '#EE7A68', seed: 114, lw: 3 });
      mono(ctx, 'ca', 0, 10, { size: 30, color: '#FFFDF6', align: 'center' });
      ctx.restore();
    }
    // chain of trust: three tags linked up to the root
    const tagY = [1010, 1140, 1270];
    C.chain.forEach((c, i) => {
      const a = tw(t, c.t - 0.1, 0.35, ease.outBack);
      if (a <= 0) return;
      if (i > 0) G.line(ctx, [[340, tagY[i - 1] + 34], [340, tagY[i] - 34]], { color: SB.wood, lw: 6, seed: 120 + i });
      ctx.save(); ctx.translate(340, tagY[i]); ctx.scale(a, a);
      const root = i === 2;
      G.rrect(ctx, -220, -36, 440, 72, 30, { fill: root ? SB.s3 : '#FFFDF6', seed: 121 + i, lw: 4 });
      mono(ctx, c.label, 0, 10, { size: 28, color: SB.ink, align: 'center' });
      ctx.restore();
    });
    const tr = tw(t, C.trust, 0.4, ease.outBack);
    if (tr > 0) {
      ctx.save(); ctx.translate(340, 1380); ctx.scale(tr, tr);
      mono(ctx, 'already trusted ✓', 0, 14, { size: 30, color: SB.red, align: 'center' });
      ctx.restore();
    }
    // the mascot inspects with a magnifying glass
    const ok = t > C.trust;
    const bob = ok ? Math.abs(Math.sin((t - C.trust) * Math.PI / BEAT)) * 24 : 0;
    const mx = 740, my = 1460 - bob;
    Ch.claude(ctx, { x: mx, y: my, s: 0.62, eyes: ok ? 'happy' : 'focus', look: -0.6, lookY: -0.6, armL: ok ? 1.3 : 1.0, armR: ok ? 1.3 : 0.2, blush: 0.5, mouth: ok ? 'smile' : 'none' });
    if (!ok) {
      const gx = mx - 120 + Math.sin(t * 2) * 10, gy = my - 210 + Math.cos(t * 1.6) * 8;
      G.line(ctx, [[mx - 80, my - 120], [gx + 18, gy + 18]], { color: SB.wood, lw: 9, seed: 130 });
      G.ellipse(ctx, gx, gy, 34, 34, { fill: 'rgba(201,214,224,0.7)', seed: 131, lw: 5 });
    }
  }

  // ======================= scene 3: key exchange (tech) =======================
  function sceneKex(ctx, t) {
    const K = S.kex;
    blueprint(ctx);
    const LX = 300, RX = 740, colW = 380;
    [[LX, 'browser'], [RX, 'server']].forEach(([x, l]) => {
      box(ctx, x - colW / 2, 410, colW, 86, 16, { lw: 3.5, fill: BP.bg });
      mono(ctx, l, x, 465, { size: 34, color: BP.line, align: 'center' });
      crisp(ctx, (c) => { c.moveTo(x, 496); c.lineTo(x, 1290); }, { stroke: BP.grid, lw: 3 });
    });
    // private secrets (stay home, dashed, red)
    ['secret a', 'secret b'].forEach((l, i) => {
      const a = tw(t, K.secret[i] - 0.1, 0.35, ease.outBack); if (a <= 0) return;
      const x = i ? RX : LX;
      ctx.save(); ctx.translate(x, 600); ctx.scale(a, a);
      box(ctx, -150, -40, 300, 80, 14, { stroke: BP.acc, lw: 3, dash: [10, 7], fill: 'rgba(224,100,90,0.15)' });
      mono(ctx, l, 0, 11, { size: 30, color: BP.acc, align: 'center' });
      ctx.restore();
    });
    // public values, then they swap sides
    const sw = tw(t, K.swap0, K.swap1 - K.swap0);
    ['A = g^a', 'B = g^b'].forEach((l, i) => {
      const a = tw(t, K.pub[i] - 0.1, 0.35, ease.outBack); if (a <= 0) return;
      const x0 = i ? RX : LX, x1 = i ? LX : RX;
      // a ghost copy stays home, the travelling copy arcs across
      ctx.save(); ctx.translate(x0, 760); ctx.scale(a, a);
      box(ctx, -150, -40, 300, 80, 14, { stroke: BP.dim, lw: 3, fill: BP.bg });
      mono(ctx, l, 0, 11, { size: 30, color: BP.dim, align: 'center' });
      ctx.restore();
      if (sw > 0) {
        const x = lerp(x0, x1, sw), y = lerp(760, 940, sw) - Math.sin(Math.PI * sw) * 90 * (i ? -1 : 1);
        box(ctx, x - 150, y - 40, 300, 80, 14, { stroke: BP.line, lw: 3.5, fill: BP.bg });
        mono(ctx, l, x, y + 11, { size: 30, color: BP.line, align: 'center' });
      }
    });
    if (sw > 0 && sw < 1) mono(ctx, 'public', 520, 860, { size: 24, color: BP.dim, align: 'center', weight: 400 });
    // both compute the key
    K.key.forEach((kt, i) => {
      const a = tw(t, kt - 0.1, 0.4, ease.outBack); if (a <= 0) return;
      const x = i ? RX : LX;
      mono(ctx, i ? 'A^b' : 'B^a', x, 1080, { size: 30, color: BP.line, align: 'center', alpha: clamp(a) });
      keyIcon(ctx, x + 10, 1170, 1.15 * a);
    });
    const sm = tw(t, K.same, 0.4);
    if (sm > 0) {
      crisp(ctx, (c) => { c.moveTo(LX + 90, 1240); c.quadraticCurveTo(520, 1310, RX - 70, 1240); }, { stroke: BP.acc, lw: 3, alpha: sm });
      mono(ctx, 'same key ✓', 520, 1380, { size: 38, color: BP.acc, align: 'center', alpha: sm });
    }
  }

  // ======================= scene 4: the eavesdropper (story) =======================
  function sceneSnoop(ctx, t) {
    const N = S.snoop;
    storybook(ctx);
    const roadY = 760, hx0 = 210, hx1 = 790;
    // road between the two houses
    G.rrect(ctx, 120, roadY - 4, 800, 40, 18, { fill: SB.wood, seed: 140, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } });
    ctx.save(); ctx.strokeStyle = '#FFFDF6'; ctx.lineWidth = 4; ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.moveTo(150, roadY + 16); ctx.lineTo(890, roadY + 16); ctx.stroke(); ctx.restore();
    house(ctx, hx0, roadY, 0.95, SB.s2, SB.red, 141);
    house(ctx, hx1, roadY, 0.95, SB.s1, SB.wood, 145);
    mono(ctx, 'you', hx0, roadY + 80, { size: 28, color: SB.ink, align: 'center' });
    mono(ctx, 'server', hx1, roadY + 80, { size: 28, color: SB.ink, align: 'center' });
    // envelopes A and B travel along the road
    N.env.forEach((e, i) => {
      const u = clamp((t - e.t0) / (e.t1 - e.t0)); if (t < e.t0) return;
      const xa = e.dir > 0 ? hx0 + 90 : hx1 - 90, xb = e.dir > 0 ? hx1 - 90 : hx0 + 90;
      if (u >= 1) return;
      const x = lerp(xa, xb, io(u)), y = roadY - 230 - Math.sin(u * Math.PI) * 70;
      ctx.save(); ctx.translate(x, y);
      G.rrect(ctx, -46, -32, 92, 64, 6, { fill: '#FFFDF6', seed: 150 + i, lw: 3.5 });
      G.line(ctx, [[-46, -32], [0, 4], [46, -32]], { color: SB.ink, lw: 3, seed: 152 + i });
      mono(ctx, e.lbl, 0, 26, { size: 22, color: SB.red, align: 'center' });
      ctx.restore();
    });
    // the snoop: a grey cousin peeking over a bush
    const pk = tw(t, N.peek - 0.4, 0.6);
    const fail = t > N.fail;
    const sx = 520, sy = 1300 + (1 - pk) * 160;
    const old = G.C.claude; G.C.claude = '#9AA0AD';
    Ch.claude(ctx, { x: sx, y: sy, s: 0.7, eyes: fail ? 'closed' : 'wide', look: Math.sin(t * 1.5) * 0.8, lookY: -0.6, armL: fail ? 1.6 : 0.4, armR: fail ? 1.6 : 0.4, mouth: fail ? 'open' : 'none', seed: 160 });
    G.C.claude = old;
    // bush in front
    [[400, 1330, 90], [520, 1350, 110], [650, 1330, 95]].forEach(([x, y, r], i) => G.ellipse(ctx, x, y, r, r * 0.7, { fill: i % 2 ? '#9DBF94' : SB.s3, seed: 170 + i, lw: 4 }));
    // thought bubble: an empty key outline with question marks
    const qb = tw(t, N.ask[0] - 0.2, 0.4, ease.outBack);
    if (qb > 0) {
      ctx.save(); ctx.translate(560, 1000); ctx.scale(qb, qb);
      G.ellipse(ctx, 0, 0, 210, 95, { fill: '#FFFDF6', seed: 180, lw: 4 });
      G.ellipse(ctx, -80, 120, 18, 14, { fill: '#FFFDF6', seed: 181, lw: 3 });
      keyIcon(ctx, -40, 0, 1.1, { tech: false, col: fail ? '#D8D2C6' : '#FFFDF6' });
      N.ask.forEach((q, i) => { if (t > q) mono(ctx, '?', 70 + i * 40, 10 - (i % 2) * 24, { size: 44, color: SB.red, align: 'center' }); });
      if (fail) { ctx.strokeStyle = SB.red; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-110, -60); ctx.lineTo(70, 60); ctx.moveTo(70, -60); ctx.lineTo(-110, 60); ctx.stroke(); }
      ctx.restore();
    }
    if (fail) mono(ctx, 'sees A and B, not the key', 520, 1440, { size: 28, color: SB.ink, align: 'center', alpha: tw(t, N.fail, 0.4) });
    // our mascot holds the real key by the house
    const ch = t > N.cheer;
    const hop = ch ? Math.abs(Math.sin((t - N.cheer) * Math.PI / BEAT)) * 26 : 0;
    Ch.claude(ctx, { x: 420, y: roadY - 4 - hop, s: 0.42, eyes: ch ? 'happy' : 'normal', look: 0.5, armR: ch ? 1.4 : 0.9, armL: 0.2, blush: 0.5, mouth: ch ? 'smile' : 'none' });
    keyIcon(ctx, 495, roadY - 120 - hop, 0.6, { tech: false });
  }

  // ======================= scene 5: encryption (tech) =======================
  function sceneEnc(ctx, t) {
    const E = S.enc;
    blueprint(ctx);
    const px = 110, pw = 820;
    box(ctx, px, 420, pw, 270, 16, { lw: 3 });
    mono(ctx, 'plaintext', px + 24, 405, { size: 26, color: BP.dim, weight: 400 });
    // the cipher machine
    box(ctx, 260, 770, 520, 150, 20, { stroke: BP.acc, lw: 4, fill: 'rgba(224,100,90,0.1)' });
    mono(ctx, 'aes-gcm', 470, 860, { size: 40, color: BP.line, align: 'center' });
    keyIcon(ctx, 690, 845, 0.9);
    // gears spin while a line is inside
    const busy = E.lines.some((l) => t > l.t && t < l.out);
    box(ctx, px, 1000, pw, 270, 16, { lw: 3, stroke: BP.acc });
    mono(ctx, 'ciphertext', px + 24, 985, { size: 26, color: BP.acc, weight: 400 });
    E.lines.forEach((l) => {
      const y0 = 490 + l.i * 76, y1 = 1070 + l.i * 76;
      const pIn = tw(t, l.t - 0.35, 0.5);
      // plaintext lines are there from the start, then slide into the machine
      if (pIn < 1) mono(ctx, l.p, lerp(px + 40, 470, pIn * 0), lerp(y0, 840, pIn), { size: 32, color: BP.line, weight: 400, alpha: 1 - pIn * 0.9 });
      const pOut = tw(t, l.out - 0.1, 0.45);
      if (pOut > 0) {
        mono(ctx, l.c, px + 40, lerp(960, y1, pOut), { size: 34, color: BP.acc, alpha: clamp(pOut * 2) });
      }
    });
    if (busy) crisp(ctx, (c) => { for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4 + t * 6; c.moveTo(300 + Math.cos(an) * 18, 845 + Math.sin(an) * 18); c.lineTo(300 + Math.cos(an) * 30, 845 + Math.sin(an) * 30); } }, { stroke: BP.acc, lw: 4 });
    // the wire to the internet
    crisp(ctx, (c) => { c.moveTo(px, 1350); c.lineTo(px + pw, 1350); }, { stroke: BP.dim, lw: 2.5, dash: [8, 8] });
    mono(ctx, 'internet →', px + pw, 1400, { size: 26, color: BP.dim, align: 'right', weight: 400 });
    E.wire.forEach((wt, i) => {
      const u = clamp((t - wt) / 1.2); if (t < wt || u >= 1) return;
      const x = lerp(px + 40, px + pw - 20, io(u));
      box(ctx, x - 36, 1325, 72, 50, 8, { stroke: BP.acc, lw: 3, fill: BP.bg });
      ctx.fillStyle = BP.acc; ctx.fillRect(x - 12, 1342, 24, 16);
    });
    if (t > E.done) mono(ctx, '› only the server can read it', px, 1460, { size: 28, color: BP.acc, alpha: tw(t, E.done, 0.3) });
  }

  // ======================= scene 6: the padlock (story) =======================
  function sceneLock(ctx, t) {
    const L = S.lock;
    storybook(ctx);
    // a big address bar on a wooden board
    const b = tw(t, L.bar - 0.2, 0.45, ease.outBack);
    if (b > 0) {
      ctx.save(); ctx.translate(520, 520); ctx.scale(b, b);
      G.rrect(ctx, -420, -90, 840, 180, 24, { fill: SB.wood, seed: 200, lw: 4.5, hatch: { color: 'rgba(0,0,0,0.18)', gap: 9 } });
      G.rrect(ctx, -390, -62, 780, 124, 60, { fill: '#FFFDF6', seed: 201, lw: 4 });
      padlock(ctx, -300, 22, 0.9, tw(t, L.close - 0.15, 0.25, ease.outBack));
      mono(ctx, 'https://', -220, 14, { size: 38, color: t > L.close ? SB.red : SB.ink, weight: 700 });
      mono(ctx, 'example.com', -30, 14, { size: 38, color: SB.ink, weight: 400 });
      ctx.restore();
    }
    // checklist of what just happened
    L.steps.forEach((st, i) => {
      const a = tw(t, st.t - 0.12, 0.35, ease.outBack); if (a <= 0) return;
      const y = 760 + i * 120;
      ctx.save(); ctx.translate(160, y); ctx.scale(a, a);
      G.rrect(ctx, -30, -30, 60, 60, 10, { fill: SB.s3, seed: 210 + i, lw: 3.5 });
      G.line(ctx, [[-16, 0], [-4, 14], [18, -16]], { color: SB.ink, lw: 6, seed: 214 + i });
      ctx.restore();
      mono(ctx, `${i + 1}  ${st.l}`, 220, y + 12, { size: 36, color: SB.ink, alpha: clamp(a) });
    });
    const ms = tw(t, L.ms, 0.4, ease.outBack);
    if (ms > 0) {
      ctx.save(); ctx.translate(320, 1340); ctx.scale(ms, ms);
      G.rrect(ctx, -200, -50, 400, 100, 40, { fill: '#FFFDF6', seed: 220, lw: 4 });
      mono(ctx, '≈ 50 ms', 0, 14, { size: 42, color: SB.red, align: 'center' });
      ctx.restore();
    }
    // the mascot cheers
    const ch = t > L.cheer;
    const hop = ch ? Math.abs(Math.sin((t - L.cheer) * Math.PI / BEAT)) * 30 : 0;
    Ch.claude(ctx, { x: 760, y: 1460 - hop, s: 0.62, eyes: ch ? 'happy' : 'normal', look: -0.6, lookY: -0.5, armR: ch ? 1.4 + 0.2 * Math.sin(t * 8) : 0.3, armL: ch ? 1.4 : 0.2, blush: 0.6, mouth: ch ? 'open' : 'smile' });
  }

  const DRAW = { hello: sceneHello, cert: sceneCert, kex: sceneKex, snoop: sceneSnoop, enc: sceneEnc, lock: sceneLock };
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
