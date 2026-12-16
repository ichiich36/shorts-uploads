// Porsche-911-style coupé in two generations, shared by both car example videos (night 3D + miniature/cel).
// Units: metres. Nose points to +x, y up, width along z. Ground at y = 0.
// makeCar(THREE, 'classic' | 'modern', M) where M supplies materials:
//   M.paint(gen), M.glass(), M.tyre(), M.rim(), M.trim(), M.lamp(color), M.part(colorKey), optional M.dark()
// The body is a smooth lofted surface (cross-sections along the car): low nose, raised front wings with round
// headlights, the continuous fastback roof, wide rear hips, wheel arches. Returns a Group; userData:
// { wheels, shell, engine, turbo, fan, emotor, radiators, wing, frontShaft, lamps, tails, dims, body, glass }
export const DIMS = {
  classic: { L: 4.16, W: 1.61, H: 1.32, fa: 1.20, ra: -1.01, rF: 0.30, rR: 0.30, twF: 0.165, twR: 0.165, eng: -1.50 },
  modern:  { L: 4.54, W: 1.90, H: 1.30, fa: 1.30, ra: -1.15, rF: 0.345, rR: 0.36, twF: 0.255, twR: 0.315, eng: -1.68 }
};

// smooth interpolation through sorted [x, y] pairs
function curve(tab) {
  return x => {
    if (x <= tab[0][0]) return tab[0][1]; if (x >= tab[tab.length - 1][0]) return tab[tab.length - 1][1];
    let i = 0; while (tab[i + 1][0] < x) i++;
    const p0 = tab[Math.max(0, i - 1)], p1 = tab[i], p2 = tab[i + 1], p3 = tab[Math.min(tab.length - 1, i + 2)];
    const t = (x - p1[0]) / (p2[0] - p1[0]); const t2 = t * t, t3 = t2 * t;
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * (p2[0] - p1[0]);
    return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
  };
}
// profiles in "classic metres" (x from -2.08 tail to +2.08 nose); hw = half width, yc = centre line, yf = wing crest
const PROF = {
  classic: {
    hw: [[-2.10, 0.50], [-2.02, 0.68], [-1.8, 0.765], [-1.1, 0.805], [-0.4, 0.80], [0.6, 0.79], [1.5, 0.785], [1.9, 0.72], [2.06, 0.58], [2.10, 0.45]],
    yc: [[-2.12, 0.40], [-2.08, 0.55], [-1.95, 0.70], [-1.55, 0.87], [0.55, 0.85], [1.0, 0.76], [1.6, 0.68], [1.95, 0.60], [2.08, 0.48], [2.12, 0.36]],
    yf: [[-2.12, 0.40], [-2.06, 0.54], [-1.85, 0.70], [-1.2, 0.86], [-0.6, 0.86], [0.55, 0.85], [1.2, 0.77], [1.75, 0.73], [1.95, 0.64], [2.10, 0.42]],
    roof: [[-1.58, 0.86], [-1.2, 1.09], [-0.75, 1.29], [-0.35, 1.32], [0.0, 1.27], [0.3, 1.13], [0.58, 0.86]],
    cabW: [[-1.58, 0.66], [-0.6, 0.66], [0.58, 0.64]], side: -0.95
  },
  modern: {
    hw: [[-2.10, 0.56], [-2.02, 0.74], [-1.8, 0.80], [-1.1, 0.83], [-0.4, 0.80], [0.6, 0.79], [1.5, 0.785], [1.9, 0.73], [2.06, 0.60], [2.10, 0.47]],
    yc: [[-2.12, 0.36], [-2.08, 0.62], [-1.95, 0.76], [-1.55, 0.89], [0.50, 0.84], [1.0, 0.74], [1.6, 0.64], [1.95, 0.56], [2.08, 0.44], [2.12, 0.30]],
    yf: [[-2.12, 0.36], [-2.06, 0.62], [-1.85, 0.78], [-1.2, 0.88], [-0.6, 0.86], [0.50, 0.84], [1.2, 0.76], [1.75, 0.71], [1.95, 0.62], [2.10, 0.40]],
    roof: [[-1.55, 0.88], [-1.2, 1.08], [-0.8, 1.27], [-0.4, 1.31], [0.0, 1.26], [0.3, 1.10], [0.52, 0.85]],
    cabW: [[-1.55, 0.64], [-0.6, 0.66], [0.52, 0.64]], side: -0.98
  }
};

// lofted surface: sect(x, v) -> [z, y] for v in 0..1 around the section; optional cell filter + push along the normal
function loft(THREE, xs, nv, sect, keep = null, push = 0) {
  const pos = [], idx = []; const NX = xs.length;
  for (let i = 0; i < NX; i++) for (let j = 0; j <= nv; j++) { const [z, y] = sect(xs[i], j / nv); pos.push(xs[i], y, z); }
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < nv; j++) {
    if (keep && !keep((xs[i] + xs[i + 1]) / 2, (j + 0.5) / nv)) continue;
    const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, e = c + 1; idx.push(a, c, b, b, c, e);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (push) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * push, p.getY(i) + n.getY(i) * push, p.getZ(i) + n.getZ(i) * push); }
  return g;
}
function capGeo(THREE, ring, flip) {   // fan cap for the nose / tail
  const c = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length, a[2] + p[2] / ring.length], [0, 0, 0]);
  const pos = [...c]; ring.forEach(p => pos.push(...p)); const idx = [];
  for (let i = 0; i < ring.length - 1; i++) flip ? idx.push(0, i + 2, i + 1) : idx.push(0, i + 1, i + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const crs = (pts, u) => {   // Catmull-Rom along a list of [z, y] control points, u 0..1
  const tt = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(tt)); const k = tt - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
};

export function makeCar(THREE, gen, M) {
  const d = DIMS[gen]; const sx = d.L / 4.16; const sy = d.H / 1.32; const szk = d.W / 1.61;
  const g = new THREE.Group(); const shell = [];
  const add = (m, isShell = true) => { g.add(m); if (isShell) shell.push(m); return m; };
  const modern = gen === 'modern'; const P = PROF[gen];
  const hw = curve(P.hw), yc = curve(P.yc), yf = curve(P.yf), roof = curve(P.roof), cabW = curve(P.cabW);
  const dark = M.dark ? M.dark() : M.tyre();

  // ---------------- body shell (lofted), built in classic units, then stretched to the generation's length
  const yb = 0.2;
  const arch = x => { let y = yb; for (const [ax, r] of [[d.fa / sx, d.rF + 0.07], [d.ra / sx, d.rR + 0.07]]) { const dx = x - ax; if (Math.abs(dx) < r) y = Math.max(y, (r - 0.07) + Math.sqrt(r * r - dx * dx)); } return y; };
  const sect = (x, v) => {   // v: 0 = bottom centre, right side up to the top centre (0.5), down the left side
    const s = v < 0.5 ? 1 : -1; const u = v < 0.5 ? v * 2 : (1 - v) * 2;
    const w = hw(x), b = arch(x), f = yf(x), c = yc(x); const low = Math.min(Math.max(b + 0.05, 0.36), f - 0.06), belt = Math.max(low + 0.03, f - 0.1);
    const hip = modern ? 0.045 * Math.exp(-Math.pow((x + 1.1) / 0.5, 2)) : 0.02 * Math.exp(-Math.pow((x + 1.1) / 0.5, 2));
    const cp = [[0, b], [0.80 * w, b], [w + hip, low], [w + hip * 1.2, belt], [0.88 * w + hip, f], [0.68 * w, f - 0.012], [0.40 * w, (f + c) / 2 - 0.015], [0, c]];
    const [z, y] = crs(cp, u); return [s * z * szk, y * sy];
  };
  const X0 = -2.08, X1 = 2.08, NX = 160, NV = 60;
  const xs = Array.from({ length: NX }, (_, i) => X0 + (X1 - X0) * (0.5 - 0.5 * Math.cos(Math.PI * i / (NX - 1))));
  const bodyGeo = loft(THREE, xs, NV, sect); bodyGeo.scale(sx, 1, 1); bodyGeo.computeVertexNormals();
  const body = add(new THREE.Mesh(bodyGeo, M.paint(gen))); body.name = 'body';
  for (const [xe, fl] of [[X0, false], [X1, true]]) { const ring = []; for (let j = 0; j <= NV; j++) { const [z, y] = sect(xe, j / NV); ring.push([xe * sx, y, z]); } add(new THREE.Mesh(capGeo(THREE, ring, fl), M.paint(gen))); }

  // ---------------- greenhouse: glass loft + body-coloured roof, A-/C-pillars and sills
  const rx0 = P.roof[0][0], rx1 = P.roof[P.roof.length - 1][0];
  const csect = (x, v) => {
    const s = v < 0.5 ? 1 : -1; const u = v < 0.5 ? v * 2 : (1 - v) * 2;
    const base = Math.max(yc(x), yf(x)) - 0.03, top = Math.max(base + 0.002, roof(x)), wb = cabW(x), wt = wb * 0.76;
    const cp = [[0, base], [wb * 0.9, base], [wb, base + 0.02], [wb * 0.95, base + (top - base) * 0.45], [wt, base + (top - base) * 0.9], [wt * 0.55, top - 0.005], [0, top]];
    const [z, y] = crs(cp, u); return [s * z * szk, y * sy];
  };
  const cxs = Array.from({ length: 80 }, (_, i) => rx0 + (rx1 - rx0) * i / 79);
  const glassGeo = loft(THREE, cxs, 48, csect); glassGeo.scale(sx, 1, 1); glassGeo.computeVertexNormals();
  const glass = add(new THREE.Mesh(glassGeo, M.glass())); glass.name = 'glass';
  const U = v => v < 0.5 ? v * 2 : (1 - v) * 2;
  const keepPaint = (x, v) => { const u = U(v); if (u < 0.36) return u > 0.30;              // sill strip
    if (u > 0.80) return x > rx0 + 0.62 && x < rx1 - 0.28;                                     // roof panel (not windscreen / rear window)
    return x < P.side || x > rx1 - 0.14; };                                                    // C-pillar, A-pillar
  const roofGeo = loft(THREE, cxs, 48, csect, keepPaint, 0.007); roofGeo.scale(sx, 1, 1);
  add(new THREE.Mesh(roofGeo, M.paint(gen)));

  // ---------------- details
  const det = (geo, mat, x, y, z, shellPart = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return add(m, shellPart); };
  const lamps = [], tails = [];
  for (const side of [-1, 1]) {
    // round headlights on top of the front wings, tilted back like the real car
    const hx = 1.84 * sx, hy = yf(1.84) * sy - 0.015, hz = side * hw(1.84) * 0.70 * szk;
    const ring = det(new THREE.CylinderGeometry(0.115, 0.12, 0.07, 22), M.trim(), hx, hy, hz); ring.lookAt(hx + 1, hy + 0.55, hz); ring.rotateX(Math.PI / 2);
    const lens = det(new THREE.CircleGeometry(0.098, 22), M.lamp(0xFFF6E0), hx + 0.032, hy + 0.018, hz, false); lens.lookAt(hx + 1, hy + 0.55, hz); lamps.push(lens);
    if (modern) { const drl = det(new THREE.TorusGeometry(0.07, 0.012, 6, 22), M.lamp(0xFFFFFF), hx + 0.038, hy + 0.022, hz, false); drl.lookAt(hx + 1, hy + 0.55, hz); }
    det(new THREE.BoxGeometry(0.03, 0.045, 0.17), M.lamp(0xFFB040), 2.075 * sx, 0.40, side * 0.56 * szk, false);   // indicators
    const zs = x => side * (hw(x) * szk + 0.006);
    det(new THREE.BoxGeometry(0.012, 0.44, 0.012), dark, -0.40 * sx, 0.60, zs(-0.40));   // door shut lines
    det(new THREE.BoxGeometry(0.012, 0.44, 0.012), dark, 0.60 * sx, 0.60, zs(0.60));
    det(new THREE.BoxGeometry(0.13, 0.025, 0.014), M.trim(), -0.25 * sx, 0.78, zs(-0.25));   // handle
    const mir = det(new THREE.SphereGeometry(0.075, 12, 8), M.paint(gen), 0.40 * sx, 0.93, side * (cabW(0.4) * szk + 0.10)); mir.scale.set(0.9, 0.6, 1.0);
    if (!modern) { const tl = det(new THREE.BoxGeometry(0.04, 0.085, 0.24), M.lamp(0xFF2A3A), -2.065 * sx, 0.60, side * 0.50 * szk, false); tails.push(tl); }
    if (modern) {   // Turbo: intakes in the rear wings, big front intakes
      const it = det(new THREE.BoxGeometry(0.46, 0.12, 0.03), dark, -0.66 * sx, 0.72, zs(-0.66)); it.rotation.z = -0.15;
      det(new THREE.BoxGeometry(0.03, 0.17, 0.44), dark, 2.07 * sx, 0.30, side * 0.50 * szk); }
    const ex = det(new THREE.CylinderGeometry(modern ? 0.055 : 0.042, modern ? 0.055 : 0.042, 0.16, 12), M.trim(), -2.11 * sx, 0.27, (modern ? side * 0.13 : side * 0.42) * szk); ex.rotation.z = Math.PI / 2;
  }
  if (modern) { const bar = det(new THREE.BoxGeometry(0.03, 0.045, 1.36 * szk), M.lamp(0xFF2A3A), -2.06 * sx, yc(-2.04) * sy - 0.04, 0, false); tails.push(bar);
    det(new THREE.BoxGeometry(0.03, 0.12, 0.62), dark, 2.08 * sx, 0.29, 0); }
  else { for (const sgn of [-1, 1]) det(new THREE.BoxGeometry(0.06, 0.07, d.W * 0.90), M.trim(), sgn * 2.10 * sx, 0.40, 0);
    det(new THREE.BoxGeometry(0.03, 0.12, 0.38), dark, -2.10 * sx, 0.44, 0); }
  for (let i = 0; i < 6; i++) { const gx = -1.68 - i * 0.045; const sl = det(new THREE.BoxGeometry(0.026, 0.012, 0.42 * szk), dark, gx * sx, yc(gx) * sy + 0.008, 0); sl.rotation.z = 0.45; }

  // ---------------- rear wing (hidden by default): classic = 1975 Turbo whale tail, modern = wide active spoiler
  const wing = new THREE.Group(); g.add(wing);
  { const wl = d.W * (modern ? 0.86 : 0.80);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(modern ? 0.34 : 0.52, 0.05, wl), M.paint(gen)); plate.position.set(0, modern ? 0.13 : 0.12, 0); plate.rotation.z = modern ? -0.05 : 0.12; wing.add(plate);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, wl), dark); lip.position.set(modern ? -0.19 : -0.26, modern ? 0.15 : 0.16, 0); wing.add(lip);
    for (const side of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, modern ? 0.14 : 0.08, 0.04), M.trim()); st.position.set(0.02, 0.04, side * wl * 0.3); wing.add(st); }
    wing.position.set(-1.86 * sx, yc(-1.86) * sy - 0.03, 0); wing.visible = false; shell.push(...wing.children); }

  // ---------------- wheels: 5-spoke "Fuchs" style (classic) / 10-spoke centre-lock (modern)
  const wheels = [];
  for (const [ax, r, tw, front] of [[d.fa, d.rF, d.twF, true], [d.ra, d.rR, d.twR, false]]) for (const side of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(ax, r, side * (d.W / 2 - tw / 2 - 0.01)); g.add(pivot);
    const spin = new THREE.Group(); pivot.add(spin);
    const ty = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tw, 30), M.tyre()); ty.rotation.x = Math.PI / 2; spin.add(ty);
    const rimR = modern ? r * 0.74 : r * 0.62;
    const face = new THREE.Group(); face.position.z = side * (tw / 2 + 0.004); spin.add(face);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(rimR, 26), M.rim()); if (side < 0) disc.rotation.y = Math.PI; face.add(disc);
    const well = new THREE.Mesh(new THREE.CircleGeometry(rimR * 0.82, 26), dark); well.position.z = side * 0.003; if (side < 0) well.rotation.y = Math.PI; face.add(well);
    const ns = modern ? 10 : 5;
    for (let i = 0; i < ns; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(modern ? 0.026 : 0.075, rimR * 0.86, 0.02), M.rim()); sp.position.set(0, rimR * 0.42, side * 0.012); const h = new THREE.Group(); h.rotation.z = i / ns * Math.PI * 2; h.add(sp); face.add(h); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, 0.05, 12), M.trim()); hub.rotation.x = Math.PI / 2; hub.position.z = side * 0.015; face.add(hub);
    if (modern) { const cal = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.05), M.lamp(0xC8A43A)); cal.position.set(front ? -0.12 : 0.12, 0.09, side * (tw / 2 - 0.06)); pivot.add(cal); }
    wheels.push({ pivot, spin, tyre: ty, front, side, r });
  }

  // ---------------- drivetrain (shown when the shell is see-through)
  const engine = new THREE.Group(); engine.position.set(d.eng, 0.42, 0); g.add(engine);
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.30, 0.34), M.part('engine')); engine.add(block);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 10), M.part('engine')); cyl.rotation.x = Math.PI / 2; cyl.position.set(-0.15 + i * 0.15, 0.0, side * 0.29); engine.add(cyl);
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), M.part('engineDark')); fin.rotation.x = Math.PI / 2; fin.position.set(-0.15 + i * 0.15, 0.0, side * 0.36); engine.add(fin);
  }
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.30), M.part('gearbox')); box.position.set(0.52, -0.02, 0); engine.add(box);
  let fan = null, turbo = [], emotor = null;
  if (!modern) {
    fan = new THREE.Group(); fan.position.set(0.0, 0.26, 0);
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.10, 18), M.part('engineDark')); housing.rotation.z = Math.PI / 2; fan.add(housing);
    const blades = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.035), M.part('fan')); b.position.y = 0.065; const h = new THREE.Group(); h.rotation.x = i / 6 * Math.PI * 2; h.add(b); blades.add(h); }
    blades.position.x = 0.06; fan.add(blades); fan.userData.blades = blades; engine.add(fan);
  } else {
    for (const side of [-1, 1]) { const tb = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.04, 8, 16), M.part('turbo')); tb.position.set(-0.25, 0.06, side * 0.36); tb.rotation.y = Math.PI / 2; engine.add(tb); turbo.push(tb); }
    emotor = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.10, 18), M.part('emotor')); emotor.rotation.z = Math.PI / 2; emotor.position.set(0.30, 0.0, 0); engine.add(emotor);
  }
  const radiators = [];
  for (const side of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.36), M.part('radiator')); r.position.set(1.80 * sx, 0.42, side * d.W * 0.31); r.rotation.y = side * 0.5; g.add(r); radiators.push(r); r.visible = modern; }
  const shaftM = M.part('shaft');
  const rs = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, d.W - 0.3, 6), shaftM); rs.rotation.x = Math.PI / 2; rs.position.set(d.ra, d.rR, 0); g.add(rs);
  let frontShaft = null;
  if (modern) { frontShaft = new THREE.Group(); const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, d.W - 0.3, 6), shaftM); fs.rotation.x = Math.PI / 2; fs.position.set(d.fa, d.rF, 0); frontShaft.add(fs);
    const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, d.fa - d.eng - 0.6, 6), shaftM); prop.rotation.z = Math.PI / 2; prop.position.set((d.fa + d.eng + 0.6) / 2, 0.3, 0); frontShaft.add(prop); g.add(frontShaft); }
  for (const o of [engine, ...radiators, rs]) o.traverse(m => { if (m.isMesh) m.userData.inner = true; });
  g.userData = { wheels, shell, engine, fan, turbo, emotor, radiators, wing, frontShaft, lamps, tails, dims: d, body, glass };
  return g;
}

// helpers to animate the car
export function spinWheels(car, dist) { for (const w of car.userData.wheels) w.spin.rotation.z = -dist / w.r; }
export function steer(car, front, rear = 0) { for (const w of car.userData.wheels) w.pivot.rotation.y = w.front ? front : rear; }
export function setShell(car, op) {   // 1 = solid, <1 = see-through to the engine
  for (const m of car.userData.shell) { const mat = m.material; if (!mat.userData.cloned) { m.material = mat.clone(); m.material.userData.cloned = true; }
    const tr = op < 0.999; if (m.material.transparent !== tr) { m.material.transparent = tr; m.material.needsUpdate = true; } m.material.opacity = op; m.material.depthWrite = op >= 0.999; m.visible = op > 0.01; }
}
