// Shared 3D toolkit for the night low-poly style (three.js). 9:16, 1080x1920.
import * as THREE from 'three';
export { THREE };

export const W = 1080, H = 1920;
export const PAL = {
  sky: 0x1B2638, pine: 0x1F4A3F, stone: 0x4A4E58, navy: 0x2E3E66, red: 0xB8324A,
  win: 0xF5D9A0, head: 0xFFF6E0, moon: 0x9DB4E8, orange: 0xF26A1B
};

let seed = 11;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = s => { seed = s; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const vlerp = (a, b, u) => a.clone().lerp(b, u);

// ---------- textures ----------
function radial() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const GLOW = radial();
export function glow(color, size, op = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, fog: false, toneMapped: false }));
  s.scale.setScalar(size); return s;
}
export function textSprite(text, { size = 1, color = '#FFFFFF', bg = 'rgba(10,10,10,0.72)', font = 'bold 64px "DejaVu Sans", sans-serif', border = null } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 56, h = 100; c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill(); }
  if (border) { x.strokeStyle = border; x.lineWidth = 5; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.stroke(); }
  x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false }));
  s.scale.set(size * w / h, size, 1); s.renderOrder = 10; return s;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- materials ----------
export const lam = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
export const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, flatShading: true, ...extra });
export const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra });
export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

// ---------- environment ----------
export function skyDome(r = 3000, hor = 0x2A3B57, top = 0x0E1522) {
  const g = new THREE.SphereGeometry(r, 32, 16); const p = g.attributes.position; const cs = [];
  const H0 = new THREE.Color(hor), M = new THREE.Color(PAL.sky), T = new THREE.Color(top);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / r; const c = new THREE.Color();
    if (y < 0.1) c.copy(H0).lerp(M, clamp(y / 0.1)); else c.copy(M).lerp(T, clamp((y - 0.1) / 0.7));
    cs.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
}
export function stars(r = 2800, n = 1800) {
  const a = [];
  for (let i = 0; i < n; i++) { const t = rnd() * 6.283, e = 0.05 + rnd() * 1.45; a.push(r * Math.cos(e) * Math.cos(t), r * Math.sin(e), r * Math.cos(e) * Math.sin(t)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xDDE6FF, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
}
export function moon(dir, dist = 2600, r = 60) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0xF2F4FF, fog: false, toneMapped: false }));
  m.position.copy(dir).multiplyScalar(dist); m.lookAt(0, 0, 0); g.add(m);
  const s = glow(0x8FA8E0, r * 12, 0.75); s.position.copy(m.position); g.add(s); return g;
}
export function nightLights(scene, moonDir, k = 1) {
  scene.add(new THREE.HemisphereLight(0x4A5F8C, 0x0B1310, 1.1 * k));
  const m = new THREE.DirectionalLight(PAL.moon, 2.4 * k); m.position.copy(moonDir).multiplyScalar(500); scene.add(m);
  const rim = new THREE.DirectionalLight(0xA8C4FF, 1.3); rim.position.set(-600, 260, -300); scene.add(rim);
  const f = new THREE.DirectionalLight(0x3A4E78, 0.6); f.position.set(100, 120, 400); scene.add(f);
}
export function terrain(size, segs, hfn, colA = 0x15302A, colB = 0x1C3A33) {
  const g = new THREE.PlaneGeometry(size, size, segs, segs); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; const cs = []; const a = new THREE.Color(colA), b = new THREE.Color(colB);
  for (let i = 0; i < p.count; i++) { const h = hfn(p.getX(i), p.getZ(i)); p.setY(i, h); const c = a.clone().lerp(b, rnd()); cs.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, lam(0xffffff, { vertexColors: true }));
}
export function mountain(rad, ht) {
  const g = new THREE.ConeGeometry(rad, ht, 11, 7).toNonIndexed(); const p = g.attributes.position;
  const jit = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`;
    if (!jit.has(key)) { const y = (p.getY(i) + ht / 2) / ht; jit.set(key, y > 0.02 && y < 0.98 ? [0.85 + rnd() * 0.3, (rnd() - 0.5) * ht * 0.06] : [1, 0]); }
    const [s, dy] = jit.get(key); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); p.setY(i, p.getY(i) + dy);
  }
  const cs = [];
  for (let i = 0; i < p.count; i += 3) {
    const f = ((p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 + ht / 2) / ht;
    const c = f > 0.6 + 0.06 * Math.sin(i * 1.7) ? new THREE.Color(0xE3EAF6) : new THREE.Color(0x283142).lerp(new THREE.Color(0x384356), rnd());
    for (let k = 0; k < 3; k++) cs.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam(0xffffff, { vertexColors: true })); return m;
}
export function pineGeo() {
  const parts = [];
  for (const [r0, h0, y0] of [[1.0, 1.0, 0.55], [0.78, 0.85, 1.05], [0.52, 0.7, 1.5]]) { const c = new THREE.ConeGeometry(r0, h0, 6); c.translate(0, y0, 0); parts.push(c.toNonIndexed()); }
  const tr = new THREE.CylinderGeometry(0.08, 0.1, 0.4, 5).toNonIndexed(); tr.translate(0, 0.1, 0); parts.push(tr);
  let n = 0; parts.forEach(g => n += g.attributes.position.count);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, gi) => { pos.set(g.attributes.position.array, o * 3);
    const c = gi === parts.length - 1 ? new THREE.Color(0x2A1E16) : new THREE.Color(1, 1, 1).multiplyScalar(0.85 + gi * 0.1);
    for (let k = 0; k < g.attributes.position.count; k++) col.set([c.r, c.g, c.b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m;
}
export function forest(n, place, sMin = 3.2, sMax = 6.2) {
  const im = new THREE.InstancedMesh(pineGeo(), lam(0xffffff, { vertexColors: true }), n);
  const d = new THREE.Object3D(); const base = new THREE.Color(PAL.pine); let k = 0, tries = 0;
  while (k < n && tries < n * 20) {
    tries++; const p = place(); if (!p) continue; const s = sMin + rnd() * (sMax - sMin);
    d.position.set(p[0], p[1] - 0.3, p[2]); d.rotation.y = rnd() * 6.28; d.scale.set(s * (0.75 + rnd() * 0.15), s, s * (0.75 + rnd() * 0.15));
    d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    im.setColorAt(k, base.clone().offsetHSL((rnd() - 0.5) * 0.03, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.06)); k++;
  }
  im.count = k; return im;
}

// ---------- low-poly person ----------
export function person(tunic = 0x8A3B2E, skin = 0xC99A72) {
  const g = new THREE.Group(); const tm = lam(tunic), sm = lam(skin), dm = lam(0x2A2420);
  const body = mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.75, 6), tm, 0, 1.12, 0); g.add(body);
  const head = mesh(new THREE.IcosahedronGeometry(0.17, 0), sm, 0, 1.68, 0); g.add(head);
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const lp = new THREE.Group(); lp.position.set(0, 0.78, s * 0.11); const l = mesh(new THREE.BoxGeometry(0.12, 0.78, 0.12), dm, 0, -0.39, 0); lp.add(l); g.add(lp); legs.push(lp);
    const ap = new THREE.Group(); ap.position.set(0, 1.42, s * 0.3); const a = mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), sm, 0, -0.3, 0); ap.add(a); g.add(ap); arms.push(ap);
  }
  g.userData = { legs, arms, body, head };
  return g;
}
export function walkPose(p, ph, amp = 0.6) {
  const { legs, arms } = p.userData;
  legs[0].rotation.z = Math.sin(ph) * amp; legs[1].rotation.z = -Math.sin(ph) * amp;
  arms[0].rotation.z = -Math.sin(ph) * amp * 0.8; arms[1].rotation.z = Math.sin(ph) * amp * 0.8;
}
export function torch() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.2, 5), lam(0x4A3222), 0, 0.6, 0));
  const f = mesh(new THREE.ConeGeometry(0.12, 0.35, 6), basic(0xFFB347), 0, 1.35, 0); g.add(f);
  const gl = glow(0xFFB060, 2.2, 0.85); gl.position.y = 1.35; g.add(gl);
  const l = new THREE.PointLight(0xFFB060, 30, 14, 1.4); l.position.y = 1.5; g.add(l);
  g.userData.flame = f; g.userData.light = l; return g;
}
export function flicker(t, tch, k = 0) { const f = 0.85 + 0.15 * Math.sin(t * 23 + k) * Math.sin(t * 7.3 + k * 2); tch.userData.flame.scale.set(1, f, 1); tch.userData.light.intensity = 30 * f; }

// ---------- overlay (title + subtitles) ----------
export function makeOverlay(timing, script) {
  const keys = (script.keys || []).map(k => k.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const groups = [];
  const bySent = {};
  timing.words.forEach(w => (bySent[w.s] = bySent[w.s] || []).push(w));
  for (const s in bySent) {
    const ws = bySent[s]; let i = 0;
    while (i < ws.length) {
      let n = Math.min(3, ws.length - i);
      // break after punctuation
      for (let k = 0; k < n - 1; k++) if (/[,.:;!?]$/.test(ws[i + k].w)) { n = k + 1; break; }
      groups.push({ a: ws[i].a, b: ws[i + n - 1].b, words: ws.slice(i, i + n) }); i += n;
    }
  }
  for (let i = 0; i < groups.length; i++) groups[i].end = i + 1 < groups.length ? Math.min(groups[i + 1].a, groups[i].b + 0.6) : groups[i].b + 0.8;
  const FONT = '"DejaVu Sans", "Liberation Sans", Arial, sans-serif';
  return function draw(ctx, t) {
    // title
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.font = `800 44px ${FONT}`; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.fillStyle = '#F5D9A0';
    ctx.strokeText(script.title.toUpperCase(), W / 2, 150); ctx.fillText(script.title.toUpperCase(), W / 2, 150);
    let fs = 92; ctx.font = `900 ${fs}px ${FONT}`; while (ctx.measureText(script.sub).width > W - 90) { fs -= 4; ctx.font = `900 ${fs}px ${FONT}`; }
    ctx.lineWidth = 14; ctx.strokeText(script.sub, W / 2, 250); ctx.fillStyle = '#FFFFFF'; ctx.fillText(script.sub, W / 2, 250);
    ctx.restore();
    // subtitles
    const g = groups.find(g => t >= g.a - 0.05 && t < g.end); if (!g) return;
    ctx.save(); ctx.font = `900 78px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const parts = g.words.map(w => w.w.replace(/[,.:;!?]+$/, '').toUpperCase());
    const sp = 22; const widths = parts.map(p => ctx.measureText(p).width);
    let total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
    let scale = Math.min(1, (W - 80) / total);
    ctx.translate(W / 2, 1745); ctx.scale(scale, scale);
    const pop = 1 + 0.08 * Math.max(0, 1 - (t - g.a) / 0.12); ctx.scale(pop, pop);
    let x = -total / 2;
    parts.forEach((p, i) => {
      const key = keys.includes(g.words[i].w.toLowerCase().replace(/[^a-z0-9]/g, ''));
      ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText(p, x, 0);
      ctx.fillStyle = key ? '#FFD34D' : '#FFFFFF'; ctx.fillText(p, x, 0); x += widths[i] + sp;
    });
    ctx.restore();
  };
}

// ---------- runtime ----------
export function runtime(scenes, timing, script, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opts.exposure || 1.15;
  const out = document.getElementById('out'); const ctx = out.getContext('2d');
  const overlay = makeOverlay(timing, script);
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.05, 8000);
  const S = timing.sents;
  // scene i covers from its start sentence to the next scene's start sentence
  const starts = scenes.map(s => s.at !== undefined ? s.at : Math.max(0, S[s.from].a - 0.12));
  for (const s of scenes) s.init && s.init();
  window.renderFrame = t => {
    let i = 0; while (i + 1 < scenes.length && t >= starts[i + 1]) i++;
    const sc = scenes[i]; const t0 = starts[i], t1 = i + 1 < scenes.length ? starts[i + 1] : opts.duration;
    const lt = t - t0, u = (t - t0) / (t1 - t0);
    for (const s of scenes) if (s.group) s.group.visible = s === sc;
    const cam = sc.update(t, lt, u, camera, t1 - t0) || {};
    if (cam.pos) { camera.position.copy(cam.pos); camera.fov = cam.fov || 55; camera.near = cam.near || 0.1; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(cam.tgt); if (cam.roll) camera.rotateZ(cam.roll); }
    renderer.toneMappingExposure = cam.exposure || opts.exposure || 1.15;
    renderer.render(sc.scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0);
    // quarter-size bloom
    if (!window._tmp) { window._tmp = document.createElement('canvas'); window._tmp.width = W / 4; window._tmp.height = H / 4; }
    const tc = window._tmp.getContext('2d'); tc.clearRect(0, 0, W / 4, H / 4);
    tc.filter = 'brightness(0.9) contrast(3.2) brightness(0.55) blur(3px)'; tc.drawImage(renderer.domElement, 0, 0, W / 4, H / 4); tc.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = cam.bloom ?? 0.7; ctx.drawImage(window._tmp, 0, 0, W, H); ctx.restore();
    // fade in/out at cuts
    const fin = clamp(lt / 0.25), fout = clamp((t1 - t) / 0.2);
    const f = Math.min(i === 0 ? 1 : fin, i === scenes.length - 1 ? clamp((opts.duration - t) / 0.6) : 1);
    if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
    overlay(ctx, t);
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.ready = true;
}

// helper: scene with shared night environment
export function nightScene(fog = 0.0009) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAL.sky);
  if (fog) scene.fog = new THREE.FogExp2(0x22304A, fog); return scene;
}
