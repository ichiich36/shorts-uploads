// STYLE KIT v2 — "drawn, not assembled" (Ali 09.12.): one light source per scene, gradients on every surface,
// organic wobbly outlines instead of rectangles/ellipses, worn stone edges, textures, cast shadows, atmospheric depth.
// Every function is deterministic (seeded), so frames stay a pure function of t.
(function () {
  const U = globalThis.U, { hash, noise1, clamp, lerp } = U;
  const OL = '#1a1420';

  // ---------- colour ----------
  const rgbOf = (h) => { if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number); const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')},${a})`;
  const mix = (a, b, k) => { const A = rgbOf(a), B = rgbOf(b); return css(A.map((v, i) => v + (B[i] - v) * k)); };
  // light is warm, shadow is cool (never plain black): that alone makes flat colours look painted
  let LIGHT = { warm: '#FFE9B8', cool: '#3B2D52', haze: '#E8C4B0', dir: [-0.75, -0.66], sun: null, back: false, rim: '#FFE7B0' }; // sun upper left
  const setLight = (o) => { LIGHT = Object.assign({}, LIGHT, o); };
  const hi = (c, k = 0.3) => mix(c, LIGHT.warm, k);
  const lo = (c, k = 0.3) => mix(c, LIGHT.cool, k);
  const haze = (c, k) => mix(c, LIGHT.haze, k);
  // outline colour: a dark version of the fill, fading into the haze with distance (no hard black lines far away)
  const ink = (c, depth = 0) => mix(mix(c, OL, 0.82), LIGHT.haze, depth * 0.75);

  // gradient across a box along the light direction: lit corner -> shaded corner
  function litGrad(ctx, x, y, w, h, base, { k1 = 0.32, k2 = 0.38, mid = true } = {}) {
    const [dx, dy] = LIGHT.dir, cx = x + w / 2, cy = y + h / 2, r = (Math.abs(dx) * w + Math.abs(dy) * h) / 2;
    const g = ctx.createLinearGradient(cx + dx * r, cy + dy * r, cx - dx * r, cy - dy * r);
    if (LIGHT.back) { // sun BEHIND the scene: faces towards the camera are in shade, only the edge towards the sun glows
      g.addColorStop(0, hi(base, k1 * 0.8)); g.addColorStop(0.14, lo(base, 0.12)); g.addColorStop(1, lo(base, k2 + 0.15)); return g;
    }
    g.addColorStop(0, hi(base, k1)); if (mid) g.addColorStop(0.45, base); g.addColorStop(1, lo(base, k2));
    return g;
  }
  function vGrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

  // ---------- organic paths ----------
  // Catmull-Rom through points -> smooth bezier path
  function smooth(ctx, pts, closed = true, begin = true) {
    const n = pts.length; if (begin) ctx.beginPath();
    const P = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    ctx.moveTo(P(0)[0], P(0)[1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  // subdivide a polygon and push each point sideways by noise: a straight edge becomes a hand-drawn edge
  function wobble(pts, amp, seed, step = 36, closed = true) {
    const out = [], n = pts.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
      const nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1);
      for (let j = 0; j < k; j++) {
        const u = j / k, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
        const d = (j === 0 ? 0.35 : 1) * amp * (noise1((x + y * 0.7) * 0.02, seed) - 0.5) * 2;
        out.push([x + nx * d, y + ny * d]);
      }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  // a polygon with rounded, slightly uneven corners (every corner its own radius): worn stone, timber, walls
  function roundPoly(ctx, pts, r, seed = 1, begin = true) {
    const n = pts.length; if (begin) ctx.beginPath();
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = mid(pts[n - 1], pts[0]); ctx.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], rr = r * (0.55 + 0.9 * hash(seed, i)); ctx.arcTo(p[0], p[1], q[0], q[1], rr); }
    ctx.closePath();
  }
  // the outline: slightly varying width like a brush (two passes, the second offset)
  function stroke(ctx, lw, col = OL) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col;
    ctx.lineWidth = lw; ctx.stroke();
  }

  // ---------- light & shadow ----------
  // a shadow cast on the ground, falling away from the sun (to the right, long at sunset)
  function cast(ctx, x, y, w, len, a = 0.3, col = null) {
    ctx.save();
    const c = col || LIGHT.cool;
    const g = ctx.createLinearGradient(x, y, x + len + w, y); g.addColorStop(0, css(rgbOf(c), a)); g.addColorStop(1, css(rgbOf(c), 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + len * 0.45, y + 2, w * 0.55 + len * 0.5, Math.max(6, w * 0.12), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = css(rgbOf(c), a * 1.2); ctx.beginPath(); ctx.ellipse(x + w * 0.05, y + 2, w * 0.55, Math.max(4, w * 0.07), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // a shadow that points AWAY from the sun (LIGHT.sun = sun position on screen). Sun low behind the scene -> long shadows
  // falling towards the viewer. x,y = foot point, w = width of the object at the ground, len = length of the shadow
  function longShadow(ctx, x, y, w, len, a = 0.4) {
    const [sx, sy] = LIGHT.sun || [x, y - 500]; let dx = x - sx, dy = y - sy; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const px = -dy, py = dx, ex = x + dx * len, ey = y + dy * len, c = rgbOf(LIGHT.cool);
    ctx.save(); ctx.filter = 'blur(3px)';
    const g = ctx.createLinearGradient(x, y, ex, ey); g.addColorStop(0, css(c, a)); g.addColorStop(0.7, css(c, a * 0.45)); g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + px * w / 2, y + py * w / 2); ctx.quadraticCurveTo(ex + px * w * 0.9, ey + py * w * 0.9, ex, ey); ctx.quadraticCurveTo(ex - px * w * 0.9, ey - py * w * 0.9, x - px * w / 2, y - py * w / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = css(c, a * 1.2); ctx.beginPath(); ctx.ellipse(x, y + 1, w * 0.55, Math.max(4, w * 0.09), 0, 0, Math.PI * 2); ctx.fill(); // contact shadow right under it
    ctx.restore();
  }
  // a bright rim along the edges that face the sun: the shape minus a copy of it shifted away from the light
  function rim(ctx, pathFn, w = 6, col = null, a = 0.9) {
    const [dx, dy] = LIGHT.dir, ox = -dx * w, oy = -dy * w;
    ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip();
    ctx.beginPath(); ctx.rect(-5000, -5000, 10000, 10000); ctx.save(); ctx.translate(ox, oy); pathFn(ctx); ctx.restore();
    ctx.globalAlpha = a; ctx.fillStyle = col || LIGHT.rim || '#FFE7B0'; ctx.fill('evenodd'); ctx.restore();
  }
  // darken a shape for back light (front side away from the sun) + rim. pathFn draws the shape (no beginPath needed)
  function backLit(ctx, pathFn, y0, y1, { a = 0.32, w = 6 } = {}) {
    if (!LIGHT.back) return;
    ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, css(rgbOf(LIGHT.cool), a * 0.4)); g.addColorStop(1, css(rgbOf(LIGHT.cool), a));
    ctx.fillStyle = g; ctx.fillRect(-5000, y0 - 10, 10000, y1 - y0 + 20); ctx.restore();
    rim(ctx, pathFn, w);
  }
  // a cartoon head (circle) that is shaded like everything else: shade side away from the light, rim towards it
  function headShade(ctx, x, y, r, lw = 0) {
    const p = (k) => { k.moveTo(x + r, y); k.arc(x, y, r, 0, Math.PI * 2); };
    const [dx, dy] = LIGHT.dir, c = rgbOf(LIGHT.cool);
    ctx.save(); ctx.beginPath(); p(ctx); ctx.clip();
    const g = ctx.createRadialGradient(x + dx * r * 0.5, y + dy * r * 0.5, r * 0.1, x + dx * r * 0.2, y + dy * r * 0.2, r * 1.5);
    g.addColorStop(0, css(c, LIGHT.back ? 0.1 : 0)); g.addColorStop(0.55, css(c, LIGHT.back ? 0.22 : 0.08)); g.addColorStop(1, css(c, LIGHT.back ? 0.5 : 0.32));
    ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.restore();
    rim(ctx, p, Math.max(2, r * 0.09), null, LIGHT.back ? 0.85 : 0.5);
  }
  // inside a clipped shape: dark band along the bottom/right edge (ambient occlusion / core shadow)
  function innerShade(ctx, x, y, w, h, a = 0.35) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x, y + h * 0.55, x, y + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, LIGHT.cool); ctx.fillStyle = g; ctx.fillRect(x - 5, y, w + 10, h + 5);
    const g2 = ctx.createLinearGradient(x + w * 0.6, 0, x + w, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, LIGHT.cool); ctx.fillStyle = g2; ctx.fillRect(x, y - 5, w + 5, h + 10);
    ctx.restore();
  }

  // ---------- materials ----------
  // a worn stone block: uneven rounded corners, lit top-left, dark rim bottom-right, chips, cracks, speckles
  function stone(ctx, x, y, w, h, { col = '#CFC8B8', seed = 1, lw = 5, depth = 0, cracks = true, moss = 0 } = {}) {
    const j = (i, a) => (hash(seed, i) - 0.5) * a;
    const m = Math.min(w, h);
    const pts = [[x + j(1, m * 0.08), y + j(2, m * 0.08)], [x + w * (0.45 + j(3, 0.2)), y + j(4, m * 0.06)], [x + w + j(5, m * 0.08), y + j(6, m * 0.08)],
      [x + w + j(7, m * 0.06), y + h * (0.5 + j(8, 0.2))], [x + w + j(9, m * 0.08), y + h + j(10, m * 0.06)], [x + w * (0.5 + j(11, 0.2)), y + h + j(12, m * 0.05)], [x + j(13, m * 0.08), y + h + j(14, m * 0.06)], [x + j(15, m * 0.06), y + h * (0.5 + j(16, 0.2))]];
    const base = haze(col, depth);
    roundPoly(ctx, pts, m * 0.22, seed);
    ctx.fillStyle = litGrad(ctx, x, y, w, h, base, { k1: 0.35, k2: 0.3 }); ctx.fill();
    ctx.save(); ctx.clip();
    // lit top face and a shaded underside
    ctx.globalAlpha = 0.55; ctx.fillStyle = hi(base, 0.55); smooth(ctx, wobble([[x - 10, y - 10], [x + w + 10, y - 10], [x + w + 10, y + m * 0.13], [x - 10, y + m * 0.2]], m * 0.04, seed + 3, 20)); ctx.fill();
    ctx.globalAlpha = 1; innerShade(ctx, x, y, w, h, 0.45 * (1 - depth));
    // speckles and pits
    for (let i = 0; i < Math.max(4, (w * h) / 1500); i++) {
      const px = x + hash(seed, i, 1) * w, py = y + hash(seed, i, 2) * h, r = 1.5 + hash(seed, i, 3) * m * 0.03;
      ctx.globalAlpha = 0.18 + 0.2 * hash(seed, i, 4); ctx.fillStyle = i % 3 ? lo(base, 0.5) : hi(base, 0.6);
      ctx.beginPath(); ctx.ellipse(px, py, r * 1.4, r, hash(seed, i, 5) * 3, 0, Math.PI * 2); ctx.fill();
    }
    if (moss) { ctx.globalAlpha = moss; for (let i = 0; i < 3; i++) { ctx.fillStyle = mix('#7F9A4A', base, 0.3); smooth(ctx, wobble([[x + w * (0.1 + 0.3 * i), y + h], [x + w * (0.2 + 0.3 * i), y + h * 0.7], [x + w * (0.35 + 0.3 * i), y + h]], m * 0.1, seed + i, 12)); ctx.fill(); } }
    ctx.restore();
    // cracks: a jagged line from an edge, with a light lip beside it
    if (cracks && m > 30) {
      const n = 1 + (hash(seed, 40) > 0.5 ? 1 : 0);
      for (let c = 0; c < n; c++) {
        let px = x + w * (0.2 + 0.6 * hash(seed, 41, c)), py = y + (c ? h : 0), dirY = c ? -1 : 1; const P = [[px, py]];
        const steps = 3 + Math.floor(hash(seed, 42, c) * 3);
        for (let i = 0; i < steps; i++) { px += (hash(seed, 43, c, i) - 0.5) * m * 0.3; py += dirY * h * (0.08 + 0.1 * hash(seed, 44, c, i)); P.push([px, py]); }
        ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); stroke(ctx, Math.max(1.5, lw * 0.5), lo(base, 0.75));
        ctx.globalAlpha = 0.45; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0] - 2.5, p[1] + 1) : ctx.moveTo(p[0] - 2.5, p[1] + 1))); stroke(ctx, Math.max(1, lw * 0.3), hi(base, 0.7)); ctx.restore();
      }
    }
    // chips knocked out of two corners
    for (let c = 0; c < 2; c++) {
      const cx = hash(seed, 50, c) > 0.5 ? x + w : x, cy = c ? y + h : y, r = m * (0.06 + 0.06 * hash(seed, 51, c));
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = lo(base, 0.5); ctx.beginPath(); ctx.moveTo(cx - r * Math.sign(cx - x - w / 2 || 1) * 1.4, cy); ctx.lineTo(cx - r * 0.3 * Math.sign(cx - x - w / 2 || 1), cy + (c ? -r : r)); ctx.lineTo(cx, cy + (c ? -r * 1.6 : r * 1.6)); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (LIGHT.back) rim(ctx, (k) => roundPoly(k, pts, m * 0.22, seed, false), Math.max(1.5, m * 0.05), null, 0.75);
    roundPoly(ctx, pts, m * 0.22, seed); stroke(ctx, lw * (1 - depth * 0.5), ink(base, depth));
  }

  // grass: a tuft of curved blades, each blade a filled sliver, lit on the left
  function tuft(ctx, x, y, s, seed, col = '#6E9A45', depth = 0) {
    const n = 4 + Math.floor(hash(seed, 1) * 4), base = haze(col, depth);
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0, len = s * (0.6 + 0.6 * hash(seed, i, 2)), lean = u * 1.4 + (hash(seed, i, 3) - 0.5) * 0.6;
      const bx = x + u * s * 0.5, tipx = bx + Math.sin(lean) * len, tipy = y - Math.cos(lean) * len, wb = s * 0.07;
      ctx.beginPath(); ctx.moveTo(bx - wb, y); ctx.quadraticCurveTo(bx + (tipx - bx) * 0.3 - wb, y - len * 0.6, tipx, tipy); ctx.quadraticCurveTo(bx + (tipx - bx) * 0.3 + wb, y - len * 0.6, bx + wb, y); ctx.closePath();
      ctx.fillStyle = u < 0 ? hi(base, 0.25 + 0.2 * hash(seed, i, 4)) : lo(base, 0.15 + 0.25 * hash(seed, i, 4)); ctx.fill();
    }
  }
  // a band of grass along a line: tufts of varying size, never in a grid
  function grassBand(ctx, x0, x1, yAt, s, seed, col, depth = 0, dens = 1) {
    let x = x0, i = 0;
    while (x < x1) { const ss = s * (0.6 + 0.8 * hash(seed, i)); tuft(ctx, x, yAt(x) + 2, ss, seed * 97 + i, mix(col, i % 3 ? col : '#9AA84E', 0.25 * hash(seed, i, 9)), depth); x += s * (0.5 + 1.2 * hash(seed, i, 1)) / dens; i++; }
  }
  // a pebble: lit top-left, shaded bottom-right, contact shadow
  function pebble(ctx, x, y, r, seed, col = '#A39C8E') {
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = LIGHT.cool; ctx.beginPath(); ctx.ellipse(x + r * 0.5, y + r * 0.35, r * 1.3, r * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const pts = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, rr = r * (0.8 + 0.35 * hash(seed, i)); pts.push([x + Math.cos(a) * rr * 1.25, y - r * 0.5 + Math.sin(a) * rr * 0.8]); }
    smooth(ctx, pts); ctx.fillStyle = litGrad(ctx, x - r, y - r * 1.3, r * 2, r * 1.6, col); ctx.fill(); stroke(ctx, Math.max(1.5, r * 0.18), ink(col));
  }

  // a fluffy cloud: a flat-ish bottom and 4-7 bumps of different sizes; light top, darker bottom, soft rim
  function cloud(ctx, x, y, s, seed, { top = '#FFF8EC', bottom = '#C9B3C9', a = 1, lw = 0 } = {}) {
    const n = 4 + Math.floor(hash(seed, 1) * 4), wd = 260 * s * (0.8 + 0.6 * hash(seed, 2));
    const bumps = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), r = s * (38 + 50 * Math.sin(Math.PI * u) * (0.6 + 0.6 * hash(seed, i, 3)) + 12 * hash(seed, i, 4));
      bumps.push([x - wd / 2 + u * wd + (hash(seed, i, 5) - 0.5) * 30 * s, y - r * (0.45 + 0.35 * hash(seed, i, 6)), r]);
    }
    const path = () => { ctx.beginPath(); for (const [bx, by, r] of bumps) { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, Math.PI * 2); } ctx.moveTo(x - wd / 2 - 20 * s, y); ctx.roundRect(x - wd / 2 - 30 * s, y - 40 * s, wd + 60 * s, 46 * s, 23 * s); };
    const ys = Math.min(...bumps.map((b) => b[1] - b[2]));
    ctx.save(); ctx.globalAlpha *= a;
    path(); ctx.fillStyle = vGrad(ctx, ys, y + 6 * s, [[0, top], [0.55, mix(top, bottom, 0.35)], [1, bottom]]); ctx.fill('nonzero');
    // each bump catches light on its upper left
    ctx.save(); path(); ctx.clip('nonzero');
    for (const [bx, by, r] of bumps) { const g = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.45, r * 0.05, bx - r * 0.2, by - r * 0.3, r * 0.95); g.addColorStop(0, css(rgbOf(top), 0.9)); g.addColorStop(1, css(rgbOf(top), 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); }
    // inner creases between bumps
    ctx.globalAlpha = 0.25; ctx.strokeStyle = bottom; ctx.lineWidth = 3 * s; for (let i = 1; i < bumps.length; i++) { const [bx, by, r] = bumps[i]; ctx.beginPath(); ctx.arc(bx, by, r * 0.92, Math.PI * 0.95, Math.PI * 1.35); ctx.stroke(); }
    ctx.restore();
    if (lw) { path(); ctx.lineWidth = lw; ctx.strokeStyle = mix(bottom, OL, 0.25); ctx.stroke(); }
    ctx.restore();
  }

  // a mountain range: noisy ridge, sunny slopes and shaded slopes (facets), haze by depth, soft outline
  function range(ctx, seed, base, amp, col, { depth = 0.5, x0 = -800, x1 = 1900, f = 1 / 380, lw = 3, snow = 0 } = {}) {
    const Y = (x) => base - amp * (0.55 * noise1(x * f, seed) + 0.3 * noise1(x * f * 2.7, seed + 5) + 0.15 * noise1(x * f * 7, seed + 9));
    const c = haze(col, depth), pts = [];
    for (let x = x0; x <= x1; x += 14) pts.push([x, Y(x)]);
    ctx.beginPath(); ctx.moveTo(x0, 4000); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(x1, 4000); ctx.closePath();
    ctx.fillStyle = vGrad(ctx, base - amp, base + 500, [[0, hi(c, 0.2)], [1, mix(c, LIGHT.haze, 0.35)]]); ctx.fill();
    ctx.save(); ctx.clip();
    // facets facing away from the sun (ridge going down to the right) get a cool shade that fades downwards
    ctx.globalAlpha = 0.38 * (1 - depth * 0.5);
    for (let i = 1; i < pts.length; i++) {
      const [xa, ya] = pts[i - 1], [xb, yb] = pts[i]; if (yb <= ya) continue;
      const g = ctx.createLinearGradient(0, ya, 0, ya + amp * 1.4); g.addColorStop(0, lo(c, 0.55)); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.lineTo(xb - amp * 0.25, yb + amp * 1.4); ctx.lineTo(xa - amp * 0.25, ya + amp * 1.4); ctx.closePath(); ctx.fill();
    }
    // gullies: a few soft vertical strokes
    ctx.globalAlpha = 0.18 * (1 - depth);
    for (let i = 0; i < 14; i++) { const x = x0 + hash(seed, i, 7) * (x1 - x0), y = Y(x); ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x + 20, y + amp * 0.4, x + 6, y + amp * (0.6 + 0.4 * hash(seed, i, 8))); stroke(ctx, 4, lo(c, 0.6)); }
    if (snow) { ctx.globalAlpha = snow; for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; if (y < base - amp * 0.72) { ctx.fillStyle = '#FFF6EE'; ctx.beginPath(); ctx.ellipse(x, y + 8, 14, 10, 0, 0, Math.PI * 2); ctx.fill(); } } }
    ctx.restore();
    if (lw) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); stroke(ctx, lw, ink(c, depth)); }
    return Y;
  }

  // a bushy tree / shrub clump on a slope: overlapping blobs, lit upper left
  // a shrub: 3-9 lumps of different sizes, squashed and leaning, shaded away from the sun, rim towards it, leafy edge
  function bush(ctx, x, y, s, seed, col = '#4F7A3A', depth = 0) {
    const c = haze(col, depth), n = 3 + Math.floor(hash(seed, 1) * 7), wide = 0.8 + hash(seed, 9) * 1.4;
    const B = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0; const r = s * (0.25 + 0.4 * hash(seed, i, 4)) * (1 - Math.abs(u) * 0.6); B.push([x + u * s * wide + (hash(seed, i, 2) - 0.5) * s * 0.4, y - r * 0.8 - s * 0.45 * hash(seed, i, 3) * (1 - Math.abs(u)), r, 0.75 + 0.35 * hash(seed, i, 5)]); }
    const P = (k) => { for (const [bx, by, r, q] of B) { k.moveTo(bx + r, by); k.ellipse(bx, by, r, r * q, 0, 0, Math.PI * 2); } };
    const bb = [x - s * wide, y - s * 1.3, s * 2 * wide, s * 1.3];
    ctx.beginPath(); P(ctx); ctx.fillStyle = litGrad(ctx, ...bb, c, { k1: 0.3, k2: 0.55 }); ctx.fill();
    ctx.save(); ctx.beginPath(); P(ctx); ctx.clip();
    for (const [bx, by, r] of B) { ctx.globalAlpha = 0.35; ctx.fillStyle = lo(c, 0.5); ctx.beginPath(); ctx.ellipse(bx + r * 0.35, by + r * 0.4, r * 0.7, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 0.5; for (let i = 0; i < n * 3; i++) { const [bx, by, r] = B[i % n]; const a = hash(seed, i, 7) * Math.PI * 2; ctx.fillStyle = i % 2 ? hi(c, 0.35) : lo(c, 0.35); ctx.beginPath(); ctx.ellipse(bx + Math.cos(a) * r * 0.55, by + Math.sin(a) * r * 0.5, r * 0.16, r * 0.1, a, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    // rim per lump (a single path of overlapping lumps would XOR into rings)
    for (const [bx, by, r, q] of B) rim(ctx, (k) => { k.moveTo(bx + r, by); k.ellipse(bx, by, r, r * q, 0, 0, Math.PI * 2); }, Math.max(1.2, r * 0.12), null, 0.4 * (1 - depth * 0.5));
  }
  // a clump: several shrubs of very different sizes growing into each other
  function clump(ctx, x, y, s, seed, col, depth = 0) {
    const n = 1 + Math.floor(hash(seed, 11) * 4);
    const L = []; for (let i = 0; i < n; i++) L.push([x + (hash(seed, i, 12) - 0.5) * s * 2.2, y + (hash(seed, i, 13) - 0.5) * s * 0.5, s * (0.45 + 0.8 * hash(seed, i, 14))]);
    L.sort((a, b) => a[1] - b[1]); for (let i = 0; i < n; i++) bush(ctx, L[i][0], L[i][1], L[i][2], seed * 17 + i, mix(col, i % 2 ? '#6B8A3A' : '#3E6A34', 0.3 * hash(seed, i, 15)), depth);
  }

  globalThis.ST = { OL, mix, hi, lo, haze, ink, css, rgbOf, litGrad, vGrad, smooth, wobble, roundPoly, stroke, cast, longShadow, rim, backLit, headShade, clump, innerShade, stone, tuft, grassBand, pebble, cloud, range, bush, setLight, get LIGHT() { return LIGHT; } };
})();
