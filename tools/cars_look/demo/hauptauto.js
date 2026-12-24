// test bench for the two candidates (Ali 24.12.2026): studio.: frames 0-9 E-Class, 10-19 X5. 0 front, 1 rear, 2 side, 3 straight front, 4 straight rear, 5 headlight, 6 tail lamp, 7 door, 8 top, 9 cabin
import * as THREE from 'three';
import { Stage, V, floor, loadTextures, plain, sunLight } from '../stage.js';
import { loadE, eklasse, E } from '../eklasse.js'; import { dummy } from '../dummy.js';
const X = await import('../x5.js').catch(() => null);
await loadTextures('/tools/cars_look/tex'); await loadE(); if (X) await X.loadX5();
const S = new Stage(1200, 900), cam = new THREE.PerspectiveCamera(28, 4 / 3, 0.05, 300), s = new THREE.Scene(); S.studio(s, [[7, 3, V(0, 6, 0), 0xffffff, 3.2], [3, 5, V(-8, 2, 5), 0xdcebff, 2.2], [3, 5, V(8, 2, 5), 0xfff0dd, 2.2]], 0x9a9a98, 0.9); sunLight(s, V(0.5, 0.9, 0.7), 0xfff2e2, 2.6, 4, V(0, 0, 0), 4096); s.background = new THREE.Color(0.55, 0.57, 0.60); s.add(floor(-20, 20, -20, 20, plain(0x8d9096, 0.6)));
const cars = [[eklasse({ glass: 0.25 }), E, 0]]; if (X) cars.push([X.x5({ glass: 0.25 }), X.X5, 0.16]);
const crew = cars.map(([c, Q]) => { const d = dummy({ scale: 0.82 }), p = dummy({ scale: 0.82, label: '02' }); s.add(c.group); c.body.add(d.group, p.group); return [d, p, Q]; });
const P = [[V(6.2, 1.5, 4.8), V(0, 0.68, 0)], [V(-6.2, 1.7, 4.8), V(0, 0.7, 0)], [V(0, 0.72, 34), V(0, 0.72, 0), 7.0], [V(34, 0.72, 0), V(0, 0.72, 0), 3.4], [V(-34, 0.72, 0), V(0, 0.72, 0), 3.4], [V(3.7, 1.0, 1.7), V(2.05, 0.66, 0.52)], [V(-3.9, 1.15, 1.9), V(-2.35, 0.80, 0.45)], [V(0.4, 1.55, 3.6), V(0.1, 1.0, 0.2)], [V(2.5, 6.8, 1.6), V(0, 0.6, 0), 38], [V(-0.62, 1.22, 0.04), V(0.5, 0.86, -0.22), 62]];
window.renderFrame = t => { const n = Math.round(t), k = Math.floor(n / 10), [c, Q, up] = cars[k], [d, p] = crew[k], [q0, l0, f = 28] = P[n % 10], q = q0.clone(), l = l0.clone(); if (f > 8 || f === 28) { q.y += up; l.y += up; } else { q.y += up / 2; l.y += up / 2; }
  cars.forEach(([x], i) => { x.group.visible = i === k; }); c.lights(1); c.steer(f < 8 ? 0 : 0.3); c.roll(0, f < 8 ? 0 : 0.1); d.drive(1, { ...Q.SEAT.driver, steer: 0.3 }); p.sit(1, Q.SEAT.passenger); cam.fov = f; cam.near = f < 8 ? 20 : 0.05; cam.updateProjectionMatrix(); cam.position.copy(q); cam.lookAt(l); return S.render(s, cam, { focus: q.distanceTo(l), blur: 0, aoR: 0.25, exposure: 1.0, bloom: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
