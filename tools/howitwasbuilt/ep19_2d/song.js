// THE SOUND (Forbidden City 2D) — keine Bibliotheksmusik (Content-ID): Bett aus echter Ambience (Wind, Regen, Baustelle),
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
ambWin('ambience/construction', sh('scale').t0, sh('map').t0, 0.06);
ambWin('ambience/crowd', sh('drag').t0, sh('raft').t0, 0.03);
ambWin('ambience/crowd', sh('sledge').t0, sh('kiln').t0, 0.03, 1);
ambWin('ambience/fire', sh('kiln').t0, sh('floor').t0, 0.12);
ambWin('ambience/rain', sh('storm').t0, sh('end').t0 + 0.4, 0.12);
ambWin('ambience/fire', sc.burnedT - 0.3, sh('end').t0 + 0.4, 0.22);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const pop = (t, g = 0.25) => at(fx, A.sfx('ui/pop', { k: 1 }), t, g);
stamp(sc.sixT); at(fx, one('rocks', 1, 1.2), sc.quakesT, 0.14); stamp(sc.fixedT); at(fx, one('impact/wood', 0, 0.5), sc.groundT, 0.25);
stamp(sc.thousandT); pop(sc.millionT); stamp(sc.fourteenT, true); stamp(sc.forbT, true);
at(fx, one('paper', 0, 0.6), sh('map').t0 + 0.1, 0.2); pop(sc.palaceT - 0.1); pop(sc.beijingT, 0.18);
stamp(sc.nanmuT); for (let t = sh('forest').t0 + 0.3; t < 23.3; t += 0.8) at(fx, one('impact/wood', 1, 0.35), t, 0.16);
at(fx, one('water', 0, 1.0), sc.gorgesT, 0.08); stamp(sc.fiveT, true);
for (let k = 0; k < 3; k++) { at(fx, one('rope', k, 0.9), sh('drag').t0 + 0.4 + k * 1.1, 0.12); at(fx, one('footsteps', 0, 0.3), sh('drag').t0 + 0.7 + k * 1.0, 0.08); }
stamp(sc.threeT); for (let k = 0; k < 2; k++) at(fx, one('water', k + 1, 1.0), sh('raft').t0 + 0.5 + k * 1.2, 0.08);
for (let k = 0; k < 6; k++) at(fx, one('chisel', k % 2, 0.3), sh('quarry').t0 + 0.4 + k * 0.33, 0.1); stamp(sc.waitT, true); stamp(sc.wellT); at(fx, one('water', 1, 1.0), sc.pouredT, 0.14); at(fx, one('water', 2, 1.0), sc.pouredT + 0.6, 0.12); at(fx, A.sfx('ui/sparkle', { k: 0 }), sc.iceT, 0.12);
stamp(sc.y1557T); stamp(sc.tonsT, true); for (const [i, t] of sc.heave.entries()) { at(fx, one('rope', i, 0.7), t, 0.12); at(fx, one('footsteps', 0, 0.3), t + 0.3, 0.09); at(fx, one('footsteps', 1, 0.3), t + 0.75, 0.08); }
stamp(sc.seventyT); stamp(sc.twenty8T, true);
stamp(sc.goldenT, true); pop(sc.monthsT);
for (const t of sc.taps) at(fx, one('impact/metal', 0, 0.9), t, 0.3);
at(fx, A.sfx('riser', { k: 0, maxLen: 1.0 }), sc.upT - 0.6, 0.1); pop(sc.upT);
for (const [i, t] of sc.lockHits.entries()) { at(fx, one('impact/wood', i % 2, 0.4), t, 0.34); at(fx, A.sfx('ui/click', { k: 0 }), t, 0.2); }
at(fx, A.sfx('ui/sparkle', { k: 0 }), sc.lockT + 0.4, 0.14); stamp(sc.nailT, true);
at(fx, A.sfx('boom', { k: 1 }), sc.shakesT, 0.35); for (let k = 0; k < 6; k++) at(fx, one('rocks', k % 3, 0.9), sc.shakesT + k * 0.75, 0.12); for (let k = 0; k < 4; k++) at(fx, one('rope', k, 0.7), sc.slidesT - 0.2 + k * 0.7, 0.1); stamp(sc.swaysT + 0.35);
for (let k = 0; k < 6; k++) at(fx, one('impact/metal', k % 2, 0.25), sc.testedT + 0.3 + k * 0.45, 0.07);
at(fx, one('rocks', 0, 1.4), sc.magT, 0.2); stamp(sc.tenT, true); at(fx, A.sfx('ui/success', { k: 0 }), sc.standingT, 0.22);
at(fx, A.sfx('thunder', { k: 1, maxLen: 2.0 }), sh('storm').t0 + 0.2, 0.1); stamp(sc.fireT, true); stamp(sc.justT);
at(fx, A.sfx('thunder', { k: 0, maxLen: 2.8 }), sc.lightT, 0.4); at(fx, A.sfx('boom', { k: 1 }), sc.lightT, 0.3); stamp(sc.hallsT);
for (let k = 0; k < 4; k++) at(fx, one('impact/wood', k % 2, 0.4), sh('end').t0 + 0.2 + k * 0.3, 0.18); stamp(sc.stillT); stamp(sc.trustT, true); pop(sc.nailsT);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte mind. 13 dB unter der Stimme), Stimme bleibt
const GAIN = { bed: 1.1, amb: 1.8, fx: 0.28, voice: 1.8, verb: 0.4 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
