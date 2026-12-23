// Body channel, style L (Ali 23.12.2026: "ohne Menschen, nur themenbezogene Stellen", chose "L Haut aufgeschnitten (3D)").
// A block of skin cut open: painted cross-section on the cut faces + 3D parts (hair follicles, tiny hair muscles, sweat gland, vessels,
// nerves with cold receptors, fat lobules). Same look as the car close-ups: cut open, the named part glows orange.
//   const k = skinBlock({ size: 0.6 }); scene.add(k.group); k.update(t, { goose, signal, flow, sweat }); k.glow(name, 0..1); k.at(name) -> Object3D
//   names: hair, muscle, gland, artery, vein, nerve, receptor, fat
import * as THREE from 'three';
import { V, clamp, lerp, rng, plain, box, cyl, group, mesh, canvasTex, noise2, shadowy } from '/tools/cars_look/stage.js';

const SK = 0xd9a184;

// cross-section painting: epidermis cells, wavy junction, dermis with collagen, fat lobules. Units: px per metre = res / size
function sectionTex(w, h, layers, seed = 3) {
  const [e, d] = layers; // fractions of height: epidermis, dermis (rest = fat)
  return canvasTex(w, h, (g, W, H) => { const r = rng(seed), E = e * H, D = (e + d) * H, wave = x => 0.012 * H * Math.sin(x / W * 38) + 0.006 * H * Math.sin(x / W * 97);
    // fat (hypodermis): yellow polygons with thin pink septa
    g.fillStyle = '#e9b98a'; g.fillRect(0, D, W, H - D);
    for (let i = 0; i < 260; i++) { const x = r() * W, y = D + r() * (H - D), s = 18 + r() * 34; g.fillStyle = `hsl(${42 + r() * 8},${70 + r() * 15}%,${68 + r() * 10}%)`; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + r() * 0.4, q = s * (0.8 + r() * 0.35); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(200,110,100,.55)'; g.lineWidth = 2.5; g.stroke(); }
    // dermis: pink with wavy collagen bundles
    g.fillStyle = '#d98a86'; g.beginPath(); g.moveTo(0, E + wave(0)); for (let x = 0; x <= W; x += 4) g.lineTo(x, E + wave(x)); g.lineTo(W, D); for (let x = W; x >= 0; x -= 8) g.lineTo(x, D + 6 * Math.sin(x * 0.05)); g.fill();
    for (let i = 0; i < 900; i++) { const y = E + 20 + r() * (D - E - 20), x = r() * W, L = 40 + r() * 120; g.strokeStyle = `rgba(${240 + r() * 15},${170 + r() * 40},${170 + r() * 30},${0.25 + r() * 0.35})`; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y - 8 + r() * 16, x + L * 0.6, y - 8 + r() * 16, x + L, y - 4 + r() * 8); g.stroke(); }
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(120,40,60,.45)'; g.beginPath(); g.ellipse(r() * W, E + r() * (D - E), 2.2, 1.4, r() * 3, 0, 7); g.fill(); }   // fibroblast nuclei
    // epidermis: stacked cells, darker basal row, flat horny layer on top
    g.fillStyle = '#e8b49a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); for (let x = W; x >= 0; x -= 4) g.lineTo(x, E + wave(x)); g.fill();
    for (let y = 6; y < E + 0.02 * H; y += 9) for (let x = (y % 18) * 0.5; x < W; x += 13) { const yy = y; if (yy > E + wave(x) - 4) continue; const basal = yy > E + wave(x) - 14; g.fillStyle = basal ? 'rgba(150,80,60,.55)' : `rgba(200,130,105,${0.18 + 0.2 * (yy / E)})`; g.beginPath(); g.ellipse(x, yy, basal ? 4 : 5.5, basal ? 4.5 : 3 + 2 * yy / E, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(245,215,190,.9)'; g.fillRect(0, 0, W, 0.18 * E);
    g.strokeStyle = 'rgba(160,70,60,.6)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, E + wave(x)); g.stroke();
  });
}

// displaced skin surface (top), with pores, fine lines and goosebumps around follicles
function surface(size, res, FOL) {
  const g = new THREE.PlaneGeometry(size, size, res, res); g.rotateX(-Math.PI / 2); const p = g.attributes.position, base = new Float32Array(p.count), bump = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / size, z = p.getZ(i) / size; let h = 0.0010 * noise2(x * 22, z * 22) + 0.0005 * noise2(x * 120, z * 120) - 0.0011 * Math.max(0, noise2(x * 380, z * 380) - 0.74) * 4;
    h -= 0.0009 * Math.pow(Math.abs(Math.sin((x * 0.8 + z) * 52)), 14) + 0.0006 * Math.pow(Math.abs(Math.sin((x - z * 0.6) * 36)), 14);
    let b = 0; for (const f of FOL) { const d = Math.hypot(x - f.x / size, z - f.z / size); b += Math.exp(-(d * d) / (0.026 * 0.026)); }
    const edge = Math.min(1, (0.5 - Math.abs(x)) * 30, (0.5 - Math.abs(z)) * 30); base[i] = h * size * edge; bump[i] = 0.016 * size * b * edge; }
  const m = new THREE.MeshPhysicalMaterial({ color: 0xc98a6c, roughness: 0.48, sheen: 0.6, sheenColor: new THREE.Color(0xffd9c8), sheenRoughness: 0.5, clearcoat: 0.18, clearcoatRoughness: 0.55, emissive: 0x5a1c10, emissiveIntensity: 0.22 });
  const mesh_ = new THREE.Mesh(g, m); mesh_.userData.set = k => { for (let i = 0; i < p.count; i++) p.setY(i, base[i] + bump[i] * k); p.needsUpdate = true; g.computeVertexNormals(); };
  mesh_.userData.set(0); return mesh_;
}

const tube = (pts, r, m, seg = 80, rs = 14) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rs), m);
const glowMat = (c, k = 0.3, ex = {}) => plain(c, 0.38, 0, { emissive: c, emissiveIntensity: k, ...ex });

export function skinBlock({ size = 0.6, seed = 5 } = {}) {
  const r = rng(seed), g = group(), S = size, T = { epi: 0.022 * S / 0.6, derm: 0.15 * S / 0.6, fat: 0.13 * S / 0.6 }, Hh = T.epi + T.derm + T.fat, E = -T.epi, D = -(T.epi + T.derm);
  const parts = {}, glows = {};
  // follicles: positions on the top (one row along the front cut face so they are cut in half)
  const FOL = []; for (let i = 0; i < 46; i++) FOL.push({ x: lerp(-0.45, 0.45, r()) * S, z: lerp(-0.45, 0.42, r()) * S, a: r() * 6.28 });
  FOL.push({ x: 0.06 * S, z: 0.5 * S - 0.001, a: 0, cut: true }, { x: -0.25 * S, z: 0.5 * S - 0.001, a: 0, cut: true }, { x: 0.5 * S - 0.004, z: -0.12 * S, a: 1.57, cut: true });
  const top = surface(S, 300, FOL); g.add(top);
  // cut faces: front (z+) and right (x+), painted
  const res = 2048, tex = sectionTex(res, Math.round(res * Hh / S), [T.epi / Hh, T.derm / Hh]);
  const faceM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, emissive: 0x3a1010, emissiveIntensity: 0.15 });
  const front = mesh(new THREE.PlaneGeometry(S, Hh), faceM, 0, -Hh / 2, S / 2); g.add(front);
  const tex2 = sectionTex(res, Math.round(res * Hh / S), [T.epi / Hh, T.derm / Hh], 9), right = mesh(new THREE.PlaneGeometry(S, Hh), new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.62, emissive: 0x3a1010, emissiveIntensity: 0.15 }), S / 2, -Hh / 2, 0); right.rotation.y = Math.PI / 2; g.add(right);
  const back = box(S, Hh, 0.004, plain(0xb46a5c, 0.7), 0, -Hh / 2, -S / 2), left = box(0.004, Hh, S, plain(0xb46a5c, 0.7), -S / 2, -Hh / 2, 0), bot = box(S, 0.004, S, plain(0xd9a66e, 0.7), 0, -Hh, 0); g.add(back, left, bot);
  // hairs + follicles + arrector pili (only near the cut faces in 3D; the rest are hairs on top)
  const hairM = plain(0x2c1d14, 0.45), folM = glowMat(0xc06a58, 0.15), musM = glowMat(0xd9423a, 0.25), hairs = [], muscles = [];
  for (const f of FOL) { const hg = group(); hg.position.set(f.x, 0, f.z); hg.rotation.y = f.a; g.add(hg);
    const L = (f.cut ? 0.085 : 0.05) * S, hr = cyl(0.0011 * S, 0.0004 * S, L, hairM, 0, 0, 0, 8); hr.geometry.translate(0, L / 2, 0); const pivot = group(hr); pivot.position.set(0, 0.002 * S, 0); hg.add(pivot); hairs.push(pivot);
    if (f.cut) { const fol = tube([V(0, 0.002, 0), V(0.006 * S, E - 0.02 * S, 0), V(0.016 * S, D + 0.04 * S, 0)], 0.0075 * S, folM, 40, 16); hg.add(fol);
      const bulb = mesh(new THREE.SphereGeometry(0.012 * S, 20, 14), glowMat(0xa84a44, 0.2), 0.017 * S, D + 0.035 * S, 0); hg.add(bulb);
      const root = tube([V(0, 0.002, 0), V(0.006 * S, E - 0.02 * S, 0), V(0.016 * S, D + 0.04 * S, 0)], 0.0022 * S, hairM, 40, 8); hg.add(root);
      const mu = tube([V(0.008 * S, E - 0.045 * S, 0), V(0.03 * S, E - 0.03 * S, 0), V(0.05 * S, E - 0.012 * S, 0)], 0.0065 * S, musM, 30, 12); hg.add(mu); muscles.push(mu);
      const gl = mesh(new THREE.SphereGeometry(0.008 * S, 16, 12), glowMat(0xf0e0b0, 0.25), 0.012 * S, E - 0.035 * S, 0.004); gl.scale.set(1.4, 0.8, 1); hg.add(gl);   // sebaceous gland
    } }
  parts.hair = hairs[FOL.length - 3]; parts.muscle = muscles[0]; glows.muscle = musM;
  // sweat gland: coil in the lower dermis, duct spiraling up to a pore
  const gx = -0.1 * S, gz = 0.5 * S + 0.001, coil = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.28 * 5; coil.push(V(gx + 0.016 * S * Math.cos(a), D + 0.025 * S + 0.0016 * S * i * 0.12, gz - 0.006 + 0.004 * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * 6.28 * 3; coil.push(V(gx + 0.004 * S * Math.cos(a), lerp(D + 0.045 * S, 0, u), gz - 0.002)); }
  const glandM = glowMat(0x7db3d9, 0.2), gland = tube(coil, 0.0032 * S, glandM, 400, 10); g.add(gland); parts.gland = gland; glows.gland = glandM;
  // vessels: artery (red) and vein (blue) along the dermis/fat border, capillary loops up to the junction
  const artM = glowMat(0xd2202e, 0.3), veinM = glowMat(0x3050c8, 0.3), art = [], vein = [];
  for (let i = 0; i <= 12; i++) { const x = lerp(-0.5, 0.5, i / 12) * S; art.push(V(x, D - 0.006 * S + 0.004 * S * Math.sin(i), 0.5 * S + 0.001)); vein.push(V(x, D - 0.02 * S + 0.004 * S * Math.cos(i * 1.3), 0.5 * S + 0.001)); }
  const A = tube(art, 0.0055 * S, artM, 120), Vn = tube(vein, 0.0065 * S, veinM, 120); g.add(A, Vn); parts.artery = A; parts.vein = Vn; glows.artery = artM; glows.vein = veinM;
  for (let i = 0; i < 9; i++) { const x = lerp(-0.42, 0.42, i / 8) * S + (r() - 0.5) * 0.02 * S, z = 0.5 * S + 0.0008; g.add(tube([V(x, D - 0.006 * S, z), V(x + 0.01 * S, lerp(D, E, 0.5), z), V(x + 0.004 * S, E - 0.004 * S, z), V(x - 0.006 * S, lerp(D, E, 0.5), z), V(x - 0.003 * S, D - 0.02 * S, z)], 0.0016 * S, i % 2 ? artM : veinM, 40, 8)); }
  // nerve with free endings (cold receptors) just under the epidermis; pulses travel up when it fires
  const nerveM = glowMat(0xf2d24a, 0.35), np = [V(-0.5 * S, D - 0.05 * S, 0.5 * S + 0.0015), V(-0.2 * S, D - 0.035 * S, 0.5 * S + 0.0015), V(0.12 * S, D - 0.01 * S, 0.5 * S + 0.0015), V(0.22 * S, lerp(D, E, 0.4), 0.5 * S + 0.0015), V(0.26 * S, E - 0.006 * S, 0.5 * S + 0.0015)];
  const nerve = tube(np, 0.0035 * S, nerveM, 100); g.add(nerve); parts.nerve = nerve; glows.nerve = nerveM; const ncurve = new THREE.CatmullRomCurve3(np);
  const recM = glowMat(0x7fd8ff, 0.5), rec = group(); rec.position.copy(np[4]); for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.5; rec.add(tube([V(0, 0, 0), V(0.008 * S * Math.cos(a), 0.006 * S, 0.001), V(0.014 * S * Math.cos(a), 0.008 * S + 0.002 * S * Math.sin(i), 0.002)], 0.0013 * S, recM, 16, 6)); } g.add(rec); parts.receptor = rec; glows.receptor = recM;
  const pulses = [...Array(5)].map(() => { const m = mesh(new THREE.SphereGeometry(0.006 * S, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe8ff).multiplyScalar(3), transparent: true })); g.add(m); return m; });
  // fat lobules bulging out of the front face a little
  const fatM = new THREE.MeshPhysicalMaterial({ color: 0xf2c878, roughness: 0.3, clearcoat: 0.5, emissive: 0x5a3a10, emissiveIntensity: 0.2 }); glows.fat = fatM; const fat = group();
  for (let i = 0; i < 42; i++) { const rr = (0.012 + r() * 0.01) * S, m = mesh(new THREE.SphereGeometry(rr, 18, 14), fatM, lerp(-0.48, 0.48, r()) * S, lerp(D - 0.035 * S, -Hh + rr, r()), 0.5 * S - rr * 0.25); m.scale.z = 0.6; fat.add(m); } g.add(fat); parts.fat = fat;
  shadowy(g); top.receiveShadow = true;
  return { group: g, parts, top, depth: { E, D, H: -Hh },
    update(t, { goose = 0, signal = 0, flow = 1, sweat = 0 } = {}) {
      top.userData.set(goose); hairs.forEach((h, i) => { h.rotation.z = lerp(-1.15, -0.12, goose) + 0.05 * Math.sin(i * 7.1); h.rotation.x = 0.1 * Math.sin(i * 3.3); });
      muscles.forEach(m => { m.scale.set(1, 1 - 0.18 * goose, 1 + 0.4 * goose); });
      pulses.forEach((p, i) => { const u = ((t * 0.9 + i / 5) % 1); p.position.copy(ncurve.getPoint(u)); p.visible = signal > 0.01; p.material.opacity = signal * Math.sin(Math.PI * u); });
      artM.emissiveIntensity = 0.3 * flow; veinM.emissiveIntensity = 0.3 * flow; },
    glow(name, k) { const m = glows[name]; if (!m) return; if (!m.userData.c0) m.userData.c0 = m.emissive.clone(); m.emissive.copy(m.userData.c0).lerp(new THREE.Color(0xff8a2a), k); m.emissiveIntensity = lerp(0.3, 1.1, k); },
    at: name => parts[name] };
}
