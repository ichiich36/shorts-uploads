// THE SCORE: How Your Body Works, part 14: the kidneys. 9:16, 10 scenes x 10 beats at 90 BPM = 66.7 s.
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
  const SERIES = 'how your body works · part 14';

  // doctor's view: every scene carries a clock pill (real time / size scale)
  const SCENES = [
    { id: 'filter', title: '180 litres a day', kind: 'tech', clock: 'every day' },
    { id: 'where', title: 'in your lower back', kind: 'story', clock: '~11 cm each' },
    { id: 'nephron', title: 'the nephron', kind: 'tech', clock: '~1 million per kidney' },
    { id: 'sieve', title: 'the sieve', kind: 'story', clock: 'seconds' },
    { id: 'reabsorb', title: 'taking it back', kind: 'tech', clock: 'minutes' },
    { id: 'waste', title: 'what stays out', kind: 'story', clock: 'around the clock' },
    { id: 'water', title: 'drink more, pee more', kind: 'tech', clock: '~1 – 2 hours' },
    { id: 'bladder', title: 'down to the bladder', kind: 'story', clock: '~1.5 L / day' },
    { id: 'jobs', title: 'two more jobs', kind: 'tech', clock: 'all day' },
    { id: 'next', title: 'next: nerves & reflexes', kind: 'story', clock: null },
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

  // 1 filter: big tank fills 0 -> 180 L (filtered), small jar 1.5 L (urine), "~99 % goes back"
  const filter = { fill0: at(0, 0.5), fill1: at(0, 4.5), urine: at(0, 5.5), back: at(0, 7.5) };
  // 2 where: back view of a torso, spine, two kidneys pop, lower ribs, fist for size
  const where = { torso: at(1, 0.5), kid: [1.75, 2.25].map((b) => at(1, b)), ribs: at(1, 4), fist: at(1, 5.5) };
  // 3 nephron: kidney cross-section, zoom box, one nephron drawn part by part with labels
  const nephron = { kidney: at(2, 0.5), zoom: at(2, 1.75), parts: [2.5, 3.5, 4.5, 5.5].map((b) => at(2, b)), flow: at(2, 6) };
  // 4 sieve: capillary knot, small things squeeze out (water, salt, sugar), blood cells stay
  const sieve = { knot: at(3, 0.5), out: Array.from({ length: 8 }, (_, i) => at(3, 2 + i * 0.5)), stay: at(3, 6.5) };
  // 5 reabsorb: tube with dots flowing; most dots are pulled up into the blood vessel; 99 % counter
  const reabsorb = { tube: at(4, 0.5), pull: [2, 2.75, 3.5, 4.25, 5].map((b) => at(4, b)), pct: at(4, 6) };
  // 6 waste: urea blobs ride the tube to a drop of urine
  const waste = { urea: [0.75, 1.5, 2.25].map((b) => at(5, b)), drop: at(5, 4.5), label: at(5, 6) };
  // 7 water: a glass is emptied, ADH gauge drops, more water lets go, toilet trips
  const water = { glass: at(6, 0.5), drink: at(6, 1.5), adh: at(6, 3), more: at(6, 4.5), feel: at(6, 6.5) };
  // 8 bladder: kidneys top, ureters, bladder grows with drops
  const bladder = { kid: at(7, 0.5), tubes: at(7, 1.5), drops: Array.from({ length: 6 }, (_, i) => at(7, 2.5 + i * 0.6)), full: at(7, 6.5) };
  // 9 jobs: blood pressure gauge settles; EPO hormone flies to bone marrow, red cells pop out
  const jobs = { gauge: at(8, 0.5), settle: at(8, 2), epo: at(8, 4), cells: [5, 5.5, 6, 6.5].map((b) => at(8, b)) };
  // 10 next: reflex hammer taps a knee, the leg kicks, nerve signal zig-zags; follow
  const next = { knee: at(9, 0.5), tap: at(9, 1.75), kick: at(9, 2.25), signal: at(9, 2), follow: at(9, 5) };

  const LINES = ["Every day your kidneys filter about one hundred eighty litres, yet you pee only about one and a half.", "You have two, each about the size of a fist, tucked against your back just below the ribs.", "Each kidney holds about a million tiny filters called nephrons, the real working units.", "Blood enters a knot of capillaries, the glomerulus, where water and small molecules squeeze out.", "Along the tubule, about ninety-nine percent of the water, sugar and salt goes back into your blood.", "Waste like urea, the stuff your liver made, stays in the tube and leaves as urine.", "Drink a lot, and a hormone signal drops, so your kidneys let more water go.", "Urine trickles down two thin tubes, the ureters, into your bladder, which stretches as it fills.", "They also help steer your blood pressure and send a hormone that tells bone marrow to make red cells.", "That was part 14 of How Your Body Works. Next: your nerves and reflexes. Follow for part 15!"];
  const VO = require_lines().map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));
  function require_lines() { return LINES; }

  const markers = { water: { t: SCENES[6].t0, sync: 'av' }, jobs: { t: SCENES[8].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, SERIES, filter, where, nephron, sieve, reabsorb, waste, water, bladder, jobs, next, markers, at };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
