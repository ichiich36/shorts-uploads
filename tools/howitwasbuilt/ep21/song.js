// THE SOUND (Ep 21 Mont-Saint-Michel) — keine Bibliotheksmusik (Content-ID): Bett aus echter Ambience (Wind, Wasser, Baustelle),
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

// ---------- bed: soft sea wind under the whole film (pre-damped, gusts are loud) ----------
{ const w = A.sfx('ambience/wind', { k: 1, maxLen: DURATION }); const o = new Float32Array(w.length); for (let i = 0; i < w.length; i++) o[i] = w[i] * 0.55 * Math.min(1, i / SR / 0.4); bed.addMono(o, 0, 0.5); }

// ---------- ambience under single scenes ----------
const ambWin = (cat, t0, t1, g, k = 0) => { const a = A.sfx(cat, { k, maxLen: t1 - t0 }); const n = a.length; const out = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / SR; out[i] = a[i] * Math.min(1, x / 0.5, (t1 - t0 - x) / 0.6); } amb.addMono(out, t0, g); };
const sh = (n) => sc.shots.find((s) => s.name === n);
ambWin('ambience/construction', sh('ramp').t0, sh('years').t0, 0.07);
ambWin('ambience/construction', sh('gothic').t0, sh('prison').t0, 0.06, 1);
ambWin('ambience/crowd', sh('years').t0, sh('gothic').t0, 0.03);
// waves: soft splashes in the sea scenes
for (const [n, k] of [['hook', 0], ['peak', 1], ['boat', 2], ['tide', 0]]) { const s = sh(n); for (let t = s.t0 + 0.5; t < s.t1 - 0.5; t += 2.1) at(amb, one('water', k, 1.2), t, 0.05); }

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
stamp(sc.eightyT); stamp(sc.islandT, true);
for (const [t, b] of [[sc.montT, true], [sc.normT, false], [sc.franceT, false]]) stamp(t, b);
stamp(sc.topT); stamp(sc.peakT, true); at(fx, A.sfx('cartoon/slide_down', { k: 0, maxLen: 0.7 }), sc.sharpT + 0.1, 0.1);
for (const t of sc.cryptHits) at(fx, one('impact/stone', 0, 0.35), t, 0.3);
stamp(sc.legsT); stamp(sc.churchT, true);
for (let k = 0; k < 4; k++) at(fx, one('rope', 0, 0.8), sh('boat').t0 + 0.6 + k * 1.2, 0.08);
stamp(sc.chauseyT); stamp(sc.thirtyT, true);
at(fx, one('water', 2, 1.4), sc.landT, 0.2); stamp(sc.highT); stamp(sc.fifteenT, true);
for (const t of sc.pullHits) { at(fx, one('rope', 2, 0.6), t, 0.18); at(fx, one('rocks', 1, 0.4), t + 0.15, 0.08); }
stamp(sc.rampT); stamp(sc.sledgeT, true);
for (const t of sc.floorHits.slice(1)) { at(fx, one('impact/stone', 3, 0.6), t, 0.35); at(fx, one('rocks', 0, 0.5), t, 0.1); }
stamp(sc.merveilleT); stamp(sc.cloisterT, true);
for (let y = 0; y <= 17; y++) at(fx, A.sfx('ui/click', { k: 0 }), sc.y1211T + (sc.y1228T + 0.4 - sc.y1211T) * y / 17, 0.1);
stamp(sc.seventeenT, true); at(fx, A.sfx('ui/ding', { k: 0 }), sc.y1228T + 0.45, 0.15);
// the collapse: rumble + tumbling rocks, then the rebuild
at(fx, A.sfx('rocks', { k: 2, maxLen: 2.2 }), sc.collapsedT, 0.35); at(fx, A.sfx('boom', { k: 0 }), sc.collapsedT, 0.3);
stamp(sc.gothicT); stamp(sc.tallerT, true);
stamp(sc.napoleonT); at(fx, one('impact/metal', 3, 1.0), sc.prisonT, 0.3); stamp(sc.prisonT, true);
for (let k = 0; k < 5; k++) at(fx, one('rope', 1, 0.9), sh('wheel').t0 + 0.5 + k * 1.1, 0.1);
for (let k = 0; k < 7; k++) at(fx, one('footsteps', 0, 0.3), sh('wheel').t0 + 0.3 + k * 0.7, 0.08);
stamp(sc.sixT); stamp(sc.tonneT, true);
stamp(sc.stillT); stamp(sc.walkT); stamp(sc.rowT, true);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte mind. 13 dB unter der Stimme), Stimme bleibt
const GAIN = { bed: 0.5, amb: 1.0, fx: 0.17, voice: 1.8, verb: 0.4 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
