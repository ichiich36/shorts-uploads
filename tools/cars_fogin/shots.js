// "How Cars Work - Part 27: Why the windshield fogs up from the inside", all 3D, full screen. window.renderFrame(t) -> JPEG 1080 x 1920.
import * as THREE from 'three';
import { Stage, tallFov, V, clamp, seg, lerp, rng, loadTextures, mat, plain, glow, floor, box, cyl, group, mesh, sunLight, spot, canvasTex } from '/tools/cars_look/stage.js';
import { loadLimo, limo, LIMO } from '/tools/cars_look/limo.js';
import { dummy } from '/tools/cars_look/dummy.js';
import { snowfall } from '/tools/cars_look/env.js';
import { parkhaus, parkLight } from '/tools/cars_look/parkhaus.js';
import { thermometer } from '/tools/cars_look/props.js';
import { fogGlass, breath, softTex, hvac } from '/tools/cars_look/klima.js';
import { Overlay, COL, k01, pop } from '/tools/cars_look/overlay.js';

const W = 1080, H = 1920;
const TL = (await (await fetch('/tools/cars_fogin/timeline.json')).json()).words;
const w = (s, k, n = 1) => { const x = TL.filter(x => x.seg === s && x.key === k)[n - 1]; if (!x) throw new Error(`word ${s} ${k} ${n}`); return x.start; };
await Promise.all([800, 700, 600, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
await loadTextures('/tools/cars_look/tex'); await loadLimo();
const S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 900);
const look = (p, l, fov = 34) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const mixV = (a, b, u) => a.clone().lerp(b, u);
const shoot = (scene, o) => { O.begin(S.render(scene, cam, o)); };
const MORNING = { top: 0x5a86c0, horizon: 0xf6d2b0, sun: 0xffcf9a };
const drift = (t, a = 1) => V(0.012 * a * Math.sin(t * 0.9), 0.008 * a * Math.sin(t * 1.3 + 1), 0.010 * a * Math.sin(t * 0.7 + 2));
const noRoofSnow = c => c.body.children.forEach(m => { if (m.name === 'snow') m.visible = false; });
const REAR = [[-1.02, 0.70, -0.37], [-1.02, 0.70, 0.37]];

// rainy dawn in a multi-storey car park: saloon nose to the open side, a blue one in the next bay; driver (and passengers) inside, fogging glass
function streetCar({ people = 1, glass = 0.22 } = {}) {
  const s = new THREE.Scene(); parkLight(S, s); const ph = parkhaus(); s.add(ph);
  const c = limo({ glass }); s.add(c.group); const f = fogGlass(c);
  const nb = limo({ paint: [46, 84, 150] }); nb.group.position.set(0.3, 0, 2.7); s.add(nb.group);
  const P = [dummy({ label: '01', scale: 0.82 })]; if (people > 1) P.push(dummy({ label: '02', scale: 0.82 }), dummy({ label: '03', scale: 0.82 }), dummy({ label: '04', scale: 0.82 })); P.forEach(p => c.body.add(p.group)); const il = new THREE.PointLight(0xffe2c4, 0.8, 3.0, 1.5); il.position.set(-1.0, 1.30, 0.2); c.body.add(il);
  const sit = t => { c.steer(0); P[0].drive(t, { ...LIMO.SEAT.driver, steer: 0 }); if (P[1]) { P[1].sit(t, { ...LIMO.SEAT.passenger }); P[2].sit(t + 1, { hip: REAR[0], lean: -0.40 }); P[3].sit(t + 2, { hip: REAR[1], lean: -0.40 }); } };
  return { s, c, f, P, sit: t => { ph.userData.update(t); sit(t); } };
}

// ================================================================ shots
const PART = w('A', 'part'), B0 = w('B', 'that'), C0 = w('C', 'outside'), D0 = w('D', 'it'), E0 = w('E', 'the'), F0 = w('F', 'then'), F2 = w('F', 'that', 2), G0 = w('G', 'turn'), H0 = w('H', 'and'), I0 = w('I', 'do'), K0 = w('K', 'next'), FOL = w('K', 'follow');

// 1 · hook: from the back seat, the windshield fogs up in front of the dummy driver
const hook = { build() { const q = streetCar({ people: 1 }); noRoofSnow(q.c); q.c.lights(0.4); return q; },
  draw(q, t) { const T = k => w('A', k), fog = seg(t, T('within') - 0.4, T('inside') + 0.6); q.sit(t); q.f.set({ fog: 0.05 + 0.95 * fog });
    const u = seg(t, 0, PART), p = seg(t, PART - 0.3, B0);
    let cp = mixV(V(-0.75, 1.17, 0.06), V(-0.50, 1.16, 0.04), u), cl = V(1.3, 1.00, -0.22); cp = mixV(cp, V(-0.30, 1.15, 0.02), p);
    look(cp.add(drift(t, 0.4)), cl, 54); shoot(q.s, { focus: 1.25, blur: 5, aoR: 0.12, exposure: 1.08, bloom: 0.3, threshold: 1.4 });
    O.chip('FOGGED UP', 490, 150, COL.white, k01(t, T('fogs') - 0.1) * (1 - k01(t, PART - 0.2)), pop(t, T('fogs')), 52);
    O.chip('FROM THE INSIDE', 490, 860, COL.yellow, k01(t, T('inside') - 0.15), pop(t, T('inside')), 46); } };

// 2 · outside at the driver's window: breath clouds from four dummies drift to the glass
const people = { build() { const q = streetCar({ people: 4 }); q.br = q.P.map((p, i) => { const b = breath(10, 0xf4f8fb, 3 + i); q.c.body.add(b); return b; }); return q; },
  draw(q, t) { const T = k => w('B', k), four = seg(t, T('four') - 0.4, T('faster') + 0.5); q.sit(t); q.f.set({ fog: lerp(0.08, 0.22, seg(t, B0, C0)) + 0.12 * four });
    const heads = [[0.06, 1.18, -0.35], [0.06, 1.18, 0.35], [-0.86, 1.17, -0.35], [-0.86, 1.17, 0.35]];
    q.br.forEach((b, i) => { const h = V(...heads[i]); b.userData.update(t + i * 0.37, h, V(0.62, 1.22, h.z * 0.8), 0.14, (i === 0 ? 0.55 : 0.55 * four), 0.32); });
    const u = seg(t, B0, T('four')); let cp = mixV(V(0.1, 1.40, -2.9), V(-0.35, 1.48, -3.9), u), cl = mixV(V(0.0, 1.08, -0.2), V(-0.40, 1.02, 0), u);
    look(cp.add(drift(t, 0.6)), cl, 38); shoot(q.s, { focus: cp.distanceTo(cl), blur: 6, aoR: 0.2, exposure: 1.05, bloom: 0.2, threshold: 1.5 });
    O.chip('EVERY BREATH = WATER', 490, 150, COL.blue, k01(t, T('breath') - 0.15), pop(t, T('moisture')), 46);
    O.chip('+ WET BOOTS & JACKETS', 490, 860, COL.white, k01(t, T('wet') - 0.15) * (1 - k01(t, T('four') - 0.3)), pop(t, T('wet')), 40);
    O.chip('4 PEOPLE = FOG FASTER', 490, 860, COL.yellow, k01(t, T('four') - 0.1), pop(t, T('faster')), 44); } };

// 3 + 4 · close-up: the windshield cut open. Cold outside (left), warm humid cabin air (right); water molecules slow down at the cold glass and stick
const ND = 320;
const glassCut = { build() { const s = new THREE.Scene(); S.studio(s, [[4, 2.5, V(2.5, 3.5, 2), 0xffd9a8, 4.2], [3, 3, V(-6, 2.5, 2), 0x9cc4ff, 4], [3, 2, V(0, 1, 5), 0xffffff, 1.2]], 0x1e252e, 0.8);
    spot(s, V(2.0, 2.0, 1.4), V(0, 0.9, 0), 0xffc890, 40, 0.6); spot(s, V(-2.2, 1.8, 1.4), V(0, 0.9, 0), 0x8fbaff, 40, 0.6, false);
    s.background = canvasTex(512, 64, (c, w2, h2) => { const q = c.createLinearGradient(0, 0, w2, 0); q.addColorStop(0, '#16325c'); q.addColorStop(0.45, '#2a4a70'); q.addColorStop(0.55, '#6a4630'); q.addColorStop(1, '#a8643a'); c.fillStyle = q; c.fillRect(0, 0, w2, h2); });
    const g = group(); g.position.set(0, 0.9, 0); g.rotation.z = -0.35; s.add(g);
    const gm = new THREE.MeshPhysicalMaterial({ color: 0xbfe8e0, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.45, clearcoat: 1, emissive: 0x2a5a58, emissiveIntensity: 0.4 });
    const slab = box(0.05, 1.3, 0.9, gm); g.add(slab);
    const cut = box(0.052, 1.3, 0.004, plain(0xc8281e, 0.5, 0, { transparent: true, opacity: 0.8 })); cut.position.z = 0.452; g.add(cut);                          // red cut face
    const pvb = box(0.004, 1.3, 0.9, plain(0x9fd6c8, 0.3, 0, { transparent: true, opacity: 0.6 })); g.add(pvb);              // laminated layer
    // outside: snow on the left, cold blue haze
    const fl = snowfall(320, [1.6, 2, 1.4], 0.008, 2.2, 0xa8c8f0); fl.position.set(-0.95, 0.9, 0); s.add(fl);
    // droplets on the inside face (x = +0.025 in glass space): instanced half spheres
    const dg = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); dg.rotateZ(-Math.PI / 2);
    const drops = new THREE.InstancedMesh(dg, new THREE.MeshPhysicalMaterial({ color: 0xe4f4ff, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.8, emissive: 0x6a8aa8, emissiveIntensity: 0.35 }), ND); drops.frustumCulled = false; g.add(drops);
    const r = rng(9), DP = [...Array(ND)].map(() => [lerp(-0.6, 0.6, r()), lerp(-0.42, 0.42, r()), r(), r()]);
    // molecules: blue spheres in the warm air
    const mol = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), plain(0x3aa0ff, 0.25, 0, { emissive: 0x2a7ad8, emissiveIntensity: 0.6 }), 140); mol.frustumCulled = false; g.add(mol);
    const MP = [...Array(140)].map(() => [r(), r(), r(), r(), r()]);
    // light rays for the scattering shot
    const rays = group(); for (let i = 0; i < 9; i++) { const m = box(1.6, 0.004, 0.004, new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(-0.8, 0, 0); const h = group(m); h.position.set(0, lerp(-0.3, 0.3, i / 8), lerp(-0.2, 0.2, (i * 5 % 9) / 8)); rays.add(h); } g.add(rays);
    const sc = group(); for (let i = 0; i < 60; i++) { const m = box(0.35, 0.003, 0.003, new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.x = 0.175; const h = group(m); h.position.set(0.03, lerp(-0.3, 0.3, (i % 9) / 8), lerp(-0.2, 0.2, ((i % 9) * 5 % 9) / 8)); h.rotation.set(r() * 6, r() * 6, r() * 6); sc.add(h); } g.add(sc);
    const th = thermometer(0.5); th.group.position.set(-0.55, 0.45, 0.35); th.group.rotation.y = 0.3; s.add(th.group);
    const th2 = thermometer(0.5); th2.group.position.set(0.62, 0.50, 0.35); th2.group.rotation.y = -0.3; s.add(th2.group);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
    return { s, g, slab, drops, DP, mol, MP, rays, sc, fl, th, th2, M4, Q, Sc }; },
  update(q, t, cond, scatter) { const { M4, Q, Sc } = q;
    q.DP.forEach(([y, z, a, b], i) => { const born = a * 0.9, k = clamp((cond - born) / 0.25), s = (0.006 + 0.016 * b) * Math.sqrt(k); M4.compose(V(0.025, y, z), Q, Sc.set(s * 0.8, s, s)); q.drops.setMatrixAt(i, M4); }); q.drops.instanceMatrix.needsUpdate = true;
    q.MP.forEach(([a, b, c, d, e], i) => { const u = (t * (0.12 + 0.08 * d) + a) % 1, x = lerp(0.55, 0.03, u) , slow = clamp((0.25 - x) / 0.22), y = lerp(-0.55, 0.55, b) + 0.05 * Math.sin(t * 2 + e * 9) * (1 - slow), z = lerp(-0.4, 0.4, c) + 0.04 * Math.cos(t * 2.3 + a * 9) * (1 - slow);
      const xx = x + 0.015 * Math.sin(t * 5 + e * 20) * (1 - slow); M4.compose(V(Math.max(0.035, xx), y, z), Q, Sc.setScalar(0.011 * (u < 0.92 ? 1 : (1 - u) / 0.08))); q.mol.setMatrixAt(i, M4); }); q.mol.instanceMatrix.needsUpdate = true;
    q.rays.children.forEach(h => h.children[0].material.opacity = 0.8 * scatter); q.sc.children.forEach((h, i) => { h.children[0].material.opacity = 0.55 * scatter * (0.5 + 0.5 * Math.sin(t * 3 + i)); h.children[0].scale.x = 0.3 + 0.7 * scatter; });
    q.fl.userData.update(t, V(0.1, -0.2, 0), 0.05); }
};
const dew = { build: () => glassCut.build(),
  draw(q, t) { const T = k => w('C', k), cond = seg(t, T('below') - 0.3, D0 + 1.0); glassCut.update(q, t, cond * 0.55, 0); q.th.set(lerp(50, 39, seg(t, C0, T('glass') + 0.5))); q.th2.set(68);
    const u = seg(t, C0, T('dew') + 0.6); look(mixV(V(0.15, 1.05, 2.6), V(0.25, 0.95, 1.55), u).add(drift(t, 0.4)), mixV(V(0, 0.92, 0), V(0.1, 0.9, 0), u), 34);
    shoot(q.s, { focus: lerp(2.6, 1.55, u), blur: 7, aoR: 0.1, exposure: 1.15, bloom: 0.25, threshold: 1.4 });
    O.chip('OUTSIDE  39 °F', 230, 150, COL.blue, k01(t, C0 - 0.1), pop(t, T('cold')), 38); O.chip('CABIN  68 °F', 760, 150, COL.orange, k01(t, T('warm') - 0.15), pop(t, T('warm')), 38);
    O.chip('WARM, HUMID AIR', 760, 860, COL.orange, k01(t, T('humid') - 0.1) * (1 - k01(t, T('dew') - 0.4)), pop(t, T('humid')), 38);
    O.chip('BELOW THE DEW POINT: WATER DROPS OUT', 490, 860, COL.blue, k01(t, T('dew') - 0.25), pop(t, T('point')), 34); } };
const droplets = { build: () => glassCut.build(),
  draw(q, t) { const T = k => w('D', k), sc = seg(t, T('scatter') - 0.4, T('light') + 0.3); glassCut.update(q, t, 0.55 + 0.45 * seg(t, D0, T('millions') + 0.6), sc); q.th.set(39); q.th2.set(68);
    const u = seg(t, D0, E0); look(mixV(V(0.55, 0.98, 0.75), V(0.42, 0.92, 0.42), u).add(drift(t, 0.2)), V(0.04, 0.92, 0.02), 34);
    shoot(q.s, { focus: lerp(0.78, 0.48, u), blur: 9, aoR: 0.05, exposure: 1.2, bloom: 0.45, threshold: 1.2, still: true });
    O.chip('MILLIONS OF TINY DROPLETS', 490, 150, COL.white, k01(t, T('millions') - 0.15), pop(t, T('droplets')), 40);
    O.chip('THEY SCATTER THE LIGHT', 490, 860, COL.yellow, k01(t, T('scatter') - 0.15) * (1 - k01(t, T('cannot') - 0.3)), pop(t, T('scatter')), 42);
    O.chip("YOU CAN'T SEE THROUGH", 490, 860, COL.red, k01(t, T('cannot') - 0.1), pop(t, T('see')), 44); } };

// 5 + 6 · close-up: HVAC box behind the dashboard, cut open. Blower, ice-cold evaporator (water condenses, drips out), heater core
const box3 = { build() { const s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5, 2), 0xfff0dc, 4.5], [3, 3, V(-6, 2, 3), 0xbfd8ff, 3], [3, 3, V(6, 2, 3), 0xffd2a0, 2.4]], 0x30343b, 0.9);
    spot(s, V(0.6, 2.4, 1.8), V(0, 0.9, 0), 0xfff0dc, 60, 0.6); s.background = canvasTex(64, 512, (c, w2, h2) => { const q = c.createLinearGradient(0, 0, 0, h2); q.addColorStop(0, '#1d2c3f'); q.addColorStop(0.6, '#33465c'); q.addColorStop(1, '#141a22'); c.fillStyle = q; c.fillRect(0, 0, w2, h2); });
    const bp = mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 768, (c, w2, h2) => { c.fillStyle = '#1e3550'; c.fillRect(0, 0, w2, h2); c.strokeStyle = 'rgba(160,200,240,.22)'; c.lineWidth = 2; for (let x = 0; x < w2; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h2); c.stroke(); } for (let y = 0; y < h2; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w2, y); c.stroke(); } }) }), 0, 1.3, -1.2); s.add(bp);
    const h = hvac(); h.position.set(0, 0.95, 0); h.scale.setScalar(1.4); s.add(h, box(1.5, 0.05, 0.6, plain(0x2b2f33, 0.5, 0.5), 0, 0.42, -0.02)); for (const x of [-0.7, 0.7]) s.add(box(0.05, 0.42, 0.5, plain(0x2b2f33, 0.5, 0.5), x, 0.2, -0.02));
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), plain(0x5aa8e8, 0.05, 0, { transparent: true, opacity: 0.6 })); puddle.rotation.x = -Math.PI / 2; puddle.position.set(-0.084, 0.448, 0); s.add(puddle);
    return { s, h, puddle }; },
  at: (q, x, y, z) => q.h.localToWorld(V(x, y, z)) };
const coil = { build: box3.build,
  draw(q, t) { const T = k => w('E', k), cg = k01(t, T('coil') - 0.5, 0.4) * (1 - k01(t, T('drips') + 0.6, 0.5)), dr = seg(t, T('drips') - 0.4, T('drips') + 0.4);
    q.h.userData.update(t, { fan: 1, cold: k01(t, T('ice-cold') - 0.3, 0.4), hot: 0, drip: dr, moist: 1 }); q.h.userData.glow('coil', cg); q.h.userData.glow('core', 0); q.puddle.scale.setScalar(0.2 + 0.8 * dr);
    const u = seg(t, E0, T('coil')), v = seg(t, T('condenses') - 0.3, T('car') + 0.3); let cp = mixV(V(0.05, 1.30, 2.3), V(-0.05, 1.15, 1.45), u), cl = mixV(V(0, 0.98, 0), V(-0.09, 0.95, 0), u); cp = mixV(cp, V(0.10, 0.92, 1.25), v); cl = mixV(cl, V(-0.09, 0.66, 0), v);
    look(cp.add(drift(t, 0.4)), cl, 34); shoot(q.s, { focus: cp.distanceTo(cl), blur: 8, aoR: 0.08, exposure: 1.2, bloom: 0.3, threshold: 1.4 });
    const ev = O.at(q.h, cam, V(-0.06, 0.12, 0.12)), dp = O.at(q.h, cam, V(-0.06, -0.30, 0));
    O.chip('THE FIX: DRY AIR', 490, 150, COL.green, k01(t, E0 - 0.1), pop(t, T('dry')), 46);
    O.chip('EVAPORATOR  ≈ 35 °F', 490, 860, COL.blue, cg, pop(t, T('coil')), 40, ev);
    O.chip('WATER DRIPS OUT UNDER THE CAR', 490, 860, COL.cyan, k01(t, T('drips') - 0.15), pop(t, T('drips')), 36, dp); } };
const heat = { build() { const a = box3.build(), b = streetCar({ people: 1 }); noRoofSnow(b.c); return { ...a, car: b }; },
  draw(q, t) { const T = k => w('F', k);
    if (t < F2 - 0.12) { const hg = k01(t, T('heater') - 0.3, 0.4); q.h.userData.update(t, { fan: 1, cold: 1, hot: seg(t, T('heater') - 0.2, T('back') + 0.3), drip: 1, moist: 0.4 }); q.h.userData.glow('coil', 0); q.h.userData.glow('core', hg); q.puddle.scale.setScalar(1);
      const u = seg(t, F0, T('soaks')); look(mixV(V(0.32, 1.15, 1.45), V(0.42, 1.35, 1.55), u).add(drift(t, 0.4)), mixV(V(0.25, 0.92, 0), V(0.42, 1.20, 0), u), 34); shoot(q.s, { focus: 1.45, blur: 8, aoR: 0.08, exposure: 1.2, bloom: 0.3, threshold: 1.4 });
      const hc = O.at(q.h, cam, V(0.20, -0.04, 0.12)), du = O.at(q.h, cam, V(0.365, 0.46, 0.1));
      O.chip('HEATER CORE', 490, 860, COL.orange, hg * (1 - k01(t, T('soaks') - 0.4)), pop(t, T('heater')), 42, hc);
      O.chip('WARM + DRY → TO THE GLASS', 490, 150, COL.yellow, k01(t, T('soaks') - 0.3), pop(t, T('soaks')), 40, du); return; }
    const c = q.car, cl = seg(t, F2, G0 + 0.4); c.sit(t); c.f.set({ fog: 1, clear: cl }); look(V(-0.40, 1.16, 0.03).add(drift(t, 0.3)), V(1.3, 1.02, -0.22), 54); shoot(c.s, { focus: 1.2, blur: 5, aoR: 0.12, exposure: 1.08, bloom: 0.3, threshold: 1.4 });
    O.chip('DEFROST  =  AC ON', 490, 150, COL.green, k01(t, T('defrost') - 0.2), pop(t, T('defrost')), 48); O.chip('EVEN IN WINTER', 490, 860, COL.white, k01(t, T('winter') - 0.15), pop(t, T('winter')), 44); } };

// 7 · outside, front three-quarter: fresh outside air is drawn in at the base of the windshield
const fresh = { build() { const q = streetCar({ people: 1, glass: 0.3 }); const a = group(), r = rng(5); q.air = [...Array(70)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0x9fd4ff, transparent: true, depthWrite: false })); a.add(m); return [m, r(), r(), r()]; }); q.s.add(a); return q; },
  draw(q, t) { const T = k => w('G', k); q.sit(t); q.f.set({ fog: 0.35, clear: 0.8 + 0.2 * seg(t, G0, H0) });
    q.air.forEach(([m, a, b, c]) => { const u = (t * 0.5 + a) % 1, p = V(lerp(3.9, 0.95, u), lerp(1.55, 1.0, u * u), lerp(-0.6, 0.6, b) + 0.2 * Math.sin(u * 4 + c * 6)); m.position.copy(p); m.scale.setScalar(0.10 + 0.08 * c); m.material.opacity = 0.95 * Math.sin(Math.PI * u) * k01(t, T('cold') - 0.4, 0.5); });
    const u = seg(t, G0, H0); look(mixV(V(4.4, 1.75, -2.2), V(3.9, 1.6, -1.7), u).add(drift(t)), V(0.6, 0.95, 0), 38); shoot(q.s, { focus: 3.7, blur: 7, aoR: 0.2, exposure: 1.02, bloom: 0.2, threshold: 1.5 });
    O.chip('RECIRCULATION: OFF', 490, 150, COL.red, k01(t, G0 - 0.1), pop(t, T('recirculation')), 46);
    O.chip('COLD OUTSIDE AIR IS DRY', 490, 860, COL.blue, k01(t, T('cold') - 0.15), pop(t, T('water')), 40); } };

// 8 · the dummy at the windshield: points at the greasy film on the inside of the glass
const clean = { build() { const q = streetCar({ people: 1, glass: 0.3 }); q.h = dummy({ label: '05' }); q.s.add(q.h.group); return q; },
  draw(q, t) { const T = k => w('H', k); q.sit(t); q.f.set({ fog: 0.85, clear: 0.15 + 0.5 * seg(t, T('clean') - 0.3, T('droplets')), smile: 1 });
    q.h.point(t, { at: [2.05, 0, -1.30], yaw: -2.51, target: [0.62, 1.15, -0.30], arm: 'L', k: k01(t, T('inside') - 0.4, 0.5) });
    const u = seg(t, H0, I0); look(mixV(V(1.9, 1.70, -4.9), V(1.8, 1.60, -4.2), u).add(drift(t)), V(1.35, 0.95, -0.9), 38); shoot(q.s, { focus: 3.9, blur: 7, aoR: 0.2, exposure: 1.02, bloom: 0.2, threshold: 1.5 });
    O.chip('CLEAN THE INSIDE', 490, 150, COL.green, k01(t, T('clean') - 0.2), pop(t, T('clean')), 46);
    O.chip('DIRTY FILM = FOG FASTER', 490, 860, COL.orange, k01(t, T('dirty') - 0.2), pop(t, T('film')), 40); } };

// 9 · the question: half-fogged windshield with a hand-wiped streak
const question = { build() { const q = streetCar({ people: 1 }); noRoofSnow(q.c); return q; },
  draw(q, t) { const T = k => w('I', k); q.sit(t); q.f.set({ fog: 1, clear: 0, wipe: seg(t, T('hand') - 0.5, T('hand') + 0.4), smile: seg(t, T('wait') - 0.2, T('below') + 0.2) });
    const u = clamp((t - I0) / 3); look(mixV(V(-0.55, 1.17, 0.05), V(-0.38, 1.16, 0.03), u).add(drift(t, 0.3)), V(1.3, 1.02, -0.26), 54); shoot(q.s, { focus: 1.2, blur: 5, aoR: 0.12, exposure: 1.08, bloom: 0.3, threshold: 1.4 });
    O.chip('WIPE WITH YOUR HAND?', 490, 150, COL.yellow, k01(t, T('wipe') - 0.2), pop(t, T('wipe')), 44); O.chip('OR WAIT FOR THE FAN?', 490, 860, COL.cyan, k01(t, T('wait') - 0.2), pop(t, T('fan')), 44); } };

// 10 · teaser: old headlights, yellowed lenses
const teaser = { build() { const q = streetCar({ people: 1 }); q.c.mats.lampglass.color.set(0xffd27a); q.c.mats.lampglass.opacity = 0.55; q.c.mats.lampglass.roughness = 0.5; q.c.lights(2); return q; },
  draw(q, t) { const T = k => w('K', k); q.sit(t); q.f.set({ fog: 0 }); const u = seg(t, K0, FOL + 1);
    look(mixV(V(3.2, 0.95, -2.3), V(3.0, 0.80, -1.5), u).add(drift(t, 0.5)), V(2.05, 0.66, -0.35), 40); shoot(q.s, { focus: lerp(2.8, 1.8, u), blur: 9, aoR: 0.2, exposure: 1.0, bloom: 0.45, threshold: 1.3 });
    O.chip('NEXT: WHY OLD HEADLIGHTS', 490, 150, COL.yellow, k01(t, K0 - 0.1), pop(t, T('headlights')), 40); O.chip('TURN YELLOW', 490, 860, COL.white, k01(t, T('yellow') - 0.2) * (1 - k01(t, FOL - 0.3)), pop(t, T('yellow')), 48); } };

// cut list: [start, shot]
export const CUTS = [[0, hook], [B0 - 0.12, people], [C0 - 0.12, dew], [D0 - 0.12, droplets], [E0 - 0.12, coil], [F0 - 0.12, heat], [G0 - 0.12, fresh], [H0 - 0.12, clean], [I0 - 0.12, question], [K0 - 0.12, teaser]];
const built = new Map();
window.renderFrame = t => { let i = CUTS.length - 1; while (CUTS[i][0] > t + 1e-6) i--; const shot = CUTS[i][1];
  if (!built.has(shot)) { built.clear(); built.set(shot, shot.build()); }
  shot.draw(built.get(shot), t); return O.url(); };
window.cuts = CUTS.map(c => c[0]); console.log('cuts ' + window.cuts.map(c => c.toFixed(2)).join(' '));
window.ready = true;
