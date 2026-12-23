// THE SCORE: How Your Body Works, part 19: yawning. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 19';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'catch', title: 'yawning', kind: 'story', clock: '~1 in 2 catch it' },
    { id: 'breath', title: 'one long breath', kind: 'tech', clock: '~6 seconds' },
    { id: 'stretch', title: 'full stretch', kind: 'story', clock: 'jaw wide open' },
    { id: 'cool', title: 'a brain cooler?', kind: 'tech', clock: 'leading idea' },
    { id: 'temp', title: 'cool air, more yawns', kind: 'story', clock: 'temperature' },
    { id: 'size', title: 'bigger brain, longer yawn', kind: 'tech', clock: 'mouse to elephant' },
    { id: 'womb', title: 'before birth', kind: 'tech', clock: 'from ~11 weeks' },
    { id: 'family', title: 'it spreads', kind: 'story', clock: 'closer = faster' },
    { id: 'dogs', title: 'animals too', kind: 'tech', clock: 'dogs, chimps, birds' },
    { id: 'next', title: 'next: shivering', kind: 'story', clock: null },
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

  // 1 catch: evening bedroom, the person yawns, a counter climbs to 50 %
  const catch_ = { yawn: at(0, 0.0), num: at(0, 1.5), friend: at(0, 6.0), catch2: at(0, 7.4) };
  // 2 breath: x-ray head and chest, jaw drops, lungs fill slowly, then a quick breath out
  const breath = { jaw: at(1, 1.0), lungs: at(1, 3.4), peak: at(1, 6.4), out: at(1, 8.0) };
  // 3 stretch: big face, muscles light up one by one, the ear pops
  const stretch = { face: at(2, 1.0), throat: at(2, 2.6), chest: at(2, 4.0), ear: at(2, 7.0) };
  // 4 cool: cutaway head, cool air flows in, warm blood leaves the brain
  const cool = { idea: at(3, 1.2), air: at(3, 4.0), blood: at(3, 6.2) };
  // 5 temp: split screen, cool day (many yawns) vs hot day (few)
  const temp = { split: at(4, 0.8), cool: at(4, 3.4), hot: at(4, 6.4) };
  // 6 size: mouse, cat, human, elephant with yawn-length bars
  const size = { items: [1.6, 3.4, 5.0, 6.6].map((b) => at(5, b)), bars: at(5, 7.6) };
  // 7 womb: ultrasound, the baby yawns
  const womb = { show: at(6, 0.6), weeks: at(6, 3.2), yawns: [5.0, 7.6].map((b) => at(6, b)) };
  // 8 family: living room, the yawn jumps from person to person
  const family = { a: at(7, 0.8), b: at(7, 3.6), c: at(7, 5.4), stranger: at(7, 7.4) };
  // 9 dogs: dog and owner, the dog catches the yawn
  const dogs = { show: at(8, 0.6), chimp: at(8, 3.0), owner: at(8, 5.6), dog: at(8, 7.0) };
  // 10 next: shiver teaser, follow
  const next = { pop: at(9, 0.5), shiver: at(9, 4.9), follow: at(9, 6.3) };

  const LINES = ["Watch someone yawn, and there is about a fifty percent chance you will yawn too.", "A yawn is one long, slow breath in, with your jaw stretched as wide as it goes.", "Muscles in your face, throat and chest all stretch at once, and your ears can pop.", "One leading idea: a yawn cools your brain, pulling in cool air and fresh blood.", "Studies found people yawn more when the air is cooler, and less on very hot days.", "Bigger brains, longer yawns. From mice to elephants, yawn length grows with brain size.", "Babies yawn even before birth, from about eleven weeks, clearly seen on ultrasound scans.", "Yawns spread fastest between people who are close, like family and friends, slower with strangers.", "Dogs, chimps and even some birds yawn, and dogs can catch yawns from their owners.", "That was part 19 of How Your Body Works. Next: why you shiver. Follow for part 20!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { womb: { t: SCENES[6].t0, sync: 'av' }, dogs: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, catch_, breath, stretch, cool, temp, size, womb, family, dogs, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
