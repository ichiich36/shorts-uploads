// Softbox-Studio, Fassung 2 (Ali 25.12.2026: "eleganter, Lichtquelle von oben sehen"). Licht mit Cycles gebacken (cycles/backen.py), Spiegelungen hier exakt: jeder Bildpunkt verfolgt
// den gespiegelten Strahl bis zur Lichtdecke oder in den Raum. Achsen wie in Blender: x vorne, y links, z oben. Autos stehen fest, nur die Kamera bewegt sich.
import * as THREE from 'three';
export const BOX = { w: 9.4, d: 5.4, h: 4.7, L: 5.2 };
const srgb = h => new THREE.Color(h);
export const VS = `attribute float licht;attribute float ao;varying float vL;varying float vA;varying vec3 vP;varying vec3 vN;void main(){vL=licht;vA=ao;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const TON = `vec3 ton(vec3 c){c*=uEV;vec3 a=AgXToneMapping(c);float l=dot(a,vec3(.2126,.7152,.0722));a=mix(a,a*a*(3.-2.*a),uKon);a=mix(vec3(dot(a,vec3(.2126,.7152,.0722))),a,1.12);return a;}`;
export const FS = `uniform vec3 farbe;uniform float rau,metall,klar,durch,leucht,uEV,uKon,uL,wand,roh;uniform samplerCube raum;varying float vL;varying float vA;varying vec3 vP;varying vec3 vN;
#include <common>
#include <tonemapping_pars_fragment>
${TON}
vec3 weg(vec3 P,vec3 R,float r){ // Lichtdecke mit weicher Kante je nach Rauheit, sonst Raum (Wuerfelbild, auf die Raumwaende korrigiert)
  vec3 q=max((vec3(15.,20.,11.)*sign(R)-P*vec3(1.,1.,1.)+vec3(0.,0.,0.))/R,vec3(0.));if(R.z<0.)q.z=max(-P.z/R.z,0.);float t=min(q.x,min(q.y,q.z));vec3 H=P+R*t-vec3(0.,0.,1.4);vec3 c=textureLod(raum,H,max(r,.42)*7.).rgb; // Raum weich, sonst zackt die Grenze Boden-Wand im Lack; Lichtdecke bleibt scharf
 
  if(R.z>.001){float s=(${BOX.h.toFixed(2)}-P.z)/R.z;vec2 h=abs(P.xy+R.xy*s)-vec2(${(BOX.w / 2).toFixed(2)},${(BOX.d / 2).toFixed(2)});float b=.012+s*r*r*2.2+s*r*.10;float k=(1.-smoothstep(-b,b,h.x))*(1.-smoothstep(-b,b,h.y));if(s>0.)c=mix(c,vec3(1.,.985,.955)*uL,k);}
  return c;}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),0.001);vec3 R=reflect(-V,N);float occ=mix(.25,1.,smoothstep(.15,.9,vA));vec3 E=vec3(1.,.988,.962)*vL;
  float fs=.04+.96*pow(1.-nv,5.);vec3 c;float a=1.;
  if(wand>.5){c=farbe*vec3(1.,.985,.94)*(pow(E,vec3(.88))*1.05+.004)+weg(vP,R,.55)*fs*.10;}
  else if(durch>0.){vec3 r=weg(vP,R,.0);c=r*fs*.5;a=1.-(1.-fs)*durch;}
  else{vec3 spB=metall>.5?farbe:vec3(.04);vec3 F=spB+(max(vec3(1.-rau),spB)-spB)*pow(1.-nv,5.);c=farbe*E*(1.-metall)*(1.-fs*klar)+weg(vP,R,rau)*F*occ*(1.-fs*klar);if(klar>0.)c+=weg(vP,R,.015)*fs*klar*occ;c+=farbe*leucht;}
  gl_FragColor=vec4(roh>.5?c:ton(c),a);if(durch>0.)gl_FragColor.rgb=ton(c);if(roh<.5)gl_FragColor=vec4(sRGBTransferOETF(vec4(gl_FragColor.rgb,1.)).rgb,a);}`;
const U = { raum: { value: null }, uEV: { value: 1 }, uKon: { value: .35 }, uL: { value: BOX.L }, roh: { value: 0 } };
export const licht = U;
// Werkstoffe: fabrik(Shader, Uniforms) liefert denselben Lack auch fuer andere Orte (tunnel2.js)
export const fabrik = (FS_, U_) => (farbe, rau, metall = 0, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_, side: THREE.DoubleSide, toneMapped: false, uniforms: { ...U_, farbe: { value: srgb(farbe) }, rau: { value: rau }, metall: { value: metall }, klar: { value: o.klar ?? 0 }, durch: { value: o.durch ?? 0 }, leucht: { value: o.leucht ?? 0 }, wand: { value: o.wand ?? 0 } } }); if (o.durch) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; } return m; };
const M = fabrik(FS, U);
export const lackeVon = M => (lack, dach) => { const L = (c, r = .32) => M(c, r, 0, { klar: 1 }); return { paint: L(lack, .35), roof: L(dach), gloss: L(0x050607, .2), white: M(0xd8d6d0, .45), black: M(0x0b0c0e, .42), clad: M(0x141517, .6), rubber: M(0x0d0e0f, .75), seam: M(0x030304, .9), dark: M(0x0c0d0e, .7), interior: M(0x2a2521, .7), steel: M(0xb9bcbd, .3, 1), gun: M(0x4b4e53, .28, 1), chrome: M(0xe8eaec, .06, 1), silver: M(0xa0a4a9, .3, 1), cast: M(0x5d6165, .5, 1), spring: M(0x222529, .5), amber: L(0xe07808), blau: L(0x1c69c4), red: L(0x9c0c08), lens: M(0xdfe6ea, .1, 1), led: M(0xffffff, .3, 0, { leucht: 7 }), glass: M(0, 0, 0, { durch: .5 }), glas_klar: M(0, 0, 0, { durch: .9 }) }; };
export const lacke = lackeVon(M);
export function halb(b) { const u = new Uint16Array(b), f = new Float32Array(u.length); for (let i = 0; i < u.length; i++) f[i] = THREE.DataUtils.fromHalfFloat(u[i]); return f; }
export const holen = async u => (await fetch(u)).arrayBuffer(), B = (a, n) => new THREE.BufferAttribute(a, n);
export async function studioAuto(name, mats, cx, x, yaw, dir) {
  const meta = await (await fetch('/cars_compare/models/' + name + '.json')).json(), buf = await holen('/cars_compare/models/' + name + '.bin'), li = halb(await holen(dir + name + '.f16')), g = new THREE.Group(); let k = 0;
  for (const m of meta) { if (m.name[0] === '_') continue; const gl = m.mat === 'glass' || m.mat === 'glas_klar'; let o = m.off; const v = new Float32Array(buf.slice(o, o += m.nv * 12)), q = new Int16Array(buf.slice(o, o += m.nv * 6)); o = (o + 3) & ~3; const a = new Uint8Array(buf.slice(o, o += m.nv)); o = (o + 3) & ~3; const f = new Uint32Array(buf.slice(o, o + m.nf * 12));
    const G = new THREE.BufferGeometry(); G.setAttribute('position', B(v, 3)); G.setAttribute('normal', new THREE.BufferAttribute(q, 3, true)); G.setAttribute('ao', new THREE.BufferAttribute(a, 1, true)); G.setAttribute('licht', B(gl ? new Float32Array(m.nv) : li.slice(k, k + m.nv), 1)); if (!gl) k += m.nv; G.setIndex(B(f, 1)); if (!mats[m.mat]) { console.error('Material fehlt', m.mat); continue; }
    const q2 = new THREE.Mesh(G, mats[m.mat]); q2.position.x = cx; q2.name = m.name; q2.renderOrder = gl ? 5 : 0; g.add(q2); }
  if (k !== li.length) console.error('Licht passt nicht zum Modell', name, k, li.length); g.position.x = x; g.rotation.z = yaw * Math.PI / 180; return g;
}
export async function studio2(R, dir) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); const meta = await (await fetch(dir + 'raum.json')).json(), buf = await holen(dir + 'raum.bin'), wand = M(0, .6, 0, { wand: 1 }); wand.uniforms.farbe.value.setRGB(.40, .395, .375);
  for (const m of meta) { let o = m.off; const G = new THREE.BufferGeometry(), v = new Float32Array(buf.slice(o, o += m.nv * 12)), n = new Float32Array(buf.slice(o, o += m.nv * 12)); G.setAttribute('position', B(v, 3)); G.setAttribute('normal', B(n, 3)); G.setIndex(B(new Uint32Array(buf.slice(o, o + m.nf * 12)), 1)); G.setAttribute('licht', B(halb(await holen(dir + m.name + '.f16')), 1)); G.setAttribute('ao', B(new Float32Array(m.nv).fill(1), 1)); s.add(new THREE.Mesh(G, wand)); }
  // Wuerfelbild des Raums (ohne Lichtdecke) fuer die Spiegelungen, linear
  const T = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), leer = new THREE.WebGLCubeRenderTarget(4); U.raum.value = leer.texture; U.roh.value = 1; const cc = new THREE.CubeCamera(.1, 100, T); cc.position.set(0, 0, 1.4); s.add(cc); cc.update(R, s); U.raum.value = T.texture; U.roh.value = 0;
  // Lichtdecke mit schwarzem Kasten, Kante leicht abgedunkelt wie gespannter Stoff
  const D = new THREE.Mesh(new THREE.PlaneGeometry(BOX.w, BOX.d), new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uEV,uKon,uL;varying vec2 u;
#include <common>
#include <tonemapping_pars_fragment>
${TON}
void main(){vec2 e=vec2(${(BOX.w / 2).toFixed(2)},${(BOX.d / 2).toFixed(2)})-abs(u);float k=smoothstep(0.,.35,min(e.x,e.y));gl_FragColor=sRGBTransferOETF(vec4(ton(vec3(1.,.985,.955)*uL*mix(.55,1.6,k)),1.));}` })); D.position.z = BOX.h; s.add(D);
  const km = new THREE.MeshBasicMaterial({ color: 0x030303 }); for (const [x, y, a, b] of [[0, BOX.d / 2 + .05, BOX.w + .2, .1], [0, -BOX.d / 2 - .05, BOX.w + .2, .1], [BOX.w / 2 + .05, 0, .1, BOX.d], [-BOX.w / 2 - .05, 0, .1, BOX.d]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, .55), km); q.position.set(x, y, BOX.h + .25); s.add(q); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(BOX.w, BOX.d), km); top.position.z = BOX.h + .1; s.add(top); return s;
}
