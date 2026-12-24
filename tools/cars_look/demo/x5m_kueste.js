// main car X5 M on the ocean boulevard: 0 front, 1 rear, 2 front close, 3 rear close, 4 side from the kerb; 5 to 9 the same with the black multi-spoke rims
import * as THREE from 'three';
import { Stage, V, loadTextures, tallFov } from '../stage.js';
import { cockpitScreen } from '../sportlimo.js'; import { loadX5M, x5m, XM } from '../x5m.js'; import { dummy } from '../dummy.js'; import { coast, coastLight } from '../kueste.js';
await loadTextures('/tools/cars_look/tex'); await loadX5M(); await Promise.all([600, 700, 800].map(k => document.fonts.load(`${k} 40px Inter`)));
const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 900), s = new THREE.Scene(); coastLight(S, s); s.add(coast());
const P = [[V(7.6, 1.45, 5.6), V(0.15, 1.15, -0.2), 33, 2.5], [V(-7.6, 1.65, 5.6), V(-0.15, 1.15, -0.2), 33, 2.5], [V(4.0, 1.00, 2.0), V(1.95, 0.70, 0.42), 32, 4], [V(-4.1, 1.25, 1.75), V(-2.25, 0.80, 0.32), 32, 4], [V(0.3, 1.05, 11.2), V(0.0, 1.30, 0), 34, 2.5]];
let now = null, key = -1;
const take = k => { if (k === key) return now; if (now) { s.remove(now.c.group); now.c.wheels.forEach(h => h.traverse(m => m.geometry?.dispose())); } const c = x5m({ glass: 0.32, ...(k ? { style: 'turbine', finish: 'schwarz' } : {}) }), d = dummy({ label: '01', scale: 0.82 }), p = dummy({ label: '02', scale: 0.82 }), l = new THREE.PointLight(0xffd9b8, 0.5, 2.8, 1.6); l.position.set(-0.30, 1.36, 0.05); c.body.add(d.group, p.group, l); c.screen(cockpitScreen); s.add(c.group); key = k; return now = { c, d, p }; };
window.renderFrame = t => { const n = Math.round(t), { c, d, p } = take(+(n >= 5)), i = n % 5, [q, z, f, blur] = P[i], a = i === 0 ? 0.30 : 0;
  c.lights(1); c.brake(i === 1 || i === 3 ? 0.5 : 0); c.steer(a); c.roll(0, a * 0.8); d.drive(1, { ...XM.SEAT.driver, steer: a }); p.sit(1, { ...XM.SEAT.passenger, look: [2, 1.4, -6] });
  cam.fov = tallFov(f * 0.72, W, H); cam.updateProjectionMatrix(); cam.position.copy(q); cam.lookAt(z); return S.render(s, cam, { focus: q.distanceTo(z), blur, aoR: 0.25, exposure: 1.05, bloom: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
