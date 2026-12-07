// THE SCORE — Ep 04 "How Stonehenge was built". Voice timing (Kokoro bm_fable) drives every shot,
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
  const NAMES = ['hook', 'ditch', 'blue', 'sarsen', 'sledge', 'hammer', 'pit', 'raise', 'lintel', 'joints', 'sunrise', 'ages', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  // time of a word in sentence si (first match of the cleaned word, n-th occurrence)
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  // antler picks: Karim's 'ram' arm cycle (0.9 Hz) is lowest at t*0.9 = n + 0.5, +0.1 s arm drag
  const D = shot('ditch');
  // every hit sits on a frame boundary, so picture and sound land on the same frame
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // antler swings: one every 1.1 s (33 frames), striking at 1.1n + 2/3 (karim.js / film.js 'ram' use the same clock)
  const digHits = [];
  for (let n = 0; n < 200; n++) { const t = fq(1.1 * n + 2 / 3); if (t > D.t0 + 0.6 && t < D.t1 - 0.3) digHits.push(+t.toFixed(3)); }
  const stampMiles = fq(wt(2, 'hundred'));
  const stampTons = fq(wt(3, 'twenty', 1));
  // hammer stone: Karim's 'pound' cycle (1.0 Hz) hits the stone at t = n + 0.62 (see karim.js)
  const HM = shot('hammer');
  const hammerHits = [];
  for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > HM.t0 + 0.7 && t < HM.t1 - 0.2) hammerHits.push(+t.toFixed(3)); }
  const RA = shot('raise');
  const slide = { t0: fq(wt(7, 'slid')), land: fq(wt(7, 'slid') + 0.55) };
  const upright = { t0: fq(slide.land + 0.5), t1: fq(wt(7, 'upright')) };
  // lintel: the timber crib grows one layer per lever stroke
  const LI = shot('lintel');
  const cribGap = Math.min(1.05, (LI.t1 - LI.t0 - 1.6) / 3.3);
  const cribSteps = [0, 1, 2, 3].map((i) => fq(LI.t0 + 1.0 + i * cribGap));
  const JO = shot('joints');
  const click = fq(wt(9, 'joints') + 0.45);
  const sunUp = fq(wt(10, 'sunrise'));
  const AG = shot('ages');
  const stages = [0, 1, 2, 3].map((i) => fq(AG.t0 + 0.5 + i * Math.min(1.35, (AG.t1 - AG.t0 - 1.0) / 3.4)));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['five thousand', 'antler', 'bluestones', 'wales', 'fifty', 'tons', 'sledges', 'hammer', 'pit', 'upright', 'lintels', 'levers', 'joints', 'sunrise', 'longest', 'fifteen', 'shoulders'];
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
  markers.dig = { t: digHits[2], sync: 'av' };
  markers.miles = { t: stampMiles, sync: 'av' };
  markers.tons = { t: stampTons, sync: 'av' };
  markers.hammer = { t: hammerHits[2], sync: 'av' };
  markers.slide = { t: slide.land, sync: 'av' };
  markers.up = { t: upright.t1, sync: 'av' };
  markers.click = { t: click, sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW STONEHENGE WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, digHits, stampMiles, stampTons, hammerHits, slide, upright, cribSteps, click, sunUp, stages, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
