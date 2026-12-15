// THE SCORE: how passwords are stored (hashing + salt). 40 s, 16:9, 90 BPM lo-fi.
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
    { id: 'plain', title: 'plaintext = disaster', kind: 'tech' },
    { id: 'hash', title: 'the hash blender', kind: 'story' },
    { id: 'login', title: 'checking a login', kind: 'tech' },
    { id: 'rainbow', title: 'lookup tables', kind: 'story' },
    { id: 'salt', title: 'add salt', kind: 'tech' },
    { id: 'slow', title: 'slow on purpose', kind: 'story' },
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

  // ---------- scene 1: a plaintext table leaks ----------
  const USERS = [['sam', 'hunter2'], ['mia', 'sunshine'], ['leo', 'hunter2'], ['ava', 'dragon99']];
  const plain = {
    table: at(0, 0.5),
    rows: USERS.map((u, i) => ({ u: u[0], p: u[1], t: at(0, 1.5 + i * 0.5) })),
    crack: at(0, 4.5), leak: USERS.map((u, i) => at(0, 5.5 + i * 0.5)), stamp: at(0, 8),
  };

  // ---------- scene 2: the hash blender ----------
  const hash = {
    drop: at(1, 1), spin0: at(1, 2), spin1: at(1, 4), out: at(1, 4.5),
    back: at(1, 6.5), cross: at(1, 7.5),
    digest: '5e884898da28…',
  };

  // ---------- scene 3: checking a login ----------
  const login = {
    typeStart: at(2, 0.5), typeEnd: at(2, 2),
    typeTicks: Array.from({ length: 7 }, (_, i) => at(2, 0.5 + i * 0.25)),
    hashed: at(2, 3.5), stored: at(2, 4.5), compare: at(2, 6), match: at(2, 7.5),
  };

  // ---------- scene 4: lookup tables ----------
  const rainbow = {
    hashes: [at(3, 0.75), at(3, 1.25), at(3, 1.75)],
    same: at(3, 3), book: at(3, 4.5), pages: [at(3, 5.25), at(3, 5.75), at(3, 6.25)], found: at(3, 7.25),
  };

  // ---------- scene 5: salt ----------
  const salt = {
    pw: [at(4, 0.5), at(4, 1)], salt: [at(4, 2), at(4, 2.5)], mix: [at(4, 4), at(4, 4.5)],
    out: [at(4, 5.5), at(4, 6)], diff: at(4, 7.5),
  };

  // ---------- scene 6: slow on purpose ----------
  const slow = {
    machine: at(5, 0.5), turns: [at(5, 1.5), at(5, 2.5), at(5, 3.5)],
    counter: at(5, 4.5), years: at(5, 6.5), cheer: at(5, 7.5),
  };

  // ---------- voiceover: one line per scene, male voice (Gemini TTS "Charon"), files in vo/ ----------
  const VO = [
    'A good site never stores your actual password, because one leak would expose them all.',
    "Instead, it runs your password through a hash, a one way blender you can't reverse.",
    'When you log in, it hashes what you typed, and compares the two fingerprints.',
    'But the same password gives the same hash, so attackers look them up in giant tables.',
    'So every password gets its own random salt first, and identical ones come out different.',
    'Add a slow hash like bcrypt, and guessing billions of passwords takes forever.',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = {
    crack: plain.crack, stamp: plain.stamp,
    hash: SCENES[1].t0,
    login: { t: SCENES[2].t0, sync: 'av' },
    rainbow: SCENES[3].t0,
    salt: { t: SCENES[4].t0, sync: 'av' },
    slow: SCENES[5].t0,
    end: DURATION - 1,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, USERS, plain, hash, login, rainbow, salt, slow, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
