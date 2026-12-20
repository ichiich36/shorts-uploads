// THE SCORE: How Your Body Works, part 16: taste. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 16';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'buds', title: 'taste vs flavour', kind: 'tech', clock: 'up to 10,000 buds' },
    { id: 'bumps', title: 'the bumps', kind: 'story', clock: 'bumps ~1 mm' },
    { id: 'bud', title: 'a taste bud', kind: 'tech', clock: 'cells live ~10 days' },
    { id: 'saliva', title: 'dissolve first', kind: 'story', clock: 'seconds' },
    { id: 'five', title: 'five tastes', kind: 'tech', clock: '5 basic tastes' },
    { id: 'map', title: 'the tongue map?', kind: 'story', clock: 'whole tongue' },
    { id: 'nerve', title: 'to the brain', kind: 'tech', clock: 'a split second' },
    { id: 'pinch', title: 'try it yourself', kind: 'story', clock: '1 jelly bean' },
    { id: 'flavour', title: 'taste + smell', kind: 'tech', clock: 'every bite' },
    { id: 'next', title: 'next: goosebumps', kind: 'story', clock: null },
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

  // 1 buds: tongue outline full of buds from frame 0, counter 2,000 -> 10,000, then the nose takes the flavour
  const buds = { count: 0, done: at(0, 3.5), nose: at(0, 4.25), arrow: at(0, 5.5) };
  // 2 bumps: face with tongue out in a mirror, magnifier zooms on papillae, buds hidden in the walls
  const bumps = { face: at(1, 0.5), zoom: at(1, 2), buds: at(1, 4), note: at(1, 5.5) };
  // 3 bud: real anatomy of one taste bud, parts in turn
  const bud = { parts: [0.75, 2, 3.25, 4.5, 5.75].map((b) => at(2, b)) };
  // 4 saliva: crumb, saliva drop, crumb dissolves into dots, dots slip into the pore, bud smiles
  const saliva = { crumb: at(3, 0.5), drop: at(3, 1.5), melt: at(3, 2.5), enter: at(3, 4), happy: at(3, 6) };
  // 5 five: five rows light up one after another
  const five = { rows: [0.75, 1.75, 2.75, 3.75, 4.75].map((b) => at(4, b)), note: at(4, 6.25) };
  // 6 map: old zone map, big cross, all five tastes everywhere
  const map = { old: at(5, 0.5), cross: at(5, 2.5), mix: at(5, 3.5), note: at(5, 5.5) };
  // 7 nerve: head profile, signal from tongue via two nerves to the brainstem, then the taste cortex lights
  const nerve = { fire: at(6, 0.75), stem: at(6, 2.5), cortex: at(6, 4.25), note: at(6, 6) };
  // 8 pinch: face, hand pinches the nose, jelly bean in, chew, sweet tick, fruit cross
  const pinch = { face: at(7, 0.5), nose: at(7, 1.25), bean: at(7, 2.25), sweet: at(7, 4), gone: at(7, 5.25) };
  // 9 flavour: aroma rises from the back of the mouth to the smell cells, then taste + smell = flavour
  const flavour = { open: at(8, 0.5), rise: at(8, 1.25), smell: at(8, 3.25), sum: at(8, 5) };
  // 10 next: arm skin, hairs stand up, goosebumps pop, follow
  const next = { pop: at(9, 0.75), dots: Array.from({ length: 5 }, (_, i) => at(9, 1.75 + i * 0.5)), follow: at(9, 5) };

  const LINES = ["Your tongue has up to 10,000 taste buds, yet most of what you call flavour comes from your nose.", "Those little bumps you see in the mirror are papillae. The taste buds hide in their walls.", "Each taste bud is a tiny onion of 50 to 150 receptor cells, with a pore on top.", "Food has to dissolve in saliva first. Only dissolved molecules can slip into that pore.", "Receptors detect five basic tastes: sweet, salty, sour, bitter and umami, the savoury taste of broth.", "The old tongue map is a myth. Every area of your tongue can sense all five tastes.", "When a receptor fires, nerves carry the signal through the brainstem to your brain's taste area.", "Pinch your nose and eat a jelly bean: it tastes sweet, but the fruit flavour vanishes.", "Let go, and aromas rise from your mouth into your nose. Your brain blends both into flavour.", "That was part 16 of How Your Body Works. Next: why you get goosebumps. Follow for part 17!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { nerve: { t: SCENES[6].t0, sync: 'av' }, flavour: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, buds, bumps, bud, saliva, five, map, nerve, pinch, flavour, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
