// Wheel with real construction: tread blocks, sidewall lettering, alloy rim, brake disc + caliper, valve, optional cutaway and TPMS sensor.
// Axis = local z, outside face = +z. Radius 0.335 m (225/45 R17).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, lerp, clamp, mat, plain, grid, curve, mesh, group, canvasTex, cyl, shadowy } from './stage.js';

import { FELGEN, FINISH, felge } from './felgen.js';

export const R = 0.335;
const TAU = Math.PI * 2;
// bead -> shoulder, [radius, z]
const OUTER = [[0.218, 0.094], [0.226, 0.104], [0.246, 0.114], [0.278, 0.119], [0.304, 0.115], [0.320, 0.106], [0.3285, 0.096]];
const INNER = [[0.218, 0.080], [0.228, 0.091], [0.248, 0.102], [0.278, 0.107], [0.300, 0.102], [0.312, 0.090], [0.3165, 0.074], [0.3175, 0.04], [0.318, 0]];
const HALF_TREAD = 0.096;

function treadRadius(a, z, sipes = 0) {
  const crown = R - 0.0065 * Math.pow(Math.abs(z) / HALF_TREAD, 2.6);
  const az = Math.abs(z), P = 70, sgn = z < 0 ? 0.5 : 0;
  let g = 0;
  for (const c of [0.018, 0.052]) g = Math.max(g, 1 - clamp((Math.abs(az - c) - 0.0035) / 0.0022));              // four grooves around the tyre
  const slant = az > 0.055 ? az * 9 : az * 26, w = az > 0.055 ? 0.16 : 0.11;                                     // slanted cross grooves
  const f = Math.abs((((a / TAU * P + slant + sgn) % 1) + 1) % 1 - 0.5) * 2;
  if (az > 0.018) g = Math.max(g, (1 - clamp((f - w) / 0.12)) * (az > 0.055 ? 1 : 0.8));
  let sp = 0;                                                                                                      // winter sipes: 3 thin zigzag slits across every block
  if (sipes && g < 0.2 && az > 0.004) { const q = (((a / TAU * P * 3 + slant * 3 + sgn * 3 + 0.13 * Math.sin(z * 900)) % 1) + 1) % 1; sp = sipes * (1 - clamp((Math.abs(q - 0.5) * 2 - 0.80) / 0.06)) * (1 - g / 0.2); }
  return crown - 0.008 * g - 0.0050 * sp;
}

function sweepWall(prof, a0, a1, n, side, flip) {
  const c = curve(prof, 26);
  return grid(n, 26, (s, v) => { const a = lerp(a0, a1, flip ? 1 - s : s), [r, z] = c[Math.round(v * 26)];
    return [Math.cos(a) * r, Math.sin(a) * r, z * side, side * -a / TAU, v]; }, Math.abs(a1 - a0 - TAU) < 1e-6);
}

// cross-section of the carcass: rubber, two steel belts, textile ply, inner liner; x = radius 0.21 .. 0.34
const sectionTex = () => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#26272b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const s = 30 + Math.random() * 26; g.fillStyle = `rgb(${s},${s},${s + 2})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
function ringFace(r0, r1, a0, a1, col, z, rough = 0.7, metal = 0) {
  const g = grid(180, 1, (s, v) => { const a = lerp(a0, a1, s), r = lerp(r0, r1, v); return [Math.cos(a) * r, Math.sin(a) * r, z, a * 3, r * 8]; });
  return new THREE.Mesh(g, plain(col, rough, metal, { side: THREE.DoubleSide }));
}

/* o.cut = [a0, a1]: front half of the tyre removed between these angles (a0 = 0, a1 = TAU removes all of it)
   o.style = 'sport': low tyre on a bigger rim with six twin spokes, dark with polished faces (a cut tyre keeps its normal height); 'multi': ten slim twin spokes in silver; 'star': five V spokes; the tuning rims of felgen.js ('y', 'kreuz', 'klinge', 'mono', 'doppel', 'turbine') with o.finish; o.caliper = colour of the caliper; o.rim = colour of the alloy; o.brake = false hides disc + caliper; o.valve = angle of the valve stem; o.squash() deforms a soft tyre */
// sport rims: n twin spokes, half width at hub and rim, spread at hub and rim (radians), colour of the flanks
const RIMS = { sport: [6, 0.0135, 0.0145, 0.255, 0.105, 0x1d1f23], multi: [10, 0.0068, 0.0066, 0.135, 0.075, 0x8f949a], star: [5, 0.0150, 0.0125, 0.200, 0.300, 0x1d1f23] };
export function wheel(o = {}) {
  const { cut = null, style = null, rim = RIMS[style] ? RIMS[style][5] : 0xc9ccd1, brake = true, valve = Math.PI / 2, face = 0xffffff, sensor = false, sipes = 0, finish = 'cut', caliper = 0xc4161c } = o, tune = !!FELGEN[style], sport = !!RIMS[style] || tune, BIG = tune ? 1.175 : 1.10, low = sport && !cut && !sensor;   // sipes: 0..1 winter slits (finer mesh)
  const spin = group(), fixed = group(), g = group(spin, fixed);
  const rubber = mat('rubber', { rep: [40, 4], bump: 0.7, color: 0xffffff }), wall = mat('sidewall', { bump: 1.6, color: 0xffffff }), wallBack = wall.clone();
  const liner = plain(0x4a4d54, 0.8, 0, { side: THREE.DoubleSide });
  const tire = group(); spin.add(tire);
  const tread = (z0, z1, a0, a1) => { const full = Math.abs(a1 - a0 - TAU) < 1e-6, n = Math.round((a1 - a0) / TAU * (sipes ? 3400 : 1120)), m = Math.round((z1 - z0) / (sipes ? 0.0016 : 0.0021));
    return new THREE.Mesh(grid(n, m, (s, v) => { const a = lerp(a0, a1, s), z = lerp(z0, z1, v), r = treadRadius(a, z, sipes); return [Math.cos(a) * r, Math.sin(a) * r, z, a / TAU, v]; }, full), rubber); };
  const wallMesh = (side, a0, a1) => new THREE.Mesh(sweepWall(OUTER, a0, a1, 200, side, side > 0), side > 0 ? wall : wallBack);
  const linMesh = (side, a0, a1) => new THREE.Mesh(sweepWall(INNER, a0, a1, 160, side, false), liner);
  if (!cut) { tire.add(tread(-HALF_TREAD, HALF_TREAD, 0, TAU), wallMesh(1, 0, TAU), wallMesh(-1, 0, TAU)); }
  else {
    const [c0, c1] = cut, all = c1 - c0 > TAU - 1e-3;
    tire.add(tread(-HALF_TREAD, 0, 0, TAU), wallMesh(-1, 0, TAU), linMesh(-1, 0, TAU));
    if (!all) tire.add(tread(0, HALF_TREAD, c1, c0 + TAU), wallMesh(1, c1, c0 + TAU), linMesh(1, c1, c0 + TAU));
    // cut face in the wheel plane, with the layers a tyre really has
    const layers = [[0.3165, 0.3195, 0x6a6458, 0.6, 0], [0.3195, 0.3215, 0x34363b, 0.8, 0], [0.3215, 0.3232, 0x9c7048, 0.4, 0.8], [0.3232, 0.3246, 0x2a2c30, 0.8, 0], [0.3246, 0.3262, 0x9c7048, 0.4, 0.8], [0.3262, 0.3345, 0x1d1e22, 0.85, 0]];
    for (const [r0, r1, col, ro, me] of layers) tire.add(ringFace(r0, r1, c0, c1, col, 0.0004, ro, me));
    if (!all) {                                   // radial cut faces at both ends of the window
      const oc = curve(OUTER, 30), ic = curve(INNER, 40), sh = new THREE.Shape(); sh.moveTo(...oc[0]);
      oc.slice(1).forEach(p => sh.lineTo(...p)); sh.lineTo(R, 0.08); sh.lineTo(R, 0); ic.slice().reverse().forEach(p => sh.lineTo(...p));
      const sm = new THREE.MeshStandardMaterial({ map: sectionTex(), roughness: 0.75, side: THREE.DoubleSide }), geo = new THREE.ShapeGeometry(sh);
      for (const a of [c0, c1]) { const f = group(mesh(geo, sm));
        for (const [r, c, w] of [[0.3224, 0xc98a4a, 0.078], [0.3254, 0xc98a4a, 0.070]]) f.add(mesh(new THREE.PlaneGeometry(0.0013, w), plain(c, 0.35, 0.9, { side: THREE.DoubleSide }), r, w / 2, a === c0 ? -0.0004 : 0.0004));
        const bead = mesh(new THREE.CircleGeometry(0.006, 20), plain(0xc98a4a, 0.4, 0.8, { side: THREE.DoubleSide }), 0.2255, 0.092, a === c0 ? -0.0005 : 0.0005); f.add(bead);
        // shape plane (x = radius, y = axis) -> radial plane at angle a
        f.matrixAutoUpdate = false; f.matrix.makeBasis(V(Math.cos(a), Math.sin(a), 0), V(0, 0, 1), V(Math.sin(a), -Math.cos(a), 0)); tire.add(f); }
    }
  }
  // low profile: rim 10 % bigger, sidewall squeezed, tread stays where it is
  const LR = 0.2275, big = r => !low ? r : r < LR ? r * BIG : LR * BIG + (r - LR) * (R - LR * BIG) / (R - LR);
  if (low) tire.children.forEach(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); if (r < 0.3285) { const k = big(r) / r; p.setXY(i, x * k, y * k); } } m.geometry.computeVertexNormals(); });
  // alloy rim
  const alloy = mat('brushed', { rep: [6, 1], bump: 0.5, color: tune ? FINISH[finish][0] : rim, metalness: 0.92, side: THREE.DoubleSide });
  const paint = new THREE.MeshPhysicalMaterial({ color: tune ? FINISH[finish][0] : rim, metalness: 0.85, roughness: 0.27, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const lip = [[0.2205, 0.092], [0.2275, 0.0975], [0.229, 0.1035], [0.2255, 0.107], [0.219, 0.105], [0.2125, 0.097], [0.2065, 0.080], [0.199, 0.052], [0.190, 0.010], [0.187, -0.05], [0.192, -0.085], [0.212, -0.098], [0.226, -0.104]];
  const lc = curve(lip, 60);
  spin.add(new THREE.Mesh(grid(128, 60, (s, v) => { const a = s * TAU, [r, z] = lc[Math.round(v * 60)]; const q = big(r); return [Math.cos(a) * q, Math.sin(a) * q, z, s, v]; }, true), alloy));
  const spoke = (ang, spread) => grid(30, 20, (s, v) => {      // superellipse section, dished toward the hub
    const r = lerp(0.045, 0.213, s), split = spread * 0.105 * Math.pow(clamp((s - 0.18) / 0.82), 0.9), hw = lerp(0.021, 0.0125, Math.pow(s, 0.6)) * (1 + 0.5 * Math.pow(s, 8)), th = lerp(0.018, 0.013, s);
    const z = 0.066 + 0.032 * Math.pow(s, 1.7) - th * 0.6, a = -v * TAU, c = Math.cos(a), q = Math.sin(a);
    const x = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * hw, d = Math.sign(q) * Math.pow(Math.abs(q), 0.55) * th, an = ang + split / Math.max(r / 0.2, 0.5);
    return [Math.cos(an) * r - Math.sin(an) * x, Math.sin(an) * r + Math.cos(an) * x, z + d, s, v]; });
  const nabe = group(); spin.add(nabe); let brakeK = 1, hubM = paint;
  if (tune) { const F = felge(spin, style, finish, big); nabe.position.z = F.hub; brakeK = 1.16; if (finish === 'glanz') hubM = F.face; }
  else if (sport) { const [N, h0, h1, a0, a1] = RIMS[style];      // strong twin spokes with a deep groove: dark flanks, turned bright faces, bright outer ring
    const bright = new THREE.MeshPhysicalMaterial({ color: 0xd8dbde, metalness: 0.95, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.1 }), E = big(0.2145), zAt = s => 0.064 + 0.036 * Math.pow(s, 1.5);
    const half = s => lerp(h0, h1, s) + (N > 6 ? 0.005 : 0.012) * Math.pow(s, 8), at = (i, sg, s, x) => { const r = lerp(0.050, E, s), a = Math.PI / 2 + (i + 0.5) * TAU / N + sg * lerp(a0, a1, Math.pow(s, 0.75)); return [Math.cos(a) * r - Math.sin(a) * x, Math.sin(a) * r + Math.cos(a) * x]; };
    for (let i = 0; i < N; i++) for (const sg of [-1, 1]) {
      spin.add(new THREE.Mesh(grid(36, 24, (s, v) => { const a = -v * TAU, c = Math.cos(a), q = Math.sin(a), hw = half(s), d = Math.sign(q) * Math.pow(Math.abs(q), 0.45) * 0.0145; return [...at(i, sg, s, Math.sign(c) * Math.pow(Math.abs(c), 0.5) * hw), zAt(s) - 0.0145 + d, s, v]; }), paint));
      spin.add(new THREE.Mesh(grid(36, 6, (s, v) => { const x = (v * 2 - 1) * half(s) * 0.70; return [...at(i, sg, s, x), zAt(s) + 0.0009 - 0.0010 * Math.pow(Math.abs(v * 2 - 1), 4), s, v]; }), bright)); }
    const ring = grid(160, 8, (s, v) => { const a = s * TAU, r = big(lerp(0.2175, 0.2290, v)), z = 0.1036 + 0.0042 * Math.sin(v * Math.PI); return [Math.cos(a) * r, Math.sin(a) * r, z, s, v]; }, true); spin.add(new THREE.Mesh(ring, bright));
    bright.side = THREE.DoubleSide;
  } else for (let i = 0; i < 5; i++) for (const s of [-1, 1]) spin.add(new THREE.Mesh(spoke(Math.PI / 2 + Math.PI / 5 + i * TAU / 5, s * 1.25), paint));
  const lathe = (pts, m, n = 64) => { const l = new THREE.Mesh(new THREE.LatheGeometry(pts.slice().reverse().map(([r, z]) => new THREE.Vector2(r, z)), n), m); l.rotation.x = Math.PI / 2; return l; };
  nabe.add(lathe([[0.0, 0.082], [0.026, 0.082], [0.029, 0.079], [0.030, 0.074], [0.036, 0.078], [0.062, 0.077], [0.070, 0.070], [0.072, 0.045], [0.072, 0.03]], hubM));
  nabe.add(lathe([[0, 0.0845], [0.022, 0.0842], [0.0255, 0.0825]], plain(0x15171b, 0.3, 0.2)));
  const cap = lathe([[0.0125, 0.0852], [0.0165, 0.0852]], plain(face, 0.3, 0.6)); nabe.add(cap);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + Math.PI / 2, x = Math.cos(a) * 0.05, y = Math.sin(a) * 0.05;
    const hole = cyl(0.0125, 0.0125, 0.004, plain(0x1b1d21, 0.7), x, y, 0.0765, 24), nut = cyl(0.0088, 0.0088, 0.014, plain(0x8d9299, 0.3, 0.95), x, y, 0.078, 6);
    hole.rotation.x = nut.rotation.x = Math.PI / 2; nabe.add(hole, nut); }
  if (brake) {
    const discTex = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#9fa3a8'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2);
      for (let i = 0; i < 260; i++) { const s = 140 + Math.random() * 70; c.strokeStyle = `rgba(${s},${s},${s + 4},0.5)`; c.lineWidth = 1 + Math.random(); c.beginPath(); c.arc(0, 0, 210 + Math.random() * 300, 0, 7); c.stroke(); }
      c.fillStyle = '#17181b'; for (let i = 0; i < 24; i++) for (const [r, o2] of [[290, 0], [365, 0.09], [440, 0.18]]) { c.beginPath(); c.arc(Math.cos(i * TAU / 24 + o2) * r, Math.sin(i * TAU / 24 + o2) * r, 11, 0, 7); c.fill(); } });
    const dm = new THREE.MeshStandardMaterial({ map: discTex, roughness: 0.32, metalness: 0.9 }), disc = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.160, 96), dm); disc.position.z = 0.030;
    const edge = cyl(0.160, 0.160, 0.024, plain(0x6d7177, 0.5, 0.8), 0, 0, 0.0178, 96); edge.rotation.x = Math.PI / 2; spin.add(disc, edge);
    const red = plain(caliper, 0.32, 0.1, { clearcoat: 1, clearcoatRoughness: 0.1 }), cal = new THREE.Shape(); cal.absarc(0, 0, 0.176, -0.52, 0.52, false); cal.absarc(0, 0, 0.108, 0.46, -0.46, true);
    const cg = new THREE.ExtrudeGeometry(cal, { depth: 0.05, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 24 });
    const c = new THREE.Mesh(cg, red); c.position.z = -0.012; c.rotation.z = Math.PI - 0.25; fixed.add(c);
    fixed.add(cyl(0.19, 0.19, 0.01, plain(0x141518, 0.9), 0, 0, -0.03, 48)); fixed.children.at(-1).rotation.x = Math.PI / 2; for (const q of [c, disc, edge]) { q.scale.x *= brakeK; q.scale[q === edge ? 'z' : 'y'] *= brakeK; if (tune) q.position.z -= 0.012; }
  }
  // valve stem and (optional) direct TPMS sensor on the inside of the rim
  const vg = group(); vg.rotation.z = valve - Math.PI / 2; if (low) vg.position.set(Math.cos(valve) * 0.020, Math.sin(valve) * 0.020, 0); spin.add(vg);
  const stem = cyl(0.0043, 0.0050, 0.052, plain(0x9aa0a8, 0.3, 0.95), 0, 0.199, 0.092, 20); stem.rotation.x = Math.PI / 2 - 0.12;
  const vcap = cyl(0.0060, 0.0060, 0.013, plain(0x14161a, 0.5), 0, 0.2024, 0.1235, 20); vcap.rotation.x = stem.rotation.x;
  const nut = cyl(0.0088, 0.0088, 0.006, plain(0xb9bec5, 0.3, 0.95), 0, 0.1975, 0.0755, 6); nut.rotation.x = stem.rotation.x; vg.add(stem, vcap, nut);
  // soft tyre: rotates the rubber on the CPU and presses it flat against the ground at y = -h (metres below the axle)
  const base = []; const deform = (ang, h, bulge = 0.35) => {
    if (tire.parent === spin) { g.add(tire); tire.children.forEach(m => base.push([m.geometry.attributes.position.array.slice(), m.geometry.attributes.normal.array.slice()])); }
    const c = Math.cos(ang), q = Math.sin(ang); tire.children.forEach((m, k) => { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, [P, N] = base[k];
      for (let i = 0; i < p.count; i++) { let x = P[i * 3] * c - P[i * 3 + 1] * q, y = P[i * 3] * q + P[i * 3 + 1] * c, z = P[i * 3 + 2]; const r = Math.hypot(x, y), f = clamp((r - 0.225) / (R - 0.225));
        const low = Math.max(0, -y - h + clamp(R - r, 0, 0.022)) * f,      // the layers keep their thickness, so a cut tyre is not squashed to nothing
          near = Math.exp(-Math.pow(x / 0.13, 2)) * clamp((-y - 0.15) / 0.12); y += low; z += Math.sign(z) * near * (R - h) * bulge * Math.sin(Math.PI * clamp(f)) * 1.6;
        p.setXYZ(i, x, y, z); n.setXYZ(i, N[i * 3] * c - N[i * 3 + 1] * q, N[i * 3] * q + N[i * 3 + 1] * c, N[i * 3 + 2]); }
      p.needsUpdate = n.needsUpdate = true; m.frustumCulled = false; }); };
  const out = { group: g, spin, fixed, deform, tire, rubber, wall, valve: vg, vcap };
  if (sensor) out.sensor = tpms(vg);
  shadowy(g); return out;
}

function tpms(parent) {
  const s = group(); s.position.set(0, 0.2215, 0.012); parent.add(s);
  const shell = new THREE.MeshPhysicalMaterial({ color: 0x14b8a6, roughness: 0.22, transparent: true, opacity: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const housing = new THREE.Mesh(new RoundedBoxGeometry(0.056, 0.022, 0.040, 5, 0.007), shell); housing.renderOrder = 3;
  const base = mesh(new RoundedBoxGeometry(0.056, 0.007, 0.040, 4, 0.003), plain(0x0d7f74, 0.45), 0, -0.0085, 0);
  const pcb = mesh(new THREE.BoxGeometry(0.049, 0.0016, 0.033), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(512, 340, (g, w, h) => {
    g.fillStyle = '#0f6b3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3fae6d'; g.lineWidth = 4;
    for (let i = 0; i < 16; i++) { g.beginPath(); const y = 16 + i * 21; g.moveTo(250, y); g.lineTo(330 + (i % 4) * 18, y); g.lineTo(380 + (i % 3) * 20, y + 26); g.lineTo(505, y + 26); g.stroke(); }
    g.fillStyle = '#d8b24a'; for (let i = 0; i < 26; i++) g.fillRect(250 + (i * 71) % 250, 12 + (i * 53) % 310, 9, 9); }) }), 0, -0.004, 0);
  const coin = cyl(0.0125, 0.0125, 0.0055, plain(0xd9dde2, 0.22, 1), -0.0115, 0.0002, 0, 40), rim = cyl(0.0108, 0.0108, 0.0062, plain(0xf2b632, 0.35, 0.7), -0.0115, 0.0002, 0, 40);
  const chip = mesh(new RoundedBoxGeometry(0.0125, 0.0036, 0.0125, 2, 0.0006), plain(0x15171b, 0.4), 0.0125, -0.0012, -0.003);
  const port = cyl(0.0016, 0.0016, 0.004, plain(0xe6b94e, 0.3, 1), 0.0125, 0.0008, -0.003, 16);
  const legs = group(); for (let i = 0; i < 6; i++) for (const k of [-1, 1]) legs.add(mesh(new THREE.BoxGeometry(0.0009, 0.0012, 0.0026), plain(0xd5d9de, 0.3, 1), 0.0078 + i * 0.0019, -0.0028, -0.003 + k * 0.0073));
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0013, 12, 30), plain(0xc77b3a, 0.35, 0.9)); coil.rotation.x = Math.PI / 2; coil.position.set(0.0165, -0.0014, 0.0105);
  const bracket = mesh(new RoundedBoxGeometry(0.018, 0.012, 0.030, 3, 0.003), plain(0xaeb4bb, 0.35, 0.9), 0, -0.012, 0.030);
  s.add(base, pcb, coin, rim, chip, port, legs, coil, bracket, housing); housing.userData.noShadow = true;
  return { group: s, housing, coin, chip };
}
