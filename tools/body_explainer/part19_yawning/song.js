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
const { catch_, breath, stretch, cool, temp, size, womb, family, dogs, next, m } = sc;
const sigh = (t, pan = 0, g = 0.06, d = 1.6) => put(I.noiseSweep(d, 500, 1400, { q: 1, pink: true, seed: 40 + Math.round(t) }), t, g, pan, 0.1);
sigh(catch_.yawn, 0, 0.07, 2.0); put(I.ting(84), catch_.num, 0.15, 0, 0.4); put(I.pop(900, 11), catch_.friend, 0.22, -0.2, 0.1); put(blip(m('E6'), { dur: 0.2 }), catch_.catch2, 0.13, 0.2, 0.3);
put(I.pop(700, 21), breath.jaw, 0.22, 0, 0.1); put(I.noiseSweep(3.0, 300, 1600, { q: 0.9, pink: true, seed: 22 }), breath.lungs, 0.06, 0, 0.1); put(I.ting(86), breath.peak, 0.15, 0, 0.4); put(I.noiseSweep(0.9, 1600, 400, { q: 1, pink: true, seed: 23 }), breath.out, 0.06, 0, 0);
put(I.pop(800, 31), stretch.face, 0.2, -0.2, 0.1); put(I.woodTick(1.7), stretch.throat, 0.2, 0.2, 0.05); put(I.woodTick(1.9), stretch.chest, 0.2, 0, 0.05); put(I.pop(1600, 33), stretch.ear, 0.3, 0.4, 0.1); put(blip(m('G6'), { dur: 0.12, bend: 4 }), stretch.ear + 0.08, 0.12, 0.4, 0.2);
put(I.ting(84), cool.idea, 0.15, 0, 0.4); put(I.noiseSweep(1.6, 2400, 700, { q: 1, pink: true, seed: 41 }), cool.air, 0.06, 0.3, 0); put(I.noiseSweep(1.4, 400, 1200, { q: 1, pink: true, seed: 42 }), cool.blood, 0.05, -0.3, 0);
put(I.pop(800, 51), temp.split, 0.24, 0, 0.1); for (let k = 0; k < 4; k++) put(blip(PENTA[2 + k], { dur: 0.12 }), temp.cool + k * 0.5, 0.12, -0.4, 0.25); put(I.thud(120, 0.05), temp.hot, 0.24, 0.4, 0.1);
size.items.forEach((t, i) => put(I.pop(1400 - i * 260, 60 + i), t, 0.24, -0.3 + i * 0.2, 0.1)); for (let k = 0; k < 4; k++) put(I.woodTick(1.5 + k * 0.1), size.bars + k * 0.12, 0.12, 0.2, 0.05);
put(I.pop(700, 70), womb.show, 0.22, 0, 0.1); put(blip(m('C6'), { dur: 0.25 }), womb.weeks, 0.13, 0, 0.3); womb.yawns.forEach((t, i) => put(I.noiseSweep(1.0, 600, 1200, { q: 1, pink: true, seed: 72 + i }), t, 0.04, 0, 0.1));
[family.a, family.b, family.c].forEach((t, i) => { sigh(t, -0.4 + i * 0.4, 0.05, 1.4); put(blip(PENTA[3 + i], { dur: 0.14 }), t, 0.12, -0.4 + i * 0.4, 0.25); }); put(I.woodTick(1.6), family.stranger, 0.16, 0, 0.05);
put(I.pop(800, 80), dogs.show, 0.22, 0, 0.1); put(I.pop(1000, 81), dogs.chimp, 0.2, 0.3, 0.1); put(I.pop(1200, 82), dogs.chimp + 0.5, 0.2, 0.4, 0.1); sigh(dogs.owner, -0.3, 0.05, 1.4); put(I.noiseSweep(0.9, 900, 1800, { q: 1, pink: true, seed: 83 }), dogs.dog, 0.05, 0.3, 0.1); put(I.ting(88), dogs.dog + 0.9, 0.15, 0.3, 0.4);
put(I.pop(900, 90), next.pop, 0.32, 0, 0.1); for (let k = 0; k < 10; k++) put(I.woodTick(2.0), next.shiver + k * 0.06, 0.06, (k % 2 ? 0.3 : -0.3), 0.03);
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
