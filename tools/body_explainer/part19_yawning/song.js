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
const { hic, dome, spasm, snap, loop, trig, womb, record, why, next, m } = sc;
const hicSfx = (t, pan = 0, g = 0.26) => { put(I.pop(1300, 11 + Math.round(t * 10)), t, g, pan, 0.1); put(I.thud(140, 0.04), t, g * 0.8, pan, 0.05); };
hic.jerks.forEach((t, i) => hicSfx(t, i % 2 ? 0.3 : -0.3));
put(blip(m('E6'), { dur: 0.2 }), hic.twitch, 0.13, 0, 0.3); put(I.ting(84), hic.num, 0.16, 0, 0.4);
put(I.noiseSweep(1.2, 400, 2400, { q: 1, pink: true, seed: 92 }), dome.show - 0.4, 0.07, 0, 0.1);
put(I.pop(800, 22), dome.name, 0.22, 0.2, 0.1); put(blip(m('G5'), { dur: 0.2, bend: 3 }), dome.dome, 0.14, 0, 0.2);
put(I.noiseSweep(1.4, 2400, 500, { q: 1, pink: true, seed: 93 }), dome.pull, 0.06, 0, 0); put(I.ting(86), dome.breathe, 0.16, 0, 0.4);
hicSfx(spasm.jerk, 0, 0.3); put(I.noiseSweep(0.8, 300, 3200, { q: 0.9, pink: true, seed: 94 }), spasm.gulp, 0.09, 0, 0.1);
put(I.woodTick(1.8), spasm.fast, 0.22, 0.2, 0.05); hicSfx(spasm.jerk2, 0.2, 0.28);
for (let k = 0; k < 6; k++) put(I.woodTick(1.6 + k * 0.05), snap.timer + k * 0.08, 0.1, -0.4 + k * 0.15, 0.05);
put(I.pop(900, 31), snap.cords, 0.2, 0, 0.1); put(I.thud(120, 0.05), snap.slam, 0.32, 0, 0.1);
hicSfx(snap.hic, -0.2, 0.3); hicSfx(snap.hic2, 0.2, 0.26);
put(I.pop(700, 40), loop.show, 0.22, -0.2, 0.1); put(I.noiseSweep(1.4, 500, 2600, { q: 1, pink: true, seed: 95 }), loop.up, 0.06, 0, 0);
put(blip(m('E6'), { dur: 0.15 }), loop.stem, 0.15, 0.3, 0.2); put(I.noiseSweep(1.2, 2600, 500, { q: 1, pink: true, seed: 96 }), loop.back, 0.06, 0, 0); put(I.ting(88), loop.back + 1.2, 0.16, 0, 0.4);
trig.items.forEach((t, i) => { put(I.pop(800 + i * 120, 50 + i), t, 0.24, -0.3 + i * 0.2, 0.1); put(blip(PENTA[2 + i], { dur: 0.14 }), t + 0.1, 0.13, -0.3 + i * 0.2, 0.25); });
put(I.noiseSweep(0.6, 800, 3000, { q: 1, pink: true, seed: 97 }), trig.items[2] + 0.2, 0.06, -0.2, 0);
put(I.pop(700, 60), womb.show, 0.22, 0, 0.1); put(blip(m('C6'), { dur: 0.25 }), womb.birth, 0.13, 0, 0.3);
put(I.noiseSweep(0.9, 1500, 600, { q: 1, pink: true, seed: 98 }), womb.screen, 0.05, 0, 0);
womb.jerks.forEach((t, i) => put(I.pop(1500, 62 + i), t, 0.16, i % 2 ? 0.2 : -0.2, 0.1));
for (let k = 0; k < 8; k++) put(I.woodTick(1.9), record.watch + k * 0.25, 0.09, 0, 0.05);
put(I.ting(84), record.min, 0.15, -0.2, 0.4); put(I.pop(900, 70), record.man, 0.24, 0.2, 0.1);
for (let k = 0; k < 8; k++) put(I.woodTick(1.5 + k * 0.05), record.years - 0.9 + k * 0.11, 0.1, 0.2, 0.05); put(I.thud(110, 0.05), record.years, 0.26, 0.2, 0.1);
why.q && [0, 1, 2, 3, 4].forEach((i) => put(blip(PENTA[1 + i], { dur: 0.12, bend: 3 }), why.q + i * 0.12, 0.12, -0.4 + i * 0.2, 0.25));
put(I.pop(800, 80), why.deb, 0.2, 0, 0.1); put(I.noiseSweep(1.0, 500, 2000, { q: 1, pink: true, seed: 99 }), why.left, 0.05, 0, 0);
put(blip(m('A5'), { dur: 0.25 }), why.anc, 0.14, 0.2, 0.3);
put(I.pop(900, 90), next.pop, 0.32, 0, 0.1); put(I.noiseSweep(1.4, 400, 1600, { q: 1, pink: true, seed: 100 }), next.yawn, 0.05, 0, 0.1);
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
