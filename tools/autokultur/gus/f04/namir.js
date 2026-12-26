// Namir, der Kater von Dave (kantiger 3D-Zeichentrick, gleiche Machart wie Gus)
import * as THREE from 'three'; import { an, fb, rohr, ball, kegel, knubbel, netz } from '../licht.js';
const G = () => new THREE.Group(), FELL = 0x7b88ad, DUNKEL = 0x4f5a80, WEISS = 0xfff6ea, ROSA = 0xff93a4, GELB = 0xffd84a, SCHWARZ = 0x1a1220;
export class Namir {
  constructor() {
    const g = this.g = G(), o = this.o = G(), k = this.k = G(); g.add(o);
    this.m = { auf: 0, breit: 1, rund: 0, blickX: 0, blickY: 0, lid: 1, brI: 0, brA: 0, pup: 1, ohr: 0, zunge: 0 };
    // Koerper im Sitzen, Brustfleck, Hinterbeine, Halsband mit Marke
    this.rumpf = netz([fb(an(knubbel(.29, .36, .27, .95, 14, 10, .85), 0, .36, -.04), FELL), fb(an(knubbel(.17, .27, .10, .95, 11, 9, .9), 0, .38, .175), WEISS),
      ...[1, -1].flatMap(q => [fb(an(knubbel(.15, .19, .22, .9, 10, 8), q * .22, .18, .02), FELL), fb(an(knubbel(.09, .065, .15, .9, 9, 6), q * .25, .065, .20), WEISS)]),
      ...[-.10, .03, .16].map(y => fb(an(knubbel(.12, .025, .05, .9, 8, 4), 0, .40 + y, -.29), DUNKEL)),
      fb(an(new THREE.TorusGeometry(.215, .040, 6, 16), 0, .650, .02, Math.PI / 2 - .10), 0xe8402c), fb(an(rohr(.062, .062, .025, 12), 0, .575, .275, Math.PI / 2 - .1), GELB)]);
    this.pfoten = [1, -1].map(q => { const p = netz([fb(an(rohr(.062, .070, .34, 9), 0, -.17, 0), FELL), fb(an(knubbel(.085, .070, .11, .9, 9, 7), 0, -.35, .03), WEISS)]); p.userData.q = q; return p; });
    this.schwanz = Array.from({ length: 15 }, (_, i) => netz([fb(ball(.080 - .0018 * i, 1), i > 11 ? WEISS : i % 4 > 1 ? DUNKEL : FELL)]));
    // Kopf
    const kopf = [fb(knubbel(.42, .335, .345, .92, 16, 11, .90), FELL), fb(an(knubbel(.30, .12, .20, .9, 12, 7), 0, -.20, .10), FELL)];
    for (const q of [1, -1]) { kopf.push(fb(an(knubbel(.125, .095, .10, .95, 10, 7), q * .085, -.125, .325), WEISS)); for (let i = 0; i < 3; i++) kopf.push(fb(an(kegel(.055, .17, 5), q * (.42 - .012 * i), -.05 - .075 * i, .02, 0, 0, -q * (1.75 + .22 * i)), i === 1 ? DUNKEL : FELL), fb(an(rohr(.0055, .0055, .30, 4), q * .30, -.10 - .035 * i, .37, 0, q * .35, Math.PI / 2 + q * (.16 - .16 * i)), 0xffffff)); }
    for (const x of [-.10, 0, .10]) kopf.push(fb(an(knubbel(.024, .085, .03, .9, 7, 6), x, .255 - Math.abs(x) * .25, .235, -.55, 0, -x * 1.6), DUNKEL));
    kopf.push(fb(an(knubbel(.043, .030, .03, .8, 8, 6), 0, -.068, .418), ROSA)); k.add(netz(kopf));
    this.ohren = [1, -1].map(q => { const a = netz([fb(an(kegel(.155, .30, 4), 0, .12, 0, 0, Math.PI / 4).scale(1, 1, .62), FELL), fb(an(kegel(.092, .20, 4), 0, .095, .045, 0, Math.PI / 4).scale(1, 1, .62), ROSA)]); a.userData.q = q; k.add(a); return a; });
    this.augen = [1, -1].map(q => { const a = G(); a.userData.q = q; a.add(netz([fb(knubbel(.128, .132, .085, 1, 14, 9, 1), GELB)]));
      const p = netz([fb(knubbel(.082, .100, .032, 1, 13, 8, 1), SCHWARZ), fb(an(knubbel(.028, .032, .014, 1, 8, 6, 1), .030, .040, .027), 0xffffff, .7), fb(an(knubbel(.013, .013, .010, 1, 7, 5, 1), -.032, -.038, .027), 0xffffff, .5)]);
      const l = netz([fb(new THREE.SphereGeometry(.137, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1, .96), 0x69769c)]), b = netz([fb(knubbel(.095, .026, .035, .7, 9, 6, .8), 0x333c5c)]); a.add(p, l, b); Object.assign(a.userData, { p, l, b }); k.add(a); return a; });
    this.loch = netz([fb(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 1, .5), 0x5a1424), fb(new THREE.SphereGeometry(1, 14, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .16, .5), 0x5a1424)]);
    this.zunge = netz([fb(knubbel(.055, .030, .05, 1, 10, 6), 0xff8296)]); k.add(this.loch, this.zunge);
    // Halskrause vom Tierarzt (nach vorn offen)
    const kr = new THREE.CylinderGeometry(.66, .24, .46, 18, 1, true); this.krause = netz([fb(an(kr.clone(), 0, 0, 0), 0xe6f2fb), fb(an(kr.scale(-.97, 1, .97), 0, 0, 0), 0xd2e4f2), fb(an(new THREE.TorusGeometry(.655, .022, 5, 20), 0, .23, 0, Math.PI / 2), 0x5fb4e8)]); this.krause.visible = false; k.add(this.krause);
    o.add(this.rumpf, k, ...this.pfoten, ...this.schwanz); this.stell();
  }
  // Haltung o: nick, dreh, neig (Kopf), hoch, quetsch, roll, armL/armR (0 unten, 1 zeigt nach vorn oben), t (Zeit fuer Schwanz und Ohren)
  stell(o = {}) {
    const m = this.m, t = o.t ?? 0, au = m.auf;
    this.k.position.set(0, .975, .06); this.k.rotation.set(o.nick ?? 0, o.dreh ?? 0, o.neig ?? 0);
    for (const a of this.ohren) { const q = a.userData.q; a.position.set(q * .255, .235, -.02); a.rotation.set(-.12 - .55 * m.ohr, q * .25, -q * (.30 + .75 * m.ohr + .05 * Math.max(0, Math.sin(t * 2.3 + q) - .9) * 10)); }
    for (const a of this.augen) { const { q, p, l, b } = a.userData, s = m.pup ?? 1; a.position.set(q * .175, .055, .268); a.rotation.set(-.05, q * .22, 0); a.scale.setScalar(m.gross ?? 1); p.position.set(.034 * m.blickX - q * .010, .030 * m.blickY, .066 + .022 * Math.max(0, 1 - s)); p.scale.setScalar(s); p.rotation.set(-m.blickY * .22, m.blickX * .22, 0); l.rotation.x = -.95 + 2.35 * (1 - Math.min(1.15, Math.max(0, m.lid))); l.position.z = .005; b.position.set(0, .172 + .035 * m.brA, .045); b.rotation.z = -q * .42 * m.brI; }
    const mw = .088 * (m.breit - .35 * m.rund) * (.85 + .3 * Math.min(1, au)), mh = .012 + .125 * au; this.loch.scale.set(mw, mh, .11); this.loch.position.set(0, -.185, .335); this.zunge.visible = au > .22; this.zunge.position.set(0, -.185 - mh * .74, .362 + .05 * m.zunge); this.zunge.scale.set(mw / .088, .7 + .5 * au, 1 + m.zunge);
    for (const p of this.pfoten) { const q = p.userData.q, w = (q > 0 ? o.armL : o.armR) ?? 0; p.position.set(q * (.13 + .05 * w), .42 + .10 * w, .17 + .06 * w); p.rotation.set(-1.75 * w, 0, q * .10 * w); }
    this.schwanz.forEach((s, i) => { const u = i / 14, w = Math.sin(t * 2.6 - u * 2.2) * .16 * u; s.position.set(.10 + .42 * Math.sin(u * 1.9) + w, .10 + .62 * u * u, -.27 - .16 * Math.sin(u * 3)); });
    this.krause.position.set(0, -.10, .16); this.krause.rotation.set(1.05, 0, 0);
    const sq = o.quetsch ?? 0; this.o.position.set(0, o.hoch ?? 0, 0); this.o.rotation.set(0, 0, o.roll ?? 0); this.o.scale.set(1 + .5 * sq, 1 - sq, 1 + .5 * sq); return this;
  }
}
