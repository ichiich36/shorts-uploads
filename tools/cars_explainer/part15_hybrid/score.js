// THE SCORE: How Cars Work, part 15: the hybrid. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how cars work · part 15';

  const SCENES = [
    { id: 'light', title: 'silent at the light', kind: 'tech' },
    { id: 'hearts', title: 'two hearts', kind: 'story' },
    { id: 'pull', title: 'pulling away', kind: 'tech' },
    { id: 'cruise', title: 'on the highway', kind: 'story' },
    { id: 'split', title: 'full power', kind: 'tech' },
    { id: 'brake', title: 'braking', kind: 'story' },
    { id: 'regen', title: 'regenerative braking', kind: 'tech' },
    { id: 'brain', title: 'the brain', kind: 'story' },
    { id: 'fuel', title: 'city traffic', kind: 'tech' },
    { id: 'next', title: 'next: squeaky brakes', kind: 'story' },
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
  
  // 1 light: car slows, light red, stops, engine off
  const light = { red: at(0, 0.5), stop: at(0, 3), off: at(0, 4.5) };
  // 2 hearts: engine, motor, battery pop in
  const hearts = { engine: at(1, 2), motor: at(1, 4), battery: at(1, 5.5) };
  // 3 pull away: speed milestones
  const pull = { go: at(2, 1), marks: [2.5, 4, 5.5, 7].map((b) => at(2, b)), end: at(2, 7) };
  // 4 cruise: engine on, motor naps
  const cruise = { on: at(3, 1), nap: at(3, 3), puffs: [4, 5, 6, 7, 8].map((b) => at(3, b)) };
  // 5 split: engine arrow, motor arrow, both
  const split = { engine: at(4, 1.5), motor: at(4, 3), both: at(4, 5) };
  // 6 brake: brake, sparks into the battery
  const brake = { on: at(5, 1), sparks: [2, 3, 4, 5, 6, 7].map((b) => at(5, b)) };
  // 7 regen: battery 40% -> 58%, heat crossed out
  const regen = { start: at(6, 1), ticks: [2, 3, 4, 5, 6, 7].map((b) => at(6, b)), heat: at(6, 7.75) };
  // 8 brain: switches flip on 8ths
  const brain = { flips: Array.from({ length: 13 }, (_, i) => at(7, 1 + i * 0.5)) };
  // 9 fuel: two bars grow
  const fuel = { a0: at(8, 1), a1: at(8, 3), b0: at(8, 4), b1: at(8, 5.5), less: at(8, 7) };
  // 10 next: squeaks + follow
  const next = { squeaks: [1.5, 2.5, 3.5].map((b) => at(9, b)), follow: at(9, 5) };

  const VO = [
    'Why does a hybrid go completely silent at a red light? Its engine simply switches off.',
    'Because a hybrid has two hearts: a petrol engine, and an electric motor with a battery.',
    'Pulling away, the electric motor often does the work alone, using energy from the battery.',
    'At steady highway speeds, the petrol engine takes over, where it runs most efficiently.',
    'When you need full power, a power split device lets both push the wheels together.',
    'When you brake, the motor runs backwards as a generator and charges the battery.',
    "That's regenerative braking. Energy that would become heat goes back into the battery.",
    'A computer decides, many times every second, which heart should drive the car.',
    'In stop and go city traffic, that can save a lot of fuel compared to a petrol-only car.',
    'That was part 15 of How Cars Work. Next: why do brakes squeal? Follow for part 16!',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { regen: { t: SCENES[6].t0, sync: 'av' }, fuel: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, light, hearts, pull, cruise, split, brake, regen, brain, fuel, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
