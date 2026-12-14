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
const { splinter, alarm, responders, eaters, poster, nodeS, anti, tag, memory, next, m } = sc;
put(I.thud(90, 0.06), splinter.poke, 0.35, 0, 0.1);
put(I.pop(1300, 41), splinter.germs, 0.3, 0, 0.1);
splinter.doubles.forEach((t, i) => put(blip(PENTA[i % PENTA.length], { bend: 2 }), t, 0.24, -0.3 + i * 0.12));
alarm.rings.forEach((t, i) => put(I.ting(86 - i * 2), t, 0.16, 0, 0.4));
put(I.noiseSweep(alarm.widen1 - alarm.widen0, 400, 2000, { q: 1, pink: true, seed: 71 }), alarm.widen0, 0.06, 0, 0);
alarm.words.forEach((t, i) => put(blip(PENTA[2 + i], { dur: 0.2 }), t, 0.24, [-0.3, 0, 0.3][i]));
responders.squeeze.forEach((t, i) => put(I.pop(900 + i * 150, 60 + i), t, 0.3, -0.3 + i * 0.2, 0.15));
put(I.ting(84), responders.arrive, 0.16, 0, 0.4);
eaters.gulps.forEach((t, i) => { put(I.pop(700 + i * 60, 80 + i), t, 0.32, -0.2 + i * 0.08, 0.1); put(blip(PENTA[i % 5], { dur: 0.14, bend: -3 }), t + 0.05, 0.14, 0, 0.2); });
put(blip(m('G4'), { dur: 0.4, bend: 4 }), eaters.digest, 0.2, 0, 0.4);
put(blip(m('E5'), { dur: 0.3 }), poster.show, 0.22, 0, 0.3);
put(I.noiseSweep(poster.go1 - poster.go0, 800, 2500, { q: 1.2, pink: true, seed: 72 }), poster.go0, 0.05, 0, 0);
put(I.ting(88), poster.arrive, 0.18, 0, 0.4);
nodeS.scans.forEach((t, i) => put(I.woodTick(1.4 + (i % 3) * 0.15), t, 0.24, -0.35 + i * 0.1, 0));
put(I.ting(84), nodeS.match, 0.2, 0, 0.5);
nodeS.clones.forEach((t, i) => put(blip(PENTA[3 + i], { dur: 0.18 }), t, 0.22, 0, 0.3));
anti.ticks.forEach((t, i) => put(I.woodTick(2 + (i % 4) * 0.1), t, 0.14, -0.4 + (i % 5) * 0.2, 0));
tag.sticks.forEach((t, i) => put(I.pop(1600 + i * 100, 90 + i), t, 0.26, -0.3 + i * 0.12, 0.1));
tag.catches.forEach((t, i) => { put(I.pop(700, 95 + i), t, 0.32, 0, 0.1); put(blip(PENTA[4 + i], { dur: 0.2 }), t + 0.05, 0.16, 0, 0.3); });
put(blip(m('C5'), { dur: 0.3 }), memory.save, 0.22, 0, 0.3);
put(I.ting(88), memory.big, 0.2, 0, 0.4);
next.bricks.forEach((t, i) => put(I.woodTick(1 + (i % 4) * 0.12), t, 0.28, -0.3 + (i % 4) * 0.2, 0.1));
put(I.ting(84), next.follow, 0.18, 0, 0.5);

// ---------- voiceover (male, Gemini TTS) with the music ducked under it ----------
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
