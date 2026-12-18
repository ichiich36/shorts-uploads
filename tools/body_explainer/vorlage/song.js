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
const { cut, plug, net, clean, boss, crawl, fill, pull, scar, next, m } = sc;
put(I.noiseSweep(cut.slice1, 2500, 7000, { q: 2, pink: false, seed: 70 }), 0.05, 0.08, 0, 0);
cut.drops.forEach((t, i) => put(blip(PENTA[i], { dur: 0.14, bend: 3 }), t, 0.22, -0.2 + i * 0.2));
cut.layers.forEach((t, i) => put(I.woodTick(1.2 + i * 0.15), t, 0.26, 0, 0.05));
for (let k = 0; k < 20; k++) put(I.woodTick(2.2), cut.count0 + (k / 20) * (cut.count1 - cut.count0), 0.08, 0, 0);
put(I.ting(84), cut.count1, 0.18, 0, 0.4);
put(I.noiseSweep(0.6, 300, 1500, { q: 1, pink: true, seed: 71 }), plug.squeeze, 0.07, 0, 0);
plug.platelets.forEach((t, i) => put(I.pop(1200 + i * 80, 40 + i), t, 0.28, -0.3 + i * 0.08, 0.1));
put(I.ting(88), plug.done, 0.18, 0, 0.4);
net.threads.forEach((t, i) => put(blip(PENTA[i % PENTA.length], { dur: 0.12 }), t, 0.16, -0.4 + (i % 5) * 0.2, 0.2));
put(I.thud(70, 0.08), net.scab, 0.3, 0, 0.1);
clean.arrive.forEach((t, i) => put(I.pop(900 + i * 150, 60 + i), t, 0.3, -0.3 + i * 0.3, 0.15));
clean.gulps.forEach((t, i) => { put(I.pop(700, 80 + i), t, 0.32, 0, 0.1); put(blip(PENTA[i], { dur: 0.14, bend: -3 }), t + 0.05, 0.14, 0, 0.2); });
put(blip(m('G4'), { dur: 0.4, bend: 4 }), clean.macro, 0.2, 0, 0.4);
boss.signals.forEach((t, i) => put(I.noiseSweep(0.5, 800, 2500, { q: 1.2, pink: true, seed: 72 + i }), t, 0.05, -0.4 + i * 0.4, 0));
boss.wake.forEach((t, i) => put(blip(PENTA[3 + i], { dur: 0.2 }), t, 0.24, -0.4 + i * 0.4, 0.3));
put(I.ting(86), boss.done, 0.16, 0, 0.4);
crawl.steps.forEach((t, i) => put(I.woodTick(1 + (i % 4) * 0.12), t, 0.28, i % 2 ? 0.3 : -0.3, 0.1));
put(I.ting(88), crawl.closed, 0.2, 0, 0.5);
fill.fibres.forEach((t, i) => put(I.woodTick(1.6 + (i % 3) * 0.1), t, 0.18, -0.3 + (i % 4) * 0.2, 0));
fill.sprouts.forEach((t, i) => put(blip(PENTA[4 + i], { dur: 0.25, bend: 2 }), t, 0.2, 0, 0.3));
put(I.ting(84), fill.pink, 0.16, 0, 0.4);
pull.tugs.forEach((t, i) => { put(I.thud(80 + i * 10, 0.06), t, 0.34, 0, 0.1); put(blip(PENTA[i + 1], { dur: 0.2 }), t + 0.05, 0.14, 0, 0.3); });
put(I.ting(88), pull.done, 0.18, 0, 0.4);
scar.pts.forEach((t, i) => put(blip(PENTA[i * 2 % PENTA.length], { dur: 0.2 }), t, 0.22, -0.3 + i * 0.2, 0.3));
put(I.noiseSweep(0.5, 600, 3000, { q: 1, pink: true, seed: 80 }), scar.ceiling, 0.05, 0, 0);
put(blip(m('C5'), { dur: 0.3 }), scar.stamp, 0.2, 0, 0.3);
next.pop.forEach((t, i) => put(I.pop(900 + i * 200, 90 + i), t, 0.32, i ? 0.3 : -0.3, 0.1));
next.drops.forEach((t, i) => put(blip(PENTA[5 + (i % 3)], { dur: 0.12, bend: -2 }), t, 0.14, i % 2 ? 0.3 : -0.3, 0.3));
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
