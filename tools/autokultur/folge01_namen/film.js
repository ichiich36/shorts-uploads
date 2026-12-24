// Auto-Kultur Folge 1 "What car names really mean". Autos aus tools/cars_compare (eigener Code), Orte aus orte.js. window.frame(t) -> JPEG
import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { ort, schriften } from '/cars_compare/orte.js';
const W = 1080, H = 1920, gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.getElementById('out'), X = out.getContext('2d'); await schriften(); await document.fonts.load('80px AB');
const Z = await (await fetch('zeiten.json')).json(), ST = Z.starts, END = Z.dur, WORDS = Z.words;
// Autos: Modell, Spur, Radius, cx, Lack, Dach
const AU = { golf: ['golf74', .695, .289, 1.16, 0xd8d2c2, 0xd8d2c2], mustang: ['mustang65', .711, .322, 1.42, 0xb3160f, 0xf3f0e8], supra: ['supra93', .762, .320, 1.30, 0xe9eaec, 0xe9eaec],
  g: ['g79', .7125, .367, 1.25, 0xc9b48a, 0xc9b48a], civic: ['civic73', .650, .278, 1.10, 0xe0a52a, 0xe0a52a], lc: ['fj40', .715, .378, 1.15, 0x2f6fa8, 0xf3f0e8] };
const CAR = {};
for (const [k, [m, track, r, cx, lack, dach]] of Object.entries(AU)) {
  const c = await loadCar('/cars_compare/models/' + m, materials(lack, dach, { glass: .5 }), { track, R: r }); c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.userData = c.userData;
  const t = await new THREE.TextureLoader().loadAsync('/cars_compare/models/' + m + '_boden.png'), v = document.createElement('canvas'), w = v.width = t.image.width, h = v.height = t.image.height, x = v.getContext('2d'); x.drawImage(t.image, 0, 0);
  const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const a = (i / 4) % w, b = Math.floor(i / 4 / w), e = Math.min(a, w - a, b, h - b) / 28; d.data[i + 3] = 255 * Math.pow(1 - d.data[i] / 255, .55) * .95 * Math.min(1, e); d.data[i] = 20; d.data[i + 1] = 16; d.data[i + 2] = 14; } x.putImageData(d, 0, 0);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(v), transparent: true, depthWrite: false })); ao.position.set(-1.6, .02, 0); ao.renderOrder = 1; c.add(ao); CAR[k] = g;
}
const SC = {}, scene = id => SC[id] ??= ort(R, id), cam = new THREE.PerspectiveCamera(34, W / H, .05, 900);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// Szenen je Satz: Ort, Autos [Schluessel, Spur z, Vorsprung x], Kamera(u) -> [ziel x,y,z, az, el, abstand, fov], Ueberschrift, Woerter fuer das grosse Stichwort
const S = [
  { ort: 'usa', autos: [['mustang', -2.2, 0], ['golf', 2.2, -7], ['supra', -2.2, -14], ['civic', 2.2, -21], ['g', -2.2, -28], ['lc', 2.2, -35]], cam: u => [-6 - 12 * u, .9, 0, 30 - 30 * u, 9 + 6 * u, 17 - 2 * u, 34], head: 'WHAT CAR NAMES MEAN', key: [['secret', 'SECRET'], ['six', '6 NAMES']] },
  { ort: 'de', autos: [['golf', -2.2, 0]], cam: u => [0, .75, -2.2, 35 - 70 * u, 10, 9.2, 34], head: 'VOLKSWAGEN GOLF', tag: '1974', key: [['sport', 'SPORT?'], ['gulf', 'GULF STREAM'], ['ocean', 'OCEAN CURRENT']] },
  { ort: 'usa', autos: [['mustang', -2.2, 0]], cam: u => [0, .7, -2.2, -40 + 75 * u, 7 + 6 * u, 10 - u, 34], head: 'FORD MUSTANG', tag: '1965', key: [['designers', 'DESIGNER'], ['p-51', 'P-51'], ['fighter', 'FIGHTER PLANE']] },
  { ort: 'jp', autos: [['supra', -2.2, 0]], cam: u => [0, .6, -2.2, 150 - 50 * u, 8, 9.6, 34], head: 'TOYOTA SUPRA', tag: '1993', key: [['latin', 'LATIN'], ['above', 'ABOVE'], ['beyond', 'BEYOND']] },
  { ort: 'wueste', autos: [['g', -1.5, 0]], cam: u => [0, 1, -1.5, 30 + 40 * u, 11 - 4 * u, 10.5, 34], head: 'MERCEDES G-CLASS', tag: '1979', key: [['g', 'G = ?'], ['geländewagen', 'GELÄNDEWAGEN'], ['off-road', 'OFF-ROAD CAR']] },
  { ort: 'jp', autos: [['civic', 2.2, 0]], cam: u => [0, .6, 2.2, -25 - 60 * u, 9, 8.6, 34], head: 'HONDA CIVIC', tag: '1973', key: [['citizen', 'CITIZEN'], ['everyday', 'EVERYDAY PEOPLE']] },
  { ort: 'wueste', autos: [['lc', -1.5, 0]], cam: u => [0, .95, -1.5, -150 + 60 * u, 9, 10.2, 34], head: 'TOYOTA LAND CRUISER', tag: '1960', key: [['tough', 'TOUGH'], ['rival', 'RIVAL'], ['rover', 'LAND ROVER']] },
  { ort: 'de', autos: [['golf', -2.2, 0], ['mustang', 2.2, -3], ['civic', -2.2, -8], ['supra', 2.2, -11]], cam: u => [-4, .8, 0, 150 + 25 * u, 16, 19, 34], head: 'WHICH ONE SURPRISED YOU?', key: [['comments', 'COMMENT 👇']] },
];
const norm = w => w.toLowerCase().replace(/[^a-z0-9äöü-]/g, '');
function keyAt(i, t) { let k = null, t0 = 0; for (const [w, label] of S[i].key) { const hit = WORDS.find(x => x.s === i && norm(x.w) === w); if (hit && t >= hit.a - .1) { k = label; t0 = hit.a - .1; } } return [k, t0]; }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function overlay(i, t, u) {
  const s = S[i], a = sm((t - ST[i]) / .25);
  // Ueberschrift: Karte mit gelbem Balken links, Jahr als Chip
  X.save(); X.globalAlpha = a; X.font = '64px AB'; const tw = Math.min(X.measureText(s.head).width, 860), bw = tw + 110, bx = (W - bw) / 2, by = 190 - (1 - a) * 30;
  X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 24; X.shadowOffsetY = 8; X.fillStyle = 'rgba(14,18,28,.88)'; rr(bx, by, bw, 116, 26); X.fill(); X.shadowColor = 'transparent';
  X.fillStyle = '#ffcc1f'; rr(bx, by, 18, 116, [26, 0, 0, 26]); X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s.head, bx + 9 + bw / 2, by + 60, 860);
  if (s.tag) { X.font = '40px AB'; const cw = X.measureText(s.tag).width + 44; X.fillStyle = '#ffcc1f'; rr(W / 2 - cw / 2, by + 132, cw, 62, 31); X.fill(); X.fillStyle = '#111'; X.fillText(s.tag, W / 2, by + 165); }
  if (i >= 1 && i <= 6) { for (let k = 1; k <= 6; k++) { X.fillStyle = k === i ? '#ffcc1f' : 'rgba(255,255,255,.55)'; X.beginPath(); X.arc(W / 2 + (k - 3.5) * 34, 128, k === i ? 11 : 8, 0, 7); X.fill(); } }
  // Stichwort gross ueber dem Auto, springt bei jedem neuen Wort leicht auf
  const [k, t0] = keyAt(i, t); if (k) { const p = sm((t - t0) / .18), sc = .7 + .3 * p + .06 * Math.sin(Math.min(1, (t - t0) / .3) * Math.PI); X.translate(W / 2, 1180); X.scale(sc, sc); X.globalAlpha = a * p;
    X.font = (k.length > 12 ? 96 : 120) + 'px AB'; X.lineJoin = 'round'; X.lineWidth = 22; X.strokeStyle = 'rgba(10,12,20,.92)'; X.strokeText(k, 0, 0, 980); X.fillStyle = k.endsWith('?') ? '#ffcc1f' : '#fff'; X.fillText(k, 0, 0, 980); }
  X.restore();
}
window.frame = async t => {
  let i = ST.findIndex((s, k) => t < (ST[k + 1] ?? 1e9)); if (i < 0) i = S.length - 1; const s = S[i], u = (t - ST[i]) / ((ST[i + 1] ?? END) - ST[i]), sc = scene(s.ort);
  Object.values(CAR).forEach(g => g.removeFromParent()); const dist = t * 14;
  for (const [k, z, x0] of s.autos) { const g = CAR[k]; sc.add(g); g.position.set(x0 + Math.sin(t * .7 + z) * .3, 0, z); g.rotation.y = 0; for (const w in g.userData.wheels) g.userData.wheels[w].userData.spin.rotation.z = -dist / g.userData.R; g.userData.body.position.y = Math.sin(t * 9 + z) * .004; }
  const [x, y, z, az, el, d, f] = s.cam(sm(u) * .6 + u * .4), A = az * Math.PI / 180, E = el * Math.PI / 180; cam.fov = f; cam.position.set(x + d * Math.cos(E) * Math.cos(A), y + d * Math.sin(E), z + d * Math.cos(E) * Math.sin(A)); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  sc.userData.update?.(t, dist); sc.userData.vor?.(cam, .003); R.render(sc, cam);
  X.drawImage(gl, 0, 0); const cut = Math.min(t - ST[i], (ST[i + 1] ?? END) - t); if (cut < .12 && i > 0) { X.fillStyle = `rgba(255,255,255,${.5 * (1 - cut / .12)})`; X.fillRect(0, 0, W, H); }
  overlay(i, t, u); return out.toDataURL('image/jpeg', .9);
};
window.ready = true;
