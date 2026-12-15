// THE SONG: soft 90 BPM lo-fi bed + a click or blip for every event in score.js -> out/music.wav
//   node song.js   (STEMS=1 writes stems, LUFS=-14 masters to a loudness)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { BEAT, DURATION, clock, SCENES, WIPE, plain, hash, login, rainbow, salt, slow, PENTA } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), sfx = bus(), verb = bus(), dly = bus();

// ---------- the lo-fi bed: keys alone for bar 0, the dusty kit joins on bar 1, last bar keys only ----------
Genre.play('lofi', { clock, from: 0, to: 1, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, drums: false, bassline: false });
const { kicks } = Genre.play('lofi', { clock, from: 1, to: 14, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, gain: 0.85 });
Genre.play('lofi', { clock, from: 14, to: 15, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, drums: false });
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

// ---------- scene 1: plaintext table ----------
put(I.pop(1300, 40), plain.table, 0.3, 0, 0.15);
plain.rows.forEach((r, i) => put(I.woodTick(1.5 + (i % 2) * 0.2), r.t, 0.28, -0.2 + i * 0.12, 0.05));
put(I.noiseSweep(0.5, 4000, 600, { q: 1, pink: true, seed: 11 }), plain.crack - 0.1, 0.12, 0, 0.1);
plain.leak.forEach((t, i) => put(blip(sc.m('E5') - i * 2, { dur: 0.2, bend: -4 }), t, 0.2, 0.4, 0.2));
put(I.pop(600, 31), plain.stamp, 0.45, 0, 0.2);

// ---------- scene 2: hash blender ----------
put(I.woodTick(1.1), hash.drop, 0.35, 0, 0.1);
put(I.noiseSweep(hash.spin1 - hash.spin0, 700, 2500, { q: 2, pink: true, seed: 22 }), hash.spin0, 0.08, 0, 0);
put(I.ting(86), hash.out, 0.2, 0.2, 0.4);
put(blip(sc.m('G4'), { dur: 0.3, bend: 3 }), hash.back, 0.18, -0.2, 0.2);
put(I.pop(700, 33), hash.cross, 0.4, 0, 0.2);

// ---------- scene 3: login ----------
login.typeTicks.forEach((t, i) => put(I.woodTick(1.7 + (i % 3) * 0.15), t, 0.22, -0.2 + i * 0.05, 0));
put(blip(PENTA[2], { bend: 3 }), login.hashed, 0.24, -0.2, 0.2);
put(blip(PENTA[3], { bend: 3 }), login.stored, 0.24, 0.2, 0.2);
put(I.noiseSweep(0.6, 900, 3000, { q: 1.3, pink: true, seed: 33 }), login.compare, 0.05, 0, 0);
put(I.ting(88), login.match, 0.22, 0, 0.4);

// ---------- scene 4: lookup tables ----------
rainbow.hashes.forEach((t, i) => put(I.marimba(PENTA[1 + i], { thock: 0.1 }), t, 0.2, -0.3 + i * 0.3, 0.3));
put(blip(sc.m('A5'), { dur: 0.25, bend: 4 }), rainbow.same, 0.2, 0, 0.3);
put(I.pop(800, 52), rainbow.book, 0.35, 0.2, 0.2);
rainbow.pages.forEach((t, i) => put(I.noiseSweep(0.18, 3000, 1500, { q: 1, pink: true, seed: 40 + i }), t, 0.1, 0.2, 0));
put(I.ting(84), rainbow.found, 0.2, 0.2, 0.4);

// ---------- scene 5: salt ----------
salt.pw.forEach((t, i) => put(I.pop(1500 + i * 150, 44 + i), t, 0.3, i ? 0.4 : -0.4, 0.15));
salt.salt.forEach((t, i) => { for (let k = 0; k < 3; k++) put(I.woodTick(2.4 + k * 0.2), t + k * 0.06, 0.12, i ? 0.4 : -0.4, 0); });
salt.mix.forEach((t, i) => put(I.noiseSweep(0.4, 800, 2600, { q: 1.5, pink: true, seed: 50 + i }), t, 0.06, i ? 0.4 : -0.4, 0));
salt.out.forEach((t, i) => put(blip(PENTA[3 + i * 2], { dur: 0.2 }), t, 0.22, i ? 0.4 : -0.4, 0.3));
put(I.ting(86), salt.diff, 0.2, 0, 0.4);

// ---------- scene 6: slow on purpose ----------
put(I.pop(700, 70), slow.machine, 0.35, 0, 0.15);
slow.turns.forEach((t, i) => { put(I.woodTick(0.8), t, 0.4, 0, 0.2); });
put(blip(sc.m('C5'), { dur: 0.3 }), slow.counter, 0.18, 0, 0.3);
put(blip(sc.m('G4'), { dur: 0.5, bend: -5 }), slow.years, 0.2, 0, 0.3);
put(I.ting(84), slow.cheer, 0.16, 0, 0.5);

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
