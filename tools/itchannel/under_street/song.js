// THE SONG: gentle 84 BPM editorial bed (pad, soft keys, light brush kit) + a sound per event + Charon voice -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, EV, PENTA, m } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pad = bus(), keys = bus(), bass = bus(), kit = bus(), sfx = bus(), verb = bus(), dly = bus();

for (const c of sc.chords) {
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1300, attack: 0.7, release: 1.3 }); pad.addStereo(L, R, c.t0, 0.04); }
  if (c.t0 >= EV.split[0]) bass.addMono(I.bass(c.bass, c.t1 - c.t0 - 0.05, { bright: 0.35 }), c.t0, 0.3);
  // soft keys: chord tones on beats 1 and 3, a little melody on the &s
  if (c.t0 >= 2.5 && c.t0 < 27) for (let b = 0; b < 4; b++) {
    const t = c.t0 + b * BEAT;
    if (b % 2 === 0) for (const n of c.notes) keys.addMono(I.epiano(n + 12, 0.9), t, 0.035, 0);
    const x = I.marimba(c.notes[(b + c.bar) % 4] + 24, { decay: 0.3, thock: 0.05 }); keys.addMono(x, t + BEAT / 2, 0.05, b % 2 ? 0.3 : -0.3); dly.addMono(x, t + BEAT / 2, 0.02);
  }
}
for (let t = EV.split[1]; t < 26.5; t += BEAT) { const b = Math.round(t / BEAT) % 4; if (b % 2 === 0) kit.addMono(I.kick({ punch: 0.4 }), t, 0.18); else kit.addMono(I.snare ? I.snare({ tone: 0.3 }) : I.rim(), t, 0.06); kit.addMono(I.shaker ? I.shaker() : I.hat(false, 3), t + BEAT / 2, 0.04, 0.3); }
for (const n of ['D4', 'F#4', 'A4', 'C#5', 'E5']) { const { L, R } = I.padNote(m(n), DURATION - 27, { cutoff: 1800, attack: 0.4, release: 2 }); pad.addStereo(L, R, 27, 0.045); }

const put = (x, t, g, pan = 0, wet = 0.25) => { sfx.addMono(x, t, g, pan); if (wet) verb.addMono(x, t, g * wet); };
// pen scratches as the title and notes write in
const scribble = (t0, dur, pan) => { if (I.scribble) put(I.scribble(dur), t0, 0.12, pan, 0); };
scribble(EV.title[0], EV.title[1], -0.2);
for (const [k, f] of Object.entries(EV.focus)) { scribble(f[0] + 0.25, 0.8, -0.4); put(I.marimba(PENTA[{ street: 4, sand: 3, sewer: 2, tube: 1, clay: 0 }[k]], { thock: 0.15 }), f[0], 0.22, -0.3, 0.35); }
scribble(EV.caption, 1.0, -0.2);
// the block lifts (soft rising air) and the strata separate (three wooden knocks)
put(I.noiseSweep(EV.lift[1] - EV.lift[0], 300, 2200, { q: 1, pink: true, seed: 4 }), EV.lift[0], 0.1, 0, 0.2);
put(I.subBoom(1.0, 60, 40), EV.lift[0] + 0.1, 0.15, 0, 0);
[0, 0.35, 0.7, 1.05].forEach((d, i) => put(I.woodTick(0.7 + i * 0.12), EV.split[0] + 0.4 + d, 0.3, -0.2 + i * 0.13, 0.2));
// sewer trickle, train rumble + horn-ish chime, clay thud
put(I.noiseSweep(4.5, 600, 900, { q: 3, pink: true, seed: 9, shape: (x) => Math.min(1, x * 4, (1 - x) * 4) }), EV.focus.sewer[0] + 0.5, 0.05, 0.3, 0.3);
{ const [t0] = EV.train; put(I.noiseSweep(2.4, 80, 500, { q: 0.7, pink: true, seed: 12, shape: (x) => x ** 2 * (1 - x ** 6) }), t0, 0.35, 0.3, 0.1); put(I.subBoom(1.6, 55, 35), t0 + 1.4, 0.25, 0.2, 0); put(I.ting(84), t0 + 1.9, 0.12, 0.3, 0.5); }
put(I.thud ? I.thud() : I.subBoom(0.6, 70, 40), EV.focus.clay[0] + 0.2, 0.25, 0, 0.2);
// belisha beacon blink, very quiet, during the intro
for (let t = 0.0; t < 3.5; t += 1 / 0.7) put(I.woodTick(2.6), t, 0.04, 0.4, 0);

const voice = bus();
for (const l of sc.VO) { const x = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += x.L[i] || 0; voice.R[i] += x.R[i] || 0; } }
MIX.duck([pad, keys, bass, kit, sfx], voice, { depth: 0.45 });

const stems = { voice, pad, keys, bass, kit, sfx, verb: reverb(verb, { room: 0.8, damp: 0.45 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { voice: 1.6, pad: 1, keys: 1, bass: 0.8, kit: 0.8, sfx: 1.3, verb: 0.9, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
