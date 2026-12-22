// THE SCORE: How Your Body Works, part 17: goosebumps. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 17';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'cold', title: 'goosebumps', kind: 'tech', clock: '~5 million hairs' },
    { id: 'bump', title: 'one tiny pull', kind: 'story', clock: 'under a second' },
    { id: 'pili', title: 'arrector pili', kind: 'tech', clock: 'one per hair' },
    { id: 'auto', title: 'on autopilot', kind: 'story', clock: 'automatic' },
    { id: 'why', title: 'what triggers it', kind: 'tech', clock: 'seconds' },
    { id: 'fur', title: 'a fur blanket', kind: 'story', clock: 'instantly warmer' },
    { id: 'big', title: 'look bigger', kind: 'tech', clock: 'instantly' },
    { id: 'song', title: 'try it yourself', kind: 'story', clock: '1 song' },
    { id: 'left', title: 'a leftover', kind: 'tech', clock: 'millions of years' },
    { id: 'next', title: 'next: hiccups', kind: 'story', clock: null },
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

  // 1 cold: skin strip in cold wind from frame 0, hairs flat; muscles pull, hairs stand, counter to 5 million
  const cold = { muscles: at(0, 2.7), pull: at(0, 5.8), done: at(0, 4.4), note: at(0, 7.3) };
  // 2 bump: close-up of one hair: muscle tightens, hair stands, skin bulges
  const bump = { show: at(1, 0.4), tight: at(1, 3.5), stand: at(1, 4.9), bulge: at(1, 6.9), note: at(1, 8.2) };
  // 3 pili: real anatomy, parts in turn (layers, hair+follicle, muscle, gland, nerve)
  const pili = { parts: [0.5, 1.2, 2, 3.6, 4.7].map((b) => at(2, b)), trace: at(2, 6) };
  // 4 auto: brain + spinal cord, 'on purpose' crossed out, signal runs down the nerve, hairs rise
  const auto = { brain: at(3, 0.5), no: at(3, 1.4), fire: at(3, 4.4), hairs: at(3, 6), note: at(3, 7.3) };
  // 5 why: four trigger rows
  const why = { rows: [1.5, 3.05, 3.85, 5.5].map((b) => at(4, b)), note: at(4, 7.2) };
  // 6 fur: flat fur loses heat, raised fur traps air
  const fur = { flat: at(5, 0.5), rise: at(5, 3.4), air: at(5, 4.8), warm: at(5, 6.3) };
  // 7 big: cat puffs up, porcupine raises quills
  const big = { cat: at(6, 0.4), puff: at(6, 4.2), porc: at(6, 5.7), quills: at(6, 6.7), note: at(6, 8) };
  // 8 song: phone plays, notes fly, chills, forearm hairs rise
  const song = { phone: at(7, 0.6), notes: at(7, 1.2), chills: at(7, 3.7), rise: at(7, 5.6), note: at(7, 7.6) };
  // 9 left: furry ancestor -> human, bumps stay
  const left = { ape: at(8, 0.4), lose: at(8, 0.8), human: at(8, 2.6), bumps: at(8, 3.7), note: at(8, 6.1) };
  // 10 next: diaphragm dome jerks, hic! bubbles, follow
  const next = { pop: at(9, 0.5), dots: [1.2, 3.4, 4.9, 6.1, 8.1].map((b) => at(9, b)), follow: at(9, 6.7) };

  const LINES = ["Step into cold wind, and millions of tiny muscles in your skin pull at the same moment.", "Each one is tied to a hair. It tightens, the hair stands up, and the skin bulges.", "That muscle is the arrector pili: a thin band from the hair root up toward the skin surface.", "You can't control it. Your automatic nervous system fires it, the same system behind fight or flight.", "It reacts to cold, but also to fear, awe, or a song that hits just right.", "For furry animals it works: raised fur traps a thick layer of warm air next to the skin.", "It also makes them look bigger. A scared cat puffs up, and a porcupine raises its quills.", "Try it: play a song that gives you chills and watch the hairs on your forearm rise.", "We lost most of our fur, so the bumps barely warm us. It's a leftover reflex.", "That was part 17 of How Your Body Works. Next: why you get hiccups. Follow for part 18!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { big: { t: SCENES[6].t0, sync: 'av' }, left: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, cold, bump, pili, auto, why, fur, big, song, left, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
