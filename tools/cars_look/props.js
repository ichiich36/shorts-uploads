// Workshop instruments and car interior: pressure gauge, thermometer, warning lamp, dashboard, door sticker, roller bench.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, lerp, clamp, mat, plain, glow, grid, curve, group, mesh, box, cyl, shadowy, canvasTex } from './stage.js';

const TAU = Math.PI * 2, FONT = 'Inter, sans-serif';
const lathe = (pts, m, n = 72) => { const l = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), n), m); l.rotation.x = Math.PI / 2; return l; };

// dash symbol for low tyre pressure: open horseshoe with tread and exclamation mark, drawn around (0, 0), about 160 wide
export function tpmsIcon(c, x, y, s, col, w = 11) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-46, -58); c.bezierCurveTo(-86, -20, -84, 26, -52, 46); c.lineTo(52, 46); c.bezierCurveTo(84, 26, 86, -20, 46, -58); c.stroke();
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 24, 48); c.lineTo(i * 24, 64); c.stroke(); }
  c.beginPath(); c.moveTo(0, -46); c.lineTo(0, 6); c.stroke(); c.beginPath(); c.arc(0, 27, w * 0.62, 0, 7); c.fill(); c.restore();
}

/* round dial gauge, radius 1 unit = o.r metres, faces +z. o.max psi, o.red = red zone up to this psi, o.good = green mark.
   set(psi) turns the needle; red.value / good.value (0..1) reveal the coloured zones */
export function gauge(o = {}) {
  const { r = 0.1, max = 50, red = null, good = null, step = 5, big = 10, rubber = true } = o, g = group(), A0 = -Math.PI * 0.75, A1 = Math.PI * 0.75, ang = p => lerp(A0, A1, p / max);   // clockwise from 12 o'clock
  const S = 1024, face = document.createElement('canvas'); face.width = face.height = S; const c = face.getContext('2d'), ft = new THREE.CanvasTexture(face); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  let last = '';
  const draw = (kr, kg) => { const key = kr.toFixed(2) + kg.toFixed(2); if (key === last) return; last = key; const H = S / 2; c.setTransform(1, 0, 0, 1, 0, 0);
    const q = c.createRadialGradient(H, H * 0.9, 50, H, H, H); q.addColorStop(0, '#fbfaf4'); q.addColorStop(1, '#e9e5d8'); c.fillStyle = q; c.fillRect(0, 0, S, S); c.translate(H, H);
    const arc = (p0, p1, rr, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, rr, ang(p0) - Math.PI / 2, ang(p1) - Math.PI / 2); c.stroke(); };
    if (red && kr > 0) { arc(0, red * kr, 400, 74, '#d9271f'); arc(0, red * kr, 352, 8, 'rgba(120,10,8,.35)'); }
    if (good && kg > 0) { arc(good - 1.2 * kg, good + 1.2 * kg, 400, 74, '#1fa35a'); }
    for (let p = 0; p <= max; p++) { const b = p % big === 0, m = p % step === 0; c.save(); c.rotate(ang(p)); c.fillStyle = '#17191d'; const w = b ? 11 : m ? 7 : 3.5, l = b ? 62 : m ? 46 : 28; c.fillRect(-w / 2, -440, w, l); c.restore(); }
    c.fillStyle = '#17191d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 92px ${FONT}`;
    for (let p = 0; p <= max; p += big) { const a = ang(p); c.fillText(p, Math.sin(a) * 292, -Math.cos(a) * 292 + 4); }
    c.font = `800 66px ${FONT}`; c.fillText('PSI', 0, 176); c.font = `600 30px ${FONT}`; c.fillStyle = '#5b5f66'; c.fillText('TIRE PRESSURE', 0, 236); ft.needsUpdate = true; };
  draw(o.show ? 1 : 0, o.show ? 1 : 0);
  const chrome = plain(0xd9dde2, 0.14, 1), body = rubber ? mat('rubber', { rep: [10, 2], bump: 0.6, color: o.body ?? 0xc23a30, map: false }) : plain(0x24272c, 0.45, 0.4);
  g.add(mesh(new THREE.CircleGeometry(0.93, 80), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 }), 0, 0, 0.02));
  g.add(lathe([[0.90, 0.02], [0.925, 0.13], [0.955, 0.17], [1.0, 0.17], [1.03, 0.12], [1.03, 0.0]].reverse(), chrome), lathe([[0.0, -0.36], [0.9, -0.36], [1.02, -0.30], [1.10, -0.18], [1.12, -0.02], [1.10, 0.06], [1.03, 0.09]], body));
  const needle = group(), nm = plain(0xd3231c, 0.35, 0, { clearcoat: 0.5 }), sh = new THREE.Shape(); sh.moveTo(-0.034, -0.20); sh.lineTo(0.034, -0.20); sh.lineTo(0.011, 0.80); sh.lineTo(-0.011, 0.80);
  needle.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false }), nm)); needle.position.z = 0.065; g.add(needle);
  g.add(lathe([[0, 0.12], [0.06, 0.12], [0.078, 0.10], [0.078, 0.02]].reverse(), plain(0x17191d, 0.3, 0.6)));
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.10, roughness: 0.03, metalness: 0, clearcoat: 1, depthWrite: false }), dome = lathe([[0.94, 0.15], [0.7, 0.185], [0.4, 0.205], [0, 0.21]], glassM); dome.userData.noShadow = true; g.add(dome);
  const fit = group(cyl(0.12, 0.12, 0.20, plain(0xcaa251, 0.28, 1), 0, -1.17, -0.14, 6), cyl(0.075, 0.075, 0.22, plain(0xcaa251, 0.28, 1), 0, -1.34, -0.14, 24)); g.add(fit);
  g.scale.setScalar(r); shadowy(g);
  return { group: g, set: p => { needle.rotation.z = -ang(p); }, zones: draw, needle };
}

// hose from a to b with a natural sag
export function hose(pts, r = 0.006, col = 0x17191c) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, r, 14), mat('rubber', { rep: [40, 1], color: col })); return shadowy(m); }

// big glass thermometer on an enamel plate, 0..100 °F, height 1 unit
export function thermometer(h = 0.6) {
  const g = group(), t = canvasTex(420, 1200, (c, W, H) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d3b5c'; c.lineWidth = 12; c.strokeRect(16, 16, W - 32, H - 32); c.fillStyle = '#1d3b5c'; c.textBaseline = 'middle';
    c.font = `800 62px ${FONT}`; c.textAlign = 'center'; c.fillText('°F', 92, 82); c.fillText('°C', W - 92, 82);
    for (let f = 0; f <= 100; f += 2) { const y = 1000 - f * 8.6, b = f % 10 === 0; c.fillRect(W / 2 - (b ? 94 : 68), y - 2.5, b ? 52 : 26, 5); if (f % 20 === 0) { c.textAlign = 'right'; c.font = `800 56px ${FONT}`; c.fillText(f, W / 2 - 104, y + 2); } }
    for (let k = -15; k <= 35; k += 5) { const y = 1000 - (k * 1.8 + 32) * 8.6; c.fillRect(W / 2 + 42, y - 2.5, 40, 5); if (k % 10 === 0) { c.textAlign = 'left'; c.font = `700 44px ${FONT}`; c.fillText(k, W / 2 + 92, y + 2); } } });
  const w = 0.35; g.add(mesh(new RoundedBoxGeometry(w + 0.02, 1.02, 0.03, 3, 0.012), plain(0x1d3b5c, 0.4, 0.2, { clearcoat: 0.7 }), 0, 0, -0.016), mesh(new THREE.PlaneGeometry(w, 1), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }), 0, 0, 0.001));
  const yOf = f => 0.5 - (1000 - f * 8.6) / 1200, liquid = new THREE.MeshPhysicalMaterial({ color: 0xd01f1c, roughness: 0.15, clearcoat: 1, emissive: 0x500604 }), y0 = -0.415;
  g.add(mesh(new THREE.SphereGeometry(0.036, 28, 20), liquid, 0, y0, 0.03)); const col = cyl(0.0105, 0.0105, 1, liquid, 0, 0, 0.03, 18); g.add(col);
  const gl = new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.22, roughness: 0.03, clearcoat: 1, depthWrite: false }), tube = mesh(new THREE.CapsuleGeometry(0.021, 0.83, 8, 24), gl, 0, 0.02, 0.03); tube.userData.noShadow = true; g.add(tube);
  for (const y of [-0.33, 0.40]) g.add(box(0.075, 0.018, 0.02, plain(0xc9a24d, 0.3, 1), 0, y, 0.045));
  for (const y of [-0.47, 0.47]) g.add(mesh(new THREE.SphereGeometry(0.010, 14, 10), plain(0xc9a24d, 0.3, 1), 0, y, 0.004));
  g.scale.setScalar(h); shadowy(g);
  return { group: g, set: f => { const y1 = yOf(f); col.scale.y = y1 - y0; col.position.y = (y0 + y1) / 2; liquid.color.set(f > 45 ? 0xd01f1c : 0xd01f1c).lerp(new THREE.Color(0x1c62d0), clamp((52 - f) / 18)); liquid.emissive.copy(liquid.color).multiplyScalar(0.25); } };
}

// warning lamp module with the TPMS symbol; set(0..1)
export function lampBox(s = 0.16) {
  const mk = (bg, col) => canvasTex(512, 512, c => { c.fillStyle = bg; c.fillRect(0, 0, 512, 512); tpmsIcon(c, 256, 250, 2.35, col, 13); });
  const m = new THREE.MeshPhysicalMaterial({ map: mk('#0b0c0e', '#3b3020'), emissiveMap: mk('#000000', '#ffa812'), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.18, clearcoat: 1 });
  const g = group(mesh(new RoundedBoxGeometry(1.16, 1.16, 0.32, 4, 0.09), plain(0x23262b, 0.5, 0.2), 0, 0, -0.17), mesh(new THREE.PlaneGeometry(0.98, 0.98), m, 0, 0, 0.001), box(0.3, 0.5, 0.2, plain(0x23262b, 0.5, 0.2), 0, -0.75, -0.17), box(0.7, 0.08, 0.5, plain(0x23262b, 0.5, 0.2), 0, -1.0, -0.1));
  const l = new THREE.PointLight(0xffa020, 0, 3, 2); l.position.z = 0.35 * s; g.add(l); g.scale.setScalar(s); shadowy(g);
  return { group: g, set: k => { m.emissiveIntensity = 3.2 * k; l.intensity = 0.55 * k; } };
}

/* driver's view: dashboard, instrument cluster with lit dials, steering wheel, frosted windscreen frame.
   Driver looks along +x; returns set(t, lamp 0..1) for the cluster screen */
export function cockpit() {
  const g = group(), lea = mat('leather', { rep: [3, 3], bump: 0.8 }), soft = mat('leather', { rep: [6, 4], bump: 0.9, color: 0xa8abb2 }), dark = plain(0x0d0e10, 0.55), alu = plain(0xb8bdc4, 0.25, 1);
  // dash top: long rolled pad with a hood over the cluster
  const hood = z => 0.115 * Math.exp(-Math.pow(z / 0.235, 4)), prof = curve([[-0.02, -0.34], [-0.05, -0.20], [-0.045, -0.06], [0.0, 0.0], [0.09, 0.012], [0.30, -0.005], [0.62, -0.06]], 40);
  g.add(new THREE.Mesh(grid(140, 40, (a, b) => { const z = lerp(-0.75, 1.55, a), [x, y] = prof[Math.round(b * 40)], k = clamp(1 - Math.abs(x - 0.05) / 0.32), up = hood(z) * Math.pow(k, 0.8) * (y > -0.15 ? 1 : 0); return [x - (y > -0.15 ? up * 0.35 : 0), y + up, z, z, b * 0.9]; }), soft));
  g.children[0].material.side = THREE.DoubleSide;
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(40)].map((_, i) => { const z = lerp(-0.7, 1.5, i / 39); return V(0.03 - hood(z) * 0.35, 0.006 + hood(z), z); })), 160, 0.0016, 6), plain(0xc0342c, 0.7)); g.add(seam);
  // cluster: recessed binnacle with a wide screen
  const W = 1536, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const cl = group(); cl.position.set(-0.118, 0.012, 0); cl.rotation.y = -Math.PI / 2; g.add(cl);
  const scr = mesh(new THREE.PlaneGeometry(0.40, 0.1667), new THREE.MeshBasicMaterial({ map: tx }), 0, 0, 0.002), cover = mesh(new THREE.PlaneGeometry(0.40, 0.1667), new THREE.MeshPhysicalMaterial({ color: 0x05070a, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false }), 0, 0, 0.004); cover.userData.noShadow = true;
  cl.add(mesh(new RoundedBoxGeometry(0.44, 0.20, 0.03, 4, 0.012), dark, 0, 0, -0.016), scr, cover);
  // visor: leather hood that shades the screen
  const vis = (k, f) => grid(60, 10, (a, b) => { const q = Math.PI * a, z = 0.262 * k * Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), 0.55), y = -0.095 + 0.225 * k * Math.pow(Math.sin(q), 0.42), x = lerp(-0.185 + 0.035 * Math.cos(q) ** 2, 0.02, f ? 1 - b : b); return [x, y, z, a * 0.8, b * 0.25]; });
  const vo = new THREE.Mesh(vis(1, false), soft), vi = new THREE.Mesh(vis(0.955, true), dark); dark.side = THREE.DoubleSide; g.add(vo, vi);
  const lip = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(41)].map((_, i) => { const q = Math.PI * i / 40; return V(-0.185 + 0.035 * Math.cos(q) ** 2, -0.095 + 0.220 * Math.pow(Math.sin(q), 0.42), 0.257 * Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), 0.55)); })), 160, 0.0055, 10), soft); g.add(lip);
  // lower dash, knee pad and foot well: visible behind the steering wheel in the full-screen picture
  const knee = new THREE.Mesh(grid(60, 24, (a, b) => { const z = lerp(-0.9, 1.7, a), y = lerp(-0.085, -0.62, b); return [0.02 - 0.075 * Math.sin(Math.PI * Math.min(1, b * 1.15)) + 0.10 * b, y, z, z, b * 0.6]; }), soft); g.add(knee, box(1.6, 0.02, 2.6, plain(0x08090a, 0.95), 0.0, -0.62, 0.4), box(0.012, 0.010, 2.6, alu, -0.052, -0.205, 0.4)); const kseam = cyl(0.0018, 0.0018, 2.6, plain(0xc0342c, 0.7), -0.06, -0.235, 0.4, 6); kseam.rotation.x = Math.PI / 2; g.add(kseam);
  for (const x of [-0.128, 0.128]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0715, 0.0028, 12, 90), alu); r.position.set(x, 0.003, 0.004); cl.add(r); }
  const dial = (x, max, step, val, unit, label, red) => { const R = 232, A = p => lerp(Math.PI * 0.75, Math.PI * 2.25, p / max); c.save(); c.translate(x, 308); const q = c.createRadialGradient(0, 0, 40, 0, 0, 270); q.addColorStop(0, '#141a22'); q.addColorStop(1, '#07090c'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 268, 0, 7); c.fill();
    if (red) { c.strokeStyle = '#e0362c'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, R + 12, A(red), A(max)); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (let p = 0; p <= max; p += step / 2) { const a = A(p), b = p % step === 0; c.strokeStyle = '#e9eef5'; c.lineWidth = b ? 7 : 3; c.beginPath(); c.moveTo(Math.cos(a) * (R + 16), Math.sin(a) * (R + 16)); c.lineTo(Math.cos(a) * (R - (b ? 16 : 2)), Math.sin(a) * (R - (b ? 16 : 2))); c.stroke();
      if (b) { c.fillStyle = '#e9eef5'; c.font = `700 38px ${FONT}`; c.fillText(p, Math.cos(a) * 174, Math.sin(a) * 174); } }
    const a = A(val); c.strokeStyle = '#ff4a30'; c.shadowColor = '#ff4a30'; c.shadowBlur = 26; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); c.lineTo(Math.cos(a) * 214, Math.sin(a) * 214); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = '#e9eef5'; c.font = `800 74px ${FONT}`; c.fillText(label, 0, -4); c.font = `600 28px ${FONT}`; c.fillStyle = '#93a0b1'; c.fillText(unit, 0, 50); c.restore(); };
  const set = (t, lamp) => { c.fillStyle = '#050608'; c.fillRect(0, 0, W, H); dial(276, 8, 1, 0.92 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23), '× 1000 RPM', '0.9', 6.5); dial(W - 276, 160, 20, 0, 'MPH', '0');
    const x = W / 2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#dfe7f1'; c.font = `700 44px ${FONT}`; c.fillText('28 °F', x - 95, 62); c.fillText('7:10', x + 105, 62); c.fillStyle = '#7fb2ff'; c.font = `600 40px ${FONT}`; c.fillText('❄', x, 62);
    const on = lamp; c.shadowColor = '#ffa812'; c.shadowBlur = 55 * on; tpmsIcon(c, x, 300, 2.05, `rgb(${lerp(46, 255, on)},${lerp(38, 172, on)},${lerp(26, 20, on)})`, 13); c.shadowBlur = 0;
    c.fillStyle = `rgba(255,190,70,${on})`; c.font = `800 42px ${FONT}`; c.fillText('LOW TIRE', x, 502); c.fillText('PRESSURE', x, 552); tx.needsUpdate = true; };
  set(0, 0);
  // steering wheel (in front of the cluster, out of focus)
  const sw = group(); sw.position.set(-0.36, -0.20, 0); sw.rotation.order = 'YXZ'; sw.rotation.set(-0.38, -Math.PI / 2, 0); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.0155, 20, 100), lea); sw.add(rim);
  sw.add(mesh(new RoundedBoxGeometry(0.16, 0.12, 0.05, 5, 0.022), soft, 0, -0.01, -0.02)); for (const s of [-1, 1]) sw.add(box(0.12, 0.030, 0.018, plain(0x1a1c20, 0.45), s * 0.125, 0.0, -0.012), box(0.030, 0.016, 0.006, alu, s * 0.105, 0.0, 0.0)); sw.add(box(0.034, 0.11, 0.018, plain(0x1a1c20, 0.45), 0, -0.12, -0.012));
  for (const z of [-1, 1]) for (let i = 0; i < 26; i++) { const a = Math.PI / 2 + z * (0.5 + i * 0.045), st = new THREE.Mesh(new THREE.TorusGeometry(0.0162, 0.0006, 5, 14), plain(0xc0342c, 0.7)); st.position.set(Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0); st.rotation.set(Math.PI / 2, a, 0, 'ZXY'); st.rotation.set(0, 0, 0); st.lookAt(st.position.clone().add(V(-Math.sin(a), Math.cos(a), 0))); sw.add(st); }
  g.add(sw);
  // windscreen: frost creeping in from the edges; A-pillars; mirror
  const fr = canvasTex(1024, 512, (x, w, h) => { const im = mat('frost').map.image; x.drawImage(im, 0, 0, 512, 512); x.drawImage(im, 512, 0, 512, 512); const d = x.getImageData(0, 0, w, h), p = d.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i / w, 1 - i / w, (h - j) / h * 0.42 + 0.01, j / h * 0.9 + 0.10) * 2, k = clamp(1.25 - e * 3.1), o = (j * w + i) * 4, f = p[o] / 255; p[o] = p[o + 1] = p[o + 2] = 255 * clamp(k * k * 0.75 + (f - 0.35) * k * 1.6); }
    x.putImageData(d, 0, 0); }, false);
  const ws = mesh(new THREE.PlaneGeometry(2.0, 0.92), new THREE.MeshStandardMaterial({ color: 0xeaf3fc, transparent: true, alphaMap: fr, roughness: 0.7, emissive: 0x9fbede, emissiveIntensity: 0.30, side: THREE.DoubleSide, depthWrite: false }), 0.50, 0.36, 0.36); ws.rotation.set(0, -Math.PI / 2, 0); ws.rotateX(-0.52); ws.userData.noShadow = true; g.add(ws);
  shadowy(g); return { group: g, set, wheel: sw };
}

// door jamb with the tyre placard, faces +z
export function doorSticker() {
  const g = group(), red = plain(0xa30d16, 0.32, 0.2, { clearcoat: 1, clearcoatRoughness: 0.05 });
  const t = canvasTex(1400, 900, (c, W, H) => { c.fillStyle = '#fbfbf7'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(22, 22, W - 44, H - 44); c.fillStyle = '#ffd400'; c.fillRect(26, 26, W - 52, 128); c.fillStyle = '#111'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `900 72px ${FONT}`; c.fillText('TIRE AND LOADING INFORMATION', W / 2, 94);
    c.font = `600 38px ${FONT}`; c.fillText('SEATING CAPACITY   TOTAL 5   FRONT 2   REAR 3', W / 2, 196); c.fillRect(26, 236, W - 52, 5);
    c.font = `800 44px ${FONT}`; ['TIRE', 'SIZE', 'COLD TIRE PRESSURE'].forEach((s, i) => c.fillText(s, [170, 540, 1050][i], 288)); c.fillRect(26, 336, W - 52, 5);
    [['FRONT', 420], ['REAR', 570], ['SPARE', 720]].forEach(([s, y], i) => { c.font = `800 50px ${FONT}`; c.fillStyle = '#111'; c.fillText(s, 170, y); c.font = `600 48px ${FONT}`; c.fillText(i < 2 ? '225/45 R17' : 'T125/70 D17', 540, y); c.fillText(i < 2 ? '240 kPa' : '420 kPa', 890, y); c.font = `900 ${i < 2 ? 92 : 58}px ${FONT}`; c.fillText(i < 2 ? '35 PSI' : '60 PSI', 1190, y); if (i < 2) c.fillRect(26, y + 74, W - 52, 3); });
    c.fillRect(320, 240, 4, 555); c.fillRect(760, 240, 4, 555); c.font = `600 32px ${FONT}`; c.fillText('SEE OWNER’S MANUAL FOR ADDITIONAL INFORMATION', W / 2, 838); });
  // painted jamb: curved sheet metal with a swage line, striker and bolts
  g.add(new THREE.Mesh(grid(40, 40, (a, b) => { const x = lerp(-0.22, 0.26, a), y = lerp(-0.36, 0.36, b), e = Math.max(0, Math.abs(x - 0.01) - 0.13); return [x, y, -0.9 * e * e - 0.25 * Math.max(0, -x - 0.16) - 0.004 * Math.exp(-Math.pow((x + 0.125) / 0.006, 2)), a, b]; }), red));
  g.add(mesh(new RoundedBoxGeometry(0.21, 0.135, 0.0012, 2, 0.0005), new THREE.MeshPhysicalMaterial({ map: null, color: 0xfbfbf7, roughness: 0.4 }), 0.005, 0.02, 0.0012), mesh(new THREE.PlaneGeometry(0.21, 0.135), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 }), 0.005, 0.02, 0.0022));
  const steel = plain(0xaeb4bb, 0.25, 1), st = group(box(0.05, 0.09, 0.006, steel), (() => { const u = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 12, 30, Math.PI), steel); u.rotation.set(0, Math.PI / 2, 0); u.rotation.z = -Math.PI / 2; u.position.z = 0.004; return u; })()); st.position.set(-0.02, 0.19, 0.004); g.add(st);
  for (const [x, y] of [[-0.035, 0.225], [-0.005, 0.155], [0.05, -0.17], [-0.06, -0.17]]) { const b = cyl(0.0075, 0.0085, 0.006, steel, x, y, 0.010, 6); b.rotation.x = Math.PI / 2; g.add(b); }
  const seal = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 1, 8, 16), mat('rubber', { rep: [2, 30] })); seal.position.set(0.185, 0, 0.004); g.add(seal);
  return shadowy(g);
}

// steel roller of a tyre test bench under each wheel; axis z
export function roller(r = 0.16, w = 0.34) {
  const t = canvasTex(1024, 256, (c, W, H) => { for (let y = 0; y < H; y++) { const s = 150 + Math.random() * 50; c.fillStyle = `rgb(${s},${s + 2},${s + 6})`; c.fillRect(0, y, W, 1); } for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8b51d' : '#1b1d21'; c.fillRect(i * W / 8, 0, W / 8, 30); c.fillRect(i * W / 8, H - 30, W / 8, 30); } });
  const g = group(), d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 72, 1), [new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.75 }), plain(0x8b9198, 0.35, 0.9), plain(0x8b9198, 0.35, 0.9)]); d.rotation.x = Math.PI / 2; g.add(d); const s = cyl(0.03, 0.03, w + 0.16, plain(0xaeb4bb, 0.25, 1), 0, 0, 0, 24); s.rotation.x = Math.PI / 2; g.add(s); return shadowy(g);
}
// toothed ABS ring (48 teeth) and its sensor, in front of the brake disc
export function absRing() {
  const s = new THREE.Shape(), n = 48; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, r = i % 4 < 2 ? 0.103 : 0.094; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const h = new THREE.Path(); h.absarc(0, 0, 0.080, 0, TAU, true); s.holes.push(h);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 60 }), plain(0xd9b45a, 0.3, 0.95)); m.position.z = 0.034; return shadowy(group(m));
}
