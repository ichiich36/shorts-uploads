// THE SCORE — Forbidden City, 2D-Neufassung. Voice timing (Gemini Sadachbia, word times forced-aligned) drives every shot, sound effect and subtitle. song.js and film.js both read these events.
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
  const DURATION = +(SENTS[SENTS.length - 1].b + 2.4).toFixed(2);

  // one or two shots per sentence; cuts sit on the exact word (word times are forced-aligned with pocketsphinx, see vo/align.py)
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };
  const st = (i) => fq(i ? Math.max(SENTS[i - 1].b + 0.05, SENTS[i].a - 0.22) : 0);
  const CUTS = [['hook', 0], ['plinth', fq(wt(0, 'its') - 0.08)], ['scale', st(1)], ['map', st(2)], ['forest', st(3)], ['drag', st(4)], ['raft', fq(wt(4, 'and') - 0.05)],
    ['quarry', st(5)], ['ice', st(6)], ['sledge', st(7)], ['kiln', st(8)], ['floor', fq(wt(8, 'until') - 0.05)], ['dougong', st(9)], ['quake', st(10)], ['lab', st(11)],
    ['storm', st(12)], ['end', st(13)]];
  const shots = CUTS.map(([name, t0], i) => ({ name, t0, t1: i + 1 < CUTS.length ? CUTS[i + 1][1] : DURATION }));
  const shot = (n) => shots.find((s) => s.name === n);
  const E = {};
  const add = (n, si, w, k = 0) => { E[n] = fq(wt(si, w, k)); };
  [['sixT', 0, 'six'], ['quakesT', 0, 'earthquakes'], ['fixedT', 0, 'fixed'], ['groundT', 0, 'ground'],
   ['thousandT', 1, 'thousand'], ['millionT', 1, 'million'], ['fourteenT', 1, 'fourteen'], ['howT', 1, 'this'], ['forbT', 1, 'forbidden'],
   ['y1406T', 2, '1406'], ['beijingT', 2, 'beijing'], ['palaceT', 2, 'palace'], ['woodT', 3, 'wood'], ['nanmuT', 3, 'nanmu'], ['gorgesT', 3, 'gorges'],
   ['fiveT', 4, 'five'], ['singleT', 4, 'single'], ['threeT', 4, 'three'], ['toBeijT', 4, 'beijing'], ['waitT', 5, 'wait'], ['winterT', 5, 'winter'],
   ['wellT', 6, 'well'], ['halfT', 6, 'half'], ['pouredT', 6, 'poured'], ['iceT', 6, 'ice'],
   ['y1557T', 7, '1557'], ['stoneT', 7, 'stone'], ['tonsT', 7, 'tons'], ['seventyT', 7, 'seventy'], ['daysT', 7, 'days'], ['twenty8T', 7, 'twentyeight'],
   ['goldenT', 8, 'golden'], ['monthsT', 8, 'months'], ['rangT', 8, 'rang'], ['metalT', 8, 'metal'],
   ['upT', 9, 'up'], ['dougongT', 9, 'dougong'], ['lockT', 9, 'lock'], ['nailT', 9, 'nail'], ['shakesT', 10, 'shakes'], ['slidesT', 10, 'slides'], ['swaysT', 10, 'sways'],
   ['testedT', 11, 'tested'], ['magT', 11, 'magnitude'], ['tenT', 11, 'ten'], ['stayedT', 11, 'stayed'], ['standingT', 11, 'standing'],
   ['fireT', 12, 'fire'], ['justT', 12, 'just'], ['lightT', 12, 'lightning'], ['burnedT', 12, 'burned'], ['hallsT', 12, 'halls'],
   ['againT', 13, 'again'], ['stillT', 13, 'still'], ['trustT', 13, 'trust'], ['nailsT', 13, 'nails'],
  ].forEach(([n, si, w, k]) => add(n, si, w, k));
  // dougong: nine pieces click in one after another, the last on "lock"
  E.buildE = fq(E.millionT - 0.25);
  const lockHits = Array.from({ length: 9 }, (_, i) => fq(E.dougongT + 0.05 + (E.lockT + 0.05 - E.dougongT) * i / 8));
  const taps = [fq(E.rangT - 0.25), fq(E.rangT + 0.1), fq(E.metalT + 0.05)];
  const heave = (() => { const s = shot('sledge'), L = []; for (let t = s.t0 + 0.5; t < s.t1; t += 1.1) L.push(fq(t)); return L; })();
  const endCard = +(SENTS[SENTS.length - 1].b + 0.25).toFixed(3);
  const KEYS = ['six hundred years', 'earthquakes', 'fixed', 'ground', 'thousand', 'million', 'fourteen', 'forbidden', '1406', 'beijing', 'nanmu', 'misty gorges', 'five hundred', 'three years', 'wait', 'winter', 'well', 'half kilometre', 'ice', '1557', 'twentythree', 'seventy', 'twentyeight', 'golden bricks', 'months', 'metal', 'secret', 'dougong', 'lock', 'nail', 'shakes', 'slides', 'sways', 'magnitude', 'stayed', 'fire', 'lightning', 'burned', 'again', 'still standing', 'trust', 'nails'];

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const clean = (s) => s.toLowerCase().replace(/-/g, '').replace(/[^a-z0-9 ]/g, '');
  const chunks = []; let cur = [];
  WORDS.forEach((w, i) => {
    cur.push(w); const nx = WORDS[i + 1];
    if (cur.length === 3 || /[,.?!:]$/.test(w.w) || !nx || nx.s !== w.s) { chunks.push(cur); cur = []; }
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
  markers.end = endCard;

  const TITLE = 'HOW THE FORBIDDEN CITY WAS BUILT';
  const SCORE = Object.assign({ FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    lockHits, taps, heave, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } }, E);
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
