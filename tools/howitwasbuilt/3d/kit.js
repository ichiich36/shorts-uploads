// Baukasten „Museumsmodell“ fuer den Bau-Kanal: Renderer mit Nachbearbeitung (Umgebungsschatten, Schaerfentiefe, Leuchten), Materialien mit Struktur, Formen-Sammler.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, s5 = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); n += a; a *= .5; x = x * 2.03 + 17; y = y * 2.03 + 31; } return s / n; };

// ---------- Strukturbild: R weiche Flecken, G feines Korn, B Risse/Schichten (kachelbar) ----------
const TEX = (() => { const N = 512, d = new Uint8Array(N * N * 4), tn = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => hash(((a % p) + p) % p + p * 3.1, ((b % p) + p) % p + 7.7); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const pts = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) pts.push([(i + hash(i, j)) / 9 * N, (j + hash(j + 50, i)) / 9 * N]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = .5, s = 0; for (let o = 0, p = 4; o < 5; o++, p *= 2) { s += a * tn(x / N * p, y / N * p, p); a *= .5; } const k = (y * N + x) * 4; d[k] = 255 * cl((s / .97 - .5) * 1.7 + .5); let g = .5 * tn(x / N * 64, y / N * 64, 64) + .5 * tn(x / N * 170, y / N * 170, 170); d[k + 1] = 255 * cl((g - .5) * 1.5 + .5);
    let m1 = 1e9, m2 = 1e9; const cx = Math.floor(x / N * 9), cy = Math.floor(y / N * 9), wx = x + (tn(x / N * 16, y / N * 16, 16) - .5) * 26, wy = y + (tn(x / N * 16 + 9, y / N * 16, 16) - .5) * 26; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const P = pts[((cy + q + 9) % 9) * 9 + (cx + r + 9) % 9]; let dx = Math.abs(P[0] - wx), dy = Math.abs(P[1] - wy); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const e = Math.hypot(dx, dy); if (e < m1) { m2 = m1; m1 = e; } else if (e < m2) m2 = e; } d[k + 2] = 255 * cl((m2 - m1) / 9); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t; })();
export const U = { time: { value: 0 }, wet: { value: 0 } };
const TRI = `uniform sampler2D dTex;uniform float dS,dB,uTime,uWet;uniform vec4 dA;varying vec3 dP;varying vec3 dN;
vec3 dTri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 dx=dFdx(p),dy=dFdy(p),r=vec3(0.);w=max(w-.03,0.);w/=w.x+w.y+w.z;if(w.x>0.)r+=textureGrad(dTex,p.zy,dx.zy,dy.zy).rgb*w.x;if(w.y>0.)r+=textureGrad(dTex,p.xz,dx.xz,dy.xz).rgb*w.y;if(w.z>0.)r+=textureGrad(dTex,p.xy,dx.xy,dy.xy).rgb*w.z;return r;}
vec3 dBump(vec3 vp,vec3 N,float h,float s,float fd){vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,N),r2=cross(N,a);float det=dot(a,r1)*fd;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-s*g);}
`;
/** M(farbe, {rough, metal, sc: Groesse der Struktur in m, a:[Flecken, Korn, Risse, Schichten], bump, vc, local, strata:[...], em, op}) */
export function M(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .85, metalness: o.metal ?? 0, vertexColors: !!o.vc, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat, envMapIntensity: o.env ?? 1 });
  if (o.em) { m.emissive = new THREE.Color(o.em); m.emissiveIntensity = o.ei ?? 1; } if (o.op !== undefined) { m.transparent = true; m.opacity = o.op; m.depthWrite = o.dw ?? false; }
  const st = o.strata, a = o.a ?? [.22, .16, 0, 0];
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { dTex: { value: TEX }, dS: { value: 1 / (o.sc ?? 20) }, dB: { value: o.bump ?? .15 }, dA: { value: new THREE.Vector4(...a) }, uTime: U.time, uWet: U.wet }); if (st) s.uniforms.dSt = { value: st.map(c => new THREE.Color(c)) };
    s.vertexShader = 'varying vec3 dP;varying vec3 dN;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 dq=vec4(transformed,1.);vec3 dn=objectNormal;
      #ifdef USE_INSTANCING
      dq=instanceMatrix*dq;dn=mat3(instanceMatrix)*dn;
      #endif
      ${o.local ? 'dP=dq.xyz;dN=normalize(dn);' : 'dP=(modelMatrix*dq).xyz;dN=normalize(mat3(modelMatrix)*dn);'}`);
    s.fragmentShader = TRI + (st ? `uniform vec3 dSt[${st.length}];\n` : '') + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 dt=dTri(dP*dS,dN),dt2=dTri(dP*dS*4.3+.37,dN);float dh=(dt.r-.5)*.6+(dt2.g-.5)*.5-(1.-dt.b)*dA.z*.8;
      ${st ? `float sy=dP.y*${(1 / (o.sh ?? 6)).toFixed(4)}+(dt.r-.5)*.5+(dP.x+dP.z)*.0035;float sk=mod(floor(sy),${st.length}.);vec3 sc0=dSt[0],sc1=dSt[0];for(int i=0;i<${st.length};i++){if(float(i)==sk)sc0=dSt[i];if(float(i)==mod(sk+1.,${st.length}.))sc1=dSt[i];}diffuseColor.rgb*=mix(sc0,sc1,smoothstep(.82,1.,fract(sy)));dh+=smoothstep(.8,1.,fract(sy))*.35;` : ''}
      diffuseColor.rgb*=1.+(dt.r-.5)*2.*dA.x+(dt2.g-.5)*2.*dA.y;diffuseColor.rgb*=1.-(1.-dt.b)*dA.z;
      ${a[3] ? 'diffuseColor.rgb*=1.+dA.w*(texture2D(dTex,vec2(dP.x*dS*.35+dP.z*dS*.35,dP.y*dS*6.)).r-.5);' : ''}
      ${o.frag ?? ''}
      diffuseColor.rgb*=1.-.28*uWet;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(dt.r-.5)*.25-uWet*.35*max(dN.y,0.),.05,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nnormal=dBump(-vViewPosition,normal,dh*dB/dS*.12/(1.+length(fwidth(dP))*dS*330.),1.,faceDirection);`); };
  m.customProgramCacheKey = () => JSON.stringify([st, a[3] > 0, o.local, o.frag, o.sh]); return m;
}
/** Wasser: Oberflaeche mit bewegten Wellen; wave = Wellenstaerke, sc = Wellenlaenge in m */
export function water(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color ?? 0x1c7f93, roughness: o.rough ?? .14, metalness: 0, transparent: true, opacity: o.op ?? .82, envMapIntensity: o.env ?? 1.25, side: o.side ?? THREE.FrontSide });
  const un = m.userData.u = { wS: { value: 1 / (o.sc ?? 14) }, wA: { value: (o.wave ?? .5) * .3 }, foam: { value: o.foam ?? 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, un, { dTex: { value: TEX }, uTime: U.time }); s.vertexShader = 'varying vec3 dP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ndP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'uniform sampler2D dTex;uniform float wS,wA,uTime,foam;varying vec3 dP;float wh(vec2 p){return texture2D(dTex,p*wS*.18+uTime*vec2(.006,.004)).r*.9+texture2D(dTex,p*wS*.41-uTime*vec2(.008,-.011)).r*.5+texture2D(dTex,p*wS*.9+uTime*vec2(-.013,.016)).r*.22;}\n' + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `vec2 wp=dP.xz;float e=.35/wS*.1+.02;vec3 wn=normalize(vec3((wh(wp-vec2(e,0.))-wh(wp+vec2(e,0.)))*wA,e*wS*1.2,(wh(wp-vec2(0.,e))-wh(wp+vec2(0.,e)))*wA));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fo=smoothstep(.62,.9,texture2D(dTex,dP.xz*wS*.7+uTime*vec2(.02,-.03)).r+foam*.45)*foam;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,.97),fo);diffuseColor.a=mix(diffuseColor.a,1.,fo);'); }; return m;
}
/** Schnittflaeche durch Wasser: leuchtet leicht, oben heller Rand */
export const waterCut = (o = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { top: { value: 0 }, dep: { value: o.dep ?? 14 }, c1: { value: new THREE.Color(o.c1 ?? 0x4fc3cf) }, c2: { value: new THREE.Color(o.c2 ?? 0x0c5872) }, op: { value: o.op ?? .55 }, uTime: U.time, dTex: { value: TEX }, line: { value: o.line ?? .35 } },
  vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: 'varying vec3 p;uniform float top,dep,op,uTime,line;uniform vec3 c1,c2;uniform sampler2D dTex;void main(){float d=(top-p.y)/dep;if(d<0.)discard;float ca=texture2D(dTex,vec2((p.x+p.z)*.03+uTime*.012,p.y*.018-uTime*.01)).r;vec3 c=mix(c1,c2,clamp(d,0.,1.));c*=.8+.5*ca;float l=smoothstep(line,line*.4,top-p.y);c=mix(c,vec3(.8,1.05,1.08),l*.9);gl_FragColor=vec4(c,mix(op*mix(.45,1.15,clamp(d,0.,1.)),.95,l));}' });

// ---------- Formen sammeln und als ein Netz ausgeben ----------
const E = new THREE.Euler(), Q = new THREE.Quaternion(), MX = new THREE.Matrix4();
export const box = (w, h, d, r = .06) => { r = Math.min(r, w * .3, h * .3, d * .3); return new RoundedBoxGeometry(w, h, d, 1, r); }, cyl = (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n), sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), tor = (R, r, a = 8, b = 28, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
export function ext(pts, depth, holes = []) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(h instanceof THREE.Path ? h : new THREE.Path(h.map(p => new THREE.Vector2(...p)))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }); }
export const circ = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
export class Build { constructor() { this.g = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); const S = Array.isArray(s) ? V(...s) : V(s, s, s); g.applyMatrix4(MX.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S)); const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.g.push(g); return this; }
  bar(a, b, r, color, n = 6) { a = V(...a); b = V(...b); const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); const m = a.add(b).multiplyScalar(.5); return this.add(g, color, m.x, m.y, m.z); }
  beam(a, b, w, h, color) { a = V(...a); b = V(...b); const d = b.clone().sub(a), L = d.length(), g = new THREE.BoxGeometry(w, h, L); const m = new THREE.Matrix4().lookAt(V(0, 0, 0), d, Math.abs(d.y / L) > .99 ? V(1, 0, 0) : V(0, 1, 0)); g.applyMatrix4(m); const c = a.add(b).multiplyScalar(.5); return this.add(g, color, c.x, c.y, c.z); }
  geo() { return mergeGeometries(this.g); }
  mesh(mat, sh = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = sh; return m; } }
export const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = sh; return q; };
export function inst(geo, mat, A, sh = true) { const I = new THREE.InstancedMesh(geo, mat, A.length); A.forEach((a, i) => { E.set(a.rx ?? 0, a.r ?? 0, a.rz ?? 0); I.setMatrixAt(i, MX.compose(V(a.x, a.y, a.z), Q.setFromEuler(E), Array.isArray(a.s) ? V(...a.s) : V(a.s ?? 1, a.s ?? 1, a.s ?? 1))); if (a.c !== undefined) I.setColorAt(i, new THREE.Color(a.c)); }); I.castShadow = I.receiveShadow = sh; I.frustumCulled = false; return I; }
export const setInst = (I, i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { E.set(rx, ry, rz); I.setMatrixAt(i, MX.compose(V(x, y, z), Q.setFromEuler(E), Array.isArray(s) ? V(...s) : V(s, s, s))); I.instanceMatrix.needsUpdate = true; };

/** Gelaendeblock mit Schnittkanten: h(x,z) Hoehe, col(x,z,h,neigung) Farbe. userData.update(h2) formt neu */
export function terrain({ x0, x1, z0, z1, nx, nz, base, h, col, mat, side }) {
  const G = new THREE.PlaneGeometry(1, 1, nx, nz), p = G.attributes.position, X = i => x0 + (x1 - x0) * i, Z = i => z0 + (z1 - z0) * i, c = new Float32Array(p.count * 3), C = new THREE.Color(); G.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const N2 = nx + 1, ring = []; for (let i = 0; i <= nx; i++) ring.push(i); for (let j = 1; j <= nz; j++) ring.push(j * N2 + nx); for (let i = nx - 1; i >= 0; i--) ring.push(nz * N2 + i); for (let j = nz - 1; j >= 0; j--) ring.push(j * N2);
  const SG = new THREE.BufferGeometry(), sp = new Float32Array(ring.length * 6), sn = new Float32Array(ring.length * 6), si = []; for (let i = 0; i < ring.length - 1; i++) si.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); SG.setAttribute('position', new THREE.BufferAttribute(sp, 3)); SG.setAttribute('normal', new THREE.BufferAttribute(sn, 3)); SG.setIndex(si);
  const grp = new THREE.Group(), top = mesh(G, mat), sd = mesh(SG, side); side.side = THREE.DoubleSide; grp.add(top, sd); G.index.array.reverse?.();
  const upd = h => { for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { const x = X(i / nx), z = Z(j / nz); p.setXYZ(k, x, h(x, z), z); } p.needsUpdate = true; G.computeVertexNormals(); const n = G.attributes.normal; if (n.getY(0) < 0) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
    for (let k = 0; k < p.count; k++) { col(C, p.getX(k), p.getZ(k), p.getY(k), 1 - n.getY(k)); c.set([C.r, C.g, C.b], k * 3); } G.attributes.color.needsUpdate = true;
    ring.forEach((q, i) => { const x = p.getX(q), y = p.getY(q), z = p.getZ(q); sp.set([x, y, z, x, base, z], i * 6); const nxv = Math.abs(x - x0) < 1e-3 ? -1 : Math.abs(x - x1) < 1e-3 ? 1 : 0, nzv = nxv ? 0 : Math.abs(z - z0) < 1e-3 ? -1 : 1; sn.set([nxv, 0, nzv, nxv, 0, nzv], i * 6); }); SG.attributes.position.needsUpdate = SG.attributes.normal.needsUpdate = true; G.computeBoundingSphere(); SG.computeBoundingSphere(); };
  G.setIndex((() => { const a = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * N2 + i; a.push(q, q + N2, q + 1, q + 1, q + N2, q + N2 + 1); } return a; })()); upd(h); grp.userData.update = upd; return grp;
}

// ---------- Himmel/Umgebung und Licht je Szene ----------
const skyMat = (o, dir) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(o.top) }, b: { value: new THREE.Color(o.mid) }, c: { value: new THREE.Color(o.low) }, s: { value: dir }, g: { value: o.glow ?? .35 }, sc: { value: new THREE.Color(o.sun) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,s,sc;uniform float g;void main(){vec3 n=normalize(p);float h=n.y;vec3 k=mix(c,b,smoothstep(-.25,.18,h));k=mix(k,a,smoothstep(.1,.85,h));float d=max(dot(n,s),0.);k+=sc*(pow(d,8.)*g+pow(d,60.)*g*1.2);gl_FragColor=vec4(k,1.);}' });
export const MOOD = {
  day: { top: 0x6aa6c8, mid: 0xc6dfe2, low: 0xe9e6d8, sun: 0xfff0d6, dir: [-.55, .75, -.42], int: 3.6, env: .85, glow: .3 },
  gold: { top: 0x6b8fb4, mid: 0xefcba0, low: 0xf2d9b2, sun: 0xffcf96, dir: [-.72, .46, -.40], int: 3.9, env: .75, glow: .6 },
  rain: { top: 0x64798a, mid: 0xa3b1b5, low: 0xb9bab0, sun: 0xe6eef0, dir: [-.4, .85, -.35], int: 2.9, env: 1.25, glow: .1 },
  studio: { top: 0xe9dcc4, mid: 0xefe2ca, low: 0xd9c7a8, sun: 0xfff1da, dir: [-.6, .7, -.45], int: 3.3, env: .8, glow: .15 },
  night: { top: 0x101c33, mid: 0x27405c, low: 0x3d5363, sun: 0xa9c6ee, dir: [-.5, .7, .4], int: 1.5, env: .5, glow: .2 },
  dusk: { top: 0x33446e, mid: 0xc98f86, low: 0xf0b586, sun: 0xffae74, dir: [-.75, .3, -.2], int: 3.6, env: .7, glow: .6 } };
export function stage(R, mood, size, o = {}) {
  const m = { ...MOOD[mood], ...o }, s = new THREE.Scene(), dir = V(...m.dir).normalize(), sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMat(m, dir)); sky.scale.setScalar(size * 14); sky.frustumCulled = false; s.add(sky); s.userData.sky = sky;
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), skyMat({ ...m, glow: m.glow * 3 }, dir))); const g = new THREE.PMREMGenerator(R); s.environment = g.fromScene(es, .02, .1, 200).texture; s.environmentIntensity = m.env;
  const L = new THREE.DirectionalLight(m.sun, m.int); L.position.copy(dir).multiplyScalar(size * 2.2); L.castShadow = true; L.shadow.mapSize.set(o.sm ?? 3072, o.sm ?? 3072); const z = size * (o.sh ?? 1); Object.assign(L.shadow.camera, { left: -z, right: z, top: z, bottom: -z, near: size * .2, far: size * 5 }); L.shadow.bias = -.0004; L.shadow.normalBias = size * .0035; L.shadow.radius = 3.5; s.add(L, L.target); s.userData.L = L;
  if (o.floor !== undefined) { const f = new THREE.Mesh(new THREE.CircleGeometry(size * 14, 48), M(new THREE.Color(m.low).lerp(new THREE.Color(m.mid), .5), { rough: .95, a: [.05, .05, 0, 0], sc: size * .4, bump: .02, env: .9 })); f.rotation.x = -Math.PI / 2; f.position.y = o.floor; f.receiveShadow = true; s.add(f); }
  s.fog = new THREE.Fog(new THREE.Color(m.mid).lerp(new THREE.Color(m.low), .5), size * (o.f0 ?? 3), size * (o.f1 ?? 12)); return s;
}

// ---------- Renderer + Nachbearbeitung ----------
export function engine(W = 1080, H = 1920) {
  const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  const T = (w, h, ty = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { type: ty, depthBuffer: false }); const ao = T(W / 2, H / 2, THREE.UnsignedByteType), b1 = T(W / 4, H / 4), b2 = T(W / 4, H / 4);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; qs.add(q); const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', PM = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const PM0 = (f, u) => { const m = PM(f, u); m.vertexShader = 'varying vec2 v0;void main(){v0=uv;gl_Position=vec4(position.xy,0.,1.);}'; return m; }; const LZ = 'uniform float n,f;float lz(float d){float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}';
  const uA = { D: { value: rt.depthTexture }, n: { value: 1 }, f: { value: 100 }, P: { value: new THREE.Vector2() }, R: { value: 6 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } };
  const aoM = PM0(`varying vec2 v0;uniform sampler2D D;uniform vec2 P,px;uniform float R;${LZ}vec3 vp(vec2 u){float z=lz(texture2D(D,u).r);return vec3((u*2.-1.)*P*z,-z);}
    void main(){vec2 v=(floor(v0/px)+.5)*px;vec3 p=vp(v);if(-p.z>f*.6){gl_FragColor=vec4(1.);return;}vec3 r=vp(v+vec2(px.x,0.))-p,l=p-vp(v-vec2(px.x,0.)),t=vp(v+vec2(0.,px.y))-p,b=p-vp(v-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 N=normalize(cross(dx,dy));
    float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;float rs=min(R/(-p.z)/P.y*.5,.16);for(int i=0;i<10;i++){float k=(float(i)+.6)/10.;float g=a+float(i)*2.39996;vec2 u=v+vec2(cos(g)*px.x/px.y,sin(g))*rs*k;vec3 d=vp(u)-p;float L=length(d);o+=max(0.,dot(N,d/max(L,1e-4))-.09)*smoothstep(R*1.6,R*.2,L);}o=1.-o/10.*2.1;gl_FragColor=vec4(vec3(clamp(o,0.,1.)),1.);}`, uA);
  const uB = { T: { value: rt.texture }, th: { value: 1.15 } }, br = PM('varying vec2 v;uniform sampler2D T;uniform float th;void main(){vec3 c=min(texture2D(T,v).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}', uB);
  const uG = { T: { value: null }, d: { value: new THREE.Vector2() } }, bl = PM('varying vec2 v;uniform sampler2D T;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/32.);c+=texture2D(T,v+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}', uG);
  const uC = { T: { value: rt.texture }, D: uA.D, A: { value: ao.texture }, B: { value: b1.texture }, n: uA.n, f: uA.f, px: uA.px, fd: { value: 50 }, dof: { value: 1 }, ex: { value: 1 }, aoS: { value: 1 }, bloom: { value: .5 }, sat: { value: .95 }, vig: { value: .35 }, tint: { value: new THREE.Vector3(1, 1, 1) }, seed: { value: 0 }, flash: { value: 0 } };
  const co = PM(`varying vec2 v;uniform sampler2D T,D,A,B;uniform vec2 px;uniform float fd,dof,ex,aoS,bloom,sat,vig,seed,flash;uniform vec3 tint;${LZ}
    float coc(float z){return clamp((1./fd-1./z)*fd*dof,-1.,1.);}
    float aoB(vec2 u,float z){float s=0.,w=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 q=u+(vec2(float(i),float(j))-.5)*px*2.;float k=1./(.02+abs(lz(texture2D(D,q).r)-z)/z*30.);s+=texture2D(A,q).r*k;w+=k;}return s/w;}
    vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){float z=lz(texture2D(D,v).r),c=coc(z);float mr=15.;vec3 col=texture2D(T,v).rgb;float r0=abs(c)*mr;vec3 s=col;float w=1.;
    for(int i=1;i<=20;i++){float k=sqrt(float(i)/20.);float g=float(i)*2.39996;vec2 u=v+vec2(cos(g),sin(g))*k*mr*px;float z2=lz(texture2D(D,u).r),c2=abs(coc(z2))*mr;float R2=z2>z?min(c2,r0):c2;float q=smoothstep(k*mr-1.,k*mr+1.,R2);s+=min(texture2D(T,u).rgb,vec3(6.))*q;w+=q;}
    col=s/w;float a=mix(1.,aoB(v,z),aoS*(1.-.5*min(1.,abs(c))));col*=mix(vec3(a),vec3(1.),vec3(.10,.04,.0)*(1.-a));
    col+=texture2D(B,v).rgb*bloom;col*=ex*tint;col=aces(col);float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,sat);col=max(col,0.);col=mix(col,col*col*(3.-2.*col),.18);
    vec2 q=v-.5;col*=1.-vig*smoothstep(.25,.85,length(q*vec2(.85,1.)));col=mix(col,vec3(1.,.97,.9),flash);
    col=mix(col*12.92,1.055*pow(max(col,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,col));float gr=fract(sin(dot(gl_FragCoord.xy+seed*37.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(col+gr*.018,1.);}`, uC);
  const pass = (m, t) => { q.material = m; R.setRenderTarget(t); R.render(qs, qc); };
  const pre = { on: true, m: new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }) };
  return { R, pre, post: uC, ao: uA, bright: uB, render(scene, cam) { if (scene.userData.sky) { scene.userData.sky.position.copy(cam.position); scene.userData.sky.scale.setScalar(cam.far * .92); } R.setRenderTarget(rt); if (pre.on) { const hid = [], ovr = scene.overrideMaterial; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && o.visible && (o.material.transparent || !o.material.isMeshStandardMaterial || o.isPoints)) { hid.push(o); o.visible = false; } }); scene.overrideMaterial = pre.m; R.autoClear = true; R.render(scene, cam); scene.overrideMaterial = ovr; hid.forEach(o => o.visible = true); R.autoClear = false; const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.clear(true, false, false); R.render(scene, cam); R.shadowMap.autoUpdate = au; R.autoClear = true; } else R.render(scene, cam); uA.n.value = cam.near; uA.f.value = cam.far; const th = Math.tan(cam.fov * Math.PI / 360); uA.P.value.set(th * cam.aspect, th); pass(aoM, ao); pass(br, b2); uG.T.value = b2.texture; uG.d.value.set(4 / W * 1.4, 0); pass(bl, b1); uG.T.value = b1.texture; uG.d.value.set(0, 4 / H * 1.4); pass(bl, b2); uC.B.value = b2.texture; pass(co, null); } };
}
