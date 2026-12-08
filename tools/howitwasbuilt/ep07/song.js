// THE SOUND (Ep 07 Hagia Sophia) — music bed + effects from score.js, the Kokoro voice (vo/vo.wav) on top, music ducked under it.
//   LUFS=-14 node song.js
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, clock } = sc;
const U = require('./engine/util');

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pluck = bus(), str = bus(), pad = bus(), drum = bus(), fx = bus(), verb = bus(), dly = bus();
const bars = Math.ceil((DURATION - 0.3) / (4 * BEAT));

// ---------- music bed: Byzantine feel. D drone, Phrygian-dominant oud plucks, frame drum, a soft choir pad ----------
const PROG = [['D3', ['A3', 'D4', 'F#4']], ['D#3', ['A#3', 'D#4', 'G4']], ['D3', ['A3', 'D4', 'F#4']], ['C3', ['G3', 'C4', 'D#4']]];
const SCALE = ['D', 'D#', 'F#', 'G', 'A', 'A#', 'C'];
const rnd = U.mulberry32(707);
const HITS = [...sc.liftHits, ...sc.brickHits, ...sc.layHits, sc.stampBig, sc.crackT, sc.stamp532, sc.fireT, sc.stamp10k, sc.stamp6, sc.xEngine, sc.xSteel, sc.lighterT, sc.thickT, ...sc.archT, sc.pendT, sc.circleT, sc.stamp30, sc.winT, sc.floatT, sc.outT, sc.stamp558, sc.quake.crash, sc.higherT, sc.downT];
const clear = (tt) => !HITS.some((h) => tt > h - 0.3 && tt < h + 0.15);
for (let b = 0; b < bars; b++) {
  const [root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) {
    for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 700, attack: 1.2, release: 1.8 }); pad.addStereo(p.L, p.R, t0, 0.06); }
    { const s = I.strings(m('D2'), 8 * BEAT, { attack: 1.0, release: 1.4, bright: 0.35, seed: b }); str.addStereo(s.L, s.R, t0, 0.07); }
  }
  // frame drum: dum on 1, tek on the and-of-2 and 4
  if (clear(t0)) drum.addMono(I.tom(70, 0.4, b), t0, 0.5);
  for (const bt of [1.5, 3]) { const tn = t0 + bt * BEAT; if (clear(tn)) drum.addMono(I.tom(160, 0.12, b + bt * 3), tn, 0.22); }
  for (let q = 0; q < 8; q++) { const tn = t0 + q * BEAT / 2; if (clear(tn)) drum.addMono(I.shaker(q % 2 ? 0.4 : 0.7, b * 8 + q), tn, 0.05); }
  // oud: a short scale run every second bar
  if (b % 2 === 1) {
    let tn = t0; for (const d of [0.5, 0.5, 1, 0.5, 0.5, 1]) { const n = SCALE[Math.floor(rnd() * SCALE.length)] + (rnd() < 0.3 ? 4 : 3); if (clear(tn)) { const g = I.guitar(m(n) + 12, 0.6, { bright: 0.6, sustain: 0.994, seed: b * 10 + Math.round(tn * 10) }); pluck.addMono(g, tn, 0.2, -0.2); dly.addMono(g, tn, 0.05); } tn += d * BEAT; }
  }
}

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { fx.addMono(I.thwack(), t, big ? 0.4 : 0.35); fx.addMono(I.tom(big ? 55 : 70, 0.35, 3), t, 0.5); if (big) fx.addMono(I.subBoom(1.2, 55, 30), t, 0.3); };
stamp(sc.stampBig, true);
fx.addMono(I.thud(90, 0.1, 5), sc.crackT, 0.6); fx.addMono(I.noiseSweep(0.4, 3000, 600, { q: 0.8, pink: true, seed: 6 }), sc.crackT, 0.2);
stamp(sc.stamp532); fx.addMono(I.noiseSweep(1.6, 1200, 400, { q: 0.5, pink: true, seed: 8 }), sc.fireT - 0.3, 0.18); fx.addMono(I.thwack(), sc.fireT, 0.3);
stamp(sc.stamp10k, true); stamp(sc.stamp6);
for (const t of [sc.xEngine, sc.xSteel]) { fx.addMono(I.thwack(), t, 0.3); fx.addMono(I.woodTick(1.2), t, 0.25); }
// treadwheel: a creak + a rope thump on each pull
for (const t of sc.liftHits) { fx.addMono(I.thud(120, 0.06, Math.round(t * 10)), t, 0.55); fx.addMono(I.woodTick(0.9), t, 0.3); fx.addMono(I.noiseSweep(0.25, 700, 1100, { q: 4, seed: Math.round(t * 10) }), t - 0.2, 0.05); }
// bricks clink on the stack
for (const t of sc.brickHits) { fx.addMono(I.woodTick(2.4), t, 0.3); fx.addMono(I.bell(1800, 0.06, 2.6, 2.4), t, 0.06); fx.addMono(I.thud(180, 0.04, Math.round(t * 10)), t, 0.4); }
stamp(sc.lighterT);
// brick pressed into wet mortar: a soft squelch thud
for (const t of sc.layHits) { fx.addMono(I.thud(130, 0.06, Math.round(t * 10)), t, 0.55); fx.addMono(I.noiseSweep(0.15, 500, 250, { q: 1, pink: true, seed: Math.round(t * 10) }), t, 0.12); }
stamp(sc.thickT);
stamp(sc.archT[0]); fx.addMono(I.thwack(), sc.archT[1], 0.3);
fx.addMono(I.paperFwip(0.5, 61), sc.pendT, 0.2); stamp(sc.pendT);
[0, 0.12, 0.24].forEach((d, i) => { const bl = I.bell([587, 880, 1175][i], 0.7); verb.addMono(bl, sc.circleT + d, 0.1); }); fx.addMono(I.thwack(), sc.circleT, 0.3);
fx.addMono(I.noiseSweep(1.4, 300, 1200, { q: 0.7, pink: true, seed: 71 }), sc.domeT - 0.2, 0.1);
stamp(sc.stamp30, true);
for (let i = 0; i < 20; i += 4) fx.addMono(I.woodTick(2 + i * 0.05), sc.winT + i * 0.04, 0.12);
fx.addMono(I.thwack(), sc.winT, 0.3);
// floating dome: a shimmer
[0, 0.1, 0.2, 0.3].forEach((d, i) => { const bl = I.bell([1175, 1397, 1760, 2349][i], 0.9); verb.addMono(bl, sc.floatT + d, 0.09); }); fx.addMono(I.thwack(), sc.floatT, 0.25);
stamp(sc.softT); fx.addMono(I.noiseSweep(1.2, 120, 200, { q: 0.8, pink: true, seed: 81 }), sc.outT, 0.25); stamp(sc.outT);
stamp(sc.stamp558);
fx.addMono(I.noiseSweep(sc.quake.crash - sc.quake.t0, 90, 160, { q: 0.7, pink: true, seed: 93 }), sc.quake.t0, 0.45);
fx.addMono(I.subBoom(sc.quake.crash - sc.quake.t0, 40, 32), sc.quake.t0, 0.25);
fx.addMono(I.thud(55, 0.25, 94), sc.quake.crash, 0.95); fx.addMono(I.subBoom(1.8, 50, 26), sc.quake.crash, 0.6); fx.addMono(I.noiseSweep(1.8, 2000, 150, { q: 0.5, pink: true, seed: 96, shape: (x) => Math.exp(-x * 2.2) * Math.min(1, x * 300) }), sc.quake.crash, 0.5);
stamp(sc.higherT); fx.addMono(I.noiseSweep(0.8, 300, 900, { q: 0.8, pink: true, seed: 101 }), sc.higherT - 0.1, 0.1);
stamp(sc.downT, true);
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
{ const g = I.guitar(m('D4'), 1.5, { bright: 0.6, sustain: 0.996, seed: 9 }); fx.addMono(g, sc.endCard, 0.3); verb.addMono(g, sc.endCard, 0.15); }
drum.addMono(I.timpani(m('D2')), sc.endCard, 0.5);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });

const music = [pluck, str, pad, drum];
MIX.duck(music, voice, { depth: 0.55 });
const stems = { pluck, str, pad, drum, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { pluck: 0.75, str: 1.8, pad: 1.4, drum: 0.5, fx: 0.8, voice: 1.8, verb: 1, dly: 0.8 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
