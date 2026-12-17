// THE SCORE — Ep 09 "How Notre-Dame was built". Voice timing (Gemini Sadachbia) drives every shot,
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
  const NAMES = ['hook', 'stone', 'quarry', 'crane', 'template', 'thrust', 'buttress', 'frame', 'glass', 'forest', 'gargoyle', 'fire', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  // time of a word in sentence si (first match of the cleaned word, n-th occurrence)
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('no word ' + word + ' in sentence ' + si); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  // every hit sits on a frame boundary, so picture and sound land on the same frame
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // the shared work cycle: hits at t = n + 0.6 (Karim's hand is computed with +0.1 drag)
  const cyc = (name, from, tail = 0.2) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < S0.t1 - tail) L.push(t); } return L; };
  const stamp182 = fq(wt(0, 'eightytwo'));
  const downT = fq(wt(1, 'down')), stamp1163 = fq(wt(1, 'sixtythree'));
  const xEng = fq(wt(1, 'engines')), xSteel = fq(wt(1, 'steel')), xTools = fq(wt(1, 'tools'));
  const stampQ = fq(wt(2, 'quarries')), boatT = fq(wt(2, 'boats'));
  const sawHits = cyc('quarry', 0, 0.3);
  const stampTW = fq(wt(3, 'treadwheel')), liftT = fq(wt(3, 'lifted')), hamsterT = fq(wt(3, 'hamster'));
  const landT = fq(shot('crane').t1 - 0.9);
  const tplT = fq(wt(4, 'template')), fitT = fq(wt(4, 'exactly'));
  const tplHits = cyc('template', wt(4, 'cut') - 0.3, 0.9);
  const pushT = fq(wt(5, 'pushes')), fallT = fq(wt(5, 'fall'));
  const butT = fq(wt(6, 'buttress')), backT = fq(wt(6, 'pushes'));
  const frameHits = cyc('frame', wt(7, 'arch') - 0.3, 1.9);
  const keyT = fq(wt(7, 'until')), freeT = fq(wt(7, 'held'));
  const vOrder = [0, 8, 1, 7, 2, 6, 3, 5, 4];
  const vT0 = shot('frame').t0 + 0.25;
  const vTimes = vOrder.map((idx, j) => (idx === 4 ? keyT : fq(vT0 + 0.2 + j * ((keyT - 0.4 - vT0 - 0.2) / 8))));
  const glassT = fq(wt(8, 'glass')), h33T = fq(wt(8, 'thirtythree'));
  const oakT = fq(wt(9, 'thirteen')), forestT = fq(wt(9, 'forest'));
  const spoutT = fq(wt(10, 'spouts')), throwT = fq(wt(10, 'throwing'));
  const y2019T = fq(wt(11, 'nineteen')), fireT = fq(wt(11, 'fire')), survT = fq(wt(11, 'survived'));
  const neverT = fq(wt(12, 'never')), doneT = fq(wt(12, 'done'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['eightytwo', 'sixtythree', 'engines', 'steel', 'quarries', 'boats', 'treadwheel', 'template', 'pushes', 'fall', 'buttress', 'frame', 'glass', 'thirtythree', 'thirteen', 'forest', 'gargoyles', 'spouts', 'nineteen', 'fire', 'never'];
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
  markers.down = { t: downT, sync: 'av' };
  markers.chisel = { t: tplHits[1], sync: 'av' };
  markers.fit = { t: fitT, sync: 'av' };
  markers.fall = { t: fallT, sync: 'av' };
  markers.key = { t: keyT, sync: 'av' };
  markers.fire = { t: fireT, sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW NOTRE-DAME WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq, stamp182, downT, stamp1163, xEng, xSteel, xTools, stampQ, boatT, sawHits, stampTW, liftT, hamsterT, landT, tplT, fitT, tplHits, pushT, fallT, butT, backT, frameHits, keyT, freeT, vOrder, vTimes, glassT, h33T, oakT, forestT, spoutT, throwT, y2019T, fireT, survT, neverT, doneT, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
