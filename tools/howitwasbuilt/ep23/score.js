// THE SCORE — Ep 23 "How the Ellora Caves were built" (2D, Stil v3). Voice timing (Gemini Sadachbia, sentence bounds from the
// pauses, word times spread by syllables) drives every shot, sound effect and subtitle. song.js and film.js both read these events.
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
  const NAMES = ['hook', 'map', 'basalt', 'faiths', 'carve', 'chisel', 'monastery', 'wood', 'nofall', 'trench', 'tonnes', 'paint', 'monsoon', 'end'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const spread = (a, b, n) => { const L = []; for (let i = 0; i < n; i++) L.push(fq(a + (b - a) * i / Math.max(1, n - 1))); return L; };
  const E = {};
  const add = (name, si, word, n = 0) => { E[name] = fq(wt(si, word, n)); };
  [['t34T', 0, 'thirtyfour'], ['templesT', 0, 'temples'], ['notT', 0, 'not'], ['builtT', 0, 'built'], ['carvedT', 0, 'carved'], ['cliffT', 0, 'cliff'],
   ['elloraT', 1, 'ellora'], ['mahaT', 1, 'maharashtra'], ['indiaT', 1, 'india'],
   ['basaltT', 2, 'basalt'], ['lavaT', 2, 'lava'], ['runsT', 2, 'runs'], ['twoT', 2, 'two'], ['kmT', 2, 'kilometers'],
   ['buddhT', 3, 'buddhists'], ['hindusT', 3, 'hindus'], ['jainsT', 3, 'jains'], ['fourT', 3, 'four'], ['yearsT', 3, 'years'],
   ['buildingT', 4, 'building'], ['addsT', 4, 'adds'], ['carvingT', 4, 'carving'], ['awayT', 4, 'away'], ['neverT', 4, 'never'], ['backT', 4, 'back'],
   ['roughedT', 5, 'roughed'], ['pointT', 5, 'point'], ['chiselsT', 5, 'chisels'], ['smoothedT', 5, 'smoothed'], ['handT', 5, 'hand'],
   ['monksT', 6, 'monks'], ['monasteryT', 6, 'monastery'], ['threeT', 6, 'three'], ['storeysT', 6, 'storeys'], ['rockT', 6, 'rock'],
   ['caveT', 7, 'cave'], ['tenT', 7, 'ten'], ['beamsT', 7, 'beams'], ['exactlyT', 7, 'exactly'], ['woodT', 7, 'wood'],
   ['partT', 8, 'part'], ['mountainT', 8, 'mountain'], ['nothingT', 8, 'nothing'], ['fallT', 8, 'fall'],
   ['biggestT', 9, 'biggest'], ['kailasaT', 9, 'kailasa'], ['trenchesT', 9, 'trenches'], ['blockT', 9, 'block'],
   ['twoHT', 10, 'two'], ['tonnesT', 10, 'tonnes'], ['carriedT', 10, 'carried'], ['basketT', 10, 'basket'], ['basket2T', 10, 'basket', 1],
   ['plasteredT', 11, 'plastered'], ['limeT', 11, 'lime'], ['paintedT', 11, 'painted'], ['brightT', 11, 'bright'], ['colorsT', 11, 'colors'],
   ['monsoonT', 12, 'monsoon'], ['waterfallT', 12, 'waterfall'], ['poursT', 12, 'pours'], ['cavesT', 12, 'caves'],
   ['wrongT', 13, 'wrong'], ['hitT', 13, 'hit'], ['noseT', 13, 'nose'], ['foreverT', 13, 'forever'], ['dareT', 13, 'dare'], ['chiselT', 13, 'chisel'],
  ].forEach(([n, si, w, k]) => add(n, si, w, k));
  // chisel strikes through the chisel shot (1 per 0.55 s), the three storeys land one by one, trenches cut one by one
  const chiselHits = (() => { const S0 = shot('chisel'), L = []; for (let t = S0.t0 + 0.45; t < S0.t1 - 0.3; t += 0.55) L.push(fq(t)); return L; })();
  const storeyHits = spread(wt(6, 'three'), wt(6, 'rock'), 3);
  const trenchHits = spread(wt(9, 'three'), wt(9, 'around') + 0.1, 3);
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['thirtyfour temples', 'not one', 'carved', 'one cliff', 'ellora caves', 'maharashtra', 'western india', 'basalt', 'hardened lava', 'two kilometers',
    'buddhists', 'hindus', 'jains', 'four hundred years', 'adds', 'takes it away', 'never', 'point chisels', 'smoothed', 'by hand', 'monastery', 'three storeys', 'rock',
    'cave ten', 'stone beams', 'wood', 'mountain', 'fall down', 'kailasa', 'three trenches', 'giant block', 'two hundred thousand tonnes', 'basket', 'lime', 'bright colors',
    'monsoon', 'waterfall', 'wrong hit', 'nose', 'forever', 'chisel'];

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

  const TITLE = 'HOW THE ELLORA CAVES WERE BUILT';
  const SCORE = Object.assign({ FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    chiselHits, storeyHits, trenchHits, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } }, E);
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
