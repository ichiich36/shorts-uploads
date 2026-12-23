// "How Cars Work - Part 25: Tire light in winter", all 3D shots. window.renderFrame(t) -> JPEG of the 980 x 940 picture panel.
import * as THREE from 'three';
import { Stage, tallFov, V, clamp, ease, seg, lerp, rng, loadTextures, mat, plain, glow, floor, box, cyl, group, mesh, sunLight, spot, shadowy } from '/tools/cars_look/stage.js';
import { wheel, R } from '/tools/cars_look/wheel.js';
import { loadLimo, limo as car } from '/tools/cars_look/limo.js';        // example car since 23.12.2026: saloon without a brand (the posted episode still showed the SUV)
import { street, forestRoad, workshop, snowfall, firs } from '/tools/cars_look/env.js';
import { gauge, hose, thermometer, lampBox, cockpit, doorSticker, roller, absRing } from '/tools/cars_look/props.js';
import { Overlay, COL, k01, pop } from '/tools/cars_look/overlay.js';

const W = 1080, H = 1920;
const TL = (await (await fetch('/tools/cars_tpms_neu/timeline.json')).json()).words;
const w = (s, k, n = 1) => TL.filter(x => x.seg === s && x.key === k)[n - 1].start;
await Promise.all([800, 700, 600, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
await loadTextures('/tools/cars_look/tex'); await loadLimo();
const S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 900);
const look = (p, l, fov = 34) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const mixV = (a, b, u) => a.clone().lerp(b, u);
const shoot = (scene, o) => { O.begin(S.render(scene, cam, o)); };
const WINTER = { top: 0x4577b8, horizon: 0xf2d8bf, sun: 0xffd9a6 };

// a calm hand-held drift, so no picture ever stands still
const drift = (t, a = 1) => V(0.012 * a * Math.sin(t * 0.9), 0.008 * a * Math.sin(t * 1.3 + 1), 0.010 * a * Math.sin(t * 0.7 + 2));
const winterStreet = (snowOnCar = 0.9) => { const s = new THREE.Scene(), d = V(0.72, 0.33, 0.55); S.sky(s, { ...WINTER, dir: d }); s.fog = new THREE.Fog(0xe9dacd, 22, 110); const sun = sunLight(s, d, 0xffcd96, 5, 12, V(0, 0, -3), 4096); s.add(street());
  const c = car({ snow: snowOnCar, frost: 0.75 }); c.lights(3); c.group.position.set(-0.5, 0, -2.45); s.add(c.group); const fl = snowfall(500, [12, 6, 12], 0.028, 0.55); s.add(fl); return { s, sun, c, fl }; };
// exhaust / breath clouds: soft sprites that rise and fade
function steam(n = 26) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c), g2 = group(), r = rng(3), P = [...Array(n)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, color: 0xe8eef6 })); g2.add(m); return [m, r(), r(), r()]; });
  g2.userData.update = (time, dir = V(-0.5, 0.35, 0.1), size = 0.5, op = 0.5, rate = 0.5) => P.forEach(([m, a, b, c2]) => { const u = (time * rate + a) % 1; m.position.set(dir.x * u * 2 + (b - 0.5) * 0.3 * u, dir.y * u * 2 + (c2 - 0.5) * 0.25 * u, dir.z * u * 2 + (a - 0.5) * 0.3 * u); m.scale.setScalar(size * (0.15 + u)); m.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)); }); return g2; }

// ================================================================ shots
const PART = w('A', 'part'), B0 = w('B', 'air'), C0 = w('C', 'each'), D0 = w('D', 'set'), E0 = w('E', 'some'), F0 = w('F', 'in'), G0 = w('G', 'so'), H0 = w('H', 'drive'), I0 = w('I', 'fill'), Q0 = w('I', 'do'), K0 = w('K', 'next'), FOL = w('K', 'follow');

// 1 · the dash: frosted windscreen, the light comes on
const dash = { build() { const s = new THREE.Scene(), d = V(0.62, 0.26, -0.75); S.sky(s, { ...WINTER, dir: d, env: 0.75 }); s.fog = new THREE.Fog(0xe9dacd, 20, 110); sunLight(s, d, 0xffcd96, 4.5, 1.4, V(0, 0, 0)); const st = street(); st.position.set(4, -1.18, 1.9); s.add(st);
    const c = cockpit(); s.add(c.group); const l = new THREE.PointLight(0xffa020, 0, 1.2, 2); l.position.set(-0.24, 0.02, 0); s.add(l); return { s, c, l }; },
  draw(q, t) { const L = w('A', 'light'), on = t < 0.25 ? 1 : t < L - 0.15 ? (Math.sin(t * 13) > -0.2 ? 1 : 0.25) : 1; q.c.set(t, on); q.l.intensity = 0.10 * on;
    const u = seg(t, 0.2, 2.9); look(mixV(V(-0.80, 0.215, 0.05), V(-0.60, 0.115, 0.012), u).add(drift(t, 0.4)), mixV(V(0, 0.045, 0.0), V(-0.11, 0.025, 0), u), lerp(42, 36, u));
    shoot(q.s, { focus: lerp(0.68, 0.49, u), blur: 13, aoR: 0.05, still: true, exposure: 1.12, bloom: 0.7 });
    O.panel([['OUTSIDE', '28 °F', COL.blue], ['FIRST FROST', '7:10 AM']], 28, 28, 1, 350); O.chip('TIRE PRESSURE WARNING', 690, 72, COL.amber, 1, pop(t, L), 32); } };

// 2 · outside: the tires look fine; pulls back to the whole street
const outside = { build: () => { const q = winterStreet(), e = steam(); e.position.set(-2.65, 0.27, -1.9); q.s.add(e); q.e = e; return q; },
  draw(q, t) { const u = seg(t, PART - 0.35, B0 - 0.3), n = clamp((t - 2.9) / 2), p = mixV(V(2.05, 0.42, 0.15).add(V(-0.35 * n, 0.03 * n, 0)), V(4.9, 1.55, 4.3), u);
    q.fl.userData.update(t, V(1, 0, 0)); q.e.userData.update(t, V(-0.55, 0.28, 0.12), 0.75, 0.5, 0.45); look(p.add(drift(t)), mixV(V(0.78, 0.34, -1.72), V(0.35, 1.05, -3.0), u), lerp(34, 38, u));
    shoot(q.s, { focus: lerp(2.2, 8.6, u), blur: lerp(16, 9, u), aoR: 0.35, still: true });
    const a = w('A', 'not'); O.chip('TIRES LOOK FINE · NOT FLAT', 490, 860, COL.green, k01(t, a - 0.1) * (1 - k01(t, PART - 0.1)), pop(t, a), 38); O.lamp(880, 100, 1, 1); } };

// 3 · workshop: the room cools down, the air in the tire shrinks
const NA = 210;
const cold = { build() { const s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5.5, 2), 0xfff0dc, 5], [3, 3, V(-7, 3, 2), 0xbfd8ff, 2.5], [2, 3, V(7, 2, 4), 0xffd2a0, 2]], 0x4a443d, 0.9);
    const lamp = spot(s, V(1.4, 3.3, 1.3), V(0.1, 1.0, -1.6), 0xffdcb0, 62, 0.75), win = spot(s, V(-2.6, 3.2, -5.6), V(0.1, 0.95, -1.3), 0xffc887, 130, 0.42); const ws = workshop({ windowX: -0.98 }); s.add(ws);
    const out = new THREE.Scene(); const sky = mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0xffffff }), -1.5, 3, -14); s.add(sky, floor(-9, 7, -14, -3, mat('snow', { rep: 0.4 }))); const f = firs([[-4.6, -10, 5], [-3.0, -11.5, 6.4], [-1.6, -10.5, 4.6], [-0.2, -12, 6], [1.2, -10, 5]], { snowy: 0.5 }); s.add(f);
    const wh = wheel({ cut: [0.30, Math.PI - 0.30], valve: -Math.PI / 2 + 0.4 }); wh.group.position.set(0.02, 0.9 + R - 0.002, -1.52); s.add(wh.group);
    const th = thermometer(0.62); th.group.position.set(-0.53, 1.22, -1.50); th.group.rotation.y = 0.22; s.add(th.group, box(0.2, 0.05, 0.16, mat('wood', { rep: 3 }), -0.53, 0.915, -1.53));
    const ga = gauge({ r: 0.165, max: 50, good: 35 }); ga.zones(0, 1); ga.group.position.set(0.58, 1.14, -1.50); ga.group.rotation.y = -0.22; s.add(ga.group, box(0.16, 0.05, 0.14, mat('wood', { rep: 3 }), 0.58, 0.915, -1.53)); s.add(hose([V(0.58, 0.955, -1.52), V(0.45, 0.93, -1.36), V(0.25, 0.94, -1.33), V(0.10, 1.03, -1.39)], 0.007));
    const air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0062, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, emissive: 0x2a5a90, emissiveIntensity: 0.6 }), NA); air.frustumCulled = false; air.castShadow = true; wh.group.add(air); const r = rng(8), P = [...Array(NA)].map(() => [r(), r(), r(), r(), 0.5 + r()]);
    return { s, ws, lamp, win, sky, wh, th, ga, air, P }; },
  temp: t => 70 - 40 * seg(t, w('B', 'cold') - 0.5, w('B', 'drops') + 0.5),
  draw(q, t) { const F = this.temp(t), c = (70 - F) / 40, psi = 35 - 4 * c; q.th.set(F); q.ga.set(psi + 0.06 * Math.sin(t * 11));
    q.lamp.color.set(0xffdcb0).lerp(new THREE.Color(0xc3dcff), c * 0.85); q.lamp.intensity = lerp(62, 44, c); q.win.color.set(0xffc887).lerp(new THREE.Color(0x9cc4ff), c); q.sky.material.color.set(0xffcf9a).multiplyScalar(1.25).lerp(new THREE.Color(0x8fb2dd), c); q.ws.userData.frost.opacity = c * 0.95;
    const m = new THREE.Matrix4(), col = new THREE.Color(), hot = new THREE.Color(0xff8a3c), cool = new THREE.Color(0x3f9bff), sp = 1;   // the molecules slow down: phase = integral of speed
    const ph = t < B0 ? t * 1.0 : B0 + [...Array(20)].reduce((a, _, i) => a + lerp(1, 0.32, (70 - this.temp(lerp(B0, t, (i + 0.5) / 20))) / 40), 0) * (t - B0) / 20;
    q.P.forEach(([a, b, d, e, v], i) => { const an = lerp(0.36, Math.PI - 0.36, a) + 0.16 * Math.sin(ph * 5 * v + e * 40), tight = lerp(1, 0.72, c), rr = 0.238 + (0.066 * (0.5 + 0.5 * Math.sin(ph * 7.3 * v + b * 50))) * tight, z = -0.075 + 0.085 * (0.5 + 0.5 * Math.sin(ph * 6.1 * v + d * 60)); m.makeTranslation(Math.cos(an) * rr, Math.sin(an) * rr, z); q.air.setMatrixAt(i, m); q.air.setColorAt(i, col.copy(hot).lerp(cool, clamp(c * 1.1))); }); q.air.instanceMatrix.needsUpdate = true; q.air.instanceColor.needsUpdate = true; q.air.material.emissive.copy(hot).lerp(cool, clamp(c * 1.1)).multiplyScalar(0.5);
    const z = seg(t, w('B', 'shrinks') - 0.2, w('B', 'gets') + 0.3), o = seg(t, w('B', 'loses') - 0.7, w('B', 'psi')); look(mixV(mixV(V(0.12, 1.50, 0.90), V(0.05, 1.58, -0.42), z), V(0.06, 1.46, 0.98), o).add(drift(t)), mixV(mixV(V(0.02, 1.24, -1.55), V(0.02, 1.40, -1.55), z), V(0.03, 1.235, -1.55), o), 34);
    shoot(q.s, { focus: lerp(lerp(2.45, 1.12, z), 2.5, o), blur: 10, aoR: 0.14, exposure: lerp(1.15, 1.35, c), tint: new THREE.Color(0xffffff).lerp(new THREE.Color(0xd9e8ff), c) });
    O.chip('AIR SHRINKS IN THE COLD', 490, 78, COL.blue, k01(t, w('B', 'shrinks') - 0.1), pop(t, w('B', 'cold')), 40); const kp = k01(t, w('B', 'psi') - 0.1);
    if (o > 0.7) { const a = O.at(q.th.group, cam, V(0, -0.52, 0)), b = O.at(q.ga.group, cam, V(0, -1.62, 0)); O.text(`${Math.round(F)} °F`, a[0] + 6, 716, 52, F < 45 ? COL.blue : COL.orange, k01(o, 0.7, 0.3)); O.text(`${psi.toFixed(0)} PSI`, b[0] - 6, 716, 52, psi > 32.4 ? COL.green : COL.orange, k01(o, 0.7, 0.3)); }
    O.chip('≈ −1 PSI PER −10 °F', 490, 858, COL.yellow, kp, pop(t, w('B', 'psi')), 48); } };

// 4 · close-up: front half of the tire cut away, sensor on the valve
const sensor = { build() { const s = new THREE.Scene(); S.studio(s, [[7, 4, V(0, 5.8, 1), 0xffffff, 3.4], [3, 5, V(-8, 1, 4), 0xdcebff, 2.6], [3, 5, V(8, 1, 3), 0xfff0dd, 2.2]], 0xa9a8a3, 1.0); sunLight(s, V(-0.45, 0.9, 0.75), 0xfff2e2, 2.6, 0.9, V(0, 0, 0), 2048);
    const ws = workshop({ windowX: -0.85 }); ws.position.set(-0.05, -R - 0.9, 1.40); s.add(ws, mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.76, 0.98) }), -1, 1, -6)); const yard = group(floor(-9, 7, -12, -1.2, mat('snow', { rep: 0.4 })), firs([[-3.4, -5, 4.2], [-2.0, -6, 5], [-0.7, -5.2, 3.6], [-5, -7, 5]], { snowy: 0.6 })); yard.position.y = -R - 0.6; s.add(yard); spot(s, V(1.6, 2.0, 0.9), V(0.1, 0.3, -0.7), 0xffdcb0, 26, 0.9, false);
    const wh = wheel({ cut: [0, Math.PI * 2], sensor: true, brake: false }); s.add(wh.group); const n = 170, air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0x5aaeff, roughness: 0.15, clearcoat: 1, emissive: 0x1a5fb0, emissiveIntensity: 0.5 }), n); air.frustumCulled = false; air.castShadow = true; wh.group.add(air); const r = rng(5), P = [...Array(n)].map(() => [r(), r(), r(), r()]);
    const waves = [...Array(4)].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 10, 90), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 1.5, 1.3), transparent: true, depthWrite: false, depthTest: false })); s.add(m); return m; }); return { s, wh, air, P, waves }; },
  draw(q, t) { const T = k => w('C', k), m = new THREE.Matrix4(); q.P.forEach(([a, b, c, d], i) => { const an = a * 6.2832 + 0.05 * Math.sin(t * 3 + d * 9), r = 0.236 + b * 0.072 + 0.004 * Math.sin(t * 7 + c * 20); m.makeTranslation(Math.cos(an) * r, Math.sin(an) * r, -0.085 + c * 0.075); q.air.setMatrixAt(i, m); }); q.air.instanceMatrix.needsUpdate = true;
    const u = seg(t, T('small') - 0.35, T('sensor') + 0.25), bt = seg(t, T('its') - 0.35, T('battery') + 0.1), v = seg(t, T('it') - 0.1, T('radios') + 0.5);
    let p = mixV(V(0.52, 0.34, 1.32), V(0.20, 0.40, 0.42), u), l = mixV(V(0.0, 0.01, 0), V(0.012, 0.222, 0.03), u); p = mixV(p, V(0.075, 0.435, 0.235), bt); l = mixV(l, V(0.0, 0.222, 0.018), bt); p = mixV(p, V(0.36, 0.42, 0.86), v); l = mixV(l, V(0.06, 0.13, 0), v);
    look(p.add(drift(t, 0.35)), l, 32); const c = V(0, 0.2215, 0.012); q.wh.sensor.group.updateWorldMatrix(true, false); const kr = k01(t, T('radios') - 0.05);
    q.waves.forEach((o, i) => { const f = ((t - T('radios')) * 1.1 + i / 4) % 1; o.visible = kr > 0; o.position.copy(c).add(V(0, 0.01, 0)); o.quaternion.copy(cam.quaternion); o.scale.setScalar(0.03 + 0.30 * f); o.material.opacity = kr * 0.75 * (1 - f); });
    shoot(q.s, { focus: cam.position.distanceTo(c), blur: 9, aoR: 0.06, exposure: 0.92, vignette: 0.12, bloom: 0.25 });
    const g = q.wh.sensor.group, sp = O.at(g, cam, V(-0.024, 0.008, 0.02)), cp = O.at(g, cam, V(-0.0115, 0.003, 0.004)), vp = O.at(q.wh.valve, cam, V(0, 0.2, 0.108)), ks = 1 - k01(t, T('its') - 0.35, 0.2), kb = 1 - k01(t, T('it') - 0.1, 0.2);
    O.chip('AIR INSIDE', 190, 80, COL.blue, k01(t, C0) * (1 - k01(t, T('sensor') - 0.4, 0.2)), 0, 36); O.chip('TPMS SENSOR', 245, 120, COL.teal, k01(t, T('sensor')) * ks, pop(t, T('sensor')), 42, sp); O.chip('VALVE STEM', 730, 800, COL.white, k01(t, T('valve')) * ks, pop(t, T('valve')), 38, vp);
    O.chip('ITS OWN BATTERY', 270, 800, COL.yellow, k01(t, T('own')) * kb, pop(t, T('battery')), 40, cp); O.chip('RADIO → CAR', 755, 84, COL.teal, kr, pop(t, T('radios')), 42); O.chip('35 PSI', 755, 186, COL.green, k01(t, T('pressure')), pop(t, T('pressure')), 54); } };

// 5 · same car, same spot: warm afternoon | frosty morning
const nightDay = { build() { const mk = warm => { const s = new THREE.Scene(), d = warm ? V(0.55, 0.42, 0.75) : V(0.80, 0.26, 0.62); S.sky(s, warm ? { dir: d, top: 0x4b86c9, horizon: 0xffe2b8, sun: 0xffd08a } : { ...WINTER, dir: d, top: 0x3a6cb4, horizon: 0xe6dce0 }); s.fog = new THREE.Fog(warm ? 0xf0dcc0 : 0xd9dbe6, 20, 100); sunLight(s, d, warm ? 0xffc27a : 0xffd9b6, warm ? 5.6 : 4, 5, V(0.8, 0, -1.8), 4096);
      s.add(street({ snow: warm ? 0 : 1, lit: warm ? 0 : 1 })); const c = car({ snow: warm ? 0 : 1, frost: warm ? 0 : 0.8 }); c.group.position.set(-0.5, 0, -2.45); s.add(c.group); const ga = gauge({ r: 0.135, good: 35, body: 0xd8342a }); ga.zones(0, 1); ga.group.position.set(0.82, 0.165, -1.08); ga.group.rotation.set(-0.22, 0.10, 0); s.add(ga.group);
      s.add(hose([V(0.82, 0.04, -1.13), V(0.62, 0.03, -1.2), V(0.55, 0.14, -1.42), V(0.74, 0.44, -1.45), V(0.82, 0.535, -1.535)], 0.008)); let fl = null; if (!warm) { fl = snowfall(260, [5, 3, 5], 0.018, 0.4); s.add(fl); } return { s, ga, fl }; }; return { a: mk(true), b: mk(false) }; },
  draw(q, t) { const T = (k, n) => w('D', k, n), sp = seg(t, T('and') - 0.15, T('30') + 0.15), ps = 35 - 4 * seg(t, T('morning') - 0.1, T('31') + 0.1), push = clamp((t - D0) / 8);
    q.a.ga.set(35 * ease(clamp((t - D0 + 0.1) / 0.7)) + 0.05 * Math.sin(t * 9)); q.b.ga.set(ps + 0.05 * Math.sin(t * 9)); q.b.fl.userData.update(t, V(0.8, 0, -1));
    look(mixV(V(1.25, 0.62, 1.05), V(1.10, 0.52, 0.72), push).add(drift(t)), V(0.82, 0.30, -1.35), 34);
    const o = { focus: 2.05, blur: 11, aoR: 0.18, bloom: 0.22, threshold: 1.6, still: true }; S.render(q.a.s, cam, { ...o, exposure: 0.92 }); const x = lerp(W, W / 2, sp), src = S.renderer.domElement; O.raw(g => g.drawImage(src, W / 2 - x / 2, 0, x, H, 0, 0, x, H));
    if (sp > 0.001) { S.render(q.b.s, cam, { ...o, exposure: 1.1 }); O.raw(g => { g.drawImage(src, W / 4, 0, W / 2, H, x, 0, W / 2, H); g.fillStyle = '#f1f5f9'; g.fillRect(x - 3, 0, 6, H); }); }
    const cx = lerp(490, 245, sp), k2 = k01(sp, 0.6, 0.4), k = k01(t, D0 - 0.1); O.chip('AFTERNOON · 70 °F', cx, 70, COL.orange, k, pop(t, T('70')), 34); O.chip('NEXT MORNING · 30 °F', 735, 70, COL.blue, k2, pop(t, T('30')), 34);
    O.text('35 PSI', cx, 770, 78, COL.green, k01(t, T('35') - 0.1)); O.text(`${ps.toFixed(0)} PSI`, 735, 770, 78 * (1 + 0.15 * pop(t, T('31'))), ps < 33 ? COL.orange : COL.green, k2); O.chip('−4 PSI OVERNIGHT · NO LEAK', 490, 872, COL.orange, k01(t, T('about') - 0.1), pop(t, T('31')), 40); } };

// 6 · roller bench: ABS sensors count, the soft tire turns faster
const RS = R * 0.90, X1 = -0.42, X2 = 0.42;
const bench = { build() { const s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5.5, 2), 0xffffff, 5], [3, 3, V(-7, 2, 3), 0xbfd8ff, 3], [3, 3, V(7, 2, 3), 0xffd9b0, 3]], 0x3c4148, 0.9); spot(s, V(-0.8, 3.0, 2.0), V(0, 0.7, -0.6), 0xfff0dc, 75, 0.7); spot(s, V(2.4, 2.4, -1.2), V(0, 0.7, -0.6), 0x9cc8ff, 30, 0.7, false); const ws = workshop({ windowX: -1.2 }); ws.position.z = -0.9; s.add(ws); s.add(mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.9, 1.15) }), -1, 2, -6));
    const steel = plain(0x3b424c, 0.45, 0.6), ylw = plain(0xe0a91a, 0.45, 0.1); s.add(box(2.0, 0.34, 0.62, steel, 0, 0.17, -0.6), box(2.02, 0.03, 0.03, ylw, 0, 0.345, -0.285)); for (let i = 0; i < 12; i++) { const b = cyl(0.012, 0.012, 0.012, plain(0xb9bec5, 0.3, 1), -0.92 + i * 0.167, 0.06, -0.283, 6); b.rotation.x = Math.PI / 2; s.add(b); }
    const mk = (x, rad) => { const wh = wheel({ rim: 0xc9ccd1 }); const ax = 0.52 + rad; wh.group.position.set(x, ax, -0.6); const ring = absRing(); wh.spin.add(ring); s.add(wh.group); const ro = roller(0.19, 0.36); ro.position.set(x, 0.33, -0.6); s.add(ro);
      const tip = glow(0x38bdf8, 1), hs = group(box(0.030, 0.075, 0.026, plain(0x15181d, 0.4), 0, 0.045, 0), box(0.018, 0.018, 0.018, tip, 0, 0.0, 0)); hs.position.set(0, 0.112, 0.043); hs.rotation.z = 0; wh.fixed.add(hs); wh.fixed.add(hose([V(0, 0.19, 0.043), V(0.02, 0.24, 0.02), V(0.05, 0.30, -0.03), V(0.06, 0.42, -0.10)], 0.004, 0x2a7fc0)); return { wh, ro, tip, x, ax }; }; s.add(box(2.4, 0.06, 0.06, steel, 0, 1.36, -0.72)); return { s, a: mk(X1, R), b: mk(X2, RS) }; },
  draw(q, t) { const T = k => w('E', k), v = 2.1, om = 2 * v / 1.0, tt = t - E0, a1 = -om * tt * 0.9, a2 = a1 * R / RS;
    for (const [e, a, h] of [[q.a, a1, R - 0.004], [q.b, a2, RS - 0.018]]) { e.wh.spin.rotation.z = a; e.wh.deform(a, h, h < 0.31 ? 0.9 : 0.3); e.ro.rotation.z = -a1 * R / 0.19; e.wh.group.position.y = 0.52 + h; const pul = (((-a / (Math.PI * 2) * 48) % 1) + 1) % 1; e.tip.color.set(0x38bdf8).multiplyScalar(pul < 0.5 ? 5 : 0.7); }
    const u = seg(t, T('the') + 0.1, T('abs') + 0.45), v2 = seg(t, T('a') - 0.35, T('tire') + 0.1); let p = mixV(V(0.55, 1.25, 2.55), V(-0.18, 0.98, 0.55), u), l = mixV(V(0, 0.80, -0.6), V(-0.40, 0.90, -0.6), u); p = mixV(p, V(0.10, 1.08, 2.15), v2); l = mixV(l, V(0.0, 0.80, -0.6), v2); look(p.add(drift(t)), l, 34);
    const foc = lerp(lerp(3.15, 1.15, u), 2.72, v2); shoot(q.s, { focus: foc, blur: 10, aoR: 0.12, exposure: 1.1 });
    O.chip('ABS WHEEL SPEED SENSOR', 490, 90, COL.cyan, k01(t, T('abs') - 0.05) * (1 - k01(t, T('a') - 0.35, 0.2)), pop(t, T('abs')), 40, O.at(q.a.wh.group, cam, V(0, 0.115, 0.05)));
    const k = k01(t, T('soft') - 0.1), n1 = -a1 / (Math.PI * 2), n0 = om * 0.9 * (T('smaller') - E0) / (Math.PI * 2), kc = k01(t, T('spins') - 0.25), y1 = O.at(q.a.wh.group, cam, V(0, 0.37, 0)), y2 = O.at(q.b.wh.group, cam, V(0, 0.37, 0)); O.chip('FULL TIRE', y1[0], 96, COL.green, k, 0, 36); O.chip('SOFT = SMALLER', y2[0], 96, COL.orange, k, pop(t, T('soft')), 36);
    if (kc > 0) { const rpm = 780; O.panel([['WHEEL SPEED', `${rpm} RPM`, COL.green]], y1[0] - 200, 820, kc, 390); O.panel([['WHEEL SPEED', `${Math.round(rpm * R / RS)} RPM`, COL.orange]], y2[0] - 200, 820, kc, 390); O.chip('+11 %', y2[0], 770, COL.orange, k01(t, T('faster') - 0.1), pop(t, T('faster')), 40); O.text('SLOW MOTION · SIZE DIFFERENCE EXAGGERATED', 490, 916, 22, '#c4ccd8', kc, 'center', 700); } } };

// 7 · the 25 % rule on a real dial, then three cold nights
const rule = { build() { const s = new THREE.Scene(); S.studio(s, [[4, 2, V(0, 5.5, 2), 0xfff0dc, 4.5], [3, 3, V(-7, 2, 3), 0xbfd8ff, 2.6]], 0x3a3632, 0.75); const lamp = spot(s, V(1.3, 2.9, 0.9), V(0.1, 1.2, -1.7), 0xffdfb8, 40, 0.7), win = spot(s, V(-2.4, 3.1, -5.2), V(0.1, 1.0, -1.4), 0x9cc4ff, 60, 0.45); const ws = workshop({ windowX: -0.62 }); ws.userData.frost.opacity = 0.55; s.add(ws);
    const sky = mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), -1.2, 3, -14), moon = mesh(new THREE.CircleGeometry(0.38, 40), glow(0xe8efff, 2.4), -1.7, 3, -13.8); s.add(sky, moon, floor(-9, 7, -14, -3, mat('snow', { rep: 0.4 })), firs([[-4.2, -10, 4.2], [-2.6, -11.5, 5.2], [-0.4, -11, 4.4], [1.0, -12, 5]], { snowy: 0.8 }));
    const ga = gauge({ r: 0.235, max: 50, red: 26.25, good: 35, body: 0x2c3138 }); ga.group.position.set(0.16, 1.27, -1.52); ga.group.rotation.x = -0.10; s.add(ga.group, box(0.30, 0.06, 0.2, mat('wood', { rep: 3 }), 0.16, 0.93, -1.56)); const lb = lampBox(0.165); lb.group.position.set(0.62, 1.085, -1.46); lb.group.rotation.y = -0.30; s.add(lb.group); return { s, lamp, win, sky, moon, ga, lb }; },
  draw(q, t) { const f = k => w('F', k), g = k => w('G', k), N = [g('nights'), g('row') + 0.1, g('already') + 0.3, g('crosses') + 0.05], C = [g('few'), ...N];
    const inG = t >= G0 - 0.1, fill = 35 * ease(clamp((t - F0 + 0.1) / 0.8)); let p = 35; if (inG) { p = lerp(35, 30, seg(t, G0 - 0.1, g('few') + 0.1)); N.forEach((n, i) => { p -= (i < 3 ? 1.05 : 1.35) * seg(t, n - 0.12, n + 0.3); }); } else p = t < f('law') ? fill : lerp(35, 26.2, seg(t, f('25') - 0.3, f('percent') + 0.1)) + (35 - 26.2) * seg(t, f('recommended') - 0.1, f('pressure'));
    q.ga.zones(k01(t, f('25') - 0.2, 0.7), k01(t, f('law') - 0.2, 0.3)); q.ga.set(p + 0.05 * Math.sin(t * 10)); const lawOn = !inG && t > f('light') - 0.1 && t < f('recommended') - 0.1, on = inG ? k01(t, g('line') - 0.12, 0.12) : lawOn ? k01(t, f('light') - 0.1, 0.12) : 0; q.lb.set(on);
    // day / night: sun colour cycles with every cold night
    let day = 1; if (inG) { const i = N.filter(n => t > n - 0.25).length, n = N[i - 1]; if (n) { const e = (N[i] ?? n + 1.2) - n; day = 0.5 - 0.5 * Math.cos(clamp((t - n + 0.25) / Math.min(e, 1)) * Math.PI * 2); } day = 1 - (i ? 1 - day : 0); }
    q.sky.material.color.set(0x0c1a3a).lerp(new THREE.Color(0xc9dcf2), day).multiplyScalar(lerp(0.5, 1.15, day)); q.win.color.set(0x5f8fe8).lerp(new THREE.Color(0xffe2bd), day); q.win.intensity = lerp(38, 95, day); q.lamp.intensity = lerp(12, 40, day); q.moon.visible = day < 0.6; q.moon.position.y = 2.6 + 0.9 * (1 - day); q.moon.position.x = -2.1 + 0.5 * day;
    const u = seg(t, G0 - 0.45, G0 + 0.35), z = clamp((t - F0) / 5.5), e = seg(t, g('crosses') - 0.4, g('line') + 0.2); let a = mixV(V(0.42, 1.36, -0.12), V(0.30, 1.32, -0.42), z), l = V(0.345, 1.225, -1.52); a = mixV(a, V(0.42, 1.48, 0.42), u); l = mixV(l, V(0.05, 1.27, -1.6), u); a = mixV(a, V(0.44, 1.36, -0.04), e); l = mixV(l, V(0.33, 1.235, -1.5), e); look(a.add(drift(t, 0.7)), l, 34);
    shoot(q.s, { focus: a.distanceTo(V(0.2, 1.25, -1.48)), blur: 9, aoR: 0.12, exposure: 1.15, bloom: 0.7 });
    if (!inG) { O.chip('RECOMMENDED: 35 PSI', 250, 72, COL.green, k01(t, f('law')), pop(t, f('recommended')), 32); O.chip('−25 % = 26 PSI', 300, 860, COL.red, k01(t, f('25') - 0.1), pop(t, f('percent')), 48); O.chip('LIGHT MUST COME ON', 740, 72, COL.amber, k01(t, f('light') - 0.1), pop(t, f('light')), 32); }
    else { const n = N.slice(0, 4).filter(x => t > x - 0.12).length; O.panel([['COLD NIGHTS', `${n}`, COL.blue], ['PRESSURE', `${p.toFixed(0)} PSI`, p < 26.4 ? COL.red : COL.yellow]], 28, 28, k01(t, G0), 340); O.chip('ALREADY A LITTLE LOW', 560, 860, COL.yellow, k01(t, g('already') - 0.1) * (1 - k01(t, g('crosses') - 0.1)), pop(t, g('already')), 40); O.chip('LIGHT ON', 700, 860, COL.amber, k01(t, g('line') - 0.12), pop(t, g('line')), 54); } } };

// 8 · short trip: tires warm up, light off, air still missing
const TB = w('H', 'still'), TS = I0 + 0.2, V0 = 11.1, XSTOP = 74;
const trip = { build() { const s = new THREE.Scene(), d = V(0.35, 0.40, 0.72); S.sky(s, { dir: d, top: 0x3d78c4, horizon: 0xe2ebf5, sun: 0xffe2b4, clouds: 0.4 }); s.fog = new THREE.Fog(0xd5e2f0, 30, 150); const sun = sunLight(s, d, 0xffe0b6, 5.4, 15, V(0, 0, 0), 4096); s.add(forestRoad({ x0: -50, x1: 170 })); const c = car({ snow: 0.35, frost: 0.15 }); c.lights(3); s.add(c.group); const fl = snowfall(500, [16, 8, 16], 0.03, 0.5); s.add(fl); const sp = [1, -1].map(() => { const e = steam(22); s.add(e); return e; });
    const heat = c.wheels.map(h => { h.userData.wheel.rubber.emissive.set(0xff5a14); h.userData.wheel.wall.emissive.set(0xff5a14); return h.userData.wheel; }); return { s, sun, c, fl, sp, heat }; },
  x: t => { const D = V0 * (TS - TB) / 2; return t < TB ? XSTOP - D - V0 * (TB - t) : t < TS ? XSTOP - D * Math.pow(1 - (t - TB) / (TS - TB), 2) : XSTOP; }, v: t => t < TB ? V0 : t < TS ? V0 * (1 - (t - TB) / (TS - TB)) : 0,
  draw(q, t) { const T = k => w('H', k), x = this.x(t), v = this.v(t), warm = seg(t, T('tires') - 0.1, T('climbs') + 0.4); q.c.group.position.set(x, 0, 1.85); q.c.body.position.y = 0.006 * Math.sin(t * 17) * v / V0; q.c.body.rotation.z = -0.012 * (t > TB && v > 0.3 ? 1 : 0); q.c.roll(x); q.sun.userData.aim(V(x + 1, 0, 0)); q.fl.userData.update(t, V(x, 0, 0), 0.4);
    q.sp.forEach((e, i) => { e.position.set(x - 1.6, 0.14, 1.85 + (i ? -0.8 : 0.8)); e.userData.update(t, V(-1.1, 0.16, i ? -0.12 : 0.12), 1.0, 0.42 * v / V0, 1.3); }); q.heat.forEach(h => { h.rubber.emissiveIntensity = h.wall.emissiveIntensity = 0.10 * warm; });
    const a = seg(t, T('tires') - 0.55, T('warm') + 0.15), b = seg(t, T('climbs') + 0.2, T('light') + 0.2); let p = mixV(V(-6.4, 2.6, 5.6), V(2.3, 0.62, 4.1), a), l = mixV(V(1.2, 0.5, 0.0), V(0.75, 0.52, 1.6), a); p = mixV(p, V(6.6, 1.7, 6.2), b); l = mixV(l, V(0.3, 0.72, 1.2), b); const o = V(x, 0, 0); look(p.add(o).add(drift(t, 1.6)), l.add(o), 34);
    shoot(q.s, { focus: cam.position.distanceTo(V(x + 0.8, 0.6, 2.4)), blur: 11, aoR: 0.35, exposure: 1.0 }); const psi = 26 + 2.5 * warm, k = k01(t, H0 - 0.1), off = t > T('out');
    O.panel([['SPEED', `${Math.round(v * 2.237)} MPH`], ['TIRE TEMP', `${Math.round(28 + 40 * warm)} °F`, warm > 0.5 ? COL.orange : COL.blue], ['PRESSURE', `${psi.toFixed(1)} PSI`, psi > 27 ? COL.green : COL.yellow]], 28, 28, k, 372); O.lamp(880, 108, 1, off ? 0 : 1, k); O.chip('LIGHT OFF ...', 490, 782, COL.green, k01(t, T('out') - 0.1), pop(t, T('out')), 38); O.chip('... BUT STILL ~7 PSI MISSING', 490, 868, COL.red, k01(t, TB - 0.1), pop(t, T('missing')), 40); } };

// 9 · door sticker, then the number on the sidewall
const sticker = { build() { const s = new THREE.Scene(), d = V(-0.5, 0.55, 0.75); S.sky(s, { ...WINTER, dir: d, horizon: 0xdfe5ee }); sunLight(s, d, 0xffdcb0, 3.6, 0.8); s.add(doorSticker()); return { s }; },
  draw(q, t) { const T = k => w('I', k), u = seg(t, I0 - 0.3, T('sticker') + 0.2); look(mixV(V(-0.20, 0.13, 0.62), V(0.035, 0.02, 0.33), u).add(drift(t, 0.25)), mixV(V(0.0, 0.05, 0), V(0.022, 0.018, 0), u), 34); shoot(q.s, { focus: lerp(0.66, 0.33, u), blur: 6, aoR: 0.03, still: true, exposure: 0.95 });
    const a = O.at(q.s, cam, V(0.0785, 0.0245, 0.003)); { const g = lerp(1.25, 1, k01(t, T('number'), 0.3)); O.frame(a[0], a[1], 216 * g, 92 * g, '#16a34a', k01(t, T('number') - 0.05), 8); }; O.chip('DOOR STICKER: USE THIS ✓', 490, 862, COL.green, k01(t, T('door') - 0.1), pop(t, T('door')), 44); } };
const sidewall = { build() { const s = new THREE.Scene(), d = V(-0.75, 0.62, 0.34); S.sky(s, { ...WINTER, dir: d, horizon: 0xdfe5ee, env: 0.8 }); sunLight(s, d, 0xffd9a8, 7.5, 0.6); const wh = wheel(); wh.spin.rotation.z = 0.70; s.add(wh.group); const f = floor(-3, 3, -3, 3, mat('asphalt_frost', { rep: 0.8 })); f.position.y = -R; s.add(f); return { s, wh }; },
  draw(q, t) { const T = k => w('I', k), u = seg(t, T('not') - 0.2, T('tire') + 0.4), a = 1.02, c = V(Math.cos(a) * 0.262, Math.sin(a) * 0.262, 0.115); look(c.clone().add(mixV(V(0.16, 0.12, 0.46), V(0.03, 0.03, 0.30), u)).add(drift(t, 0.25)), c, 34); shoot(q.s, { focus: lerp(0.5, 0.30, u), blur: 5, aoR: 0.03, still: true, exposure: 1.5 }); O.chip('MAX 51 PSI: NOT A TARGET ✗', 490, 862, COL.red, k01(t, T('max') - 0.15), pop(t, T('max')), 44); } };

// 10 · the question, at the frosty wheel
const question = { build: () => { const q = winterStreet(1), ga = gauge({ r: 0.17, red: 26.25, good: 35 }); ga.zones(1, 1); ga.group.position.set(1.10, 0.205, -0.95); ga.group.rotation.set(-0.2, 0.25, 0); q.s.add(ga.group, hose([V(1.09, 0.05, -1.0), V(0.9, 0.03, -1.15), V(0.78, 0.2, -1.42), V(0.82, 0.535, -1.535)], 0.008)); q.ga = ga; return q; },
  draw(q, t) { const T = k => w('I', k), u = clamp((t - Q0) / 2.6); q.ga.set(27 + 8 * seg(t, T('check') - 0.2, T('winter') + 0.5)); q.fl.userData.update(t, V(1, 0, 0)); look(mixV(V(2.55, 0.62, 1.35), V(2.95, 0.80, 1.75), u).add(drift(t)), V(0.75, 0.62, -1.7), 36); shoot(q.s, { focus: 3.0, blur: 10, aoR: 0.25, bloom: 0.25, threshold: 1.6, still: true });
    const k = k01(t, T('check') - 0.15); O.chip('CHECK YOURS IN WINTER?', 490, 80, COL.white, k, pop(t, T('check')), 48); O.chip('YES, MONTHLY', 300, 800, COL.green, k01(t, T('tell') - 0.2), 0, 42); O.chip('NEVER', 720, 800, COL.orange, k01(t, T('tell') - 0.05), 0, 42); O.text('COMMENT BELOW', 490, 890, 34, COL.white, k01(t, T('me') - 0.1)); } };

// 11 · teaser: same speed, same brake point; winter tires stop far shorter. Then the car parks for the follow button
const TBR = K0 + 0.55;
const brake = { build() { const s = new THREE.Scene(), d = V(-0.30, 0.46, 0.70); S.sky(s, { dir: d, top: 0x3d78c4, horizon: 0xe2ebf5, sun: 0xffe2b4, clouds: 0.4 }); s.fog = new THREE.Fog(0xd5e2f0, 30, 150); sunLight(s, d, 0xffe0b6, 5.2, 20, V(8, 0, 0), 4096); s.add(forestRoad({ x0: -45, x1: 80, open: true })); const pk = floor(-45, 80, -3.95, 3.95, mat('snow', { rep: 0.4, bump: 1, detile: true, color: 0xdfe8f4 })); pk.position.y = 0.006; s.add(pk); const a = car({ snow: 0.3 }), b = car({ snow: 0.3, paint: [30, 92, 178] }); a.lights(3); b.lights(3); s.add(a.group, b.group);
    const tr = plain(0x8fa3bd, 0.95), tracks = [1.9, -1.9].flatMap(z => [0.785, -0.785].map(o => { const m = box(1, 0.004, 0.20, tr, 0, 0.0085, z + o); s.add(m); return m; })), fl = snowfall(500, [18, 8, 18], 0.03, 0.5); s.add(fl); const sp = [a, b].map(() => { const e = steam(24); s.add(e); return e; }); return { s, a, b, tracks, fl, sp }; },
  draw(q, t) { const T = k => w('K', k), v0 = 11, pos = d => t < TBR ? v0 * (t - TBR) : Math.min(1, (t - TBR) / (2 * d / v0)) * (2 - Math.min(1, (t - TBR) / (2 * d / v0))) * d, xa = pos(6.2), xb = pos(13.0); q.a.group.position.set(xa, 0, 1.9); q.b.group.position.set(xb, 0, -1.9); q.a.roll(xa); q.b.roll(Math.min(xb, 0) + Math.max(0, xb) * 0.12); q.b.group.rotation.y = 0.10 * seg(t, TBR + 0.3, TBR + 2);
    q.tracks.forEach((m, i) => { const x = (i < 2 ? xa : xb) - 1.3, x0 = -45; m.scale.x = Math.max(0.01, x - x0); m.position.x = (x + x0) / 2; }); q.fl.userData.update(t, V(7, 0, 0)); [[xa, 1.9, 6.2], [xb, -1.9, 13]].forEach(([x, z, d], i) => { const mv = clamp(1 - Math.max(0, t - TBR) / (2 * d / v0)); q.sp[i].position.set(x + 1.0, 0.12, z); q.sp[i].userData.update(t, V(0.5, 0.18, z > 0 ? 0.35 : -0.35), 1.3, 0.5 * mv, 1.4); });
    const u = seg(t, K0 - 0.2, T('shorter') + 0.2), f = seg(t, FOL - 0.5, FOL + 1.2); look(mixV(mixV(V(2.5, 5.2, 12.0), V(8.7, 7.0, 14.0), u), V(11.8, 1.9, 7.4), f).add(drift(t, 2)), mixV(mixV(V(-1.0, 0.2, 0), V(8.5, -0.5, 0.2), u), V(6.6, 0.75, 1.2), f), 38);
    shoot(q.s, { focus: cam.position.distanceTo(V(lerp(9, 7, f), 0.5, lerp(0, 2, f))), blur: lerp(6, 11, f), aoR: 0.4, exposure: 0.95 }); const k = k01(t, T('winter') - 0.1) * (1 - k01(t, FOL - 0.35)), A = O.at(q.a.group, cam, V(0, 0, 1.0)), Bq = O.at(q.b.group, cam, V(0, 1.5, 0)); const cx = v => clamp(v, 200, 780);
    O.chip('WINTER TIRES', cx(A[0]), clamp(A[1] + 75, 80, 860), COL.green, k, pop(t, T('winter')), 36); O.chip('SUMMER TIRES', cx(Bq[0]), clamp(Bq[1] - 40, 80, 860), COL.red, k01(t, T('stop') - 0.1) * (1 - k01(t, FOL - 0.35)), pop(t, T('stop')), 36); O.chip('NEXT: WHY WINTER TIRES STOP SHORTER', 490, 80, COL.yellow, k01(t, FOL - 0.25), 0, 36); } };

// cut list: [start, shot]
export const CUTS = [[0, dash], [2.95, outside], [B0 - 0.12, cold], [C0 - 0.12, sensor], [D0 - 0.12, nightDay], [E0 - 0.12, bench], [F0 - 0.12, rule], [H0 - 0.15, trip], [I0 - 0.1, sticker], [w('I', 'not') - 0.1, sidewall], [Q0 - 0.12, question], [K0 - 0.12, brake]];
const built = new Map();
window.renderFrame = t => { let i = CUTS.length - 1; while (CUTS[i][0] > t + 1e-6) i--; const shot = CUTS[i][1];
  if (!built.has(shot)) { built.clear(); built.set(shot, shot.build()); }
  shot.draw(built.get(shot), t); return O.url(); };
window.cuts = CUTS.map(c => c[0]); console.log('cuts ' + window.cuts.map(c => c.toFixed(2)).join(' '));
window.ready = true;
