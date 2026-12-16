// THE FILM: IT 05 how a CPU runs your code (fetch, decode, execute), style mix test 15.12.: blueprint, storybook, Swiss print, macro PCB. Every visual is a pure function of t.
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

  // ---------- style mix (Ali 15.12.: "Stil mischen und mixen"): Swiss print + macro PCB next to blueprint/storybook ----------
  const SW = { paper: '#F3EFE7', ink: '#1C1B19', red: '#E4572E', rule: 'rgba(28,27,25,0.14)', dim: 'rgba(28,27,25,0.55)' };
  const PCB = { board: '#0B3B2E', board2: '#0E4A39', cu: '#C98A3B', cuDim: 'rgba(201,138,59,0.45)', silk: '#EAF4EE', cyan: '#3FF0D8' };
  const inter = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: 'Inter', weight: 700, boil: 0, ...o });
  function swiss(ctx) {
    const c = Studio.cache('swiss', (cx) => {
      cx.fillStyle = SW.paper; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = SW.rule; cx.lineWidth = 1;
      for (let x = 70; x <= W; x += 94) { cx.beginPath(); cx.moveTo(x + 0.5, 0); cx.lineTo(x + 0.5, H); cx.stroke(); }
      cx.fillStyle = SW.red; cx.fillRect(70, 470, 120, 10);
    }, { variants: 1 });
    ctx.drawImage(c, 0, 0, W, H);
  }
  function pcb(ctx) {
    const c = Studio.cache('pcb', (cx) => {
      const g = cx.createRadialGradient(W / 2, H * 0.48, 100, W / 2, H * 0.48, H * 0.75); g.addColorStop(0, PCB.board2); g.addColorStop(1, PCB.board);
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = PCB.cuDim; cx.lineWidth = 6; cx.lineCap = 'round';
      const rng = U.mulberry32(5);
      for (let i = 0; i < 26; i++) { const x = 60 + rng() * 960, y = 440 + rng() * 1050; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (rng() > 0.5 ? 120 : -120), y); cx.lineTo(x + (rng() > 0.5 ? 180 : -180), y + 60); cx.stroke(); cx.fillStyle = PCB.cuDim; cx.beginPath(); cx.arc(x, y, 9, 0, Math.PI * 2); cx.fill(); }
    }, { variants: 1 });
    ctx.drawImage(c, 0, 0, W, H);
  }
  const KIND = {
    tech: { col: BP.line, acc: BP.acc, badge: 'rgba(15,22,64,0.9)', ring: BP.grid },
    story: { col: SB.ink, acc: SB.red, badge: 'rgba(243,235,217,0.95)', ring: SB.s1 },
    swiss: { col: SW.ink, acc: SW.red, badge: 'rgba(243,239,231,0.95)', ring: 'rgba(28,27,25,0.15)' },
    pcb: { col: PCB.silk, acc: PCB.cyan, badge: 'rgba(11,59,46,0.92)', ring: PCB.cuDim },
  };
  function chrome2(ctx, sc, t) {
    const K = KIND[sc.kind];
    const u = clamp((t - sc.t0) / (sc.t1 - sc.t0));
    const x = V ? 70 : 96, y = V ? 300 : 104;
    mono(ctx, sc.title, x, y, { size: 38, color: K.col, weight: 700 });
    const tw0 = G.measure(ctx, sc.title, 38, MONO, 700);
    ctx.fillStyle = K.acc; ctx.fillRect(x, y + 16, Math.min(tw0, 70), 5);
    const bx = V ? W - 200 : W - 116, by = V ? 285 : 92, r = 42;
    ctx.save();
    ctx.fillStyle = K.badge; ctx.beginPath(); ctx.arc(bx, by, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.strokeStyle = K.ring; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = K.acc; ctx.beginPath(); ctx.arc(bx, by, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, u) * Math.PI * 2); ctx.stroke();
    ctx.restore();
    mono(ctx, `${sc.i + 1}/6`, bx, by + 9, { size: 26, color: K.col, align: 'center' });
  }
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const tag = (ctx, str, x, y, { size = 26, col = SB.ink, bg = 'rgba(255,253,246,0.92)', align = 'center', alpha = 1 } = {}) => {
    if (alpha <= 0.01) return;
    const w = G.measure(ctx, str, size, MONO, 700), x0 = align === 'center' ? x - w / 2 : x;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = bg; ctx.fillRect(x0 - 10, y - size, w + 20, size + 12); ctx.restore();
    mono(ctx, str, x, y, { size, color: col, align, alpha });
  };
  // a friendly CPU chip (story): square with pins and dot eyes
  function chipFace(ctx, x, y, s, { happy = false, seed = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { G.rrect(ctx, -70 + i * 30, k * 92 - 10, 16, 20, 4, { fill: '#B8B0A0', seed: seed * 50 + i + (k > 0 ? 10 : 0), lw: 2.5 }); G.rrect(ctx, k * 92 - 10, -70 + i * 30, 20, 16, 4, { fill: '#B8B0A0', seed: seed * 50 + 20 + i + (k > 0 ? 10 : 0), lw: 2.5 }); }
    G.rrect(ctx, -80, -80, 160, 160, 18, { fill: '#5D6B7A', seed: seed * 50 + 40, lw: 4 });
    mono(ctx, 'cpu', 0, 48, { size: 26, color: '#F3EBD9', align: 'center' });
    ctx.fillStyle = '#F3EBD9';
    if (happy) { ctx.strokeStyle = '#F3EBD9'; ctx.lineWidth = 5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 24, -14, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.arc(-24, -14, 7, 0, Math.PI * 2); ctx.arc(24, -14, 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  // ======================= 1: machine code (blueprint) =======================
  function sceneCode(ctx, t) {
    const P = S.code;
    blueprint(ctx);
    box(ctx, 90, 520, 820, 110, 16, { lw: 3, fill: 'rgba(232,236,255,0.06)' });
    const src = 'total = price + tax';
    const n = Math.floor(src.length * clamp(t / P.typed));
    mono(ctx, src.slice(0, n) + (t < P.typed && Math.floor(t * 4) % 2 ? '_' : ''), 130, 590, { size: 42, color: BP.line });
    mono(ctx, 'your code', 90, 500, { size: 24, color: BP.dim, weight: 400 });
    const a = tw(t, P.arrow, 0.5);
    if (a > 0) { crisp(ctx, (c) => { c.moveTo(500, 660); c.lineTo(500, lerp(660, 760, a)); }, { lw: 4, stroke: BP.acc }); arrowHead(ctx, 500, lerp(660, 760, a) + 8, Math.PI / 2, 20, BP.acc); mono(ctx, 'compiler', 530, 720, { size: 24, color: BP.acc, weight: 400, alpha: a }); }
    const LINES = ['lw   x1, 0(x10)   00000000000001010010000010000011', 'lw   x2, 4(x10)   00000000010001010010000100000011', 'add  x3, x1, x2   00000000001000001000000110110011', 'sw   x3, 8(x10)   00000000001101010010010000100011'];
    P.lines.forEach((lt, i) => { const k = tw(t, lt, 0.35); if (k <= 0) return; const [op, bits] = [LINES[i].slice(0, 17), LINES[i].slice(18)]; mono(ctx, op, 90, 840 + i * 74, { size: 30, color: BP.line, alpha: k }); mono(ctx, bits, 90, 874 + i * 74, { size: 19, color: i === 2 ? BP.acc : BP.dim, weight: 400, alpha: k }); });
    const u = tw(t, P.count0, P.count1 - P.count0, ease.inOutQuad);
    const pop = t > P.count1 ? Math.exp(-(t - P.count1) * 6) : 0;
    ctx.save(); ctx.translate(500, 1290); ctx.scale(1 + 0.1 * pop, 1 + 0.1 * pop);
    mono(ctx, num(lerp(0, 3e9, u)), 0, 0, { size: 92, color: u >= 1 ? BP.acc : BP.line, align: 'center' });
    ctx.restore();
    mono(ctx, 'instruction steps per second', 500, 1350, { size: 28, color: BP.line, align: 'center' });
  }

  // ======================= 2: fetch (storybook) =======================
  function sceneFetch(ctx, t) {
    const P = S.fetch;
    storybook(ctx);
    // memory: a wooden shelf of numbered drawers
    G.rrect(ctx, 80, 560, 360, 760, 18, { fill: '#C9A27A', seed: 2001, lw: 4.5 });
    const addrs = ['0x10', '0x14', '0x18', '0x1c', '0x20', '0x24'];
    const cur = P.grabs.filter((g) => t >= g).length;
    addrs.forEach((a, i) => { const y = 600 + i * 118; G.rrect(ctx, 110, y, 300, 96, 12, { fill: i === cur - 1 || (i === cur && cur < P.grabs.length) ? '#F2D9B8' : '#EADBC4', seed: 2010 + i, lw: 3 }); mono(ctx, a, 140, y + 58, { size: 26, color: SB.ink }); mono(ctx, ['lw x1', 'lw x2', 'add x3', 'sw x3', 'beq', 'jal'][i], 390, y + 58, { size: 24, color: SB.wood, align: 'right', weight: 400 }); });
    tag(ctx, 'memory (ram)', 260, 1370, { size: 28 });
    chipFace(ctx, 760, 900, 1.25, { happy: t > P.grabs[P.grabs.length - 1] + 0.6 });
    // instruction cards fly from the shelf to the cpu
    P.grabs.forEach((g, i) => { const k = tw(t, g, 0.6); if (k <= 0 || k >= 1) return; const sy = 600 + i * 118 + 48; G.rrect(ctx, lerp(260, 700, k) - 60, lerp(sy, 880, k) - 24 - Math.sin(k * Math.PI) * 80, 120, 48, 10, { fill: '#FFFDF6', seed: 2030 + i, lw: 3 }); });
    tag(ctx, `pc = ${addrs[Math.max(0, Math.min(addrs.length - 1, cur))]}`, 760, 1120, { size: 32, col: SB.red });
    tag(ctx, 'program counter', 760, 1170, { size: 22, alpha: tw(t, P.grabs[0], 0.4) });
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'focus', look: -0.6, lookY: -0.5, armL: 0.3, armR: 0.3, blush: 0.5 });
  }

  // ======================= 3: decode (Swiss print) =======================
  function sceneDecode(ctx, t) {
    const P = S.decode;
    swiss(ctx);
    inter(ctx, 'ADD x3, x1, x2', 70, 600, { size: 76, color: SW.ink, weight: 800 });
    inter(ctx, 'one 32-bit instruction (RISC-V)', 70, 650, { size: 26, color: SW.dim, weight: 400 });
    const bits = '00000000001000001000000110110011';
    const cw = 29, x0 = 76, y0 = 760;
    for (let i = 0; i < 32; i++) {
      const k = tw(t, P.bits + i * 0.02, 0.25); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = SW.ink; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + i * cw, y0, cw - 3, 70);
      inter(ctx, bits[i], x0 + i * cw + (cw - 3) / 2, y0 + 48, { size: 28, color: SW.ink, align: 'center', weight: 700 }); ctx.restore();
    }
    // fields, right to left like the spec: opcode | rd | funct3 | rs1 | rs2 | funct7
    const F = [[0, 7, 'funct7', '0'], [7, 12, 'rs2', 'x2'], [12, 17, 'rs1', 'x1'], [17, 20, 'f3', '0'], [20, 25, 'rd', 'x3'], [25, 32, 'opcode', 'add']];
    F.forEach(([a, b, name, val], i) => {
      const k = tw(t, P.fields[i], 0.35); if (k <= 0) return;
      const xa = x0 + a * cw, xb = x0 + b * cw - 3, hot = name === 'opcode' || name.startsWith('r');
      ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = hot ? SW.red : SW.ink; ctx.fillRect(xa, y0 + 84, xb - xa, 8); ctx.restore();
      inter(ctx, name, (xa + xb) / 2, y0 + 130, { size: 24, color: SW.ink, align: 'center', weight: 700, alpha: k });
      inter(ctx, val, (xa + xb) / 2, y0 + 166, { size: 28, color: hot ? SW.red : SW.dim, align: 'center', weight: 800, alpha: k });
    });
    const r = tw(t, P.result, 0.4);
    if (r > 0) {
      inter(ctx, 'OPERATION', 70, 1110, { size: 24, color: SW.dim, weight: 700, alpha: r }); inter(ctx, 'add', 70, 1180, { size: 64, color: SW.red, weight: 800, alpha: r });
      inter(ctx, 'REGISTERS', 560, 1110, { size: 24, color: SW.dim, weight: 700, alpha: r }); inter(ctx, 'x1 + x2 → x3', 560, 1180, { size: 52, color: SW.ink, weight: 800, alpha: r });
      ctx.save(); ctx.globalAlpha = r; ctx.fillStyle = SW.ink; ctx.fillRect(70, 1230, 870, 3); ctx.restore();
      inter(ctx, 'fig. 3 — decode', 70, 1290, { size: 24, color: SW.dim, weight: 400, alpha: r });
    }
  }

  // ======================= 4: execute (storybook) =======================
  function sceneExec(ctx, t) {
    const P = S.exec;
    storybook(ctx);
    // the ALU: a V-shaped machine
    const alu = [[230, 820], [440, 820], [500, 900], [560, 820], [770, 820], [640, 1080], [360, 1080]];
    G.shape(ctx, alu, { fill: '#D6E8D0', seed: 2101, lw: 5, hatch: { color: 'rgba(59,42,30,0.12)', gap: 10 } });
    mono(ctx, 'alu', 500, 1000, { size: 44, color: SB.ink, align: 'center' });
    const regs = [['x1', 5, 300, 620], ['x2', 7, 700, 620]];
    regs.forEach(([n, v, x, y], i) => { const k = tw(t, P.regs[i], 0.4, ease.outBack); if (k <= 0) return; G.rrect(ctx, x - 90, y - 60, 180, 120, 16, { fill: '#FFFDF6', seed: 2110 + i, lw: 4 }); mono(ctx, n, x - 70, y - 20, { size: 24, color: SB.wood }); mono(ctx, String(v), x, y + 30, { size: 56, color: SB.ink, align: 'center' });
      const d = tw(t, P.feed, 0.6); if (d > 0 && d < 1) G.ellipse(ctx, lerp(x, i ? 600 : 400, d), lerp(y + 60, 840, d), 26, 26, { fill: SB.s2, seed: 2120 + i, lw: 3 }); });
    const out = tw(t, P.out, 0.6, ease.outBack);
    if (out > 0) { const y = lerp(1080, 1230, clamp(out)); G.rrect(ctx, 410, y - 60, 180, 120, 16, { fill: '#F6C6BC', seed: 2130, lw: 4 }); mono(ctx, 'x3', 430, y - 20, { size: 24, color: SB.wood }); mono(ctx, '12', 500, y + 30, { size: 56, color: SB.red, align: 'center' }); }
    if (t > P.stored) tag(ctx, 'result stored in x3', 500, 1390, { size: 28, col: SB.red, alpha: tw(t, P.stored, 0.4) });
    const ok = t > P.out + 0.4;
    Ch.claude(ctx, { x: 150, y: 1460, s: 0.42, eyes: ok ? 'happy' : 'wide', look: 0.6, lookY: -0.5, armL: ok ? 1.3 : 0.3, armR: ok ? 1.3 + 0.3 * Math.sin(t * 9) : 0.3, blush: 0.5, mouth: ok ? 'open' : 'none' });
  }

  // ======================= 5: the clock (macro PCB) =======================
  function sceneClock(ctx, t) {
    const P = S.clockS;
    pcb(ctx);
    // crystal oscillator bottom left, the CPU die in the middle, traces between
    G.rrect && null;
    ctx.save(); ctx.fillStyle = '#C9CED6'; ctx.strokeStyle = PCB.silk; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(150, 1150, 200, 90, 40); ctx.fill(); ctx.stroke(); ctx.restore();
    mono(ctx, 'crystal', 250, 1290, { size: 24, color: PCB.silk, align: 'center' });
    ctx.save(); ctx.fillStyle = '#1A1F24'; ctx.strokeStyle = PCB.silk; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(470, 640, 360, 360, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B323A'; ctx.fillRect(560, 730, 180, 180); ctx.restore();
    for (let i = 0; i < 10; i++) { ctx.fillStyle = PCB.cu; ctx.fillRect(480 + i * 35, 1000, 14, 24); ctx.fillRect(480 + i * 35, 616, 14, 24); ctx.fillRect(446, 650 + i * 35, 24, 14); ctx.fillRect(830, 650 + i * 35, 24, 14); }
    mono(ctx, 'cpu', 650, 830, { size: 34, color: PCB.silk, align: 'center' });
    const trace = [[350, 1195], [420, 1195], [420, 1060], [560, 1060], [560, 1012]];
    ctx.save(); ctx.strokeStyle = PCB.cu; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.beginPath(); trace.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
    const segLen = []; let L = 0; for (let i = 1; i < trace.length; i++) { const d = Math.hypot(trace[i][0] - trace[i - 1][0], trace[i][1] - trace[i - 1][1]); segLen.push(d); L += d; }
    const along = (u) => { let d = u * L; for (let i = 0; i < segLen.length; i++) { if (d <= segLen[i]) { const f = d / segLen[i]; return [lerp(trace[i][0], trace[i + 1][0], f), lerp(trace[i][1], trace[i + 1][1], f)]; } d -= segLen[i]; } return trace[trace.length - 1]; };
    P.ticks.forEach((tk) => { const u = clamp((t - tk) / 0.5); if (u <= 0 || u >= 1) return; const [x, y] = along(u); const g = ctx.createRadialGradient(x, y, 2, x, y, 40); g.addColorStop(0, PCB.cyan); g.addColorStop(1, 'rgba(63,240,216,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80); });
    // die glows a little on every tick
    const glow = P.ticks.reduce((a, tk) => a + Math.max(0, 1 - Math.abs(t - tk - 0.5) / 0.25), 0);
    if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.35 * Math.min(1, glow); ctx.fillStyle = PCB.cyan; ctx.fillRect(560, 730, 180, 180); ctx.restore(); }
    const g = tw(t, P.ghz, 0.4, ease.outBack);
    if (g > 0) { mono(ctx, '3 ghz', 650, 560, { size: 84, color: PCB.cyan, align: 'center', alpha: clamp(g) }); mono(ctx, '3,000,000,000 ticks / second', 650, 600, { size: 24, color: PCB.silk, align: 'center', weight: 400, alpha: clamp(g) }); }
    if (t > P.ns) mono(ctx, '1 tick = 0.33 ns', 650, 1120, { size: 30, color: PCB.silk, align: 'center', alpha: tw(t, P.ns, 0.4) });
    mono(ctx, 'light travels 10 cm per tick', 650, 1380, { size: 24, color: PCB.cuDim.replace('0.45', '0.9'), align: 'center', weight: 400, alpha: tw(t, P.light, 0.4) });
  }

  // ======================= 6: the loop (storybook) =======================
  function sceneLoop(ctx, t) {
    const P = S.loop;
    storybook(ctx);
    const cx = 500, cy = 900, R = 260;
    const st = [['fetch', -Math.PI / 2], ['decode', Math.PI / 6], ['execute', (5 * Math.PI) / 6]];
    G.ellipse(ctx, cx, cy, R, R, { fill: null, seed: 2201, lw: 5 });
    st.forEach(([n, a], i) => { const k = tw(t, P.stations[i], 0.4, ease.outBack); if (k <= 0) return; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; G.rrect(ctx, x - 110 * k, y - 45 * k, 220 * k, 90 * k, 20, { fill: ['#C9D6E0', '#F2D9B8', '#D6E8D0'][i], seed: 2210 + i, lw: 4 }); if (k > 0.8) mono(ctx, n, x, y + 10, { size: 32, color: SB.ink, align: 'center' }); });
    // a token runs round, faster and faster
    if (t > P.spin) { const age = t - P.spin; const ang = -Math.PI / 2 + age * age * 3.2; G.ellipse(ctx, cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 26, 26, { fill: SB.red, seed: 2220, lw: 3 }); }
    chipFace(ctx, cx, cy, 0.8, { happy: true, seed: 3 });
    if (t > P.apps) tag(ctx, 'every app you ever used', 500, 1290, { size: 30, col: SB.red, alpha: tw(t, P.apps, 0.4) });
    if (t > P.next) tag(ctx, 'next: why cache makes computers fast', 500, 560, { size: 26, alpha: tw(t, P.next, 0.4) });
    Ch.claude(ctx, { x: 860, y: 1460, s: 0.42, eyes: 'happy', look: -0.5, armR: t > P.apps ? 1.4 + 0.3 * Math.sin(t * 9) : 0.4, armL: 0.2, blush: 0.6, mouth: 'smile' });
  }

  const DRAW = { code: sceneCode, fetch: sceneFetch, decode: sceneDecode, exec: sceneExec, clock: sceneClock, loop: sceneLoop };
  function drawScene(ctx, sc, t) {
    ctx.save();
    // a slow ease-in-out push-in during each scene
    const z = 1 + 0.025 * io(clamp((t - sc.t0) / (sc.t1 - sc.t0)));
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    DRAW[sc.id](ctx, t);
    ctx.restore();
    chrome2(ctx, sc, t);
  }

  Studio.film({
    async init() {
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Bold.ttf', '700');
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Regular.ttf', '400');
      await Studio.loadFont('Inter', 'engine/fonts/Inter-700.ttf', '700');
      await Studio.loadFont('Inter', 'engine/fonts/Inter-800.ttf', '800');
      await Studio.loadFont('Inter', 'engine/fonts/Inter-400.ttf', '400');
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
      const kd = SCENES[k].kind; return kd === 'story' ? { paper: 0.45, vignette: 0.25, grain: 0.04 } : kd === 'swiss' ? { paper: 0.2, vignette: 0.1, grain: 0.03 } : { paper: 0, vignette: 0.3, grain: 0.03 };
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
    const cols = b.kind === 'story' ? [SB.s1, SB.s2, SB.s3] : b.kind === 'swiss' ? [SW.red, SW.ink, SW.paper] : b.kind === 'pcb' ? [PCB.cyan, PCB.cu, PCB.board2] : [BP.acc, BP.grid, BP.line];
    cols.forEach((c, i) => {
      const e = edge + 14 + i * 16;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(e + slant, -10); ctx.lineTo(e + slant + 14, -10); ctx.lineTo(e + 14, H + 10); ctx.lineTo(e, H + 10); ctx.closePath(); ctx.fill();
    });
  }
})();
