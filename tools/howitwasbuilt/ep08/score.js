// THE SCORE — Ep 08 "How Petra was built". Voice timing (Kokoro bm_fable) drives every shot,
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
  const NAMES = ['hook', 'siq', 'tools', 'steps', 'topdown', 'chips', 'mistake', 'height', 'desert', 'channels', 'dams', 'bedouins', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  const cyc = (name, from, tail = 0.2) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < S0.t1 - tail) L.push(t); } return L; };
  const stampNever = fq(wt(0, 'never'));
  const stampCarved = fq(wt(0, 'carved'));
  const stampYears = fq(wt(1, 'two'));
  const stampJordan = fq(wt(1, 'jordan'));
  const xCrane = fq(wt(2, 'cranes')), xScaff = fq(wt(2, 'scaffolding'));
  const chiselHits = cyc('tools', wt(2, 'only') - 0.3);
  const stepHits = cyc('steps', 0);
  const topT = fq(wt(4, 'top')), downT = fq(wt(4, 'downward')), standT = fq(wt(4, 'standing'));
  const chipHits = cyc('chips', 0);
  const belowT = fq(wt(5, 'below'));
  const snapT = fq(wt(6, 'mistake')), glueT = fq(wt(6, 'glue'));
  const stamp40 = fq(wt(7, 'forty')), stamp12 = fq(wt(7, 'twelve'));
  const waterT = fq(wt(8, 'water')), stamp6 = fq(wt(8, 'six'));
  const chanT = fq(wt(9, 'channels')), pipeT = fq(wt(9, 'pipes')), flowT = fq(wt(9, 'water'));
  const pipeHits = cyc('channels', wt(9, 'pipes') - 0.3);
  const damT = fq(wt(10, 'dams')), floodT = fq(wt(10, 'flood')), stamp20k = fq(wt(10, 'twenty'));
  const urnT = fq(wt(11, 'urn'));
  const shotHits = cyc('bedouins', wt(11, 'treasure') - 0.2, 0.25);
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['never', 'carved', 'top down', 'two thousand', 'jordan', 'cranes', 'scaffolding', 'chisels', 'footholds', 'top', 'downward', 'below', 'mistake', 'glue', 'forty meters', 'twelve story', 'water', 'six inches', 'channels', 'clay pipes', 'dams', 'flash flood', 'twenty thousand', 'treasure', 'urn', 'bullets', 'beautiful rock'];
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
  markers.step = { t: stepHits[1], sync: 'av' };
  markers.chip = { t: chipHits[0], sync: 'av' };
  markers.snap = { t: snapT, sync: 'av' };
  markers.pipe = { t: pipeHits[0], sync: 'av' };
  markers.shot = { t: shotHits[0], sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW PETRA WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq, stampNever, stampCarved, stampYears, stampJordan, xCrane, xScaff, chiselHits, stepHits, topT, downT, standT, chipHits, belowT, snapT, glueT, stamp40, stamp12, waterT, stamp6, chanT, pipeT, flowT, pipeHits, damT, floodT, stamp20k, urnT, shotHits, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
