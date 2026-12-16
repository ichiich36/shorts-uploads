// THE SCORE: How Your Body Works, part 10: the immune system. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 10';

  const SCENES = [
    { id: 'splinter', title: 'a splinter', kind: 'tech' },
    { id: 'alarm', title: 'the alarm', kind: 'story' },
    { id: 'responders', title: 'first responders', kind: 'tech' },
    { id: 'eaters', title: 'the big eaters', kind: 'story' },
    { id: 'poster', title: 'the wanted poster', kind: 'tech' },
    { id: 'node', title: 'the lymph node', kind: 'story' },
    { id: 'antibodies', title: 'antibodies', kind: 'tech' },
    { id: 'tag', title: 'tag and catch', kind: 'story' },
    { id: 'memory', title: 'memory', kind: 'tech' },
    { id: 'next', title: 'next: your skin', kind: 'story' },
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
  const rng = U.mulberry32(10);

  // 1 splinter: it pokes in, germs appear and double
  const splinter = { poke: at(0, 0.5), germs: at(0, 1.5), doubles: [3, 4, 5, 6, 7, 8].map((b) => at(0, b)) };
  splinter.germPos = Array.from({ length: 64 }, (_, i) => ({ a: rng() * Math.PI * 2, r: 30 + Math.sqrt(rng()) * 150, s: rng() }));
  // 2 alarm: bell rings, vessel widens, three words
  const alarm = { rings: [1, 2, 3].map((b) => at(1, b)), widen0: at(1, 3.75), widen1: at(1, 5.75), words: [6.25, 7, 7.75].map((b) => at(1, b)) };
  // 3 responders: four neutrophils squeeze through the wall, then chase the trail
  const responders = { squeeze: [1.5, 2.5, 3.5, 4.5].map((b) => at(2, b)), arrive: at(2, 7.5) };
  // 4 eaters: six gulps
  const eaters = { gulps: [1.5, 2.5, 3.5, 4.5, 5.5, 6.5].map((b) => at(3, b)), digest: at(3, 7.5) };
  // 5 poster: travel to the lymph node
  const poster = { show: at(4, 1), go0: at(4, 2.5), go1: at(4, 7), arrive: at(4, 7.25) };
  // 6 node: scan 8 T cells, match, clone
  const nodeS = { scans: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map((b) => at(5, b)), match: at(5, 5), clones: [6, 6.75, 7.5, 8.25].map((b) => at(5, b)) };
  nodeS.matchIdx = 5;
  // 7 antibodies: a stream, one tick per 8th
  const anti = { start: at(6, 1), ticks: Array.from({ length: 14 }, (_, i) => at(6, 1 + i * 0.5)) };
  // 8 tag: antibodies stick, eaters catch
  const tag = { sticks: [1, 1.5, 2, 2.5, 3, 3.5].map((b) => at(7, b)), catches: [5, 6, 7].map((b) => at(7, b)) };
  // 9 memory: first response draws, then the second
  const memory = { first0: at(8, 1), first1: at(8, 4), save: at(8, 4.5), second0: at(8, 5.5), second1: at(8, 7.5), big: at(8, 7.75) };
  // 10 next: bricks of the skin wall stack
  const next = { bricks: Array.from({ length: 12 }, (_, i) => at(9, 0.75 + i * 0.25)), follow: at(9, 5) };

  const VO = [
    'A splinter breaks your skin. A few bacteria slip in, and some can double every twenty minutes.',
    'Hurt cells sound the alarm. Nearby vessels widen, so the spot turns red, warm and swollen.',
    'White blood cells called neutrophils squeeze through the vessel wall and follow the chemical trail.',
    'Macrophages swallow the bacteria whole and digest them from the inside.',
    'Dendritic cells carry a piece of the invader to a lymph node, like a wanted poster.',
    'Millions of T cells check the poster. Only the one that fits wakes up and copies itself.',
    'B cells turn into factories. Each one pumps out about two thousand antibodies per second.',
    'Antibodies stick to the germs and tag them, so the eaters find them faster.',
    'Memory cells stay behind, so next time your defense is faster and stronger.',
    'That was part 10 of How Your Body Works. Next: your skin. Follow for part 11!',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { anti: { t: SCENES[6].t0, sync: 'av' }, memory: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, splinter, alarm, responders, eaters, poster, nodeS, anti, tag, memory, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
