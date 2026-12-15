// Low-poly Porsche-911-style coupé in two generations, shared by both car example videos (night 3D + miniature/cel).
// Units: metres. Nose points to +x, y up, width along z. Ground at y = 0.
// makeCar(THREE, 'classic' | 'modern', M) where M supplies materials:
//   M.paint(gen), M.glass(), M.tyre(), M.rim(), M.trim(), M.lamp(color), M.part(colorKey) for engine parts
// Returns a Group; userData: { wheels, shell, engine, turbo, fan, emotor, radiators, wing, rearArches, dims }
export const DIMS = {
  classic: { L: 4.16, W: 1.61, H: 1.32, fa: 1.20, ra: -1.01, rF: 0.30, rR: 0.30, twF: 0.165, twR: 0.165, eng: -1.50 },
  modern:  { L: 4.54, W: 1.90, H: 1.30, fa: 1.30, ra: -1.15, rF: 0.345, rR: 0.36, twF: 0.255, twR: 0.315, eng: -1.68 }
};

export function makeCar(THREE, gen, M) {
  const d = DIMS[gen]; const sx = d.L / 4.16; const sy = d.H / 1.32;
  const g = new THREE.Group(); const shell = [];
  const P = (x, y) => new THREE.Vector2(x * sx, y * sy);
  const add = (m, isShell = true) => { g.add(m); if (isShell) shell.push(m); return m; };
  const modern = gen === 'modern';

  // ---- lower body: side silhouette with wheel arches, extruded across the width
  const s = new THREE.Shape();
  const pts = modern
    ? [[2.08, 0.26], [2.10, 0.44], [2.04, 0.60], [1.55, 0.70], [1.0, 0.79], [0.50, 0.87], [-1.50, 0.92], [-1.95, 0.76], [-2.08, 0.62], [-2.09, 0.40], [-2.05, 0.24]]
    : [[2.08, 0.28], [2.10, 0.45], [2.05, 0.58], [1.60, 0.69], [1.0, 0.79], [0.55, 0.88], [-1.55, 0.90], [-1.95, 0.74], [-2.08, 0.58], [-2.10, 0.40], [-2.06, 0.26]];
  s.moveTo(pts[0][0] * sx, pts[0][1] * sy);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0] * sx, pts[i][1] * sy);
  const yb = 0.2;   // body bottom
  const arch = (ax, r) => { s.lineTo(ax - r, yb); s.absarc(ax, yb + 0.02, r, Math.PI, 0, true); s.lineTo(ax + r, yb); };
  s.lineTo(-2.0 * sx, yb);
  arch(d.ra, d.rR + 0.06);
  arch(d.fa, d.rF + 0.06);
  s.lineTo(pts[0][0] * sx - 0.02, yb);
  const bodyGeo = new THREE.ExtrudeGeometry(s, { depth: d.W, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 });
  bodyGeo.translate(0, 0, -d.W / 2);
  // shape the body: rounder top edge (shrink width near the top), wider rear hips on the modern car
  { const p = bodyGeo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); let z = p.getZ(i);
      const top = Math.max(0, (y - 0.62 * sy) / 0.3); z *= 1 - 0.10 * Math.min(1, top);
      const hip = Math.max(0, Math.min(1, (-x + d.ra + 0.9) / 0.6)) * Math.max(0, Math.min(1, (x - d.ra + 0.9) / 0.4));
      z *= 1 + (modern ? 0.035 : 0.0) * hip - (x > 1.6 * sx ? 0.06 * (x - 1.6 * sx) / 0.5 : 0);
      p.setZ(i, z); }
    bodyGeo.computeVertexNormals(); }
  const body = add(new THREE.Mesh(bodyGeo, M.paint(gen))); body.name = 'body';

  // ---- greenhouse: glass block (windscreen, side windows, fastback rear window)
  const cw = d.W * 0.80;
  const gh = new THREE.Shape();
  const ghp = modern ? [[0.50, 0.86], [-0.10, 1.30], [-0.80, 1.32], [-1.52, 0.91]] : [[0.55, 0.87], [-0.05, 1.30], [-0.75, 1.32], [-1.56, 0.89]];
  const ghc = modern ? [[0.50, 0.86], [0.12, 1.18], [-0.25, 1.30], [-0.70, 1.315], [-1.10, 1.16], [-1.52, 0.91]]
                     : [[0.55, 0.87], [0.16, 1.20], [-0.22, 1.31], [-0.65, 1.32], [-1.10, 1.14], [-1.56, 0.89]];
  gh.moveTo(ghc[0][0] * sx, ghc[0][1] * sy); gh.splineThru(ghc.slice(1).map(([x, y]) => P(x, y))); gh.closePath();
  const ghGeo = new THREE.ExtrudeGeometry(gh, { depth: cw, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 14 });
  ghGeo.translate(0, 0, -cw / 2);
  { const p = ghGeo.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - 0.88 * sy) / (0.44 * sy); p.setZ(i, p.getZ(i) * (1 - 0.22 * Math.max(0, t) * Math.max(0, t))); } ghGeo.computeVertexNormals(); }
  const glass = add(new THREE.Mesh(ghGeo, M.glass())); glass.name = 'glass';
  // roof skin + C-pillars (body colour)
  const roofS = new THREE.Shape(); const rp = ghc.slice(1, 5).map(([x, y]) => [x, y + 0.012]);
  roofS.moveTo(rp[0][0] * sx, rp[0][1] * sy); roofS.splineThru(rp.slice(1).map(([x, y]) => P(x, y)));
  roofS.splineThru(rp.slice().reverse().map(([x, y]) => P(x, y + 0.05)).slice(0)); roofS.closePath();
  const rw = cw * 0.76 + 0.06; const roofGeo = new THREE.ExtrudeGeometry(roofS, { depth: rw, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2, curveSegments: 10 }); roofGeo.translate(0, 0, -rw / 2);
  add(new THREE.Mesh(roofGeo, M.paint(gen)));
  for (const side of [-1, 1]) {   // C-pillar plate behind the side window
    const c = new THREE.Shape(); const a = ghc[4], b = ghc[5];
    c.moveTo(a[0] * sx, a[1] * sy); c.lineTo(b[0] * sx, b[1] * sy); c.lineTo((b[0] + 0.62) * sx, (b[1] + 0.0) * sy); c.lineTo((a[0] + 0.12) * sx, (a[1] - 0.06) * sy); c.closePath();
    const cg = new THREE.ExtrudeGeometry(c, { depth: 0.03, bevelEnabled: false });
    const m = add(new THREE.Mesh(cg, M.paint(gen)));
    const zAt = cw / 2 * (1 - 0.22 * 0.25) + 0.05; m.position.z = side > 0 ? zAt - 0.015 : -zAt - 0.015;
  }

  // ---- rounded front wings (headlights sit at their tips) and rear hips
  for (const side of [-1, 1]) {
    const fw = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.paint(gen)); fw.scale.set(0.78 * sx, 0.17 * sy, 0.24 * (d.W / 1.61)); fw.position.set(1.10 * sx, 0.64 * sy, side * d.W * 0.34); add(fw);
    const rh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.paint(gen)); rh.scale.set(1.05 * sx, 0.2 * sy, (modern ? 0.30 : 0.25) * (d.W / 1.61)); rh.position.set(-1.05 * sx, 0.74 * sy, side * d.W * (modern ? 0.37 : 0.35)); add(rh); rh.name = 'hip';
  }
  // ---- lamps
  const lamps = [];
  for (const side of [-1, 1]) {
    // round headlights sit in the front wings (both generations keep the frog-eye look)
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * sy, 0.11 * sy, 0.14, 16), M.trim()); hl.rotation.z = Math.PI / 2;
    hl.position.set(1.84 * sx, (modern ? 0.66 : 0.66) * sy, side * d.W * 0.34); add(hl);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.085 * sy, 18), M.lamp(0xFFF6E0)); lens.rotation.y = Math.PI / 2;
    lens.position.set(1.84 * sx + 0.075, hl.position.y, hl.position.z); lens.rotation.y = Math.PI / 2; add(lens, false); lamps.push(lens);
  }
  const tails = [];
  if (modern) {   // full-width light bar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, d.W * 0.92), M.lamp(0xFF2A3A)); bar.position.set(-2.105 * sx, 0.74 * sy, 0); add(bar, false); tails.push(bar);
  } else {
    for (const side of [-1, 1]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.2), M.lamp(0xFF2A3A)); tl.position.set(-2.11 * sx, 0.60 * sy, side * d.W * 0.36); add(tl, false); tails.push(tl); }
    for (const side of [-1, 1]) {   // chrome bumper strips
      const bf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, d.W * 0.9), M.trim()); bf.position.set(side > 0 ? 2.13 * sx : -2.13 * sx, 0.42 * sy, 0); add(bf);
    }
  }
  // engine-lid grille
  const gr = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.02, d.W * 0.40), M.trim()); gr.position.set(-1.82 * sx, 0.835 * sy, 0); gr.rotation.z = 0.38; add(gr);

  // ---- rear wing (hidden by default): classic = 1975 Turbo "whale tail", modern = wide active spoiler
  const wing = new THREE.Group(); g.add(wing);
  { const wl = d.W * (modern ? 0.86 : 0.78);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(modern ? 0.34 : 0.52, 0.05, wl), M.paint(gen)); plate.position.set(0, modern ? 0.13 : 0.12, 0); plate.rotation.z = modern ? -0.05 : 0.12; wing.add(plate);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, wl), M.part('engineDark')); lip.position.set(modern ? -0.19 : -0.26, modern ? 0.15 : 0.16, 0); wing.add(lip);
    for (const side of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, modern ? 0.14 : 0.08, 0.04), M.trim()); st.position.set(0.02, 0.04, side * wl * 0.3); wing.add(st); }
    wing.position.set(-1.86 * sx, 0.78 * sy, 0); wing.visible = false; shell.push(...wing.children); }

  // ---- wheels
  const wheels = [];
  for (const [ax, r, tw, front] of [[d.fa, d.rF, d.twF, true], [d.ra, d.rR, d.twR, false]]) for (const side of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(ax, r, side * (d.W / 2 - tw / 2 + 0.03)); g.add(pivot);
    const spin = new THREE.Group(); pivot.add(spin);
    const ty = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tw, 22), M.tyre()); ty.rotation.x = Math.PI / 2; spin.add(ty);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.66, r * 0.66, tw + 0.012, modern ? 10 : 5), M.rim()); rim.rotation.x = Math.PI / 2; spin.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, tw + 0.03, 8), M.trim()); hub.rotation.x = Math.PI / 2; spin.add(hub);
    wheels.push({ pivot, spin, tyre: ty, front, side, r });
  }

  // ---- drivetrain (shown when the shell is see-through)
  const engine = new THREE.Group(); engine.position.set(d.eng, 0.42, 0); g.add(engine);
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.30, 0.34), M.part('engine')); engine.add(block);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {   // flat six: 3 cylinders per side, lying flat
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 10), M.part('engine')); cyl.rotation.x = Math.PI / 2;
    cyl.position.set(-0.15 + i * 0.15, 0.0, side * 0.29); engine.add(cyl);
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), M.part('engineDark')); fin.rotation.x = Math.PI / 2;
    fin.position.set(-0.15 + i * 0.15, 0.0, side * 0.36); engine.add(fin);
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
  // front radiators for the water-cooled car (hidden on the classic)
  const radiators = [];
  for (const side of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.36), M.part('radiator')); r.position.set(1.80 * sx, 0.42, side * d.W * 0.31); r.rotation.y = side * 0.5; g.add(r); radiators.push(r); r.visible = modern; }
  // driveshafts (front ones only on the AWD modern car)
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
