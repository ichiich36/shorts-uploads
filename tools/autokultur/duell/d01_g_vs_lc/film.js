// Duell 1: Mercedes G 450 d gegen Toyota Land Cruiser 250. Studio (Daten) und Canyon (Gelaende). window.frame(t) -> JPEG
import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { dummy } from '/cars_compare/dummy.js'; import { armour } from '/cars_compare/dummy_kostueme.js';
import { studio } from '../studio.js'; import { canyon, hoehe, FURT } from '../canyon.js';
const W = 1080, H = 1920, gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.toneMapping = THREE.AgXToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.getElementById('out'), X = out.getContext('2d'); await document.fonts.load('80px AB');
const Z = await (await fetch('zeiten.json')).json(), ST = Z.starts, END = Z.dur, WORDS = Z.words;
const FA = { hip: [-1.42, 1.10, -.40], wheel: [-1.08, 1.33, -.40], r: .185, tilt: .467, scale: .82, lean: -.26, feet: { R: { p: [-.78, .84, -.32], pitch: .5 }, L: { p: [-.80, .84, -.50], pitch: .4 } } };
const FB = { hip: [-1.50, 1.12, -.40], wheel: [-1.14, 1.36, -.40], r: .19, tilt: .467, scale: .82, lean: -.26, feet: { R: { p: [-.84, .86, -.32], pitch: .5 }, L: { p: [-.86, .86, -.50], pitch: .4 } } };
async function car(m, track, r, cx, lack, dach, wer, F) { const c = await loadCar('/cars_compare/models/' + m, materials(lack, dach, { glass: .32 }), { track, R: r }); c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.userData = { ...c.userData, F, cx };
  g.traverse(q => { if (q.isMesh && q.material.clearcoat) { q.material.envMapIntensity = 2.2; q.material.roughness = Math.min(q.material.roughness, .26); } }); const d = wer({ scale: F.scale }); c.userData.body.add(d.group); g.userData.dummy = d; return g; }
const A = await car('g25', .826, .391, 1.42, 0x0c0d10, 0x0c0d10, o => armour(o), FA), B = await car('lc250', .835, .419, 1.575, 0xe9e9e6, 0x1a1b1d, o => dummy({ label: '01', ...o }), FB);
const STU = studio(R), CAN = canyon(R), cam = new THREE.PerspectiveCamera(30, W / H, .05, 900);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// Szenen je Satz. ort, f(u,t) stellt Autos und Kamera, Daten [links G, rechts LC, wer gewinnt 'A'|'B'|'=']
const S = [
  { ort: 'stu', head: 'G-CLASS VS LAND CRUISER', f: u => ({ a: [-3, 0, 0, 0], b: [3, 0, 0, Math.PI], k: [-.5, 1, 0, 78 - 14 * u, 13, 20 - 2 * u, 28] }) },
  { ort: 'stu', head: 'PRICE', data: ['€127,592', '€83,990', 'B'], f: u => ({ a: [-3, 0, 0, 0], b: [3, 0, 0, Math.PI], k: u < .5 ? [-2.4, .9, 0, 35 + 20 * u, 7, 8.5, 32] : [2.6, .95, 0, 145 - 20 * u, 7, 8.8, 32] }) },
  { ort: 'stu', head: 'POWER', data: ['367 HP', '205 HP', 'A'], sub: ['6-cyl diesel', '4-cyl diesel'], f: u => ({ a: [-3, 0, 0, 0], b: [3, 0, 0, Math.PI], k: u < .5 ? [-2.2, .85, 0, 30 + 25 * u, 5, 7.6, 32] : [2.4, .9, 0, 150 - 25 * u, 5, 8, 32] }) },
  { ort: 'can', head: '0–100 KM/H', data: ['5.8 s', '12.3 s', 'A'], f: (u, t) => ({ a: [3 + 6 * u * u, 0, -1.7, 0, 22], b: [0, 0, 1.7, 0, 22], k: [2, 1, 0, 140 + 30 * u, 6, 15, 34] }) },
  { ort: 'can', head: 'WATER', data: ['70 cm', '70 cm', '='], f: (u, t) => ({ a: [0, 0, -1.7, 0, 7], b: [-7, 0, 1.7, 0, 7], furt: FURT - 2.5 - 5 * u, b: [-5.5, 0, 1.7, 0, 7], k: [-3, .3, 0, 72 - 12 * u, 24, 21, 34] }) },
  { ort: 'can', head: 'GROUND CLEARANCE', data: ['24 cm', '21 cm', 'A'], sub: ['3 locking diffs', ''], f: (u, t) => ({ a: [0, 0, -1.7, 0, 10], b: [-8, 0, 1.7, 0, 10], k: [-.5, .5, -1.7, -20 - 40 * u, 2, 7.5, 32] }) },
  { ort: 'can', head: 'PRICE DIFFERENCE', data: ['', '–€43,602', 'B'], f: (u, t) => ({ a: [-9, 0, -1.7, 0, 12], b: [0, 0, 1.7, 0, 12], k: [1.5, .9, 1.7, 40 + 40 * u, 6, 9, 32] }) },
  { ort: 'stu', head: 'WHO WINS FOR YOU?', f: u => ({ a: [-3, 0, 0, 0], b: [3, 0, 0, Math.PI], k: [.5, 1, 0, 105 + 12 * u, 13, 20, 28] }) },
];
function place(g, [x, y, z, yaw, v], sc, t, dist) { g.position.set(x, y, z); g.rotation.set(0, yaw, 0); const U = g.userData; let s = 0;
  if (sc === CAN) { s = dist; const wx = x + U.cx + dist, h = Math.max(hoehe(wx, z), -.42), hf = Math.max(hoehe(wx + 1.4, z), -.42), hr = Math.max(hoehe(wx - 1.4, z), -.42); g.position.y = h * .5 + (hf + hr) * .25; g.rotation.z = Math.atan2(hf - hr, 2.8); U.body.position.y = Math.sin(t * 13 + z) * .006; }
  else U.body.position.y = 0;
  for (const w in U.wheels) U.wheels[w].userData.spin.rotation.z = -s / U.R; U.dummy.drive(t + z, { ...U.F, steer: sc === CAN ? Math.sin(t * .9 + z) * .1 : 0 }); }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function overlay(i, t, u) {
  const s = S[i], a = sm((t - ST[i]) / .25); X.save(); X.textAlign = 'center'; X.textBaseline = 'middle';
  // Kopf: VS-Leiste mit beiden Namen, darunter die Kategorie
  X.globalAlpha = 1; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 24; X.shadowOffsetY = 6;
  X.fillStyle = 'rgba(12,13,16,.9)'; rr(60, 120, 420, 96, 22); X.fill(); X.fillStyle = 'rgba(240,240,236,.95)'; rr(600, 120, 420, 96, 22); X.fill(); X.shadowColor = 'transparent';
  X.font = '44px AB'; X.fillStyle = '#fff'; X.fillText('G-CLASS', 270, 170); X.fillStyle = '#111'; X.fillText('LAND CRUISER', 810, 170, 390);
  X.fillStyle = '#ffcc1f'; X.beginPath(); X.arc(540, 168, 62, 0, 7); X.fill(); X.fillStyle = '#111'; X.font = '50px AB'; X.fillText('VS', 540, 171);
  X.globalAlpha = a; X.font = '60px AB'; X.lineJoin = 'round'; X.lineWidth = 16; X.strokeStyle = 'rgba(10,12,18,.85)'; X.strokeText(s.head, 540, 290, 980); X.fillStyle = '#fff'; X.fillText(s.head, 540, 290, 980);
  if (s.data) { const p = sm((t - ST[i] - .15) / .35), y = 1560 + (1 - p) * 60; X.globalAlpha = p;
    [[s.data[0], 60, 'rgba(12,13,16,.9)', '#fff', 'A', s.sub?.[0]], [s.data[1], 560, 'rgba(240,240,236,.95)', '#111', 'B', s.sub?.[1]]].forEach(([v, x, bg, fg, id, sub]) => { if (!v) return;
      const win = s.data[2] === id || s.data[2] === '='; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 26; X.fillStyle = bg; rr(x, y, 460, sub ? 200 : 170, 28); X.fill(); X.shadowColor = 'transparent';
      if (win) { X.strokeStyle = '#ffcc1f'; X.lineWidth = 10; rr(x, y, 460, sub ? 200 : 170, 28); X.stroke(); }
      X.fillStyle = fg; X.font = (v.length > 8 ? 68 : 84) + 'px AB'; X.fillText(v, x + 230, y + 88, 420); if (sub) { X.font = '34px AB'; X.globalAlpha = p * .8; X.fillText(sub, x + 230, y + 160, 420); X.globalAlpha = p; }
      if (win && s.data[2] !== '=') { X.fillStyle = '#ffcc1f'; X.beginPath(); X.arc(x + 430, y + 10, 30, 0, 7); X.fill(); X.fillStyle = '#111'; X.font = '34px AB'; X.fillText('✓', x + 430, y + 12); } }); }
  if (i === 7) { const p = sm((t - ST[i] - .4) / .4); X.globalAlpha = p; X.font = '96px AB'; X.lineWidth = 22; X.strokeStyle = 'rgba(10,12,18,.9)'; X.strokeText('COMMENT 👇', 540, 1620); X.fillStyle = '#ffcc1f'; X.fillText('COMMENT 👇', 540, 1620); }
  X.restore();
}
window.frame = async t => {
  let i = ST.findIndex((s, k) => t < (ST[k + 1] ?? 1e9)); if (i < 0) i = S.length - 1; const s = S[i], u = Math.min(1, (t - ST[i]) / ((ST[i + 1] ?? END) - ST[i])), sc = s.ort === 'stu' ? STU : CAN;
  A.removeFromParent(); B.removeFromParent(); sc.add(A, B); const r = s.f(u, t); const dist = r.furt !== undefined ? r.furt : (t - ST[i]) * (r.a[4] ?? 0) + i * 37;
  place(A, r.a, sc, t, dist); place(B, r.b, sc, t, dist); sc.userData.update(t, dist);
  const [x, y, z, az, el, d, f] = r.k, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.sin(a));
  if (sc === CAN) cam.position.y = Math.max(cam.position.y, Math.max(hoehe(cam.position.x + dist, cam.position.z), 0) + .5);
  cam.lookAt(x, y + (sc === CAN ? A.position.y * .5 : 0), z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.toneMappingExposure = sc === STU ? 1.1 : .85; R.render(sc, cam); X.drawImage(gl, 0, 0);
  const cut = Math.min(t - ST[i], (ST[i + 1] ?? END) - t); if (cut < .1 && i > 0) { X.fillStyle = `rgba(255,255,255,${.45 * (1 - cut / .1)})`; X.fillRect(0, 0, W, H); }
  overlay(i, t, u); return out.toDataURL('image/jpeg', .9);
};
window.ready = true;
