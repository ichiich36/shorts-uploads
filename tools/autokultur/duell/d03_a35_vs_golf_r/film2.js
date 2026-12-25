// Duell 3: Mercedes-AMG A 35 gegen VW Golf R. Softbox-Studio (Daten) und verschneiter Bergpass im Abendlicht (Fahrt). window.frame(t) -> JPEG. Orte werden erst geladen, wenn sie gebraucht werden.
import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { dummy } from '/cars_compare/dummy.js'; import { armour } from '/cars_compare/dummy_kostueme.js';
import { studio2, studioAuto, lacke, licht } from '../studio2.js'; import { pass, hoehe, autos } from '../pass.js'; import { grad } from '../grad.js'; import { staub } from '../staub.js';
const W = 1440, H = 2560,   // direkt in Postgroesse gerendert (QUALITAET.md Punkt 12/13), Beschriftung ist auf 1080 gestaltet
   gl = document.createElement('canvas'); gl.width = W; gl.height = H; const mb = document.createElement('canvas'); mb.width = W; mb.height = H; const MB = mb.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.getElementById('out'), X = out.getContext('2d'); await document.fonts.load('80px AB');
const Z = await (await fetch('zeiten.json')).json(), ST = Z.starts, END = Z.dur, ROT = 0xa80d14, BLAU = 0x0b3f9e, FARBE = { A: 'rgba(190,20,28,.94)', B: 'rgba(16,66,176,.94)' };
const FA = { hip: [-1.50, .60, -.37], wheel: [-1.12, .97, -.37], r: .175, tilt: .411, scale: .76, lean: -.28, feet: { R: { p: [-.74, .42, -.28], pitch: .7 }, L: { p: [-.78, .42, -.46], pitch: .6 } } }, FB = FA;
let STU, PAS, A, B, envFuer = -1; const cam = new THREE.PerspectiveCamera(30, W / H, .1, 6000);
async function wagen(m, track, r, cx, lack, wer, F, l) { const c = await loadCar('/cars_compare/models/' + m, materials(lack, lack, { glass: .30 }), { track, R: r }); if (c.userData.inner) c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.userData = { ...c.userData, F, cx, l };
  g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; for (const m of [q.material].flat()) { if (m.clearcoat) { m.roughness = .26; m.metalness = .30; m.clearcoat = 1; m.clearcoatRoughness = .03; } if (m.color?.getHex() === 0xb3160f) { m.emissive = new THREE.Color(1, .0, .0); m.emissiveIntensity = .5; } if (m.color?.getHex() === 0x1c69c4) m.metalness = 0; } } }); const d = wer({ scale: F.scale }); c.userData.body.add(d.group); g.userData.dummy = d; return g; }
async function ort(o) { if (o === 'stu' && !STU) { STU = await studio2(R, '/licht/'); STU.add(await studioAuto('a35', lacke(0x86050b, 0x86050b), 1.29, -2.35, -48, '/licht/'), await studioAuto('golf_r', lacke(0x082f80, 0x082f80), 1.26, 2.35, 228, '/licht/')); }
  if (o === 'pas' && !PAS) { PAS = await pass(R); A = await wagen('a35', .782, .324, 1.29, ROT, o => armour(o), FA, 2.22); B = await wagen('golf_r', .775, .322, 1.26, BLAU, o => dummy({ label: '03', ...o }), FB, 2.15); PAS.userData.staub = staub(PAS, { farbe: [.92, .90, .95], dichte: .55 }); PAS.add(A, B); } }
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
// Studio: k = [Kamera xyz (z oben), Blickpunkt xyz, Bildwinkel]. Pass: a, b = [x, z], v = Tempo m/s, k = [Blick x,y,z, Azimut, Hoehenwinkel, Abstand, Bildwinkel]; Azimut 0 = von vorn, 180 = von hinten, Sonne bei 33.
const S = [
  { ort: 'stu', head: 'WHICH HOT HATCH WINS?', f: u => mix([-.6, -15.8, 1.1, 0, 0, 2.4, 52], [.1, -15.1, 1.2, 0, 0, 2.32, 52], sm(u)) },
  { ort: 'stu', head: 'PRICE', data: ['€60,208', '€56,155', 'B'], f: u => u < .5 ? mix([-4.9, -9.2, 1.1, -1.0, 0, 1.45, 50], [-3.2, -9.0, 1.25, -1.2, 0, 1.4, 50], u * 2) : mix([3.4, -9.0, 1.25, 1.3, 0, 1.4, 50], [5.0, -9.0, 1.1, 1.2, 0, 1.4, 50], u * 2 - 1) },
  { ort: 'stu', head: 'POWER', data: ['306 HP', '333 HP', 'B'], sub: ['+ mild hybrid boost', '2.0-liter turbo'], f: u => u < .55 ? mix([.4, -6.9, .7, -1.35, -.6, .95, 48], [-.8, -6.7, .8, -1.55, -.6, .92, 48], u / .55) : mix([-.2, -6.9, .75, 1.5, -.6, .95, 48], [1.0, -6.7, .85, 1.6, -.6, .92, 48], (u - .55) / .45) },
  { ort: 'pas', head: '0–100 KM/H', data: ['4.7 s', '4.6 s', 'B'], d0: 14, v: [5, 24], f: u => ({ a: [.3, 1.75], b: [.3 + 1.1 * u * u, -1.75], k: [.6 + .4 * u, 1.75, -.15 + .15 * u, 20 - 30 * sm(u), 4.5, 13.3, 48] }) },
  { ort: 'pas', head: 'WEIGHT', data: ['1,645 kg', '1,548 kg', 'B'], d0: 104, v: [20, 20], f: u => ({ a: [-1.2, 1.75], b: [.9 + .5 * u, -1.75], k: [.3, 1.65, -.22 - .04 * u, -24 + 34 * u, 4, 12.9, 48] }) },
  { ort: 'pas', head: 'TRUNK', data: ['350 L', '341 L', 'A'], d0: 30, v: [18, 18], f: u => ({ a: [-.4, -1.75], b: [-.4 - .5 * u, 1.75], k: [-.4, 1.75, .05, 191 - 18 * u, 7, 13, 49] }) },
  { ort: 'pas', head: 'PRICE DIFFERENCE', data: ['', '–€4,053', 'B'], d0: 60, v: [21, 21], f: u => ({ a: [-6.4, 1.75], b: [.8, -1.75], k: [.5, 1.55, -.75 - .12 * u, -14 + 24 * u, 4, 10.6, 48] }) },
  { ort: 'stu', head: 'WHO WINS FOR YOU?', f: u => mix([.5, -15.1, 1.25, 0, 0, 2.32, 52], [-.4, -15.9, 1.1, 0, 0, 2.35, 52], u) },
];
function stelle(g, x, z, t, dist, k) { const U = g.userData; g.position.set(x, -.021, z); U.body.position.y = Math.sin(t * 13 + z) * .003; U.body.rotation.x = Math.sin(t * 2.3 + z) * .005; U.body.rotation.z = U.nick ?? 0; for (const w in U.wheels) U.wheels[w].userData.spin.rotation.z = -(dist + x) / U.R; U.dummy.drive(t + z, { ...U.F, steer: Math.sin(t * .9 + z) * .06 }); autos.value[k].set(x, z, U.l, .88); }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function overlay(i, t, u) {
  const s = S[i], a = sm((t - ST[i]) / .25); X.save(); X.scale(W / 1080, W / 1080); X.textAlign = 'center'; X.textBaseline = 'middle';
  // Kopf: VS-Leiste mit beiden Namen, darunter die Kategorie
  X.globalAlpha = 1; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 24; X.shadowOffsetY = 6;
  X.fillStyle = FARBE.A; rr(60, 120, 420, 96, 22); X.fill(); X.fillStyle = FARBE.B; rr(600, 120, 420, 96, 22); X.fill(); X.shadowColor = 'transparent';
  X.font = '44px AB'; X.fillStyle = '#fff'; X.fillText('AMG A 35', 262, 170, 370); X.fillStyle = '#fff'; X.fillText('GOLF R', 818, 170, 370);
  X.fillStyle = '#fff'; X.beginPath(); X.arc(540, 168, 62, 0, 7); X.fill(); X.fillStyle = '#111'; X.font = '50px AB'; X.fillText('VS', 540, 171);
  X.globalAlpha = a; X.font = '60px AB'; X.lineJoin = 'round'; X.lineWidth = 16; X.strokeStyle = 'rgba(10,12,18,.85)'; X.strokeText(s.head, 540, 290, 980); X.fillStyle = '#fff'; X.fillText(s.head, 540, 290, 980);
  if (s.data) { const p = sm((t - ST[i] - .15) / .35), y = 1560 + (1 - p) * 60; X.globalAlpha = p;
    [[s.data[0], 60, FARBE.A, '#fff', 'A', s.sub?.[0]], [s.data[1], 560, FARBE.B, '#fff', 'B', s.sub?.[1]]].forEach(([v, x, bg, fg, id, sub]) => { if (!v) return;
      const win = s.data[2] === id || s.data[2] === '='; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 26; X.fillStyle = bg; rr(x, y, 460, sub ? 200 : 170, 28); X.fill(); X.shadowColor = 'transparent';
      if (win) { X.strokeStyle = '#fff'; X.lineWidth = 10; rr(x, y, 460, sub ? 200 : 170, 28); X.stroke(); }
      X.fillStyle = fg; X.font = (v.length > 8 ? 68 : 84) + 'px AB'; X.fillText(v, x + 230, y + 88, 420); if (sub) { X.font = '34px AB'; X.globalAlpha = p * .8; X.fillText(sub, x + 230, y + 160, 420); X.globalAlpha = p; }
      if (win && s.data[2] !== '=') { X.fillStyle = '#19c25a'; X.beginPath(); X.arc(x + 430, y + 10, 34, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = '34px AB'; X.fillText('✓', x + 430, y + 12); } }); }
  if (i === 7) { const p = sm((t - ST[i] - .4) / .4); X.globalAlpha = p; X.font = '96px AB'; X.lineWidth = 22; X.strokeStyle = 'rgba(10,12,18,.9)'; X.strokeText('COMMENT 👇', 540, 1620); X.fillStyle = '#ffcc1f'; X.fillText('COMMENT 👇', 540, 1620); }
  X.restore();
}
// Teilbilder um Bruchteile eines Bildpunkts versetzt: glatte Kanten an Scheinwerfern, Fugen und Gittern
const wackel = (j, n) => cam.setViewOffset(W, H, (j + .5) / n - .5, ((j * 2 + 1) % n + .5) / n - .5, W, H);
window.frame = async t => {
  let i = ST.findIndex((s, k) => t < (ST[k + 1] ?? 1e9)); if (i < 0) i = S.length - 1; const s = S[i], t0 = i ? ST[i] : 0, T = (ST[i + 1] ?? END) - t0, u = Math.min(1, (t - t0) / T); await ort(s.ort);
  if (s.ort === 'stu') { const r = s.f(u); R.shadowMap.enabled = false; R.toneMapping = THREE.NoToneMapping; licht.uEV.value = 1.6; licht.uKon.value = .25; cam.up.set(0, 0, 1); cam.fov = r[6]; cam.position.set(r[0], r[1], r[2]); cam.lookAt(r[3], r[4], r[5]); cam.updateProjectionMatrix(); for (let j = 0; j < 4; j++) { wackel(j, 4); R.render(STU, cam); MB.globalAlpha = 1 / (j + 1); MB.drawImage(gl, 0, 0); } cam.clearViewOffset(); grad(X, mb, { kon: 1.04, sat: 1.05, schein: .10, rand: .18 }); }
  else { R.shadowMap.enabled = true; R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.02; const weg = q => s.d0 + s.v[0] * q + (s.v[1] - s.v[0]) * q * q / (2 * T);
    if (envFuer !== i) { envFuer = i; A.visible = B.visible = PAS.userData.staub.visible = false; const e = PAS.userData.umgebung(weg(T / 2)); A.visible = B.visible = PAS.userData.staub.visible = true; for (const g of [A, B]) g.traverse(q => { if (q.isMesh) for (const m of [q.material].flat()) if (m.isMeshStandardMaterial) { m.envMap = e; m.envMapIntensity = m.clearcoat ? 1.05 : .85; m.needsUpdate = true; } }); }
    const n = window.subs ?? 3; for (let j = 0; j < n; j++) { const tt = t + (n > 1 ? (j / n - .33) * .36 / 30 : 0), w = Math.min(1, Math.max(0, (tt - t0) / T)), r = s.f(w), dist = weg(tt - t0), v = s.v[0] + (s.v[1] - s.v[0]) * w; PAS.userData.update(tt, dist); A.userData.nick = B.userData.nick = s.v[1] > s.v[0] ? .012 * (1 - w * .6) : 0; stelle(A, ...r.a, tt, dist, 0); stelle(B, ...r.b, tt, dist, 1); PAS.userData.staub.userData.update(tt - t0, dist, v, [r.a, r.b], hoehe, false);
      const [x, y, z, az, el, d, f] = r.k, a = az * Math.PI / 180, e = el * Math.PI / 180, wk = v / 25; cam.up.set(0, 1, 0); cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e) + Math.sin(tt * 9.1) * .006 * wk, z + d * Math.cos(e) * Math.sin(a) + Math.sin(tt * 6.3) * .006 * wk); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); wackel(j, n); R.render(PAS, cam); MB.globalAlpha = 1 / (j + 1); MB.drawImage(gl, 0, 0); } cam.clearViewOffset();
    grad(X, mb, { kon: 1.22, sat: 1.22, schein: .16, rand: .24 }); }
  const cut = Math.min(t - t0, (ST[i + 1] ?? 1e9) - t); if (cut < .1 && i > 0) { X.fillStyle = `rgba(255,255,255,${.45 * (1 - cut / .1)})`; X.fillRect(0, 0, W, H); }
  if (!window.ohneText) overlay(i, t, u); return out.toDataURL('image/jpeg', .92);
};
window.dbg = () => ({ R, PAS, STU, A, B, cam }); window.ready = true;
