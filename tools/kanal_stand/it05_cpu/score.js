// THE SCORE: how HTTPS keeps you safe (TLS handshake). 40 s, 16:9, 90 BPM lo-fi.
// Six scenes of 10 beats each (6.67 s). Every click and blip in song.js is an event here,
// and film.js draws the same events, so picture and sound cannot drift apart.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('16:9');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 90, offset: 0 }); // 1 beat = 0.667 s, 1 bar = 2.667 s
  const { T, BEAT } = clock;
  const SCENE_BEATS = 10;
  const DURATION = T(15); // 40 s

  // scene k starts at k*10 beats; kind = 'tech' (navy blueprint) or 'story' (cream storybook)
  const SCENES = [
    { id: 'code', title: 'machine code', kind: 'tech' },
    { id: 'fetch', title: 'fetch', kind: 'story' },
    { id: 'decode', title: 'decode', kind: 'swiss' },
    { id: 'exec', title: 'execute', kind: 'story' },
    { id: 'clock', title: 'the clock', kind: 'pcb' },
    { id: 'loop', title: 'the loop', kind: 'story' },
  ].map((s, i) => ({ ...s, i, t0: i * SCENE_BEATS * BEAT, t1: (i + 1) * SCENE_BEATS * BEAT, in: i === 0 ? 'none' : i % 2 ? 'wipe' : 'cut' }));
  const at = (k, beats) => SCENES[k].t0 + beats * BEAT; // time inside scene k
  const WIPE = 0.55; // seconds a wipe takes, centred on the scene boundary

  const S = {};
  for (const s of SCENES) S[s.id] = [s.t0, s.t1];

  // ---------- harmony: soft lo-fi 7ths in C ----------
  const { chords, chordAt } = makeChords(clock, {
    Fmaj7: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F2' },
    Em7: { notes: ['E3', 'G3', 'B3', 'D4'], bass: 'E2' },
    Dm7: { notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2' },
    Cmaj7: { notes: ['E3', 'G3', 'B3', 'C4'], bass: 'C2' },
  }, Array.from({ length: 15 }, (_, b) => [b, 0, 4, b === 14 ? 'Fmaj7' : ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'][b % 4]]));

  // blips are pitched on a C-major pentatonic so they always sit in the chord
  const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].map(m);

  // ---------- events (IT 05: how a CPU runs your code) ----------
  const code = { typed: at(0, 2), arrow: at(0, 2.5), lines: [3, 3.5, 4, 4.5].map((b) => at(0, b)), count0: at(0, 5.25), count1: at(0, 8) };
  const fetch = { grabs: [1.5, 3, 4.5, 6].map((b) => at(1, b)) };
  const decode = { bits: at(2, 0.5), fields: [2.5, 3, 3.5, 4, 4.5, 5].map((b) => at(2, b)), result: at(2, 6.5) };
  const exec = { regs: [0.75, 1.5].map((b) => at(3, b)), feed: at(3, 3), out: at(3, 4.5), stored: at(3, 6) };
  const clockS = { ticks: [1, 2, 3, 4, 5, 6, 7, 8].map((b) => at(4, b)), ghz: at(4, 1.5), ns: at(4, 4.5), light: at(4, 6.5) };
  const loop = { stations: [0.5, 1, 1.5].map((b) => at(5, b)), spin: at(5, 2), apps: at(5, 5), next: at(5, 7) };

  // ---------- voiceover: one line per scene, male voice (Gemini TTS "Charon"), files in vo/ ----------
  const VO = [
    'Your code ends up as plain numbers, and a CPU runs billions of them every second.',
    'Step one is fetch: the CPU grabs the next instruction from memory, like reading a recipe line.',
    'Step two is decode: the bits split into an operation and the registers it needs.',
    'Step three is execute: the ALU adds the two numbers and stores the result in a register.',
    'A clock ticks three billion times a second, and every tick pushes this loop forward.',
    'Fetch, decode, execute, over and over. That is every app you have ever used.',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = { decode: { t: SCENES[2].t0, sync: 'av' }, clock: { t: SCENES[4].t0, sync: 'av' }, end: DURATION - 1 };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, code, fetch, decode, exec, clockS, loop, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
