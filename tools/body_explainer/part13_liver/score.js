// THE SCORE: How Your Body Works, part 13: the liver. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
// Same fixed look as the IT channel template (tools/itchannel/browser_explainer). Every click/blip is an event here.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 90, offset: 0 });
  const { T, BEAT } = clock;
  const SCENE_BEATS = 10;
  const N_SCENES = 10;
  const BARS = (N_SCENES * SCENE_BEATS) / 4; // 25
  const DURATION = T(BARS);
  const SERIES = 'how your body works · part 13';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'regrow', title: 'it grows back', kind: 'tech', clock: 'weeks – months' },
    { id: 'where', title: 'under your ribs', kind: 'story', clock: '~1.5 kg' },
    { id: 'pipes', title: 'two pipes in', kind: 'tech', clock: '~1.5 L blood / min' },
    { id: 'lobule', title: 'the lobules', kind: 'story', clock: '~1 – 2 mm each' },
    { id: 'sugar', title: 'the sugar bank', kind: 'tech', clock: 'hours' },
    { id: 'ammonia', title: 'the clean-up', kind: 'story', clock: 'around the clock' },
    { id: 'bile', title: 'bile', kind: 'tech', clock: 'up to ~1 L / day' },
    { id: 'proteins', title: 'blood builders', kind: 'story', clock: '~10 – 15 g albumin / day' },
    { id: 'regen', title: 'growing back', kind: 'tech', clock: 'weeks – months' },
    { id: 'next', title: 'next: your kidneys', kind: 'story', clock: null },
  ].map((s, i) => ({ ...s, i, t0: i * SCENE_BEATS * BEAT, t1: (i + 1) * SCENE_BEATS * BEAT, in: i === 0 ? 'none' : i % 2 ? 'wipe' : 'cut' }));
  const at = (k, beats) => SCENES[k].t0 + beats * BEAT;
  const WIPE = 0.55;
  const S = {};
  for (const s of SCENES) S[s.id] = [s.t0, s.t1];

  const { chords, chordAt } = makeChords(clock, {
    Fmaj7: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F2' },
    Em7: { notes: ['E3', 'G3', 'B3', 'D4'], bass: 'E2' },
    Dm7: { notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2' },
    Cmaj7: { notes: ['E3', 'G3', 'B3', 'C4'], bass: 'C2' },
  }, Array.from({ length: BARS }, (_, b) => [b, 0, 4, b === BARS - 1 ? 'Fmaj7' : ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'][b % 4]]));
  const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].map(m);

  // 1 regrow: a liver loses 2/3 (cut away), the remaining third grows back; percent counter 33 -> 100
  const regrow = { cut: at(0, 0.5), fall: at(0, 1.5), count0: at(0, 3), count1: at(0, 7.5), done: at(0, 8) };
  // 2 where: torso outline, ribs, liver pops under the right ribs, scale 1.5 kg
  const where = { torso: at(1, 0.5), liver: at(1, 2), ribs: at(1, 4), kg: at(1, 6) };
  // 3 pipes: anatomy blueprint: hepatic artery, portal vein, hepatic vein, bile duct labels; dots flow in
  const pipes = { labels: [1, 2.5, 4, 5.5].map((b) => at(2, b)), flow: at(2, 2.5) };
  // 4 lobule: hexagon with central vein, cells in rows pop in
  const lobule = { hex: at(3, 0.75), rows: [2, 2.75, 3.5, 4.25, 5].map((b) => at(3, b)), vein: at(3, 6.5) };
  // 5 sugar: glucose dots into a glycogen tree (meal), then breakfast skipped: tree releases dots, sugar gauge stays level
  const sugar = { meal: at(4, 0.75), store: [1.5, 2, 2.5, 3].map((b) => at(4, b)), skip: at(4, 4.5), release: [5, 5.5, 6, 6.5, 7].map((b) => at(4, b)) };
  // 6 ammonia: ammonia blobs enter, liver cell turns them into urea drops, drops roll to the kidneys
  const ammonia = { toxins: [0.75, 1.5, 2.25].map((b) => at(5, b)), convert: [3, 3.75, 4.5].map((b) => at(5, b)), kidney: at(5, 6.5) };
  // 7 bile: gallbladder fills, bile squirts, a big fat drop breaks into small droplets
  const bile = { fill: at(6, 0.75), litre: at(6, 3), squirt: at(6, 4.5), split: [5, 5.75, 6.5].map((b) => at(6, b)) };
  // 8 proteins: albumin beads and clotting factors leave the cell, a cut is sealed
  const proteins = { beads: [1, 1.75, 2.5].map((b) => at(7, b)), factors: at(7, 4), seal: at(7, 6) };
  // 9 regen: one third remains, cells divide (pairs), outline fills back, 33 -> 100 %
  const regen = { cut: at(8, 0.75), divide: [2, 3, 4, 5, 6].map((b) => at(8, b)), full: at(8, 7.5) };
  // 10 next: the kidneys pop, follow button
  const next = { pop: [0.75, 1.25].map((b) => at(9, b)), drops: Array.from({ length: 6 }, (_, i) => at(9, 2 + i * 0.5)), follow: at(9, 5) };

  const VO = ["Your liver can lose two thirds of its tissue and still grow back to full size.",
    "It's your largest internal organ, about one and a half kilos, tucked under your right ribs.",
    "Two pipes feed it: an artery with oxygen, and the portal vein straight from your gut.",
    "Inside are tiny hexagons called lobules: rows of liver cells around a central vein.",
    "Skip breakfast and you don't faint: liver cells release sugar they stored as glycogen.",
    "They turn toxic ammonia from digested protein into urea, which your kidneys flush away.",
    "They make bile, up to a litre a day, which breaks fat into tiny droplets.",
    "They build blood proteins too, like albumin and the clotting factors that seal a cut.",
    "Remove a piece, and the remaining cells start dividing until the liver is full size again.",
    "That was part 13 of How Your Body Works. Next: your kidneys. Follow for part 14!"].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { bile: { t: SCENES[6].t0, sync: 'av' }, regen: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, regrow, where, pipes, lobule, sugar, ammonia, bile, proteins, regen, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
