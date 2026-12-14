// THE SCORE: how a browser loads and renders a page. 40 s, 16:9, 90 BPM lo-fi.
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
    { id: 'dns', title: 'dns lookup', kind: 'tech' },
    { id: 'bytes', title: 'bytes to the renderer', kind: 'story' },
    { id: 'layout', title: 'layout', kind: 'tech' },
    { id: 'raster', title: 'raster tiles', kind: 'story' },
    { id: 'gc', title: 'garbage collection', kind: 'tech' },
    { id: 'town', title: 'the process town', kind: 'story' },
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

  // ---------- scene 1: dns ----------
  const URL = 'https://example.com/';
  const dns = {
    typeStart: at(0, 0.5), typeEnd: at(0, 2.5),
    typeTicks: Array.from({ length: 8 }, (_, i) => at(0, 0.5 + i * 0.25)),
    split: [at(0, 3), at(0, 3.5), at(0, 4)], // scheme, host, path
    hops: [at(0, 5), at(0, 5.75), at(0, 6.5), at(0, 7.25)], // resolver, root, .com, authoritative
    ip: at(0, 8),
    ipText: '93.184.215.14',
  };

  // ---------- scene 2: bytes reach the sandboxed renderer ----------
  const BYTES = ['3C', '68', '74', '6D', '6C', '3E', '3C', '62', '6F', '64', '79', '3E']; // "<html><body>"
  const bytes = {
    arrive: BYTES.map((hex, i) => ({ hex, i, t: at(1, 1 + i * 0.5) })), // one byte per 8th note
    lock: at(1, 7.5),
  };

  // ---------- scene 3: layout boxes ----------
  const layout = {
    boxes: [
      { id: 'header', t: at(2, 1) },
      { id: 'nav', t: at(2, 1.75) },
      { id: 'main', t: at(2, 2.5) },
      { id: 'aside', t: at(2, 3.25) },
      { id: 'footer', t: at(2, 4) },
    ],
    resize0: at(2, 5.5), resize1: at(2, 7.5), // the window narrows, boxes reflow
    reflowTick: at(2, 7.5),
  };

  // ---------- scene 4: raster tiles painted by worker robots ----------
  const COLS = 4, ROWS = 3, ROBOTS = 4;
  const raster = {
    cols: COLS, rows: ROWS, robots: ROBOTS,
    // each robot owns one column; tiles finish in parallel, staggered by a 16th per robot
    tiles: [],
  };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const start = at(3, 1 + r * 2 + c * 0.25);
    raster.tiles.push({ c, r, start, done: start + 1.5 * BEAT, midi: PENTA[(r * 2 + c) % PENTA.length] });
  }
  raster.composite = at(3, 8.5);

  // ---------- scene 5: garbage collection ----------
  const rngGC = U.mulberry32(51);
  const BLOBS = Array.from({ length: 9 }, (_, i) => ({
    i, live: [0, 2, 3, 6, 8].includes(i), root: [0, 1, 1, 2, 0][[0, 2, 3, 6, 8].indexOf(i)] ?? -1,
    gx: i % 3, gy: Math.floor(i / 3), jx: rngGC() - 0.5, jy: rngGC() - 0.5, hue: Math.floor(rngGC() * 3),
  }));
  const gc = {
    blobs: BLOBS.map((b, i) => ({ ...b, born: at(4, 0.5 + i * 0.25) })),
    mark: at(4, 3.5), sweep: at(4, 5), promote0: at(4, 6.25), promote1: at(4, 7.75), done: at(4, 8.5),
  };

  // ---------- scene 6: the process town ----------
  const town = {
    buildings: [
      { id: 'browser', label: 'browser', t: at(5, 0.75) },
      { id: 'gpu', label: 'gpu', t: at(5, 1.75) },
      { id: 'network', label: 'network', t: at(5, 2.5) },
      { id: 'utility', label: 'utility', t: at(5, 3.25) },
      { id: 'extension', label: 'extension', t: at(5, 4) },
      { id: 'r1', label: 'renderer\nexample.com', t: at(5, 5) },
      { id: 'r2', label: 'renderer\nnews.site', t: at(5, 5.5) },
      { id: 'r3', label: 'renderer\nmaps.app', t: at(5, 6) },
    ],
    roads: at(5, 6.75),
  };
  town.buildings.forEach((b, i) => { b.midi = PENTA[Math.min(i, PENTA.length - 1)]; });

  // ---------- voiceover: one line per scene, male voice (Gemini TTS "Charon"), files in vo/ ----------
  const VO = [
    'You type example dot com. The browser splits the URL, and asks DNS for the address.',
    "The bytes arrive at a renderer process, locked inside a sandbox, so a bad page can't escape.",
    'Layout measures every box. When the window shrinks, everything reflows.',
    'Painting is split into tiles, and small workers raster them in parallel.',
    'Garbage collection keeps what the roots still reach, sweeps the rest, and promotes the survivors.',
    'And every site gets its own renderer, in a little town of processes.',
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: SCENES[i].t0 + 0.35 }));

  const markers = {
    dnsSplit: dns.split[0],
    ip: dns.ip,
    bytes: SCENES[1].t0,
    layout: { t: SCENES[2].t0, sync: 'av' }, // a hard cut on the downbeat
    raster: SCENES[3].t0,
    gc: { t: SCENES[4].t0, sync: 'av' }, // a hard cut on the downbeat
    town: SCENES[5].t0,
    end: DURATION - 1,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, PENTA, SCENES, SCENE_BEATS, WIPE, VO, URL, dns, BYTES, bytes, layout, raster, gc, town, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
