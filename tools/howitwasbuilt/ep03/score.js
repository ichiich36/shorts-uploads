// THE SCORE — Ep 03 "How the Great Wall was built". Voice timing (Kokoro bm_fable) drives every shot,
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
  const clock = makeClock({ bpm: 92, offset: 0.3 });
  const { T, BEAT } = clock;
  const SENTS = TM.sents.map(([a, b, text]) => ({ a, b, text }));
  const WORDS = TM.words;
  const DURATION = +(SENTS[SENTS.length - 1].b + 2.6).toFixed(2);

  // one shot per sentence; the cut sits in the middle of the pause before it
  const NAMES = ['hook', 'kingdoms', 'rammed', 'qin', 'crowd', 'ming', 'kilns', 'mortar', 'ridge', 'tower', 'signal', 'today', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(s.a - 0.19).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);

  // ---------- events (sound + picture) ----------
  const R = shot('rammed');
  // rammer hits: Karim's arms run a 0.9 Hz cycle (karim.js 'ram'), hands lowest at t*0.9 = n + 0.5, +0.1 s arm drag
  const ramHits = [];
  for (let n = 0; n < 200; n++) { const t = (n + 0.5) / 0.9 + 0.1; if (t > R.t0 + 0.5 && t < R.t1 - 0.3) ramHits.push(+t.toFixed(3)); }
  const K = shot('kilns');
  const toss = { t0: +(K.t0 + 2.2).toFixed(3), land: +(K.t0 + 2.85).toFixed(3) };
  const Q = shot('qin');
  const stampQin = +(Q.t0 + 1.0).toFixed(3);
  const M = shot('ming');
  const stampMing = +(M.t0 + 0.9).toFixed(3);
  const S = shot('signal');
  const fires = [0, 1, 2, 3, 4].map((i) => +(S.t0 + 1.2 + i * 0.62).toFixed(3));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.25).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends (same rules as ep 01/02)
  const KEYS = ['thirteen thousand', 'two thousand', 'packed earth', 'rammers', 'qin shi huang', 'hundreds of thousands', 'ming', 'fired bricks', 'million', 'sticky rice', 'backs', 'watchtower', 'signal fires', 'few hours', 'five hundred', 'rice soup'];
  const chunks = []; let cur = [];
  WORDS.forEach((w, i) => {
    cur.push(w); const nx = WORDS[i + 1];
    if (cur.length === 3 || /[,.?!]$/.test(w.w) || !nx || nx.s !== w.s) { chunks.push(cur); cur = []; }
  });
  const subtitles = chunks.map((c, k) => {
    let a = c[0].a - 0.04, b = c[c.length - 1].b + 0.12;
    if (k + 1 < chunks.length) { const n = chunks[k + 1][0].a - 0.04; if (n - c[c.length - 1].b < 0.5) b = n; }
    const text = c.map((w) => w.w).join(' ');
    const low = text.toLowerCase();
    return { t: +a.toFixed(3), end: +b.toFixed(3), text, key: KEYS.some((x) => low.includes(x) || x.split(' ').every((p) => low.includes(p)) && x.includes(' ') && false) || KEYS.some((x) => !x.includes(' ') && low.includes(x)) || KEYS.some((x) => x.includes(' ') && (low.includes(x.split(' ')[0]) && low.includes(x.split(' ').slice(-1)[0]))) };
  });

  const markers = {};
  shots.forEach((s) => { markers[s.name] = s.t0 + 0.6; });
  markers.ram = { t: ramHits[2], sync: 'av' };
  markers.toss = { t: toss.land, sync: 'av' };
  markers.qin = { t: stampQin, sync: 'av' };
  markers.ming = { t: stampMing, sync: 'av' };
  markers.fire = { t: fires[0], sync: 'av' };
  markers.end = endCard;

  const TITLE = 'HOW THE GREAT WALL WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, ramHits, toss, stampQin, stampMing, fires, endCard, subtitles, markers, TITLE,
    S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
