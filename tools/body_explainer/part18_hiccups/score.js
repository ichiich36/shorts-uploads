// THE SCORE: How Your Body Works, part 18: hiccups. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 18';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'hic', title: 'hiccups', kind: 'tech', clock: 'up to 60 / min' },
    { id: 'dome', title: 'the diaphragm', kind: 'story', clock: 'every breath' },
    { id: 'spasm', title: 'a sudden spasm', kind: 'tech', clock: 'a split second' },
    { id: 'snap', title: 'vocal cords snap', kind: 'story', clock: '~35 ms' },
    { id: 'loop', title: 'a reflex loop', kind: 'tech', clock: 'automatic' },
    { id: 'trig', title: 'common triggers', kind: 'story', clock: 'seconds' },
    { id: 'womb', title: 'before birth', kind: 'tech', clock: 'in the womb' },
    { id: 'record', title: 'minutes or years', kind: 'story', clock: 'usually minutes' },
    { id: 'why', title: 'still a mystery', kind: 'tech', clock: 'millions of years' },
    { id: 'next', title: 'next: yawning', kind: 'story', clock: null },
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

  // 1 hic: chest window from frame 0, the diaphragm jerks, counter to 60 per minute
  const hic = { jerks: [0.15, 0.6, 3.2, 5.4, 7.6, 9.3].map((b) => at(0, b)), twitch: at(0, 4.9), num: at(0, 7.7) };
  // 2 dome: calm breathing, the dome flattens on every breath in
  const dome = { show: at(1, 0.9), name: at(1, 2.5), dome: at(1, 4.0), pull: at(1, 5.0), breathe: at(1, 7.3) };
  // 3 spasm: close on the chest, one hard jerk, air rushes in
  const spasm = { jerk: at(2, 1.6), gulp: at(2, 3.3), fast: at(2, 4.9), jerk2: at(2, 7.6) };
  // 4 snap: throat seen from above, a 35 ms timer, the vocal cords slam shut
  const snap = { timer: at(3, 1.1), cords: at(3, 3.3), slam: at(3, 4.2), hic: at(3, 7.0), hic2: at(3, 8.4) };
  // 5 loop: signal runs up from chest + stomach to the brainstem and back down
  const loop = { show: at(4, 0.6), up: at(4, 2.0), stem: at(4, 6.2), back: at(4, 7.7) };
  // 6 trig: four things appear on the kitchen table
  const trig = { items: [2.6, 3.6, 6.2, 7.9].map((b) => at(5, b)) };
  // 7 womb: ultrasound screen, the baby hiccups
  const womb = { show: at(6, 0.6), birth: at(6, 2.6), screen: at(6, 3.7), jerks: [5.0, 6.4, 7.8, 9.2].map((b) => at(6, b)) };
  // 8 record: stopwatch (minutes), then a counter runs up to 68 years
  const record = { watch: at(7, 1.0), min: at(7, 4.4), man: at(7, 5.9), years: at(7, 8.0) };
  // 9 why: question marks, tadpole gulping water, arrow to a human
  const why = { q: at(8, 0.8), deb: at(8, 2.5), left: at(8, 5.9), anc: at(8, 7.2) };
  // 10 next: a big yawn, follow
  const next = { pop: at(9, 0.5), yawn: at(9, 4.9), follow: at(9, 6.3) };

  const LINES = ["Hic! A muscle under your lungs just twitched on its own, up to 60 times a minute.", "That muscle is the diaphragm, a dome that pulls down every time you breathe in.", "In a hiccup, it spasms suddenly, and you gulp in air, hard and fast.", "About 35 milliseconds later, your vocal cords slam shut. That snap is the hic.", "It's a reflex loop: nerves from your chest and stomach signal your brainstem, and it fires back.", "Common triggers: eating fast, a big meal stretching your stomach, fizzy drinks, or sudden excitement.", "Babies hiccup even before birth. Ultrasound shows them hiccuping in the womb.", "Most bouts stop on their own within minutes, but one man hiccuped for 68 years.", "Scientists still debate why we have it. It may be a leftover from our earliest ancestors.", "That was part 18 of How Your Body Works. Next: why you yawn. Follow for part 19!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { womb: { t: SCENES[6].t0, sync: 'av' }, why: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, hic, dome, spasm, snap, loop, trig, womb, record, why, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
