// THE SCORE — Ep 11 "How Roman aqueducts were built". Voice timing (Gemini Sadachbia, estimated word times) drives every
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
  const NAMES = ['hook', 'map', 'level', 'slope', 'ground', 'quarry', 'crane', 'mortar', 'keystone', 'plaster', 'city', 'crust', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // strikes at n+0.6 s inside a shot (between `from` and `to`)
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const stamp49 = fq(wt(0, 'fortynine')), waterT = fq(wt(0, 'water')), downT = fq(wt(0, 'downhill')), stamp25 = fq(wt(0, 'two'));
  const springT = fq(wt(1, 'spring')), stamp50 = fq(wt(1, 'fifty')), nimesT = fq(wt(1, 'nmes')), stamp17 = fq(wt(1, 'seventeen'));
  const chorT = fq(wt(2, 'chorobates')), sixmT = fq(wt(2, 'six')), grooveT = fq(wt(2, 'water')), slopeT = fq(wt(2, 'slope'));
  const oneT = fq(wt(3, 'one')), threeT = fq(wt(3, 'three')), flowT = fq(wt(3, 'flowed')), rushT = fq(wt(3, 'rushed'));
  const routeT = fq(wt(4, 'route')), noBridgeT = fq(wt(4, 'bridge')), coveredT = fq(wt(4, 'covered')), groundT = fq(wt(4, 'ground'));
  const digHits = cyc('ground', 0, 0.2);
  const valleyT = fq(wt(5, 'valley')), cutT = fq(wt(5, 'cut')), stamp6t = fq(wt(5, 'six'));
  const wedgeHits = cyc('quarry', 0, 0.3);
  const wheelT = fq(wt(6, 'treadwheel')), liftT = fq(wt(6, 'lifted')), landT = fq(wt(6, 'block') - 0.1), stonesT = fq(wt(6, 'stones')), scaffT = fq(wt(6, 'scaffolding'));
  const wildT = fq(wt(7, 'wild')), noT = fq(wt(7, 'no')), cutsT = fq(wt(7, 'cuts')), gravT = fq(wt(7, 'gravity'));
  const frameT = fq(wt(8, 'wooden')), keyT = fq(wt(8, 'dropped') + 0.15), outT = fq(wt(8, 'came'));
  const lineT = fq(wt(9, 'lined')), plasterT = fq(wt(9, 'waterproof')), water9T = fq(wt(9, 'water')), stamp27 = fq(wt(9, 'twentyseven'));
  const trowelHits = cyc('plaster', wt(9, 'lined') - 0.3, 0.2, wt(9, 'water') - 0.2);
  const stamp40k = fq(wt(10, 'forty')), fountT = fq(wt(10, 'fountains')), bathT = fq(wt(10, 'baths')), toiletT = fq(wt(10, 'toilets'));
  const limeT = fq(wt(11, 'lime')), crustT = fq(wt(11, 'crusts')), halfT = fq(wt(11, 'half')), scrapeT = fq(wt(11, 'scraped'));
  const scrapeHits = cyc('crust', wt(11, 'workers') - 0.3, 0.2);
  const standsT = fq(wt(12, 'stands')), romeT = fq(wt(12, 'rome')), bcT = fq(wt(12, 'nineteen')), treviT = fq(wt(12, 'trevi')), coinT = fq(wt(12, 'coin')), splashT = fq(wt(12, 'coin') + 0.7), plumbT = fq(wt(12, 'plumbers'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['fortynine meters', 'two and a half', 'fifty kilometers', 'seventeen meters', 'chorobates', 'water groove', 'one meter', 'three kilometers', 'never rushed', 'in the ground', 'six tonnes', 'treadwheel', 'scaffolding', 'no mortar', 'gravity', 'wooden frame', 'keystone', 'waterproof', 'twentyseven hours', 'forty thousand', 'toilets', 'lime', 'half a meter', 'by hand', 'nineteen bc', 'trevi fountain', 'plumbers'];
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
  // the voice runs over most hits: sound sync is measured on the effects stem (song.js STEMS=1), the mix check uses picture markers
  markers.wedge = { t: wedgeHits[1], sync: 'v' };
  markers.key = { t: keyT, sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW ROMAN AQUEDUCTS WERE BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    stamp49, waterT, downT, stamp25, springT, stamp50, nimesT, stamp17, chorT, sixmT, grooveT, slopeT, oneT, threeT, flowT, rushT,
    routeT, noBridgeT, coveredT, groundT, digHits, valleyT, cutT, stamp6t, wedgeHits, wheelT, liftT, landT, stonesT, scaffT,
    wildT, noT, cutsT, gravT, frameT, keyT, outT, lineT, plasterT, water9T, stamp27, trowelHits, stamp40k, fountT, bathT, toiletT,
    limeT, crustT, halfT, scrapeT, scrapeHits, standsT, romeT, bcT, treviT, coinT, splashT, plumbT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
