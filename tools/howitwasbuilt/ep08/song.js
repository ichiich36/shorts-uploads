// THE SOUND (Ep 08 Petra) — music bed + effects from score.js, the Kokoro voice (vo/vo.wav) on top, music ducked under it.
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

// ---------- music bed: desert caravan feel. A minor / Hijaz colour, darbuka, oud plucks, a low drone ----------
const PROG = [['A2', ['A3', 'C4', 'E4']], ['A#2', ['A#3', 'D4', 'F4']], ['A2', ['A3', 'C#4', 'E4']], ['G2', ['G3', 'A#3', 'D4']]];
const SCALE = ['A', 'A#', 'C#', 'D', 'E', 'F', 'G'];
const rnd = U.mulberry32(808);
const HITS = [...sc.chiselHits, ...sc.stepHits, ...sc.chipHits, ...sc.pipeHits, ...sc.shotHits, sc.stampNever, sc.stampCarved, sc.stampYears, sc.stampJordan, sc.xCrane, sc.xScaff, sc.topT, sc.downT, sc.belowT, sc.snapT, sc.glueT, sc.stamp40, sc.stamp12, sc.waterT, sc.stamp6, sc.chanT, sc.pipeT, sc.flowT, sc.damT, sc.floodT, sc.stamp20k, sc.urnT];
const clear = (tt) => !HITS.some((h) => tt > h - 0.3 && tt < h + 0.15);
for (let b = 0; b < bars; b++) {
  const [root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) {
    for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 650, attack: 1.2, release: 1.8 }); pad.addStereo(p.L, p.R, t0, 0.05); }
    { const s = I.strings(m('A1') + 12, 8 * BEAT, { attack: 1.0, release: 1.4, bright: 0.35, seed: b }); str.addStereo(s.L, s.R, t0, 0.07); }
  }
  // darbuka: dum on 1, tek-tek on the and-of-2, dum on 3, tek on 4
  if (clear(t0)) drum.addMono(I.tom(75, 0.35, b), t0, 0.5);
  if (clear(t0 + 2 * BEAT)) drum.addMono(I.tom(75, 0.3, b + 2), t0 + 2 * BEAT, 0.35);
  for (const bt of [1.5, 1.75, 3]) { const tn = t0 + bt * BEAT; if (clear(tn)) drum.addMono(I.tom(190, 0.08, b + bt * 4), tn, 0.2); }
  for (let q = 0; q < 8; q++) { const tn = t0 + q * BEAT / 2; if (clear(tn)) drum.addMono(I.shaker(q % 2 ? 0.4 : 0.6, b * 8 + q), tn, 0.04); }
  if (b % 2 === 1) {
    let tn = t0; for (const d of [0.5, 0.25, 0.25, 1, 0.5, 0.5, 1]) { const n = SCALE[Math.floor(rnd() * SCALE.length)] + (rnd() < 0.3 ? 4 : 3); if (clear(tn)) { const g = I.guitar(m(n) + 12, 0.55, { bright: 0.65, sustain: 0.993, seed: b * 10 + Math.round(tn * 10) }); pluck.addMono(g, tn, 0.2, 0.2); dly.addMono(g, tn, 0.05); } tn += d * BEAT; }
  }
}

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { fx.addMono(I.thwack(), t, big ? 0.4 : 0.35); fx.addMono(I.tom(big ? 55 : 70, 0.35, 3), t, 0.5); if (big) fx.addMono(I.subBoom(1.2, 55, 30), t, 0.3); };
const clink = (t, k = 1) => { fx.addMono(I.thud(170, 0.04, Math.round(t * 10)), t, 0.45 * k); fx.addMono(I.bell(2400, 0.08, 3.2, 2.8), t, 0.08 * k); fx.addMono(I.woodTick(2.8), t, 0.22 * k); };
stamp(sc.stampNever); stamp(sc.stampCarved, true);
stamp(sc.stampYears); stamp(sc.stampJordan);
for (const t of [sc.xCrane, sc.xScaff]) { fx.addMono(I.thwack(), t, 0.3); fx.addMono(I.woodTick(1.2), t, 0.25); }
for (const t of sc.chiselHits) clink(t);
for (const t of sc.stepHits) clink(t, 0.9);
stamp(sc.topT); stamp(sc.downT);
for (const t of sc.chipHits) { clink(t, 0.8); fx.addMono(I.noiseSweep(0.5, 2500, 500, { q: 0.6, pink: true, seed: Math.round(t * 10) }), t + 0.05, 0.08); }
stamp(sc.belowT);
fx.addMono(I.thwack(), sc.snapT, 0.45); fx.addMono(I.woodTick(1.0), sc.snapT, 0.4); fx.addMono(I.thud(80, 0.15, 61), sc.snapT, 0.6); fx.addMono(I.noiseSweep(0.3, 3000, 800, { q: 0.8, pink: true, seed: 62 }), sc.snapT, 0.2); fx.addMono(I.thud(60, 0.2, 63), sc.snapT + 0.45, 0.6);
fx.addMono(I.thwack(), sc.glueT + 0.3, 0.35); fx.addMono(I.bell(220, 0.3, 1.5, 1.2), sc.glueT + 0.3, 0.1);
stamp(sc.stamp40, true); for (let i = 0; i < 12; i += 3) fx.addMono(I.woodTick(1.5 + i * 0.08), sc.stamp12 + i * 0.05, 0.12); fx.addMono(I.thwack(), sc.stamp12, 0.3);
stamp(sc.waterT); { const bl = I.bell(1760, 0.5, 2.0, 1.8); fx.addMono(bl, sc.stamp6, 0.12); verb.addMono(bl, sc.stamp6, 0.1); } fx.addMono(I.thwack(), sc.stamp6, 0.3);
stamp(sc.chanT); stamp(sc.pipeT);
for (const t of sc.pipeHits) { fx.addMono(I.thud(200, 0.05, Math.round(t * 10)), t, 0.45); fx.addMono(I.woodTick(1.8), t, 0.25); }
fx.addMono(I.noiseSweep(1.6, 1400, 900, { q: 1.4, pink: true, seed: 71 }), sc.flowT, 0.12);
stamp(sc.damT);
fx.addMono(I.noiseSweep(2.4, 400, 1600, { q: 0.5, pink: true, seed: 72, shape: (x) => Math.min(1, x * 3) * Math.exp(-x * 0.8) }), sc.floodT - 0.4, 0.4); fx.addMono(I.subBoom(1.2, 50, 30), sc.floodT, 0.4); fx.addMono(I.thwack(), sc.floodT, 0.3);
stamp(sc.stamp20k, true);
[0, 0.1, 0.2].forEach((d, i) => { const bl = I.bell([880, 1109, 1319][i], 0.7); verb.addMono(bl, sc.urnT + d, 0.1); }); fx.addMono(I.thwack(), sc.urnT, 0.25);
for (const t of sc.shotHits) { fx.addMono(I.thwack(), t, 0.5); fx.addMono(I.noiseSweep(0.35, 3500, 300, { q: 0.5, seed: Math.round(t * 10), shape: (x) => Math.min(1, x * 2000) * Math.exp(-x * 14) }), t, 0.5); fx.addMono(I.woodTick(2.6), t + 0.02, 0.3); }
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
{ const g = I.guitar(m('A3'), 1.5, { bright: 0.6, sustain: 0.996, seed: 9 }); fx.addMono(g, sc.endCard, 0.3); verb.addMono(g, sc.endCard, 0.15); }
drum.addMono(I.timpani(m('A1')), sc.endCard, 0.5);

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
