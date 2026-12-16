// Gemeinsame Audio-Bibliothek (Node-Version von sfxlib.py) für die animation-studio-Pipelines (song.js).
//   const A = require('../../audio/sfxlib');              // aus tools/<kanal>/epNN/
//   fx.addMono(A.sfx('impact/stone'), t, 0.5);             // echter Sound statt I.thud(...)
//   const bed = A.music('egypt', DURATION);                // { L, R } Float32Array, geloopt + Fades
//   musicBus.addStereo(bed.L, bed.R, 0, 0.35);             // dann wie gewohnt MIX.duck(music, voice)
//   const R = A.realInstruments(I);                        // Drop-in: R.thwack(), R.thud(), R.subBoom() ... liefern Aufnahmen
// Kategorien: `node sfxlib.js`. Lizenzen: LICENSES.md (Pixabay Content License, keine Namensnennung nötig).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = __dirname, SR = 48000, EXT = /\.(mp3|ogg|wav|flac)$/i;
const cache = new Map(), counter = new Map();

function walk(d) { if (!fs.existsSync(d)) return []; return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : EXT.test(e.name) ? [path.join(d, e.name)] : []).sort(); }
function files(cat, kind = 'sfx') { return walk(path.join(ROOT, kind, cat)); }
function categories(kind = 'sfx') { const o = {}; for (const f of walk(path.join(ROOT, kind))) { const c = path.relative(path.join(ROOT, kind), path.dirname(f)).split(path.sep).join('/'); o[c] = (o[c] || 0) + 1; } return o; }
function decode(file, sr, ch, trim) {
  const key = `${file}|${sr}|${ch}`;
  if (!cache.has(key)) {
    const r = cp.spawnSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', String(ch), '-ar', String(sr), '-'], { maxBuffer: 2 ** 31 });
    if (r.status !== 0) throw new Error(`could not decode ${file}`);
    let x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
    let pk = 1e-9; for (const v of x) pk = Math.max(pk, Math.abs(v));
    if (trim) { let i = 0; while (i < x.length && Math.abs(x[i]) < 0.02 * pk) i++; x = x.slice(Math.max(0, i - Math.round(0.003 * sr * ch))); }
    for (let i = 0; i < x.length; i++) x[i] /= pk;
    cache.set(key, x);
  }
  return cache.get(key).slice();
}
// Ein Sound aus Kategorie cat; ohne k reihum durch die Varianten. pitch<1 = tiefer. maxLen in s kürzt mit Fade.
function sfx(cat, { k, pitch = 1, maxLen } = {}) {
  const fs_ = files(cat); if (!fs_.length) throw new Error(`keine Sounds in ${cat}; vorhanden: ${Object.keys(categories())}`);
  if (k === undefined) { let h = 0; for (const c of cat) h = (h * 31 + c.charCodeAt(0)) >>> 0; k = counter.has(cat) ? counter.get(cat) : h % fs_.length; counter.set(cat, k + 1); }
  let x = decode(fs_[k % fs_.length], Math.round(SR / pitch), 1, true);
  if (maxLen && x.length > maxLen * SR) { x = x.slice(0, Math.round(maxLen * SR)); const f = Math.min(x.length, Math.round(0.04 * SR)); for (let i = 0; i < f; i++) x[x.length - f + i] *= 1 - i / f; }
  return x;
}
// Musikbett: Track k aus music/<mood>, ab start s, auf dur s geloopt (1,5 s Crossfade), Fade-in/-out.
<<<<<<< HEAD
function music(mood, dur, { k = 0, start = 0, fadeIn = 0.8, fadeOut = 2.0 } = {}) {
  const fs_ = files(mood, 'music'); if (!fs_.length) throw new Error(`keine Musik in ${mood}; vorhanden: ${Object.keys(categories('music'))}`);
=======
// Tracks with a YouTube Content ID claim: never use again (see LICENSES.md).
const BLOCKED_MUSIC = new Set(['01_history_documentary.mp3']); // 15.12.2026 "Ancient Monuments - LowMile", Autos Part 14 blocked

function music(mood, dur, { k = 0, start = 0, fadeIn = 0.8, fadeOut = 2.0 } = {}) {
  const fs_ = files(mood, 'music').filter(f => !BLOCKED_MUSIC.has(path.basename(f))); if (!fs_.length) throw new Error(`keine Musik in ${mood}; vorhanden: ${Object.keys(categories('music'))}`);
>>>>>>> origin/main
  const x = decode(fs_[k % fs_.length], SR, 2, false), n = Math.round(dur * SR), fr = x.length / 2, s0 = Math.round(start * SR), xf = Math.round(1.5 * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  let pos = 0, src = s0;
  for (let i = 0; i < n; i++) {
    if (src >= fr) src = 0;
    let l = x[2 * src], r = x[2 * src + 1];
    const rem = fr - src;                        // Crossfade in den Anfang beim Loop
    if (rem < xf && fr > 2 * xf) { const a = 1 - rem / xf, j = xf - rem; l = l * (1 - a) + x[2 * j] * a; r = r * (1 - a) + x[2 * j + 1] * a; if (rem === 1) src = xf - 1; }
    L[i] = l; R[i] = r; src++; pos++;
  }
  const fi = Math.round(fadeIn * SR), fo = Math.round(fadeOut * SR);
  for (let i = 0; i < Math.min(fi, n); i++) { L[i] *= i / fi; R[i] *= i / fi; }
  for (let i = 0; i < Math.min(fo, n); i++) { const g = i / fo; L[n - 1 - i] *= g; R[n - 1 - i] *= g; }
  return { L, R };
}
// Drop-in für engine/audio/instruments: Effekt-Instrumente liefern Aufnahmen, Musik-Instrumente bleiben wie sie sind.
function realInstruments(I, level = 0.7) {
  const g = (x, v = 1) => { for (let i = 0; i < x.length; i++) x[i] *= level * v; return x; };
  const p = (f, ref) => Math.min(1.25, Math.max(0.8, Math.sqrt((f || ref) / ref)));
  return Object.assign(Object.create(I), {
    thwack: () => g(sfx('impact/wood')),
    thud: (f = 100) => g(sfx(f >= 150 ? 'impact/wood' : 'impact/stone', { pitch: p(f, 100) })),
    subBoom: (d = 1.2) => g(sfx('boom', { maxLen: d + 0.8 })),
    woodTick: () => g(sfx('ui/click'), 0.8),
    bell: (f = 1200) => g(sfx('ui/ding', { pitch: p(f, 1200) }), 0.7),
    noiseSweep: (d = 0.5) => g(sfx('whoosh', { maxLen: Math.max(d, 0.4) + 0.3 }), 0.8),
    paperFwip: () => g(sfx('paper'), 0.8),
  });
}
module.exports = { SR, sfx, music, files, categories, realInstruments };
if (require.main === module) { console.log('SFX', categories()); console.log('Musik', categories('music')); }
