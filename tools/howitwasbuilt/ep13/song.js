// THE SOUND (Ep 13 Taj Mahal) — echte Musik + echte Effekte aus tools/audio, jeder Effekt an einem Event in score.js,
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
const at = (b, buf, t, g) => { const tt = t - onset(buf); if (tt >= 0 && tt < DURATION) b.addMono(buf, tt, g); }// ---------- music bed: Middle-East / Mughal flavour ----------
{ const m = A.music('middle_east', DURATION, { k: 0 }); bed.addStereo(m.L, m.R, 0, 0.45); }

// ---------- ambience under single scenes ----------
const ambWin = (cat, t0, t1, g, k = 0) => { const a = A.sfx(cat, { k, maxLen: t1 - t0 }); const n = a.length; const out = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / SR; out[i] = a[i] * Math.min(1, x / 0.5, (t1 - t0 - x) / 0.6); } amb.addMono(out, t0, g); };
const sh = (n) => sc.shots.find((s) => s.name === n);
ambWin('ambience/wind', 0, sh('emperor').t0, 0.12);
ambWin('ambience/construction', sh('wells').t0, sh('marble').t0, 0.1);
ambWin('ambience/wind', sh('marble').t0, sh('ramp').t0, 0.1, 1);
ambWin('ambience/construction', sh('ramp').t0, sh('inlay').t0, 0.08, 1);
ambWin('ambience/crowd', sh('legend').t0, sh('outro').t0 + 1.0, 0.08);
ambWin('ambience/wind', sh('outro').t0, DURATION, 0.1, 1);

// ---------- effects, each tied to an event in the score ----------
const stamp = (t, big = false) => { at(fx, IR.thwack(), t, big ? 0.4 : 0.35); at(fx, one('impact/stone', 1, 0.9), t, 0.4); if (big) at(fx, A.sfx('boom', { k: 1 }), t, 0.3); };
const splash = (t, g = 0.4, k = 0) => at(fx, one('water', k, 1.2), t, g);
stamp(sc.workersT); stamp(sc.eleT); stamp(sc.stamp22, true);
stamp(sc.stamp1631); stamp(sc.mumtazT, true); at(fx, A.sfx('ui/sparkle', { k: 0 }), sc.beautT, 0.15);
splash(sc.yamunaT, 0.15, 1);
for (const t of sc.digHits) at(fx, one('rocks', Math.round(t) % 2, 0.5), t, 0.45);
stamp(sc.stoneT, true);
for (const t of sc.brickHits) at(fx, one('chisel', 0, 0.25), t, 0.4);
stamp(sc.brickT); splash(sc.floodT - 0.1, 0.2, 2); stamp(sc.floodT, true);
stamp(sc.makranaT); stamp(sc.stamp300, true);
for (let k = 0; k < 5; k++) at(fx, one('footsteps', 0, 0.3), sh('marble').t0 + 0.5 + k * 1.1, 0.12);
for (const t of sc.ramHits) { at(fx, one('impact/wood', 0, 0.4), t, 0.45); at(fx, one('rocks', 0, 0.3), t + 0.01, 0.25); }
stamp(sc.rampT); stamp(sc.stamp15, true);
stamp(sc.brickInT); at(fx, A.sfx('whoosh', { k: 2 }), sc.wrapT - 0.1, 0.12); stamp(sc.stamp73, true);
for (const t of sc.chiselHits) at(fx, one('chisel', 1, 0.3), t, 0.45);
for (const t of sc.inlayHits) { at(fx, A.sfx('ui/ding', { k: 0 }), t, 0.12); at(fx, one('impact/stone', 0, 0.4), t, 0.3); }
stamp(sc.flowersT); stamp(sc.stamp28, true);
stamp(sc.biggerT); stamp(sc.evenT, true);
stamp(sc.leanT); at(fx, A.sfx('thunder', { k: 0, maxLen: 1.6 }), sc.quakeT, 0.12); stamp(sc.awayT, true);
stamp(sc.scaffT); stamp(sc.yearsT, true);
stamp(sc.legendT); stamp(sc.keepT, true); at(fx, A.sfx('cartoon/laugh', { k: 0, maxLen: 1.2 }), sc.keepT + 0.4, 0.1);
at(fx, A.sfx('whoosh', { k: 3 }), sc.nightT - 0.15, 0.15); stamp(sc.nightT); stamp(sc.fastestT, true);
at(fx, A.sfx('cartoon/laugh', { k: 0, maxLen: 1.4 }), sc.crewT + 0.3, 0.12);
for (const s of sc.shots.slice(1)) at(fx, A.sfx('whoosh', { k: 4 }), s.t0 - 0.08, 0.08);
{ const g = A.sfx('ui/success', { k: 0 }); at(fx, g, sc.endCard, 0.3); at(verb, g, sc.endCard, 0.15); }
at(fx, A.sfx('gong', { k: 0 }), sc.endCard, 0.25);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });
MIX.duck([bed, amb], voice, { depth: 0.55 });
const stems = { bed, amb, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
// Ali 10.12.: Geräusche deutlich leiser (Effekte ca. 13 dB, Musik ca. 11 dB unter der Stimme), Stimme bleibt
 const GAIN = { bed: 0.45, amb: 1.0, fx: 0.29, voice: 1.8, verb: 0.4 }; // Ep12: 'ancient' bed is hotter than 'rome'
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
