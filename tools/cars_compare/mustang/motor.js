// Beide Mustang-V8 fertig zusammengesetzt: Schnittmodell + Bewegliches + Staender
import * as THREE from 'three'; import { loadCar } from '../auto.js'; import { st, mats } from '../motor/stoff.js'; import { mesh, cylX, gear } from '../motor/teile.js'; import { banks, v8Drive, v8Pushrod, v8Dohc } from '../motor/v8.js';
export const K = 4, Y0 = 1.0;
export async function motorV8(old) {
  const [m, mv] = mats(old), box = new THREE.Group(), g = new THREE.Group(); box.add(g); g.scale.setScalar(K); g.position.y = Y0; m.brass2 = st(0xc9a765, .42, .7); mv.inj2 = mv.inj.clone(); mv.inj2.color.set(0x7a5fae); mv.inj2.userData.c = mv.inj2.color.clone();
  const c = await loadCar(old ? 'models/v8_alt' : 'models/v8_neu', m, { track: 0, R: 0 }), n = {}; g.add(c); c.traverse(o => { if (o.name) n[o.name] = o; if (o.isMesh) { o.receiveShadow = true; o.castShadow = !/oil|fuel|_cut/.test(o.name); } });
  if (n.flaps) n.flaps.material = m.steel;
  const S = old ? { X: [0, 1, 2, 3].map(i => .167 - .1113 * i), off: .0105, r: .03645, l: .1309, dk: .2084, B: .0508, order: [1, 5, 4, 2, 6, 3, 7, 8], rp: .0270, rm: .0287, cw: .062, web: .0275, re: .036, rs: .017, skirt: .026, len: .47, gasTop: .014 } : { X: [0, 1, 2, 3].map(i => .150 - .100 * i), off: .0095, r: .04635, l: .1507, dk: .232, B: .0465, order: [1, 5, 4, 8, 6, 3, 7, 2], rp: .0260, rm: .0277, cw: .066, web: .0255, re: .035, rs: .015, skirt: .022, len: .43, gasTop: .010 };
  const bk = banks(g), cd = v8Drive(g, bk, S, mv), tr = (old ? v8Pushrod : v8Dohc)(g, bk, S, mv), fw = mesh(gear(.155, 120, .020, .02, .004), mv.crank, g); fw.position.x = old ? -.262 : -.245; const pu = mesh(cylX(.031, .016), mv.dunkel, g); pu.position.x = old ? .250 : .252;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, .07, 96), st(old ? 0xcfe3ea : 0xf0dcb8, .55, 0)); base.name = 'sockel'; base.position.y = .035; base.receiveShadow = true; box.add(base); for (const x of [-.12, .10]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .42, 24), st(0x33383c, .5, .5)); p.position.set(x * K, .24, 0); p.castShadow = true; box.add(p); }
  return { box, g, bk, c: n, m, mv, cd, tr, S, fw, old, update(phi, gas = 1) { cd.update(phi, gas); tr.update(phi); fw.rotation.x = pu.rotation.x = -phi; } };
}
