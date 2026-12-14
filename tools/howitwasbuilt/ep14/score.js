// THE SCORE — Ep 14 "How Chichen Itza was built". Voice timing (Gemini Sadachbia, estimated word times) drives every
// shot, sound effect and subtitle. song.js and film.js both read these events.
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
  const NAMES = ['hook', 'quarry', 'chisel', 'tumpline', 'lime', 'inner', 'jaguar', 'terraces', 'stairs', 'math', 'equinox', 'serpent', 'clap'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const metalT = fq(wt(0, 'metal')), wheelsT = fq(wt(0, 'wheels')), animalsT = fq(wt(0, 'animals')), calendarT = fq(wt(0, 'calendar'));
  const thousandT = fq(wt(1, 'thousand')), jungleT = fq(wt(1, 'jungle')), yucT = fq(wt(1, 'yucatan')), limestoneT = fq(wt(1, 'limestone')), groundT = fq(wt(1, 'ground'));
  const cutHits = cyc('quarry', 0, 0.2);
  const obsT = fq(wt(2, 'obsidian')), jadeT = fq(wt(2, 'jade')), struckT = fq(wt(2, 'struck')), hammerT = fq(wt(2, 'hammerstones'));
  const chiselHits = cyc('chisel', 0, 0.2);
  const backT = fq(wt(3, 'back')), strapT = fq(wt(3, 'strap')), foreheadT = fq(wt(3, 'forehead')), tumpT = fq(wt(3, 'tumpline'));
  const burnedT = fq(wt(4, 'burned')), firesT = fq(wt(4, 'fires')), limeT = fq(wt(4, 'lime')), waterT = fq(wt(4, 'water')), mortarT = fq(wt(4, 'mortar'));
  const surpriseT = fq(wt(5, 'surprise')), builtT = fq(wt(5, 'built')), olderT = fq(wt(5, 'older')), smallerT = fq(wt(5, 'smaller'));
  const insideT = fq(wt(6, 'inside')), throneT = fq(wt(6, 'throne')), jaguarT = fq(wt(6, 'jaguar')), jade2T = fq(wt(6, 'jade'));
  const nineT = fq(wt(7, 'nine')), terrT = fq(wt(7, 'terraces')), stamp24 = fq(wt(7, 'twentyfour')), templeT = fq(wt(7, 'temple'));
  // the nine terraces land one by one between the cut and "terraces", the temple on "temple"
  const terrHits = (() => { const a = shot('terraces').t0 + 0.5, b = wt(7, 'terraces') + 0.35, L = []; for (let i = 0; i < 9; i++) L.push(fq(a + (b - a) * i / 8)); return L; })();
  const fourT = fq(wt(8, 'four')), stairsT = fq(wt(8, 'staircases')), stamp91 = fq(wt(8, 'ninetyone'));
  const timesT = fq(wt(9, 'times')), plusT = fq(wt(9, 'plus')), platT = fq(wt(9, 'platform')), stamp365 = fq(wt(9, 'three')), dayT = fq(wt(9, 'day')), yearT = fq(wt(9, 'year'));
  const springT = fq(wt(10, 'spring')), equinoxT = fq(wt(10, 'equinox')), sunT = fq(wt(10, 'sun')), shadowT = fq(wt(10, 'shadow')), serpT = fq(wt(10, 'serpent')), crawlT = fq(wt(10, 'crawling'));
  const bottomT = fq(wt(11, 'bottom')), meetsT = fq(wt(11, 'meets')), headT = fq(wt(11, 'head')), kukT = fq(wt(11, 'kukulcan')), featherT = fq(wt(11, 'feathered'));
  const clapT = fq(wt(12, 'clap')), echoT = fq(wt(12, 'echo')), chirpT = fq(wt(12, 'chirps')), quetzalT = fq(wt(12, 'quetzal')), birdT = fq(wt(12, 'bird'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['no metal', 'no wheels', 'pack animals', 'calendar', 'thousand years', 'yucatan', 'limestone', 'obsidian', 'jade', 'hammerstones', 'back', 'forehead', 'tumpline',
    'huge fires', 'lime', 'mortar', 'surprise', 'older', 'smaller', 'throne', 'red jaguar', 'green jade', 'nine terraces', 'twentyfour meters', 'temple', 'four', 'ninetyone steps',
    'three hundred', 'sixtyfive', 'every day', 'equinox', 'shadow serpent', 'kukulcan', 'feathered serpent', 'clap', 'echo', 'chirps', 'quetzal'];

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
  markers.chisel = { t: chiselHits[3] || chiselHits[0], sync: 'v' }; // a hit inside the close-up (in the wide shot the stone sits behind the subtitles)
  markers.clapHit = { t: clapT, sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW CHICHEN ITZA WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    metalT, wheelsT, animalsT, calendarT, thousandT, jungleT, yucT, limestoneT, groundT, cutHits, obsT, jadeT, struckT, hammerT, chiselHits,
    backT, strapT, foreheadT, tumpT, burnedT, firesT, limeT, waterT, mortarT, surpriseT, builtT, olderT, smallerT, insideT, throneT, jaguarT, jade2T,
    nineT, terrT, stamp24, templeT, terrHits, fourT, stairsT, stamp91, timesT, plusT, platT, stamp365, dayT, yearT,
    springT, equinoxT, sunT, shadowT, serpT, crawlT, bottomT, meetsT, headT, kukT, featherT, clapT, echoT, chirpT, quetzalT, birdT,
    endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
