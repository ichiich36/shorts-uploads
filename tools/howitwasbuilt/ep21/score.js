// THE SCORE — Ep 21 "How Mont-Saint-Michel was built" (2D, Stil v3). Voice timing (Gemini Sadachbia, sentence bounds from the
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
  const NAMES = ['hook', 'map', 'peak', 'crypts', 'boat', 'tide', 'ramp', 'merveille', 'years', 'gothic', 'prison', 'wheel', 'end'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const eightyT = fq(wt(0, 'eighty')), rockT = fq(wt(0, 'rock')), seaT = fq(wt(0, 'sea')), notT = fq(wt(0, 'not')), islandT = fq(wt(0, 'island'));
  const montT = fq(wt(1, 'montsaintmichel')), normT = fq(wt(1, 'normandy')), franceT = fq(wt(1, 'france'));
  const monksT = fq(wt(2, 'monks')), wantedT = fq(wt(2, 'wanted')), topT = fq(wt(2, 'top', 1)), sharpT = fq(wt(2, 'sharp')), peakT = fq(wt(2, 'peak'));
  const fourT = fq(wt(3, 'four')), cryptsT = fq(wt(3, 'crypts')), tableT = fq(wt(3, 'table')), legsT = fq(wt(3, 'legs')), setT = fq(wt(3, 'set')), churchT = fq(wt(3, 'church'));
  // the four crypts land one by one from "four" to just after "crypts"
  const cryptHits = (() => { const a = wt(3, 'four') - 0.05, b = wt(3, 'peak') + 0.1, L = []; for (let i = 0; i < 4; i++) L.push(fq(a + (b - a) * i / 3)); return L; })();
  const boatT = fq(wt(4, 'boat')), chauseyT = fq(wt(4, 'chausey')), thirtyT = fq(wt(4, 'thirty')), kmT = fq(wt(4, 'kilometers'));
  const landT = fq(wt(5, 'land')), highT = fq(wt(5, 'high')), riseT = fq(wt(5, 'rises')), fifteenT = fq(wt(5, 'fifteen')), metersT = fq(wt(5, 'meters'));
  const blockT = fq(wt(6, 'block')), draggedT = fq(wt(6, 'dragged')), rampT = fq(wt(6, 'ramp')), sledgeT = fq(wt(6, 'sledge'));
  // pulls on the rope: every 0.9 s through the ramp shot
  const pullHits = (() => { const S0 = shot('ramp'), L = []; for (let t = S0.t0 + 0.7; t < S0.t1 - 0.3; t += 0.9) L.push(fq(t)); return L; })();
  const cliffT = fq(wt(7, 'cliff')), merveilleT = fq(wt(7, 'merveille')), threeT = fq(wt(7, 'three')), hallsT = fq(wt(7, 'halls')), cloisterT = fq(wt(7, 'cloister')), roofT = fq(wt(7, 'roof'));
  const floorHits = [fq(wt(7, 'three')), fq(wt(7, 'floors')), fq(wt(7, 'halls'))];
  const seventeenT = fq(wt(8, 'seventeen')), y1211T = fq(wt(8, 'twelve', 0)), y1228T = fq(wt(8, 'twelve', 1));
  const yearT = fq(wt(9, 'fourteen')), collapsedT = fq(wt(9, 'collapsed')), rebuiltT = fq(wt(9, 'rebuilt')), gothicT = fq(wt(9, 'gothic')), tallerT = fq(wt(9, 'taller')), lighterT = fq(wt(9, 'lighter'));
  const centT = fq(wt(10, 'centuries')), napoleonT = fq(wt(10, 'napoleon')), prisonT = fq(wt(10, 'prison'));
  const sixT = fq(wt(11, 'six')), prisonersT = fq(wt(11, 'prisoners')), wheelT = fq(wt(11, 'wheel')), haulT = fq(wt(11, 'haul')), tonneT = fq(wt(11, 'twotonne')), wallT = fq(wt(11, 'wall'));
  const stillT = fq(wt(12, 'still')), walkT = fq(wt(12, 'walk')), rowT = fq(wt(12, 'row')), bayT = fq(wt(12, 'bay'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['eighty meters', 'rock', 'sea', 'not one', 'island', 'montsaintmichel', 'normandy', 'france', 'monks', 'very top', 'sharp', 'granite peak',
    'four crypts', 'table legs', 'church', 'boat', 'chausey', 'thirty', 'kilometers', 'high tide', 'fifteen meters', 'ramp', 'wooden sledge',
    'merveille', 'three floors', 'halls', 'cloister', 'garden', 'roof', 'seventeen years', 'twelve eleven', 'twelve twentyeight', 'fourteen twentyone', 'collapsed', 'gothic', 'taller', 'lighter',
    'napoleon', 'prison', 'six prisoners', 'wooden wheel', 'twotonne', 'wheel', 'walk', 'row'];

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
  markers.collapse = { t: collapsedT, sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW MONT-SAINT-MICHEL WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    eightyT, rockT, seaT, notT, islandT, montT, normT, franceT, monksT, wantedT, topT, sharpT, peakT, fourT, cryptsT, tableT, legsT, setT, churchT, cryptHits,
    boatT, chauseyT, thirtyT, kmT, landT, highT, riseT, fifteenT, metersT, blockT, draggedT, rampT, sledgeT, pullHits,
    cliffT, merveilleT, threeT, hallsT, cloisterT, roofT, floorHits, seventeenT, y1211T, y1228T,
    yearT, collapsedT, rebuiltT, gothicT, tallerT, lighterT, centT, napoleonT, prisonT, sixT, prisonersT, wheelT, haulT, tonneT, wallT,
    stillT, walkT, rowT, bayT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
