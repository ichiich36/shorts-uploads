// THE SOUND (Ep 09 Notre-Dame) — music bed + effects from score.js, the Gemini voice (vo/vo.wav) on top, music ducked under it.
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

// ---------- music bed: real music (tools/audio/music) ----------
const A = require(process.env.SFXLIB || '../../audio/sfxlib');
const IR = A.realInstruments(I);
{ const bed = A.music('documentary', DURATION, { k: 1 }); pad.addStereo(bed.L, bed.R, 0, 0.5); }
// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { fx.addMono(IR.thwack(), t, big ? 0.4 : 0.35); fx.addMono(A.sfx('impact/stone'), t, 0.4); if (big) fx.addMono(IR.subBoom(1.2, 55, 30), t, 0.3); };
const chisel = (t, k = 1) => { fx.addMono(A.sfx('chisel'), t, 0.5 * k); fx.addMono(IR.woodTick(2.8), t, 0.15 * k); };
const thud = (t, k = 1) => { fx.addMono(A.sfx('impact/stone'), t, 0.55 * k); fx.addMono(IR.thud(90, 0.14, Math.round(t * 10)), t, 0.5 * k); };
stamp(sc.stamp182, true);
thud(sc.downT); fx.addMono(A.sfx('rocks'), sc.downT + 0.05, 0.2); stamp(sc.stamp1163);
for (const t of [sc.xEng, sc.xSteel, sc.xTools]) { fx.addMono(IR.thwack(), t, 0.3); fx.addMono(IR.woodTick(1.2), t, 0.25); fx.addMono(A.sfx('ui/pop'), t, 0.25); }
stamp(sc.stampQ); for (const t of sc.sawHits) chisel(t);
fx.addMono(A.sfx('water'), sc.boatT - 0.3, 0.35);
stamp(sc.stampTW); fx.addMono(A.sfx('rope'), sc.liftT, 0.5); fx.addMono(A.sfx('footsteps'), sc.liftT - 0.5, 0.25);
for (let t = sc.liftT + 0.6; t < sc.landT - 0.2; t += 0.75) fx.addMono(IR.woodTick(1.0 + (t % 1) * 0.5), t, 0.16);
thud(sc.landT, 1.1);
stamp(sc.tplT); for (const t of sc.tplHits) chisel(t); thud(sc.fitT, 1.1);
fx.addMono(A.sfx('riser'), sc.pushT - 0.6, 0.3); stamp(sc.pushT); fx.addMono(A.sfx('rocks'), sc.fallT - 0.1, 0.6); fx.addMono(A.sfx('boom'), sc.fallT, 0.55); fx.addMono(IR.subBoom(1.3, 50, 28), sc.fallT, 0.4);
stamp(sc.butT, true); fx.addMono(A.sfx('ui/success'), sc.backT, 0.25); fx.addMono(IR.thwack(), sc.backT, 0.35);
for (const t of sc.vTimes.slice(0, 8)) { fx.addMono(A.sfx('impact/stone'), t, 0.45); fx.addMono(IR.woodTick(1.6), t + 0.02, 0.2); }
thud(sc.keyT, 1.3); fx.addMono(A.sfx('impact/wood'), sc.freeT, 0.6); fx.addMono(A.sfx('rocks'), sc.freeT + 0.05, 0.3);
fx.addMono(A.sfx('ui/sparkle'), sc.glassT, 0.35); stamp(sc.h33T, true); fx.addMono(A.sfx('whoosh'), sc.h33T - 0.2, 0.25);
stamp(sc.oakT); fx.addMono(A.sfx('impact/wood'), sc.oakT + 0.2, 0.4); stamp(sc.forestT);
{ const sh = sc.shot('gargoyle'); fx.addMono(A.sfx('ambience/rain'), sh.t0, 0.28); fx.addMono(A.sfx('water'), sc.throwT, 0.4); stamp(sc.spoutT); }
stamp(sc.y2019T, true); fx.addMono(A.sfx('ambience/fire'), sc.fireT - 0.2, 0.5); fx.addMono(A.sfx('boom'), sc.fireT, 0.4); fx.addMono(A.sfx('whoosh'), sc.fireT - 0.1, 0.4);
fx.addMono(A.sfx('subdrop'), sc.survT, 0.4); fx.addMono(IR.thwack(), sc.survT, 0.35);
fx.addMono(A.sfx('ambience/wind'), sc.shot('outro').t0, 0.22);
stamp(sc.neverT); fx.addMono(A.sfx('cartoon/laugh'), sc.doneT, 0.3);
for (const s of sc.shots.slice(1)) fx.addMono(IR.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.12);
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

