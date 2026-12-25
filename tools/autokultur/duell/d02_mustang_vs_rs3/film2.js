// Duell 2: Ford Mustang GT gegen Audi RS 3. Softbox-Studio (Daten) und Tunnel (Fahrt). window.frame(t) -> JPEG. Orte werden erst geladen, wenn sie gebraucht werden.
import * as THREE from 'three'; import { flyer, nightowl } from '/cars_compare/dummy_kostueme.js'; import { studio2, studioAuto, lacke, licht } from '../studio2.js'; import { tunnel2, tunnelAuto, lacke as tLacke, licht as tLicht, autos } from '../tunnel2.js'; import { grad } from '../grad.js';
const W = 1080, H = 1920, gl = document.createElement('canvas'); gl.width = W; gl.height = H; const mb = document.createElement('canvas'); mb.width = W; mb.height = H; const MB = mb.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
const out = document.getElementById('out'), X = out.getContext('2d'); await document.fonts.load('80px AB');
const Z = await (await fetch('zeiten.json')).json(), ST = Z.starts, END = Z.dur, BLAU = 0x0b3f9e, GELB = 0xf2ae00, FARBE = { A: 'rgba(14,58,160,.93)', B: 'rgba(250,190,22,.96)' };
const FA = { hip: [-1.74, .63, -.39], wheel: [-1.33, .98, -.39], r: .178, tilt: .411, scale: .74, lean: -.34, feet: { R: { p: [-.98, .42, -.30], pitch: .7 }, L: { p: [-1.02, .42, -.48], pitch: .6 } } };
const FB = { hip: [-1.50, .62, -.37], wheel: [-1.12, .97, -.37], r: .175, tilt: .411, scale: .76, lean: -.28, feet: { R: { p: [-.74, .42, -.28], pitch: .7 }, L: { p: [-.78, .42, -.46], pitch: .6 } } };
let STU, TUN, A, B; const cam = new THREE.PerspectiveCamera(30, W / H, .05, 400), N = window.subs ?? 5;
async function wagen(name, cx, tr, r, lack, dach, wer, F, l) { const g = await tunnelAuto(name, tLacke(lack, dach), cx, tr, r), d = wer({ scale: F.scale }), k = new THREE.Group(); k.position.x = cx; k.add(d.group); g.userData.body.add(k); Object.assign(g.userData, { dummy: d, F, l }); TUN.userData.wagen.add(g); return g; }
async function ort(o) { if (o === 'stu' && !STU) { STU = await studio2(R, '/licht/'); STU.add(await studioAuto('mustang_gt', lacke(BLAU, BLAU), 1.45, -2.35, -48, '/licht/'), await studioAuto('rs3', lacke(GELB, GELB), 1.265, 2.35, 228, '/licht/')); }
  if (o === 'tun' && !TUN) { TUN = await tunnel2(R, { text: ['MUSTANG VS RS 3', 'WHO WINS?'] }); A = await wagen('mustang_gt', 1.45, .80, .345, BLAU, BLAU, nightowl, FA, 2.38); B = await wagen('rs3', 1.265, .788, .325, GELB, GELB, flyer, FB, 2.18); } }
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
// Studio: k = [Kamera xyz (z oben), Blickpunkt xyz, Bildwinkel]. Tunnel: a, b = [x, z], v = [Tempo Anfang, Ende] m/s, k = [Blick x,y,z, Azimut, Hoehenwinkel, Abstand, Bildwinkel]; Azimut 0 = von vorn, 180 = von hinten.
const S = [
  { ort: 'stu', head: 'ALMOST THE SAME PRICE', f: u => mix([-.7, -15.4, 1.1, 0, 0, 2.5, 54], [.2, -13.2, 1.3, 0, 0, 2.25, 54], sm(u)) },
  { ort: 'stu', head: 'PRICE', data: ['€65,900', '€69,200', 'A'], f: u => u < .5 ? mix([-4.9, -9.6, 1.2, -.9, 0, 1.55, 52], [-3.2, -9.4, 1.35, -1.1, 0, 1.5, 52], u * 2) : mix([3.4, -9.4, 1.35, 1.2, 0, 1.5, 52], [5.0, -9.4, 1.2, 1.1, 0, 1.5, 52], u * 2 - 1) },
  { ort: 'stu', head: 'POWER', data: ['446 HP', '400 HP', 'A'], sub: ['5.0-liter V8', '5-cyl turbo'], f: u => u < .5 ? mix([.6, -7.2, .75, -1.3, -.6, 1.1, 50], [-.7, -7.0, .85, -1.5, -.6, 1.05, 50], u * 2) : mix([-.2, -7.2, .8, 1.5, -.6, 1.1, 50], [1.0, -7.0, .9, 1.6, -.6, 1.05, 50], u * 2 - 1) },
  { ort: 'tun', head: '0–100 KM/H', data: ['4.9 s', '3.8 s', 'B'], d0: 14, v: [5, 24], f: u => ({ a: [.4 - 7 * u * u, 1.7], b: [.4, -1.7], k: [.6 + .6 * u, 1.75, .25 - .9 * u, 14 - 24 * sm(u), 4, 13.2, 48] }) },
  { ort: 'tun', head: 'WEIGHT', data: ['1,836 kg', '1,640 kg', 'B'], sub: ['rear-wheel drive', 'all-wheel drive'], d0: 95, v: [22, 22], f: u => ({ a: [-1.4 - 1.2 * u, 1.7], b: [.7, -1.7], k: [.2, 1.5, -.15, -19 + 34 * u, 3, 12, 48] }) },
  { ort: 'tun', head: 'TOP SPEED', data: ['250 km/h', '250 km/h', '='], d0: 27, v: [27, 27], f: u => ({ a: [.4 * Math.sin(u * 5), -1.65], b: [-.4 * Math.sin(u * 5), 1.65], k: [1.0, 1.9, .05, 186 - 12 * u, 7.5, 13, 50] }) },
  { ort: 'tun', head: 'PRICE DIFFERENCE', data: ['–€3,300', '', 'A'], d0: 40, v: [22, 22], f: u => ({ a: [.8, 1.7], b: [-6.2, -1.7], k: [.4, 1.5, .55, 24 - 15 * u, 3.5, 10.6, 48] }) },
  { ort: 'stu', head: 'WHO WINS FOR YOU?', f: u => mix([1.0, -13.4, 1.4, 0, 0, 2.2, 54], [-.8, -14.4, 1.15, 0, 0, 2.4, 54], u) },
];
function stelle(g, x, z, t, dist, k) { const U = g.userData; g.position.set(x, 0, z); U.body.position.y = Math.sin(t * 13 + z) * .003; U.body.rotation.x = Math.sin(t * 2.3 + z) * .004; U.body.rotation.z = U.nick ?? 0; for (const w in U.wheels) U.wheels[w].userData.spin.rotation.z = -(dist + x) / U.R; U.dummy.drive(t + z, { ...U.F, steer: Math.sin(t * .9 + z) * .06 }); autos.value[k].set(x, z, U.l, .90); }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function overlay(i, t, u) {
  const s = S[i], a = sm((t - ST[i]) / .25); X.save(); X.textAlign = 'center'; X.textBaseline = 'middle';
  // Kopf: VS-Leiste mit beiden Namen, darunter die Kategorie
  X.globalAlpha = 1; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 24; X.shadowOffsetY = 6;
  X.fillStyle = FARBE.A; rr(60, 120, 420, 96, 22); X.fill(); X.fillStyle = FARBE.B; rr(600, 120, 420, 96, 22); X.fill(); X.shadowColor = 'transparent';
  X.font = '44px AB'; X.fillStyle = '#fff'; X.fillText('MUSTANG GT', 262, 170, 370); X.fillStyle = '#111'; X.fillText('AUDI RS 3', 818, 170, 370);
  X.fillStyle = '#fff'; X.beginPath(); X.arc(540, 168, 62, 0, 7); X.fill(); X.fillStyle = '#111'; X.font = '50px AB'; X.fillText('VS', 540, 171);
  X.globalAlpha = a; X.font = '60px AB'; X.lineJoin = 'round'; X.lineWidth = 16; X.strokeStyle = 'rgba(10,12,18,.85)'; X.strokeText(s.head, 540, 290, 980); X.fillStyle = '#fff'; X.fillText(s.head, 540, 290, 980);
  if (s.data) { const p = sm((t - ST[i] - .15) / .35), y = 1560 + (1 - p) * 60; X.globalAlpha = p;
    [[s.data[0], 60, FARBE.A, '#fff', 'A', s.sub?.[0]], [s.data[1], 560, FARBE.B, '#111', 'B', s.sub?.[1]]].forEach(([v, x, bg, fg, id, sub]) => { if (!v) return;
      const win = s.data[2] === id || s.data[2] === '='; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 26; X.fillStyle = bg; rr(x, y, 460, sub ? 200 : 170, 28); X.fill(); X.shadowColor = 'transparent';
      if (win) { X.strokeStyle = '#fff'; X.lineWidth = 10; rr(x, y, 460, sub ? 200 : 170, 28); X.stroke(); }
      X.fillStyle = fg; X.font = (v.length > 8 ? 68 : 84) + 'px AB'; X.fillText(v, x + 230, y + 88, 420); if (sub) { X.font = '34px AB'; X.globalAlpha = p * .8; X.fillText(sub, x + 230, y + 160, 420); X.globalAlpha = p; }
      if (win && s.data[2] !== '=') { X.fillStyle = '#19c25a'; X.beginPath(); X.arc(x + 430, y + 10, 34, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = '34px AB'; X.fillText('✓', x + 430, y + 12); } }); }
  if (i === 7) { const p = sm((t - ST[i] - .4) / .4); X.globalAlpha = p; X.font = '96px AB'; X.lineWidth = 22; X.strokeStyle = 'rgba(10,12,18,.9)'; X.strokeText('COMMENT 👇', 540, 1620); X.fillStyle = '#ffcc1f'; X.fillText('COMMENT 👇', 540, 1620); }
  X.restore();
}
window.frame = async t => {
  let i = ST.findIndex((s, k) => t < (ST[k + 1] ?? 1e9)); if (i < 0) i = S.length - 1; const s = S[i], t0 = i ? ST[i] : 0, T = (ST[i + 1] ?? END) - t0, u = Math.min(1, (t - t0) / T); await ort(s.ort);
  if (s.ort === 'stu') { const r = s.f(u); licht.uEV.value = 1.6; licht.uKon.value = .25; cam.up.set(0, 0, 1); cam.fov = r[6]; cam.position.set(r[0], r[1], r[2]); cam.lookAt(r[3], r[4], r[5]); cam.updateProjectionMatrix(); R.render(STU, cam); grad(X, gl, { kon: 1.04, sat: 1.05, schein: .10, rand: .18 }); }
  else { const n = window.subs ?? N; tLicht.uEV.value = window.ev ?? 1.5; tLicht.uKon.value = .3; R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = tLicht.uEV.value;
    for (let j = 0; j < n; j++) { const tt = t + (j / n - .5) * .55 / 30, w = Math.min(1, Math.max(0, (tt - t0) / T)), r = s.f(w), q = tt - t0, dist = s.d0 + s.v[0] * q + (s.v[1] - s.v[0]) * q * q / (2 * T); tLicht.uWisch.value = .02 + (s.v[0] + (s.v[1] - s.v[0]) * w) * .55 / 30 / n;
      TUN.userData.update(dist); A.userData.nick = B.userData.nick = s.v[1] > s.v[0] ? .012 * (1 - w * .6) : 0; stelle(A, ...r.a, tt, dist, 0); stelle(B, ...r.b, tt, dist, 1);
      const [x, y, z, az, el, d, f] = r.k, a = az * Math.PI / 180, e = el * Math.PI / 180, wk = s.v[1] / 25; cam.up.set(0, 1, 0); cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e) + Math.sin(tt * 9.1) * .006 * wk, z + d * Math.cos(e) * Math.sin(a) + Math.sin(tt * 6.3) * .006 * wk); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); TUN.userData.render(cam, j === 0); MB.globalAlpha = 1 / (j + 1); MB.drawImage(gl, 0, 0); }
    grad(X, mb, { kon: 1.05, sat: 1.06, schein: .26, rand: .2 }); }
  const cut = Math.min(t - t0, (ST[i + 1] ?? 1e9) - t); if (cut < .1 && i > 0) { X.fillStyle = `rgba(255,255,255,${.45 * (1 - cut / .1)})`; X.fillRect(0, 0, W, H); }
  if (!window.ohneText) overlay(i, t, u); return out.toDataURL('image/jpeg', .92);
};
window.dbg = () => ({ R, TUN, STU, A, B, cam }); window.ready = true;
