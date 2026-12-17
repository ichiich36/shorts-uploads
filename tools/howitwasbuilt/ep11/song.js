// THE SOUND (Ep 11 Roman Aqueducts) — echte Musik + echte Effekte aus tools/audio, jeder Effekt an einem Event in score.js,
// die Gemini-Stimme (vo/vo_clean.wav) oben drauf, Musik darunter geduckt.
//   LUFS=-14 node song.js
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
// recorded sounds start a little after sample 0: place them so the transient (first sample above 30 % of the peak) lands on t
const onset = (buf) => { let p = 0; for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i])); for (let i = 0; i < buf.length; i++) if (Math.abs(buf[i]) > 0.3 * p) return i / SR; return 0; };
// one hit out of a (possibly long, many-hit) recording: first strong transient in the first 4 s, len s long, faded out
const one = (cat, k, len = 0.5) => { const b = A.sfx(cat, { k }); const n4 = Math.min(b.length, 4 * SR); let p = 0; for (let i = 0; i < n4; i++) p = Math.max(p, Math.abs(b[i])); let i0 = 0; while (i0 < n4 && Math.abs(b[i0]) < 0.5 * p) i0++; i0 = Math.max(0, i0 - Math.round(0.004 * SR)); const n = Math.min(b.length - i0, Math.round(len * SR)); const o = b.slice(i0, i0 + n), f = Math.round(Math.min(0.12, len / 3) * SR); for (let i = 0; i < f; i++) o[n - f + i] *= 1 - i / f; return o; };
const at = (b, buf, t, g) => { const tt = t - onset(buf); if (tt >= 0 && tt < DURATION) b.addMono(buf, tt, g); }// ---------- music bed: majestic Roman theme ----------
{ const m = A.music('rome', DURATION, { k: 1 }); bed.addStereo(m.L, m.R, 0, 0.45); }

// ---------- ambience under single scenes ----------
const ambWin = (cat, t0, t1, g, k = 0) => { const a = A.sfx(cat, { k, maxLen: t1 - t0 }); const n = a.length; const out = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / SR; out[i] = a[i] * Math.min(1, x / 0.5, (t1 - t0 - x) / 0.6); } amb.addMono(out, t0, g); };
const sh = (n) => sc.shots.find((s) => s.name === n);
ambWin('ambience/wind', 0, sh('map').t0, 0.12);
ambWin('ambience/wind', sh('level').t0, sh('slope').t0, 0.1, 1);
ambWin('ambience/construction', sh('ground').t0, sh('mortar').t0, 0.1);
ambWin('ambience/wind', sh('keystone').t0, sh('city').t0, 0.1);
ambWin('ambience/crowd', sh('city').t0, sh('crust').t0, 0.1);
ambWin('ambience/wind', sh('outro').t0, sc.romeT, 0.1, 1);
ambWin('ambience/crowd', sc.romeT, DURATION, 0.08, 1);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const splash = (t, g = 0.4, k = 0) => at(fx, one('water', k, 1.2), t, g);
stamp(sc.stamp49); stamp(sc.stamp25, true); splash(sc.waterT, 0.25, 2);
stamp(sc.stamp50); stamp(sc.stamp17, true); at(fx, A.sfx('ui/pop', { k: 0 }), sc.nimesT, 0.2);
stamp(sc.chorT); stamp(sc.sixmT); splash(sc.grooveT - 1.5, 0.25, 1); stamp(sc.grooveT + 0.3, true); at(fx, A.sfx('ui/ding', { k: 0 }), sc.slopeT, 0.15);
stamp(sc.oneT); stamp(sc.threeT, true); splash(sc.flowT, 0.15, 2); at(fx, A.sfx('cartoon/fail', { k: 0, maxLen: 1.0 }), sc.rushT, 0.12);
stamp(sc.noBridgeT, true); stamp(sc.groundT);
for (const t of sc.digHits) { at(fx, one('rocks', 0, 0.6), t, 0.6); at(fx, one('rocks', 1, 0.4), t + 0.95, 0.3); }
stamp(sc.cutT); stamp(sc.stamp6t, true);
for (const t of sc.wedgeHits) { at(fx, one('impact/metal', Math.round(t) % 4, 0.5), t, 0.6); at(fx, one('chisel', 1, 0.3), t, 0.35); }
at(fx, one('impact/stone', 0, 0.9), sc.wedgeHits[sc.wedgeHits.length - 1] + 0.02, 0.5);
at(fx, A.sfx('rope', { k: 0, maxLen: 2.5 }), sc.liftT - 1.8, 0.3); for (let k = 0; k < 4; k++) at(fx, one('impact/wood', 0, 0.3), sc.liftT - 1.6 + k * 0.8, 0.2);
stamp(sc.wheelT); at(fx, one('impact/stone', 1, 0.9), sc.landT, 0.55); stamp(sc.scaffT, true);
stamp(sc.noT, true); { const s2 = A.sfx('ui/sparkle', { k: 1 }); at(fx, s2, sc.cutsT, 0.25); } stamp(sc.gravT);
stamp(sc.frameT); at(fx, one('impact/stone', 0, 0.9), sc.keyT, 0.65); stamp(sc.keyT + 0.02, true); at(fx, one('impact/wood', 1, 0.6), sc.outT + 0.5, 0.4);
for (const t of sc.trowelHits) at(fx, one('chisel', 0, 0.25), t, 0.25);
stamp(sc.plasterT); splash(sc.water9T - 0.1, 0.35, 0); stamp(sc.stamp27, true); at(fx, A.sfx('clock', { k: 1, maxLen: 1.5 }), sc.stamp27 + 0.2, 0.15);
stamp(sc.stamp40k, true); splash(sc.fountT, 0.25, 1); stamp(sc.toiletT); at(fx, A.sfx('cartoon/laugh', { k: 0, maxLen: 1.4 }), sc.toiletT + 0.2, 0.12);
stamp(sc.crustT); stamp(sc.halfT, true);
for (const t of sc.scrapeHits) { at(fx, one('chisel', 1, 0.3), t, 0.5); at(fx, one('rocks', 0, 0.4), t + 0.05, 0.3); }
stamp(sc.standsT); stamp(sc.bcT); stamp(sc.treviT);
at(fx, A.sfx('cartoon/slide_up', { k: 0, maxLen: 0.7 }), sc.coinT, 0.12); splash(sc.splashT, 0.45, 0); stamp(sc.plumbT, true);
at(fx, A.sfx('cartoon/laugh', { k: 0, maxLen: 1.4 }), sc.plumbT + 0.4, 0.12);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
at(fx, A.sfx('whoosh', { k: 4 }), sc.romeT - 0.18, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

;

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte ca. 13 dB, Musik ca. 11 dB unter der Stimme), Stimme bleibt
 const GAIN = { bed: 1.1, amb: 1.0, fx: 0.35, voice: 1.8, verb: 0.4 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
