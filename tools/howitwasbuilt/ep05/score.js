// THE SCORE — Ep 05 "How the Parthenon was built". Voice timing (Kokoro bm_fable) drives every shot,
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
  const clock = makeClock({ bpm: 84, offset: 0.3 });
  const { T, BEAT } = clock;
  const SENTS = TM.sents.map(([a, b, text]) => ({ a, b, text }));
  const WORDS = TM.words;
  const DURATION = +(SENTS[SENTS.length - 1].b + 2.8).toFixed(2);

  // one shot per sentence; the cut sits in the middle of the pause before it
  const NAMES = ['hook', 'years', 'quarry', 'haul', 'drums', 'crane', 'plug', 'clamps', 'joints', 'floor', 'lean', 'blast', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  // time of a word in sentence si (first match of the cleaned word, n-th occurrence)
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  // every hit sits on a frame boundary, so picture and sound land on the same frame
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const stampYears = fq(wt(1, 'nine'));
  const stampMiles = fq(wt(2, 'ten'));
  // quarry: hammer on the wedge, the shared pound cycle (hit at t = n + 0.6, Karim's hand computed with +0.1 drag)
  const QU = shot('quarry');
  const hammerHits = [];
  for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > QU.t0 + 0.6 && t < QU.t1 - 0.2) hammerHits.push(t); }
  const stampTons = fq(wt(3, 'tons'));
  const stampDrums = fq(wt(4, 'ten'));
  // crane: the drum rises from 'lifted', swings over and lands on the column on 'place'
  const lift = { t0: fq(wt(5, 'lifted')), land: fq(wt(5, 'place')) };
  const click = fq(wt(6, 'lined'));
  const clampDrop = fq(wt(7, 'clamps'));
  const pour = { t0: fq(wt(7, 'molten') - 0.2), t1: fq(wt(7, 'molten') + 1.3) };
  const knife = fq(wt(8, 'fit'));
  const rise = fq(wt(9, 'rises'));
  const straight = { t0: fq(wt(10, 'below')), t1: fq(wt(10, 'straight')) };
  const blast = fq(wt(11, 'blast'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['straight', 'nine', 'marble', 'ten miles', 'thousand tons', 'drums', 'cranes', 'plug', 'mortar', 'lead', 'knife', 'four inches', 'inward', 'straight', 'blast', 'illusion'];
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
  markers.hammer = { t: hammerHits[2], sync: 'av' };
  markers.tons = { t: stampTons, sync: 'av' };
  markers.land = { t: lift.land, sync: 'av' };
  markers.click = { t: click, sync: 'av' };
  markers.knife = { t: knife, sync: 'av' };
  markers.blast = { t: blast, sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW THE PARTHENON WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, stampYears, stampMiles, hammerHits, stampTons, stampDrums, lift, click, clampDrop, pour, knife, rise, straight, blast, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
