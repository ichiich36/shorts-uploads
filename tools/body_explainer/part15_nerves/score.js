// THE SCORE: How Your Body Works, part 15: nerves & reflexes. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 15';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'pan', title: 'faster than thinking', kind: 'tech', clock: 'milliseconds' },
    { id: 'wires', title: 'your wiring', kind: 'story', clock: 'head to toe' },
    { id: 'neuron', title: 'the neuron', kind: 'tech', clock: 'up to ~1 m long' },
    { id: 'spark', title: 'the spark', kind: 'story', clock: 'up to ~120 m/s' },
    { id: 'synapse', title: 'the gap', kind: 'tech', clock: 'under 1 ms' },
    { id: 'tap', title: 'the knee tap', kind: 'story', clock: 'a split second' },
    { id: 'loop', title: 'the shortcut', kind: 'tech', clock: 'spinal cord only' },
    { id: 'feel', title: 'feel it yourself', kind: 'story', clock: 'seconds' },
    { id: 'pain', title: 'pain comes later', kind: 'tech', clock: 'milliseconds' },
    { id: 'next', title: 'next: how you taste', kind: 'story', clock: null },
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

  // 1 pan: hand on a hot pan from frame 0, jerks back; two race bars: reflex (spinal) wins, brain (pain) later
  const pan = { jerk: at(0, 1), reflex: at(0, 1), brain: at(0, 3.5), win: at(0, 6) };
  // 2 wires: body outline, brain + spinal cord, nerve branches grow out to hands and feet
  const wires = { body: at(1, 0.5), cord: at(1, 1.5), grow: at(1, 2.5), done: at(1, 6) };
  // 3 neuron: real anatomy: dendrites, cell body, axon, myelin, terminals, labels in turn
  const neuron = { parts: [0.75, 2, 3.25, 4.5, 5.75].map((b) => at(2, b)) };
  // 4 spark: pulse jumps from gap to gap along a myelinated axon; speed counter
  const spark = { axon: at(3, 0.5), pulses: [1.5, 3.5, 5.5].map((b) => at(3, b)), speed: at(3, 6.5) };
  // 5 synapse: pulse arrives, bubbles release, dots cross the gap, receiver lights up
  const synapse = { arrive: at(4, 1), release: at(4, 2.5), cross: at(4, 3.5), fire: at(4, 6) };
  // 6 tap: knee, hammer taps, muscle stretched, sensor spark
  const tap = { leg: at(5, 0.5), hit: at(5, 2), stretch: at(5, 2.3), sensor: at(5, 4) };
  // 7 loop: sensory path to spinal cord, switch, motor path back, leg kicks; brain greyed out
  const loop = { up: at(6, 0.75), sw: at(6, 3), down: at(6, 3.75), kick: at(6, 6) };
  // 8 feel: crossed legs, finger taps, little kick, "you feel it yourself"
  const feel = { legs: at(7, 0.5), taps: [2, 3.5, 5].map((b) => at(7, b)), note: at(7, 6.5) };
  // 9 pain: timeline: reflex pulls hand at ~0, pain arrives later at the brain
  const pain = { hand: at(8, 0.75), pull: at(8, 2), pain: at(8, 4.5), note: at(8, 6.5) };
  // 10 next: tongue pops with taste zones of dots, follow
  const next = { pop: at(9, 0.75), dots: Array.from({ length: 5 }, (_, i) => at(9, 1.75 + i * 0.5)), follow: at(9, 5) };

  const LINES = ["Touch a hot pan and your hand jerks back before your brain even feels the pain.", "Nerves run from your brain and spinal cord to every part of you, like living cables.", "Each nerve is a bundle of neurons: a cell body, branchy dendrites and one long axon.", "A signal is a tiny electric wave, racing down the axon at up to 120 metres a second.", "At the end it can't jump the gap, so chemicals called neurotransmitters carry the message across.", "Tap just below the kneecap, the thigh muscle gets stretched, and a sensor in it fires.", "In your spinal cord the signal switches straight to a motor nerve, no brain needed, and your leg kicks.", "Doctors tap your knee to test this loop. Sitting cross-legged, you can feel that kick yourself.", "With a hot pan, the reflex pulls your hand away first; the pain reaches your brain a moment later.", "That was part 15 of How Your Body Works. Next: how you taste. Follow for part 16!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { loop: { t: SCENES[6].t0, sync: 'av' }, pain: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, pan, wires, neuron, spark, synapse, tap, loop, feel, pain, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
