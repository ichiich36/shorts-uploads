// THE SCORE: How Your Body Works, part 12: ears, how you hear (channel-status test 15.12.). 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 12';

  // doctor's view: every scene carries a clock pill, so the viewer feels the real time scale of healing
  const SCENES = [
    { id: 'clap', title: 'a sound', kind: 'tech', clock: '0 s' },
    { id: 'wave', title: 'the wave', kind: 'story', clock: '0.07 ms down the canal' },
    { id: 'drum', title: 'the eardrum', kind: 'tech', clock: '~1 cm wide' },
    { id: 'bones', title: 'three tiny bones', kind: 'story', clock: 'stirrup ~3 mm' },
    { id: 'boost', title: 'the booster', kind: 'tech', clock: '×20 pressure' },
    { id: 'snail', title: 'the snail', kind: 'story', clock: '~3.5 cm uncoiled' },
    { id: 'piano', title: 'the piano inside', kind: 'tech', clock: '20 – 20,000 Hz' },
    { id: 'hairs', title: 'hair cells', kind: 'story', clock: '~15,000 per ear' },
    { id: 'brain', title: 'to the brain', kind: 'tech', clock: 'milliseconds' },
    { id: 'next', title: 'next: your liver', kind: 'story', clock: null },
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

  // 1 clap: two hands clap at frame 0, rings spread, the hearing-range counter climbs 20 -> 20,000 Hz
  const clap = { claps: [0.1, 2.0, 3.9].map((b) => at(0, b)), count0: at(0, 1), count1: at(0, 6), atom: at(0, 7) };
  // 2 wave: molecules bump along, the wave travels into the ear canal
  const wave = { bumps: [1, 1.75, 2.5, 3.25, 4].map((b) => at(1, b)), enter: at(1, 5.5), canal: at(1, 7) };
  // 3 drum: anatomy labels pop, then the eardrum vibrates
  const drum = { labels: [1, 2, 3].map((b) => at(2, b)), hit: at(2, 5), wobble: [5, 5.75, 6.5, 7.25].map((b) => at(2, b)) };
  // 4 bones: hammer, anvil, stirrup light up one after another, the shake passes along
  const bones = { pop: [1, 2, 3].map((b) => at(3, b)), shake: [4.5, 5.25, 6].map((b) => at(3, b)), small: at(3, 7) };
  // 5 boost: big area -> small area, pressure gauge climbs to x20
  const boost = { big: at(4, 1), small: at(4, 2.5), push: at(4, 4), gauge0: at(4, 4.5), gauge1: at(4, 7) };
  // 6 snail: the cochlea uncoils, the stirrup pumps the fluid
  const snail = { show: at(5, 0.75), pumps: [3, 4, 5, 6].map((b) => at(5, b)), label: at(5, 7) };
  // 7 piano: three tones, each makes a different spot of the membrane shake
  const piano = { tones: [1.5, 3.5, 5.5].map((b) => at(6, b)), keys: at(6, 7.5) };
  // 8 hairs: hair cells bend and fire, then the concert + ringing
  const hairs = { bends: [1, 1.75, 2.5, 3.25].map((b) => at(7, b)), concert: at(7, 5), ring: at(7, 6.25) };
  // 9 brain: signal pulses run along the nerve to the brain, the sound lights up
  const brain = { pulses: [1, 2, 3, 4, 5].map((b) => at(8, b)), lit: at(8, 6.5) };
  // 10 next: the liver pops, follow button
  const next = { pop: [0.75].map((b) => at(9, b)), drops: Array.from({ length: 6 }, (_, i) => at(9, 2 + i * 0.5)), follow: at(9, 5) };

  const VO = [
    'The quietest sound you can hear moves your eardrum less than the width of an atom.',
    'Sound is air molecules bumping into each other, a pressure wave that runs down your ear canal.',
    'At the end sits the eardrum, a thin skin about one centimetre wide, and it starts to vibrate.',
    'Three tiny bones pass the shake along: hammer, anvil and stirrup, the smallest bone in your body.',
    'Big eardrum, tiny oval window: the pressure gets boosted about twenty times on the way in.',
    'Behind it sits the cochlea, a fluid-filled snail. The stirrup pushes on its fluid like a piston.',
    'High notes shake the start of the cochlea, low notes travel to the tip, like piano keys.',
    'Bent hair cells fire a signal. That ringing after a loud concert? Overworked hair cells.',
    'The auditory nerve carries the signal to your brain, and within milliseconds you hear the sound.',
    'That was part 12 of How Your Body Works. Next: your liver. Follow for part 13!',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { piano: { t: SCENES[6].t0, sync: 'av' }, brain: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, clap, wave, drum, bones, boost, snail, piano, hairs, brain, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
