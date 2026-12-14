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
    { id: 'hello', title: 'client hello', kind: 'tech' },
    { id: 'cert', title: 'the certificate', kind: 'story' },
    { id: 'kex', title: 'key exchange', kind: 'tech' },
    { id: 'snoop', title: 'the eavesdropper', kind: 'story' },
    { id: 'enc', title: 'encryption', kind: 'tech' },
    { id: 'lock', title: 'the padlock', kind: 'story' },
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

  // ---------- scene 1: client hello ----------
  const URL = 'https://example.com';
  const CIPHERS = ['tls 1.3', 'aes-128-gcm', 'chacha20-poly1305', 'x25519'];
  const hello = {
    nodes: [at(0, 0.5), at(0, 1)], // browser, server
    card: at(0, 1.75),
    ciphers: CIPHERS.map((c, i) => ({ c, t: at(0, 2.5 + i * 0.5) })),
    send0: at(0, 4.75), send1: at(0, 6),
    pick: at(0, 7), reply: at(0, 8),
  };

  // ---------- scene 2: the certificate ----------
  const cert = {
    unroll: at(1, 0.75), seal: at(1, 2.5),
    chain: [{ label: 'example.com', t: at(1, 4) }, { label: 'intermediate ca', t: at(1, 4.75) }, { label: 'root ca', t: at(1, 5.5) }],
    trust: at(1, 7),
  };

  // ---------- scene 3: key exchange ----------
  const kex = {
    secret: [at(2, 1), at(2, 1.5)], pub: [at(2, 2.5), at(2, 3)],
    swap0: at(2, 4), swap1: at(2, 5.5),
    key: [at(2, 6.75), at(2, 7.25)], same: at(2, 8.25),
  };

  // ---------- scene 4: the eavesdropper ----------
  const snoop = {
    env: [{ lbl: 'A', t0: at(3, 0.5), t1: at(3, 2.5), dir: 1 }, { lbl: 'B', t0: at(3, 2), t1: at(3, 4), dir: -1 }],
    peek: at(3, 1.5),
    ask: [at(3, 4.5), at(3, 5), at(3, 5.5)],
    fail: at(3, 6.75), cheer: at(3, 8),
  };

  // ---------- scene 5: encryption ----------
  const PLAIN = ['GET /login', 'password=hunter2', 'cookie: id=42'];
  const CIPH = ['9f 3a c1 7e 0b', 'e4 11 8d 5c a2', '07 b9 f3 6a d8'];
  const enc = {
    lines: PLAIN.map((p, i) => ({ p, c: CIPH[i], i, t: at(4, 1 + i * 1.5), out: at(4, 1.75 + i * 1.5) })),
    wire: [at(4, 6.75), at(4, 7.25), at(4, 7.75)],
    done: at(4, 8.5),
  };

  // ---------- scene 6: the padlock ----------
  const lock = {
    bar: at(5, 0.5), close: at(5, 2),
    steps: ['hello', 'certificate', 'shared key', 'encrypted'].map((l, i) => ({ l, t: at(5, 3.5 + i * 0.75) })),
    ms: at(5, 7), cheer: at(5, 7.5),
  };

  // ---------- voiceover: one line per scene, male voice (Gemini TTS "Charon"), files in vo/ ----------
  const VO = [
    'Before any data flows, your browser says hello, and lists the ciphers it speaks.',
    'The server answers with a certificate, signed by an authority your browser already trusts.',
    'Then both sides mix public numbers with private secrets, and land on the same key.',
    'Anyone listening only sees the public part, so they can never rebuild that key.',
    'Now every request is encrypted with that key, before it leaves your machine.',
    'And that little padlock means all of this just happened, in milliseconds.',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = {
    card: hello.card, reply: hello.reply,
    cert: SCENES[1].t0,
    kex: { t: SCENES[2].t0, sync: 'av' },
    snoop: SCENES[3].t0,
    enc: { t: SCENES[4].t0, sync: 'av' },
    lock: SCENES[5].t0,
    end: DURATION - 1,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, URL, hello, cert, kex, snoop, enc, lock, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
