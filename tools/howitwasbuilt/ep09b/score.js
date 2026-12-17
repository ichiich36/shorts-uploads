// THE SCORE — Ep 09 "How Notre-Dame was built". Voice timing (Gemini Sadachbia, estimated word times) drives every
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
  const NAMES = ['hook', 'island', 'quarry', 'template', 'barge', 'wheel', 'push', 'buttress', 'glass', 'forest', 'fire', 'rebuild', 'outro'];
  const shots = SENTS.map((s, i) => ({ name: NAMES[i], t0: i ? +(Math.max(SENTS[i - 1].b + 0.05, s.a - 0.25)).toFixed(3) : 0, t1: 0 }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION; });
  const shot = (n) => shots.find((s) => s.name === n);
  const wt = (si, word, n = 0) => { const L = WORDS.filter((w) => w.s === si && w.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word); if (!L.length) throw new Error('word ' + si + ' ' + word); return (L[n] || L[0]).a; };

  // ---------- events (sound + picture) ----------
  const fq = (x) => +(Math.round(x * FPS) / FPS).toFixed(4);
  // strikes at n+0.6 s inside a shot (between `from` and `to`)
  const cyc = (name, from, tail = 0.2, to = 1e9) => { const S0 = shot(name), L = []; for (let n = 0; n < 200; n++) { const t = fq(n + 0.6); if (t > Math.max(S0.t0 + 0.6, from) && t < Math.min(S0.t1 - tail, to)) L.push(t); } return L; };
  const stamp200 = fq(wt(0, 'two')), firstT = fq(wt(0, 'first')), finT = fq(wt(0, 'finished'));
  const layHits = cyc('hook', 0, 0.2);
  const stamp1163 = fq(wt(1, 'eleven')), mudT = fq(wt(1, 'muddy')), parisT = fq(wt(1, 'paris'));
  const pickHits = cyc('quarry', wt(2, 'much'));
  const underT = fq(wt(2, 'under')), catT = fq(wt(2, 'catacombs'));
  const chiselHits = cyc('template', wt(3, 'masons'), 0.2, wt(3, 'template'));
  const tplT = fq(wt(3, 'template')), fitT = fq(wt(3, 'exactly'));
  const seineT = fq(wt(4, 'seine')), siteT = fq(wt(4, 'site'));
  const poleHits = cyc('barge', 0, 0.2, wt(4, 'site') - 0.3);
  const wheelT = fq(wt(5, 'wheels')), hamT = fq(wt(5, 'hamsters')), drumT = fq(wt(5, 'drum'));
  const landT = fq(wt(5, 'drum') + 0.45);
  const tallT = fq(wt(6, 'tall')), pushT = fq(wt(6, 'pushing')), outT = fq(wt(6, 'outward'));
  const flyT = fq(wt(7, 'flying')), armsT = fq(wt(7, 'arms')), backT = fq(wt(7, 'back'));
  const glassT = fq(wt(8, 'windows')), stainT = fq(wt(8, 'stained'));
  const stamp1300 = fq(wt(9, 'thirteen')), oakT = fq(wt(9, 'oak')), forestT = fq(wt(9, 'forest'));
  const stamp2019 = fq(wt(10, 'twenty')), burnT = fq(wt(10, 'burned')), fallT = fq(wt(10, 'fall'));
  const stamp5 = fq(wt(11, 'five')), axeHits = cyc('rebuild', wt(11, 'shaping') - 0.3), axesT = fq(wt(11, 'axes'));
  const scratchHits = cyc('outro', wt(12, 'scratched') - 0.3, 0.2, wt(12, 'graffiti'));
  const marksT = fq(wt(12, 'marks')), graffT = fq(wt(12, 'graffiti'));
  const endCard = +(SENTS[SENTS.length - 1].b + 0.3).toFixed(3);

  // subtitle chunks: max 3 words, one line, break at punctuation and sentence ends
  const KEYS = ['two hundred', 'first stone', 'finished', 'eleven sixtythree', 'muddy island', 'paris', 'under', 'catacombs', 'template', 'exactly', 'barges', 'seine', 'wheels', 'hamsters', 'drum', 'tall', 'thin', 'outward', 'flying buttresses', 'push back', 'stained glass', 'windows', 'thirteen hundred', 'oak', 'forest', 'twenty nineteen', 'burned', 'spire', 'fall', 'five years', 'hand axes', 'middle ages', 'marks', 'graffiti'];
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
  // the voice runs over most hits, so the mix check uses the hits that sit in a gap of the voice (sound) or have no cut nearby (picture);
  // every hit's sound was also measured on the effects stem alone (all within 10 ms)
  markers.pick = { t: pickHits[1], sync: 'v' };
  markers.land = landT; // sound measured on the effects stem (song.js STEMS=1): the quieter effects (Ali 10.12.) no longer stand out in the mix
  markers.axe = { t: axeHits[1], sync: 'v' };
  markers.scratch = scratchHits[2];
  markers.end = endCard;

  const TITLE = 'HOW NOTRE-DAME WAS BUILT';
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, SENTS, WORDS, shots, shot, wt, fq,
    stamp200, firstT, finT, layHits, stamp1163, mudT, parisT, pickHits, underT, catT, chiselHits, tplT, fitT, seineT, siteT, poleHits,
    wheelT, hamT, drumT, landT, tallT, pushT, outT, flyT, armsT, backT, glassT, stainT, stamp1300, oakT, forestT, stamp2019, burnT, fallT,
    stamp5, axeHits, axesT, scratchHits, marksT, graffT, endCard, subtitles, markers, TITLE, S: { voice: [0, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
