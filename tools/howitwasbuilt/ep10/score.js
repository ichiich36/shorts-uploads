// THE SCORE — Ep 10 "How the Eiffel Tower was built". Voice timing (Gemini Sadachbia, estimated word times) drives every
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
  const NAMES = ['hook', 'drawings', 'factory', 'horses', 'found', 'legs', 'jacks', 'cranes', 'rivets', 'shrink', 'paint', 'summer', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // strikes at n+0.6 s inside a shot (between `from` and `to`)
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const stamp2y = fq(wt(0, 'two')), stamp18k = fq(wt(0, 'eighteen')), kitT = fq(wt(0, 'kit'));
  const snapHits = cyc('hook', 0, 0.2);
  const stamp1887 = fq(wt(1, 'eighteen')), drewT = fq(wt(1, 'drew')), stamp5000 = fq(wt(1, 'five'));
  const sheetHits = cyc('drawings', wt(1, 'drew'));
  const factoryT = fq(wt(2, 'factory')), tenthT = fq(wt(2, 'tenth'));
  const drillHits = cyc('factory', wt(2, 'cut') - 0.3);
  const horseT = fq(wt(3, 'horses')), streetT = fq(wt(3, 'streets')), stamp3t = fq(wt(3, 'three'));
  const hoofHits = cyc('horses', 0, 0.2, wt(3, 'and'));
  const digHits = cyc('found', wt(4, 'dug') - 0.3, 0.2, wt(4, 'set'));
  const foundT = fq(wt(4, 'foundations')), legsT = fq(wt(4, 'legs')), stoneT = fq(wt(4, 'stone'));
  const leanT = fq(wt(5, 'leaned')), woodT = fq(wt(5, 'wooden')), metT = fq(wt(5, 'met'));
  const jackT = fq(wt(6, 'hydraulic')), sandT = fq(wt(6, 'sand')), feetT = fq(wt(6, 'feet'));
  const pumpHits = cyc('jacks', wt(6, 'hydraulic') - 0.3, 0.2, wt(6, 'sand') - 0.2);
  const craneT = fq(wt(7, 'cranes')), climbT = fq(wt(7, 'climbed')), railsT = fq(wt(7, 'rails')), elevT = fq(wt(7, 'elevators'));
  const stamp25m = fq(wt(8, 'two')), redT = fq(wt(8, 'red')), fourT = fq(wt(8, 'four'));
  const rivetHits = cyc('rivets', wt(8, 'two') - 0.3);
  const coolT = fq(wt(9, 'cooled')), shrankT = fq(wt(9, 'shrank')), pullT = fq(wt(9, 'pulled')), tightT = fq(wt(9, 'tighter'));
  const brushT = fq(wt(10, 'painted')), stamp7 = fq(wt(10, 'seven')), stamp60 = fq(wt(10, 'sixty'));
  const sunT = fq(wt(11, 'hot')), expandT = fq(wt(11, 'expands')), growT = fq(wt(11, 'grows')), stamp6in = fq(wt(11, 'six'));
  const tornT = fq(wt(12, 'torn')), stamp20 = fq(wt(12, 'twenty')), radioT = fq(wt(12, 'radio')), wifiT = fq(wt(12, 'wifi'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['two years', 'eighteen thousand', 'kit', 'five thousand', 'tenth', 'millimeter', 'horses', 'three tons', 'foundations', 'legs', 'leaned', 'wooden towers', 'hydraulic jacks', 'sand', 'cranes', 'elevators', 'rivets', 'red hot', 'four', 'shrank', 'tighter', 'by hand', 'seven years', 'sixty tons', 'expands', 'six inches', 'torn down', 'radio antenna', 'wifi', 'nineteen'];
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
  // the voice runs over most hits: sound sync is measured on the effects stem (song.js STEMS=1), the mix check uses picture markers
  markers.rivet = { t: rivetHits[3], sync: 'v' }; // rivetHits[1] sits on a subtitle change (measured: the strike itself is on time)
  markers.drill = { t: drillHits[1], sync: 'v' };
  markers.end = endCard;

  const TITLE = 'HOW THE EIFFEL TOWER WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    stamp2y, stamp18k, kitT, snapHits, stamp1887, drewT, stamp5000, sheetHits, factoryT, tenthT, drillHits, horseT, streetT, stamp3t, hoofHits,
    digHits, foundT, legsT, stoneT, leanT, woodT, metT, jackT, sandT, feetT, pumpHits, craneT, climbT, railsT, elevT, stamp25m, redT, fourT, rivetHits,
    coolT, shrankT, pullT, tightT, brushT, stamp7, stamp60, sunT, expandT, growT, stamp6in, tornT, stamp20, radioT, wifiT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
