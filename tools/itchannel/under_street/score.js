// THE SCORE: "Under your street" — an isometric cutaway of one London street block, 9:16, 32 s.
// Every timed event lives here; film.js draws it and song.js sounds it.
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
  const clock = makeClock({ bpm: 84, offset: 0 }); // 1 beat = 0.714 s, 1 bar = 2.857 s
  const { T, BEAT } = clock;
  const DURATION = 32;

  const EV = {
    title: [0.2, 1.4],          // title draws in
    lift: [0.5, 2.2],           // the block rises out of the city
    split: [2.1, 3.9],          // strata float apart
    // one focus per layer: [start, end]; the layer bobs up and its note writes in on the left
    focus: { street: [3.0, 4.3], sand: [4.3, 9.3], sewer: [9.3, 15.0], tube: [15.0, 20.3], clay: [20.3, 26.0] },
    train: [15.4, 19.6],        // the red train runs through the bore
    outro: 26.0,                // all notes visible, block settles
    caption: 26.6,
  };

  const { chords, chordAt } = makeChords(clock, {
    Dmaj7: { notes: ['D3', 'F#3', 'A3', 'C#4'], bass: 'D2' },
    Bm7: { notes: ['B2', 'D3', 'F#3', 'A3'], bass: 'B1' },
    Gmaj7: { notes: ['G3', 'B3', 'D4', 'F#4'], bass: 'G1' },
    A6: { notes: ['A2', 'C#3', 'E3', 'F#3'], bass: 'A1' },
  }, Array.from({ length: 12 }, (_, b) => [b, 0, 4, ['Dmaj7', 'Bm7', 'Gmaj7', 'A6'][b % 4]]));
  const PENTA = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6'].map(m);

  // voice: Gemini TTS "Charon", one line per layer, files in vo/
  const VO_AT = [0.5, 4.45, 9.45, 15.15, 20.45, 26.15];
  const VO_LEN = [3.25, 4.33, 5.38, 5.0, 5.32, 4.23];
  const VO = [
    "This is what's hiding under one ordinary London street.",
    'Just below the asphalt, gas and water mains sit in a bed of packed sand.',
    "Deeper down, Victorian brick sewers from the 1860s still carry the city's waste away.",
    'Below them, Tube trains rush through twin round tunnels, bored deep underground.',
    'And it all rests on London clay, laid down by a warm sea fifty million years ago.',
    'So next time you cross the road, remember the city stacked beneath your feet.',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: VO_AT[i], len: VO_LEN[i] }));

  const markers = { lift: EV.lift[0], split: { t: EV.split[0], sync: 'av' }, sand: EV.focus.sand[0], sewer: EV.focus.sewer[0], tube: EV.focus.tube[0], clay: EV.focus.clay[0], caption: EV.caption, end: DURATION - 1 };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, PENTA, EV, VO, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
