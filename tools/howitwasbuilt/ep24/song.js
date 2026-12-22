// THE SOUND (Ep 24 Neuschwanstein) — keine Bibliotheksmusik (Content-ID): Bett aus echter Ambience (Wind, Regen, Baustelle),
// echte Effekte aus tools/audio auf Events in score.js, die Gemini-Stimme (vo/vo_clean.wav) oben drauf.
//   SFXLIB=<repo>/tools/audio/sfxlib LUFS=-14 node song.js
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { DURATION } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const bed = bus(), amb = bus(), fx = bus(), verb = bus();

const A = require(process.env.SFXLIB || path.join(__dirname, '../../audio/sfxlib'));
const IR = A.realInstruments(I);
const onset = (buf) => { let p = 0; for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i])); for (let i = 0; i < buf.length; i++) if (Math.abs(buf[i]) > 0.3 * p) return i / SR; return 0; };
const one = (cat, k, len = 0.5) => { const b = A.sfx(cat, { k }); const n4 = Math.min(b.length, 4 * SR); let p = 0; for (let i = 0; i < n4; i++) p = Math.max(p, Math.abs(b[i])); let i0 = 0; while (i0 < n4 && Math.abs(b[i0]) < 0.5 * p) i0++; i0 = Math.max(0, i0 - Math.round(0.004 * SR)); const n = Math.min(b.length - i0, Math.round(len * SR)); const o = b.slice(i0, i0 + n), f = Math.round(Math.min(0.12, len / 3) * SR); for (let i = 0; i < f; i++) o[n - f + i] *= 1 - i / f; return o; };
const at = (b, buf, t, g) => { const tt = t - onset(buf); if (tt >= 0 && tt < DURATION) b.addMono(buf, tt, g); };

// ---------- bed: soft wind under the whole film (pre-damped, gusts are loud) ----------
{ const w = A.sfx('ambience/wind', { k: 1, maxLen: DURATION }); const o = new Float32Array(w.length); for (let i = 0; i < w.length; i++) o[i] = w[i] * 0.55 * Math.min(1, i / SR / 0.4); bed.addMono(o, 0, 0.5); }

// ---------- ambience under single scenes ----------
const ambWin = (cat, t0, t1, g, k = 0) => { const a = A.sfx(cat, { k, maxLen: t1 - t0 }); const n = a.length; const out = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / SR; out[i] = a[i] * Math.min(1, x / 0.5, (t1 - t0 - x) / 0.6); } amb.addMono(out, t0, g); };
const sh = (n) => sc.shots.find((s) => s.name === n);
ambWin('ambience/crowd', sh('ludwig').t0, sh('blast').t0, 0.03);
ambWin('ambience/construction', sh('stone').t0, sh('steel').t0, 0.06);
ambWin('ambience/fire', sc.nightT - 0.3, sh('steel').t0, 0.05);
ambWin('ambience/crowd', sh('today').t0, sh('end').t0 + 0.3, 0.04, 1);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const pop = (t, g = 0.25) => at(fx, A.sfx('ui/pop', { k: 1 }), t, g);
stamp(sc.medievalT); stamp(sc.eighteenT, true);
at(fx, A.sfx('riser', { k: 1, maxLen: 1.2 }), sc.skeletonT - 0.9, 0.08); at(fx, one('impact/metal', 0, 0.6), sc.skeletonT, 0.3); stamp(sc.steelT, true);
stamp(sc.neuschT, true); stamp(sc.fussenT); stamp(sc.alpsT);
{ const d = A.sfx('ui/ding', { k: 0 }); at(fx, d, sc.ludwigT, 0.2); } stamp(sc.operasT, true);
for (const t of sc.blastHits) { at(fx, A.sfx('boom', { k: 1 }), t, 0.3); at(fx, one('rocks', 1, 0.8), t + 0.08, 0.18); }
stamp(sc.loweredT); stamp(sc.eightT, true);
at(fx, one('rope', 0, 1.0), sc.foundT, 0.15); at(fx, one('impact/stone', 3, 0.8), sc.laidT, 0.35); stamp(sc.septT, true);
stamp(sc.limeT); stamp(sc.brickT, true); for (const t of sc.brickHits) at(fx, one('impact/stone', 0, 0.3), t, 0.12);
for (let y = 0; y < 10; y++) at(fx, A.sfx('ui/click', { k: 0 }), sc.fourHT + y * 0.12, 0.08);
at(fx, one('rope', 1, 1.0), sc.liftedT - 0.3, 0.12); stamp(sc.craneT); stamp(sc.threeHT, true); stamp(sc.lampT);
for (const t of sc.beamHits) at(fx, one('impact/metal', 1, 0.6), t, 0.3); stamp(sc.throneT); stamp(sc.steel2T, true);
pop(sc.heatingT); at(fx, one('ambience/fire', 0, 1.0), sc.heatingT, 0.06);
pop(sc.waterT); at(fx, one('water', 0, 1.0), sc.waterT + 0.1, 0.1);
pop(sc.toiletsT); at(fx, one('water', 1, 1.2), sc.toiletsT + 0.15, 0.1);
pop(sc.phoneT); for (let k = 0; k < 4; k++) at(fx, A.sfx('ui/ding', { k: 1 }), sc.phoneT + 0.05 + k * 0.14, 0.12);
for (let y = 0; y < 14; y++) at(fx, A.sfx('ui/click', { k: 0 }), sc.plannedT + y * 0.11, 0.08); stamp(sc.roomsT); stamp(sc.fifteenT, true);
for (let y = 0; y < 12; y++) at(fx, A.sfx('ui/click', { k: 1 }), sc.costT + y * 0.12, 0.08); stamp(sc.sixT); stamp(sc.twiceT, true);
at(fx, A.sfx('gong', { k: 0 }), sc.diedT, 0.1); stamp(sc.weeksT); for (let k = 0; k < 6; k++) at(fx, one('footsteps', 0, 0.3), sc.openedT + k * 0.45, 0.07);
stamp(sc.millionPT, true); stamp(sc.dreamT);
at(fx, one('impact/metal', 0, 0.6), sc.heartT, 0.25); stamp(sc.finishedQT); stamp(sc.dreamQT, true);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte mind. 13 dB unter der Stimme), Stimme bleibt
const GAIN = { bed: 0.5, amb: 1.0, fx: 0.11, voice: 1.8, verb: 0.4 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
