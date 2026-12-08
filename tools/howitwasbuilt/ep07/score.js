// THE SCORE — Ep 07 "How Hagia Sophia was built". Voice timing (Kokoro bm_fable) drives every shot,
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
  const NAMES = ['hook', 'emperor', 'crowd', 'muscle', 'bricks', 'mortar', 'arches', 'dome', 'light', 'lean', 'fall', 'rebuild', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // the shared work cycle: hits at t = n + 0.6 (Karim's hand is computed with +0.1 drag)
  const cyc = (name, from, tail = 0.2) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < S0.t1 - tail) L.push(t); } return L; };
  const stampBig = fq(wt(0, 'thousand'));
  const crackT = fq(wt(0, 'fell'));
  const stamp532 = fq(wt(1, 'five'));
  const fireT = fq(wt(1, 'burned'));
  const stamp10k = fq(wt(2, 'ten'));
  const stamp6 = fq(wt(2, 'six'));
  const xEngine = fq(wt(3, 'engines')), xSteel = fq(wt(3, 'steel'));
  const liftHits = cyc('muscle', wt(3, 'ropes') - 0.3);
  const brickHits = cyc('bricks', 0);
  const lighterT = fq(wt(4, 'lighter'));
  const layHits = cyc('mortar', 0, 0.3);
  const thickT = fq(wt(5, 'thick'));
  const archT = [fq(wt(6, 'arches')), fq(wt(6, 'piers'))];
  const pendT = fq(wt(6, 'triangles')), circleT = fq(wt(6, 'circle'));
  const domeT = fq(wt(7, 'dome')), stamp30 = fq(wt(7, 'thirty')), winT = fq(wt(7, 'forty'));
  const floatT = fq(wt(8, 'float'));
  const softT = fq(wt(9, 'soft')), outT = fq(wt(9, 'outward'));
  const stamp558 = fq(wt(10, 'five'));
  const quake = { t0: fq(wt(10, 'earthquakes')), crash: fq(wt(10, 'crashing')) };
  const higherT = fq(wt(11, 'higher')), downT = fq(wt(11, 'down'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['biggest', 'thousand years', 'fell', 'five thirty', 'riots', 'ten thousand', 'six years', 'engines', 'steel', 'muscle', 'bricks', 'lighter', 'mortar', 'thick', 'arches', 'pendentives', 'circle', 'thirty meters', 'forty windows', 'float', 'soft', 'outward', 'fifty eight', 'earthquakes', 'crashing', 'higher', 'steeper', 'backup dome'];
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
  markers.crack = { t: crackT, sync: 'av' };
  markers.lift = { t: liftHits[0], sync: 'av' };
  markers.brick = { t: brickHits[1], sync: 'av' };
  markers.lay = { t: layHits[1], sync: 'av' };
  markers.crash = { t: quake.crash, sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW HAGIA SOPHIA WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq, stampBig, crackT, stamp532, fireT, stamp10k, stamp6, xEngine, xSteel, liftHits, brickHits, lighterT, layHits, thickT, archT, pendT, circleT, domeT, stamp30, winT, floatT, softT, outT, stamp558, quake, higherT, downT, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
