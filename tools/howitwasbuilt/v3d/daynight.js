// Tag-Nacht-Verlauf fuer den Bau-Kanal (Ali 15.12.2026: "nicht konstant schwarz").
// const dn = dayNight(scene, { r, stars, moon, sunDir });  pro Bild: const ex = dn.set(k, warm, baseExposure)
// k: 0 = Nacht, 1 = Tag;  warm: 0..1 Abend-/Morgenrot.  Gibt die passende Belichtung zurueck.
import { THREE, glow, clamp, lerp } from './core.js';

function dome(r, hor, mid, top) {
  const g = new THREE.SphereGeometry(r, 32, 16); const p = g.attributes.position; const cs = [];
  const H0 = new THREE.Color(hor), M = new THREE.Color(mid), T = new THREE.Color(top);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / r; const c = new THREE.Color();
    if (y < 0.12) c.copy(H0).lerp(M, clamp(y / 0.12)); else c.copy(M).lerp(T, clamp((y - 0.12) / 0.6)); cs.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0, toneMapped: false }));
}
export function dayNight(scene, { r = 3000, stars = null, moon = null, sunDir = new THREE.Vector3(0.55, 0.4, -0.6).normalize() } = {}) {
  const nightLights = scene.children.filter(o => o.isLight).map(l => [l, l.intensity]);
  const nightBg = scene.background ? scene.background.clone() : new THREE.Color(0x1B2638);
  const nightFog = scene.fog ? scene.fog.color.clone() : null;
  const day = dome(r * 0.97, 0xA9C4DC, 0x7FA8D6, 0x3E70B8); day.renderOrder = -2; scene.add(day);
  const dusk = dome(r * 0.96, 0xF7A858, 0xC8707A, 0x34406E); dusk.renderOrder = -1; scene.add(dusk);
  const sun = new THREE.Group(); scene.add(sun);
  const disk = new THREE.Mesh(new THREE.CircleGeometry(r * 0.03, 32), new THREE.MeshBasicMaterial({ color: 0xFFF4D8, fog: false, toneMapped: false, transparent: true }));
  const halo = glow(0xFFD9A0, r * 0.35, 0.6); sun.add(disk); sun.add(halo);
  const sunL = new THREE.DirectionalLight(0xFFF0D8, 0); scene.add(sunL); scene.add(sunL.target);
  const hemi = new THREE.HemisphereLight(0xCFE3F2, 0x5A6248, 0); scene.add(hemi);
  const dayFog = new THREE.Color(0xB9CDE0), warmFog = new THREE.Color(0xC88A70), dayBg = new THREE.Color(0x9CC2E6);
  const wins = []; scene.traverse(o => { if (o.isSprite && o.userData.win) wins.push([o, o.material.opacity]); });
  function set(k, warm = 0, baseEx = 1.2) {
    k = clamp(k); warm = clamp(warm);
    day.material.opacity = k * (1 - 0.75 * warm); dusk.material.opacity = warm * clamp(1.6 - k);
    if (stars) stars.material.opacity = 0.85 * clamp(1 - k * 1.8);
    if (moon) moon.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = clamp(1 - k * 1.6); } });
    const elev = lerp(0.04, 0.55, clamp(k * (1 - 0.8 * warm) * 1.4));
    const sd = new THREE.Vector3(sunDir.x, elev, sunDir.z).normalize();
    sun.position.copy(sd).multiplyScalar(r * 0.9); disk.lookAt(0, 0, 0); sun.visible = k > 0.05;
    disk.material.color.set(0xFFF4D8).lerp(new THREE.Color(0xFF9A50), warm); halo.material.color.set(0xFFD9A0).lerp(new THREE.Color(0xFF8040), warm); halo.material.opacity = 0.35 + 0.4 * warm;
    sunL.position.copy(sd).multiplyScalar(600); sunL.intensity = 2.4 * k; sunL.color.set(0xFFF0D8).lerp(new THREE.Color(0xFF9A60), warm);
    hemi.intensity = 1.5 * k * (1 - 0.4 * warm);
    nightLights.forEach(([l, i]) => l.intensity = i * (1 - 0.75 * k));
    wins.forEach(([s, o]) => s.material.opacity = o * clamp(1 - k * 1.3));
    if (scene.fog && nightFog) scene.fog.color.copy(nightFog).lerp(dayFog, k).lerp(warmFog, warm * 0.6 * clamp(k * 2));
    if (scene.background) scene.background.copy(nightBg).lerp(dayBg, k);
    return lerp(baseEx, 0.95, k);
  }
  return { set, sun, sunL, hemi };
}
