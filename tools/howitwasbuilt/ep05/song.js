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

// ---------- music bed: ancient Greek feel. D dorian drone, frame-drum pulse, sparse lyre plucks, low strings ----------
// Dm | C | Dm | G/D (dorian lift), two bars each, drone on D underneath
const PROG = [['D3', ['A3', 'D4', 'F4']], ['C3', ['G3', 'C4', 'E4']], ['D3', ['A3', 'D4', 'F4']], ['G2', ['G3', 'B3', 'D4']]];
const DOR = ['D', 'E', 'F', 'G', 'A', 'B', 'C'];
const rnd = U.mulberry32(404);
const HITS = [...sc.hammerHits, sc.stampYears, sc.stampMiles, sc.stampTons, sc.stampDrums, sc.lift.land, sc.click, sc.clampDrop, sc.knife, sc.blast];
for (let b = 0; b < bars; b++) {
  const [root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) {
    for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 900, attack: 1.0, release: 1.6 }); pad.addStereo(p.L, p.R, t0, 0.065); }
    const dr = I.padNote(m('D2'), 8 * BEAT, { cutoff: 500, attack: 1.2, release: 1.6 }); pad.addStereo(dr.L, dr.R, t0, 0.08);
    { const s = I.strings(m(root), 8 * BEAT, { attack: 0.9, release: 1.2, bright: 0.6, seed: b }); str.addStereo(s.L, s.R, t0, 0.07); }
  }
  // frame drum: low on 1, soft on 3, ghost on the and-of-4
  const clear = (tt) => !HITS.some((h) => tt > h - 0.3 && tt < h + 0.15);
  if (clear(t0)) drum.addMono(I.tom(66, 0.4, b), t0, 0.5);
  if (clear(t0 + 2 * BEAT)) drum.addMono(I.tom(80, 0.25, b + 5), t0 + 2 * BEAT, 0.25);
  if (clear(t0 + 3.5 * BEAT)) drum.addMono(I.tom(96, 0.12, b + 9), t0 + 3.5 * BEAT, 0.12);
  // marimba: sparse dorian 8ths, kept clear of the hits so each one stands alone
  for (let s = 0; s < 8; s++) {
    const r0 = rnd(), tn = t0 + s * BEAT / 2;
    if (HITS.some((h) => tn > h - 0.3 && tn < h + 0.15)) { rnd(); rnd(); continue; }
    if (r0 < (s % 2 ? 0.2 : 0.45)) {
      const oct = rnd() < 0.3 ? 5 : 4;
      const midi = m(DOR[Math.floor(rnd() * 7)] + oct);
      const g = I.guitar(midi, 0.9, { bright: 0.85, sustain: 0.996, seed: b * 8 + s }); // lyre
      pluck.addMono(g, t0 + s * BEAT / 2, 0.3, (rnd() - 0.5) * 0.6);
      dly.addMono(g, t0 + s * BEAT / 2, 0.07);
    }
  }
}

// ---------- effects, each tied to an event in the score ----------
// stamps
for (const t of [sc.stampYears, sc.stampMiles, sc.stampDrums]) { fx.addMono(I.thwack(), t, 0.35); fx.addMono(I.tom(70, 0.35, 3), t, 0.5); }
fx.addMono(I.thwack(), sc.stampTons, 0.4); fx.addMono(I.tom(55, 0.45, 4), sc.stampTons, 0.6); fx.addMono(I.subBoom(1.4, 55, 30), sc.stampTons, 0.35);
// hammer on the iron wedge: a ringing metal tick on top of the thud
for (const t of sc.hammerHits) { fx.addMono(I.thud(150, 0.05, Math.round(t * 10)), t, 0.55); fx.addMono(I.bell(1900, 0.12, 3.1, 2.76), t, 0.12); fx.addMono(I.woodTick(2.4), t, 0.2); }
// crane: rope creak while the drum rises, thud as it lands
fx.addMono(I.noiseSweep(Math.max(0.3, sc.lift.land - sc.lift.t0 - 0.2), 260, 760, { q: 2.5, pink: true, seed: 62 }), sc.lift.t0, 0.12);
fx.addMono(I.thud(70, 0.12, 8), sc.lift.land, 0.85); fx.addMono(I.woodTick(1.0), sc.lift.land, 0.3);
// plug: stone onto wood, a soft click
fx.addMono(I.thud(95, 0.07, 31), sc.click, 0.7); fx.addMono(I.woodTick(1.5), sc.click, 0.45); verb.addMono(I.woodTick(1.5), sc.click, 0.2);
// clamp drops in (metal), lead hisses
fx.addMono(I.bell(1400, 0.2, 2.8, 2.3), sc.clampDrop, 0.18); fx.addMono(I.thud(160, 0.05, 41), sc.clampDrop, 0.5);
fx.addMono(I.noiseSweep(Math.max(0.3, sc.pour.t1 - sc.pour.t0), 3000, 6000, { q: 0.7, pink: false, seed: 64 }), sc.pour.t0 + 0.1, 0.05);
// knife blade bounces off the joint
fx.addMono(I.bell(2600, 0.1, 3.5, 2.9), sc.knife, 0.16); fx.addMono(I.woodTick(2.8), sc.knife, 0.3);
// floor rises: a soft upward sweep
fx.addMono(I.noiseSweep(0.8, 400, 2200, { q: 1.2, pink: true, seed: 65 }), sc.rise - 0.1, 0.1);
// columns straighten: shimmer
[0, 0.15, 0.3].forEach((d, i) => { const b = I.bell([587, 880, 1175][i], 0.8); fx.addMono(b, sc.straight.t1 - 0.3 + d, 0.08); verb.addMono(b, sc.straight.t1 - 0.3 + d, 0.12); });
// 1687 blast: boom
fx.addMono(I.subBoom(2.0, 70, 28), sc.blast, 0.6); fx.addMono(I.thud(55, 0.2, 51), sc.blast, 0.8); fx.addMono(I.noiseSweep(1.4, 2400, 300, { q: 0.6, pink: true, seed: 66, shape: (x) => Math.exp(-x * 3) * Math.min(1, x * 300) }), sc.blast, 0.35);
// a soft paper swish on each cut
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
// end card: bell + timpani
fx.addMono(I.bell(587, 0.5), sc.endCard, 0.25); verb.addMono(I.bell(587, 0.5), sc.endCard, 0.2);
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
