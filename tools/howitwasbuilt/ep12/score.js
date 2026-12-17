// THE SCORE — Ep 12 "How Angkor Wat was built". Voice timing (Gemini Sadachbia, estimated word times) drives every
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
  const NAMES = ['hook', 'king', 'moat', 'ground', 'kulen', 'canal', 'rods', 'laterite', 'carve', 'towers', 'unfinished', 'west', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const largestT = fq(wt(0, 'largest')), builtT = fq(wt(0, 'built')), stamp10m = fq(wt(0, 'ten'));
  const stamp1122 = fq(wt(1, 'eleven')), orderT = fq(wt(1, 'ordered')), vishnuT = fq(wt(1, 'vishnu'));
  const dugT = fq(wt(2, 'dug')), stamp190 = fq(wt(2, 'ninety')), stamp5k = fq(wt(2, 'five'));
  const hoeHits = cyc('moat', 0, 0.2);
  const steadyT = fq(wt(3, 'steady')), sandT = fq(wt(3, 'sand')), firmT = fq(wt(3, 'firm')), groundwT = fq(wt(3, 'groundwater'));
  const kulenT = fq(wt(4, 'kulen')), stamp35 = fq(wt(4, 'thirtyfive'));
  const wedgeHits = cyc('kulen', 0, 0.2);
  const stamp15t = fq(wt(5, 'one')), movedT = fq(wt(5, 'moved')), canalT = fq(wt(5, 'canals'));
  const holesT = fq(wt(6, 'holes')), rodsT = fq(wt(6, 'pushed')), liftT = fq(wt(6, 'lift'));
  const drillHits = cyc('rods', 0, 0.2, wt(6, 'pushed') - 0.1);
  const lateriteT = fq(wt(7, 'laterite')), coveredT = fq(wt(7, 'covered')), sandsT = fq(wt(7, 'sandstone')), carveT = fq(wt(7, 'carve'));
  const stamp1000 = fq(wt(8, 'thousand')), battlesT = fq(wt(8, 'battles')), godsT = fq(wt(8, 'gods')), dancersT = fq(wt(8, 'dancers'));
  const carveHits = cyc('carve', 0, 0.2);
  const lotusT = fq(wt(9, 'lotus')), stamp65 = fq(wt(9, 'sixtyfive')), tallestT = fq(wt(9, 'tallest'));
  const towerHits = cyc('towers', 0, 0.3);
  const stamp30 = fq(wt(10, 'thirty')), neverT = fq(wt(10, 'never')), diedT = fq(wt(10, 'died'));
  const westT = fq(wt(11, 'west')), vishnu2T = fq(wt(11, 'vishnu'));
  const equinoxT = fq(wt(12, 'equinox')), sunT = fq(wt(12, 'sun')), towerT = fq(wt(12, 'tower')), photoT = fq(wt(12, 'photo')), nineT = fq(wt(12, 'nine'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['largest', 'ten million', 'eleven twentytwo', 'vishnu', 'moat', 'one hundred', 'ninety meters', 'five kilometers', 'groundwater', 'steady', 'firm', 'kulen', 'thirtyfive', 'one and a half', 'tonnes', 'canals', 'holes', 'wooden rods', 'handles', 'laterite', 'sandstone', 'carve', 'thousand', 'dancers', 'lotus', 'sixtyfive', 'thirty years', 'never finished', 'west', 'equinox', 'central tower', 'sunrise', 'photo spot', 'nine hundred'];

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS0 = ['fortynine meters', 'two and a half', 'fifty kilometers', 'seventeen meters', 'chorobates', 'water groove', 'one meter', 'three kilometers', 'never rushed', 'in the ground', 'six tonnes', 'treadwheel', 'scaffolding', 'no mortar', 'gravity', 'wooden frame', 'keystone', 'waterproof', 'twentyseven hours', 'forty thousand', 'toilets', 'lime', 'half a meter', 'by hand', 'nineteen bc', 'trevi fountain', 'plumbers'];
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
  markers.wedge = { t: wedgeHits[1] || wedgeHits[0], sync: 'v' };
  markers.carve = { t: carveHits[3] || carveHits[0], sync: 'v' }; // hit 3 = cut to the close-up
  markers.end = endCard;

  const TITLE = 'HOW ANGKOR WAT WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    largestT, builtT, stamp10m, stamp1122, orderT, vishnuT, dugT, stamp190, stamp5k, hoeHits, steadyT, sandT, firmT, groundwT, kulenT, stamp35, wedgeHits,
    stamp15t, movedT, canalT, holesT, rodsT, liftT, drillHits, lateriteT, coveredT, sandsT, carveT, stamp1000, battlesT, godsT, dancersT, carveHits,
    lotusT, stamp65, tallestT, towerHits, stamp30, neverT, diedT, westT, vishnu2T, equinoxT, sunT, towerT, photoT, nineT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
