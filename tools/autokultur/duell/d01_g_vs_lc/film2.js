// Duell 1, Fassung 2: Mercedes G 450 d gegen Toyota Land Cruiser 250. Softbox-Studio (Daten) und Canyon (Gelaende). window.frame(t) -> JPEG. Orte werden erst geladen, wenn sie gebraucht werden.
import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { dummy } from '/cars_compare/dummy.js'; import { armour } from '/cars_compare/dummy_kostueme.js';
import { studio2, studioAuto, lacke, licht } from '../studio2.js'; import { canyon2, hoehe, FURT, autos, WASSER } from '../canyon2.js'; import { grad } from '../grad.js'; import { staub } from '../staub.js';
const W = 1080, H = 1920, gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.getElementById('out'), X = out.getContext('2d'); await document.fonts.load('80px AB');
const Z = await (await fetch('zeiten.json')).json(), ST = Z.starts, END = Z.dur;
const FA = { hip: [-1.42, 1.10, -.40], wheel: [-1.08, 1.33, -.40], r: .185, tilt: .467, scale: .82, lean: -.26, feet: { R: { p: [-.78, .84, -.32], pitch: .5 }, L: { p: [-.80, .84, -.50], pitch: .4 } } };
const FB = { hip: [-1.50, 1.12, -.40], wheel: [-1.14, 1.36, -.40], r: .19, tilt: .467, scale: .82, lean: -.26, feet: { R: { p: [-.84, .86, -.32], pitch: .5 }, L: { p: [-.86, .86, -.50], pitch: .4 } } };
async function car(m, track, r, cx, lack, dach, wer, F) { const c = await loadCar('/cars_compare/models/' + m, materials(lack, dach, { glass: .32 }), { track, R: r }); c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.userData = { ...c.userData, F, cx };
  g.traverse(q => { if (q.isMesh && q.material.clearcoat) q.material.roughness = Math.min(q.material.roughness, .3); }); const d = wer({ scale: F.scale }); c.userData.body.add(d.group); g.userData.dummy = d; return g; }
let STU, CAN, A, B, envFuer = -1; const cam = new THREE.PerspectiveCamera(30, W / H, .05, 1500);
async function ort(o) { if (o === 'stu' && !STU) { STU = await studio2(R, '/licht/'); STU.add(await studioAuto('g25', lacke(0x08090b, 0x08090b), 1.42, -2.35, -48, '/licht/'), await studioAuto('lc250', lacke(0xe6e5e0, 0x101113), 1.575, 2.35, 228, '/licht/')); }
  if (o === 'can' && !CAN) { CAN = await canyon2(R); A = await car('g25', .826, .391, 1.42, 0x0c0d10, 0x0c0d10, o => armour(o), FA); B = await car('lc250', .835, .419, 1.575, 0xe9e9e6, 0x1a1b1d, o => dummy({ label: '01', ...o }), FB); CAN.userData.staub = staub(CAN); CAN.add(A, B); } }
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
// Studio: k = [Kamera xyz (z oben), Blickpunkt xyz, Bildwinkel]. Canyon: a, b = [x, z, Tempo m/s], k = [Blick x,y,z, Azimut, Hoehenwinkel, Abstand, Bildwinkel]; Sonne steht bei Azimut 27.
const S = [
  { ort: 'stu', head: 'G-CLASS VS LAND CRUISER', f: u => mix([-.7, -15.4, 1.1, 0, 0, 2.5, 54], [.2, -13.2, 1.3, 0, 0, 2.25, 54], sm(u)) },
  { ort: 'stu', head: 'PRICE', data: ['€127,592', '€83,990', 'B'], f: u => u < .5 ? mix([-4.9, -9.6, 1.2, -.9, 0, 1.55, 52], [-3.2, -9.4, 1.35, -1.1, 0, 1.5, 52], u * 2) : mix([3.4, -9.4, 1.35, 1.2, 0, 1.5, 52], [5.0, -9.4, 1.2, 1.1, 0, 1.5, 52], u * 2 - 1) },
  { ort: 'stu', head: 'POWER', data: ['367 HP', '205 HP', 'A'], sub: ['6-cyl diesel', '4-cyl diesel'], f: u => u < .5 ? mix([.6, -7.2, .75, -1.3, -.6, 1.25, 50], [-.7, -7.0, .85, -1.5, -.6, 1.2, 50], u * 2) : mix([-.2, -7.2, .8, 1.5, -.6, 1.25, 50], [1.0, -7.0, .9, 1.6, -.6, 1.2, 50], u * 2 - 1) },
  { ort: 'can', head: '0–100 KM/H', data: ['5.8 s', '12.3 s', 'A'], d0: 78, f: u => ({ a: [-.8 + 7.5 * u * u, -1.7, 22], b: [-.8, 1.7, 22], k: [1.4 + 4.5 * u * u, 2.6, .1, 17 - 8 * u, 5, 12.5, 48] }) },
  { ort: 'can', head: 'WATER', data: ['70 cm', '70 cm', '='], f: u => ({ dist: FURT - 5.5 + 5.5 * u, a: [1.2, -1.8, 1.5], b: [-1.4, 1.8, 1.5], k: [.4, 1.9, -.35, 10 + 14 * u, 9, 13, 48] }) },
  { ort: 'can', head: 'GROUND CLEARANCE', data: ['24 cm', '21 cm', 'A'], sub: ['3 locking diffs', ''], d0: 100, f: u => ({ a: [.6, 1.7, 9], b: [-6.5, -1.7, 9], k: [.8, 1.9, .5, 12 + 26 * u, 1.5, 9.4, 48] }) },
  { ort: 'can', head: 'PRICE DIFFERENCE', data: ['', '–€43,602', 'B'], d0: 56, f: u => ({ a: [-7, -1.7, 12], b: [.4, 1.7, 12], k: [.6, 2.0, .5, 34 - 22 * u, 4, 10, 48] }) },
  { ort: 'stu', head: 'WHO WINS FOR YOU?', f: u => mix([1.0, -13.4, 1.4, 0, 0, 2.2, 54], [-.8, -14.4, 1.15, 0, 0, 2.4, 54], u) },
];
function stelle(g, x, z, t, dist) { const U = g.userData, wx = x + dist, yv = hoehe(wx + 1.42, z), yh = hoehe(wx - 1.42, z), q = (hoehe(wx, z - .8) - hoehe(wx, z + .8)) / 1.6; g.position.set(x, (yv + yh) / 2 - .012, z); g.rotation.set(-q * .8 * -1, 0, Math.atan2(yv - yh, 2.84)); U.body.position.y = Math.sin(t * 13 + z) * .005; U.body.rotation.x = Math.sin(t * 2.3 + z) * .006;
  for (const w in U.wheels) U.wheels[w].userData.spin.rotation.z = -dist / U.R; U.dummy.drive(t + z, { ...U.F, steer: Math.sin(t * .9 + z) * .1 }); }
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
  let i = ST.findIndex((s, k) => t < (ST[k + 1] ?? 1e9)); if (i < 0) i = S.length - 1; const s = S[i], t0 = i ? ST[i] : 0, u = Math.min(1, (t - t0) / ((ST[i + 1] ?? END) - t0)); await ort(s.ort); const r = s.f(u);
  if (s.ort === 'stu') { R.shadowMap.enabled = false; R.toneMapping = THREE.NoToneMapping; licht.uEV.value = 1.6; licht.uKon.value = .25; cam.up.set(0, 0, 1); cam.fov = r[6]; cam.position.set(r[0], r[1], r[2]); cam.lookAt(r[3], r[4], r[5]); cam.updateProjectionMatrix(); R.render(STU, cam); grad(X, gl, { kon: 1.04, sat: 1.05, schein: .10, rand: .18 }); }
  else { R.shadowMap.enabled = true; R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1; const v = r.a[2], dist = r.dist ?? s.d0 + (t - t0) * v;
    if (envFuer !== i) { envFuer = i; const vis = [A.visible, B.visible]; A.visible = B.visible = CAN.userData.staub.visible = false; const e = CAN.userData.umgebung((r.dist !== undefined ? s.f(0).dist : s.d0) + 10); A.visible = B.visible = CAN.userData.staub.visible = true; for (const g of [A, B]) g.traverse(q => { if (q.isMesh) for (const m of [q.material].flat()) if (m.isMeshStandardMaterial) { m.envMap = e; m.envMapIntensity = m.clearcoat ? .4 : .8; m.needsUpdate = true; } }); }
    CAN.userData.update(t, dist); [[A, r.a, 0, 2.36], [B, r.b, 1, 2.45]].forEach(([g, p, k, l]) => { stelle(g, p[0], p[1], t, dist); autos.value[k].set(p[0], p[1], l, .93); }); CAN.userData.staub.userData.update(t - t0, dist, v, [r.a, r.b], hoehe, s.head === 'WATER');
    const [x, y, z, az, el, d, f] = r.k, a = az * Math.PI / 180, e = el * Math.PI / 180, wk = v > 5 ? 1 : .2; cam.up.set(0, 1, 0); cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e) + Math.sin(t * 9.1) * .008 * wk, z + d * Math.cos(e) * Math.sin(a) + Math.sin(t * 6.3) * .008 * wk); cam.position.y = Math.max(cam.position.y, hoehe(cam.position.x + dist, cam.position.z) + .35); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); R.render(CAN, cam); grad(X, gl, { ton: 'rgba(255,176,90,.16)' }); }
  const cut = Math.min(t - t0, (ST[i + 1] ?? END) - t); if (cut < .1 && i > 0) { X.fillStyle = `rgba(255,255,255,${.45 * (1 - cut / .1)})`; X.fillRect(0, 0, W, H); }
  if (!window.ohneText) overlay(i, t, u); return out.toDataURL('image/jpeg', .92);
};
window.dbg = () => ({ R, CAN, A, B, cam });
window.ready = true;
