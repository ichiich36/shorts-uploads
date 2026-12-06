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
const pluck = bus(), pad = bus(), drum = bus(), fx = bus(), verb = bus(), dly = bus();
const bars = Math.ceil((DURATION - 0.3) / (4 * BEAT));

// D minor pentatonic world: Dm | Bb | F | C, two bars each
const PROG = [['Dm', 'D3', ['A3', 'D4', 'F4']], ['Bb', 'Bb2', ['Bb3', 'D4', 'F4']], ['F', 'F2', ['A3', 'C4', 'F4']], ['C', 'C3', ['G3', 'C4', 'E4']]];
const PENTA = ['D', 'F', 'G', 'A', 'C'];
const rnd = U.mulberry32(303);
for (let b = 0; b < bars; b++) {
  const [, root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 1100, attack: 0.8, release: 1.4 }); pad.addStereo(p.L, p.R, t0, 0.07); }
  // soft "taiko" pulse on 1 and the and-of-3
  drum.addMono(I.tom(m(root) > 50 ? 70 : 62, 0.35, b), t0, 0.5);
  drum.addMono(I.tom(92, 0.18, b + 9), t0 + 2.5 * BEAT, 0.22);
  if (b % 4 === 3) drum.addMono(I.woodTick(1.2), t0 + 3.5 * BEAT, 0.25);
  // guzheng-like plucked line: pentatonic, sparse 8ths
  for (let s = 0; s < 8; s++) {
    if (rnd() < (s % 2 ? 0.25 : 0.55)) {
      const oct = rnd() < 0.3 ? 5 : 4;
      const midi = m(PENTA[Math.floor(rnd() * 5)] + oct);
      const g = I.guitar(midi, 0.9, { bright: 0.8, sustain: 0.996, seed: b * 8 + s });
      pluck.addMono(g, t0 + s * BEAT / 2, 0.32, (rnd() - 0.5) * 0.6);
      dly.addMono(g, t0 + s * BEAT / 2, 0.08);
    }
  }
}

// ---------- effects, each tied to an event in the score ----------
for (const t of sc.ramHits) { fx.addMono(I.thud(70, 0.1, Math.round(t * 10)), t, 0.75); fx.addMono(I.woodTick(0.7), t, 0.18); }
fx.addMono(I.noiseSweep(0.55, 900, 2600, { q: 1.4, pink: true }), sc.toss.t0, 0.2);
fx.addMono(I.thud(110, 0.08, 5), sc.toss.land, 0.85); fx.addMono(I.woodTick(1.6), sc.toss.land, 0.35);
for (const t of [sc.stampQin, sc.stampMing]) { fx.addMono(I.thwack(), t, 0.4); fx.addMono(I.tom(60, 0.4, 3), t, 0.6); verb.addMono(I.tom(60, 0.4, 3), t, 0.3); }
sc.fires.forEach((t, i) => { fx.addMono(I.noiseSweep(0.7, 300, 1800, { q: 0.8, pink: true, shape: (x) => Math.exp(-x * 4) * Math.min(1, x * 400), seed: 40 + i }), t, 0.45 - i * 0.05, (i - 2) * 0.25); fx.addMono(I.thud(80, 0.06, i), t, 0.5); });
// a soft paper swish on each cut, so the picture changes are felt
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
// end card: bell + low drum
fx.addMono(I.bell(m('D5') ? 587 : 587, 0.5), sc.endCard, 0.25); verb.addMono(I.bell(587, 0.5), sc.endCard, 0.2);
drum.addMono(I.timpani(m('D2')), sc.endCard, 0.5);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo.wav'), { at: 0, length: DURATION });

const music = [pluck, pad, drum];
MIX.duck(music, voice, { depth: 0.55 });
const stems = { pluck, pad, drum, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { pluck: 0.9, pad: 1.4, drum: 0.5, fx: 0.6, voice: 1.0, verb: 1, dly: 0.8 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
