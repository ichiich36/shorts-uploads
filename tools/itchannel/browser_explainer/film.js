// THE FILM: how a browser loads and renders a page. Every visual is a pure function of t.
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

  // ======================= scene 1: dns lookup (tech) =======================
  function sceneDNS(ctx, t) {
    const D = S.dns, url = S.URL;
    blueprint(ctx);
    // url bar
    const bw = V ? 860 : 1040, bx = V ? 110 : (W - bw) / 2, by = V ? 420 : 200;
    box(ctx, bx, by, bw, 104, 18, { stroke: BP.line, lw: 3 });
    crisp(ctx, (c) => { c.arc(bx + 50, by + 52, 14, 0, Math.PI * 2); c.moveTo(bx + 60, by + 62); c.lineTo(bx + 72, by + 74); }, { lw: 3, stroke: BP.dim });
    const size = V ? 44 : 54, cw = G.measure(ctx, 'm', size, MONO, 700);
    const tx = bx + (V ? 95 : 110), ty = by + (V ? 66 : 70);
    const typed = Math.round(clamp((t - D.typeStart) / (D.typeEnd - D.typeStart + 0.001)) * url.length);
    const parts = [{ s: 'https://', a: 0, label: 'scheme', shown: 'https' }, { s: 'example.com', a: 8, label: 'host', shown: 'example.com' }, { s: '/', a: 19, label: 'path', shown: '/' }];
    const slotX = V ? [110, 340, 760] : [W / 2 - 520, W / 2 - 230, W / 2 + 330], slotW = V ? [200, 390, 210] : [260, 480, 200], slotY = V ? 600 : 430;
    const pSize = V ? 36 : 44;
    parts.forEach((p, i) => {
      const k = tw(t, D.split[i] - 0.35, 0.6);
      const vis = p.s.slice(0, clamp(typed - p.a, 0, p.s.length));
      if (!vis) return;
      // ghost stays in the bar, a copy glides down into its slot
      mono(ctx, vis, tx + p.a * cw, ty, { size, color: k > 0 ? BP.dim : BP.line, weight: 400 });
      if (k > 0) {
        const sx = slotX[i] + slotW[i] / 2, sy = slotY + 82;
        const x = lerp(tx + p.a * cw + (p.s.length * cw) / 2, sx, k), y = lerp(ty, sy, k);
        box(ctx, slotX[i], slotY, slotW[i], 120, 14, { stroke: i === 1 ? BP.acc : BP.line, lw: 3, alpha: k, fill: 'rgba(15,22,64,0.85)' });
        mono(ctx, p.label, slotX[i] + 18, slotY + 32, { size: 22, color: i === 1 ? BP.acc : BP.dim, alpha: k, weight: 400 });
        mono(ctx, k < 1 ? p.s : p.shown, x, y, { size: pSize, color: BP.line, align: 'center' });
      }
    });
    // caret
    if (t < D.split[0] && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = BP.acc; ctx.fillRect(tx + typed * cw + 4, ty - 44, 4, 54); }
    // resolver chain
    const names = ['resolver', 'root  .', 'tld  .com', 'ns  example.com'];
    // 16:9: four nodes in a row; 9:16: a column
    const NX = V ? [540, 540, 540, 540] : [W / 2 - 600, W / 2 - 200, W / 2 + 200, W / 2 + 600], NY = V ? [830, 950, 1070, 1190] : [730, 730, 730, 730];
    const nodeW = V ? 460 : 300, nodeH = V ? 84 : 100;
    const hostX = slotX[1] + slotW[1] / 2, hostY = slotY + 120;
    D.hops.forEach((h, i) => {
      const a = tw(t, h - 0.45, 0.45);
      if (a <= 0) return;
      // from the host slot (or the previous node) to the top of this node
      const [sx0, sy0] = i === 0 ? [hostX, hostY] : V ? [NX[i - 1], NY[i - 1] + nodeH / 2] : [NX[i - 1], NY[i - 1] - nodeH / 2];
      const [tx2, ty2] = [NX[i], NY[i] - nodeH / 2];
      const ex = lerp(sx0, tx2, a), ey = lerp(sy0, ty2, a);
      crisp(ctx, (c) => { c.moveTo(sx0, sy0); c.lineTo(ex, ey); }, { stroke: BP.dim, lw: 2.5, dash: [8, 8] });
      // the packet travelling
      if (a < 1) { ctx.fillStyle = BP.acc; ctx.beginPath(); ctx.arc(ex, ey, 9, 0, Math.PI * 2); ctx.fill(); }
      const p = tw(t, h - 0.05, 0.3, ease.outBack);
      if (p > 0) {
        ctx.save(); ctx.translate(NX[i], NY[i]); ctx.scale(p, p);
        box(ctx, -nodeW / 2, -nodeH / 2, nodeW, nodeH, nodeH / 2, { stroke: i === 3 ? BP.acc : BP.line, lw: 3, fill: BP.bg });
        mono(ctx, names[i], 0, 10, { size: 26, color: BP.line, align: 'center' });
        ctx.restore();
      }
    });
    // answer
    const ip = tw(t, D.ip, 0.4, ease.outBack);
    if (ip > 0) {
      ctx.save(); ctx.translate(V ? 540 : W / 2, V ? 1360 : 905); ctx.scale(ip, ip);
      const iw = V ? 820 : 720;
      box(ctx, -iw / 2, -56, iw, 112, 18, { stroke: BP.acc, lw: 4, fill: 'rgba(224,100,90,0.12)' });
      mono(ctx, `example.com → ${D.ipText}`, 0, 14, { size: V ? 36 : 40, color: BP.line, align: 'center' });
      ctx.restore();
    }
  }

  // ======================= scene 2: bytes reach the sandboxed renderer (story) =======================
  function sceneBytes(ctx, t) {
    const B = S.bytes;
    storybook(ctx);
    const beltY = V ? 740 : 700, beltX0 = V ? 100 : 190, beltX1 = V ? 720 : 1070;
    const cloudX = V ? 230 : 250, cloudY = 470;
    // network cloud
    G.ellipse(ctx, cloudX, cloudY, 150, 90, { fill: '#FFFFFF', seed: 21 });
    mono(ctx, 'network', cloudX, cloudY + 12, { size: 30, color: SB.ink, align: 'center' });
    // belt: wooden conveyor with rollers turning
    G.rrect(ctx, beltX0, beltY, beltX1 - beltX0, 34, 17, { fill: SB.wood, seed: 22, hatch: { color: 'rgba(0,0,0,0.18)', gap: 8 } });
    for (let i = 0; i < Math.floor((beltX1 - beltX0 - 40) / 100) + 1; i++) {
      const rx = beltX0 + 40 + i * 100, rot = t * 4;
      G.ellipse(ctx, rx, beltY + 17, 11, 11, { fill: SB.s2, seed: 30 + i, lw: 3 });
      ctx.strokeStyle = SB.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx, beltY + 17); ctx.lineTo(rx + Math.cos(rot) * 9, beltY + 17 + Math.sin(rot) * 9); ctx.stroke();
    }
    const legH = V ? 110 : 200;
    G.rrect(ctx, beltX0 + 40, beltY + 34, 22, legH, 6, { fill: SB.wood, seed: 23 });
    G.rrect(ctx, beltX1 - 60, beltY + 34, 22, legH, 6, { fill: SB.wood, seed: 24 });
    // sandbox: wooden frame full of sand, the renderer lives inside
    const sx = V ? 110 : 1100, sy = V ? 940 : 400, sw = V ? 820 : 680, sh = 520;
    G.rrect(ctx, sx, sy, sw, sh, 18, { fill: SB.s2, seed: 25, lw: 5, hatch: { color: 'rgba(122,90,58,0.18)', gap: 10 } });
    for (let i = 0; i < 4; i++) G.rrect(ctx, i % 2 ? sx - 10 : sx - 14, i < 2 ? sy - 14 : sy + sh - 14, i % 2 ? sw + 20 : sw + 28, 28, 8, { fill: SB.wood, seed: 26 + i, lw: 4 });
    mono(ctx, 'renderer process', sx + sw / 2, sy - 34, { size: 30, color: SB.ink, align: 'center' });
    // slots inside the sandbox
    const slot = (i) => ({ x: sx + 70 + (i % 6) * (V ? 120 : 100), y: sy + 70 + Math.floor(i / 6) * 100 });
    // bytes
    for (const b of B.arrive) {
      const dur = 1.5, u = clamp((t - (b.t - dur)) / dur);
      if (t < b.t - dur) continue;
      const sl = slot(b.i);
      let x, y;
      if (u < 0.7) { const k = io(u / 0.7); x = lerp(beltX0 + 60, beltX1 - 20, k); y = beltY - 34; if (u < 0.12) y = lerp(560, beltY - 34, ease.inQuad(u / 0.12)); }
      else { const k = io((u - 0.7) / 0.3); x = lerp(beltX1 - 20, sl.x + 40, k); y = lerp(beltY - 34, sl.y + 40, k) - Math.sin(Math.PI * k) * 160; }
      const land = u >= 1 ? Math.exp(-(t - b.t) * 10) : 0;
      ctx.save(); ctx.translate(x, y); ctx.scale(1 + 0.15 * land, 1 - 0.15 * land);
      G.rrect(ctx, -38, -34, 76, 68, 10, { fill: u >= 1 ? '#FFFDF6' : '#FFFFFF', seed: 40 + b.i, lw: 3.5 });
      mono(ctx, b.hex, 0, 10, { size: 28, color: b.i % 6 === 0 ? SB.red : SB.ink, align: 'center' });
      ctx.restore();
    }
    // decoded text + lock once everything is in
    const L = tw(t, B.lock, 0.5, ease.outBack);
    if (L > 0) {
      ctx.save(); ctx.translate(sx + sw / 2, sy + 300); ctx.scale(L, L);
      G.rrect(ctx, -230, -42, 460, 84, 14, { fill: '#FFFFFF', seed: 50, lw: 3.5 });
      mono(ctx, '<html><body>', 0, 12, { size: 34, color: SB.ink, align: 'center' });
      ctx.restore();
      // padlock on the frame
      ctx.save(); ctx.translate(sx + sw - 10, sy - 6); ctx.scale(L, L);
      ctx.strokeStyle = SB.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -26, 18, Math.PI, 0); ctx.stroke();
      G.rrect(ctx, -28, -28, 56, 46, 8, { fill: SB.red, seed: 51, lw: 3.5 });
      ctx.restore();
      mono(ctx, 'sandboxed', V ? sx + 40 : sx + sw - 10, V ? sy + sh - 40 : sy + sh + 60, { size: 26, color: SB.ink, align: V ? 'left' : 'center', alpha: L > 0.5 ? 1 : 0 });
    }
    // the mascot catching bytes
    const last = [...B.arrive].reverse().find((b) => b.t <= t);
    const sq = last ? Math.exp(-(t - last.t) * 9) : 0;
    const happy = t > B.lock;
    Ch.claude(ctx, { x: sx + sw / 2 + (V ? 250 : 170), y: sy + sh - 22, s: V ? 0.55 : 0.62, sy: 1 - 0.12 * sq, sx: 1 + 0.1 * sq, eyes: happy ? 'happy' : 'normal', look: -0.8, armL: 0.5 + 0.6 * sq, armR: happy ? 1.3 : 0.3, blush: 0.5, mouth: happy ? 'smile' : 'none' });
  }

  // ======================= scene 3: layout (tech) =======================
  function layoutBoxes(vw, vh) {
    const wide = { header: [0, 0, vw, 90], nav: [0, 100, vw, 50], main: [0, 160, vw * 0.66, 380], aside: [vw * 0.66 + 10, 160, vw * 0.34 - 10, 380], footer: [0, 550, vw, 70] };
    const narrow = { header: [0, 0, vw, 90], nav: [0, 100, vw, 50], main: [0, 160, vw, 250], aside: [0, 420, vw, 120], footer: [0, 550, vw, 70] };
    return { wide, narrow };
  }
  function sceneLayout(ctx, t) {
    const L = S.layout;
    blueprint(ctx);
    const p = tw(t, L.resize0, L.resize1 - L.resize0);
    const cxw = V ? 520 : W / 2;
    const ww = V ? lerp(860, 560, p) : lerp(1400, 900, p), wh = V ? 800 : 760, wx = cxw - ww / 2, wy = V ? 440 : 220;
    // width dimension line
    crisp(ctx, (c) => { c.moveTo(wx, wy - 40); c.lineTo(wx + ww, wy - 40); c.moveTo(wx, wy - 55); c.lineTo(wx, wy - 25); c.moveTo(wx + ww, wy - 55); c.lineTo(wx + ww, wy - 25); }, { stroke: BP.acc, lw: 2.5 });
    ctx.fillStyle = BP.bg; ctx.fillRect(cxw - 110, wy - 62, 220, 44);
    mono(ctx, `${Math.round(ww)}px`, cxw, wy - 30, { size: 30, color: BP.acc, align: 'center' });
    // browser window
    box(ctx, wx, wy, ww, wh, 16, { stroke: BP.line, lw: 3.5, fill: 'rgba(15,22,64,0.9)' });
    crisp(ctx, (c) => { c.moveTo(wx, wy + 56); c.lineTo(wx + ww, wy + 56); }, { lw: 2.5 });
    [0, 1, 2].forEach((i) => crisp(ctx, (c) => c.arc(wx + 32 + i * 28, wy + 28, 8, 0, Math.PI * 2), { lw: 2.5, stroke: i === 0 ? BP.acc : BP.dim }));
    box(ctx, wx + 130, wy + 12, Math.min(420, ww - 160), 32, 16, { lw: 2, stroke: BP.dim });
    mono(ctx, 'example.com', wx + 150, wy + 36, { size: 20, color: BP.dim, weight: 400 });
    // viewport + boxes
    const vx = wx + 30, vy = wy + 80, vw = ww - 60;
    const { wide, narrow } = layoutBoxes(vw);
    for (const b of L.boxes) {
      const g = tw(t, b.t - 0.3, 0.45);
      if (g <= 0) continue;
      const r = wide[b.id].map((v, i) => lerp(v, narrow[b.id][i], p));
      const [x, y, w, h] = [vx + r[0], vy + r[1], r[2] * g, r[3] * (0.3 + 0.7 * g)];
      const hot = Math.exp(-Math.max(0, t - b.t) * 4) * (t >= b.t - 0.3 ? 1 : 0);
      box(ctx, x, y, w, h, 8, { stroke: hot > 0.2 ? BP.acc : BP.line, lw: 3, fill: `rgba(224,100,90,${0.08 + 0.18 * hot})`, dash: g < 1 ? [10, 8] : null });
      if (g > 0.6) {
        const lbl = `${b.id}  ${Math.round(r[2])}×${Math.round(r[3])}`;
        const fs = h < 60 ? 20 : 24;
        mono(ctx, lbl, x + 16, y + Math.min(h / 2 + 8, 38), { size: fs, color: BP.line, alpha: clamp((g - 0.6) / 0.4), weight: 400 });
      }
    }
    if (t > L.reflowTick) mono(ctx, 'reflow ✓', V ? cxw : wx + ww + 30, V ? wy + wh + 60 : vy + 440, { size: 26, color: BP.acc, align: V ? 'center' : 'left', alpha: tw(t, L.reflowTick, 0.3) });
  }

  // ======================= scene 4: raster tiles + worker robots (story) =======================
  const TW = V ? 195 : 210, TH = V ? 170 : 160;
  function pageArt(ctx, x0, y0, w, h) { // the page the robots paint (in canvas coordinates)
    ctx.fillStyle = '#FFFDF6'; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = SB.s1; ctx.fillRect(x0, y0, w, 90);
    ctx.fillStyle = SB.red; ctx.beginPath(); ctx.arc(x0 + 60, y0 + 45, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SB.ink; for (let i = 0; i < 4; i++) ctx.fillRect(x0 + w - 380 + i * 90, y0 + 38, 60, 14);
    ctx.fillStyle = SB.s3; ctx.fillRect(x0 + 40, y0 + 130, w * 0.48, 300);
    ctx.fillStyle = '#9DBF94'; ctx.beginPath(); ctx.moveTo(x0 + 40, y0 + 430); ctx.lineTo(x0 + 200, y0 + 260); ctx.lineTo(x0 + 320, y0 + 360); ctx.lineTo(x0 + 40 + w * 0.48, y0 + 230); ctx.lineTo(x0 + 40 + w * 0.48, y0 + 430); ctx.fill();
    ctx.fillStyle = '#F7C56B'; ctx.beginPath(); ctx.arc(x0 + 330, y0 + 190, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SB.ink;
    for (let i = 0; i < 9; i++) ctx.fillRect(x0 + w * 0.56, y0 + 140 + i * 32, (w * 0.38) * (i % 3 === 2 ? 0.6 : 1), 12);
    ctx.fillStyle = SB.s2; ctx.fillRect(x0, y0 + h - 30, w, 30);
  }
  function robot(ctx, x, y, s, t, k, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const bob = Math.sin(t * 5 + k) * 4;
    ctx.translate(0, bob);
    G.line(ctx, [[0, -78], [0, -96]], { color: SB.ink, lw: 3, seed: 60 + k });
    ctx.fillStyle = glow > 0.05 ? SB.red : '#F7C56B'; ctx.beginPath(); ctx.arc(0, -100, 8 + glow * 5, 0, Math.PI * 2); ctx.fill();
    G.rrect(ctx, -30, -78, 60, 44, 10, { fill: SB.s1, seed: 61 + k, lw: 3.5 });
    ctx.fillStyle = SB.ink; ctx.fillRect(-15, -62, 8, 10); ctx.fillRect(7, -62, 8, 10);
    G.rrect(ctx, -36, -32, 72, 56, 12, { fill: [SB.s3, SB.s2, SB.s1, '#EAD7E8'][k % 4], seed: 62 + k, lw: 3.5 });
    G.ellipse(ctx, -20, 30, 11, 11, { fill: SB.wood, seed: 63 + k, lw: 3 });
    G.ellipse(ctx, 20, 30, 11, 11, { fill: SB.wood, seed: 64 + k, lw: 3 });
    ctx.restore();
  }
  function sceneRaster(ctx, t) {
    const R = S.raster;
    storybook(ctx);
    const cw = R.cols * TW, ch = R.rows * TH, cx0 = V ? 130 : (W - cw) / 2 + 40, cy0 = V ? 440 : 200;
    const legEnd = V ? cy0 + ch + 560 : H + 20;
    // easel
    G.line(ctx, [[cx0 + 120, cy0 + ch], [cx0 + 40, legEnd]], { color: SB.wood, lw: 16, seed: 70 });
    G.line(ctx, [[cx0 + cw - 120, cy0 + ch], [cx0 + cw - 40, legEnd]], { color: SB.wood, lw: 16, seed: 71 });
    G.rrect(ctx, cx0 - 24, cy0 - 24, cw + 48, ch + 48, 10, { fill: SB.wood, seed: 72, lw: 4, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    ctx.fillStyle = '#FBF6EA'; ctx.fillRect(cx0, cy0, cw, ch);
    // painted tiles (each reveals top-to-bottom while its robot paints)
    for (const tl of R.tiles) {
      const x = cx0 + tl.c * TW, y = cy0 + tl.r * TH;
      const p = clamp((t - tl.start) / (tl.done - tl.start));
      if (p > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, TW, TH * io(p)); ctx.clip();
        pageArt(ctx, cx0, cy0, cw, ch);
        ctx.restore();
      }
      const fl = t >= tl.done ? Math.exp(-(t - tl.done) * 6) : 0;
      if (fl > 0.02) { ctx.fillStyle = `rgba(255,255,255,${0.6 * fl})`; ctx.fillRect(x, y, TW, TH); }
    }
    // tile grid (fades once the tiles are composited)
    const comp = tw(t, R.composite, 0.5);
    ctx.save(); ctx.globalAlpha = 1 - comp; ctx.strokeStyle = SB.ink; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    for (let c = 1; c < R.cols; c++) { ctx.beginPath(); ctx.moveTo(cx0 + c * TW, cy0); ctx.lineTo(cx0 + c * TW, cy0 + ch); ctx.stroke(); }
    for (let r = 1; r < R.rows; r++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 + r * TH); ctx.lineTo(cx0 + cw, cy0 + r * TH); ctx.stroke(); }
    ctx.restore();
    // robots: one per column, gliding down row by row
    for (let c = 0; c < R.robots; c++) {
      const mine = R.tiles.filter((tl) => tl.c === c);
      let rowF = 0, glow = 0, painting = false;
      for (const tl of mine) {
        if (t >= tl.start) rowF = tl.r;
        if (t >= tl.start && t < tl.done) painting = true;
        if (t >= tl.done) glow = Math.max(glow, Math.exp(-(t - tl.done) * 5));
      }
      // glide to the next row in the gap between tiles
      const nxt = mine.find((tl) => tl.start > t);
      if (nxt) rowF = lerp(nxt.r - 1, nxt.r, tw(t, nxt.start - 0.45, 0.45));
      const first = mine[0];
      const intro = tw(t, first.start - 1.2, 1.0);
      if (t < first.start) rowF = 0;
      const x = cx0 + c * TW + TW - 30, y = cy0 + rowF * TH + TH - 20 + (1 - intro) * 600;
      const done = t > R.composite;
      robot(ctx, x, done ? y - Math.abs(Math.sin((t - R.composite) * Math.PI / BEAT)) * 30 : y, 0.8, t, c, glow);
      if (painting) { // brush
        const tl = mine.find((q) => t >= q.start && t < q.done);
        const by = cy0 + tl.r * TH + TH * io(clamp((t - tl.start) / (tl.done - tl.start)));
        G.line(ctx, [[x - 26, y - 40], [cx0 + c * TW + TW * 0.5, by]], { color: SB.wood, lw: 5, seed: 80 + c });
        ctx.fillStyle = SB.red; ctx.beginPath(); ctx.arc(cx0 + c * TW + TW * 0.5, by, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
    // the mascot supervising
    const cheer = t > R.composite;
    Ch.claude(ctx, { x: V ? 200 : 230, y: V ? 1430 : 930, s: V ? 0.65 : 0.75, eyes: cheer ? 'happy' : 'normal', look: 0.8, lookY: -0.4, armR: cheer ? 1.3 + 0.2 * Math.sin(t * 8) : 0.4, armL: cheer ? 1.3 : 0.2, blush: 0.5, mouth: cheer ? 'open' : 'none' });
    if (comp > 0) mono(ctx, 'composited → screen', cx0 + cw / 2, cy0 + ch + 90, { size: 32, color: SB.ink, align: 'center', alpha: comp });
    else mono(ctx, `${R.robots} workers · ${R.cols * R.rows} tiles`, cx0 + cw / 2, cy0 + ch + 90, { size: 28, color: SB.ink, align: 'center', alpha: tw(t, S.SCENES[3].t0 + 0.4, 0.5) });
  }

  // ======================= scene 5: garbage collection (tech) =======================
  function sceneGC(ctx, t) {
    const GC = S.gc;
    blueprint(ctx);
    const roots = V ? { x: 90, y: 380, w: 850, h: 130 } : { x: 120, y: 300, w: 250, h: 520 };
    const young = V ? { x: 90, y: 660, w: 850, h: 370 } : { x: 520, y: 260, w: 560, h: 600 };
    const old = V ? { x: 90, y: 1110, w: 850, h: 370 } : { x: 1240, y: 260, w: 560, h: 600 };
    box(ctx, roots.x, roots.y, roots.w, roots.h, 14, { lw: 3 });
    mono(ctx, 'roots', roots.x + 20, roots.y - 18, { size: 28, color: BP.line });
    const rootNames = ['stack', 'globals', 'registers'];
    // a root entry's box, and the point its strings start from
    const rootBox = (i) => V ? [roots.x + 20 + i * 275, roots.y + 25, 260, 80] : [roots.x + 20, roots.y + 70 + i * 150, roots.w - 40, 80];
    const rootPos = rootNames.map((n, i) => { const [x, y, w, h] = rootBox(i); return V ? { x: x + w / 2, y: y + h } : { x: x + w + 2, y: y + h / 2 }; });
    rootNames.forEach((n, i) => { const [x, y, w, h] = rootBox(i); box(ctx, x, y, w, h, 10, { lw: 2.5, stroke: BP.dim }); mono(ctx, n, x + 20, y + h / 2 + 9, { size: 26, color: BP.line, weight: 400 }); });
    box(ctx, young.x, young.y, young.w, young.h, 20, { lw: 3, dash: [14, 10] });
    mono(ctx, 'young pen', young.x + 20, young.y - 18, { size: 28, color: BP.line });
    box(ctx, old.x, old.y, old.w, old.h, 20, { lw: 3 });
    mono(ctx, 'old pen', old.x + 20, old.y - 18, { size: 28, color: BP.line });
    const live = GC.blobs.filter((b) => b.live);
    const promoteEnd = (b) => GC.promote0 + ((GC.promote1 - GC.promote0) * live.indexOf(b)) / 5 + 0.25;
    const marked = tw(t, GC.mark, 0.6);
    for (const b of GC.blobs) {
      const yx = V ? young.x + 210 + b.gx * 215 + b.jx * 40 : young.x + 110 + b.gx * 170 + b.jx * 40, yy = V ? young.y + 85 + b.gy * 105 + b.jy * 30 : young.y + 120 + b.gy * 180 + b.jy * 40;
      let x = yx, y = yy, a = tw(t, b.born, 0.35, ease.outBack), alpha = 1;
      if (a <= 0) continue;
      if (b.live) {
        const li = live.indexOf(b), ox = old.x + (V ? 210 : 110) + (li % 3) * (V ? 215 : 170), oy = old.y + (V ? 110 : 150) + Math.floor(li / 3) * (V ? 160 : 220);
        const k = tw(t, promoteEnd(b) - 0.9, 0.9);
        x = lerp(yx, ox, k); y = lerp(yy, oy, k) - Math.sin(Math.PI * k) * 60;
        // tied to a root
        if (marked > 0) {
          const rp = rootPos[b.root];
          const ex = lerp(rp.x, x, marked), ey = lerp(rp.y, y, marked);
          crisp(ctx, (c) => { c.moveTo(rp.x, rp.y); V ? c.bezierCurveTo(rp.x, rp.y + 150, ex, ey - 150, ex, ey) : c.bezierCurveTo(rp.x + 120, rp.y, ex - 120, ey, ex, ey); }, { stroke: BP.acc, lw: 2.5, alpha: 0.85 });
        }
      } else {
        const dead = GC.blobs.filter((q) => !q.live).indexOf(b);
        const k = tw(t, GC.sweep + dead * BEAT / 4 - 0.1, 0.3);
        a *= 1 - k * 0.6; alpha = 1 - k;
        if (k > 0 && k < 1) crisp(ctx, (c) => { for (let j = 0; j < 6; j++) { const an = j * 1.05; c.moveTo(x + Math.cos(an) * 30 * (1 + k), y + Math.sin(an) * 30 * (1 + k)); c.lineTo(x + Math.cos(an) * 50 * (1 + k), y + Math.sin(an) * 50 * (1 + k)); } }, { stroke: BP.dim, lw: 2.5, alpha: 1 - k });
      }
      if (alpha <= 0.01) continue;
      // blob: a soft wobbly circle
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(a, a);
      ctx.beginPath();
      for (let j = 0; j <= 24; j++) { const an = (j / 24) * Math.PI * 2, rr = 40 + 4 * Math.sin(an * 3 + t * 2 + b.i); j ? ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : ctx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      ctx.closePath();
      const isLive = b.live && marked > 0;
      ctx.fillStyle = isLive ? 'rgba(224,100,90,0.25)' : 'rgba(232,236,255,0.1)'; ctx.fill();
      ctx.strokeStyle = isLive ? BP.acc : BP.line; ctx.lineWidth = 3; ctx.setLineDash(!b.live && marked > 0 ? [6, 6] : []); ctx.stroke();
      ctx.fillStyle = BP.line; ctx.beginPath(); ctx.arc(-11, -6, 4, 0, Math.PI * 2); ctx.arc(11, -6, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // status line
    const stage = t >= GC.done ? 'minor gc done: young pen is empty' : t >= GC.promote0 ? 'promote survivors' : t >= GC.sweep ? 'sweep the unreachable' : t >= GC.mark ? 'mark from roots' : 'allocate';
    mono(ctx, `› ${stage}`, young.x, V ? young.y - 70 : young.y + young.h + 80, { size: 30, color: t >= GC.done ? BP.acc : BP.line });
  }

  // ======================= scene 6: the process town (story) =======================
  const TOWN = V ? {
    browser: [540, 840, 1.05], gpu: [250, 590, 0.85], network: [810, 590, 0.85], utility: [220, 1120, 0.85], extension: [850, 1120, 0.85],
    r1: [230, 1370, 0.78], r2: [530, 1390, 0.78], r3: [830, 1370, 0.78],
  } : {
    browser: [960, 470, 1.25], gpu: [430, 400, 1], network: [1490, 400, 1], utility: [360, 790, 1], extension: [1560, 790, 1],
    r1: [720, 860, 0.9], r2: [960, 880, 0.9], r3: [1200, 860, 0.9],
  };
  function building(ctx, id, s, t) {
    ctx.save(); ctx.scale(s, s);
    const wall = { browser: SB.s2, gpu: SB.s1, network: SB.s3, utility: '#EAD7E8', extension: SB.s2 }[id] || '#FFFDF6';
    const seed = id.length * 7 + id.charCodeAt(0);
    if (id === 'browser') {
      G.rrect(ctx, -150, -150, 300, 150, 6, { fill: wall, seed, lw: 4, hatch: { color: 'rgba(0,0,0,0.1)', gap: 10 } });
      G.poly(ctx, [[-170, -150], [0, -250], [170, -150]], { fill: SB.red, seed: seed + 1, lw: 4 });
      G.line(ctx, [[0, -250], [0, -320]], { color: SB.ink, lw: 4, seed: seed + 2 });
      G.poly(ctx, [[0, -320], [60 + Math.sin(t * 4) * 6, -305], [0, -290]], { fill: SB.red, seed: seed + 3, lw: 3 });
      G.rrect(ctx, -30, -80, 60, 80, 30, { fill: SB.wood, seed: seed + 4, lw: 3.5 });
    } else if (id === 'gpu') {
      G.rrect(ctx, -120, -120, 240, 120, 6, { fill: wall, seed, lw: 4 });
      G.poly(ctx, [[-120, -120], [-60, -170], [-60, -120], [0, -170], [0, -120], [60, -170], [60, -120]], { fill: SB.s1, seed: seed + 1, lw: 4, closed: true });
      G.rrect(ctx, 70, -230, 34, 110, 4, { fill: SB.wood, seed: seed + 2, lw: 3.5 });
      for (let k = 0; k < 3; k++) { const p = ((t * 0.6 + k / 3) % 1); ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; ctx.beginPath(); ctx.arc(87 + p * 30, -240 - p * 80, 14 + p * 16, 0, Math.PI * 2); ctx.fill(); }
    } else if (id === 'network') {
      G.rrect(ctx, -110, -120, 220, 120, 6, { fill: wall, seed, lw: 4 });
      G.poly(ctx, [[-125, -120], [0, -180], [125, -120]], { fill: SB.wood, seed: seed + 1, lw: 4 });
      G.line(ctx, [[60, -150], [90, -260]], { color: SB.ink, lw: 4, seed: seed + 2 });
      for (let k = 1; k <= 3; k++) { ctx.strokeStyle = `rgba(229,82,63,${0.6 - k * 0.12 + 0.2 * Math.sin(t * 5 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(90, -260, k * 18, -1.2, -0.2); ctx.stroke(); }
    } else if (id === 'utility') {
      G.rrect(ctx, -100, -110, 200, 110, 6, { fill: wall, seed, lw: 4 });
      G.poly(ctx, [[-110, -110], [110, -150], [110, -110]], { fill: SB.wood, seed: seed + 1, lw: 4 });
      ctx.save(); ctx.translate(0, -55); ctx.rotate(t * 1.5); for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.fillStyle = SB.ink; ctx.fillRect(-5, -30, 10, 12); } ctx.fillStyle = SB.ink; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = wall; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (id === 'extension') {
      G.rrect(ctx, -90, -100, 180, 100, 6, { fill: wall, seed, lw: 4 });
      for (let k = 0; k < 4; k++) G.rrect(ctx, -100 + k * 50, -140, 50, 40, 4, { fill: k % 2 ? SB.red : '#FFFDF6', seed: seed + k, lw: 3 });
      // a jigsaw piece sign
      G.rrect(ctx, -26, -76, 52, 52, 6, { fill: SB.s3, seed: seed + 9, lw: 3 });
      G.ellipse(ctx, 0, -84, 10, 10, { fill: SB.s3, seed: seed + 10, lw: 3 });
    } else { // renderer houses, each in its own little fenced sandbox
      G.rrect(ctx, -110, -14, 220, 26, 8, { fill: SB.s2, seed: seed + 5, lw: 3 });
      for (let k = -100; k <= 100; k += 25) G.line(ctx, [[k, 4], [k, -30]], { color: SB.wood, lw: 4, seed: seed + k });
      G.rrect(ctx, -70, -110, 140, 100, 6, { fill: '#FFFDF6', seed, lw: 4 });
      G.poly(ctx, [[-85, -110], [0, -170], [85, -110]], { fill: SB.red, seed: seed + 1, lw: 4 });
      G.rrect(ctx, -18, -60, 36, 50, 4, { fill: SB.wood, seed: seed + 2, lw: 3 });
    }
    ctx.restore();
  }
  function sceneTown(ctx, t) {
    const TN = S.town;
    storybook(ctx);
    // ipc roads draw on from the town hall to every building
    const rp = tw(t, TN.roads, 1.0);
    if (rp > 0) {
      const [bx, by] = TOWN.browser;
      for (const b of TN.buildings) {
        if (b.id === 'browser') continue;
        const [x, y] = TOWN[b.id];
        const ex = lerp(bx, x, rp), ey = lerp(by - 20, y - 20, rp);
        ctx.save(); ctx.strokeStyle = SB.wood; ctx.globalAlpha = 0.85; ctx.lineWidth = 22; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx, by - 20); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = '#FFFDF6'; ctx.lineWidth = 3; ctx.setLineDash([14, 14]); ctx.stroke(); ctx.restore();
      }
    }
    // buildings pop up, back to front
    const order = [...TN.buildings].sort((a, b) => TOWN[a.id][1] - TOWN[b.id][1]);
    for (const b of order) {
      const p = t < b.t - 0.12 ? 0 : tw(t, b.t - 0.12, 0.42, ease.outBack);
      if (p <= 0.001) continue;
      const [x, y, s] = TOWN[b.id];
      ctx.save(); ctx.translate(x, y); ctx.scale(1, p);
      building(ctx, b.id, s, t);
      ctx.restore();
      const lines = b.label.split('\n');
      lines.forEach((ln, i) => {
        const fs = i ? 22 : 28, ty = y + 46 + i * 28;
        const w = G.measure(ctx, ln, fs, MONO, 700);
        ctx.fillStyle = 'rgba(255,253,246,0.92)'; ctx.fillRect(x - w / 2 - 8, ty - fs + 2, w + 16, fs + 8);
        mono(ctx, ln, x, ty, { size: fs, color: i ? SB.red : SB.ink, align: 'center', alpha: clamp(p) });
      });
    }
    if (rp > 0) mono(ctx, 'roads = ipc', V ? 540 : 1560, V ? 1000 : 610, { size: 26, color: SB.ink, align: 'center', alpha: rp });
    // the mascot hops in from the left and waves
    const sc6 = S.SCENES[5];
    const walk = tw(t, sc6.t0 + 0.2, 2.2);
    const hop = Math.abs(Math.sin(((t - sc6.t0) * Math.PI) / BEAT)) * 26 * (walk < 1 ? 1 : 0);
    const wave = t > TN.roads;
    Ch.claude(ctx, { x: lerp(-120, V ? 110 : 150, walk), y: (V ? 880 : 600) - hop, s: V ? 0.5 : 0.6, eyes: wave ? 'happy' : 'normal', look: 0.6, armR: wave ? 1.4 + 0.3 * Math.sin(t * 9) : 0.3, armL: 0.2, blush: 0.5, legKick: walk < 1 ? Math.sin(t * 9) * 0.5 : 0, mouth: wave ? 'smile' : 'none' });
  }

  const DRAW = { dns: sceneDNS, bytes: sceneBytes, layout: sceneLayout, raster: sceneRaster, gc: sceneGC, town: sceneTown };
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
