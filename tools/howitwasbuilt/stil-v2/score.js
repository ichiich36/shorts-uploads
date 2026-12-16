// THE SCORE — Ep 06 "How Machu Picchu was built". Voice timing (Kokoro bm_fable) drives every shot,
// sound effect and subtitle. song.js and film.js both read these events.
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
  const NAMES = ['hook', 'years', 'tools', 'quarry', 'haul', 'pound', 'walls', 'quake', 'rain', 'layers', 'below', 'terraces', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  // time of a word in sentence si (first match of the cleaned word, n-th occurrence)
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  // every hit sits on a frame boundary, so picture and sound land on the same frame
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // the shared pound cycle: hits at t = n + 0.6 (Karim's hand is computed with +0.1 drag)
  const cyc = (name, from, tail = 0.2) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < S0.t1 - tail) L.push(t); } return L; };
  const reveal = fq(wt(0, 'underground'));
  const stampYears = fq(wt(1, 'fourteen'));
  const stampFeet = fq(wt(1, 'eight'));
  const xIron = fq(wt(2, 'iron')), xWheels = fq(wt(2, 'wheels')), xHorses = fq(wt(2, 'horses'));
  const chiselHits = cyc('tools', wt(2, 'only') - 0.3);
  const hammerHits = cyc('quarry', 0);
  const split = hammerHits[hammerHits.length - 1];
  const stampRamps = fq(wt(4, 'ramps')), stampLlamas = fq(wt(4, 'llamas'));
  const poundHits = cyc('pound', 0, 0.3);
  const fit = poundHits[poundHits.length - 1];
  const leanT = fq(wt(6, 'inward')), trapT = fq(wt(6, 'trapezoids'));
  const quake = { t0: fq(wt(7, 'earthquake')), bounce: fq(wt(7, 'bounce')), settle: fq(wt(7, 'place')) };
  const thunder = fq(wt(8, 'rain'));
  const stamp80 = fq(wt(8, 'eighty'));
  const layerT = [fq(wt(9, 'rocks')), fq(wt(9, 'gravel')), fq(wt(9, 'sand'))];
  const drain = { t0: fq(wt(9, 'water')), t1: fq(wt(9, 'water') + 1.2) };
  const xray = fq(wt(10, 'sixty'));
  const stampTerr = fq(wt(11, 'terraces')), slide = fq(wt(11, 'slide'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['underground', 'fourteen fifty', 'eight thousand', 'iron', 'wheels', 'horses', 'granite', 'wedges', 'llamas', 'hammerstones', 'inward', 'trapezoids', 'earthquake', 'eighty inches', 'rain', 'sixty percent', 'terraces', 'waterproofed'];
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
  markers.chisel = { t: chiselHits[0], sync: 'av' };
  markers.hammer = { t: hammerHits[1], sync: 'av' };
  markers.fit = { t: fit, sync: 'av' };
  markers.settle = { t: quake.settle, sync: 'av' };
  markers.thunder = { t: thunder, sync: 'av' };
  markers.rocks = { t: layerT[0], sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW MACHU PICCHU WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq, reveal, stampYears, stampFeet, xIron, xWheels, xHorses, chiselHits, hammerHits, split, stampRamps, stampLlamas, poundHits, fit, leanT, trapT, quake, thunder, stamp80, layerT, drain, xray, stampTerr, slide, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
