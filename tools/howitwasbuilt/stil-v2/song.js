// THE SOUND — music bed + effects from score.js, the Kokoro voice (vo/vo.wav) on top, music ducked under it.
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

// ---------- music bed: Andean feel. E minor pentatonic, bombo pulse, soft shaker, charango strums, a breathy pan flute ----------
// Em | D | C | D, two bars each
const PROG = [['E3', ['B3', 'E4', 'G4']], ['D3', ['A3', 'D4', 'F#4']], ['C3', ['G3', 'C4', 'E4']], ['D3', ['A3', 'D4', 'F#4']]];
const PENT = ['E', 'G', 'A', 'B', 'D'];
const rnd = U.mulberry32(606);
const HITS = [...sc.chiselHits, ...sc.hammerHits, ...sc.poundHits, sc.stampYears, sc.stampFeet, sc.xIron, sc.xWheels, sc.xHorses, sc.quake.settle, sc.thunder, ...sc.layerT, sc.xray, sc.reveal];
const clear = (tt) => !HITS.some((h) => tt > h - 0.3 && tt < h + 0.15);
// pan flute: sine + a little 2nd/3rd harmonic, slow attack, gentle vibrato, breath noise
function panFlute(midi, dur, seed = 1) {
  const f = 440 * Math.pow(2, (midi - 69) / 12), n = Math.floor((dur + 0.3) * SR), out = new Float32Array(n), w = U.mulberry32(seed);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.min(1, t / 0.07) * (t < dur ? 1 : Math.max(0, 1 - (t - dur) / 0.3));
    ph += 2 * Math.PI * f * (1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t / 0.3)) / SR;
    lp += 0.25 * ((w() * 2 - 1) - lp);
    out[i] = env * (0.8 * Math.sin(ph) + 0.12 * Math.sin(2 * ph) + 0.06 * Math.sin(3 * ph) + 0.12 * lp * (0.4 + 0.6 * Math.min(1, 0.15 / (t + 0.05))));
  }
  return out;
}
for (let b = 0; b < bars; b++) {
  const [root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) {
    for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 800, attack: 1.0, release: 1.6 }); pad.addStereo(p.L, p.R, t0, 0.055); }
    { const s = I.strings(m(root), 8 * BEAT, { attack: 0.9, release: 1.2, bright: 0.5, seed: b }); str.addStereo(s.L, s.R, t0, 0.06); }
  }
  // bombo: low on 1 and the and-of-2, soft on 3
  if (clear(t0)) drum.addMono(I.tom(62, 0.4, b), t0, 0.5);
  if (clear(t0 + 1.5 * BEAT)) drum.addMono(I.tom(62, 0.25, b + 3), t0 + 1.5 * BEAT, 0.3);
  if (clear(t0 + 2 * BEAT)) drum.addMono(I.tom(84, 0.2, b + 5), t0 + 2 * BEAT, 0.2);
  for (let s = 0; s < 8; s++) { const tn = t0 + s * BEAT / 2; if (clear(tn)) drum.addMono(I.shaker(s % 2 ? 0.5 : 0.9, b * 8 + s), tn, 0.08); }
  // charango: a quick strum of the chord on beats 2 and 4
  for (const bt of [1, 3]) { const tn = t0 + bt * BEAT; if (!clear(tn)) continue; notes.forEach((n, i) => { const g = I.guitar(m(n) + 12, 0.5, { bright: 0.9, sustain: 0.993, seed: b * 10 + bt + i }); pluck.addMono(g, tn + i * 0.018, 0.16, (i - 1) * 0.3); }); }
  // pan flute phrase every other pair of bars, pentatonic, kept clear of the hits
  if (b % 4 === 1) {
    let tn = t0; const steps = [1, 0.5, 0.5, 1, 1];
    for (const d of steps) { const r = rnd(); const midi = m(PENT[Math.floor(r * 5)] + (rnd() < 0.4 ? 5 : 4)); if (clear(tn) && clear(tn + d * BEAT * 0.5)) { const f = panFlute(midi, d * BEAT * 0.9, b * 7 + Math.round(tn * 10)); pluck.addMono(f, tn, 0.11); dly.addMono(f, tn, 0.05); } tn += d * BEAT; }
  }
}

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { fx.addMono(I.thwack(), t, big ? 0.4 : 0.35); fx.addMono(I.tom(big ? 55 : 70, 0.35, 3), t, 0.5); if (big) fx.addMono(I.subBoom(1.2, 55, 30), t, 0.3); };
stamp(sc.reveal); stamp(sc.stampYears); stamp(sc.stampFeet, true);
// red X over iron, wheel, horse
for (const t of [sc.xIron, sc.xWheels, sc.xHorses]) { fx.addMono(I.thwack(), t, 0.3); fx.addMono(I.woodTick(1.2), t, 0.25); }
// hammerstone on the bronze chisel: thud + a bright ring
for (const t of sc.chiselHits) { fx.addMono(I.thud(150, 0.05, Math.round(t * 10)), t, 0.5); fx.addMono(I.bell(2200, 0.1, 3.1, 2.76), t, 0.1); fx.addMono(I.woodTick(2.6), t, 0.2); }
// hammer on the wedge in the granite
for (const t of sc.hammerHits) { fx.addMono(I.thud(140, 0.05, Math.round(t * 10)), t, 0.55); fx.addMono(I.woodTick(2.2), t, 0.25); }
fx.addMono(I.thud(60, 0.18, 77), sc.split, 0.7); fx.addMono(I.noiseSweep(0.5, 1800, 300, { q: 0.8, pink: true, seed: 71 }), sc.split, 0.15);
// ramps and llamas
stamp(sc.stampRamps); fx.addMono(I.thwack(), sc.stampLlamas, 0.3); fx.addMono(I.bell(1320, 0.15, 2.2, 2.0), sc.stampLlamas, 0.08);
// stone on stone pounding, the last hit closes the gap
for (const t of sc.poundHits) { fx.addMono(I.thud(110, 0.07, Math.round(t * 10)), t, 0.65); fx.addMono(I.woodTick(1.6), t, 0.25); }
fx.addMono(I.thud(80, 0.12, 81), sc.fit, 0.5); [0, 0.12].forEach((d, i) => { const bl = I.bell([988, 1319][i], 0.6); fx.addMono(bl, sc.fit + 0.05 + d, 0.07); verb.addMono(bl, sc.fit + 0.05 + d, 0.1); });
// lean + trapezoids: a soft pen stroke
fx.addMono(I.paperFwip(0.5, 91), sc.leanT, 0.15); fx.addMono(I.paperFwip(0.5, 92), sc.trapT, 0.15);
// earthquake: a low rumble until the stones settle back with a clack
fx.addMono(I.noiseSweep(sc.quake.settle - sc.quake.t0, 90, 160, { q: 0.7, pink: true, seed: 93 }), sc.quake.t0, 0.45);
fx.addMono(I.subBoom(sc.quake.settle - sc.quake.t0, 40, 32), sc.quake.t0, 0.25);
fx.addMono(I.thud(75, 0.12, 94), sc.quake.settle, 0.85); fx.addMono(I.woodTick(1.2), sc.quake.settle, 0.35);
// rain: noise bed for the shot, thunder on 'rain'
{ const R = sc.shot('rain'); fx.addMono(I.noiseSweep(R.t1 - R.t0, 2500, 3200, { q: 0.4, pink: true, seed: 95 }), R.t0, 0.12); }
fx.addMono(I.thwack(), sc.thunder, 0.3); fx.addMono(I.subBoom(1.8, 60, 26), sc.thunder, 0.55); fx.addMono(I.noiseSweep(1.6, 900, 120, { q: 0.6, pink: true, seed: 96, shape: (x) => Math.exp(-x * 2.5) * Math.min(1, x * 300) }), sc.thunder, 0.4);
stamp(sc.stamp80);
// layers drop in, water trickles through
sc.layerT.forEach((t, i) => { fx.addMono(I.thud([70, 110, 150][i], 0.08, 100 + i), t, 0.6); fx.addMono(I.noiseSweep(0.25, [600, 1500, 3000][i], 300, { q: 0.7, pink: true, seed: 110 + i }), t, 0.08); });
fx.addMono(I.noiseSweep(sc.drain.t1 - sc.drain.t0, 1200, 700, { q: 1.5, pink: true, seed: 120 }), sc.drain.t0, 0.08);
// x-ray reveal: shimmer + stamp
stamp(sc.xray, true); [0, 0.12, 0.24].forEach((d, i) => { const bl = I.bell([659, 988, 1319][i], 0.7); verb.addMono(bl, sc.xray + d, 0.1); });
// terraces stamp, a few pebbles at 'slide' that stop
stamp(sc.stampTerr); [0, 0.11, 0.19].forEach((d, i) => fx.addMono(I.woodTick(2 + i * 0.3), sc.slide + d, 0.12));
// a soft paper swish on each cut
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
// end card: pan flute + bombo
{ const f = panFlute(m('E5'), 1.2, 7); fx.addMono(f, sc.endCard, 0.2); verb.addMono(f, sc.endCard, 0.15); }
drum.addMono(I.timpani(m('E2')), sc.endCard, 0.5);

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
