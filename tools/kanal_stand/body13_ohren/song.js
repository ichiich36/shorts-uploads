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
const { clap, wave, drum, bones, boost, snail, piano, hairs, brain, next, m } = sc;
clap.claps.forEach((t, i) => { put(I.thud(160, 0.04), t, 0.32, 0, 0.2); put(I.pop(2400, 20 + i), t, 0.3, 0, 0.3); });
for (let k = 0; k < 20; k++) put(I.woodTick(1.4 + k * 0.05), clap.count0 + (k / 20) * (clap.count1 - clap.count0), 0.08, 0, 0);
put(I.ting(84), clap.count1, 0.18, 0, 0.4);
put(blip(m('C6'), { dur: 0.2 }), clap.atom, 0.14, 0, 0.3);
wave.bumps.forEach((t, i) => put(I.woodTick(1 + i * 0.1), t, 0.22, -0.5 + i * 0.25, 0.1));
put(I.noiseSweep(0.6, 400, 3000, { q: 1, pink: true, seed: 90 }), wave.enter, 0.08, 0.4, 0);
put(blip(m('E5'), { dur: 0.2 }), wave.canal, 0.16, 0, 0.3);
drum.labels.forEach((t, i) => put(I.woodTick(1.2 + i * 0.15), t, 0.26, 0, 0.05));
put(I.thud(90, 0.06), drum.hit, 0.3, 0, 0.1);
drum.wobble.forEach((t, i) => put(blip(PENTA[i], { dur: 0.14, bend: 2 }), t, 0.16, 0, 0.2));
bones.pop.forEach((t, i) => put(I.pop(900 + i * 200, 60 + i), t, 0.3, -0.4 + i * 0.4, 0.1));
bones.shake.forEach((t, i) => put(I.woodTick(1.6 + i * 0.2), t, 0.3, -0.4 + i * 0.4, 0.1));
put(I.ting(88), bones.small, 0.18, 0, 0.4);
put(I.pop(700, 70), boost.big, 0.3, -0.3, 0.1); put(I.pop(1500, 71), boost.small, 0.3, 0.3, 0.1);
put(I.noiseSweep(0.5, 500, 2500, { q: 1, pink: true, seed: 91 }), boost.push, 0.07, 0, 0);
for (let k = 0; k < 12; k++) put(blip(PENTA[k % PENTA.length], { dur: 0.08 }), boost.gauge0 + (k / 12) * (boost.gauge1 - boost.gauge0), 0.1, 0, 0.1);
put(I.ting(86), boost.gauge1, 0.18, 0, 0.4);
put(I.pop(800, 72), snail.show, 0.3, 0, 0.2);
snail.pumps.forEach((t, i) => put(I.thud(70 + i * 8, 0.06), t, 0.28, -0.3, 0.1));
put(I.ting(84), snail.label, 0.16, 0, 0.4);
[m('C7'), m('C6'), m('G4')].forEach((n, i) => put(blip(n, { dur: 0.5 }), piano.tones[i], 0.2, -0.5 + i * 0.5, 0.3));
put(I.ting(88), piano.keys, 0.16, 0, 0.4);
hairs.bends.forEach((t, i) => put(blip(PENTA[2 + i], { dur: 0.14, bend: 2 }), t, 0.2, -0.4 + i * 0.25, 0.2));
put(I.noiseSweep(0.8, 200, 4000, { q: 1, pink: true, seed: 92 }), hairs.concert, 0.1, -0.4, 0);
put(blip(m('E7'), { dur: 1.2 }), hairs.ring, 0.05, 0, 0.3);
brain.pulses.forEach((t, i) => put(blip(PENTA[i], { dur: 0.12 }), t, 0.18, -0.3 + i * 0.15, 0.2));
put(I.ting(84), brain.lit, 0.2, 0, 0.5);
next.pop.forEach((t, i) => put(I.pop(900, 90 + i), t, 0.32, 0, 0.1));
next.drops.forEach((t, i) => put(blip(PENTA[5 + (i % 3)], { dur: 0.12, bend: -2 }), t, 0.14, i % 2 ? 0.3 : -0.3, 0.3));
put(I.ting(84), next.follow, 0.18, 0, 0.5);

// ---------- voiceover (female, Gemini TTS Zephyr) with the music ducked under it ----------
const voice = bus();
for (const l of sc.VO) { const x = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += x.L[i] || 0; voice.R[i] += x.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys, sfx], voice, { depth: 0.45 });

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
