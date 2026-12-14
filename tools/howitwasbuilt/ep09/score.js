// THE SCORE — Ep 09 "How Notre-Dame was built". Voice timing (Kokoro bm_fable) drives every shot,
// sound effect and subtitle. song.js and film.js both read these events.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const TM = node ? require('./timing.js') : globalThis.TIMING;
  const { m, makeClock } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = false;
  const clock = makeClock({ bpm: 76, offset: 0.3 });
  const { T, BEAT } = clock;
  const SENTS = TM.sents.map(([a, b, text]) => ({ a, b, text }));
  const WORDS = TM.words;
  const DURATION = +(SENTS[SENTS.length - 1].b + 2.8).toFixed(2);

  const NAMES = ['hook', 'years', 'tools', 'boat', 'arch', 'ribs', 'buttress', 'glass', 'forest', 'gargoyle', 'towers', 'fire', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // repeating beats inside a shot, on whole seconds + 0.6 (like the other episodes), from `from` until `tail` before the cut
  const cyc = (name, from, tail = 0.2) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < S0.t1 - tail) L.push(t); } return L; };
  const stampNobody = fq(wt(0, 'nobody')), stampFinished = fq(wt(0, 'finished'));
  const stamp1163 = fq(wt(1, 'eleven')), stamp180 = fq(wt(1, 'hundred'));
  const scaffT = fq(wt(2, 'scaffolding')), wheelT = fq(wt(2, 'wheels'));
  const craneHits = cyc('tools', wt(2, 'cranes') - 0.2);
  const boatT = fq(wt(3, 'boat')), oxenT = fq(wt(3, 'oxen'));
  const dragHits = cyc('boat', wt(3, 'oxen'), 0.3);
  const pointedT = fq(wt(4, 'pointed')), sidewaysT = fq(wt(4, 'sideways')), downT = fq(wt(4, 'down'));
  const ribsT = fq(wt(5, 'ribs')), vaultT = fq(wt(5, 'vault')), wallsT = fq(wt(5, 'walls'));
  const buttT = fq(wt(6, 'buttresses')), halfT = fq(wt(6, 'half')), fingersT = fq(wt(6, 'fingers'));
  const thinT = fq(wt(7, 'thin')), windowsT = fq(wt(7, 'windows')), glassT = fq(wt(7, 'glass'));
  const forestT = fq(wt(8, 'forest')), stamp1300 = fq(wt(8, 'thirteen')), beamsT = fq(wt(8, 'beams'));
  const gargT = fq(wt(9, 'gargoyles')), spoutT = fq(wt(9, 'spouts')), awayT = fq(wt(9, 'off'));
  const towersT = fq(wt(10, 'towers')), stamp70 = fq(wt(10, 'seventy')), tallerT = fq(wt(10, 'taller'));
  const fireT = fq(wt(11, 'fire')), spireT = fq(wt(11, 'spire')), heldT = fq(wt(11, 'held'));
  const reopenT = fq(wt(12, 'reopened')), roofT = fq(wt(12, 'roof'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['nobody', 'finished', 'eleven sixty', 'two hundred', 'scaffolding', 'ropes', 'giant wheels', 'seine', 'oxen', 'pointed arch', 'sideways', 'ribs', 'vault', 'flying buttresses', 'half arches', 'thin', 'windows', 'colored glass', 'forest', 'oak trees', 'gargoyles', 'rain spouts', 'seventy meters', 'fire', 'spire', 'held', 'reopened', 'brand new roof'];
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const chunks = []; let cur = [];
  WORDS.forEach((w, i) => {
    cur.push(w); const nx = WORDS[i + 1];
    if (cur.length === 3 || /[,.?!]$/.test(w.w) || !nx || nx.s !== w.s) { chunks.push(cur); cur = []; }
  });
  const subtitles = chunks.map((c, k) => {
    let a = c[0].a - 0.04, b = c[c.length - 1].b + 0.12;
    if (k + 1 < chunks.length) { const n = chunks[k + 1][0].a - 0.04; if (n - c[c.length - 1].b < 0.5) b = n; }
    const text = c.map((w) => w.w).join(' '), low = ' ' + clean(text) + ' ';
    const key = KEYS.some((x) => x.split(' ').every((p) => low.includes(' ' + p + ' ')));
    return { t: +a.toFixed(3), end: +b.toFixed(3), text, key };
  });

  const markers = {};
  shots.forEach((s) => { markers[s.name] = s.t0 + 0.6; });
  markers.crane = { t: craneHits[0], sync: 'v' };
  markers.fire = { t: fireT, sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW NOTRE-DAME WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq, cyc,
    stampNobody, stampFinished, stamp1163, stamp180, scaffT, wheelT, craneHits, boatT, oxenT, dragHits, pointedT, sidewaysT, downT, ribsT, vaultT, wallsT, buttT, halfT, fingersT, thinT, windowsT, glassT,
    forestT, stamp1300, beamsT, gargT, spoutT, awayT, towersT, stamp70, tallerT, fireT, spireT, heldT, reopenT, roofT, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
