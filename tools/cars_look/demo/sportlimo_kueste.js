// test bench: the sporty saloon on the ocean boulevard. 0 front, 1 rear, 2 headlight, 3 tail lamp, 4 cabin, 5 side
import * as THREE from 'three';
import { Stage, V, loadTextures, tallFov } from '../stage.js';
import { loadSport, sport, SPORT, cockpitScreen } from '../sportlimo.js'; import { dummy } from '../dummy.js'; import { coast, coastLight } from '../kueste.js';
await loadTextures('/tools/cars_look/tex'); await loadSport(); await Promise.all([600, 700, 800].map(k => document.fonts.load(`${k} 40px Inter`)));
const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 900), s = new THREE.Scene(); coastLight(S, s); s.add(coast());
const c = sport({ glass: 0.22 }), d = dummy({ label: '01', scale: 0.82 }), p = dummy({ label: '02', scale: 0.82 }); s.add(c.group); c.body.add(d.group, p.group); c.screen(cockpitScreen); const inner = new THREE.PointLight(0xffd9b8, 0, 2.8, 1.6); inner.position.set(-0.30, 1.20, 0.05); c.body.add(inner);
const P = [[V(7.6, 1.35, 5.6), V(0.15, 1.15, -0.2), 33, 2.5], [V(-7.6, 1.55, 5.6), V(-0.15, 1.15, -0.2), 33, 2.5], [V(3.55, 0.92, 1.75), V(1.95, 0.60, 0.50), 30, 5], [V(-3.6, 1.12, 1.9), V(-2.2, 0.80, 0.50), 30, 5], [V(-0.62, 1.20, 0.06), V(0.5, 0.90, -0.20), 56, 3], [V(0.4, 1.25, 11.6), V(0.0, 1.45, 0), 36, 2.5]];
window.renderFrame = t => { const i = Math.round(t), [q, l, f, blur] = P[i], k = i === 0 ? 0.32 : i === 2 ? 0.15 : 0; c.lights(1); inner.intensity = i === 4 ? 0.9 : 0.5; if (i === 1 || i === 3) c.brake(0.5); c.steer(k); c.roll(0, k * 0.8); d.drive(1, { ...SPORT.SEAT.driver, steer: k }); p.sit(1, { ...SPORT.SEAT.passenger, look: [2, 1.3, -6] });
  cam.fov = tallFov(f * 0.72, W, H); cam.updateProjectionMatrix(); cam.position.copy(q); cam.lookAt(l); return S.render(s, cam, { focus: q.distanceTo(l), blur, aoR: 0.25, exposure: 1.05, bloom: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
