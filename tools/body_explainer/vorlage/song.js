// THE SONG: soft 90 BPM lo-fi bed + a click or blip for every event in score.js -> out/music.wav
//   node song.js   (STEMS=1 writes stems, LUFS=-14 masters to a loudness)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { BEAT, DURATION, clock, SCENES, WIPE, PENTA } = sc;

const N = Math.ceil(DURATION * SR);
const BARS = Math.round(DURATION / (4 * BEAT));
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), sfx = bus(), verb = bus(), dly = bus();

// ---------- the lo-fi bed: keys alone for bar 0, the dusty kit joins on bar 1, last bar keys only ----------
Genre.play('lofi', { clock, from: 0, to: 1, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, drums: false, bassline: false });
const { kicks } = Genre.play('lofi', { clock, from: 1, to: BARS - 1, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, gain: 0.85 });
Genre.play('lofi', { clock, from: BARS - 1, to: BARS, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, drums: false });
// a warm pad underneath, very quiet
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 900, attack: 0.6, release: 1.2 }); pad.addStereo(L, R, c.t0, 0.035); }

// ---------- a soft sine "blip" (no samples: a tiny synth voice) ----------
function blip(midi, { dur = 0.16, bend = 0, gain = 1 } = {}) {
  const n = Math.ceil((dur + 0.05) * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 440 * Math.pow(2, (midi - 69 + bend * Math.exp(-t * 40)) / 12);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / (dur * 0.35));
    out[i] = gain * env * (Math.sin(ph) + 0.15 * Math.sin(2 * ph));
  }
  return out;
}
const put = (x, t, g, pan = 0, wet = 0.25) => { sfx.addMono(x, t, g, pan); if (wet) verb.addMono(x, t, g * wet); };

// ---------- transitions ----------
for (const s of SCENES) {
  if (s.in === 'wipe') put(I.noiseSweep(WIPE + 0.1, 600, 5000, { q: 0.8, pink: true, seed: 30 + s.i }), s.t0 - WIPE / 2 - 0.05, 0.16, 0, 0.1);
  if (s.in === 'cut') put(I.woodTick(0.8), s.t0, 0.5, 0, 0.1);
}

// ---------- scene sounds (each one is an event in score.js) ----------
const { cold, bump, pili, auto, why, fur, big, song, left, next, m } = sc;
put(I.noiseSweep(2.2, 600, 2400, { q: 1, pink: true, seed: 93 }), 0.0, 0.07, -0.3, 0);
for (let k = 0; k < 10; k++) put(I.woodTick(1.6 + k * 0.05), cold.pull + k * 0.06, 0.1, -0.5 + k * 0.1, 0.05);
put(I.ting(84), cold.done, 0.16, 0, 0.4); put(blip(m('E6'), { dur: 0.2 }), cold.note, 0.13, 0, 0.3);
put(I.noiseSweep(0.8, 300, 3200, { q: 0.9, pink: true, seed: 92 }), 1.0, 0.09, 0, 0.1); // camera dives into the skin
put(I.pop(800, 22), bump.show, 0.26, 0, 0.1); put(I.woodTick(1.8), bump.tight, 0.24, -0.2, 0.05);
put(blip(m('G5'), { dur: 0.15, bend: 3 }), bump.stand, 0.15, 0.1, 0.2); put(I.pop(1100, 30), bump.bulge, 0.24, 0.2, 0.1); put(I.ting(86), bump.note, 0.16, 0, 0.4);
pili.parts.forEach((t, i) => put(I.woodTick(1.2 + i * 0.15), t, 0.26, -0.3 + i * 0.15, 0.05));
put(I.noiseSweep(1.4, 500, 2600, { q: 1, pink: true, seed: 94 }), pili.trace, 0.05, 0, 0); put(I.ting(86), pili.trace + 1.4, 0.14, 0.1, 0.3);
put(I.pop(700, 40), auto.brain, 0.26, -0.2, 0.1); put(I.thud(110, 0.05), auto.no, 0.28, 0, 0.1);
put(I.noiseSweep(1.4, 400, 2500, { q: 1, pink: true, seed: 95 }), auto.fire, 0.06, 0, 0); put(blip(m('E6'), { dur: 0.15 }), auto.hairs, 0.15, 0.3, 0.2); put(I.ting(88), auto.note, 0.16, 0, 0.4);
why.rows.forEach((t, i) => put(blip(PENTA[2 + i], { dur: 0.14 }), t, 0.15, -0.4 + i * 0.25, 0.25)); put(I.ting(84), why.note, 0.16, 0, 0.4);
put(I.pop(800, 50), fur.flat, 0.24, 0, 0.1); put(I.noiseSweep(0.8, 500, 2200, { q: 1, pink: true, seed: 96 }), fur.rise, 0.06, 0, 0);
put(blip(m('C6'), { dur: 0.12 }), fur.air, 0.14, 0.2, 0.2); put(I.ting(86), fur.warm, 0.16, 0, 0.4);
put(I.pop(900, 60), big.cat, 0.24, -0.2, 0.1); put(I.noiseSweep(0.5, 800, 3000, { q: 1, pink: true, seed: 97 }), big.puff, 0.07, -0.2, 0);
put(I.pop(1000, 61), big.porc, 0.24, 0.2, 0.1); for (let k = 0; k < 6; k++) put(I.woodTick(1.9), big.quills + k * 0.07, 0.12, 0.3, 0.05); put(I.ting(84), big.note, 0.16, 0, 0.4);
put(I.pop(1100, 70), song.phone, 0.24, 0, 0.1); for (let k = 0; k < 4; k++) put(blip(PENTA[k + 1], { dur: 0.2 }), song.notes + k * 0.45, 0.14, -0.3 + k * 0.2, 0.3);
put(I.noiseSweep(0.9, 1500, 5000, { q: 1, pink: true, seed: 98 }), song.chills, 0.06, 0, 0); put(I.ting(88), song.rise, 0.16, 0, 0.4); put(I.woodTick(1.6), song.note, 0.18, 0, 0.1);
put(I.pop(700, 80), left.ape, 0.24, -0.3, 0.1); put(I.noiseSweep(1.0, 2000, 500, { q: 1, pink: true, seed: 99 }), left.lose, 0.05, 0, 0);
put(I.pop(900, 81), left.human, 0.24, 0.3, 0.1); put(blip(m('A5'), { dur: 0.25 }), left.bumps, 0.14, 0.2, 0.3); put(I.ting(84), left.note, 0.16, 0, 0.4);
put(I.pop(900, 90), next.pop, 0.32, 0, 0.1);
next.dots.forEach((t, i) => put(blip(PENTA[3 + (i % 5)], { dur: 0.12, bend: 4 }), t, 0.14, -0.4 + i * 0.2, 0.3));
put(I.ting(84), next.follow, 0.18, 0, 0.5);

// ---------- voiceover (female, Gemini TTS Zephyr) with the music ducked under it ----------
const voice = bus();
for (const l of sc.VO) { const x = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += x.L[i] || 0; voice.R[i] += x.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.7 }); // v2: music ~10 dB under the voice, clicks stay crisp

// ---------- mix ----------
const stems = { voice, drums, bass, pad, keys, sfx, verb: reverb(verb, { room: 0.8, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { voice: 1.6, drums: 0.75, bass: 0.55, pad: 1, keys: 1.1, sfx: 1.4, verb: 0.9, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
Genre.fx('lofi', mix, { kicks, buses: [pad, keys] });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
