// THE SOUND (Ep 09 Notre-Dame) — real recordings from tools/audio (Pixabay licence): a documentary music bed, every effect on a score event,
// the Kokoro voice (vo/vo_clean.wav) on top, music ducked under it.   LUFS=-14 node song.js
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { DURATION } = sc;
const A = require(process.env.SFXLIB || '../../audio/sfxlib');
const IR = A.realInstruments(I);

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const bed = bus(), fx = bus(), amb = bus(), verb = bus();
const sh = (n) => sc.shot(n).t0;

// ---------- music: one documentary bed under everything ----------
{ const m = A.music('documentary', DURATION, { k: 0, fadeIn: 1.5, fadeOut: 3 }); bed.addStereo(m.L, m.R, 0, 0.55); }

// ---------- helpers ----------
const LAT = 0.05;   // library hits peak ~50 ms after the file start: pull them earlier so the strike lands ON the picture
const hit = (cat, t, g = 0.5, o = {}) => fx.addMono(A.sfx(cat, o), t - LAT, g);
const stamp = (t, big = false) => { hit('impact/wood', t, big ? 0.38 : 0.3); hit('impact/stone', t, big ? 0.4 : 0.28); if (big) hit('boom', t, 0.3, { maxLen: 1.6 }); };
const ding = (t, g = 0.18) => { const b = A.sfx('ui/ding'); fx.addMono(b, t, g); verb.addMono(b, t, g * 0.5); };
const bedSound = (cat, t0, len, g, { fade = 0.5, k } = {}) => {   // a long ambience laid under one shot, looped if short, faded at both ends
  const x = A.sfx(cat, k === undefined ? {} : { k }), n = Math.round(len * SR), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / (fade * SR), (n - i) / (fade * SR)); y[i] = x[i % x.length] * e; }
  amb.addMono(y, t0, g);
};

// ---------- 1 nobody saw it finished ----------
stamp(sc.stampNobody); stamp(sc.stampFinished, true);
hit('clock', sh('hook') + 0.2, 0.18, { maxLen: 3.5 });
// ---------- 2 the first stone, then 180 years in fast forward ----------
{ const tl = sc.stamp1163 + 0.25; hit('impact/stone', tl, 0.6); hit('rocks', tl + 0.05, 0.35, { maxLen: 1.2 }); stamp(sc.stamp1163, true); }
hit('whoosh', sh('years') + 3.6, 0.3); stamp(sc.stamp180, true);
for (let k = 0; k < 6; k++) hit('whoosh', sc.stamp180 + 0.4 + k * 0.45, 0.14, { maxLen: 0.5 });
// ---------- 3 scaffolding, ropes, treadwheel ----------
stamp(sc.scaffT); stamp(sc.wheelT, true);
bedSound('ambience/construction', sh('tools'), sc.shot('tools').t1 - sh('tools'), 0.3);
for (const t of sc.craneHits) { hit('rope', t - 0.2, 0.35, { maxLen: 0.9 }); hit('impact/wood', t, 0.4); }
for (let q = 0; q < 8; q++) hit('footsteps', sh('tools') + 0.3 + q * 0.5, 0.12, { maxLen: 0.3 });
// ---------- 4 boat and oxen ----------
bedSound('water', sh('boat'), 2.5, 0.35, { fade: 0.6 }); stamp(sc.boatT); stamp(sc.oxenT);
hit('horse', sc.oxenT - 0.1, 0.18, { maxLen: 1.2 });
for (const t of sc.dragHits) { hit('rocks', t, 0.4, { maxLen: 0.8 }); hit('rope', t - 0.2, 0.25, { maxLen: 0.7 }); }
// ---------- 5 pointed arch: stones drop in one by one ----------
{ const t0 = sc.pointedT; for (let k = 0; k < 14; k++) hit('impact/stone', t0 + 0.15 + k * 0.07 + 0.22, 0.28, { maxLen: 0.5 }); }
stamp(sc.pointedT); hit('riser', sc.downT - 0.7, 0.2, { maxLen: 1.2 }); stamp(sc.downT); stamp(sc.sidewaysT, true);
// ---------- 6 ribs and vault inside the nave ----------
bedSound('ambience/wind', sh('ribs'), sc.shot('ribs').t1 - sh('ribs'), 0.25);
stamp(sc.ribsT); ding(sc.ribsT + 0.02, 0.22); stamp(sc.vaultT); ding(sc.vaultT + 0.02, 0.2); stamp(sc.wallsT); ding(sc.wallsT + 0.02, 0.18);
// ---------- 7 flying buttresses ----------
hit('riser', sh('buttress') + 0.2, 0.2, { maxLen: 1.8 }); hit('rocks', sh('buttress') + 1.8, 0.3, { maxLen: 1.4 });
for (let k = 0; k < 9; k++) hit('impact/stone', sc.buttT + 0.05 + k * 0.1 + 0.18, 0.3, { maxLen: 0.5 });
stamp(sc.buttT, true); stamp(sc.fingersT);
// ---------- 8 thin walls, coloured glass ----------
stamp(sc.thinT); stamp(sc.windowsT);
for (let k = 0; k < 6; k++) ding(sc.windowsT + 0.1 + k * 0.17, 0.12);
hit('ui/sparkle', sc.glassT, 0.35, { maxLen: 1.6 }); stamp(sc.glassT, true);
// ---------- 9 oak forest ----------
bedSound('ambience/wind', sh('forest'), 3.5, 0.22);
stamp(sc.forestT); stamp(sc.stamp1300, true);
for (let i = 0; i < 9; i++) hit('impact/wood', sc.stamp1300 + 0.2 + i * 0.07, 0.3, { maxLen: 0.5 });
hit('rocks', sc.stamp1300 + 0.7, 0.2, { maxLen: 0.6 });
for (let k = 0; k < 14; k++) hit('impact/wood', sc.stamp1300 + 1.0 + k * 0.04, 0.2, { maxLen: 0.25 });
stamp(sc.beamsT);
// ---------- 10 gargoyle rain spout ----------
bedSound('ambience/rain', sh('gargoyle'), sc.shot('gargoyle').t1 - sh('gargoyle'), 0.5, { fade: 0.6 });
stamp(sc.gargT); hit('water', sc.spoutT, 0.45, { maxLen: 2.2 }); stamp(sc.spoutT); stamp(sc.awayT); hit('water', sc.awayT + 0.8, 0.3, { maxLen: 1.4 });
// ---------- 11 towers ----------
hit('whoosh', sh('towers') + 0.1, 0.25, { maxLen: 1.0 }); stamp(sc.towersT); stamp(sc.stamp70, true); stamp(sc.tallerT);
hit('ui/pop', sc.stamp70 + 0.6, 0.2);
// ---------- 12 the fire ----------
bedSound('ambience/fire', sc.fireT - 0.4, sc.heldT + 1.8 - sc.fireT + 0.4, 0.85, { fade: 0.7 });
stamp(sc.fireT, true); hit('thunder', sc.fireT + 0.1, 0.3, { maxLen: 3.0 });
hit('alarm', sc.fireT + 0.4, 0.12, { maxLen: 2.0 });
hit('boom', sc.spireT, 0.6, { maxLen: 2.2 }); hit('impact/stone', sc.spireT + 0.9, 0.55); hit('rocks', sc.spireT + 0.95, 0.5, { maxLen: 1.6 }); hit('subdrop', sc.spireT, 0.5, { maxLen: 2 });
stamp(sc.heldT, true); ding(sc.heldT + 0.1, 0.25);
// ---------- 13 reopened ----------
hit('crowd/cheer', sc.reopenT - 0.1, 0.7, { maxLen: 3.2 }); hit('crowd/applause', sc.reopenT + 1.0, 0.5, { maxLen: 3.5 }); stamp(sc.reopenT, true);
for (let k = 0; k < 3; k++) ding(sc.reopenT + 0.2 + k * 0.25, 0.2);
stamp(sc.roofT);
{ const g = A.sfx('ui/success'); fx.addMono(g, sc.endCard, 0.3); verb.addMono(g, sc.endCard, 0.15); }
hit('boom', sc.endCard, 0.4, { maxLen: 1.8 });
// a soft page turn into every new shot
for (const s of sc.shots.slice(1)) hit('whoosh', s.t0 - 0.05, 0.1, { maxLen: 0.35 });

// ---------- voice + mix ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.85, damp: 0.35 }) };
const GAIN = { bed: 1.3, amb: 2.5, fx: 0.4, voice: 1.8, verb: 1 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
