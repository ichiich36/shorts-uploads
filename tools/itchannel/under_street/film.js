// THE FILM: "Under your street" — a cube of London street lifted out of the city and split into floating strata.
// Isometric cutaway, hand-drawn editorial style: cream paper, thin dark ink outlines, flat fills, watercolour grain.
// Every visual is a pure function of t; events come from score.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { EV } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const io = ease.inOutCubic;
  const tw = (t, t0, dur, e = io) => { const u = clamp((t - t0) / dur); return u <= 0 ? 0 : u >= 1 ? 1 : e(u); };

  // ---------- palette (from the brief) ----------
  const C = { paper: '#f5efe1', brick: '#c0574a', sand: '#e3cb8e', slate: '#8d99a4', moss: '#7fa08b', ink: '#2b2622',
    clay: '#9aa7b2', clayBand: '#7f8e9b', asphalt: '#6b7178', paving: '#e9dfc8', concrete: '#c9c0ad', gas: '#e08a3c', water: '#5b86b0', red: '#c8463a', cream: '#fbf7ec' };
  const SERIF = 'DM Serif Display', HAND = 'Patrick Hand';

  // ---------- isometric projection ----------
  const s = 330, cx = 705, cy = 1105;
  const P = (x, y, z) => [cx + (x - y) * 0.866 * s, cy + (x + y) * 0.5 * s - z * s];
  // face maps: (u, v) -> screen. top: u along x, v along y. left (y = 1): u along x, v down. right (x = 1): u from y = 1 to y = 0, v down.
  const fTop = (z) => (u, v) => P(u, v, z);
  const fL = (zt) => (u, v) => P(u, 1, zt - v);
  const fR = (zt) => (u, v) => P(1, 1 - u, zt - v);
  const mapPts = (f, pts) => pts.map(([u, v]) => f(u, v));
  const rectF = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const circF = (u, v, r, n = 28, rv = r) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * Math.PI * 2), v + rv * Math.sin((i / n) * Math.PI * 2)]);
  const shapeF = (ctx, f, corners, o) => G.shape(ctx, G.polyPts(mapPts(f, corners), 16), { lw: 2.6, amp: 0.9, ...o });
  const curveF = (ctx, f, pts, o) => G.shape(ctx, mapPts(f, pts), { lw: 2.4, amp: 0.8, ...o });
  const lineF = (ctx, f, pts, o = {}) => G.line(ctx, mapPts(f, pts), { lw: 1.8, amp: 0.6, color: C.ink, ...o });

  // ---------- the strata (bottom to top) ----------
  const LAYERS = [
    { id: 'clay', h: 0.3, col: C.clay },
    { id: 'tube', h: 0.36, col: C.slate },
    { id: 'sewer', h: 0.28, col: C.brick },
    { id: 'sand', h: 0.22, col: C.sand },
    { id: 'street', h: 0.1, col: C.concrete },
  ];
  const GAP = 0.11, Z0 = 1.0; // gap between floating strata; ground level of the surrounding city
  const NOTES = {
    street: ['STREET', 'asphalt + paving'],
    sand: ['SUB-BASE', 'gas + water mains, ~1 m'],
    sewer: ['SEWERS', 'Victorian brick, 1860s'],
    tube: ['THE TUBE', 'twin bores, 20-60 m'],
    clay: ['LONDON CLAY', '~50 million years old'],
  };

  // where each layer sits at time t
  function stack(t) {
    const lift = lerp(Z0 - 1.26, 0, tw(t, EV.lift[0], EV.lift[1] - EV.lift[0]));
    const sp = tw(t, EV.split[0], EV.split[1] - EV.split[0], ease.inOutQuart);
    let z = lift; const out = {};
    LAYERS.forEach((L, i) => {
      const f = EV.focus[L.id];
      const bob = f ? 0.035 * Math.sin(Math.PI * clamp((t - f[0]) / 0.9)) * (t < f[0] + 0.9 ? 1 : 0) : 0;
      out[L.id] = { ...L, z0: z + bob, z1: z + L.h + bob, active: f && t >= f[0] && t < f[1] };
      z += L.h + GAP * sp;
    });
    return out;
  }

  // ---------- one stratum: top, left and right faces, then what the cut reveals ----------
  function box(ctx, L, t) {
    const { z0, z1, col } = L, h = z1 - z0, lw = L.active ? 3.4 : 2.6;
    const top = fTop(z1), lf = fL(z1), rf = fR(z1);
    shapeF(ctx, top, rectF(0, 0, 1, 1), { fill: G.tint(col, 0.12), lw, seed: 11 });
    shapeF(ctx, lf, rectF(0, 0, 1, h), { fill: col, lw, seed: 12 });
    shapeF(ctx, rf, rectF(0, 0, 1, h), { fill: G.tint(col, -0.12), lw, seed: 13, hatch: { color: 'rgba(43,38,34,0.10)', gap: 10, lw: 1.3 } });
    CONTENT[L.id](ctx, L, t, lf, rf, top, h);
  }
  // mortar / bands as plain fine lines (fast), clipped to the face
  function faceLines(ctx, f, h, rows, cols, color, lw = 1.2) {
    ctx.save(); ctx.beginPath(); mapPts(f, rectF(0, 0, 1, h)).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
    for (const v of rows) { const a = f(0, v), b = f(1, v); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    for (const [u, v0, v1] of cols) { const a = f(u, v0), b = f(u, v1); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    ctx.stroke(); ctx.restore();
  }
  const dots = (ctx, f, h, n, seed, color, r = 2.2) => { ctx.fillStyle = color; for (let i = 0; i < n; i++) { const [x, y] = f(G.rnd(seed, i), 0.02 + G.rnd(seed, i + 99) * (h - 0.04)); ctx.beginPath(); ctx.arc(x, y, r * (0.6 + G.rnd(seed, i + 7)), 0, Math.PI * 2); ctx.fill(); } };

  const CONTENT = {
    clay(ctx, L, t, lf, rf, top, h) {
      // fine stratification bands
      for (const f of [lf, rf]) {
        faceLines(ctx, f, h, Array.from({ length: 9 }, (_, i) => 0.03 + i * 0.03), [], 'rgba(60,72,84,0.35)', 1.1);
        faceLines(ctx, f, h, [0.1, 0.2], [], 'rgba(60,72,84,0.5)', 2.2);
        dots(ctx, f, h, 14, f === lf ? 3 : 4, 'rgba(60,72,84,0.35)', 2);
      }
      // a fossil shell (London clay is full of them)
      curveF(ctx, lf, circF(0.72, 0.16, 0.025, 14), { fill: G.tint(C.clay, 0.25), lw: 1.6, seed: 31 });
    },
    tube(ctx, L, t, lf, rf, top, h) {
      dots(ctx, lf, h, 18, 5, 'rgba(50,58,66,0.3)'); dots(ctx, rf, h, 12, 6, 'rgba(50,58,66,0.3)');
      // twin circular bores (on the right face) with segmental lining
      const bores = [[0.3, 0.18], [0.7, 0.18]], r = 0.12;
      bores.forEach(([u, v], k) => {
        curveF(ctx, rf, circF(u, v, r + 0.022, 36), { fill: G.tint(C.slate, -0.3), lw: 2.6, seed: 40 + k });
        curveF(ctx, rf, circF(u, v, r, 36), { fill: '#3c444c', lw: 2, seed: 42 + k });
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; lineF(ctx, rf, [[u + Math.cos(a) * r, v + Math.sin(a) * r], [u + Math.cos(a) * (r + 0.022), v + Math.sin(a) * (r + 0.022)]], { lw: 1.4 }); }
        lineF(ctx, rf, [[u - r * 0.75, v + r * 0.62], [u + r * 0.75, v + r * 0.62]], { lw: 2, color: '#9aa3ab' }); // track bed
      });
      // the red train comes toward us down the right bore: headlights first, then the cab front
      const [t0, t1] = EV.train, [u, v] = bores[1];
      if (t > t0) {
        const a = tw(t, t0, 1.2), k = tw(t, t0 + 0.9, 1.0, ease.outCubic);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const du of [-0.04, 0.04]) { const [x, y] = rf(u + du * (0.4 + 0.6 * k), v + 0.05); const g = ctx.createRadialGradient(x, y, 0, x, y, 40 * a); g.addColorStop(0, `rgba(255,240,200,${0.8 * a})`); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40 * a + 1, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        if (k > 0) {
          const sc = lerp(0.35, 1, k), wv = 0.085 * sc, hv = 0.1 * sc;
          shapeF(ctx, rf, [[u - wv, v + 0.07 - hv], [u + wv, v + 0.07 - hv], [u + wv, v + 0.07 + hv * 0.55], [u - wv, v + 0.07 + hv * 0.55]], { fill: C.red, lw: 2.2, seed: 50 });
          shapeF(ctx, rf, rectF(u - wv * 0.75, v + 0.07 - hv * 0.8, u + wv * 0.75, v + 0.07 - hv * 0.2), { fill: '#e9e3d3', lw: 1.6, seed: 51 }); // windscreen
          for (const du of [-0.6, 0.6]) curveF(ctx, rf, circF(u + du * wv, v + 0.07 + hv * 0.25, 0.012 * sc, 10), { fill: '#fff4c8', lw: 1.2, seed: 52 });
        }
      }
      // the bore on the left face runs the other way: a cross-passage (refuge) with a little lamp
      curveF(ctx, lf, circF(0.5, 0.2, 0.06, 24), { fill: '#3c444c', lw: 2, seed: 44 });
      const [lx, ly] = lf(0.5, 0.17); ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill();
    },
    sewer(ctx, L, t, lf, rf, top, h) {
      // brick coursing
      for (const [f, sd] of [[lf, 0], [rf, 1]]) {
        const rows = Array.from({ length: 7 }, (_, i) => 0.035 + i * 0.035), cols = [];
        rows.concat([h]).forEach((v, i) => { for (let u = (i % 2) * 0.035; u < 1; u += 0.07) cols.push([u, v - 0.035, v]); });
        faceLines(ctx, f, h, rows, cols, sd ? 'rgba(251,247,236,0.33)' : 'rgba(251,247,236,0.4)', 1.1);
      }
      // egg-shaped Victorian sewer (right face) with the flowing channel
      const eu = 0.5, ev = 0.14, egg = (k) => Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2, sy = Math.sin(a); return [eu + Math.cos(a) * 0.11 * k * (sy > 0 ? 1 - 0.45 * sy : 1), ev + sy * 0.11 * k * (sy > 0 ? 1.05 : 0.85)]; });
      curveF(ctx, rf, egg(1.25), { fill: G.tint(C.brick, -0.25), lw: 2.4, seed: 60 });
      curveF(ctx, rf, egg(1), { fill: '#3a2c28', lw: 2, seed: 61 });
      // channel water: a flat pool in the invert with drifting ripple lines
      const wl = ev + 0.06;
      ctx.save(); ctx.beginPath(); mapPts(rf, egg(1)).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
      const wpts = mapPts(rf, [[eu - 0.2, wl], [eu + 0.2, wl], [eu + 0.2, ev + 0.2], [eu - 0.2, ev + 0.2]]);
      ctx.fillStyle = '#6f7d6a'; ctx.beginPath(); wpts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
      ctx.strokeStyle = 'rgba(251,247,236,0.7)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) { const ph = (t * 0.06 + k * 0.25) % 1, uu = eu - 0.09 + ph * 0.18, vv = wl + 0.012 + (k % 2) * 0.014; const a = rf(uu, vv), b = rf(uu + 0.03, vv); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.restore();
      // round brick chamber (left face) with ladder rungs
      curveF(ctx, lf, circF(0.3, 0.14, 0.105, 32), { fill: G.tint(C.brick, -0.25), lw: 2.4, seed: 62 });
      curveF(ctx, lf, circF(0.3, 0.14, 0.08, 32), { fill: '#3a2c28', lw: 2, seed: 63 });
      for (let i = 0; i < 4; i++) lineF(ctx, lf, [[0.27, 0.085 + i * 0.033], [0.33, 0.085 + i * 0.033]], { color: '#b9b0a0', lw: 2 });
      // and the sewer continues as a smaller pipe on the left face
      curveF(ctx, lf, circF(0.72, 0.16, 0.05, 20), { fill: '#3a2c28', lw: 2, seed: 64 });
    },
    sand(ctx, L, t, lf, rf, top, h) {
      dots(ctx, lf, h, 30, 7, 'rgba(120,90,40,0.35)'); dots(ctx, rf, h, 24, 8, 'rgba(120,90,40,0.35)');
      const pipe = (f, u, v, r, col, seed) => { curveF(ctx, f, circF(u, v, r, 24), { fill: col, lw: 2.2, seed }); curveF(ctx, f, circF(u, v, r * 0.55, 18), { fill: G.tint(col, -0.35), lw: 1.4, seed: seed + 1 }); };
      pipe(lf, 0.3, 0.1, 0.045, C.gas, 70); pipe(lf, 0.62, 0.12, 0.06, C.water, 72); pipe(lf, 0.85, 0.08, 0.025, C.water, 74);
      pipe(rf, 0.35, 0.11, 0.055, C.water, 76); pipe(rf, 0.72, 0.09, 0.04, C.gas, 78);
    },
    street(ctx, L, t, lf, rf, top, h) {
      // faces: a dark asphalt skin over concrete
      for (const f of [lf, rf]) shapeF(ctx, f, rectF(0, 0, 1, 0.03), { fill: C.asphalt, lw: 1.6, seed: f === lf ? 80 : 81 });
      // road surface: pavements front and back, kerbs, centre line, zebra crossing
      shapeF(ctx, top, rectF(0, 0, 1, 0.2), { fill: C.paving, lw: 2, seed: 82 });
      shapeF(ctx, top, rectF(0, 0.8, 1, 1), { fill: C.paving, lw: 2, seed: 83 });
      shapeF(ctx, top, rectF(0, 0.2, 1, 0.8), { fill: C.asphalt, lw: 2, seed: 84 });
      for (let u = 0.1; u < 1; u += 0.1) { lineF(ctx, top, [[u, 0.02], [u, 0.18]], { lw: 1, color: 'rgba(43,38,34,0.35)' }); lineF(ctx, top, [[u, 0.82], [u, 0.98]], { lw: 1, color: 'rgba(43,38,34,0.35)' }); }
      for (let u = 0.02; u < 0.5; u += 0.1) lineF(ctx, top, [[u, 0.5], [u + 0.05, 0.5]], { lw: 3, color: C.cream, amp: 0.3 });
      for (let u = 0.76; u < 1; u += 0.1) lineF(ctx, top, [[u, 0.5], [u + 0.05, 0.5]], { lw: 3, color: C.cream, amp: 0.3 });
      for (let k = 0; k < 6; k++) shapeF(ctx, top, rectF(0.56, 0.23 + k * 0.1, 0.7, 0.28 + k * 0.1), { fill: C.cream, lw: 1.2, seed: 85 + k, stroke: 'rgba(43,38,34,0.5)' });
      // zig-zag approach lines (London zebra markings)
      for (const u0 of [0.46, 0.74]) lineF(ctx, top, Array.from({ length: 7 }, (_, i) => [u0 + (i % 2) * 0.03, 0.22 + i * 0.045]), { lw: 2, color: C.cream, amp: 0.3 });
    },
  };

  // ---------- things standing on the street (depth-sorted) ----------
  function figure(ctx, x, y, col, seed, walk = 0) {
    const sw = Math.sin(walk) * 5;
    G.line(ctx, [[x - 3, y - 20], [x - 4 - sw, y]], { lw: 3, color: C.ink, amp: 0.3, seed });
    G.line(ctx, [[x + 3, y - 20], [x + 4 + sw, y]], { lw: 3, color: C.ink, amp: 0.3, seed: seed + 1 });
    G.rrect(ctx, x - 7, y - 44, 14, 26, 6, { fill: col, lw: 2, amp: 0.4, seed: seed + 2 });
    G.ellipse(ctx, x, y - 52, 6.5, 6.5, { fill: '#e8cdb0', lw: 2, amp: 0.3, seed: seed + 3 });
  }
  function cone(ctx, x, y, seed) {
    G.poly(ctx, [[x - 10, y], [x, y - 30], [x + 10, y]], { fill: C.gas, lw: 2, amp: 0.4, seed });
    G.poly(ctx, [[x - 6, y - 12], [x - 3.5, y - 19], [x + 3.5, y - 19], [x + 6, y - 12]], { fill: C.cream, lw: 1.2, amp: 0.2, seed: seed + 1 });
    G.rrect(ctx, x - 13, y - 3, 26, 6, 2, { fill: G.tint(C.gas, -0.2), lw: 1.6, amp: 0.3, seed: seed + 2 });
  }
  function isoBox(ctx, x0, x1, y0, y1, z0, z1, col, seed) {
    G.shape(ctx, G.polyPts([P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], 12), { fill: col, lw: 2, amp: 0.5, seed });
    G.shape(ctx, G.polyPts([P(x1, y1, z1), P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0)], 12), { fill: G.tint(col, -0.15), lw: 2, amp: 0.5, seed: seed + 1 });
    G.shape(ctx, G.polyPts([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], 12), { fill: G.tint(col, 0.15), lw: 2, amp: 0.5, seed: seed + 2 });
  }
  function streetLife(ctx, z, t) {
    const items = [];
    // street lamp (back pavement)
    items.push([0.08 + 0.1, () => { const [x, y] = P(0.08, 0.1, z), top = y - 0.45 * s; G.line(ctx, [[x, y], [x, top]], { lw: 4, color: C.ink, amp: 0.3 }); G.line(ctx, [[x, top], [x + 22, top + 6]], { lw: 3, color: C.ink, amp: 0.3 }); G.poly(ctx, [[x + 14, top + 4], [x + 34, top + 10], [x + 30, top + 18], [x + 12, top + 12]], { fill: '#f3e3a8', lw: 2, amp: 0.3, seed: 90 }); }]);
    // tree (back pavement)
    items.push([0.86 + 0.1, () => { const [x, y] = P(0.86, 0.1, z); G.line(ctx, [[x, y], [x, y - 60]], { lw: 6, color: '#6d5240', amp: 0.4 }); G.shape(ctx, G.ellPts(x, y - 100, 52, 48), { fill: C.moss, lw: 2.4, amp: 2.2, seed: 91 }); G.shape(ctx, G.ellPts(x - 14, y - 112, 24, 20), { fill: G.tint(C.moss, 0.18), lw: 0, amp: 1.5, seed: 92, stroke: null }); }]);
    // belisha beacons at the zebra
    for (const yy of [0.12, 0.88]) items.push([0.53 + yy, () => {
      const [x, y] = P(0.53, yy, z), top = y - 0.3 * s;
      for (let k = 0; k < 5; k++) G.line(ctx, [[x, y - (k / 5) * (y - top)], [x, y - ((k + 1) / 5) * (y - top)]], { lw: 5, color: k % 2 ? C.cream : C.ink, amp: 0.1 });
      const on = Math.floor(t * 1.4) % 2 === 0;
      G.ellipse(ctx, x, top - 9, 11, 11, { fill: on ? '#f0a24a' : '#c9884a', lw: 2, amp: 0.3, seed: 93 });
    }]);
    // small red car waiting at the crossing
    items.push([0.35 + 0.64, () => { isoBox(ctx, 0.22, 0.44, 0.56, 0.72, z, z + 0.06, C.red, 94); isoBox(ctx, 0.27, 0.38, 0.58, 0.7, z + 0.06, z + 0.11, '#d9d4c6', 97);
      for (const [xx, yy] of [[0.26, 0.72], [0.4, 0.72]]) { const [x, y] = P(xx, yy, z + 0.012); G.ellipse(ctx, x, y, 9, 9, { fill: C.ink, lw: 1, amp: 0.2, seed: 98 }); } }]);
    // cones around a patch of roadworks
    [[0.84, 0.3], [0.9, 0.36], [0.96, 0.42]].forEach(([xx, yy], i) => items.push([xx + yy, () => { const [x, y] = P(xx, yy, z); cone(ctx, x, y, 100 + i * 3); }]));
    // pedestrians: two crossing on the zebra, two on the pavements
    const walkers = [{ x: 0.6, y0: 0.9, y1: 0.12, per: 9, off: 0, col: C.moss }, { x: 0.66, y0: 0.12, y1: 0.9, per: 10, off: 4, col: C.slate }];
    walkers.forEach((w, i) => { const u = ((t + w.off) / w.per) % 1, yy = lerp(w.y0, w.y1, u); items.push([w.x + yy, () => { const [x, y] = P(w.x, yy, z); figure(ctx, x, y, w.col, 110 + i * 5, t * 9 + i); }]); });
    items.push([0.3 + 0.9, () => { const [x, y] = P(0.3, 0.9, z); figure(ctx, x, y, C.brick, 120, 0); }]);
    items.push([0.2 + 0.12, () => { const [x, y] = P(0.2, 0.12, z); figure(ctx, x, y, '#5b6d84', 125, 0); }]);
    items.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  }

  // ---------- the surrounding city the block is lifted out of ----------
  // drawn in two halves: the part behind the block (before it) and the part in front (after it, hiding the buried faces)
  const BACK = [[-1.2, -1.2], [1, -1.2], [1, 0], [0, 0], [0, 1], [-1.2, 1]], FRONT = [[1, -1.2], [2.8, -1.2], [2.8, 2.8], [-1.2, 2.8], [-1.2, 1], [1, 1]];
  function city(ctx, t, part) {
    const a = 1 - tw(t, EV.lift[0] + 0.6, 1.8);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const reg = (part === 'back' ? BACK : FRONT).map(([x, y]) => P(x, y, Z0)), hole = [P(0, 0, Z0), P(1, 0, Z0), P(1, 1, Z0), P(0, 1, Z0)];
    ctx.beginPath(); reg.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.clip();
    // the road and pavements continue into the city
    const strip = (y0, y1, col) => { for (const [x0, x1] of [[-1.2, 0], [1, 2.8]]) G.shape(ctx, G.polyPts([P(x0, y0, Z0), P(x1, y0, Z0), P(x1, y1, Z0), P(x0, y1, Z0)], 30), { fill: col, lw: 1.6, amp: 0.8, seed: 140 + y0 * 10 }); };
    strip(0.2, 0.8, G.tint(C.asphalt, 0.45)); strip(0, 0.2, C.paving); strip(0.8, 1, C.paving);
    // neighbouring building footprints
    for (const [x0, y0] of [[-1.1, -1.1], [0.1, -1.1], [1.2, -1.1], [-1.1, 1.1], [0.1, 1.1], [1.2, 1.1]]) G.shape(ctx, G.polyPts([P(x0, y0, Z0), P(x0 + 0.85, y0, Z0), P(x0 + 0.85, y0 + 0.85, Z0), P(x0, y0 + 0.85, Z0)], 30), { fill: G.tint(C.sand, 0.55), lw: 1.6, amp: 0.8, seed: 150 + x0 * 10 + y0 });
    // dashed outline of the hole
    ctx.setLineDash([10, 8]); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); hole.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }

  // ---------- notes on the left: dotted leader lines + handwritten labels that write in ----------
  function notes(ctx, t, st) {
    for (const L of LAYERS) {
      const f = EV.focus[L.id]; if (t < f[0]) continue;
      const lay = st[L.id], anchor = P(0.1, 1, (lay.z0 + lay.z1) / 2), ax = anchor[0], ay = anchor[1];
      const ty = ay, tx = 60, endX = 360;
      const u = tw(t, f[0], 0.5), w = tw(t, f[0] + 0.25, 0.8, ease.linear), dim = t >= f[1] ? 0.72 : 1;
      ctx.save(); ctx.globalAlpha = dim;
      // leader: dotted from the text to the layer, ending in a small dot
      ctx.fillStyle = C.ink;
      const n = 16; for (let i = 0; i <= n * u; i++) { const x = lerp(endX, ax, i / n), y = lerp(ty - 10, ay, i / n); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
      if (u >= 1) { ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2); ctx.fill(); }
      // label + detail, written left to right
      ctx.save(); ctx.beginPath(); ctx.rect(tx - 4, ty - 70, (endX - tx + 30) * w, 120); ctx.clip();
      G.text(ctx, NOTES[L.id][0], tx, ty - 12, { size: 44, fam: HAND, weight: 400, color: L.id === 'sewer' ? G.tint(C.brick, -0.25) : C.ink, boil: 0 });
      G.text(ctx, NOTES[L.id][1], tx, ty + 24, { size: 30, fam: HAND, weight: 400, color: 'rgba(43,38,34,0.85)', boil: 0 });
      ctx.restore();
      ctx.restore();
    }
  }

  function title(ctx, t) {
    const [t0, d] = EV.title, u = tw(t, t0, d, ease.linear);
    if (u <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 150, 70 + 960 * u, 230); ctx.clip();
    G.text(ctx, 'Under your street', 60, 300, { size: 112, fam: SERIF, weight: 400, color: C.ink, boil: 0 });
    ctx.restore();
    const k = tw(t, t0 + d * 0.8, 0.5);
    if (k > 0) G.line(ctx, [[62, 330], [62 + 300 * k, 330]], { lw: 5, color: C.brick, amp: 0.8, seed: 160 });
    const c = tw(t, EV.caption, 1.0, ease.linear);
    if (c > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 1440, 70 + 700 * c, 80); ctx.clip(); G.text(ctx, 'London figures, not to scale.', 60, 1495, { size: 40, fam: SERIF, weight: 400, color: 'rgba(43,38,34,0.85)', boil: 0 }); ctx.restore(); }
  }

  // ---------- the frame ----------
  Studio.film({
    async init() {
      await Studio.loadFont(SERIF, 'assets/DMSerifDisplay-Regular.ttf', '400');
      await Studio.loadFont(HAND, 'engine/fonts/PatrickHand-Regular.ttf', '400');
      G.setStyle('paper', { amp: 0.8, second: false });
      G.C.ink = C.ink;
    },
    draw(ctx, t) {
      ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
      const st = stack(t);
      // soft shadow of the block on the paper
      const zb = st.clay.z0, sh = [P(0, 0, zb - 0.25), P(1, 0, zb - 0.25), P(1, 1, zb - 0.25), P(0, 1, zb - 0.25)];
      ctx.save(); ctx.globalAlpha = 0.12 * tw(t, EV.lift[0] + 0.5, 1.5); ctx.fillStyle = '#6b6152'; ctx.filter = 'blur(14px)'; ctx.beginPath(); sh.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); ctx.restore();
      city(ctx, t, 'back');
      for (const L of LAYERS) box(ctx, st[L.id], t);
      city(ctx, t, 'front');
      streetLife(ctx, st.street.z1, t);
      notes(ctx, t, st);
      title(ctx, t);
    },
    post: { paper: 0.38, vignette: 0.12, grain: 0.035 },
    fadeOut: 1.0,
  });
})();
