// LOOK 3 for "How Your Body Works": painted light, textures and living tissue on top of the fixed two-look design
// (navy "tech" scenes, cream "story" scenes). Everything is a pure function of its arguments, light comes from the upper left.
//   L.solid   any shape with volume: gradient, texture, shaded edge, lit edge, optional ink outline and drop shadow
//   L.limb    a round, lit limb between two points          L.fur     a body of capsules covered in real strands
//   L.skin    the skin cutaway (hairs, follicles, muscles)  L.layer   a cached painted background (blur = depth of field)
//   L.rays / L.dust / L.glow / L.snow                        light and air
//   L.tag     a label with a leader line, never under 32 px
(function () {
  const U = globalThis.U, G = globalThis.G;
  const { clamp, lerp, ease } = U;
  const H = U.hash, TAU = Math.PI * 2;
  const L = {};
  const MONO = 'JetBrains Mono';

  // ---------- colour ----------
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  L.mix = (a, b, k) => { const A = rgb(a), B = rgb(b), u = clamp(k); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join(''); };
  L.a = (c, al) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${al})`; };

  // ---------- tiling textures: black and white with alpha, so they darken and lighten whatever is below ----------
  const T = 512, TEX = {};
  const noise = (seed, nx, ny) => { // tiling value noise with nx * ny cells
    const g = new Float32Array(nx * ny); for (let i = 0; i < g.length; i++) g[i] = H(seed, i) * 2 - 1;
    return (x, y) => {
      const fx = (x / T) * nx, fy = (y / T) * ny, x0 = Math.floor(fx), y0 = Math.floor(fy);
      const s = (v) => v * v * (3 - 2 * v), u = s(fx - x0), v = s(fy - y0);
      const at = (i, j) => g[(((j % ny) + ny) % ny) * nx + (((i % nx) + nx) % nx)];
      return lerp(lerp(at(x0, y0), at(x0 + 1, y0), u), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), u), v);
    };
  };
  const MAKERS = {
    grain: () => { const a = noise(1, 256, 256), b = noise(2, 128, 128); return (x, y) => a(x, y) * 0.6 + b(x, y) * 0.4; },
    cloud: () => { const n = [4, 8, 16, 32, 64].map((k, i) => noise(10 + i, k, k)); return (x, y) => n.reduce((s, f, i) => s + f(x, y) / 2 ** i, 0) * 0.62; },
    fiber: () => { const a = noise(20, 6, 90), b = noise(21, 14, 170), w = noise(22, 5, 5); return (x, y) => { const yy = y + w(x, y) * 16; return a(x, yy) * 0.65 + b(x, yy) * 0.45; }; },
    wood: () => { const a = noise(30, 3, 60), b = noise(31, 8, 200), w = noise(32, 3, 4); return (x, y) => { const yy = y + w(x, y) * 34; return Math.sin(yy * 0.24 + a(x, yy) * 3) * 0.35 + b(x, yy) * 0.45; }; },
    skin: () => { // creases between small cells, like real skin under a magnifier
      const n = 18, p = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) p.push([(i + 0.15 + H(40, i, j) * 0.7) * T / n, (j + 0.15 + H(41, i, j) * 0.7) * T / n]);
      return (x, y) => {
        const ci = Math.floor(x / (T / n)), cj = Math.floor(y / (T / n)); let d1 = 1e9, d2 = 1e9;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const i = ci + di, j = cj + dj, q = p[((j + n) % n) * n + ((i + n) % n)];
          const qx = q[0] + Math.floor(i / n) * T, qy = q[1] + Math.floor(j / n) * T, d = Math.hypot(x - qx, y - qy);
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        const e = d2 - d1; return e < 5 ? -0.9 + e * 0.2 : 0.32 - d1 * 0.02;
      };
    },
  };
  L.initTextures = () => {
    for (const k of Object.keys(MAKERS)) {
      const f = MAKERS[k](), c = G.makeCanvas(T, T), x = c.getContext('2d'), im = x.createImageData(T, T);
      for (let j = 0, i = 0; j < T; j++) for (let q = 0; q < T; q++, i += 4) { const v = clamp(f(q, j), -1, 1), w = v > 0 ? 255 : 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = w; im.data[i + 3] = Math.abs(v) * 255; }
      x.putImageData(im, 0, 0); TEX[k] = c;
    }
  };
  // fill the current clip (or a rectangle) with a texture
  L.tex = (ctx, name, alpha, { x = -400, y = -400, w = G.W + 800, h = G.H + 800, s = 1, rot = 0, ox = 0, oy = 0 } = {}) => {
    ctx.save(); ctx.globalAlpha *= alpha;
    const p = ctx.createPattern(TEX[name], 'repeat'); p.setTransform(new DOMMatrix().translate(ox, oy).rotate(rot).scale(s));
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore();
  };

  // ---------- shapes: lists of points, smoothed ----------
  L.path = (pts, { closed = true, smooth = true } = {}) => {
    const p = new Path2D(), n = pts.length;
    if (!smooth) { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (closed) p.closePath(); return p; }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) { const m = mid(pts[n - 1], pts[0]); p.moveTo(...m); for (let i = 0; i < n; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); p.closePath(); }
    else { p.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[i + 1])); p.lineTo(...pts[n - 1]); }
    return p;
  };
  L.ell = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
  L.rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  L.grad = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => (Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / Math.max(1, stops.length - 1), c))); return g; };
  L.rad = (ctx, x, y, r, stops, r0 = 0) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r); stops.forEach((c, i) => (Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / Math.max(1, stops.length - 1), c))); return g; };

  // a shape with volume. shade = [colour, width, alpha] on the side away from the light, lit = the same on the light side
  L.solid = (ctx, shape, { fill, tex, ta = 0.16, ts = 1, trot = 0, shade, lit, ink, lw = 4, drop, light = [-0.6, -0.8], alpha = 1, inside, seed = 0 } = {}) => {
    if (alpha <= 0.005) return;
    const p = shape instanceof Path2D ? shape : L.path(ink && seed ? G.wobble(shape, seed, 1.1) : shape);
    ctx.save(); ctx.globalAlpha *= alpha;
    if (drop) { ctx.save(); ctx.shadowColor = drop[3] || 'rgba(20,10,20,0.35)'; ctx.shadowOffsetX = drop[0] * G.scale; ctx.shadowOffsetY = drop[1] * G.scale; ctx.shadowBlur = drop[2] * G.scale; ctx.fillStyle = fill; ctx.fill(p); ctx.restore(); }
    ctx.fillStyle = fill; ctx.fill(p);
    ctx.save(); ctx.clip(p);
    if (tex) L.tex(ctx, tex, ta, { s: ts, rot: trot });
    const band = ([col, w, al], sgn) => {
      ctx.save(); ctx.translate(sgn * light[0] * w * 0.3, sgn * light[1] * w * 0.3); ctx.strokeStyle = col; ctx.lineJoin = 'round';
      const n = w > 30 ? 12 : 5; for (let i = 1; i <= n; i++) { ctx.globalAlpha = al / (0.64 * n) * alpha; ctx.lineWidth = w * (i / n) * 1.5; ctx.stroke(p); } ctx.restore();
    };
    if (shade) band(shade, 1);
    if (lit) band(lit, -1);
    if (inside) inside(ctx);
    ctx.restore();
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(p); }
    ctx.restore();
  };

  // a tapered round limb, lit across its width
  L.limbPath = (x0, y0, r0, x1, y1, r1) => {
    const a = Math.atan2(y1 - y0, x1 - x0), p = new Path2D();
    p.arc(x0, y0, r0, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p;
  };
  L.limb = (ctx, x0, y0, r0, x1, y1, r1, [hi, mid, lo], { ink, lw = 4, tex, ta = 0.12, light = [-0.6, -0.8] } = {}) => {
    const p = L.limbPath(x0, y0, r0, x1, y1, r1), a = Math.atan2(y1 - y0, x1 - x0); let nx = -Math.sin(a), ny = Math.cos(a);
    if (nx * light[0] + ny * light[1] < 0) { nx = -nx; ny = -ny; }
    const r = Math.max(r0, r1), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    ctx.save(); ctx.fillStyle = L.grad(ctx, mx + nx * r, my + ny * r, mx - nx * r, my - ny * r, [[0, hi], [0.42, mid], [1, lo]]); ctx.fill(p);
    if (tex) { ctx.save(); ctx.clip(p); L.tex(ctx, tex, ta); ctx.restore(); }
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(p); }
    ctx.restore();
  };

  // ---------- light and air ----------
  L.glow = (ctx, x, y, r, col, al, mode = 'screen') => { if (al <= 0.004) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha *= clamp(al); ctx.fillStyle = L.rad(ctx, x, y, r, [[0, col], [0.35, L.a(col, 0.42)], [1, L.a(col, 0)]]); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
  // light shafts from a point, slowly breathing
  L.rays = (ctx, x, y, t, { col = '#FFE9B8', al = 0.18, len = 1900, a0 = 0.9, a1 = 1.7, n = 5, seed = 1 } = {}) => {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, (i + 0.5 + (H(seed, i) - 0.5) * 0.6) / n) + Math.sin(t * 0.35 + i * 2) * 0.012, w = (0.028 + H(seed, i, 2) * 0.05);
      ctx.globalAlpha = al * (0.65 + 0.35 * Math.sin(t * 0.8 + i * 1.7)); ctx.fillStyle = L.rad(ctx, x, y, len, [[0, col], [0.5, L.a(col, 0.4)], [1, L.a(col, 0)]]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); ctx.fill();
    }
    ctx.restore();
  };
  L.dust = (ctx, t, { n = 36, col = '#FFFFFF', al = 0.5, seed = 5, x0 = 0, x1 = G.W, y0 = 380, y1 = G.H, r = 4 } = {}) => {
    ctx.save(); ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const z = 0.3 + H(seed, i, 3) * 0.7, w = x1 - x0, h = y1 - y0;
      const x = x0 + ((H(seed, i, 1) * w + t * 16 * z + Math.sin(t * 0.7 + i) * 22) % w + w) % w, y = y0 + ((H(seed, i, 2) * h - t * 12 * z + Math.cos(t * 0.5 + i * 2) * 16) % h + h) % h;
      ctx.globalAlpha = al * z * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3)); ctx.beginPath(); ctx.arc(x, y, r * z, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  // snow driven by wind: soft flakes near, streaks far
  L.snow = (ctx, t, { n = 90, vx = 620, vy = 190, seed = 9, al = 0.85, col = '#EAF3FF', y0 = 0, y1 = G.H } = {}) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; const w = G.W + 240, h = y1 - y0;
    for (let i = 0; i < n; i++) {
      const z = 0.25 + H(seed, i, 3) ** 2 * 0.95, x = ((H(seed, i) * w + t * vx * z + Math.sin(t * 2 + i) * 20) % w + w) % w - 120, y = y0 + ((H(seed, i, 2) * h + t * vy * z) % h + h) % h;
      ctx.globalAlpha = al * (0.25 + z * 0.6); ctx.lineWidth = 2 + z * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx * 0.035 * z, y - vy * 0.035 * z); ctx.stroke();
    }
    ctx.restore();
  };
  L.wind = (ctx, t, { y0, y1, n = 7, col = '#BFDDF7', al = 0.5, sp = 900, seed = 3 } = {}) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const w = G.W + 900, x = ((H(seed, i) * w + t * sp * (0.7 + H(seed, i, 2) * 0.6)) % w) - 500, y = lerp(y0, y1, (i + H(seed, i, 4)) / n), len = 260 + H(seed, i, 5) * 260;
      ctx.lineWidth = 3 + H(seed, i, 6) * 4; ctx.strokeStyle = L.grad(ctx, x, 0, x + len, 0, [L.a(col, 0), L.a(col, al), L.a(col, 0)]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + len * 0.3, y - 22, x + len * 0.6, y + 22, x + len, y - 6); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------- cached painted layers ----------
  const LAYERS = new Map();
  // paints once and reuses it; blur (px) gives depth of field; q = extra resolution for layers the camera zooms into
  L.layer = (ctx, key, draw, { x = 0, y = 0, w = G.W, h = G.H, blur = 0, q = 1 } = {}) => {
    const s = G.scale * q, k = `${key}|${s}`; let c = LAYERS.get(k);
    if (!c) {
      c = G.makeCanvas(Math.ceil(w * s), Math.ceil(h * s)); const cx = c.getContext('2d'); cx.scale(s, s); cx.translate(-x, -y); draw(cx);
      if (blur) { const b = G.makeCanvas(c.width, c.height), bx = b.getContext('2d'); bx.filter = `blur(${blur * s}px)`; bx.drawImage(c, 0, 0); bx.filter = 'none'; bx.globalCompositeOperation = 'destination-over'; bx.drawImage(c, 0, 0); c = b; }
      LAYERS.set(k, c);
    }
    ctx.drawImage(c, x, y, w, h);
  };

  // a camera: the point (fx, fy) of the scene is shown at (sx, sy) with zoom z; hand-held drift keeps the frame alive
  L.cam = (ctx, t, { fx = G.W / 2, fy = 880, z = 1, sx = G.W / 2, sy = 880, drift = 5 } = {}, fn) => {
    ctx.save(); ctx.translate(sx + Math.sin(t * 0.9) * drift, sy + Math.cos(t * 0.7) * drift * 0.7); ctx.scale(z, z); ctx.translate(-fx, -fy); fn(ctx); ctx.restore();
  };

  // ---------- labels ----------
  L.tag = (ctx, str, x, y, { to, tech = false, col, size = 34, k = 1, align = 'center' } = {}) => {
    if (k <= 0.01) return;
    const c = col || (tech ? '#E8ECFF' : '#3B2A1E'), w = G.measure(ctx, str, size, MONO, 700), u = clamp(k);
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, bx = x0 - 18, by = y - size - 6, bw = w + 36, bh = size + 26;
    ctx.save(); ctx.globalAlpha *= clamp(u * 1.6);
    if (to) {
      const ex = clamp(to[0], bx + 20, bx + bw - 20), ey = to[1] < by ? by : to[1] > by + bh ? by + bh : y - size / 2, sx = to[1] < by || to[1] > by + bh ? ex : to[0] < bx ? bx : bx + bw;
      const px = lerp(sx, to[0], u), py = lerp(ey, to[1], u);
      ctx.lineCap = 'round'; ctx.strokeStyle = tech ? 'rgba(6,10,36,0.6)' : 'rgba(255,253,246,0.85)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sx, ey); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, ey); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fill(); ctx.fillStyle = tech ? '#0F1640' : '#FFFDF6'; ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
    }
    const s = 0.85 + 0.15 * ease.outBack(u); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-bx - bw / 2, -by - bh / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 14 * G.scale; ctx.shadowOffsetY = 5 * G.scale;
    ctx.fillStyle = tech ? 'rgba(11,17,54,0.93)' : 'rgba(255,253,246,0.96)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = tech ? L.a(c, 0.55) : L.a(c, 0.4); ctx.lineWidth = 2.5; ctx.stroke();
    G.text(ctx, str, x0, y, { fam: MONO, weight: 700, boil: 0, size, color: c, align: 'left' }); ctx.restore();
  };

  // ---------- hair and fur ----------
  // one tapered hair with a lit edge. ang = lean from upright (radians, right positive), bend curls the tip further over
  L.hair = (ctx, x, y, len, ang, w, { bend = 0.35, col = '#3A2418', hi = '#A8744C' } = {}) => {
    const N = 9, a = [], b = [], c = []; let px = x, py = y;
    for (let i = 0; i <= N; i++) { const u = i / N, th = ang + bend * u * u, r = w * 0.5 * (1 - u ** 1.6) + 0.4, nx = Math.cos(th), ny = Math.sin(th); a.push([px - nx * r, py - ny * r]); b.unshift([px + nx * r, py + ny * r]); c.push([px - nx * r * 0.35, py - ny * r * 0.35]); px += Math.sin(th) * len / N; py -= Math.cos(th) * len / N; }
    ctx.save(); ctx.fillStyle = col; ctx.fill(L.path([...a, ...b], { smooth: false }));
    ctx.strokeStyle = hi; ctx.lineWidth = Math.max(1, w * 0.26); ctx.lineCap = 'round'; ctx.globalAlpha *= 0.75; ctx.stroke(L.path(c.slice(0, N), { closed: false })); ctx.restore();
  };

  // a body made of capsules { a:[x,y,r], b:[x,y,r], pal, stripe, n, len, flow } covered in strands.
  // up 0 = fur lies flat, 1 = every hair stands on end. pal = [dark … light], rim = backlight colour
  const RIMS = 7;
  const inside = (c, x, y) => { const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], u = clamp(((x - c.a[0]) * dx + (y - c.a[1]) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - c.a[0] - dx * u, y - c.a[1] - dy * u) < lerp(c.a[2], c.b[2], u) * 0.97; };
  L.fur = (ctx, caps, { up = 0, len = 30, lw = 3, seed = 1, rim = null, rimDir = [0.6, -0.8], light = [-0.5, -0.7, 0.55], base = true, t = 0, alpha = 1 } = {}) => {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round';
    if (base) for (const c of caps) { ctx.fillStyle = c.pal[1]; ctx.fill(L.limbPath(c.a[0], c.a[1], c.a[2], c.b[0], c.b[1], c.b[2])); }
    const B = new Map(); const bucket = (col, o) => { let p = B.get(col); if (!p) { p = { o, p: new Path2D() }; B.set(col, p); } return p.p; };
    caps.forEach((c, ci) => {
      const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], D = Math.hypot(dx, dy) || 1, tx = dx / D, ty = dy / D, nx = -ty, ny = tx, l0 = (c.len || 1) * len;
      const n = c.n || Math.round((D + c.a[2] + c.b[2]) * (c.a[2] + c.b[2]) / 17), fl = c.flow ?? 1, hue = c.pal.length;
      for (let i = 0; i < n; i++) {
        const s = lerp(-c.a[2], D + c.b[2], H(seed + ci * 31, i, 1)), u = clamp(s / D), r = lerp(c.a[2], c.b[2], u), over = s < 0 ? -s / r : s > D ? (s - D) / r : 0;
        const q = Math.sqrt(Math.max(0, 1 - over * over)), v = (H(seed + ci * 31, i, 2) * 2 - 1) * q, os = s < 0 ? -over : over;
        const x = c.a[0] + tx * s + nx * v * r, y = c.a[1] + ty * s + ny * v * r;
        const n2x = nx * v + tx * os, n2y = ny * v + ty * os, nz = Math.sqrt(Math.max(0, 1 - n2x * n2x - n2y * n2y));
        const j = H(seed + ci * 31, i, 3) - 0.5, j2 = H(seed + ci * 31, i, 4);
        let fx = tx * fl + n2x * 0.45 + nx * j * 0.5, fy = ty * fl + n2y * 0.45 + ny * j * 0.5 + 0.12;
        const ox = n2x * 1.5 + tx * fl * 0.35 + j * 0.5, oy = n2y * 1.5 + ty * fl * 0.35 - nz * 0.4;
        fx = lerp(fx, ox, up); fy = lerp(fy, oy, up); const m = Math.hypot(fx, fy) || 1, ln = l0 * (0.65 + j2 * 0.7) * (1 + up * 0.55), sw = Math.sin(t * 3 + x * 0.02 + y * 0.013) * 0.07;
        const ex = x + (fx / m + sw) * ln, ey = y + (fy / m) * ln;
        const lit = n2x * light[0] + n2y * light[1] + nz * light[2];
        let ix = clamp(0.32 + lit * 0.62 + j * 0.34) * (hue - 1); if (c.stripe && Math.sin(u * c.stripe + v * 0.8 + ci) > 0.45) ix -= 2.2;
        ix = Math.max(0, Math.round(ix)); let col = c.pal[ix], o = ix;
        if (rim && n2x * rimDir[0] + n2y * rimDir[1] > 0.8 && j2 > 0.4 && !caps.some((k, ki) => ki !== ci && inside(k, x, y))) { col = L.mix(c.pal[hue - 1], rim, 0.6); o = RIMS + 3; }
        const p = bucket(col, o); p.moveTo(x, y); p.quadraticCurveTo(x + (fx / m) * ln * 0.55, y + (fy / m) * ln * 0.55 - ln * 0.04, ex, ey);
      }
    });
    ctx.lineWidth = lw; for (const [col, b] of [...B].sort((a, b2) => a[1].o - b2[1].o)) { ctx.strokeStyle = col; ctx.stroke(b.p); }
    ctx.restore();
  };

  // ---------- the skin cutaway ----------
  const EPI = ['#FBD3B8', '#EFAE8C', '#D9846A'];
  // everything below the surface that never moves: collagen, vessels, fat (painted once)
  const paintDermis = (cx, w, h, dep) => {
    cx.fillStyle = L.grad(cx, 0, 0, 0, h, [[0, '#EE9F8B'], [0.12, '#E08877'], [dep, '#C9645C'], [Math.min(1, dep + 0.02), '#D98A55'], [1, '#B8693E']]); cx.fillRect(0, 0, w, h);
    const D = h * dep;
    cx.lineCap = 'round';
    for (let i = 0; i < 260; i++) { // collagen bundles
      const x = H(61, i) * w, y = 60 + H(62, i) * (D - 80), l = 70 + H(63, i) * 190, a = (H(64, i) - 0.5) * 0.9, k = 14 + H(65, i) * 16;
      cx.strokeStyle = H(66, i) > 0.45 ? 'rgba(255,214,196,0.24)' : 'rgba(130,38,48,0.17)'; cx.lineWidth = 3 + H(67, i) * 7; cx.beginPath(); cx.moveTo(x, y);
      cx.bezierCurveTo(x + Math.cos(a) * l * 0.33, y + Math.sin(a) * l * 0.33 - k, x + Math.cos(a) * l * 0.66, y + Math.sin(a) * l * 0.66 + k, x + Math.cos(a) * l, y + Math.sin(a) * l); cx.stroke();
    }
    const vessel = (y, col, dk, wd, sd) => { // a vessel along the bottom of the dermis with capillary loops up to the epidermis
      const pts = []; for (let i = 0; i <= 24; i++) pts.push([-40 + (i / 24) * (w + 80), y + Math.sin(i * 0.8 + sd) * 16]);
      const p = L.path(pts, { closed: false });
      for (let i = 0; i < 6; i++) { const x = (i + 0.2 + H(sd, i) * 0.6) * w / 6, top = 70 + H(sd + 1, i) * 40, b = (H(sd + 2, i) - 0.5) * 170; cx.strokeStyle = dk; cx.lineWidth = wd * 0.34; cx.beginPath(); cx.moveTo(x, y); cx.bezierCurveTo(x - 60, y - (y - top) * 0.35, x + b + 70, y - (y - top) * 0.6, x + b, top + 26); cx.quadraticCurveTo(x + b - 6, top - 8, x + b + 22, top + 4); cx.quadraticCurveTo(x + b + 34, top + 30, x + b + 18, top + 58); cx.stroke(); cx.strokeStyle = col; cx.lineWidth = wd * 0.2; cx.stroke(); }
      for (const [c, k] of [[dk, 1], [col, 0.72], ['rgba(255,255,255,0.35)', 0.16]]) { cx.save(); if (k < 0.3) cx.translate(0, -wd * 0.2); cx.strokeStyle = c; cx.lineWidth = wd * k; cx.stroke(p); cx.restore(); }
    };
    vessel(D - 58, '#5A7FC0', '#2E4A86', 20, 71); vessel(D - 22, '#E0483E', '#8E1F28', 24, 74);
    for (let r = 0, y = D + 26; y < h + 60; r++, y += 62) for (let x = -40 + (r % 2) * 42; x < w + 60; x += 84) { // fat cells
      const q = H(80, r, x | 0), rx = 45 + q * 6, ry = 36 + q * 5, px = x + (q - 0.5) * 16, py = y + (H(81, r, x | 0) - 0.5) * 14;
      cx.fillStyle = L.rad(cx, px - 14, py - 14, 60, [[0, '#FFE7A6'], [0.55, '#F2BE5E'], [1, '#C98536']]); cx.beginPath(); cx.ellipse(px, py, rx, ry, 0, 0, TAU); cx.fill(); cx.strokeStyle = 'rgba(140,76,30,0.5)'; cx.lineWidth = 3; cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,0.5)'; cx.beginPath(); cx.ellipse(px - 18, py - 14, 9, 5, -0.6, 0, TAU); cx.fill();
    }
    L.tex(cx, 'fiber', 0.2, { x: 0, y: 0, w, h: D, s: 1.1 }); L.tex(cx, 'cloud', 0.16, { x: 0, y: 0, w, h });
  };

  // follicle geometry for contraction c, in units of u around the hair's exit point
  const bez = (P, s) => { const k = 1 - s; return [k * k * P[0][0] + 2 * k * s * P[1][0] + s * s * P[2][0], k * k * P[0][1] + 2 * k * s * P[1][1] + s * s * P[2][1]]; };
  const axis = (c) => [[0, 0], [lerp(-84, -14, c), 200], [lerp(-172, -44, c), 415]];
  L.unitPoints = (x, y, u, c) => { // where labels can point
    const P = axis(c), at = (p, dx = 0, dy = 0) => [x + (p[0] + dx) * u, y + (p[1] + dy) * u], B = bez(P, 0.56), M = [lerp(172, 150, c), 66];
    return { bulb: at(bez(P, 0.98)), bulge: at(B, 24, 0), ins: at(M), mus: at([(B[0] + 24 + M[0]) / 2, (B[1] + M[1]) / 2 + 6]), gland: at(bez(P, 0.3), 62, 0), shaft: at(bez(P, 0.75)), exit: [x, y], nerve: at([(B[0] + M[0]) / 2 + 96, (B[1] + M[1]) / 2 + 96]) };
  };
  L.unit = (ctx, x, y, u, c, t, { hair = 1, gland = 1, mus = 1, nerve = 0, pulse = -1, glow = 0, len = 270, trace = 0, wind = 0, lean = 1.12, bendMus = 1 } = {}) => {
    const P = axis(c), q = L.unitPoints(0, 0, 1, c);
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
    if (nerve > 0) { // a myelinated nerve fibre from below to the muscle
      const N = [[330, 470], [300, 380], [230, 330], [q.nerve[0], q.nerve[1]], [q.mus[0] + 10, q.mus[1] + 12]], p = L.path(N, { closed: false });
      ctx.save(); ctx.setLineDash([900 * nerve, 2000]); ctx.lineCap = 'round'; ctx.strokeStyle = '#8A4A16'; ctx.lineWidth = 17; ctx.stroke(p); ctx.strokeStyle = '#F2A24E'; ctx.lineWidth = 12; ctx.stroke(p); ctx.strokeStyle = 'rgba(255,236,190,0.8)'; ctx.lineWidth = 3; ctx.translate(-2, -3); ctx.stroke(p); ctx.restore();
      if (pulse >= 0 && pulse <= 1) { const f = pulse * (N.length - 1), i = Math.min(N.length - 2, Math.floor(f)); L.glow(ctx, lerp(N[i][0], N[i + 1][0], f - i), lerp(N[i][1], N[i + 1][1], f - i), 80, '#FFE08A', 1); }
    }
    // muscle: from the follicle's bulge up to just under the surface, on the side the hair leans to
    if (mus > 0.01) {
      const A = q.bulge, M = [lerp(A[0], q.ins[0], mus), lerp(A[1], q.ins[1], mus)], dx = M[0] - A[0], dy = M[1] - A[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, th = lerp(17, 30, c), sag = (1 - c) * 12 * bendMus;
      const pt = (s, v) => { const w = th * (0.5 + 0.62 * Math.sin(Math.PI * clamp(s * 0.94 + 0.04)) ** 0.8); return [A[0] + dx * s + nx * v * w + nx * sag * Math.sin(Math.PI * s), A[1] + dy * s + ny * v * w + ny * sag * Math.sin(Math.PI * s)]; };
      const up = [], lo = []; for (let i = 0; i <= 10; i++) { up.push(pt(i / 10, -1)); lo.unshift(pt(i / 10, 1)); }
      if (glow > 0) L.glow(ctx, A[0] + dx / 2, A[1] + dy / 2, 190, '#FF6A4A', glow * 0.85);
      L.solid(ctx, [...up, ...lo], { fill: L.grad(ctx, nx * -th + A[0], ny * -th + A[1], nx * th + A[0], ny * th + A[1], ['#FF8A6E', '#DE3F34', '#94201F']), shade: ['#5E0F14', 12, 0.6], lit: ['#FFD0BC', 6, 0.5], drop: [4, 8, 14, 'rgba(70,10,20,0.5)'] });
      ctx.lineCap = 'round'; ctx.lineWidth = 2.2; for (let k = -3; k <= 3; k++) { ctx.strokeStyle = k % 2 ? 'rgba(90,10,16,0.5)' : 'rgba(255,196,176,0.55)'; ctx.stroke(L.path(Array.from({ length: 11 }, (_, i) => pt(0.03 + i * 0.094, k / 4.2)), { closed: false })); }
      if (trace > 0 && trace < 1) { const p = pt(trace, 0); L.glow(ctx, p[0], p[1], 90, '#FFF0B0', 1); }
    }
    // follicle: outer sheath, inner sheath, bulb with papilla
    if (hair > 0.01) {
      const W = (s) => 27 + 5 * Math.sin(s * 9) + (s > 0.7 ? 20 * Math.sin((s - 0.7) / 0.3 * Math.PI * 0.62) : 0) + (s < 0.12 ? (0.12 - s) * 120 : 0) + 9 * Math.exp(-((s - 0.56) ** 2) / 0.006);
      const tube = (k, s0, s1, add = 0) => { const a = [], b = []; for (let i = 0; i <= 16; i++) { const s = lerp(s0, s1, i / 16), p = bez(P, s), p2 = bez(P, s + 0.01), m = Math.hypot(p2[0] - p[0], p2[1] - p[1]), nx = -(p2[1] - p[1]) / m, ny = (p2[0] - p[0]) / m, w = W(s) * k + add; a.push([p[0] - nx * w, p[1] - ny * w]); b.unshift([p[0] + nx * w, p[1] + ny * w]); } return [...a, ...b]; };
      const s1 = hair * 0.995;
      if (gland > 0.01) { // oil gland between hair and muscle
        const g = bez(P, 0.3); ctx.save(); ctx.translate(g[0] + 26, g[1]); ctx.scale(gland, gland);
        for (const [gx, gy, r] of [[14, 22, 17], [44, 24, 19], [30, 0, 20], [58, 2, 16], [32, -20, 13]]) { L.solid(ctx, L.ell(gx, gy, r, r * 0.92), { fill: L.rad(ctx, gx - 6, gy - 7, r * 1.6, ['#FFF1B8', '#F0C04E', '#B67A22']), ink: 'rgba(130,78,20,0.55)', lw: 2 }); }
        ctx.restore();
      }
      L.solid(ctx, tube(1, -0.02, s1), { fill: L.grad(ctx, -190, 0, 40, 0, ['#F9CDB2', '#EDA98C', '#C87862']), shade: ['#8E3E38', 16, 0.55], lit: ['#FFE9DA', 8, 0.6], drop: [6, 8, 16, 'rgba(80,16,26,0.45)'] });
      L.solid(ctx, tube(0.52, -0.04, s1 * 0.97), { fill: L.grad(ctx, -190, 0, 40, 0, ['#B0604E', '#8E4238', '#6E2C2A']), shade: ['#3E1214', 8, 0.5] });
      if (hair > 0.95) { const b = bez(P, 0.94); L.solid(ctx, L.ell(b[0], b[1], 21, 26, lerp(0.42, 0.12, c)), { fill: '#3A2018', lit: ['#A8744C', 7, 0.7] }); L.solid(ctx, L.ell(b[0] - 4, b[1] + 17, 9, 11), { fill: '#F0746A' }); }
      // shaft inside the root, then the visible hair
      ctx.strokeStyle = '#33201A'; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.stroke(L.path(Array.from({ length: 12 }, (_, i) => bez(P, i / 11 * 0.92 * hair)), { closed: false }));
      ctx.strokeStyle = 'rgba(190,130,90,0.7)'; ctx.lineWidth = 3; ctx.save(); ctx.translate(-3, -1); ctx.stroke(L.path(Array.from({ length: 12 }, (_, i) => bez(P, i / 11 * 0.9 * hair)), { closed: false })); ctx.restore();
      const a = lerp(lean, 0.05, c) + wind * (1 - c * 0.55);
      L.hair(ctx, 0, 6, len * clamp(hair * 1.4 - 0.3), a, 14, { bend: lerp(0.35, 0.12, c) });
    }
    ctx.restore();
  };

  // the whole block. units = [{x, c}], S = surface height, x0..x1 = extent, back = depth of the visible top, dep = share of dermis
  L.skin = (ctx, t, { S, x0 = -60, x1 = G.W + 60, u = 1, bottom = G.H + 60, units, back = 230, rows = 4, wave = (x) => 0, wind = 0, unit = {}, side = 0, dep = 0.62, backCol = '#F3B798', hairs = true, night = 0, layers = 1 } = {}) => {
    const surf = (x) => { let y = S + Math.sin(x * 0.021) * 2.5 * u + Math.sin(x * 0.05 + 1) * 1.4 * u; for (const k of units) { y -= k.c * 40 * u * Math.exp(-(((x - k.x) / (50 * u)) ** 2)); y += k.c * 11 * u * Math.exp(-(((x - k.x - 152 * u) / (34 * u)) ** 2)); } return y; };
    const pts = []; for (let x = x0; x <= x1 + 1; x += 8) pts.push([x, surf(x)]);
    const inset = side ? 70 : 0, top = [...pts, [x1 + inset, S - back], [x0 + inset, S - back]];
    // top of the skin, seen slightly from above
    L.solid(ctx, L.path(top, { smooth: false }), { fill: L.grad(ctx, 0, S - back, 0, S + 10, [[0, L.mix(backCol, '#C77E66', 0.35)], [0.5, backCol], [1, '#FFDCC4']]), inside: (cx) => {
      cx.save(); cx.translate(0, S - back); cx.scale(1, 0.42); L.tex(cx, 'skin', 0.32, { s: 1.15 * u, y: -50, h: back * 3.4 }); cx.restore(); L.tex(cx, 'cloud', 0.16);
    }, alpha: 1 });
    if (hairs) for (let r = 0; r < rows; r++) {
      const d = (r + 0.5) / rows, k = lerp(0.36, 0.86, d), y = S - back * (1 - d) ** 1.25 * 0.95, st = 250 * u * k, off = H(90, r) * st;
      for (let x = x0 - st + off, i = 0; x < x1 + st; x += st, i++) {
        const hx = x + (H(91, r, i) - 0.5) * st * 0.35, c = wave(hx, d); if (hx < x0 + 20 || hx > x1 + inset - 10) continue;
        const m = Math.max(0, c) * 44 * u * k, rx = 62 * u * k;
        if (m > 1) { ctx.save(); ctx.fillStyle = 'rgba(120,48,40,0.28)'; ctx.beginPath(); ctx.ellipse(hx + rx * 0.35, y + 4, rx * 1.25, m * 0.42, 0, 0, TAU); ctx.fill(); const mp = L.path([[hx - rx, y + 2], [hx - rx * 0.62, y - m * 0.35], [hx - rx * 0.25, y - m], [hx + rx * 0.25, y - m], [hx + rx * 0.62, y - m * 0.35], [hx + rx, y + 2], [hx, y + m * 0.34]]); ctx.fillStyle = L.grad(ctx, hx - rx, y - m, hx + rx, y + m * 0.4, ['#FFE6D2', '#F0B091', '#B9705C']); ctx.fill(mp); ctx.restore(); }
        else { ctx.fillStyle = 'rgba(110,44,36,0.4)'; ctx.beginPath(); ctx.ellipse(hx, y, 9 * u * k, 4 * u * k, 0, 0, TAU); ctx.fill(); }
        const w = wind ? Math.sin(t * 9 + hx * 0.012 + r) * wind : 0;
        ctx.save(); ctx.globalAlpha *= 0.55 + 0.45 * d; L.hair(ctx, hx, y - m * 0.96, 235 * u * k, lerp(1.12, 0.05, c) + w * (1 - 0.55 * c), 11 * u * k, { bend: lerp(0.35, 0.12, c) }); ctx.restore();
      }
    }
    // the cut face
    const face = L.path([...pts, [x1, bottom], [x0, bottom]], { smooth: false });
    ctx.save(); ctx.clip(face); const fw = x1 - x0, fh = bottom - S + 60;
    ctx.fillStyle = '#C9645C'; ctx.fillRect(x0, S - 90, fw, fh + 90);
    ctx.save(); ctx.translate(x0, S - 30); const iw = fw / u, ih = fh / u; ctx.scale(u, u); L.layer(ctx, `dermis${iw | 0}x${ih | 0}x${dep}`, (cx) => paintDermis(cx, iw, ih, dep), { w: iw, h: ih, q: Math.min(2, Math.max(1, u)) }); ctx.restore();
    ctx.restore();
    // epidermis: papillae below, living cells, dry flakes on top
    const e0 = pts.map(([x, y]) => [x, y + (50 + 12 * Math.sin(x * 0.066 / u) + 5 * Math.sin(x * 0.15 / u + 2)) * u]).reverse();
    L.solid(ctx, L.path([...pts, ...e0], { smooth: false }), { fill: L.grad(ctx, 0, S - 40 * u, 0, S + 66 * u, [[0, EPI[0]], [0.5, EPI[1]], [1, EPI[2]]]), tex: 'skin', ta: 0.3, ts: 0.55 * u, drop: [0, 10, 20, 'rgba(90,20,30,0.45)'] });
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(122,52,52,0.6)'; ctx.lineWidth = 7 * u; ctx.setLineDash([1, 13 * u]); ctx.stroke(L.path(e0.map(([x, y]) => [x, y - 7 * u]), { closed: false, smooth: false })); ctx.setLineDash([]);
    ctx.strokeStyle = '#FFEBDB'; ctx.lineWidth = 7 * u; ctx.stroke(L.path(pts.map(([x, y]) => [x, y + 3 * u]), { closed: false, smooth: false }));
    ctx.strokeStyle = 'rgba(190,116,92,0.55)'; ctx.lineWidth = 2 * u; ctx.setLineDash([46 * u, 9 * u]); ctx.stroke(L.path(pts.map(([x, y]) => [x, y + 13 * u]), { closed: false, smooth: false })); ctx.restore();
    if (side) { // the block's right side and a soft edge light
      const sd = L.path([[x1, surf(x1)], [x1 + 70, S - back], [x1 + 70, bottom - back], [x1, bottom]], { smooth: false }); L.solid(ctx, sd, { fill: L.grad(ctx, 0, S - back, 0, bottom, [[0, '#B9705C'], [0.1, '#A0483F'], [dep, '#7E302F'], [dep + 0.03, '#96602C'], [1, '#6E4420']]), tex: 'fiber', ta: 0.25 });
    }
    // light falls off with depth
    ctx.save(); ctx.clip(face); ctx.fillStyle = L.grad(ctx, 0, S, 0, bottom, [[0, 'rgba(40,6,30,0)'], [0.45, `rgba(40,6,30,${0.12 + night * 0.1})`], [1, `rgba(${night ? '10,12,50' : '60,20,30'},${0.5 + night * 0.3})`]]); ctx.fillRect(x0, S - 90, fw, bottom - S + 100); ctx.restore();
    for (const k of units) L.unit(ctx, k.x, surf(k.x), u, k.c, t, { ...unit, wind: wind ? Math.sin(t * 9 + k.x * 0.012) * wind : 0, ...k });
    return surf;
  };

  globalThis.L = L;
})();
