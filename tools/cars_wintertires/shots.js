// "How Cars Work - Part 26: Why winter tires stop shorter", all 3D, full screen. window.renderFrame(t) -> JPEG 1080 x 1920.
import * as THREE from 'three';
import { Stage, tallFov, V, clamp, ease, seg, lerp, rng, loadTextures, mat, plain, glow, floor, box, cyl, group, mesh, sunLight, spot, canvasTex } from '/tools/cars_look/stage.js';
import { wheel, R } from '/tools/cars_look/wheel.js';
import { loadLimo, limo, LIMO } from '/tools/cars_look/limo.js'; import { dummy } from '/tools/cars_look/dummy.js'; import { flyer } from '/tools/cars_look/dummy_kostueme.js'; import { wrench } from '/tools/cars_look/panne.js';        // example car since 23.12.2026: saloon without a brand (the posted episode still showed the SUV)
import { street, forestRoad, workshop, snowfall, firs } from '/tools/cars_look/env.js';
import { thermometer, cockpit, roller } from '/tools/cars_look/props.js';
import { Overlay, COL, k01, pop } from '/tools/cars_look/overlay.js';

const W = 1080, H = 1920;
const TL = (await (await fetch('/tools/cars_wintertires/timeline.json')).json()).words;
const w = (s, k, n = 1) => TL.filter(x => x.seg === s && x.key === k)[n - 1].start;
await Promise.all([800, 700, 600, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
await loadTextures('/tools/cars_look/tex'); await loadLimo();
const S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 900);
const look = (p, l, fov = 34) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const mixV = (a, b, u) => a.clone().lerp(b, u);
const shoot = (scene, o) => { O.begin(S.render(scene, cam, o)); };
const WINTER = { top: 0x4577b8, horizon: 0xf2d8bf, sun: 0xffd9a6 };
const BLUE_CAR = [30, 92, 178];
// every car has a crash test dummy at the wheel: c.drive(t, steer)
let DN = 0; const car = o => { const c = limo({ glass: 0.22, ...o }), d = dummy({ label: `0${1 + DN++ % 8}`, scale: 0.82 }); c.body.add(d.group); c.drive = (t, a = 0, look) => { c.steer(a); d.drive(t, { ...LIMO.SEAT.driver, steer: a, look }); }; c.drive(0); return c; };
const drift = (t, a = 1) => V(0.012 * a * Math.sin(t * 0.9), 0.008 * a * Math.sin(t * 1.3 + 1), 0.010 * a * Math.sin(t * 0.7 + 2));
const iceMat = () => mat('asphalt_frost', { rep: 0.5, detile: true, color: 0xd6e6f6, roughness: 0.25, roughnessMap: null });

// soft sprites: exhaust, kicked-up snow
function puffs(n = 24, color = 0xe8eef6) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c), g2 = group(), r = rng(3), P = [...Array(n)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, color })); g2.add(m); return [m, r(), r(), r()]; });
  g2.userData.update = (time, dir = V(-0.5, 0.35, 0.1), size = 0.5, op = 0.5, rate = 0.5) => P.forEach(([m, a, b, c2]) => { const u = (time * rate + a) % 1; m.position.set(dir.x * u * 2 + (b - 0.5) * 0.3 * u, dir.y * u * 2 + (c2 - 0.5) * 0.25 * u, dir.z * u * 2 + (a - 0.5) * 0.3 * u); m.scale.setScalar(size * (0.15 + u)); m.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)); }); return g2; }

// near verge: small firs, stones and dry grass in the snow, so the lower part of the full-screen picture is not empty
function verge(x0, x1, z0, z1, hm = 1.4, seed = 5) { const r = rng(seed), g = group(), F = []; for (let x = x0; x < x1; x += 1.6 + 2.4 * r()) F.push([x, lerp(z0, z1, r()), hm * (0.45 + 0.55 * r()), 0.12]); g.add(firs(F, { snowy: 0.75, seed }));
  const n = Math.round((x1 - x0) * 5), geo = new THREE.IcosahedronGeometry(1, 1), st = new THREE.InstancedMesh(geo, mat('snow', { rep: 0.6, bump: 1.2, color: 0xdfe7f2 }), n), rk = new THREE.InstancedMesh(geo, plain(0x55585c, 0.9), Math.round(n / 5)), stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.002, 0.006, 0.42, 5).translate(0, 0.21, 0), plain(0x7a6238, 0.9), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const k = 0.03 + 0.10 * r() * r(); m.compose(V(lerp(x0, x1, r()), 0.16 + 0.1 * r(), lerp(z0 - 0.8, z1, r())), q.setFromEuler(e.set(r() * 6, r() * 6, 0)), V(k * 1.3, k * 0.7, k)); st.setMatrixAt(i, m); }
  for (let i = 0; i < rk.count; i++) { const k = 0.05 + 0.12 * r(); m.compose(V(lerp(x0, x1, r()), 0.18, lerp(z0, z1, r())), q.setFromEuler(e.set(r() * 6, r() * 6, 0)), V(k * 1.4, k, k)); rk.setMatrixAt(i, m); }
  let cx = 0, cz = 0; for (let i = 0; i < n * 3; i++) { if (i % 9 === 0) { cx = lerp(x0, x1, r()); cz = lerp(z0 - 0.4, z1, r()); } m.compose(V(cx + (r() - 0.5) * 0.22, 0.12, cz + (r() - 0.5) * 0.22), q.setFromEuler(e.set((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7)), V(1, 0.6 + 0.9 * r(), 1)); stem.setMatrixAt(i, m); }
  for (const o of [st, rk, stem]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); } return g; }

// two cars brake side by side on an icy road: red on winter tires, blue on all-season tires
function brakeScene() { const s = new THREE.Scene(), d = V(-0.30, 0.46, 0.70); S.sky(s, { ...WINTER, dir: d, clouds: 0.35 }); s.fog = new THREE.Fog(0xe3e3e8, 30, 150); sunLight(s, d, 0xffd9b0, 5.0, 24, V(6, 0, 0), 4096); s.add(forestRoad({ x0: -60, x1: 90, open: true }));
  const ice = floor(-60, 90, -3.95, 3.95, iceMat()); ice.position.y = 0.005; s.add(ice);
  const a = car({ snow: 0.25, frost: 0.2 }), b = car({ snow: 0.25, frost: 0.2, paint: BLUE_CAR }); a.lights(3); b.lights(3); s.add(a.group, b.group);
  const tr = plain(0x9fb2c8, 0.9), tracks = [1.9, -1.9].flatMap(z => [0.795, -0.795].map(o => { const m = box(1, 0.004, 0.20, tr, 0, 0.009, z + o); s.add(m); return m; }));
  s.add(verge(-12, 34, 5.4, 9.2)); const line = box(0.25, 0.006, 8.0, glow(0xffffff, 1.2), 0, 0.011, 0); s.add(line); const fl = snowfall(500, [18, 8, 18], 0.03, 0.5); s.add(fl); const sp = [a, b].map(() => { const e = puffs(24); s.add(e); return e; }); return { s, a, b, tracks, line, fl, sp }; }
const V0 = 11, DW = 14, DA = 20;                 // m/s (~25 mph) and stopping distances: winter 30 % shorter
function brakeDraw(q, t, tb) { const pos = d => t < tb ? V0 * (t - tb) : (u => u * (2 - u))(Math.min(1, (t - tb) / (2 * d / V0))) * d, xa = pos(DW), xb = pos(DA), sl = d => clamp(1 - Math.max(0, t - tb) / (2 * d / V0));
  q.a.group.position.set(xa, 0, 1.9); q.b.group.position.set(xb, 0, -1.9); q.a.roll(Math.min(xa, 0) + Math.max(0, xa) * 0.25); q.b.roll(Math.min(xb, 0) + Math.max(0, xb) * 0.08); q.b.group.rotation.y = 0.07 * Math.sin(Math.PI * clamp((t - tb) / (2 * DA / V0)));
  q.a.drive(t, 0.05 * Math.sin(t * 5) * sl(DW)); q.b.drive(t, 0.45 * Math.sin(t * 7) * sl(DA)); q.a.brake(t > tb ? 1 : 0); q.b.brake(t > tb ? 1 : 0); q.a.body.rotation.z = -0.025 * sl(DW) * (t > tb ? 1 : 0); q.b.body.rotation.z = -0.018 * sl(DA) * (t > tb ? 1 : 0);
  q.tracks.forEach((m, i) => { const x = (i < 2 ? xa : xb) - 1.35, x0 = -60; m.scale.x = Math.max(0.01, x - x0); m.position.x = (x + x0) / 2; m.material.color.set(0x9fb2c8); }); q.line.position.x = 1.35;
  [[xa, 1.9, DW], [xb, -1.9, DA]].forEach(([x, z, d], i) => { q.sp[i].position.set(x + 1.3, 0.1, z); q.sp[i].userData.update(t, V(0.6, 0.15, z > 0 ? 0.35 : -0.35), 1.1, 0.55 * sl(d) * (t > tb ? 1 : 0.3), 1.4); }); q.fl.userData.update(t, V(8, 0, 0));
  return { xa, xb }; }

// ================================================================ shots
const PART = w('A', 'part'), B0 = w('B', 'below'), C0 = w('C', 'winter'), D0 = w('D', 'now'), E0 = w('E', 'the'), F0 = w('F', 'in'), G0 = w('G', 'they'), H0 = w('H', 'look'), I0 = w('I', 'swap'), Q0 = w('I', 'do'), K0 = w('K', 'next'), FOL = w('K', 'follow');

// 1 · hook: both cars already sliding on ice, red stops far earlier
const hook = { build: brakeScene,
  draw(q, t) { const T = k => w('A', k), { xa, xb } = brakeDraw(q, t, -0.35), u = seg(t, T('only') - 0.3, T('tires') + 0.1), p = seg(t, PART - 0.4, B0 - 0.2);
    const mid = V((xa + xb) / 2 + 1.3, 0.35, 0); let cl = mid.clone(), cp = mid.clone().add(V(0.5, 4.3, 10.0)); cp = mixV(cp, V(DW + 2.4, 0.55, 4.3), u); cl = mixV(cl, V(DW + 1.3, 0.36, 2.0), u); cp = mixV(cp, V(DW + 8.0, 3.2, 10.5), p); cl = mixV(cl, V(DW + 0.5, 0.4, 0), p); look(cp.add(drift(t, 1.5)), cl, 38);
    shoot(q.s, { focus: cam.position.distanceTo(mixV(V(DW + 2, 0.5, 0), V(DW + 1.35, 0.36, 2.25), u)), blur: lerp(6, 12, u), aoR: 0.4, exposure: 0.95 });
    const A = O.at(q.a.group, cam, V(0, -0.1, 0.9)), Bp = O.at(q.b.group, cam, V(0, 1.75, 0)), cx = v => clamp(v, 210, 770), k = 1 - k01(t, T('only') - 0.35);
    O.chip('WINTER TIRES', cx(A[0]), clamp(A[1] + 50, 70, 860), COL.green, k, pop(t, 0.05), 36); O.chip('ALL-SEASON', cx(Bp[0]), clamp(Bp[1] - 40, 70, 860), COL.red, k, pop(t, 0.05), 36);
    O.chip('≈ 30 % SHORTER', 490, 860, COL.yellow, k01(t, T('30') - 0.1) * k, pop(t, T('30')), 50); O.chip('ONLY DIFFERENCE: TIRES', 490, 860, COL.white, k01(t, T('tires') - 0.15) * (1 - k01(t, PART - 0.1)), pop(t, T('tires')), 40); } };

// 2 · workshop: it gets cold, the all-season rubber turns hard as a hockey puck
const cold = { build() { const s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5.5, 2), 0xfff0dc, 5], [3, 3, V(-7, 3, 2), 0xbfd8ff, 2.5], [2, 3, V(7, 2, 4), 0xffd2a0, 2]], 0x4a443d, 0.9);
    const lamp = spot(s, V(1.4, 3.3, 1.3), V(0.1, 1.0, -1.6), 0xffdcb0, 62, 0.75), win = spot(s, V(-2.6, 3.2, -5.6), V(0.1, 0.95, -1.3), 0xffc887, 130, 0.42); const ws = workshop({ windowX: -0.98 }); s.add(ws);
    const sky = mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0xffffff }), -1.5, 3, -14); s.add(sky, floor(-9, 7, -14, -3, mat('snow', { rep: 0.4 })), firs([[-4.6, -10, 5], [-3.0, -11.5, 6.4], [-1.6, -10.5, 4.6], [-0.2, -12, 6], [1.2, -10, 5]], { snowy: 0.7 }));
    const wh = wheel({ cut: [0.30, Math.PI - 0.30], brake: false }); wh.group.position.set(0.02, 0.9 + R - 0.002, -1.52); s.add(wh.group);
    const th = thermometer(0.62); th.group.position.set(-0.53, 1.22, -1.50); th.group.rotation.y = 0.22; s.add(th.group, box(0.2, 0.05, 0.16, mat('wood', { rep: 3 }), -0.53, 0.915, -1.53));
    const puck = cyl(0.038, 0.038, 0.025, plain(0x0b0b0d, 0.35, 0.1, { clearcoat: 0.6 }), 0.52, 0.9125 + 0.0125, -1.42, 48); s.add(puck);
    const frost = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.04, 16, 120), new THREE.MeshBasicMaterial({ color: 0xbfdcff, transparent: true, opacity: 0, depthWrite: false })); frost.scale.z = 2.6; wh.group.add(frost);
    const d = dummy({ label: '01' }); s.add(d.group); return { s, ws, lamp, win, sky, wh, th, puck, frost, d }; },
  temp: t => 62 - 34 * seg(t, B0 - 0.2, w('B', 'fahrenheit') + 0.4),
  draw(q, t) { const T = (k, n) => w('B', k, n), F = this.temp(t), c = (62 - F) / 34, hard = seg(t, T('turns') - 0.3, T('hard') + 0.3); q.th.set(F); q.d.point(t, { at: [-0.98, 0, -0.92], yaw: 0.35, target: [-0.33, 1.26, -1.42], arm: 'L', k: seg(t, B0, B0 + 0.7), look: [0, 1.2, -1.5] });
    q.lamp.color.set(0xffdcb0).lerp(new THREE.Color(0xc3dcff), c * 0.85); q.lamp.intensity = lerp(62, 44, c); q.win.color.set(0xffc887).lerp(new THREE.Color(0x9cc4ff), c); q.sky.material.color.set(0xffcf9a).multiplyScalar(1.25).lerp(new THREE.Color(0x8fb2dd), c); q.ws.userData.frost.opacity = c * 0.95;
    q.wh.rubber.color.set(0xffffff).lerp(new THREE.Color(0xa9c3e0), hard * 0.6); q.wh.wall.color.set(0xffffff).lerp(new THREE.Color(0xb8cde6), hard * 0.5); q.wh.rubber.roughness = lerp(1, 0.55, hard); q.frost.material.opacity = 0.10 * hard;
    const pk = seg(t, T('hockey') - 0.45, T('puck') + 0.1), sl = seg(t, T('hard', 2) - 0.25, T('slides') + 0.4); q.puck.position.x = 0.52 + 0.20 * sl; q.puck.rotation.y = t * 2 * sl;
    let p = mixV(V(0.12, 1.50, 0.90), V(0.05, 1.42, 0.30), seg(t, B0, T('hard') + 0.2)), l = V(0.02, 1.22, -1.55); p = mixV(p, V(0.80, 1.13, -1.00), pk); l = mixV(l, V(0.58, 0.95, -1.42), pk); look(p.add(drift(t)), l, 34);
    shoot(q.s, { focus: p.distanceTo(mixV(V(0.02, 1.22, -1.5), V(0.5, 0.93, -1.42), pk)), blur: 10, aoR: 0.14, exposure: lerp(1.15, 1.32, c), tint: new THREE.Color(0xffffff).lerp(new THREE.Color(0xd9e8ff), c) });
    O.chip(`${Math.round(F)} °F`, 200, 90, F < 45 ? COL.blue : COL.orange, 1, pop(t, T('45')), 52); O.chip('BELOW 45 °F', 640, 90, COL.blue, k01(t, T('45') - 0.1), pop(t, T('45')), 44);
    O.chip('NORMAL RUBBER GETS HARD', 490, 860, COL.blue, k01(t, T('normal') - 0.1) * (1 - k01(t, T('hockey') - 0.5)), pop(t, T('hard')), 40);
    O.chip('HARD AS A HOCKEY PUCK', 490, 860, COL.white, k01(t, T('hockey') - 0.3) * (1 - k01(t, T('hard', 2) - 0.2)), pop(t, T('puck')), 42); O.chip('HARD RUBBER SLIDES', 490, 860, COL.red, k01(t, T('hard', 2) - 0.15), pop(t, T('slides')), 46); } };

// 3 · close-up: two tires cut open, pressed onto ice at −20 °F: the hard one barely gives, the winter one stays soft
const NSI = 260;
const compound = { build() { const s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5.5, 2), 0xffffff, 4.5], [3, 3, V(-7, 2, 3), 0xbfd8ff, 3.2], [3, 3, V(7, 2, 3), 0xffd9b0, 2.4]], 0x343a44, 0.9); spot(s, V(-0.8, 3.0, 2.0), V(0, 0.6, -0.6), 0xfff0dc, 70, 0.7); spot(s, V(2.4, 2.4, -1.2), V(0, 0.6, -0.6), 0x9cc8ff, 34, 0.7, false);
    const ws = workshop({ windowX: -1.2 }); ws.position.z = -0.9; ws.userData.frost.opacity = 0.9; s.add(ws); s.add(mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.70, 0.85, 1.15) }), -1, 2, -6));
    const slab = box(1.9, 0.10, 0.62, new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, roughness: 0.12, transmission: 0.3, thickness: 0.1, clearcoat: 1 }), 0, 0.47, -0.6); s.add(slab, box(2.0, 0.42, 0.66, plain(0x3b424c, 0.45, 0.6), 0, 0.21, -0.6));
    const mk = (x, soft) => { const wh = wheel({ cut: [0, Math.PI * 2], brake: false, sipes: soft ? 1 : 0 }); wh.group.position.set(x, 0.52 + R, -0.6); s.add(wh.group); return wh; };
    const a = mk(-0.42, false), b = mk(0.42, true); a.rubber.color.set(0xb4c8e0); a.wall.color.set(0xc4d4e8);
    const si = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0016, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.4) }), NSI); si.frustumCulled = false; b.group.add(si); const r = rng(11), P = [...Array(NSI)].map(() => [Math.PI * (0.12 + 0.76 * r()), 0.3175 + 0.016 * r(), r()]);
    const fl = snowfall(160, [3, 2, 2], 0.012, 0.25); fl.position.set(0, 1, -0.3); s.add(fl); return { s, a, b, si, P, fl }; },
  draw(q, t) { const T = k => w('C', k), soft = seg(t, T('softer') - 0.2, T('rubber') + 0.3), roll = 0.35 * (t - C0);
    const hb = R - lerp(0.004, 0.032, soft); q.a.deform(roll, R - 0.004, 0.25); q.b.deform(roll, hb, lerp(0.3, 1.0, soft)); q.a.group.position.y = 0.52 + R - 0.004; q.b.group.position.y = 0.52 + hb;
    q.b.rubber.emissive.set(0xff7a1a); q.b.rubber.emissiveIntensity = 0.10 * k01(t, T('softer') - 0.1, 0.3) * (1 - k01(t, T('silica') - 0.2, 0.3)) + 0.04 * soft;
    const ks = k01(t, T('silica') - 0.15, 0.4), m = new THREE.Matrix4(); q.P.forEach(([a, rr, d], i) => { const sc = ks * (0.6 + 0.8 * d) * (0.8 + 0.2 * Math.sin(t * 6 + d * 30)); m.makeScale(sc, sc, sc); m.setPosition(Math.cos(a) * rr, Math.sin(a) * rr, 0.0012); q.si.setMatrixAt(i, m); }); q.si.instanceMatrix.needsUpdate = true; q.fl.userData.update(t, V(0, 1, -0.3), 0.3);
    const z = seg(t, T('silica') - 0.5, T('silica') + 0.3), f = seg(t, T('it') - 0.2, T('flexible') + 0.3); let p = mixV(V(0.0, 1.05, 2.05), V(0.47, 1.22, -0.26), z), l = mixV(V(0, 0.80, -0.6), V(0.42, 1.12, -0.6), z); p = mixV(p, V(0.0, 1.03, 1.98), f); l = mixV(l, V(0, 0.80, -0.6), f); look(p.add(drift(t, 0.6)), l, 34);
    shoot(q.s, { focus: p.distanceTo(l), blur: 9, aoR: 0.10, exposure: 1.08 });
    const A = O.at(q.a.group, cam, V(0, 0.40, 0)), Bq = O.at(q.b.group, cam, V(0, 0.40, 0)), kz = 1 - z + f;
    O.chip('ALL-SEASON', A[0], 110, COL.red, k01(t, C0) * clamp(kz), 0, 36); O.chip('WINTER', Bq[0], 110, COL.green, k01(t, C0) * clamp(kz), pop(t, T('winter')), 36);
    O.chip('SOFTER RUBBER', Bq[0], 860, COL.orange, k01(t, T('softer') - 0.1) * (1 - k01(t, T('silica') - 0.3)), pop(t, T('softer')), 36, O.at(q.b.group, cam, V(0, -R + 0.03, 0)));
    O.chip('+ SILICA', 490, 800, COL.white, ks * (1 - k01(t, T('it') - 0.2)), pop(t, T('silica')), 44, O.at(q.b.group, cam, V(Math.cos(Math.PI * 0.5) * 0.325, Math.sin(Math.PI * 0.5) * 0.325, 0)));
    O.chip('HARD · SLIDES', A[0], 860, COL.red, k01(t, T('flexible') - 0.2), 0, 34); O.chip('STAYS FLEXIBLE', Bq[0], 860, COL.green, k01(t, T('flexible') - 0.2), pop(t, T('flexible')), 34); O.chip('−20 °F', 490, 300, COL.blue, k01(t, T('20') - 0.1), pop(t, T('20')), 60); } };

// 4 · close-up: winter tread with thousands of sipes rolls over ice, the edges bite
const NCH = 90;
const sipes = { build() { const s = new THREE.Scene(), d = V(0.80, 0.34, 0.42); S.sky(s, { ...WINTER, dir: d, env: 0.9 }); s.fog = new THREE.Fog(0xe6e2e6, 6, 60); sunLight(s, d, 0xffdcb0, 5.4, 1.2, V(0, 0, 0), 4096);
    const ice = floor(-30, 30, -6, 6, mat('asphalt_frost', { rep: 3.5, color: 0xd6e6f6, roughness: 0.3, roughnessMap: null })); s.add(ice); const bank = floor(-30, 30, -18, -1.6, mat('snow', { rep: 0.5, detile: true }), (x, z) => 0.05 + 0.12 * Math.exp(-Math.pow((z + 2.2) / 0.7, 2))); s.add(bank, firs([[-6, -9, 6], [-2.5, -11, 7], [1.5, -10, 6], [5, -12, 7], [9, -9.5, 6]], { snowy: 0.9 }));
    const wh = wheel({ sipes: 1, rim: 0x9aa0a8 }); wh.group.position.y = R - 0.003; wh.rubber.color.setRGB(1.25, 1.4, 1.7); s.add(wh.group);
    const ch = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0035, 0), plain(0xe9f3ff, 0.2, 0, { transparent: true, opacity: 0.9 }), NCH); ch.frustumCulled = false; s.add(ch); const r = rng(4), P = [...Array(NCH)].map(() => [r(), r(), r(), r()]); return { s, wh, ch, P }; },
  draw(q, t) { const T = k => w('D', k), v = 0.25, x = v * (t - D0) - 0.4; q.wh.group.position.x = x; q.wh.spin.rotation.z = -(x + 0.4) / R;
    const kb = k01(t, T('bite') - 0.1, 0.3), m = new THREE.Matrix4(); q.P.forEach(([a, b, c, d], i) => { const u = ((t * 0.9 + a) % 1), sc = kb * (1 - u) * (0.6 + d); m.makeScale(sc, sc, sc); m.setPosition(x - 0.05 - 0.22 * u, 0.003 + 0.05 * u * (1 - u) * 4 * b, (c - 0.5) * 0.18); q.ch.setMatrixAt(i, m); }); q.ch.instanceMatrix.needsUpdate = true;
    const z = seg(t, T('thousands') - 0.4, T('slits') + 0.2), o = seg(t, T('rolls') - 0.3, T('ice') + 0.2); let p = mixV(V(1.05, 0.45, 0.75), V(0.62, 0.20, 0.20), z), l = mixV(V(0.1, 0.25, 0), V(0.28, 0.13, 0.0), z); p = mixV(p, V(0.55, 0.06, 0.30), o); l = mixV(l, V(0.22, 0.03, 0.0), o);
    const off = V(x, 0, 0); look(p.add(off).add(drift(t, 0.3)), l.add(off), 34); shoot(q.s, { focus: p.distanceTo(l), blur: 9, aoR: 0.05, exposure: 1.4, bloom: 0.3, threshold: 1.5 });
    const tp = O.at(q.wh.group, cam, V(Math.cos(-0.45) * R, Math.sin(-0.45) * R, 0.03)); O.chip('TREAD', 300, 120, COL.white, k01(t, T('tread') - 0.1) * (1 - k01(t, T('thousands') - 0.2)), pop(t, T('tread')), 40);
    O.chip('SIPES: 1,000s OF TINY SLITS', 490, 110, COL.cyan, k01(t, T('sipes') - 0.35), pop(t, T('sipes')), 40, z > 0.6 && o < 0.4 ? tp : null); O.chip('EDGES BITE INTO ICE', 490, 860, COL.green, kb, pop(t, T('bite')), 44); } };

// 5 · close-up: tire cut open on fresh snow, the grooves fill with snow, snow grips snow
const NSN = 3600;
const grooves = { build() { const s = new THREE.Scene(), d = V(0.62, 0.48, 0.58); S.sky(s, { ...WINTER, dir: d, env: 0.9 }); s.fog = new THREE.Fog(0xe6e2e6, 6, 60); sunLight(s, d, 0xffdcb0, 5.0, 1.2, V(0, 0, 0), 4096);
    const sn = floor(-30, 30, -8, 8, mat('snow', { rep: 0.6, detile: true, color: 0xf4f8ff }), (x, z) => 0.012 * Math.sin(x * 9 + z * 4) * 0.3); s.add(sn, firs([[-5, -9, 6], [-1.5, -11, 7], [2.5, -10, 6], [6, -12, 7]], { snowy: 1 }));
    const wh = wheel({ cut: [Math.PI * 0.05, Math.PI * 0.45], sipes: 1, brake: false }); wh.group.position.y = R - 0.006; wh.rubber.color.setRGB(1.25, 1.4, 1.7); s.add(wh.group);
    const sm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0034, 1), new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.7, emissive: 0x6080a0, emissiveIntensity: 0.15 }), NSN); sm.frustumCulled = false; sm.castShadow = true; wh.spin.add(sm);
    const r = rng(9), G = [-0.052, -0.018, 0.018, 0.052], P = [...Array(NSN)].map(() => [r() * Math.PI * 2, G[Math.floor(r() * 4)] + (r() - 0.5) * 0.006, R - 0.0045 - 0.005 * r(), r()]); const fl = snowfall(260, [3, 2, 3], 0.014, 0.3); s.add(fl); return { s, wh, sm, P, fl }; },
  draw(q, t) { const T = (k, n) => w('E', k, n), x = 0.18 * (t - E0); q.wh.group.position.x = x; q.wh.spin.rotation.z = -x / R; const fill = seg(t, T('fill') - 0.3, T('snow') + 0.6), m = new THREE.Matrix4(); q.fl.userData.update(t, V(x, 0, 0), 0.3);
    q.P.forEach(([a, z, rr, d], i) => { const sc = d < fill && !(z > 0 && a > Math.PI * 0.05 && a < Math.PI * 0.45) ? 0.75 + 0.7 * ((i * 0.618) % 1) : 0; m.makeRotationZ(a + i).scale(V(sc, sc * 1.5, sc)); m.setPosition(Math.cos(a) * rr, Math.sin(a) * rr, z); q.sm.setMatrixAt(i, m); }); q.sm.instanceMatrix.needsUpdate = true;
    const gr = seg(t, T('nothing') - 0.3, T('grips') + 0.2); q.sm.material.emissive.set(0x6080a0).lerp(new THREE.Color(0xff8a2a), gr * (1 - seg(t, T('so') - 0.2, T('on'))) * 0.9); q.sm.material.emissiveIntensity = 0.15 + 0.45 * gr;
    const z = seg(t, T('grooves') - 0.4, T('fill') + 0.3), h = seg(t, T('so') - 0.3, T('on') + 0.3); let p = mixV(V(1.0, 0.55, 0.85), V(0.62, 0.22, 0.24), z), l = mixV(V(0.1, 0.25, 0), V(0.26, 0.10, 0.0), z); p = mixV(p, V(1.1, 0.6, 1.0), h); l = mixV(l, V(0.1, 0.22, 0), h);
    const off = V(x, 0, 0); look(p.add(off).add(drift(t, 0.3)), l.add(off), 34); shoot(q.s, { focus: p.distanceTo(l), blur: 9, aoR: 0.06, exposure: 1.25, bloom: 0.25, threshold: 1.6 });
    const gp = O.at(q.wh.group, cam, V(Math.cos(-0.35) * (R - 0.004), Math.sin(-0.35) * (R - 0.004), -0.018)); O.chip('DEEP GROOVES', 300, 120, COL.white, k01(t, T('deep') - 0.1) * (1 - k01(t, T('nothing') - 0.3)), pop(t, T('grooves')), 40, z > 0.6 ? gp : null);
    O.chip('FILL WITH SNOW', 700, 220, COL.cyan, k01(t, T('snow') - 0.2) * (1 - k01(t, T('nothing') - 0.3)), pop(t, T('snow')), 38);
    O.chip('SNOW GRIPS SNOW', 490, 860, COL.orange, k01(t, T('grips') - 0.2), pop(t, T('grips')), 46); O.chip('TIRE HOLDS ON ✓', 490, 120, COL.green, k01(t, T('holds') - 0.15), pop(t, T('holds')), 42); } };

// 6 · the test: replay from above, braking distances measured
const test = { build: brakeScene,
  draw(q, t) { const T = k => w('F', k), tb = T('stop') - 0.4, { xa, xb } = brakeDraw(q, t, tb), u = clamp((t - F0) / (G0 - F0));
    look(mixV(V(3.0, 13, 13), V(10.5, 15, 12), u).add(drift(t, 2)), mixV(V(3.0, 0, 0), V(10.5, 0, 0), u), 44); shoot(q.s, { focus: cam.position.distanceTo(V(10, 0, 0)), blur: 5, aoR: 0.4, exposure: 0.95, still: false });
    const L0 = O.at(q.line, cam), A = O.at(q.a.group, cam, V(1.35, 0, 1.4)), Bq = O.at(q.b.group, cam, V(1.35, 0, -1.4)), kb = k01(t, tb + 0.2);
    O.chip('INDEPENDENT ICE TESTS', 490, 90, COL.white, k01(t, F0), pop(t, T('tests')), 38); O.text('BRAKE', clamp(L0[0], 90, 890), L0[1] - 330, 30, COL.white, k01(t, tb - 0.4));
    if (kb > 0) { O.raw(g => { const s = O.s; g.lineWidth = 10; for (const [p, col] of [[A, COL.green], [Bq, COL.red]]) { const y = p[1] * s + O.oy; g.strokeStyle = col; g.beginPath(); g.moveTo(L0[0] * s, y); g.lineTo(p[0] * s, y); g.stroke(); } }); }
    O.chip('WINTER', clamp(A[0], 150, 830), A[1] + 60, COL.green, kb, 0, 34); O.chip('ALL-SEASON', clamp(Bq[0], 150, 830), Bq[1] - 60, COL.red, kb, 0, 34); O.chip('20–30 % SHORTER', 490, 860, COL.yellow, k01(t, T('20') - 0.1), pop(t, T('percent')), 50); } };

// 7 · steering: red car changes lane, blue car pushes straight on with its wheels turned
const steer = { build() { const s = new THREE.Scene(), d = V(0.40, 0.42, 0.70); S.sky(s, { ...WINTER, dir: d, clouds: 0.35 }); s.fog = new THREE.Fog(0xe3e3e8, 30, 150); const sun = sunLight(s, d, 0xffd9b0, 5.0, 16, V(0, 0, 0), 4096); s.add(forestRoad({ x0: -40, x1: 140, open: true }));
    s.add(verge(-34, 60, 5.0, 6.6, 1.0, 9)); const sn = floor(-40, 140, -3.95, 3.95, mat('snow', { rep: 0.4, bump: 1, detile: true, color: 0xe2eaf4 })); sn.position.y = 0.006; s.add(sn);
    const a = car({ snow: 0.3 }), b = car({ snow: 0.3, paint: BLUE_CAR }); a.lights(3); b.lights(3); s.add(a.group, b.group); const fl = snowfall(500, [18, 8, 18], 0.03, 0.5); s.add(fl); const sp = [a, b].map(() => { const e = puffs(22, 0xf4f7fb); s.add(e); return e; }); return { s, sun, a, b, fl, sp }; },
  draw(q, t) { const T = k => w('G', k), tt = t - G0, v = 8, x = v * tt, st = seg(t, T('turns') - 0.3, T('point') + 0.4);
    const za = 1.9 - 3.5 * seg(t, T('turns') - 0.2, T('it') + 0.6), hd = Math.atan2(-3.5 * (seg(t + 0.05, T('turns') - 0.2, T('it') + 0.6) - seg(t - 0.05, T('turns') - 0.2, T('it') + 0.6)) / 0.1, v);
    q.a.group.position.set(x, 0, za); q.a.group.rotation.y = -hd; q.a.roll(x, 0.25 * Math.sin(Math.PI * clamp((t - T('turns') + 0.2) / 1.6)));
    q.a.drive(t, 0.6 * Math.sin(Math.PI * clamp((t - T('turns') + 0.2) / 1.6))); q.b.drive(t, 0.8 * st); q.b.group.position.set(x - 7.0, 0, -1.9 + 0.25 * st); q.b.group.rotation.y = 0.06 * st; q.b.roll(x * 1.02, 0.32 * st); q.sun.userData.aim(V(x, 0, 0)); q.fl.userData.update(t, V(x, 0, 0), 0.4);
    q.sp[0].position.set(x - 1.4, 0.1, za); q.sp[0].userData.update(t, V(-0.8, 0.15, 0.1), 0.7, 0.35, 1.2); q.sp[1].position.set(x - 8.0, 0.1, -1.9); q.sp[1].userData.update(t, V(-0.8, 0.2, 0.2), 1.0, 0.55 * st + 0.2, 1.4);
    look(V(x - 16.5, 5.0, 8.2).add(drift(t, 1.5)), V(x - 3.4, 0.6, -0.5), 37); shoot(q.s, { focus: cam.position.distanceTo(V(x - 3, 0.6, 0)), blur: 7, aoR: 0.35, exposure: 0.98 });
    const A = O.at(q.a.group, cam, V(0, 1.8, 0)), Bq = O.at(q.b.group, cam, V(0, 1.8, 0)), cx = v2 => clamp(v2, 260, 740);
    O.chip('WINTER: TURNS ✓', cx(A[0]), clamp(A[1] - 50, 70, 860), COL.green, k01(t, T('steer') - 0.2), pop(t, T('turns')), 34); O.chip('ALL-SEASON: SLIDES ON', cx(Bq[0]), clamp(Bq[1] + 290, 70, 860), COL.red, k01(t, T('sliding') - 0.3), pop(t, T('sliding')), 34); O.chip('BETTER STEERING', 490, 90, COL.white, k01(t, G0), pop(t, T('steer')), 40); } };

// 8 · the 3-peak mountain snowflake symbol moulded into the sidewall
const symbolTex = () => canvasTex(512, 512, (g, w2, h2) => { g.clearRect(0, 0, w2, h2); g.lineJoin = 'round'; g.strokeStyle = '#d9dde3'; g.lineWidth = 20; g.beginPath(); g.moveTo(40, 450); g.lineTo(160, 210); g.lineTo(230, 330); g.lineTo(300, 120); g.lineTo(380, 290); g.lineTo(420, 230); g.lineTo(472, 450); g.closePath(); g.stroke();
  g.translate(296, 340); g.lineWidth = 14; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -82); g.moveTo(0, -48); g.lineTo(-22, -70); g.moveTo(0, -48); g.lineTo(22, -70); g.stroke(); } });
const symbol = { build() { const s = new THREE.Scene(), d = V(-0.75, 0.62, 0.34); S.sky(s, { ...WINTER, dir: d, horizon: 0xdfe5ee, env: 0.8 }); sunLight(s, d, 0xffd9a8, 7.0, 0.6); const wh = wheel({ sipes: 1 }); wh.spin.rotation.z = 0.0; s.add(wh.group);
    s.fog = new THREE.Fog(0xe6e2e6, 8, 60); const f = floor(-30, 30, -30, 4, mat('snow', { rep: 0.8, detile: true }), (x, z) => 0.10 * clamp((-z - 1.5) / 2) * (1 + 0.5 * Math.sin(x * 1.3 + z))); f.position.y = -R + 0.01; const fr = firs([[-7, -9, 6], [-4.2, -7, 4.6], [-2.2, -9, 6.4], [-0.6, -7.5, 5], [1.4, -10, 6.5], [3.6, -8, 5.2], [6.4, -10, 6.6]], { snowy: 0.9 }); fr.position.y = -R; s.add(f, fr); const a = 1.40, a0 = -0.13, dec = mesh(new THREE.PlaneGeometry(0.036, 0.036), new THREE.MeshStandardMaterial({ map: symbolTex(), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), Math.cos(a0) * 0.282, Math.sin(a0) * 0.282, 0.1205); dec.rotation.z = a0 - Math.PI / 2; wh.spin.add(dec); return { s, wh, dec, a, a0 }; },
  draw(q, t) { const T = k => w('H', k), u = seg(t, T('symbol') - 0.3, T('sidewall') + 0.3), c = V(Math.cos(q.a) * 0.282, Math.sin(q.a) * 0.282, 0.12); const tw = 0.15 * (1 - u); q.wh.spin.rotation.z = q.a - q.a0 + tw;
    q.dec.material.emissive = new THREE.Color(0xff8a2a); q.dec.material.emissiveIntensity = 0.8 * k01(t, T('mountain') - 0.2, 0.3) * (1 - k01(t, T('it') - 0.2, 0.4));
    const cw = c.clone().applyAxisAngle(V(0, 0, 1), tw); look(cw.clone().add(mixV(V(0.30, 0.22, 0.75), V(0.035, 0.02, 0.20), u)).add(drift(t, 0.2)), cw, 34); shoot(q.s, { focus: lerp(0.85, 0.21, u), blur: 6, aoR: 0.03, still: true, exposure: 1.35 });
    const p = O.at(q.dec, cam); O.frame(p[0], p[1], 300, 300, COL.green, k01(t, T('mountain') - 0.1) * (1 - k01(t, T('it') - 0.3)), 8);
    O.chip('MOUNTAIN + SNOWFLAKE', 490, 110, COL.white, k01(t, T('mountain') - 0.2), pop(t, T('snowflake')), 42); O.chip('PASSED A REAL SNOW TEST ✓', 490, 860, COL.green, k01(t, T('passed') - 0.2), pop(t, T('passed')), 42); } };

// 9 · spring: same street, snow left | spring right, swap back
const spring = { build() { const mk = warm => { const s = new THREE.Scene(), d = warm ? V(0.55, 0.42, 0.75) : V(0.80, 0.26, 0.62); S.sky(s, warm ? { dir: d, top: 0x4b86c9, horizon: 0xffe2b8, sun: 0xffd08a } : { ...WINTER, dir: d, top: 0x3a6cb4, horizon: 0xe6dce0 }); s.fog = new THREE.Fog(warm ? 0xf0dcc0 : 0xd9dbe6, 20, 100); sunLight(s, d, warm ? 0xffc27a : 0xffd9b6, warm ? 5.6 : 4, 5, V(0.8, 0, -1.8), 4096);
      s.add(street({ snow: warm ? 0 : 1, lit: warm ? 0 : 1, season: warm ? 'spring' : undefined })); const c = car({ snow: warm ? 0 : 0.9, frost: warm ? 0 : 0.6 }); c.group.position.set(-0.5, 0, -2.45); s.add(c.group); let fl = null; if (!warm) { fl = snowfall(260, [5, 3, 5], 0.018, 0.4); s.add(fl); } let man = null, lug = null; if (warm) { man = dummy({ label: '03' }); lug = wrench(); s.add(man.group, lug); } return { s, fl, c, man, lug }; }; return { a: mk(false), b: mk(true) }; },
  draw(q, t) { const T = k => w('I', k), sp = seg(t, T('spring') - 0.4, T('spring') + 0.3), push = clamp((t - I0) / 4.5); q.a.fl.userData.update(t, V(0.8, 0, -1));
    look(mixV(V(2.6, 0.9, 2.2), V(2.2, 0.75, 1.6), push).add(drift(t)), V(0.75, 0.40, -1.7), 34); const o = { focus: 2.9, blur: 10, aoR: 0.18, bloom: 0.22, threshold: 1.6 };
    { const X = 0.9255, Z = -1.655, a = 0.5 * Math.sin(t * 2.2) + 0.2, W0 = V(X, 0.334, Z + 0.33), at = k => [W0.x + 0.15 * Math.cos(a + k), W0.y + 0.15 * Math.sin(a + k), W0.z + 0.07]; q.b.lug.position.copy(W0).add(V(0, 0, -0.03)); q.b.lug.rotation.z = a; q.b.man.kneel(t, { at: [X - 0.30, 0, Z + 0.98], yaw: 1.25, target: [X, 0.334, Z], hands: { R: { p: at(0), dir: [-0.2, 0, -1], palm: [0, -1, 0], curl: 0.8, thumb: 0.7 }, L: { p: at(Math.PI), dir: [0.2, 0, -1], palm: [0, -1, 0], curl: 0.8, thumb: 0.7 } } }); }
    S.render(q.a.s, cam, { ...o, exposure: 1.05 }); const x = lerp(W, W / 2, sp), src = S.renderer.domElement; O.raw(g => g.drawImage(src, W / 2 - x / 2, 0, x, H, 0, 0, x, H));
    if (sp > 0.001) { S.render(q.b.s, cam, { ...o, exposure: 0.92 }); O.raw(g => { g.drawImage(src, W / 4, 0, W / 2, H, x, 0, W / 2, H); g.fillStyle = '#f1f5f9'; g.fillRect(x - 3, 0, 6, H); }); }
    const cx = lerp(490, 245, sp), k2 = k01(sp, 0.6, 0.4); O.chip('WINTER', cx, 90, COL.blue, k01(t, I0 - 0.1), 0, 38); O.chip('SPRING', 735, 90, COL.green, k2, pop(t, T('spring')), 38);
    O.chip('SWAP BACK', 735, 760, COL.green, k01(t, T('back') - 0.1) * k2, pop(t, T('back')), 38); O.chip('SOFT RUBBER WEARS FAST IN HEAT', 490, 870, COL.orange, k01(t, T('soft') - 0.15), pop(t, T('wears')), 36); } };

// 10 · the question, at the snowy car
const question = { build() { const s = new THREE.Scene(), d = V(0.72, 0.33, 0.55); S.sky(s, { ...WINTER, dir: d }); s.fog = new THREE.Fog(0xe9dacd, 22, 110); sunLight(s, d, 0xffcd96, 5, 12, V(0, 0, -3), 4096); s.add(street());
    const c = car({ snow: 1, frost: 0.75, sipes: 1 }); c.lights(3); c.group.position.set(-0.5, 0, -2.45); s.add(c.group); const fl = snowfall(500, [12, 6, 12], 0.028, 0.55); s.add(fl); const f = flyer(); s.add(f.group); return { s, c, fl, f }; },
  draw(q, t) { const T = k => w('I', k), u = clamp((t - Q0) / 3.6); q.fl.userData.update(t, V(1, 0, 0)); q.f.time = t; q.f.wind = 0.45; q.f.point(t, { at: [0.15, 0, -0.85], yaw: -0.15, target: [0.9255, 0.36, -1.5], arm: 'L', k: seg(t, Q0 - 0.2, Q0 + 0.6), look: [3.2, 1.3, 1.6] }); look(mixV(V(3.5, 1.15, 2.2), V(3.0, 0.95, 1.55), u).add(drift(t)), mixV(V(0.55, 0.85, -1.5), V(0.6, 0.8, -1.5), u), 34); shoot(q.s, { focus: lerp(4.3, 3.6, u), blur: 7, aoR: 0.25, bloom: 0.25, threshold: 1.6 });
    O.chip('DO YOU RUN WINTER TIRES?', 490, 90, COL.white, k01(t, Q0 - 0.1), pop(t, T('run')), 44); O.chip('YES', 300, 800, COL.green, k01(t, T('tell') - 0.25), 0, 44); O.chip('ALL-SEASON', 700, 800, COL.orange, k01(t, T('tell') - 0.1), 0, 44); O.text('COMMENT BELOW', 490, 890, 34, COL.white, k01(t, T('me') - 0.1)); } };

// 11 · teaser: from the driver's seat the windshield fogs up; then the follow card
const fogTex = () => canvasTex(2048, 1024, (g, w2, h2) => { g.fillStyle = 'rgba(232,238,245,0.62)'; g.fillRect(0, 0, w2, h2); const r = rng(6); for (let i = 0; i < 160; i++) { const x = r() * w2, y = r() * h2, s = 60 + r() * 190, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(244,247,252,.22)'); q.addColorStop(1, 'rgba(244,247,252,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, 2 * s, 2 * s); } for (let i = 0; i < 9000; i++) { const x = r() * w2, y = r() * h2, s = 0.8 + 2.4 * r() * r(); g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(120,135,155,.22)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } }, true);
// dashboard screen: speed, outside temperature, map
const dash = (g, w2, h2) => { g.fillStyle = '#070b12'; g.fillRect(0, 0, w2, h2); g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = w2 * 0.16, q = (t, x, y, s, c, k = 800) => { g.fillStyle = c; g.font = `${k} ${h2 * s}px Inter, sans-serif`; g.fillText(t, x, y); };
  g.strokeStyle = '#27405f'; g.lineWidth = h2 * 0.03; g.beginPath(); g.arc(cx, h2 * 0.52, h2 * 0.38, 2.4, 7.0); g.stroke(); g.strokeStyle = '#5fb0ff'; g.beginPath(); g.arc(cx, h2 * 0.52, h2 * 0.38, 2.4, 4.2); g.stroke(); q('32', cx, h2 * 0.48, 0.30, '#eef3fa'); q('MPH', cx, h2 * 0.70, 0.09, '#8fa0b5', 600);
  q('28 °F', w2 * 0.42, h2 * 0.36, 0.20, '#9cc8ff'); q('7:10 AM', w2 * 0.42, h2 * 0.64, 0.12, '#aab6c6', 600); g.fillStyle = '#0f1a26'; g.fillRect(w2 * 0.60, h2 * 0.08, w2 * 0.37, h2 * 0.84); g.save(); g.beginPath(); g.rect(w2 * 0.60, h2 * 0.08, w2 * 0.37, h2 * 0.84); g.clip(); g.lineCap = 'round';
  for (const [c, l, P] of [['#2b3d52', 14, [[0.58, 0.8], [0.72, 0.6], [1, 0.7]]], ['#2b3d52', 14, [[0.68, 0], [0.74, 0.55], [0.70, 1]]], ['#2b3d52', 10, [[0.86, 0], [0.88, 1]]], ['#3d9bff', 18, [[0.70, 1], [0.74, 0.58], [0.88, 0.62], [0.87, 0]]]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * w2, y * h2)); g.stroke(); } g.restore(); };
const teaser = { build() { const s = new THREE.Scene(), d = V(0.62, 0.30, 0.55); S.sky(s, { ...WINTER, dir: d, env: 0.9 }); s.fog = new THREE.Fog(0xe9dacd, 20, 110); sunLight(s, d, 0xffcd96, 4.5, 5, V(0, 0, 1.9), 4096); s.add(forestRoad({ x0: -20, x1: 120 }));
    const c = car(); c.group.position.set(0, 0, 1.9); s.add(c.group); c.lights(1); c.screen(dash); const cab = new THREE.PointLight(0xffe4c4, 0.30, 2.6, 1.2); cab.position.set(-0.75, 1.22, 0.0); c.body.add(cab);
    const src = c.parts.glass.geometry, P = src.attributes.position, N = src.attributes.normal, ix = src.index.array, keep = [], uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = P.getZ(i) / 1.5 + 0.5; uv[i * 2 + 1] = (P.getX(i) + 0.3) / 1.4; }      // the windscreen itself, taken out of the glass, a hair further inside
    for (let i = 0; i < ix.length; i += 3) if (P.getX(ix[i]) > -0.25 && Math.abs(N.getZ(ix[i])) < 0.6) keep.push(ix[i], ix[i + 1], ix[i + 2]); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', P); fg.setAttribute('normal', N); fg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); fg.setIndex(keep);
    const fog = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: fogTex(), transparent: true, opacity: 0, depthWrite: false, color: 0xffffff, side: THREE.DoubleSide })); fog.renderOrder = 5; fog.position.set(-0.004, -0.004, 0); c.body.add(fog);
    const fl = snowfall(500, [18, 6, 12], 0.028, 0.6); s.add(fl); return { s, c, fog, fl }; },
  draw(q, t) { const T = k => w('K', k), f = seg(t, T('windshield') - 0.2, T('inside') + 0.6); q.c.drive(t, 0.10 * Math.sin(t * 1.4)); q.fog.material.opacity = 0.95 * f; q.fl.userData.update(t, V(7.5, 0, 1.9)); const u = seg(t, K0, FOL); look(mixV(V(-0.64, 1.17, 2.02), V(-0.50, 1.18, 2.00), u).add(drift(t, 0.4)), V(0.5, 1.02, 1.85), 46);
    shoot(q.s, { focus: 1.1, blur: 5, aoR: 0.05, still: false, exposure: 1.15, bloom: 0.4 }); O.chip('NEXT: WHY WINDSHIELDS FOG UP', 490, 90, COL.yellow, k01(t, K0 - 0.1), pop(t, T('fogs')), 36); O.chip('FROM THE INSIDE?', 490, 860, COL.white, k01(t, T('inside') - 0.2) * (1 - k01(t, FOL - 0.3)), pop(t, T('inside')), 44); } };

// cut list: [start, shot]
export const CUTS = [[0, hook], [B0 - 0.12, cold], [C0 - 0.12, compound], [D0 - 0.12, sipes], [E0 - 0.12, grooves], [F0 - 0.12, test], [G0 - 0.12, steer], [H0 - 0.12, symbol], [I0 - 0.12, spring], [Q0 - 0.12, question], [K0 - 0.12, teaser]];
const built = new Map();
window.renderFrame = t => { let i = CUTS.length - 1; while (CUTS[i][0] > t + 1e-6) i--; const shot = CUTS[i][1];
  if (!built.has(shot)) { built.clear(); built.set(shot, shot.build()); }
  shot.draw(built.get(shot), t); return O.url(); };
window.cuts = CUTS.map(c => c[0]); console.log('cuts ' + window.cuts.map(c => c.toFixed(2)).join(' '));
window.ready = true;
