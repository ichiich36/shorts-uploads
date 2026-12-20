// THE SOUND (Ep 22 Terracotta Army) — keine Bibliotheksmusik (Content-ID): Bett aus echter Ambience (Wind, Feuer, Baustelle),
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
ambWin('ambience/construction', sh('line').t0, sh('kiln').t0, 0.06);
ambWin('ambience/fire', sh('kiln').t0, sc.paintedT, 0.12);
ambWin('ambience/construction', sc.paintedT, sh('pit').t0, 0.05, 1);
ambWin('ambience/crowd', sh('roof').t0, sh('found').t0, 0.03);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const pop = (t, g = 0.25) => at(fx, A.sfx('ui/pop', { k: 1 }), t, g);
stamp(sc.soldiersT); stamp(sc.faceT, true);
stamp(sc.armyT, true); stamp(sc.xianT); stamp(sc.chinaT);
pop(sc.trickT); pop(sc.assemblyT); pop(sc.assemblyT + 0.35); pop(sc.assemblyT + 0.7); stamp(sc.twoT, true);
for (let k = 0; k < 6; k++) at(fx, one('impact/wood', 0, 0.3), sh('legs').t0 + 0.5 + k * 0.62, 0.12);
stamp(sc.solidT); stamp(sc.heavyT, true);
for (const t of sc.coilHits) at(fx, one('punch', 0, 0.3), t, 0.18);
stamp(sc.hollowT); stamp(sc.potT);
at(fx, one('impact/stone', 2, 0.5), sc.headsT + 0.15, 0.3);
for (let i = 0; i < 10; i++) pop(sc.tenT - 0.1 + i * 0.06, 0.12);
stamp(sc.moldsT);
for (const t of sc.detailHits) { at(fx, one('chisel', 0, 0.4), t - 0.1, 0.2); pop(t, 0.2); }
for (let k = 0; k < 4; k++) at(fx, one('chisel', 1, 0.35), sc.scratchedT + k * 0.3, 0.14);
stamp(sc.nameT); at(fx, one('impact/stone', 3, 0.5), sc.badT, 0.3); stamp(sc.tracedT, true);
at(fx, A.sfx('riser', { k: 0, maxLen: 1.4 }), sc.firedT, 0.12); stamp(sc.thousandT, true);
for (let k = 0; k < 4; k++) at(fx, one('paper', 0, 0.3), sc.paintedT + 0.2 + k * 0.45, 0.12);
stamp(sc.brightT);
for (let i = 0; i < 3; i++) at(fx, one('sword', i % 3, 0.6), sc.weaponsT - 0.1 + i * 0.25 + 0.3, 0.18);
stamp(sc.bronzeT); stamp(sc.fortyT, true);
for (let y = 0; y < 10; y++) at(fx, A.sfx('ui/click', { k: 0 }), sc.fortyT + y * 0.09, 0.1);
for (let c = 0; c < 4; c++) pop(sc.elevenT - 0.2 + c * 0.18, 0.18);
stamp(sc.elevenT); stamp(sc.bricksT, true);
for (let k = 0; k < 6; k++) at(fx, one('impact/stone', 0, 0.25), sc.floorT + k * 0.14, 0.08);
for (const t of sc.beamHits) at(fx, one('impact/wood', 1, 0.5), t, 0.28);
stamp(sc.matsT); stamp(sc.earthT, true); at(fx, A.sfx('rocks', { k: 1, maxLen: 1.2 }), sc.earthT, 0.15);
for (const t of sc.digHits) at(fx, one('rocks', 0, 0.3), t, 0.14);
stamp(sc.y1974T, true); at(fx, one('impact/stone', 2, 0.6), sc.hitT, 0.35); stamp(sc.cheadT, true);
stamp(sc.dryT); for (let k = 0; k < 6; k++) at(fx, A.sfx('clock', { k: 0, maxLen: 0.2 }), sc.curlT + k * 0.35, 0.1); stamp(sc.fifteenT, true);
stamp(sc.bodiesT); stamp(sc.facesT, true);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte mind. 13 dB unter der Stimme), Stimme bleibt
const GAIN = { bed: 0.5, amb: 1.0, fx: 0.14, voice: 1.8, verb: 0.4 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
