// Softbox-Studio fuer die Duelle (Ali 24.12.2026, Bild 1): dunkler, sauberer Raum, eine grosse Lichtflaeche von oben, glaenzender Boden mit weicher Spiegelung.
import * as THREE from 'three'; import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
export function studio(R, { w = 11, d = 6.5, hell = 1 } = {}) {
  RectAreaLightUniformsLib.init(); const s = new THREE.Scene(); s.background = new THREE.Color(0x0d0e10);
  // Raum: Hohlkehle (Boden geht rund in die Wand ueber), dunkles Grau mit Verlauf
  const raum = new THREE.Mesh(new THREE.BoxGeometry(110, 30, 110), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { k: { value: hell } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float k;varying vec3 p;void main(){float r=length(p.xz)/30.;float g=mix(.16,.03,smoothstep(.0,1.,r))*mix(1.,.55,smoothstep(1.,20.,p.y+15.));gl_FragColor=vec4(vec3(g*k),1.);}' })); raum.position.y = 14.9; s.add(raum);
  const boden = new THREE.Mesh(new THREE.CircleGeometry(60, 96), new THREE.MeshPhysicalMaterial({ color: 0x3c3d40, roughness: .3, clearcoat: .6, clearcoatRoughness: .25 }));
  boden.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat rr=length(vWP.xz*vec2(.75,1.))/10.;gl_FragColor.rgb*=mix(1.,.06,smoothstep(.15,1.,rr));'); };
  boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; s.add(boden);
  // Softbox: leuchtende Flaeche mit weichem Rand + Flaechenlicht, zusaetzlich schwaches Fuelllicht
  const box = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(2.2 * hell) })); box.rotation.x = Math.PI / 2; box.position.y = 5.2; s.add(box);
  const rahmen = new THREE.Mesh(new THREE.BoxGeometry(w + .5, .25, d + .5), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: .6 })); rahmen.position.y = 5.36; s.add(rahmen);
  const L = new THREE.RectAreaLight(0xffffff, 11 * hell, w, d); L.position.set(0, 5.18, 0); L.lookAt(0, 0, 0); s.add(L);
  const sun = new THREE.DirectionalLight(0xffffff, 1.1 * hell); sun.position.set(0, 12, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.radius = 14; sun.shadow.blurSamples = 25; s.add(sun, sun.target);
  s.add(new THREE.HemisphereLight(0xffffff, 0x222222, .35 * hell));
  // Umgebung fuer den Lack: dunkler Raum mit der hellen Softbox und zwei schmalen Streifen an der Seite
  const e = new THREE.Scene(); e.background = new THREE.Color(0x0b0b0c); const eb = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(9) })); eb.rotation.x = Math.PI / 2; eb.position.y = 5.2; e.add(eb);
  for (const z of [-9, 9]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(1.4), side: THREE.DoubleSide })); st.position.set(0, 2.5, z); e.add(st); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: 0x161719 })); fl.rotation.x = -Math.PI / 2; e.add(fl);
  const pm = new THREE.PMREMGenerator(R); s.environment = pm.fromScene(e, .02).texture; pm.dispose(); s.environmentIntensity = 1;
  s.userData = { update() {}, light: sun }; return s;
}
