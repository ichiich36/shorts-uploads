// Motoren des Land-Rover-Vergleichs: 3,5-l-V8 aus Aluminium mit Stoesselstangen und zwei Vergasern (1983), 4,4-l-V8 mit zwei Turbos im V (Octa). Baut auf den V8 aus mustang/ und gklasse/ auf.
import * as THREE from 'three'; import { motorV8 } from '../mustang/motor.js'; import { motorG } from '../gklasse/motor.js'; import { st } from '../motor/stoff.js'; import { mesh, lathe } from '../motor/teile.js'; import { fahrwerk } from './fahrwerk.js'; import { loadCar } from '../auto.js';
export const K = 4, Y0 = 1.0;
const V = (...a) => new THREE.Vector3(...a);
export async function motorLand(old) {
  const E = old ? await motorV8(true) : await motorG(false), g = E.g; E.FW = await fahrwerk(old); for (const k of ['feder', 'achse', 'rahmen', 'arm', 'welle', 'zwelle', 'daempfer', 'pumpe', 'rL', 'bL', 'balg']) { const q = E.FW.mv[k]; q.userData.c = q.color.clone(); E.mv['F_' + k] = q; }
  if (!old) { const alu = st(0xc2c8cc, .34, .82); E.alu = alu; E.ROH = await loadCar('models/def25roh', { alu2: alu }, { track: 0, R: 0 }); E.ROH.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
  if (old) {
    E.m.castold.color.set(0xb4babd); E.m.castold.roughness = .5; E.m.bluepaint.color.set(0xc6cbce); E.m.bluepaint.metalness = .75; E.m.bluepaint.roughness = .36; E.m.bluepaint.clearcoat = 0;
    // Zwei Gleichdruckvergaser liegen quer auf einem kleinen Turm, dazu ein schwarzer Luftfilterkasten je Seite
    const al = st(0xd0d4d6, .38, .75), sw = st(0x1b1f23, .5, .15), ms = E.vm = st(0xd9a441, .3, .85), W = E.verg = new THREE.Group(); ms.userData.c = ms.color.clone(); E.mv.verg = ms; g.add(W); W.position.set(.0, .400, 0); const zy = (m, r, r2, h, x, y, z, ax) => { const q = mesh(new THREE.CylinderGeometry(r2, r, h, 40), m, W); q.position.set(x, y, z); if (ax === 'z') q.rotation.x = Math.PI / 2; return q; };
    const T = mesh(new THREE.BoxGeometry(.150, .050, .090, 6, 2, 4), al, W); T.position.set(0, .000, 0);
    for (const [x, s] of [[.045, 1], [-.045, -1]]) { zy(al, .031, .031, .060, x, .030, s * .062, 'z'); zy(ms, .036, .036, .044, x, .030, s * .108, 'z'); zy(al, .040, .040, .008, x, .030, s * .086, 'z'); zy(al, .040, .040, .008, x, .030, s * .131, 'z'); zy(ms, .034, .034, .030, x, .070, s * .108); zy(al, .041, .041, .008, x, .088, s * .108); zy(ms, .032, .022, .036, x, .110, s * .108); zy(sw, .010, .010, .018, x, .136, s * .108); zy(ms, .026, .030, .036, x, -.012, s * .108); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; zy(E.mv.steel, .0035, .0035, .010, x + .035 * Math.cos(a), .095, s * .108 + .035 * Math.sin(a)); }
      const c = new THREE.CatmullRomCurve3([V(x, .030, s * .135), V(x, .034, s * .160), V(x + s * .012, .040, s * .185), V(x + s * .05, .044, s * .200)], false, 'centripetal'); mesh(new THREE.TubeGeometry(c, 30, .030, 24), sw, W); const f = mesh(new THREE.CapsuleGeometry(.042, .13, 12, 32).rotateZ(Math.PI / 2), sw, W); f.position.set(x + s * .10 - s * .07, .044, s * .222); for (const e of [-.05, 0, .05]) { const r = mesh(new THREE.TorusGeometry(.0425, .0035, 10, 40).rotateY(Math.PI / 2), al, W); r.position.set(f.position.x + e, .044, s * .222); } }
    E.weg = /^(carb|nozzle|fuel|float|filter|element)/;
  } else { E.m.orangepaint.color.set(0x2c3238); E.m.orangepaint.roughness = .5; }
  const r0 = E.reset; E.reset = () => { r0?.(); g.rotation.y = 0; for (const k in E.c) if (E.weg.test(k)) E.c[k].visible = false; if (E.verg) E.verg.visible = true; }; E.reset(); return E;
}
