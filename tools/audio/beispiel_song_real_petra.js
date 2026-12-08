// THE SOUND (Ep 08 Petra) — music bed + effects from score.js, the Kokoro voice (vo/vo.wav) on top, music ducked under it.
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
const pluck = bus(), str = bus(), pad = bus(), drum = bus(), fx = bus(), verb = bus(), dly = bus();
const bars = Math.ceil((DURATION - 0.3) / (4 * BEAT));

// ---------- music bed: echte Musik aus der Bibliothek (tools/audio/music) ----------
const A = require(process.env.SFXLIB || '../../audio/sfxlib');
const IR = A.realInstruments(I);
{ const bed = A.music('middle_east', DURATION, { k: 1 }); pad.addStereo(bed.L, bed.R, 0, 0.5); }
// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { fx.addMono(IR.thwack(), t, big ? 0.4 : 0.35); fx.addMono(A.sfx('impact/stone'), t, 0.45); if (big) fx.addMono(IR.subBoom(1.2, 55, 30), t, 0.3); };
const clink = (t, k = 1) => { fx.addMono(IR.thud(170, 0.04, Math.round(t * 10)), t, 0.45 * k); fx.addMono(IR.bell(2400, 0.08, 3.2, 2.8), t, 0.08 * k); fx.addMono(IR.woodTick(2.8), t, 0.22 * k); };
stamp(sc.stampNever); stamp(sc.stampCarved, true);
stamp(sc.stampYears); stamp(sc.stampJordan);
for (const t of [sc.xCrane, sc.xScaff]) { fx.addMono(IR.thwack(), t, 0.3); fx.addMono(IR.woodTick(1.2), t, 0.25); }
for (const t of sc.chiselHits) clink(t);
for (const t of sc.stepHits) clink(t, 0.9);
stamp(sc.topT); stamp(sc.downT);
for (const t of sc.chipHits) { clink(t, 0.8); fx.addMono(IR.noiseSweep(0.5, 2500, 500, { q: 0.6, pink: true, seed: Math.round(t * 10) }), t + 0.05, 0.08); }
stamp(sc.belowT);
fx.addMono(IR.thwack(), sc.snapT, 0.45); fx.addMono(IR.woodTick(1.0), sc.snapT, 0.4); fx.addMono(IR.thud(80, 0.15, 61), sc.snapT, 0.6); fx.addMono(IR.noiseSweep(0.3, 3000, 800, { q: 0.8, pink: true, seed: 62 }), sc.snapT, 0.2); fx.addMono(IR.thud(60, 0.2, 63), sc.snapT + 0.45, 0.6);
fx.addMono(IR.thwack(), sc.glueT + 0.3, 0.35); fx.addMono(IR.bell(220, 0.3, 1.5, 1.2), sc.glueT + 0.3, 0.1);
stamp(sc.stamp40, true); for (let i = 0; i < 12; i += 3) fx.addMono(IR.woodTick(1.5 + i * 0.08), sc.stamp12 + i * 0.05, 0.12); fx.addMono(IR.thwack(), sc.stamp12, 0.3);
stamp(sc.waterT); { const bl = IR.bell(1760, 0.5, 2.0, 1.8); fx.addMono(bl, sc.stamp6, 0.12); verb.addMono(bl, sc.stamp6, 0.1); } fx.addMono(IR.thwack(), sc.stamp6, 0.3);
stamp(sc.chanT); stamp(sc.pipeT);
for (const t of sc.pipeHits) { fx.addMono(IR.thud(200, 0.05, Math.round(t * 10)), t, 0.45); fx.addMono(IR.woodTick(1.8), t, 0.25); }
fx.addMono(IR.noiseSweep(1.6, 1400, 900, { q: 1.4, pink: true, seed: 71 }), sc.flowT, 0.12);
stamp(sc.damT);
fx.addMono(IR.noiseSweep(2.4, 400, 1600, { q: 0.5, pink: true, seed: 72, shape: (x) => Math.min(1, x * 3) * Math.exp(-x * 0.8) }), sc.floodT - 0.4, 0.4); fx.addMono(IR.subBoom(1.2, 50, 30), sc.floodT, 0.4); fx.addMono(IR.thwack(), sc.floodT, 0.3);
stamp(sc.stamp20k, true);
[0, 0.1, 0.2].forEach((d, i) => { const bl = IR.bell([880, 1109, 1319][i], 0.7); verb.addMono(bl, sc.urnT + d, 0.1); }); fx.addMono(IR.thwack(), sc.urnT, 0.25);
for (const t of sc.shotHits) { fx.addMono(IR.thwack(), t, 0.5); fx.addMono(IR.noiseSweep(0.35, 3500, 300, { q: 0.5, seed: Math.round(t * 10), shape: (x) => Math.min(1, x * 2000) * Math.exp(-x * 14) }), t, 0.5); fx.addMono(IR.woodTick(2.6), t + 0.02, 0.3); }
for (const s of sc.shots.slice(1)) fx.addMono(IR.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
{ const g = A.sfx('ui/success'); fx.addMono(g, sc.endCard, 0.3); verb.addMono(g, sc.endCard, 0.15); }
fx.addMono(A.sfx('boom'), sc.endCard, 0.4);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });

const music = [pluck, str, pad, drum];
MIX.duck(music, voice, { depth: 0.55 });
const stems = { pluck, str, pad, drum, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { pluck: 0.75, str: 1.8, pad: 1.4, drum: 0.5, fx: 0.8, voice: 1.8, verb: 1, dly: 0.8 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, process.env.OUT || 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
