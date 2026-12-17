// THE SOUND (Ep 09 Notre-Dame) — echte Musik + echte Effekte aus tools/audio, jeder Effekt an einem Event in score.js,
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
const at = (b, buf, t, g) => { const tt = t - onset(buf); if (tt >= 0 && tt < DURATION) b.addMono(buf, tt, g); };

// ---------- music bed: history documentary, epic bed under the fire ----------
{ const m = A.music('documentary', DURATION, { k: 0 }); bed.addStereo(m.L, m.R, 0, 0.5); }

// ---------- ambience under single scenes ----------
const ambWin = (cat, t0, t1, g, k = 0) => { const a = A.sfx(cat, { k, maxLen: t1 - t0 }); const n = a.length; const out = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / SR; out[i] = a[i] * Math.min(1, x / 0.5, (t1 - t0 - x) / 0.6); } amb.addMono(out, t0, g); };
ambWin('ambience/construction', 0, sc.shots[1].t0, 0.12);
ambWin('water', sc.shots[4].t0, sc.shots[5].t0, 0.18);
ambWin('ambience/fire', sc.burnT - 0.4, sc.shots[11].t0, 0.35);
ambWin('ambience/crowd', sc.fallT - 1.2, sc.shots[11].t0, 0.15);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const clink = (t, k = 1) => { at(fx, one('chisel', Math.round(t) % 2, 0.3), t, 0.45 * k); at(fx, one('impact/stone', 0, 0.4), t, 0.15 * k); };
stamp(sc.stamp200, true);
for (const t of sc.layHits) clink(t, 0.8);
stamp(sc.stamp1163);
at(fx, A.sfx('water', { k: 1, maxLen: 1.2 }), sc.mudT, 0.2);
for (const t of sc.pickHits) { at(fx, one('rocks', 0, 0.6), t, 0.6); clink(t, 1.1); }
stamp(sc.underT); at(fx, A.sfx('whoosh', { k: 2 }), sc.catT - 0.1, 0.15);
for (const t of sc.chiselHits) clink(t, 1.5);
at(fx, one('impact/wood', 1, 0.6), sc.fitT, 0.4); at(fx, A.sfx('ui/ding', { k: 0 }), sc.fitT, 0.12);
for (const t of sc.poleHits) at(fx, A.sfx('water', { k: 2, maxLen: 0.8 }), t, 0.22);
at(fx, one('impact/wood', 1, 0.6), sc.siteT, 0.3);
// treadwheel: creaking rope while the drum winds, block lands on the wall
at(fx, A.sfx('rope', { k: 0, maxLen: sc.drumT - sc.wheelT + 0.4 }), sc.wheelT, 0.35);
at(fx, A.sfx('footsteps', { k: 0, maxLen: sc.drumT - sc.hamT }), sc.hamT, 0.18);
stamp(sc.landT, true);
at(fx, A.sfx('riser', { k: 0, maxLen: 1.6 }), sc.pushT - 1.2, 0.2); stamp(sc.outT);
at(fx, A.sfx('whoosh', { k: 0 }), sc.flyT - 0.15, 0.2); stamp(sc.armsT); stamp(sc.backT);
{ const s = A.sfx('ui/sparkle', { k: 0 }); at(fx, s, sc.stainT, 0.25); at(verb, s, sc.stainT, 0.15); }
stamp(sc.stamp1300, true); at(fx, one('impact/wood', 0, 0.6), sc.forestT, 0.3);
stamp(sc.stamp2019, true);
at(fx, A.sfx('boom', { k: 0 }), sc.fallT, 0.5); at(fx, A.sfx('rocks', { k: 1 }), sc.fallT + 0.1, 0.3);
stamp(sc.stamp5, true);
for (const t of sc.axeHits) { at(fx, one('impact/wood', Math.round(t) % 2, 0.6), t, 1.0); }
at(fx, A.sfx('whoosh', { k: 3 }), sc.axesT - 0.1, 0.1);
for (const t of sc.scratchHits) { at(fx, one('chisel', Math.round(t) % 2, 0.3), t, 0.9); at(fx, one('impact/stone', 0, 0.25), t, 0.35); }
stamp(sc.marksT); at(fx, A.sfx('cartoon/laugh', { k: 0, maxLen: 1.4 }), sc.graffT + 0.1, 0.12);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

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
