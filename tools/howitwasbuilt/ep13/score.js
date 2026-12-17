// THE SCORE — Ep 13 "How the Taj Mahal was built". Voice timing (Gemini Sadachbia, estimated word times) drives every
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
  const NAMES = ['hook', 'emperor', 'wells', 'platform', 'marble', 'ramp', 'dome', 'inlay', 'letters', 'minarets', 'scaffold', 'legend', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const workersT = fq(wt(0, 'twenty')), eleT = fq(wt(0, 'elephants')), stamp22 = fq(wt(0, 'twentytwo')), tombT = fq(wt(0, 'tomb'));
  const stamp1631 = fq(wt(1, 'sixteen')), lostT = fq(wt(1, 'lost')), mumtazT = fq(wt(1, 'mumtaz')), orderT = fq(wt(1, 'ordered')), beautT = fq(wt(1, 'beautiful'));
  const yamunaT = fq(wt(2, 'yamuna')), wellsT = fq(wt(2, 'wells')), stoneT = fq(wt(2, 'stone')), foundT = fq(wt(2, 'foundation'));
  const digHits = cyc('wells', 0, 0.2);
  const brickT = fq(wt(3, 'brick')), floodT = fq(wt(3, 'floods')), raisedT = fq(wt(3, 'raised'));
  const brickHits = cyc('platform', 0, 0.2);
  const makranaT = fq(wt(4, 'makrana')), stamp300 = fq(wt(4, 'three')), oxenT = fq(wt(4, 'oxen')), ele2T = fq(wt(4, 'elephants'));
  const rampT = fq(wt(5, 'ramp')), packedT = fq(wt(5, 'packed')), stamp15 = fq(wt(5, 'fifteen'));
  const ramHits = cyc('ramp', 0, 0.2);
  const domeT = fq(wt(6, 'dome')), brickInT = fq(wt(6, 'brick')), wrapT = fq(wt(6, 'wrapped')), stamp73 = fq(wt(6, 'seventythree'));
  const flowersT = fq(wt(7, 'flowers')), filledT = fq(wt(7, 'filled')), stamp28 = fq(wt(7, 'twentyeight')), preciousT = fq(wt(7, 'precious'));
  const chiselHits = cyc('inlay', 0, 0.2, wt(7, 'filled') - 0.1), inlayHits = cyc('inlay', wt(7, 'filled') - 0.1, 0.2);
  const gateT = fq(wt(8, 'gate')), biggerT = fq(wt(8, 'bigger')), belowT = fq(wt(8, 'below')), evenT = fq(wt(8, 'even'));
  const fourT = fq(wt(9, 'four')), leanT = fq(wt(9, 'lean')), quakeT = fq(wt(9, 'earthquake')), awayT = fq(wt(9, 'away'));
  const finishedT = fq(wt(10, 'finished')), scaffT = fq(wt(10, 'scaffolding')), hugeT = fq(wt(10, 'huge')), yearsT = fq(wt(10, 'years'));
  const legendT = fq(wt(11, 'legend')), keepT = fq(wt(11, 'keep')), brick2T = fq(wt(11, 'brick')), carriedT = fq(wt(11, 'carried'));
  const vanishT = fq(wt(12, 'vanished')), nightT = fq(wt(12, 'overnight')), fastestT = fq(wt(12, 'fastest')), crewT = fq(wt(12, 'crew'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  const KEYS = ['twenty thousand', 'thousand elephants', 'twentytwo years', 'taj mahal', 'sixteen thirtyone', 'mumtaz mahal', 'most beautiful', 'yamuna', 'wells', 'stone', 'rubble', 'platform', 'brick', 'floods', 'makrana', 'three hundred', 'oxen', 'elephants', 'packed earth', 'fifteen kilometers', 'marble', 'seventythree meters', 'flowers', 'twentyeight kinds', 'precious stones', 'bigger', 'perfectly even', 'lean', 'outward', 'earthquake', 'fall away', 'scaffolding', 'years', 'legend', 'keep', 'overnight', 'fastest', 'cleanup crew'];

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
  markers.ram = { t: ramHits[1] || ramHits[0], sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW THE TAJ MAHAL WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    workersT, eleT, stamp22, tombT, stamp1631, lostT, mumtazT, orderT, beautT, yamunaT, wellsT, stoneT, foundT, digHits, brickT, floodT, raisedT, brickHits,
    makranaT, stamp300, oxenT, ele2T, rampT, packedT, stamp15, ramHits, domeT, brickInT, wrapT, stamp73, flowersT, filledT, stamp28, preciousT, chiselHits, inlayHits,
    gateT, biggerT, belowT, evenT, fourT, leanT, quakeT, awayT, finishedT, scaffT, hugeT, yearsT, legendT, keepT, brick2T, carriedT, vanishT, nightT, fastestT, crewT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
