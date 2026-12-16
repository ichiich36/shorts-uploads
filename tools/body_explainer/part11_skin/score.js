// THE SCORE: How Your Body Works, part 11: skin, how a cut heals. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 11';

  // doctor's view: every scene carries a clock pill, so the viewer feels the real time scale of healing
  const SCENES = [
    { id: 'cut', title: 'a cut', kind: 'tech', clock: '0 s' },
    { id: 'plug', title: 'the plug', kind: 'story', clock: 'seconds' },
    { id: 'net', title: 'the fibrin net', kind: 'tech', clock: 'minutes' },
    { id: 'clean', title: 'clean-up crew', kind: 'story', clock: 'hours – day 3' },
    { id: 'boss', title: 'the foreman', kind: 'tech', clock: 'day 2 – 3' },
    { id: 'crawl', title: 'closing the gap', kind: 'story', clock: 'day 1 – 7' },
    { id: 'fill', title: 'new tissue', kind: 'tech', clock: 'day 3 – week 3' },
    { id: 'pull', title: 'the drawstring', kind: 'story', clock: 'day 5 – week 3' },
    { id: 'scar', title: 'the scar', kind: 'tech', clock: 'up to 1 year' },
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

  // 1 cut: a blade opens the skin (frame 0 already cutting), drops well up, the strength meter climbs to 80 %
  const cut = { slice0: 0, slice1: at(0, 2), drops: [2.25, 2.75, 3.25].map((b) => at(0, b)), layers: [3.75, 4.25, 4.75].map((b) => at(0, b)), count0: at(0, 5.5), count1: at(0, 8.5) };
  // 2 plug: the vessel squeezes, platelets pile into the hole
  const plug = { squeeze: at(1, 1.25), platelets: [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5].map((b) => at(1, b)), done: at(1, 6.5) };
  // 3 net: fibrin threads, then the top dries into a scab
  const net = { threads: Array.from({ length: 10 }, (_, i) => at(2, 1 + i * 0.5)), scab: at(2, 7) };
  // 4 clean: three neutrophils pop in, eat germs; the macrophage rolls in last
  const clean = { arrive: [1, 1.75, 2.5].map((b) => at(3, b)), gulps: [3.5, 4.25, 5].map((b) => at(3, b)), macro: at(3, 6.25) };
  // 5 boss: the macrophage sends signals to three workers
  const boss = { signals: [1.5, 3, 4.5].map((b) => at(4, b)), wake: [2.25, 3.75, 5.25].map((b) => at(4, b)), done: at(4, 7) };
  // 6 crawl: skin cells crawl in under the scab from both edges, row by row
  const crawl = { steps: [1, 1.75, 2.5, 3.25, 4, 4.75, 5.5, 6.25].map((b) => at(5, b)), closed: at(5, 7.25) };
  // 7 fill: collagen fibres are laid, little vessels sprout
  const fill = { fibres: Array.from({ length: 8 }, (_, i) => at(6, 1 + i * 0.5)), sprouts: [5.5, 6.25, 7].map((b) => at(6, b)), pink: at(6, 7.75) };
  // 8 pull: myofibroblasts pull the edges together, three tugs
  const pull = { tugs: [2, 3.75, 5.5].map((b) => at(7, b)), done: at(7, 7.25) };
  // 9 scar: the strength curve, four real data points, the 80 % ceiling
  const scar = { pts: [1.5, 2.75, 4, 5.25].map((b) => at(8, b)), ceiling: at(8, 6.5), stamp: at(8, 7.5) };
  // 10 next: two kidneys pop, drops fall through, follow button
  const next = { pop: [0.75, 1.25].map((b) => at(9, b)), drops: Array.from({ length: 6 }, (_, i) => at(9, 2 + i * 0.5)), follow: at(9, 5) };

  const VO = [
    'Cut your finger and it closes within days. But the scar never gets its full strength back.',
    'Within seconds, the torn vessel tightens and platelets pile up into a sticky plug.',
    'Threads of fibrin weave a net through the plug. On top, it dries into a scab.',
    'Within hours, white blood cells rush in to eat germs. Then macrophages clear the debris.',
    'Macrophages are also the foremen. Their signals tell the repair cells to start building.',
    'Underneath the scab, new skin cells crawl in from the edges until the gap is closed.',
    'Deeper down, fibroblasts lay down fresh collagen, and tiny new vessels sprout into the wound.',
    'Some fibroblasts turn into muscle-like cells that pull the edges together, like a drawstring.',
    'The collagen keeps remodeling for a year, yet a scar only reaches about eighty percent strength.',
    'That was part 11 of How Your Body Works. Next: your kidneys. Follow for part 12!',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { fill: { t: SCENES[6].t0, sync: 'av' }, scar: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, cut, plug, net, clean, boss, crawl, fill, pull, scar, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
