// "How Your Body Works - Part 20: Why you shiver", style L (Teil-21-Stil), full screen. window.renderFrame(t) -> JPEG 1080 x 1920.
// Place: snowy street at the blue hour before sunrise (1 unit = 1 m). On the road stand three crates: a giant block of skin, a muscle bundle,
// and the brain on a stand (cut in half, hypothalamus on the cut face), joined by a yellow nerve cable. Microscope level: a blood vessel with red cells.
import * as THREE from 'three';
import { Stage, tallFov, V, clamp, seg, lerp, rng, loadTextures, plain, glow, box, cyl, group, mesh, spot, sunLight, shadowy, canvasTex } from '/tools/cars_look/stage.js';
import { street, snowfall } from '/tools/cars_look/env.js';
import { softTex } from '/tools/cars_look/klima.js';
import { Overlay, COL, k01, pop } from '/tools/cars_look/overlay.js';
import { skinBlock } from '/tools/body_look/haut.js';
import { brain } from '/tools/body_look/hirn.js';
import { muscle } from '/tools/body_look/muskel.js';
import { vessel } from '/tools/body_look/gefaess.js';
import { mouth } from '/tools/body_look/mund.js';
import { jawCut } from '/tools/body_look/zahn.js';
import { scoop, puffs } from '/tools/body_look/eis.js';

const W = 1080, H = 1920;
const TL = (await (await fetch('/tools/body_zittern/timeline.json')).json()).words;
const w = (s, k, n = 1) => { const x = TL.filter(x => x.seg === s && x.key === k)[n - 1]; if (!x) throw new Error(`word ${s} ${k} ${n}`); return x.start; };
await Promise.all([800, 700, 600, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
await loadTextures('/tools/cars_look/tex');
const S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.01, 200);
const drift = (t, a = 1) => V(0.012 * Math.sin(t * 0.9), 0.008 * Math.sin(t * 1.3 + 1), 0.008 * Math.sin(t * 0.7 + 2)).multiplyScalar(a);
const look = (p, l, fov = 34, shake = 0, t = 0) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); cam.rotateZ(shake * 0.02 * Math.sin(t * 61)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const mv = (a, b, u) => a.clone().lerp(b, u);
const shoot = (s, o) => { s.updateMatrixWorld(); O.begin(S.render(s, cam, { aoR: 0.06, exposure: 1.05, bloom: 0.3, threshold: 1.3, ...o })); };
const bump = (t, t0, a = 0.12, b = 0.5) => clamp((t - t0) / a) * clamp(1 - (t - t0 - a) / b);
const flash = (col, k) => { if (k > 0.01) O.raw(g => { const q = g.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 1150); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(1, `rgba(${col},${0.7 * k})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }); };
const chip = (s, y, col, t, t0, t1 = 1e9, size = 46, pk = t0) => O.chip(s, 490, y, col, k01(t, t0 - 0.12) * (1 - k01(t, t1 - 0.2)), pop(t, pk), size);
const call = (s, x, y, col, obj, p, t, t0, t1 = 1e9, size = 40) => { const q = O.at(obj, cam, p); O.chip(s, x, y, col, k01(t, t0 - 0.12) * (1 - k01(t, t1 - 0.2)), pop(t, t0), size, q); };
const dio = (c, l, o = {}) => ({ focus: c.distanceTo(l), blur: 10, ...o });

// ================================================================ places (built once per worker)
const PL = {}; const once = (k, f) => PL[k] ??= f();
const SKIN = V(0, 0, 2.2), MUS = V(1.15, 0, 2.35), BRN = V(-1.15, 0, 2.15);
const crate = (x, z, h = 0.8, wdt = 0.7) => { const g = group(), wood = canvasTex(512, 512, (c, W2, H2) => { const r = rng(x * 10 + 3); c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, W2, H2); for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(0,0,0,${0.10 + 0.08 * r()})`; c.fillRect(0, i * H2 / 5, W2, 4); } for (let i = 0; i < 220; i++) { c.strokeStyle = `rgba(${60 + r() * 60},${30 + r() * 30},10,.25)`; c.lineWidth = 1 + r() * 2; const y = r() * H2; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W2 / 3, y + r() * 10 - 5, W2 * 2 / 3, y + r() * 10 - 5, W2, y); c.stroke(); } });
  const m = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.75 }); g.add(box(wdt, h, wdt, m, 0, h / 2, 0)); const sn = plain(0xf3f7fc, 0.85); g.add(box(wdt * 0.98, 0.035, wdt * 0.98, sn, 0, h + 0.012, 0)); g.position.set(x, 0, z); return shadowy(g); };
const strasse = () => once('strasse', () => { const s = new THREE.Scene(), dir = V(0.55, 0.10, -0.62);
  S.sky(s, { dir, top: 0x173264, horizon: 0xf2b48e, ground: 0x6c7a8e, sun: 0xffb878, sunPow: 4, clouds: 0.45, env: 0.85 }); s.fog = new THREE.FogExp2(0x6c7fa2, 0.022);
  sunLight(s, dir, 0xffc08a, 1.6, 4, V(0, 0, 2.2), 2048); s.add(new THREE.HemisphereLight(0xa8c4ff, 0x404858, 0.55));
  spot(s, V(-2.2, 3.2, 5.2), V(0, 0.9, 2.2), 0xfff0e0, 60, 0.55); spot(s, V(2.8, 2.0, 4.4), V(0.6, 0.9, 2.2), 0x9fc8ff, 28, 0.6, false);
  s.add(street({ snow: 1, lit: 1 })); for (const [x, z] of [[-8.2, -3.2], [6, -4]]) { const l = new THREE.PointLight(0xffb878, 6, 9, 1.8); l.position.set(x, 3.6, z); s.add(l); }
  s.add(crate(SKIN.x, SKIN.z, 0.8, 0.74), crate(MUS.x, MUS.z, 0.72, 0.6), crate(BRN.x, BRN.z, 0.5, 0.6));
  const sk = skinBlock({ size: 0.6 }); const Hh = -sk.depth.H; sk.group.position.set(SKIN.x, 0.835 + Hh, SKIN.z); sk.group.rotation.y = 0.55; s.add(sk.group);
  const mu = muscle(); mu.group.position.set(MUS.x, 0.755 + 0.165, MUS.z); mu.group.rotation.y = -0.6; s.add(mu.group);
  const br = brain({ hotAt: [0.28, -0.32, 0.03] }); br.scale.setScalar(0.22); br.position.set(BRN.x, 1.30, BRN.z); br.rotation.y = Math.PI - 0.35; s.add(br);
  br.updateMatrixWorld(); const sb = br.localToWorld(V(-0.58, -1.80, 0)), brass = plain(0xb8762c, 0.25, 0.9), ph = sb.y - 0.52, stand = group(cyl(0.025, 0.025, ph, brass, 0, 0.52 + ph / 2, 0, 16), cyl(0.16, 0.18, 0.04, brass, 0, 0.52, 0, 32)); stand.position.set(sb.x, 0, sb.z); shadowy(stand); s.add(stand);   // the pole ends under the brain stem
  // almond next to the brain: the hypothalamus is about this size
  const alm = mesh(new THREE.SphereGeometry(0.028, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x9a5a30, roughness: 0.6, bumpMap: canvasTex(128, 128, (c, a, b) => { const r = rng(5); c.fillStyle = '#888'; c.fillRect(0, 0, a, b); for (let i = 0; i < 400; i++) { c.fillStyle = r() < 0.5 ? '#555' : '#bbb'; c.fillRect(r() * a, r() * b, 3, 1); } }), bumpScale: 3 })); alm.scale.set(1.0, 0.45, 0.62); alm.position.set(BRN.x + 0.26, 0.56, BRN.z + 0.2); alm.rotation.y = 0.5; shadowy(alm); s.add(alm);
  // the big lever (gag): a red-knobbed lever on a little box next to the brain
  const lev = group(), arm = group(cyl(0.012, 0.012, 0.34, plain(0x2a2d33, 0.3, 0.8), 0, 0.17, 0, 12), mesh(new THREE.SphereGeometry(0.035, 20, 14), plain(0xd8202a, 0.3, 0, { clearcoat: 1 }), 0, 0.35, 0)); lev.add(box(0.16, 0.08, 0.12, plain(0x3a4250, 0.4, 0.6), 0, 0.04, 0), arm); arm.position.y = 0.06; lev.position.set(BRN.x - 0.2, 0.5, BRN.z + 0.18); shadowy(lev); s.add(lev);
  // nerve cable from the skin block to the brain
  const cab = [V(SKIN.x - 0.18, 0.62, SKIN.z + 0.22), V(SKIN.x - 0.45, 0.05, SKIN.z + 0.3), V(-0.7, 0.03, BRN.z + 0.35), V(sb.x + 0.12, 0.05, sb.z + 0.28), V(sb.x + 0.05, 0.52, sb.z + 0.2), V(sb.x + 0.03, 0.80, sb.z + 0.05), V(sb.x, sb.y + 0.02, sb.z)], cc = new THREE.CatmullRomCurve3(cab), cm = new THREE.MeshPhysicalMaterial({ color: 0xf4cf3c, roughness: 0.3, clearcoat: 0.8, emissive: 0xe0a010, emissiveIntensity: 0.4 }); const cable = new THREE.Mesh(new THREE.TubeGeometry(cc, 160, 0.014, 12), cm); shadowy(cable); s.add(cable);
  const pm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe8ff).multiplyScalar(4) }), pu = [...Array(9)].map(() => { const m = mesh(new THREE.SphereGeometry(0.022, 14, 10), pm); m.userData.noShadow = true; s.add(m); return m; });
  // teaser: cut jaw block with a scoop of ice cream
  const J = jawCut(); J.group.scale.setScalar(0.14); J.group.position.set(SKIN.x, 0.835 + 0.30, SKIN.z); J.group.rotation.y = 0.35; s.add(J.group); const ice = scoop({ R: 0.62, flavor: 'mint', seed: 4, chips: 80 }); ice.scale.setScalar(0.14); ice.position.set(SKIN.x, 0.835 + 0.30 + 0.16, SKIN.z); s.add(ice);
  const sf = snowfall(1600, [9, 5, 9], 0.02, 0.45, 0xe8f0ff); s.add(sf);
  const breath = puffs(18, softTex(), 0xdfeaff, 3); s.add(breath);
  const all = { skin: [sk.group], mus: [mu.group], brain: [br, stand, alm, lev, cable, ...pu], jaw: [J.group, ice] };
  return { s, sk, mu, br, cc, cm, pu, lev, arm, alm, J, ice, sf, breath, show(...k) { for (const n in all) all[n].forEach(o => { o.visible = k.includes(n); }); } }; });
const mikro = () => once('mikro', () => { const s = new THREE.Scene(); s.background = new THREE.Color(0x231a22); S.studio(s, [[8, 5, V(0, 8, 3), 0xfff0dc, 3.4], [5, 6, V(-8, 3, 5), 0xbfe0ff, 3.0], [5, 5, V(8, 2, 4), 0xffc090, 2.6]], 0x3a2a30, 0.9); spot(s, V(-3, 5.5, 5), V(0, 0, 0), 0xfff0dc, 160, 0.55); spot(s, V(3.5, -1.5, 5), V(0, -0.3, 0), 0xffa890, 50, 0.7, false);
  const v = vessel(); s.add(v.group); return { s, v }; });
const mund = () => once('mund', () => { const s = new THREE.Scene(), m = mouth(S, s), up = m.group.children.find((c, i) => i > 0 && c.scale.y < 0); const mi = puffs(26, softTex(), 0xcfeaff, 4); s.add(mi); return { s, m, up, y0: up ? up.position.y : 0, mi }; });

const mist = (g, t, c, r, k, up = 0.25, size = 0.25) => g.userData.p.forEach(([m, a, b, d]) => { const u = (t * 0.35 + a) % 1, q = b * 6.283 + t * 0.3; m.position.set(c.x + Math.cos(q) * r * (0.8 + 0.8 * u), c.y + up * u + (d - 0.5) * r * 0.6, c.z + Math.sin(q) * r * (0.5 + 0.7 * u)); m.scale.setScalar(size * (0.5 + u)); m.material.opacity = 0.18 * k * Math.sin(Math.PI * u); });
const skinTop = 0.835 + 0.302, P = (x, y, z) => V(x, y + skinTop, z).add(SKIN);   // relative to the top of the skin block   // skin block top height
const live = (q, t, o = {}) => { q.sf.userData.update(t, V(0, 0, 2.2), 0.3); mist(q.breath, 0, V(0, 0, 0), 1, 0);
  q.sk.update(t, { goose: o.goose ?? 0.1, signal: o.signal ?? 0, flow: o.flow ?? 1 }); q.mu.update(t, { shake: o.shake ?? 0, heat: o.heat ?? 0, glow: o.mglow ?? 0 });
  q.br.userData.hot(o.hot ?? 0); q.cm.emissiveIntensity = 0.4 + (o.signal ?? 0) * (0.4 + 0.3 * Math.sin(t * 14)); q.pu.forEach((m, i) => { const u = (t * 0.8 + i / 9) % 1; m.position.copy(q.cc.getPointAt(u)); m.visible = (o.signal ?? 0) > 0.02; m.scale.setScalar((o.signal ?? 0) * (0.8 + 0.4 * Math.sin(i * 3))); });
  q.arm.rotation.z = lerp(0.6, -0.6, o.lever ?? 0); q.sk.glow('receptor', o.rec ?? 0); q.sk.glow('muscle', o.goGlow ?? 0); q.sk.glow('artery', o.ves ?? 0); q.sk.glow('vein', o.ves ?? 0);
  q.sk.top.material.color.set(0xc98a6c).lerp(new THREE.Color(0xe8d2c6), o.pale ?? 0); q.sk.top.material.emissiveIntensity = 0.22 * (1 - 0.8 * (o.pale ?? 0)); };
const shake = (t, k) => V(0.004 * k * Math.sin(t * 57), 0.003 * k * Math.sin(t * 71 + 1), 0.003 * k * Math.sin(t * 63 + 2));

// ================================================================ shots
const PART = w('A', 'part'), B0 = w('B', 'cut'), C0 = w('C', 'the'), D0 = w('D', 'first'), E0 = w('E', 'next'), F0 = w('F', 'so'), G0 = w('G', 'shaking'), H0 = w('H', 'even'), I0 = w('I', 'what'), K0 = w('K', 'next'), FOL = w('K', 'follow');

// 1 · hook: the street at dawn, the block of skin shivers in the falling snow
const hook = t => { const q = strasse(), T = (k, n) => w('A', k, n), sh = w('A', 'shakes'), gs = seg(t, 0.2, sh + 0.4); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.2 + 0.8 * gs, shake: 0.6 + 0.4 * gs }); q.sk.group.position.add(shake(t, 1.2 * gs)); mist(q.breath, t, P(0.05, 0.05, 0.25), 0.18, 1, 0.3, 0.22);
  const u = seg(t, 0, T('nobody')), c = mv(V(0.62, 1.45, 3.75), V(0.38, 1.28, 3.2), u), l = mv(V(0.05, 1.0, 2.2), V(0.02, 1.05, 2.2), u); look(c.add(drift(t)), l, 36, 0.5 * gs, t); shoot(q.s, dio(c, P(0, 0.1, 0.1), { blur: 9 }));
  chip('OUTSIDE: 23 °F', 150, COL.cyan, t, -1, T('nobody'), 60, 0.05); chip('YOUR BODY: 98.6 °F', 245, COL.orange, t, -1, T('nobody'), 52, 0.05); chip('IT SHAKES!', 860, COL.yellow, t, sh, T('nobody'), 64); };
// 2 · the muscle bundle trembles on its own
const nobody = t => { const q = strasse(), T = (k, n) => w('A', k, n); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1, shake: 1, mglow: 0.5 * k01(t, T('muscles') - 0.1, 0.3) * (1 - k01(t, T('who'), 0.4)) });
  const u = seg(t, T('nobody') - 0.1, T('who') + 0.3), v = seg(t, T('who'), PART + 0.3); let c = mv(V(1.75, 1.12, 3.05), V(1.45, 1.05, 2.85), u), l = V(MUS.x, 0.92, MUS.z); c = mv(c, V(0.1, 1.35, 4.7), v); const L = mv(l, V(-0.2, 0.85, 2.2), v); look(c.add(drift(t)), L, 36, 0.4 * (1 - v), t); shoot(q.s, dio(c, mv(V(MUS.x, 0.92, MUS.z), V(BRN.x, 1.0, BRN.z), v), { blur: 9 }));
  chip('NOBODY TOLD THE MUSCLES', 150, COL.white, t, T('nobody'), T('who'), 46); chip('SO WHO DID?', 150, COL.yellow, t, T('who'), PART, 60); chip('PART 20', 150, COL.yellow, t, PART, 1e9, 64);
  call('?', 760, 760, COL.cyan, q.br, V(0, 0.4, 0), t, T('who') + 0.15, PART, 80); };
// 3 · the skin, cut open: layers on the cut face
const cutS = t => { const q = strasse(), T = (k, n) => w('B', k, n); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.5 });
  const u = seg(t, B0 - 0.2, T('surface')), c = mv(V(0.55, 1.45, 3.35), V(0.48, 1.08, 2.95), u), l = mv(V(0.02, 1.0, 2.2), V(0.12, 0.98, 2.35), u); look(c.add(drift(t, 0.5)), l, 34); shoot(q.s, dio(c, l, { blur: 10 }));
  const g = q.sk.group, d = q.sk.depth; chip('CUT OPEN THE SKIN', 150, COL.white, t, B0, 1e9, 52);
  call('EPIDERMIS', 250, 500, COL.orange, g, V(-0.18, d.E / 2, 0.3), t, T('cut') + 0.4, 1e9, 40); call('DERMIS', 780, 560, COL.red, g, V(0.05, (d.E + d.D) / 2, 0.3), t, T('the', 1) + 0.2, 1e9, 40); call('FAT', 300, 1180, COL.yellow, g, V(-0.1, (d.D + d.H) / 2, 0.3), t, T('skin'), 1e9, 40); };
// 4 · cold sensors under the surface fire
const sensor = t => { const q = strasse(), T = (k, n) => w('B', k, n), f = T('fire'), fk = k01(t, f - 0.1, 0.2); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.5, rec: 0.4 + 0.6 * k01(t, T('cold') - 0.1) * (0.8 + 0.2 * Math.sin(t * 9)), signal: fk });
  const rp = q.sk.at('receptor').getWorldPosition(V(0, 0, 0)), off = V(0.06, 0.035, 0.16).applyAxisAngle(V(0, 1, 0), 0.55), u = seg(t, T('just') - 0.2, T('nerve') + 0.2); const c = mv(rp.clone().add(off.clone().multiplyScalar(2.2)), rp.clone().add(off), u), l = mv(rp.clone().add(V(-0.02, -0.03, 0)), rp.clone().add(V(-0.01, -0.012, 0)), u);
  look(c.add(drift(t, 0.15)), l, 34, 0.3 * bump(t, f, 0.05, 0.4), t); shoot(q.s, dio(c, rp, { blur: 12, bloom: 0.45, threshold: 1.0, aoR: 0.01 })); flash('120,210,255', 0.6 * bump(t, f, 0.06, 0.6));
  call('NERVE ENDINGS', 490, 1180, COL.yellow, q.sk.group, V(0.09, q.sk.depth.D + 0.02, 0.3), t, T('nerve'), T('cold') - 0.05, 44); call('COLD SENSORS', 490, 1180, COL.cyan, q.sk.at('receptor'), V(0, 0, 0), t, T('cold'), 1e9, 52);
  chip('SKIN COOLS', 150, COL.cyan, t, T('cools'), f, 52); chip('THEY FIRE!', 150, COL.red, t, f, 1e9, 66); };
// 5 · the signal runs along the nerve to the brain, the hypothalamus lights up
const signal = t => { const q = strasse(), T = (k, n) => w('C', k, n), hy = T('hypothalamus'), hot = 0.4 * k01(t, T('brain') - 0.1, 0.4) + 0.6 * k01(t, hy - 0.1, 0.3); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.6, signal: 1, hot: hot * (0.85 + 0.15 * Math.sin(t * 8)) });
  const u = seg(t, C0 - 0.1, T('brain') + 0.1), v = seg(t, T('the', 2) - 0.2, T('it')); let c = mv(V(0.2, 0.75, 3.3), V(-0.55, 1.15, 3.15), u), l = mv(V(-0.3, 0.3, 2.3), V(BRN.x, 0.95, BRN.z), u); const hp = q.br.localToWorld(V(0.28, -0.32, 0.03)); c = mv(c, hp.clone().add(V(0.32, 0.12, 0.62)), v); l = mv(l, hp, v);
  look(c.add(drift(t, 0.4)), l, 34); shoot(q.s, dio(c, l, { blur: 10, bloom: 0.4 }));
  chip('SIGNAL TO THE BRAIN', 150, COL.yellow, t, T('signal'), T('the', 2), 50); call('HYPOTHALAMUS', 490, 1180, COL.orange, q.br, V(0.28, -0.32, 0.03), t, hy, 1e9, 48); };
const thermo = t => { const q = strasse(), T = (k, n) => w('C', k, n); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.6, signal: 0.5, hot: 0.8 + 0.2 * Math.sin(t * 6) });
  const hp = q.br.localToWorld(V(0.28, -0.32, 0.03)), u = seg(t, T('it') - 0.1, T('degrees')), c = mv(hp.clone().add(V(0.36, 0.0, 0.62)), hp.clone().add(V(0.52, -0.12, 0.72)), u), l = mv(hp, hp.clone().add(V(0.1, -0.2, 0.05)), u); look(c.add(drift(t, 0.4)), l, 34); shoot(q.s, dio(c, l, { blur: 10, bloom: 0.4 }));
  chip('= YOUR THERMOSTAT', 150, COL.white, t, T('thermostat'), 1e9, 52); chip('SET TO ~98.6 °F', 245, COL.orange, t, T('986'), 1e9, 56); call('ABOUT ALMOND SIZE', 640, 1180, COL.white, q.alm, V(0, 0, 0), t, T('works'), 1e9, 38); };
// 6 · move 1: save heat
const save = t => { const q = strasse(), T = (k, n) => w('D', k, n); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.6, ves: 0.8 * k01(t, T('blood') - 0.2, 0.3) });
  const u = seg(t, D0 - 0.1, T('blood') + 0.3), c = mv(V(-0.2, 1.25, 3.2), V(0.35, 1.0, 2.85), u), l = V(0.08, 0.95, 2.3); look(c.add(drift(t, 0.5)), l, 34); shoot(q.s, dio(c, l, { blur: 10 }));
  chip('MOVE 1: SAVE HEAT', 150, COL.orange, t, D0, 1e9, 56); call('BLOOD VESSELS', 490, 1180, COL.red, q.sk.group, V(0.1, q.sk.depth.D - 0.004, 0.3), t, T('blood'), 1e9, 46); };
// 7 · microscope: the vessel squeezes narrow, red cells slow down
const narrowS = t => { const q = mikro(), T = (k, n) => w('D', k, n), nk = seg(t, T('squeeze') - 0.1, T('narrow') + 0.5); q.v.update(t, { narrow: nk, flow: 1, glow: 0.8 * k01(t, T('squeeze') - 0.1) });
  const u = seg(t, T('vessels') - 0.2, T('warm')), c = mv(V(1.3, 0.55, 2.4), V(0.4, 0.25, 1.65), u), l = mv(V(-0.2, 0, -0.1), V(0.1, 0, -0.1), u); look(c.add(drift(t, 0.6)), l, 34); shoot(q.s, dio(c, V(0, 0, 0), { blur: 8, aoR: 0.06 }));
  call('MUSCLE RING', 260, 400, COL.orange, q.v.group, V(-0.6, 0.35, -0.28), t, T('squeeze'), 1e9, 42); chip('SQUEEZES NARROW', 860, COL.red, t, T('squeeze'), T('so') + 0.1, 52); chip('WARM BLOOD STAYS INSIDE', 860, COL.orange, t, T('so'), 1e9, 44); };
// 8 · pale, cold skin
const pale = t => { const q = strasse(), T = (k, n) => w('D', k, n), pk = seg(t, T('why') - 0.3, T('pale') + 0.2); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.6, pale: pk });
  const u = seg(t, T('that') - 0.1, E0), c = mv(P(0.30, 0.30, 0.60), P(0.22, 0.20, 0.45), u), l = P(0, 0, 0); look(c.add(drift(t, 0.3)), l, 34); shoot(q.s, dio(c, l, { blur: 10, tint: new THREE.Color(1 - 0.05 * pk, 1, 1 + 0.06 * pk) }));
  chip('PALE, COLD FINGERS', 150, COL.cyan, t, T('fingers'), 1e9, 54); };
// 9 · goosebumps: tiny hair muscles pull every hair upright
const goose = t => { const q = strasse(), T = (k, n) => w('E', k, n), gk = seg(t, T('pull') - 0.1, T('upright') + 0.4); q.show('skin', 'mus', 'brain'); live(q, t, { goose: lerp(0.15, 1, gk), goGlow: 0.9 * k01(t, T('tiny') - 0.1) * (1 - 0.5 * k01(t, T('goosebumps') + 0.6)) });
  const f = q.sk.at('muscle'), p = f.getWorldPosition(V(0, 0, 0)), off = V(0.16, 0.10, 0.22).applyAxisAngle(V(0, 1, 0), 0.55), u = seg(t, E0 - 0.1, T('hair') + 0.2), v = seg(t, T('goosebumps') + 0.3, T('furry')); let c = mv(p.clone().add(off.clone().multiplyScalar(1.6)), p.clone().add(off), u); c = mv(c, p.clone().add(V(0.12, 0.2, 0.32)), v); const l = mv(p.clone().add(V(0, 0.012, 0)), p.clone().add(V(-0.08, 0.02, -0.05)), v);
  look(c.add(drift(t, 0.12)), l, 34); shoot(q.s, dio(c, p, { blur: 11, aoR: 0.01, bloom: 0.35 }));
  call('TINY HAIR MUSCLE', 490, 1180, COL.orange, f, V(0.03, -0.03, 0), t, T('tiny'), T('goosebumps'), 44); chip('GOOSEBUMPS!', 150, COL.yellow, t, T('goosebumps'), T('in'), 70); };
const fur = t => { const q = strasse(), T = (k, n) => w('E', k, n); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1 });
  const u = seg(t, T('in') - 0.1, T('helps') + 0.5), c = mv(P(0.10, 0.12, 0.42), P(0.35, 0.40, 0.85), u), l = P(0, 0, 0); look(c.add(drift(t, 0.3)), l, 34); shoot(q.s, dio(c, l, { blur: 10 }));
  chip('FUR + TRAPPED AIR = WARM', 150, COL.orange, t, T('furry'), T('for'), 46); chip('FOR US: BARELY HELPS', 150, COL.cyan, t, T('for'), 1e9, 50); };
// 10 · the brain pulls the big lever (gag)
const lever = t => { const q = strasse(), T = (k, n) => w('F', k, n), lv = seg(t, T('lever') - 0.25, T('lever') + 0.15); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1, hot: 0.9 + 0.1 * Math.sin(t * 12), lever: lv, shake: 0.0 });
  const lp = q.lev.position.clone(), u = seg(t, F0 - 0.1, T('lever')), c = mv(lp.clone().add(V(0.55, 0.45, 0.85)), lp.clone().add(V(0.32, 0.30, 0.55)), u), l = lp.clone().add(V(0.12, 0.25, -0.05)); look(c.add(drift(t, 0.3)), l, 34, 0.6 * bump(t, T('lever') + 0.1, 0.04, 0.3), t); shoot(q.s, dio(c, lp.clone().add(V(0, 0.2, 0)), { blur: 10 }));
  chip('MOVE 3: THE BIG LEVER', 150, COL.red, t, F0, 1e9, 52); O.chip('CLUNK!', 700, 860, COL.yellow, k01(t, T('lever') + 0.05), pop(t, T('lever') + 0.1), 60); };
// 11 · shivering: muscles tighten and relax, many times a second
const shiver = t => { const q = strasse(), T = (k, n) => w('F', k, n), sk = k01(t, T('tighten') - 0.2, 0.3); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1, shake: sk, mglow: 0.3 * sk, hot: 0.7 });
  const m = V(MUS.x, 0.92, MUS.z), u = seg(t, T('your') - 0.1, T('shivering')), c = mv(m.clone().add(V(0.75, 0.25, 0.75)), m.clone().add(V(0.42, 0.12, 0.42)), u); look(c.add(drift(t, 0.3)), m.clone().add(V(0.08, 0, 0.05)), 34, 0.5 * sk, t); shoot(q.s, dio(c, m, { blur: 10 }));
  const tr = Math.floor((t - T('tighten')) * 4) % 2 === 0; if (t > T('tighten') - 0.1 && t < T('many')) chip(tr ? 'TIGHTEN' : 'RELAX', 150, tr ? COL.red : COL.white, t, T('tighten'), T('many'), 64);
  chip('MANY TIMES A SECOND', 150, COL.yellow, t, T('many'), T('that'), 50); chip('= SHIVERING', 150, COL.cyan, t, T('that'), 1e9, 64); };
// 12 · no useful work: the energy turns into heat (cut face close-up)
const heat = t => { const q = strasse(), T = (k, n) => w('G', k, n), hk = seg(t, T('almost') - 0.3, T('heat')); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1, shake: 1, heat: 0.25 + 0.75 * hk, mglow: 0.2 + 0.4 * hk, hot: 0.7 });
  const cp = q.mu.cap.getWorldPosition(V(0, 0, 0)), n = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), -0.6), u = seg(t, G0 - 0.1, T('heat') + 0.4), c = mv(cp.clone().add(n.clone().multiplyScalar(0.45)).add(V(0.1, 0.12, 0.25)), cp.clone().add(n.clone().multiplyScalar(0.42)).add(V(-0.05, 0.25, 0.3)), u), l = mv(cp, cp.clone().add(V(-0.15, 0.12, 0)), u);
  look(c.add(drift(t, 0.25)), l, 34, 0.3, t); shoot(q.s, dio(c, cp, { blur: 10, bloom: 0.45, tint: new THREE.Color(1 + 0.08 * hk, 1, 1 - 0.08 * hk) }));
  call('MUSCLE FIBRE BUNDLES', 490, 1180, COL.red, q.mu.cap, V(0, 0, 0), t, G0, T('so'), 42); chip('NO USEFUL WORK', 150, COL.white, t, T('no'), 1e9, 52); chip('ENERGY → HEAT', 245, COL.orange, t, T('energy'), 1e9, 60); };
// 13 · gag: the teeth chatter
const chatter = t => { const q = mund(), T = (k, n) => w('H', k, n), ck = k01(t, T('jaw') - 0.2, 0.2) * (1 - k01(t, T('once') - 0.1, 0.2)), f = Math.abs(Math.sin(t * Math.PI * 8)); if (q.up) q.up.position.y = q.y0 + 0.35 * ck * f; mist(q.mi, t, V(0.3, 1.6, 1.6), 0.8, 1, 0.5, 0.6);
  const u = seg(t, H0 - 0.1, T('once')), c = mv(V(-1.2, 2.0, 5.2), V(-0.7, 1.8, 4.3), u), l = V(0.2, 1.7, 0); look(c.add(drift(t)), l, 40, 0.6 * ck * f, t); shoot(q.s, { focus: c.distanceTo(V(0, 1.6, 0.3)), blur: 8, aoR: 0.2 });
  chip('YOUR JAW JOINS IN', 150, COL.white, t, H0, T('teeth'), 50); O.chip('CLACK!', 260, 760 + 30 * Math.sin(t * 20), COL.yellow, k01(t, T('teeth') - 0.1), pop(t, T('chatter')), 62); O.chip('CLACK!', 740, 980 + 30 * Math.sin(t * 23), COL.yellow, k01(t, T('chatter')), pop(t, T('chatter') + 0.2), 54); };
// 14 · warm again: the brain switches it off
const off = t => { const q = strasse(), T = (k, n) => w('H', k, n), ok = seg(t, T('switches') - 0.2, T('off') + 0.4), wk = seg(t, T('once'), T('again') + 0.4); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 1 - ok, shake: 1 - ok, heat: 0.3 * (1 - ok), hot: 0.9 * (1 - ok), lever: 1 - ok });
  const u = seg(t, T('once') - 0.1, I0), c = mv(V(0.6, 1.45, 4.5), V(0.1, 1.3, 4.05), u), l = V(-0.1, 0.9, 2.2); look(c.add(drift(t)), l, 38); shoot(q.s, dio(c, l, { blur: 8, exposure: 1.05 + 0.15 * wk, tint: new THREE.Color(1 + 0.08 * wk, 1 + 0.02 * wk, 1 - 0.1 * wk) }));
  chip('WARM AGAIN', 150, COL.orange, t, T('warm'), 1e9, 56); chip('SWITCHED OFF', 245, COL.green, t, T('switches'), 1e9, 52); };
// 15 · the question: goosebumps or shivers
const question = t => { const q = strasse(), T = (k, n) => w('I', k, n), a = pop(t, T('goosebumps'), 0.7), b = pop(t, T('shivers'), 0.7); q.show('skin', 'mus', 'brain'); live(q, t, { goose: 0.4 + 0.6 * k01(t, T('goosebumps') - 0.1), shake: k01(t, T('shivers') - 0.1), goGlow: 0.6 * a, mglow: 0.6 * b });
  const u = seg(t, I0 - 0.1, K0), c = mv(V(0.55, 1.5, 4.2), V(0.6, 1.4, 3.85), u), l = V(0.55, 0.95, 2.25); look(c.add(drift(t)), l, 36); shoot(q.s, dio(c, l, { blur: 9 }));
  O.chip('GOOSEBUMPS?', 250, 1180, COL.orange, k01(t, T('goosebumps') - 0.12), a, 52, O.at(q.sk.group, cam, V(0, 0.02, 0))); O.chip('SHIVERS?', 760, 1180, COL.red, k01(t, T('shivers') - 0.12), b, 52, O.at(q.mu.group, cam, V(0, 0.1, 0))); chip('TELL ME BELOW', 150, COL.white, t, T('tell'), 1e9, 52); };
// 16 · teaser: the cut tooth with a scoop of ice cream
const teaser = t => { const q = strasse(), T = (k, n) => w('K', k, n); q.show('jaw', 'mus', 'brain'); live(q, t, {}); q.J.set({ open: 1, cold: 0.8 * k01(t, T('hurts') - 0.2), t });
  const jp = V(SKIN.x, 1.18, SKIN.z), u = seg(t, K0 - 0.1, FOL + 1.2), c = mv(jp.clone().add(V(0.45, 0.25, 1.05)), jp.clone().add(V(0.22, 0.14, 0.72)), u); look(c.add(drift(t)), jp, 36, 0.5 * bump(t, T('hurts'), 0.05, 0.5), t); shoot(q.s, dio(c, jp, { blur: 10 }));
  chip('NEXT: ICE CREAM VS. TEETH', 860, COL.yellow, t, K0 + 0.1, FOL - 0.1, 46); O.chip('ZAP!', 760, 560, COL.cyan, k01(t, T('hurts') - 0.1), pop(t, T('hurts')), 60); };

export const CUTS = [[0, hook], [w('A', 'nobody') - 0.15, nobody], [B0 - 0.12, cutS], [w('B', 'just') - 0.12, sensor], [C0 - 0.12, signal], [w('C', 'it') - 0.12, thermo], [D0 - 0.12, save], [w('D', 'blood') - 0.05, narrowS], [w('D', 'that') - 0.12, pale],
  [E0 - 0.12, goose], [w('E', 'in') - 0.12, fur], [F0 - 0.12, lever], [w('F', 'your') - 0.12, shiver], [G0 - 0.12, heat], [H0 - 0.12, chatter], [w('H', 'once') - 0.12, off], [I0 - 0.12, question], [K0 - 0.12, teaser]];
window.renderFrame = t => { let i = CUTS.length - 1; while (CUTS[i][0] > t + 1e-6) i--; CUTS[i][1](t); return O.url(); };
window.cuts = CUTS.map(c => c[0]); console.log('cuts ' + window.cuts.map(c => c.toFixed(2)).join(' '));
window.ready = true;
