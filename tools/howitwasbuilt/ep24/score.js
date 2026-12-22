// THE SCORE — Ep 24 "How Neuschwanstein was built" (2D, Stil v3). Voice timing (Gemini Sadachbia, sentence bounds from the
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
  const NAMES = ['hook', 'map', 'ludwig', 'blast', 'stone', 'brick', 'crane', 'steel', 'tech', 'rooms', 'cost', 'death', 'today', 'end'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const spread = (a, b, n) => { const L = []; for (let i = 0; i < n; i++) L.push(fq(a + (b - a) * i / Math.max(1, n - 1))); return L; };
  const E = {};
  const add = (name, si, word, n = 0) => { E[name] = fq(wt(si, word, n)); };
  [['medievalT', 0, 'medieval'], ['startedT', 0, 'started'], ['eighteenT', 0, 'eighteen'], ['skeletonT', 0, 'skeleton'], ['steelT', 0, 'steel'],
   ['neuschT', 1, 'neuschwanstein'], ['gorgeT', 1, 'gorge'], ['fussenT', 1, 'fssen'], ['alpsT', 1, 'alps'],
   ['ludwigT', 2, 'ludwig'], ['knightT', 2, 'knights'], ['operasT', 2, 'operas'], ['lovedT', 2, 'loved'],
   ['blastedT', 3, 'blasted'], ['ruinsT', 3, 'ruins'], ['loweredT', 3, 'lowered'], ['eightT', 3, 'eight'], ['metersT', 3, 'meters'],
   ['foundT', 4, 'foundation'], ['laidT', 4, 'laid'], ['septT', 4, 'september'], ['fifthT', 4, 'fifth'],
   ['limeT', 5, 'limestone'], ['brickT', 5, 'brick'], ['fourHT', 5, 'four'], ['yearsT', 5, 'years'],
   ['craneT', 6, 'crane'], ['liftedT', 6, 'lifted'], ['threeHT', 6, 'three'], ['menT', 6, 'men'], ['nightT', 6, 'night'], ['lampT', 6, 'lamp'],
   ['throneT', 7, 'throne'], ['bigT', 7, 'big'], ['aloneT', 7, 'alone'], ['frameT', 7, 'frame'], ['steel2T', 7, 'steel'],
   ['heatingT', 8, 'heating'], ['waterT', 8, 'water'], ['toiletsT', 8, 'toilets'], ['phoneT', 8, 'telephone'],
   ['plannedT', 9, 'planned'], ['twoHT', 9, 'two'], ['roomsT', 9, 'rooms'], ['fifteenT', 9, 'fifteen'], ['finishedT', 9, 'finished'],
   ['costT', 10, 'cost'], ['sixT', 10, 'six'], ['millionT', 10, 'million'], ['twiceT', 10, 'twice'], ['estimateT', 10, 'estimate'],
   ['diedYT', 11, 'eightysix'], ['diedT', 11, 'died'], ['weeksT', 11, 'weeks'], ['openedT', 11, 'opened'], ['visitorsT', 11, 'visitors'],
   ['todayT', 12, 'today'], ['millionPT', 12, 'million'], ['walkT', 12, 'walk'], ['dreamT', 12, 'dream'],
   ['heartT', 13, 'heart'], ['finishedQT', 13, 'finished'], ['dreamQT', 13, 'dream'],
  ].forEach(([n, si, w, k]) => add(n, si, w, k));
  // three blasts on the ridge, bricks stack up, four beams of the steel frame
  const blastHits = spread(wt(3, 'blasted'), wt(3, 'lowered'), 3);
  const brickHits = spread(wt(5, 'brick'), wt(5, 'years'), 8);
  const beamHits = spread(wt(7, 'big'), wt(7, 'steel'), 4);
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['medieval', 'eighteen sixtynine', 'skeleton', 'steel', 'neuschwanstein', 'bavarian alps', 'ludwig', 'operas', 'blasted', 'eight meters',
    'foundation stone', 'september', 'limestone', 'brick', 'four hundred thousand', 'steam crane', 'three hundred', 'oil lamp', 'throne hall', 'frame',
    'heating', 'warm water', 'toilets', 'telephone', 'two hundred rooms', 'fifteen', 'million', 'twice', 'died', 'six weeks', 'visitors', 'dream', 'heart'];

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

  const TITLE = 'HOW NEUSCHWANSTEIN WAS BUILT';
  const SCORE = Object.assign({ FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    blastHits, brickHits, beamHits, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } }, E);
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
