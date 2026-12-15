// THE SONG: calm electronic bed + a sound for every event in score.js + the Charon voice -> out/music.wav
//   node song.js   (STEMS=1 writes stems, LUFS=-14 masters to a loudness)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, EV, HOUSES, PENTA, m } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pad = bus(), bass = bus(), arp = bus(), sfx = bus(), verb = bus(), dly = bus(), hum = bus();

// ---------- bed: warm pad all through, sub bass + a soft 8th-note pluck arpeggio from the reservoir on ----------
for (const c of sc.chords) {
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1100, attack: 0.8, release: 1.4 }); pad.addStereo(L, R, c.t0, 0.05); }
  if (c.t0 >= 6) bass.addMono(I.bass(c.bass, c.t1 - c.t0 - 0.05, { bright: 0.4 }), c.t0, 0.32);
}
for (let t = 6, k = 0; t < 26; t += BEAT / 2, k++) {
  const c = sc.chordAt(t), notes = c.notes.map((n) => n + 12);
  const x = I.pluck(notes[[0, 2, 1, 3, 2, 1][k % 6]], { decay: 0.14, cutoff: 2600 });
  const g = (t < 13 ? 0.08 : t < 20 ? 0.11 : 0.1) * (k % 2 ? 0.7 : 1);
  arp.addMono(x, t, g, k % 2 ? 0.25 : -0.25); dly.addMono(x, t, g * 0.35);
}
for (let t = 13.2; t < 25.8; t += BEAT / 2) sfx.addMono(I.hat(false, Math.floor(t * 10)), t, 0.025, 0.3);
// last beat: just the pad and the resolving chord
for (const n of ['A3', 'C4', 'E4', 'G4', 'B4']) { const { L, R } = I.padNote(m(n), DURATION - 27.5, { cutoff: 1800, attack: 0.3, release: 2 }); pad.addStereo(L, R, 27.5, 0.05); }

// ---------- a soft sine blip ----------
function blip(midi, { dur = 0.16, bend = 0, gain = 1 } = {}) {
  const n = Math.ceil((dur + 0.05) * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = 440 * Math.pow(2, (midi - 69 + bend * Math.exp(-t * 40)) / 12);
    ph += (2 * Math.PI * f) / SR;
    out[i] = gain * Math.min(1, t / 0.004) * Math.exp(-t / (dur * 0.35)) * (Math.sin(ph) + 0.15 * Math.sin(2 * ph));
  }
  return out;
}
const put = (x, t, g, pan = 0, wet = 0.25) => { sfx.addMono(x, t, g, pan); if (wet) verb.addMono(x, t, g * wet); };

// ---------- beat 1: plotter, lever, pulse, whip ----------
for (let t = EV.title[0]; t < EV.title[0] + EV.title[1]; t += 0.09) put(I.woodTick(2.4), t, 0.05, -0.2, 0);
put(I.woodTick(1.0), EV.leverOpen, 0.45, 0, 0.15); put(I.pop(900, 3), EV.leverOpen + 0.05, 0.25, 0, 0.2);
put(blip(PENTA[5], { dur: 0.3, bend: -5 }), EV.pulse[0], 0.25, 0.2, 0.4);
put(I.noiseSweep(1.0, 1200, 5000, { q: 1.5, pink: true, seed: 2 }), EV.pulse[0], 0.06, 0.2, 0.1);
put(I.noiseSweep(EV.whip[1] - EV.whip[0] + 0.2, 400, 6000, { q: 0.8, pink: true, seed: 3, shape: (x) => Math.sin(Math.PI * x) ** 0.6 }), EV.whip[0], 0.2, 0, 0.1);

// ---------- beat 2: rain drops, stages ----------
for (let i = 0; i < 80; i += 3) { const h = (Math.sin(i * 127.1 + 11 * 311.7) * 43758.5453) % 1, ts = EV.rain[0] + Math.abs(h) * (EV.rain[1] - EV.rain[0] - 0.8); put(blip(PENTA[i % 8] + 12, { dur: 0.08, bend: 6, gain: 0.8 }), ts, 0.07, ((i % 7) - 3) / 4, 0.5); }
put(I.ting(84), EV.stages.screen, 0.14, -0.2, 0.4);
put(I.marimba(PENTA[2], { thock: 0.1 }), EV.stages.settle, 0.2, 0, 0.4);
put(I.marimba(PENTA[4], { thock: 0.1 }), EV.stages.filter, 0.2, 0.2, 0.4);
put(blip(PENTA[7], { dur: 0.25, bend: 3 }), EV.stages.chlorine, 0.18, 0.4, 0.4);
for (const [t0] of [[8.5], [9.2], [10.5], [11.6]]) for (let k = 0; k < 6; k++) put(I.woodTick(2.2 + (k % 3) * 0.15), t0 + k * 0.08, 0.04, 0.35, 0);

// ---------- beat 3: pump hum (amber inductor pulses at 2.2 Hz), rising bus, tower ----------
{
  const t0 = EV.pumpOn, t1 = 20.3, n = Math.ceil((t1 - t0) * SR), x = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; ph += (2 * Math.PI * 55) / SR;
    const am = 0.55 + 0.45 * Math.sin(t * Math.PI * 2 * 2.2), env = Math.min(1, t / 0.2) * Math.min(1, (t1 - t0 - t) / 0.8);
    x[i] = env * am * (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
  }
  hum.addMono(x, t0, 0.22);
  put(I.subBoom(1.2, 70, 35), t0, 0.35, 0, 0);
}
put(I.noiseSweep(2.6, 300, 4200, { q: 2, pink: true, seed: 5, shape: (x) => x ** 1.5 * (1 - x ** 8) }), 14.1, 0.12, 0, 0.15);
[0, 1, 2, 3, 4, 5].forEach((k) => put(blip(PENTA[k + 1], { dur: 0.14 }), 14.3 + k * 0.38, 0.13, -0.3 + k * 0.12, 0.3));
put(I.ting(88), EV.towerFill[0] + 0.2, 0.18, 0.2, 0.5);
for (let t = EV.ruler[0]; t < EV.ruler[0] + 1.5; t += 0.1) put(I.woodTick(2.5), t, 0.035, -0.3, 0);
put(I.marimba(PENTA[5], { thock: 0.1 }), EV.head, 0.2, 0.3, 0.4);

// ---------- beat 4: gravity: falling sweep, branch split, houses light up ----------
put(I.noiseSweep(2.2, 3800, 500, { q: 1.4, pink: true, seed: 7 }), EV.trunkFlow[0][0], 0.1, 0, 0.15);
put(I.pop(1200, 9), EV.branchFlow[0][0], 0.25, -0.5, 0.2); put(I.pop(1350, 10), EV.branchFlow[0][0] + 0.03, 0.25, 0.5, 0.2);
let last = -1;
HOUSES.forEach((h, i) => { if (h.lit - last < 0.07) return; last = h.lit; put(blip(PENTA[i % 8], { dur: 0.1 }), h.lit, 0.09, (h.x - 1800) / 800, 0.35); });

// ---------- beat 5: crash zoom, arrival flash ----------
put(I.noiseSweep(1.0, 600, 7000, { q: 1, pink: true, seed: 8, shape: (x) => x ** 2 }), EV.crash[0], 0.22, 0, 0.1);
put(I.subBoom(1.0, 80, 40), EV.crash[1], 0.3, 0, 0);
put(I.ting(91), EV.flash, 0.22, 0, 0.6);
put(I.bell(m('E6') > 0 ? 440 * Math.pow(2, (m('E6') - 69) / 12) : 1318, 0.6), EV.flash, 0.1, 0.1, 0.6);
for (let t = EV.endCard[0]; t < EV.endCard[0] + EV.endCard[1]; t += 0.09) put(I.woodTick(2.4), t, 0.04, 0.2, 0);

// ---------- voice (Gemini TTS Charon), music ducked under it ----------
const voice = bus();
for (const l of sc.VO) { const x = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += x.L[i] || 0; voice.R[i] += x.R[i] || 0; } }
MIX.duck([pad, bass, arp, sfx, hum], voice, { depth: 0.45 });

// ---------- mix ----------
const stems = { voice, pad, bass, arp, hum, sfx, verb: reverb(verb, { room: 0.82, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { voice: 1.6, pad: 1, bass: 0.8, arp: 1, hum: 1, sfx: 1.4, verb: 0.9, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 1.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
