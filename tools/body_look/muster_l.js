// Style L sample sheet for Ali (Part 20 "Why you shiver"): 0 overview, 1 goosebumps (main motif), 2 cold sensor close-up, 3 shivering muscle.
import * as THREE from 'three';
import { Stage, tallFov, V, lerp, rng, plain, box, cyl, group, mesh, canvasTex, spot } from '/tools/cars_look/stage.js';
import { thermometer } from '/tools/cars_look/props.js';
import { snowfall } from '/tools/cars_look/env.js';
import { Overlay, COL } from '/tools/cars_look/overlay.js';
import { skinBlock } from '/tools/body_look/haut.js';
import { softTex } from '/tools/cars_look/klima.js';

const W = 1080, H = 1920, S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.005, 200);
await Promise.all([800, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
const look = (p, l, fov = 34) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const head = (sub, col) => { O.text('HOW YOUR BODY WORKS · PART 20', 490, 70, 28, col, 1, 'center', 800); O.text('WHY YOU SHIVER', 490, 125, 62, COL.white); if (sub) O.text(sub, 490, 185, 38, col); };

function studio(cold = 1) { const s = new THREE.Scene(); S.studio(s, [[4, 2.5, V(0, 4, 2), 0xffffff, 3.6], [3, 3, V(-4, 2, 2.5), 0x8fbaff, 3.5 * cold + 1], [3, 3, V(4, 2, 2.5), 0xffc890, 2.6]], 0x1a2230, 0.95);
  s.background = canvasTex(64, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1b2f4a'); q.addColorStop(0.55, '#14202f'); q.addColorStop(1, '#07090d'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  spot(s, V(-1.2, 1.6, 1.4), V(0, 0, 0), 0xa8c8ff, 18 * cold + 4, 0.5); spot(s, V(1.4, 1.8, 1.2), V(0, 0, 0), 0xffd2a8, 14, 0.5, false);
  const plinth = box(1.2, 0.04, 1.2, new THREE.MeshPhysicalMaterial({ color: 0x0e131a, roughness: 0.25, clearcoat: 1 }), 0, -0.32, 0); s.add(plinth); return s; }

const sk = skinBlock({ size: 0.6 }), s0 = studio(); s0.add(sk.group); sk.group.position.y = 0; sk.group.rotation.y = 0.5;
const fl = snowfall(500, [1.6, 1.2, 1.6], 0.006, 0.12, 0xdfefff); fl.position.y = -0.3; s0.add(fl);

// muscle bundle cut open: fascicles with fibres on the cut face, sheath, heat shimmer particles
function muscle() { const g = group(), R = 0.16, L = 0.7;
  const face = canvasTex(1024, 1024, (c, w, h) => { const r = rng(4); c.fillStyle = '#f3e3dc'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.fillStyle = '#b8303a'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 14, 0, 7); c.fill();
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (w / 2 - 90), x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, q = 50 + r() * 40; c.fillStyle = '#f0d2c8'; c.beginPath(); c.arc(x, y, q + 5, 0, 7); c.fill(); c.fillStyle = `hsl(${352 + r() * 8},${58 + r() * 12}%,${38 + r() * 8}%)`; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill();
      for (let k = 0; k < 40; k++) { const b = r() * 6.28, e = Math.sqrt(r()) * (q - 6); c.fillStyle = 'rgba(255,190,190,.35)'; c.beginPath(); c.arc(x + Math.cos(b) * e, y + Math.sin(b) * e, 3 + r() * 3, 0, 7); c.fill(); } } });
  const body = cyl(R, R, L, new THREE.MeshPhysicalMaterial({ color: 0xc0404a, roughness: 0.4, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xffc0c0) }), 0, 0, 0, 64); body.rotation.z = Math.PI / 2; g.add(body);
  const lines = group(); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28, m = box(L * 0.98, 0.0012, 0.002, plain(0xd8888a, 0.4)); m.position.set(0, Math.cos(a) * (R + 0.0005), Math.sin(a) * (R + 0.0005)); m.rotation.x = a; lines.add(m); } g.add(lines);
  const cap = mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshStandardMaterial({ map: face, roughness: 0.55, emissive: 0x401010, emissiveIntensity: 0.25 }), L / 2 + 0.001, 0, 0); cap.rotation.y = Math.PI / 2; g.add(cap);
  const heat = group(), r = rng(8); for (let i = 0; i < 70; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff9a40, transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(lerp(-0.3, 0.3, r()), R + 0.02 + r() * 0.25, lerp(-0.12, 0.12, r())); m.scale.setScalar(0.01 + r() * 0.02); heat.add(m); } g.add(heat);
  const tendon = cyl(0.05, R * 0.9, 0.18, new THREE.MeshPhysicalMaterial({ color: 0xeee6da, roughness: 0.3, clearcoat: 0.7 }), -L / 2 - 0.09, 0, 0, 48); tendon.rotation.z = Math.PI / 2; g.add(tendon);
  return g; }
const s3 = studio(0.4), mu = muscle(); mu.position.set(0, 0, 0); mu.rotation.y = -0.55; s3.add(mu); const th = thermometer(0.5); th.group.position.set(-0.36, -0.3, 0.12); th.group.rotation.y = 0.4; th.set(98.6); // thermometer left out (shows °C)

const SHOTS = [
  () => { sk.update(1.3, { goose: 0.35, signal: 0, flow: 1 }); fl.userData.update(1.3, V(0, 0, 0), 0.05); look(V(0.58, 0.42, 0.95), V(0.0, -0.11, 0.02), 34); O.begin(S.render(s0, cam, { focus: 1.15, blur: 6, aoR: 0.03, exposure: 1.02, bloom: 0.25, threshold: 1.3 }));
    head('YOUR SKIN, CUT OPEN', COL.orange); const at = (n, p) => O.at(sk.at(n), cam, p);
    O.chip('COLD SENSOR', 250, 760, COL.cyan, 1, 0, 32, O.at(sk.at('receptor'), cam)); O.chip('HAIR MUSCLE', 760, 700, COL.orange, 1, 0, 32, O.at(sk.at('muscle'), cam, V(0.02, -0.02, 0))); O.chip('FAT KEEPS HEAT IN', 490, 890, COL.yellow, 1, 0, 32); },
  () => { sk.update(2, { goose: 1, signal: 0.4 }); sk.glow('muscle', 1); fl.userData.update(2, V(0, 0, 0), 0.05); const f = sk.at('muscle'); const p = f.getWorldPosition(V(0, 0, 0)); look(p.clone().add(V(0.16, 0.10, 0.22)), p.clone().add(V(0, 0.012, 0)), 34); O.begin(S.render(s0, cam, { focus: 0.29, blur: 10, aoR: 0.01, exposure: 1.05, bloom: 0.35, threshold: 1.2 })); sk.glow('muscle', 0);
    head('GOOSEBUMPS', COL.orange); O.chip('TINY MUSCLE PULLS THE HAIR UP', 490, 880, COL.orange, 1, 0, 34, O.at(f, cam, V(0.03, -0.03, 0))); },
  () => { sk.update(0.35, { goose: 0.6, signal: 1 }); sk.glow('receptor', 1); fl.userData.update(0.35, V(0, 0, 0), 0.05); const p = sk.at('receptor').getWorldPosition(V(0, 0, 0)); look(p.clone().add(V(0.05, 0.035, 0.12)), p.clone().add(V(-0.01, -0.012, 0)), 34); O.begin(S.render(s0, cam, { focus: 0.13, blur: 12, aoR: 0.01, exposure: 1.05, bloom: 0.5, threshold: 1.0 })); sk.glow('receptor', 0);
    head('THE COLD SIGNAL', COL.cyan); O.chip('COLD SENSOR FIRES', 490, 260, COL.cyan, 1, 0, 40, O.at(sk.at('receptor'), cam)); O.chip('→ BRAIN: "WE ARE BELOW 98.6 °F"', 490, 880, COL.white, 1, 0, 32); },
  () => { look(V(0.50, 0.26, 1.05), V(0.02, -0.06, 0), 34); O.begin(S.render(s3, cam, { focus: 0.85, blur: 7, aoR: 0.03, exposure: 1.15, bloom: 0.35, threshold: 1.2 }));
    head('MUSCLES SHAKE', COL.red); O.chip('FIBRES TWITCH ~10× PER SECOND', 490, 760, COL.red, 1, 0, 34); O.chip('= HEAT', 490, 880, COL.orange, 1, 0, 46); },
];
window.renderFrame = t => { SHOTS[Math.round(t)](); return O.url(); };
window.ready = true;
