// Cel-shaded technical close-ups (Ali 16.12.: engine / axle close-ups in the bicycle-freewheel look):
// soft two-tone toon on flat #F4F1EA ground, self-coloured outlines, no specular, 45° section plane with hatched cut faces,
// strict colour by subsystem, dye that travels across contact surfaces, Inter 600 labels + IBM Plex Mono caps tags.
// Subsystems: frame/neutral = housings, crankcase, heads; drive (yellow) = crank, pistons, rods, power path;
// transmission/hub (green) = gearbox, e-motor, hubs, axles; pawl/spring (blue-violet) = cooling (air, water);
// accent (red) = the one part in focus; ink = tyres, outlines, text.
export const CC = { ground: 0xF4F1EA, frame: 0xDCD7CE, ink: 0x24272C, drive: 0xE6B94E, hub: 0x74AA9A, cool: 0x8391CE, accent: 0xE54828 };

export function createCloseups(THREE, makeCar, W, H) {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const hex = c => '#' + c.toString(16).padStart(6, '0');

  const scene = new THREE.Scene(); scene.background = new THREE.Color(CC.ground);
  scene.add(new THREE.AmbientLight(0xffffff, 1.25)); const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-3, 8, 5); scene.add(key);
  { const gp = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: CC.ground, toneMapped: false })); gp.rotation.x = -Math.PI / 2; gp.position.y = -0.45; scene.add(gp); }
  const ramp = new THREE.DataTexture(new Uint8Array([160, 160, 160, 255, 255, 255, 255, 255]), 2, 1); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const section = new THREE.Plane(V3(0, -0.7071, -0.7071), 50);   // 45° cut facing the camera side (+y, +z)
  const flat = new THREE.Plane(V3(0, -1, 0), 50);                   // horizontal cut for the body footprint
  const toon = (color, clip) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, toneMapped: false, clippingPlanes: clip ? [clip] : [] });
  const olCache = new Map();
  function outlineMat(color, clip, px = 2.0) {
    const k = color + ':' + px + ':' + (clip ? clip.uuid || (clip === section ? 's' : 'f') : '-'); if (olCache.has(k)) return olCache.get(k);
    const c = new THREE.Color(color).multiplyScalar(0.55);
    const m = new THREE.ShaderMaterial({ uniforms: { col: { value: c }, px: { value: px } }, side: THREE.BackSide, clipping: true, clippingPlanes: clip ? [clip] : [], toneMapped: false,
      vertexShader: `#include <clipping_planes_pars_vertex>
        uniform float px; void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mvPosition;
        vec3 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.)).xyz);
        p.xy += normalize(n.xy + 1e-5) * px * 2. / vec2(${W}., ${H}.) * p.w; gl_Position = p;
        #include <clipping_planes_vertex>
        }`,
      fragmentShader: `#include <clipping_planes_pars_fragment>
        uniform vec3 col; void main(){
        #include <clipping_planes_fragment>
        gl_FragColor = vec4(col, 1.); }` });
    olCache.set(k, m); return m;
  }
  const hatchCache = new Map();
  function hatch(color) {
    if (hatchCache.has(color)) return hatchCache.get(color);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = hex(color); x.fillRect(0, 0, 64, 64); x.strokeStyle = hex(new THREE.Color(color).multiplyScalar(0.55).getHex()); x.lineWidth = 4;
    for (let i = -64; i < 128; i += 14) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; hatchCache.set(color, t); return t;
  }
  // a part: toon body + outline; cut parts also get a hatched inside (shows as the hatched cross-section)
  function part(geo, color, clip = null) {
    const m = new THREE.Mesh(geo, toon(color, clip)); const o = new THREE.Mesh(geo, outlineMat(color, clip)); m.add(o);
    if (clip) { const tex = hatch(color); const b = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, clippingPlanes: [clip], toneMapped: false })); m.add(b); }
    m.userData.setColor = col => { if (m.userData.col === col) return; m.userData.col = col; m.material.color.setHex(col); o.material = outlineMat(col, clip); if (clip) m.children[1].material.map = hatch(col); };
    return m;
  }
  const P = (geo, color, x, y, z, clip = null, parent = null) => { const m = part(geo, color, clip); m.position.set(x, y, z); (parent || scene).add(m); return m; };
  // dye tube: the fill front runs along the tube (u 0..1); colour behind the front = dye, ahead = neutral
  function dyeTube(points, color, r = 0.012, base = CC.frame) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d');
    x.fillStyle = hex(color); x.fillRect(0, 0, 32, 4); x.fillStyle = hex(base); x.fillRect(32, 0, 32, 4);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; tex.wrapS = THREE.ClampToEdgeWrapping; tex.repeat.set(0.5, 1);
    const curve = new THREE.CatmullRomCurve3(points); const geo = new THREE.TubeGeometry(curve, 80, r, 10, false);
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp, toneMapped: false })); m.add(new THREE.Mesh(geo, outlineMat(color, null, 1.6)));
    m.userData.fill = f => { tex.offset.x = 0.5 - 0.5 * clamp(f); }; m.userData.fill(0); m.userData.curve = curve; scene.add(m); return m;
  }

  // ======================================================= boxer engine (crank axis = x, banks along ±z)
  function boxer(kind, parent) {
    const g = new THREE.Group(); parent.add(g); const water = kind !== 'air';
    const rC = 0.034, rod = 0.125, xs = [-0.11, 0.0, 0.11], phase = [0, 2.094, 4.189];
    const crank = new THREE.Group(); g.add(crank);
    P(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 14).rotateZ(Math.PI / 2), CC.drive, 0, 0, 0, null, crank);
    const pins = [], pistons = [], rods = [];
    xs.forEach((x, i) => [1, -1].forEach(s => {
      const a0 = phase[i] + (s > 0 ? 0 : Math.PI);
      const webG = new THREE.BoxGeometry(0.014, 0.03, 0.07); webG.translate(0, 0, 0.018); const web = P(webG, CC.drive, x + s * 0.03, 0, 0, null, crank); web.rotation.x = a0;
      const pin = P(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10).rotateZ(Math.PI / 2), CC.drive, x + s * 0.03, 0, 0, null, g); pin.userData = { ...pin.userData, a0, s, x: x + s * 0.03 }; pins.push(pin);
      const pis = P(new THREE.CylinderGeometry(0.041, 0.041, 0.055, 16).rotateX(Math.PI / 2), CC.drive, x + s * 0.03, 0, 0, null, g); pis.userData = { ...pis.userData, s }; pistons.push(pis);
      const rd = P(new THREE.BoxGeometry(0.012, 0.018, 1), CC.drive, 0, 0, 0, null, g); rods.push(rd);
      // barrel (+ fins for air, water jacket for water)
      const zc = s * 0.17;
      const barrel = P(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 20).rotateX(Math.PI / 2), CC.frame, x + s * 0.03, 0, zc, section, g);
      if (!water) { for (let k = 0; k < 7; k++) { const fin = P(new THREE.CylinderGeometry(0.072, 0.072, 0.006, 20).rotateX(Math.PI / 2), CC.frame, x + s * 0.03, 0, zc - 0.05 + k * 0.016, section, g); fin.userData.fin = true; (g.userData.fins = g.userData.fins || []).push(fin); } }
      else { const jacket = P(new THREE.CylinderGeometry(0.066, 0.066, 0.13, 20).rotateX(Math.PI / 2), CC.frame, x + s * 0.03, 0, zc, section, g);
        const coolant = P(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 20).rotateX(Math.PI / 2), CC.frame, x + s * 0.03, 0, zc, section, g); (g.userData.coolant = g.userData.coolant || []).push(coolant); }
      pis.userData.zc = zc;
    }));
    // crankcase + heads (cut by the section plane -> hatched)
    P(new THREE.BoxGeometry(0.42, 0.15, 0.16), CC.frame, 0, 0, 0, section, g);
    for (const s of [-1, 1]) { const h = P(new THREE.BoxGeometry(0.40, 0.11, 0.05), CC.frame, 0.015, 0, s * 0.26, section, g); (g.userData.heads = g.userData.heads || []).push(h); }
    g.userData = { ...g.userData, crank, pins, pistons, rods, rC, rod };
    g.userData.animate = ang => {
      crank.rotation.x = ang;
      pins.forEach((p, i) => { const a = ang + p.userData.a0; p.position.set(p.userData.x, -rC * Math.sin(a), rC * Math.cos(a));
        const s = p.userData.s, pis = pistons[i], py = p.position.y, pz = p.position.z; const zP = pz + s * Math.sqrt(rod * rod - py * py);
        pis.position.set(p.userData.x, 0, zP + s * 0.02); const r = rods[i]; r.position.set(p.userData.x, py / 2, (pz + zP) / 2);
        r.scale.z = Math.hypot(zP - pz, py); r.rotation.x = Math.atan2(py, zP - pz); });
    };
    return g;
  }

  // ======================================================= shot A: classic air-cooled flat six behind the rear axle
  const A = new THREE.Group(); scene.add(A);
  const engA = boxer('air', A); engA.position.set(-0.05, 0.08, 0);
  const gbA = P(new THREE.BoxGeometry(0.34, 0.15, 0.17), CC.hub, 0.41, 0.06, 0, section, A);
  const fanA = new THREE.Group(); fanA.position.set(0.0, 0.25, 0); A.add(fanA);
  P(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 24, 1, true).rotateZ(Math.PI / 2), CC.frame, 0, 0, 0, null, fanA).material.side = THREE.DoubleSide;
  const bladesA = new THREE.Group(); fanA.add(bladesA); for (let i = 0; i < 8; i++) { const h = new THREE.Group(); h.rotation.x = i / 8 * Math.PI * 2; bladesA.add(h); P(new THREE.BoxGeometry(0.03, 0.08, 0.012), CC.cool, 0, 0.045, 0, null, h); }
  const axleA = []; for (const s of [-1, 1]) { const sh = P(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 10).rotateX(Math.PI / 2), CC.hub, 0.55, 0.04, s * 0.30, null, A); axleA.push(sh);
    const hub = P(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16).rotateX(Math.PI / 2), CC.hub, 0.55, 0.04, s * 0.58, null, A); axleA.push(hub);
    const tyre = P(new THREE.CylinderGeometry(0.3, 0.3, 0.165, 32).rotateX(Math.PI / 2), CC.ink, 0.55, 0.04, s * 0.68, section, A); tyre.userData.tyre = true; }
  const airA = [-1, 1].map(s => dyeTube([V3(0.0, 0.42, 0), V3(0.0, 0.25, 0), V3(-0.05, 0.16, s * 0.08), V3(-0.05, 0.1, s * 0.17), V3(-0.05, 0.08, s * 0.26)], CC.cool, 0.016));
  airA.forEach(t => A.add(t));
  const axleMark = P(new THREE.BoxGeometry(0.008, 0.008, 1.5), CC.accent, 0.55, -0.27, 0, null, A);

  // ======================================================= shot B/C: modern water-cooled twin-turbo hybrid
  const B = new THREE.Group(); scene.add(B);
  const engB = boxer('water', B); engB.position.set(-0.05, 0.08, 0);
  const emB = new THREE.Group(); emB.position.set(0.33, 0.06, 0); B.add(emB);
  const stator = P(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 28).rotateZ(Math.PI / 2), CC.hub, 0, 0, 0, section, emB);
  const rotor = P(new THREE.CylinderGeometry(0.07, 0.07, 0.085, 6).rotateZ(Math.PI / 2), CC.hub, 0, 0, 0, null, emB);
  const coils = []; for (let i = 0; i < 12; i++) { const h = new THREE.Group(); h.rotation.x = i / 12 * Math.PI * 2; emB.add(h); coils.push(P(new THREE.BoxGeometry(0.06, 0.022, 0.03), CC.hub, 0, 0.095, 0, section, h)); }
  const gbB = P(new THREE.BoxGeometry(0.34, 0.16, 0.18), CC.hub, 0.56, 0.06, 0, section, B);
  const turbos = []; for (const s of [-1, 1]) { const tg = new THREE.Group(); tg.position.set(-0.24, 0.05, s * 0.34); B.add(tg);
    P(new THREE.TorusGeometry(0.055, 0.03, 10, 22), CC.frame, 0, 0, 0, section, tg);
    const wheel = new THREE.Group(); tg.add(wheel); for (let i = 0; i < 9; i++) { const h = new THREE.Group(); h.rotation.z = i / 9 * Math.PI * 2; wheel.add(h); P(new THREE.BoxGeometry(0.008, 0.04, 0.03), CC.frame, 0, 0.022, 0, null, h); }
    tg.userData.wheel = wheel; turbos.push(tg);
    const pipe = dyeTube([V3(-0.12, 0.06, s * 0.27), V3(-0.2, 0.06, s * 0.31), V3(-0.24, 0.05, s * 0.34)], CC.accent, 0.014); B.add(pipe); tg.userData.pipe = pipe; }
  const powerB = dyeTube([V3(-0.25, 0.08, 0), V3(0.05, 0.08, 0), V3(0.33, 0.06, 0), V3(0.56, 0.06, 0), V3(0.56, 0.06, 0.4)], CC.drive, 0.016); B.add(powerB);
  // cooling loop (radiator moved close: NOT TO SCALE)
  const radB = P(new THREE.BoxGeometry(0.05, 0.28, 0.34), CC.frame, -0.62, 0.1, 0, null, B);
  const radFins = []; for (let i = 0; i < 9; i++) radFins.push(P(new THREE.BoxGeometry(0.06, 0.008, 0.33), CC.frame, -0.62, -0.01 + i * 0.03, 0, null, B));
  const hoses = [[V3(-0.6, 0.2, 0.1), V3(-0.4, 0.22, 0.2), V3(-0.15, 0.15, 0.22), V3(0.0, 0.1, 0.2)], [V3(0.0, 0.1, -0.2), V3(-0.2, 0.02, -0.22), V3(-0.45, 0.0, -0.15), V3(-0.6, 0.0, -0.1)]].map(p => { const h = dyeTube(p, CC.cool, 0.016); B.add(h); return h; });
  const cat = P(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 16).rotateZ(Math.PI / 2), CC.frame, -0.45, -0.17, 0.0, section, B);
  const exPipe = dyeTube([V3(-0.24, 0.0, 0.3), V3(-0.3, -0.12, 0.15), V3(-0.37, -0.17, 0.0), V3(-0.53, -0.17, 0.0), V3(-0.72, -0.18, 0.0)], CC.frame, 0.014); B.add(exPipe);
  const puffs = Array.from({ length: 8 }, () => P(new THREE.IcosahedronGeometry(0.03, 1), 0x9A958C, 0, 0, 0, null, B));

  // ======================================================= shot D: AWD drivetrain + rear-wheel steering, seen from above
  const D = new THREE.Group(); scene.add(D);
  const Dd = { fa: 1.30, ra: -1.15, eng: -1.68, W: 1.90 };
    P(new THREE.BoxGeometry(0.55, 0.25, 0.75), CC.frame, Dd.eng, 0.25, 0, null, D);                   // engine
  P(new THREE.BoxGeometry(0.5, 0.2, 0.35), CC.hub, Dd.eng + 0.55, 0.25, 0, null, D);                 // gearbox + e-motor
  P(new THREE.BoxGeometry(0.25, 0.2, 0.3), CC.hub, Dd.fa, 0.3, 0, null, D);                          // front diff
  const tyresD = [], hubsD = [];
  for (const [ax, r, tw, front] of [[Dd.fa, 0.345, 0.255, true], [Dd.ra, 0.36, 0.315, false]]) for (const s of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(ax, r, s * (Dd.W / 2 - tw / 2)); D.add(pv);
    const ty = P(new THREE.CylinderGeometry(r, r, tw, 32).rotateX(Math.PI / 2), CC.ink, 0, 0, 0, null, pv); const hb = P(new THREE.CylinderGeometry(0.1, 0.1, tw + 0.02, 16).rotateX(Math.PI / 2), CC.hub, 0, 0, 0, null, pv);
    tyresD.push({ pv, ty, front, s, tw }); hubsD.push(hb);
    if (!front) { const act = P(new THREE.BoxGeometry(0.18, 0.06, 0.06), CC.frame, 0.25, 0, -s * 0.22, null, pv); pv.userData.act = act; }
  }
  const dyeD = [
    dyeTube([V3(Dd.eng + 0.55, 0.3, 0), V3(Dd.ra, 0.36, 0), V3(Dd.ra, 0.36, 0.78)], CC.drive, 0.03),
    dyeTube([V3(Dd.eng + 0.55, 0.3, 0), V3(Dd.ra, 0.36, 0), V3(Dd.ra, 0.36, -0.78)], CC.drive, 0.03),
    dyeTube([V3(Dd.eng + 0.8, 0.3, 0), V3(0, 0.3, 0), V3(Dd.fa, 0.33, 0), V3(Dd.fa, 0.345, 0.8)], CC.drive, 0.03),
    dyeTube([V3(Dd.eng + 0.8, 0.3, 0), V3(0, 0.3, 0), V3(Dd.fa, 0.33, 0), V3(Dd.fa, 0.345, -0.8)], CC.drive, 0.03)];
  dyeD.forEach(t => D.add(t));
  // ghost body footprint: the real lofted Turbo S body, cut flat just above the sills -> hatched outline of the car
  let bodyD = null;
  if (makeCar) {
    const MCel = { paint: () => toon(CC.frame, flat), glass: () => toon(CC.frame, flat), tyre: () => toon(CC.ink), rim: () => toon(CC.hub), trim: () => toon(CC.frame, flat), lamp: () => toon(CC.frame, flat), part: () => toon(CC.frame), dark: () => toon(CC.ink, flat) };
    bodyD = makeCar(THREE, 'modern', MCel); D.add(bodyD);
    bodyD.userData.wheels.forEach(w => w.pivot.visible = false); bodyD.userData.engine.visible = false; bodyD.userData.radiators.forEach(r => r.visible = false);
    bodyD.children.forEach(o => { if (o.isMesh && o.userData.inner) o.visible = false; }); if (bodyD.userData.frontShaft) bodyD.userData.frontShaft.visible = false;
    for (const m of bodyD.userData.shell) { m.add(new THREE.Mesh(m.geometry, outlineMat(CC.frame, flat))); m.add(new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ map: hatch(CC.frame), side: THREE.BackSide, clippingPlanes: [flat], toneMapped: false }))); }
  }

  // ======================================================= labels (2D)
  function drawLabels(g2, camera, labels) {
    for (const l of labels) {
      const v = l.p.clone().project(camera); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      g2.save(); g2.globalAlpha = l.a;
      if (l.kind === 'callout') {   // big state callout, Inter 600
        g2.font = '600 112px Inter'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = l.col || '#24272C'; g2.fillText(l.text, l.sx ?? W / 2, l.sy ?? 1480);
        if (l.sub) { g2.font = '600 30px Plex'; g2.letterSpacing = '2.4px'; g2.fillStyle = '#24272C'; g2.fillText(l.sub, l.sx ?? W / 2, (l.sy ?? 1480) + 84); }
      } else {
        const big = l.kind === 'label'; const fs = big ? 50 : 27; g2.font = big ? `600 ${fs}px Inter` : `600 ${fs}px Plex`; g2.letterSpacing = big ? '0px' : '2.2px';
        const tw = g2.measureText(l.text).width; const tx = clamp(x + (l.dx ?? 0), 60 + tw / 2, W - 60 - tw / 2), ty = y + (l.dy ?? -140);
        g2.strokeStyle = '#24272C'; g2.lineWidth = 2.5; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(tx, ty + (ty < y ? fs * 0.7 : -fs * 0.7)); g2.stroke();
        g2.fillStyle = l.col || '#E54828'; g2.beginPath(); g2.arc(x, y, 8, 0, 7); g2.fill(); g2.stroke();
        if (!big) { g2.fillStyle = '#F4F1EA'; g2.beginPath(); g2.roundRect(tx - tw / 2 - 14, ty - fs * 0.75, tw + 28, fs * 1.5, 6); g2.fill(); g2.stroke(); }
        g2.fillStyle = '#24272C'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l.text, tx, ty + 1);
      }
      g2.restore();
    }
  }

  // ======================================================= shots
  const show = k => { A.visible = k === 'A'; B.visible = k === 'B' || k === 'C'; D.visible = k === 'D'; };
  const cam = (camera, pos, tgt, fov = 30, up = V3(0, 1, 0)) => { camera.fov = fov; camera.near = 0.05; camera.far = 100; camera.updateProjectionMatrix(); camera.up.copy(up); camera.position.copy(pos); camera.lookAt(tgt); };
  const L = (labels, text, p, a, opt = {}) => { if (a > 0.01) labels.push({ text, p, a, kind: 'tag', ...opt }); };
  const shots = {
    // sentence 3: "The engine sat behind the rear axle: an air-cooled flat six with two litres and 130 horsepower."
    engineAir(t, lt, u, camera, wt, S, labels) {
      show('A'); const te = wt(3, 'engine'), tr = wt(3, 'rear'), ta = wt(3, 'air'), th = wt(3, '130'), t0 = S[3].a;
      const ang = t * 2.0 * Math.PI * 0.375;   // 900 rpm idle shown at 1/40 speed
      engA.userData.animate(ang); bladesA.rotation.x = ang * 2.5;
      section.normal.set(0, -0.7071, -0.7071); section.constant = lerp(0.22, 0.02, seg(t, t0, te + 0.4));
      const air = seg(t, ta - 0.1, ta + 1.2); airA.forEach(tb => tb.userData.fill(air));
      (engA.userData.fins || []).forEach(f => f.userData.setColor(seg(t, ta + 0.4, ta + 1.4) > 0.5 ? CC.cool : CC.frame));
      axleA.forEach(m => m.userData.setColor(t > tr - 0.1 && t < ta + 0.2 ? CC.accent : CC.hub)); axleMark.visible = t > tr - 0.2; axleMark.scale.z = seg(t, tr - 0.2, tr + 0.3) + 0.01;
      const pull = seg(t, t0, tr + 0.3);
      cam(camera, V3(lerp(0.3, 0.55, pull), lerp(1.2, 1.95, pull), lerp(1.2, 1.65, pull)), V3(lerp(-0.05, 0.18, pull), lerp(0.05, -0.05, pull), 0), 32);
      L(labels, 'CRANKSHAFT · PISTONS', V3(-0.11, 0.08, 0.12), seg(t, t0 + 0.4, t0 + 0.8) * (1 - seg(t, tr - 0.4, tr - 0.1)), { dy: 260, col: '#E6B94E' });
      L(labels, 'REAR AXLE', V3(0.55, -0.27, 0.6), seg(t, tr - 0.1, tr + 0.3), { dy: 200, col: '#E54828' });
      L(labels, 'ENGINE BEHIND IT', V3(-0.05, 0.25, 0.05), seg(t, tr + 0.1, tr + 0.5) * (1 - seg(t, ta - 0.3, ta)), { dy: -260, kind: 'label', col: '#DCD7CE' });
      L(labels, 'COOLING AIR', V3(0.0, 0.34, 0), seg(t, ta - 0.1, ta + 0.3), { dy: -260, col: '#8391CE' });
      if (t > th - 0.15) labels.push({ kind: 'callout', text: '130 HP', sub: '2.0 L FLAT SIX · AIR-COOLED', a: seg(t, th - 0.15, th + 0.2), p: V3(0, 0, 0) });
      L(labels, 'SLOW MOTION 1/40', V3(0.55, -0.27, -0.6), seg(t, t0 + 0.6, t0 + 1.0), { dy: 120, dx: -200, col: '#24272C' });
    },
    // sentence 7: water cooling, more power, cleaner exhaust
    cooling(t, lt, u, camera, wt, S, labels) {
      show('B'); const tl = wt(7, 'late'), twc = wt(7, 'water'), ta = wt(7, 'air'), tpw = wt(7, 'power'), tex = wt(7, 'exhaust'), t0 = S[7].a;
      engB.userData.animate(t * 2.0 * Math.PI * 0.375); rotor.rotation.x = t * 2.0 * Math.PI * 0.375; turbos.forEach(tg => { tg.userData.wheel.rotation.z = t * 6; tg.userData.pipe.userData.fill(0); });
      powerB.userData.fill(0); section.normal.set(0, -0.7071, -0.7071); section.constant = lerp(0.22, 0.02, seg(t, t0, tl + 0.4));
      const wk = seg(t, twc - 0.1, twc + 1.4); hoses.forEach((h, i) => h.userData.fill(clamp(wk * 2 - i)));
      (engB.userData.coolant || []).forEach(c => c.userData.setColor(wk > 0.55 ? CC.cool : CC.frame)); radFins.forEach(f => f.userData.setColor(wk > 0.95 ? CC.cool : CC.frame));
      const hot = seg(t, tpw - 0.2, tpw + 0.2) * (1 - seg(t, tex - 0.3, tex)); (engB.userData.heads || []).forEach(h => h.userData.setColor(hot > 0.5 ? CC.accent : CC.frame));
      exPipe.userData.fill(0); cat.userData.setColor(t > tex - 0.1 ? CC.accent : CC.frame);
      puffs.forEach((p, i) => { const k = ((t - tex) * 0.5 + i / puffs.length) % 1; p.visible = t > tex - 0.2; p.position.set(-0.74 - k * 0.35, -0.18 + k * 0.12, (i % 2 - 0.5) * 0.06); p.scale.setScalar(0.6 + k * 1.6); p.userData.setColor(0xCFCAC0); });
      const pull = seg(t, t0, twc);
      cam(camera, V3(lerp(-0.15, -0.3, pull), lerp(1.3, 1.75, pull), lerp(1.5, 2.0, pull)), V3(lerp(-0.05, -0.2, pull), 0.0, 0), 32);
      if (t < twc) labels.push({ kind: 'callout', text: 'LATE 1990s', a: seg(t, tl - 0.2, tl + 0.2), p: V3(0, 0, 0), col: '#24272C' });
      L(labels, 'WATER JACKET', V3(-0.05, 0.12, 0.2), seg(t, twc + 0.4, twc + 0.8) * (1 - seg(t, tpw - 0.4, tpw - 0.1)), { dy: -250, dx: 120, col: '#8391CE' });
      L(labels, 'RADIATOR · NOT TO SCALE', V3(-0.62, 0.25, 0), seg(t, twc + 0.6, twc + 1.0) * (1 - seg(t, tpw - 0.4, tpw - 0.1)), { dy: -300, col: '#8391CE' });
      L(labels, 'AIR ALONE: TOO HOT', V3(0.06, 0.13, -0.18), seg(t, ta - 0.1, ta + 0.3) * (1 - seg(t, tpw - 0.3, tpw)), { dy: 260, col: '#E54828' });
      L(labels, 'MORE POWER = MORE HEAT', V3(0.015, 0.1, 0.26), seg(t, tpw - 0.1, tpw + 0.3) * (1 - seg(t, tex - 0.3, tex)), { dy: -260, col: '#E54828' });
      L(labels, 'CATALYTIC CONVERTER', V3(-0.45, -0.12, 0.0), seg(t, tex - 0.1, tex + 0.3), { dy: 260, col: '#E54828' });
    },
    // sentence 8: Turbo S, 3.6 l twin-turbo + e-motor, 711 PS
    turboHybrid(t, lt, u, camera, wt, S, labels) {
      show('C'); const tt = wt(8, 'turbo'), t36 = wt(8, '3.6'), tw = wt(8, 'twin'), te = wt(8, 'electric'), t7 = wt(8, '711'), t0 = S[8].a;
      const ang = t * 2.0 * Math.PI * 0.375; engB.userData.animate(ang); rotor.rotation.x = ang;
      section.normal.set(0, -0.7071, -0.7071); section.constant = 0.02;
      hoses.forEach(h => h.visible = false); radB.visible = false; radFins.forEach(f => f.visible = false); puffs.forEach(p => p.visible = false); cat.visible = false; exPipe.visible = false;
      (engB.userData.coolant || []).forEach(c => c.userData.setColor(CC.cool)); (engB.userData.heads || []).forEach(h => h.userData.setColor(CC.frame));
      const tk = seg(t, tw - 0.1, tw + 0.6); turbos.forEach(tg => { tg.userData.wheel.rotation.z = t * (6 + 40 * tk); tg.userData.pipe.userData.fill(tk); tg.children[0].userData.setColor(tk > 0.5 && t < te - 0.2 ? CC.accent : CC.frame); });
      const ek = seg(t, te - 0.1, te + 0.5); stator.userData.setColor(ek > 0.3 && t < t7 - 0.2 ? CC.accent : CC.hub);
      powerB.userData.fill(seg(t, te, t7 + 0.2));
      const k = seg(t, t0, t36);
      cam(camera, V3(lerp(-0.5, -0.2, k) + 0.3 * seg(t, te - 0.4, te + 0.3), lerp(1.1, 1.55, k), lerp(1.3, 1.85, k)), V3(lerp(-0.2, 0.1, seg(t, tw, te + 0.3)), 0.0, 0), 32);
      L(labels, 'TODAY · 911 TURBO S', V3(0.1, 0.2, 0), seg(t, tt - 0.3, tt + 0.1) * (1 - seg(t, t36 - 0.3, t36)), { dy: -300, kind: 'label', col: '#DCD7CE' });
      L(labels, '3.6 L FLAT SIX', V3(-0.05, 0.12, 0.17), seg(t, t36 - 0.1, t36 + 0.3) * (1 - seg(t, tw - 0.2, tw)), { dy: -250, col: '#E6B94E' });
      L(labels, 'TWIN TURBOCHARGERS', V3(-0.24, 0.1, 0.34), seg(t, tw - 0.1, tw + 0.3) * (1 - seg(t, te - 0.3, te)), { dy: -280, col: '#E54828' });
      L(labels, 'E-MOTOR IN THE GEARBOX', V3(0.33, 0.15, 0.05), seg(t, te - 0.1, te + 0.3) * (1 - seg(t, t7 - 0.3, t7)), { dy: -280, col: '#74AA9A' });
      if (t > t7 - 0.15) labels.push({ kind: 'callout', text: '711 PS', sub: 'TWIN-TURBO + HYBRID', a: seg(t, t7 - 0.15, t7 + 0.2), p: V3(0, 0, 0), col: '#E54828' });
    },
    // sentence 9: AWD, rear-wheel steering, wider rear tyres (top view, car's nose up the screen)
    axles(t, lt, u, camera, wt, S, labels) {
      show('D'); const ta = wt(9, 'all'), tr = wt(9, 'rear'), twd = wt(9, 'wider'), t0 = S[9].a;
      flat.constant = 0.42;
      const dk = seg(t, ta - 0.3, tr); dyeD.forEach((d, i) => d.userData.fill(i < 2 ? clamp(dk * 1.6) : clamp(dk * 1.6 - 0.4)));
      hubsD.forEach(h => h.userData.setColor(dk > 0.95 ? CC.drive : CC.hub));
      const st = 0.09 * seg(t, tr - 0.2, tr + 0.3) * (1 - 0.0 * seg(t, twd, twd + 0.3));
      tyresD.forEach(w => { w.pv.rotation.y = w.front ? 0.18 * seg(t, tr - 0.2, tr + 0.3) : -st; if (!w.front) { w.pv.userData.act.userData.setColor(t > tr - 0.2 && t < twd - 0.2 ? CC.accent : CC.frame); w.ty.userData.setColor(t > twd - 0.1 ? CC.accent : CC.ink); } else w.ty.userData.setColor(CC.ink); });
      cam(camera, V3(lerp(-0.25, 0.0, u), 9.6, 0.0001), V3(lerp(-0.25, 0.0, u), 0, 0), 30, V3(1, 0, 0));
      L(labels, 'ALL-WHEEL DRIVE', V3(0, 0.3, 0), seg(t, ta - 0.1, ta + 0.3) * (1 - seg(t, tr - 0.3, tr)), { dy: -200, col: '#E6B94E' });
      L(labels, 'REAR WHEELS STEER · ANGLE ×3', V3(Dd.ra, 0.36, 0.78), seg(t, tr - 0.1, tr + 0.3) * (1 - seg(t, twd - 0.3, twd)), { dy: 230, dx: -150, col: '#E54828' });
      L(labels, '315 MM REAR', V3(Dd.ra, 0.36, -0.8), seg(t, twd - 0.1, twd + 0.3), { dy: 230, dx: 100, col: '#E54828' });
      L(labels, '255 MM FRONT', V3(Dd.fa, 0.345, -0.82), seg(t, twd - 0.1, twd + 0.3), { dy: -230, dx: 100, col: '#24272C' });
    }
  };
  return { scene, shots, drawLabels, show };
}
