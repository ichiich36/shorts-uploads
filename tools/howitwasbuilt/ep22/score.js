// THE SCORE — Ep 22 "How the Terracotta Army was built" (2D, Stil v3). Voice timing (Gemini Sadachbia, sentence bounds from the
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
  const NAMES = ['hook', 'map', 'line', 'legs', 'torso', 'heads', 'mark', 'kiln', 'weapons', 'pit', 'roof', 'found', 'paint', 'end'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const spread = (a, b, n) => { const L = []; for (let i = 0; i < n; i++) L.push(fq(a + (b - a) * i / Math.max(1, n - 1))); return L; };
  const E = {};
  const add = (name, si, word, n = 0) => { E[name] = fq(wt(si, word, n)); };
  [['eightT', 0, 'eight'], ['soldiersT', 0, 'soldiers'], ['handT', 0, 'hand'], ['faceT', 0, 'face'],
   ['armyT', 1, 'terracotta'], ['xianT', 1, 'xian'], ['chinaT', 1, 'china'], ['emperorT', 1, 'emperor'], ['qinT', 1, 'qin'],
   ['trickT', 2, 'trick'], ['assemblyT', 2, 'assembly'], ['twoT', 2, 'two'], ['factoriesT', 2, 'factories'],
   ['legsT', 3, 'legs'], ['solidT', 3, 'solid'], ['pillarsT', 3, 'pillars'], ['carryT', 3, 'carry'], ['heavyT', 3, 'heavy'], ['bodyT', 3, 'body'],
   ['coiledT', 4, 'coiled'], ['ropesT', 4, 'ropes'], ['hollowT', 4, 'hollow'], ['torsoT', 4, 'torso'], ['potT', 4, 'pot'],
   ['headsT', 5, 'heads'], ['tenT', 5, 'ten'], ['moldsT', 5, 'molds'], ['sculptorsT', 5, 'sculptors'], ['beardsT', 5, 'beards'], ['hairT', 5, 'hair'], ['earsT', 5, 'ears'], ['byhandT', 5, 'hand'],
   ['workshopT', 6, 'workshop'], ['scratchedT', 6, 'scratched'], ['nameT', 6, 'name'], ['badT', 6, 'bad'], ['tracedT', 6, 'traced'],
   ['firedT', 7, 'fired'], ['thousandT', 7, 'thousand'], ['degreesT', 7, 'degrees'], ['paintedT', 7, 'painted'], ['brightT', 7, 'bright'], ['colorsT', 7, 'colors'],
   ['bronzeT', 8, 'bronze'], ['weaponsT', 8, 'weapons'], ['handsT', 8, 'hands'], ['fortyT', 8, 'forty'], ['piecesT', 8, 'pieces'],
   ['biggestT', 9, 'biggest'], ['pitT', 9, 'pit'], ['elevenT', 9, 'eleven'], ['corridorsT', 9, 'corridors'], ['floorT', 9, 'floor'], ['bricksT', 9, 'bricks'],
   ['woodenT', 10, 'wooden'], ['beamsT', 10, 'beams'], ['roofT', 10, 'roof'], ['reedT', 10, 'reed'], ['matsT', 10, 'mats'], ['earthT', 10, 'earth'],
   ['vanishedT', 11, 'vanished'], ['y1974T', 11, 'nineteen'], ['farmersT', 11, 'farmers'], ['diggingT', 11, 'digging'], ['wellT', 11, 'well'], ['hitT', 11, 'hit'], ['cheadT', 11, 'head'],
   ['paintT', 12, 'paint'], ['dryT', 12, 'dry'], ['curlT', 12, 'curl'], ['fifteenT', 12, 'fifteen'], ['secondsT', 12, 'seconds'],
   ['buildT', 13, 'build'], ['bodiesT', 13, 'bodies'], ['carveT', 13, 'carve'], ['facesT', 13, 'faces'],
  ].forEach(([n, si, w, k]) => add(n, si, w, k));
  // six clay coils land one by one from "coiled" to "torso"
  const coilHits = spread(wt(4, 'coiled'), wt(4, 'torso'), 6);
  // the three hand-made details pop on their words
  const detailHits = [E.beardsT, E.hairT, E.earsT];
  // beams of the roof drop in a row from "wooden" to "roof"
  const beamHits = spread(wt(10, 'wooden'), wt(10, 'roof') + 0.2, 5);
  // the spade bites while the farmers dig
  const digHits = (() => { const L = []; for (let t = wt(11, 'farmers'); t < wt(11, 'hit') - 0.1; t += 0.42) L.push(fq(t)); return L; })();
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['eight thousand', 'clay soldiers', 'different face', 'terracotta army', 'xian', 'china', 'qin shi huang', 'assembly line', 'two thousand', 'factories',
    'solid', 'pillars', 'heavy body', 'coiled', 'ropes', 'hollow torso', 'giant pot', 'ten', 'molds', 'beards', 'hair', 'ears', 'workshop', 'name', 'traced',
    'fired', 'thousand degrees', 'bright colors', 'bronze weapons', 'forty thousand', 'biggest pit', 'eleven', 'corridors', 'bricks', 'wooden beams', 'roof', 'reed mats', 'earth',
    'vanished', 'nineteen seventyfour', 'well', 'clay head', 'paint', 'curl', 'fifteen seconds', 'bodies', 'faces'];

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

  const TITLE = 'HOW THE TERRACOTTA ARMY WAS BUILT';
  const SCORE = Object.assign({ FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    coilHits, detailHits, beamHits, digHits, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } }, E);
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
