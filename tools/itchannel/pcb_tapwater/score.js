// THE SCORE: "How tap water reaches you", told as a macro top-down printed circuit board.
// 9:16, ~31 s. Five beats, one voice line each (Gemini TTS Charon). Every timed event lives here;
// film.js draws it and song.js sounds it, so picture and sound cannot drift apart.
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
  const clock = makeClock({ bpm: 100, offset: 0 }); // 1 beat = 0.6 s, 1 bar = 2.4 s
  const { T, BEAT } = clock;
  const DURATION = 31.5;

  // ---------- the five beats ----------
  const BEATS = [
    { id: 'tap', t0: 0, t1: 6, tag: 'VALVE_01' },
    { id: 'plant', t0: 6, t1: 13, tag: 'CATCHMENT RES-A' },
    { id: 'pump', t0: 13, t1: 20, tag: 'PUMP_01' },
    { id: 'gravity', t0: 20, t1: 26, tag: 'GRAVITY MAINS' },
    { id: 'home', t0: 26, t1: DURATION, tag: 'HOME_0427' },
  ];

  // ---------- events (seconds) ----------
  const EV = {
    // beat 1: the tap opens, light pulses down the 8px trace, whip back along the conduit
    title: [0.15, 1.3],          // title plots in (start, duration)
    faucetPlot: [0.2, 1.0],      // faucet icon + home outline plot
    leverOpen: 1.15,             // lever turns 90 degrees
    pulse: [1.45, 2.6],          // pulse runs valve -> sink
    whip: [2.75, 6.2],           // camera whips backward along the conduit up to the reservoir
    // beat 2: rain, reservoir, plant
    rain: [6.4, 9.2],            // drops land and condense
    resFill: [6.6, 9.4],
    stages: { screen: 9.25, settle: 9.85, filter: 11.3, chlorine: 12.15 }, // the stream reaches each stage
    plantFlow: [[8.6, 0], [9.25, 340], [9.85, 490], [10.95, 750], [11.3, 820], [12.15, 1230], [13.0, 1480]], // [t, distance] along the dual traces (slow in the settling tank)
    // beat 3: pump boosts water up the bus into the tower
    pumpPlot: [12.9, 0.7],
    pumpOn: 13.6,                // inductor starts pulsing
    busFlow: [[13.6, 0], [14.2, 560], [16.6, 2131]],
    towerFill: [16.4, 19.0],
    towerPlot: [14.6, 1.0],
    ruler: [15.4, 1.6],
    head: 17.6,                  // "HEAD: 0.44 MPa" plots
    // beat 4: gravity pushes it out and down the mains
    trunkFlow: [[20.2, 0], [22.3, 2080]],
    branchFlow: [[22.25, 0], [23.1, 425]],
    gridFlow: [[23.0, 0], [26.0, 1500]],
    zonePlot: [20.4, 2.0],
    // beat 5: crash zoom onto the home, tap flashes
    crash: [26.0, 27.0],
    serviceFlow: [[26.5, 0], [27.45, 120]],
    flash: 27.5,
    endCard: [28.1, 1.1],
  };

  // piecewise-linear keyframes [t, value]: value at t, and the time a value is reached
  const kf = (a, t) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t <= a[i][0]) { const [t0, v0] = a[i - 1], [t1, v1] = a[i]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); } return a[a.length - 1][1]; };
  const kfInv = (a, v) => { for (let i = 1; i < a.length; i++) if (v <= a[i][1]) { const [t0, v0] = a[i - 1], [t1, v1] = a[i]; return t0 + ((t1 - t0) * (v - v0)) / (v1 - v0); } return a[a.length - 1][0]; };

  // ---------- the neighbourhood grid (shared: film draws it, song ticks when each house lights up) ----------
  // feeders run down from y 3300 at x 1650 / 2250; grid lines branch off them at these distances
  const GRID = { ys: [3500, 3800, 4100], start: [200, 500, 800], feeders: [1650, 2250], x0: 1150, x1: 2450, top: 3300, bottom: 4100 };
  const HOUSES = [];
  GRID.ys.forEach((y, r) => {
    const above = [1260, 1460, 1840, 2060, 2390], below = r === 2 ? [1260, 1460, 2390] : [1260, 1460, 1840, 2060, 2390];
    for (const [side, xs] of [[-1, r === 0 ? [] : above], [1, below]]) for (const x of xs) {
      const fx = Math.abs(x - GRID.feeders[0]) < Math.abs(x - GRID.feeders[1]) ? GRID.feeders[0] : GRID.feeders[1];
      const d = GRID.start[r] + Math.abs(x - fx);
      HOUSES.push({ x, y, side, d, lit: kfInv(EV.gridFlow, d) + 0.12 });
    }
  });
  HOUSES.sort((a, b) => a.lit - b.lit);
  EV.homeReached = kfInv(EV.gridFlow, GRID.start[2] + (2250 - 2030)); // the main reaches the home's service tap

  // ---------- harmony: calm electronic 9ths in A minor ----------
  const { chords, chordAt } = makeChords(clock, {
    Am9: { notes: ['A3', 'C4', 'E4', 'B4'], bass: 'A1' },
    Fmaj7: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F1' },
    Cmaj7: { notes: ['E3', 'G3', 'B3', 'C4'], bass: 'C2' },
    G6: { notes: ['D3', 'G3', 'B3', 'E4'], bass: 'G1' },
  }, Array.from({ length: 14 }, (_, b) => [b, 0, 4, ['Am9', 'Fmaj7', 'Cmaj7', 'G6'][Math.floor(b / 2) % 4]]));
  const PENTA = ['A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E6'].map(m);

  // ---------- voiceover: Gemini TTS "Charon", one line per beat, files in vo/ ----------
  const VO_AT = [0.3, 6.05, 13.05, 19.25, 26.45];
  const VO = [
    'Turn on your tap, and fresh water rushes out instantly, with no moving parts inside your home.',
    'It gathers as rain in surface reservoirs, then routes through screens, settling basins, and deep filtration beds.',
    'Giant electric booster pumps heave thousands of tons of purified water up into elevated towers.',
    'That elevation creates pure potential energy: gravity pulls the water down, generating silent, constant pressure through city mains.',
    "So whenever you turn the handle, the sky's own weight pushes water directly into your glass.",
  ].map((text, i) => ({ text, file: `vo/l${i + 1}.wav`, at: VO_AT[i] }));
  // measured lengths of vo/l1..l5.wav (seconds), used to time the subtitles
  const VO_LEN = [4.8, 6.12, 4.92, 7.1, 4.17];
  VO.forEach((v, i) => { v.len = VO_LEN[i]; });

  const markers = {
    lever: EV.leverOpen, pulse: EV.pulse[0], whip: EV.whip[0], rain: EV.rain[0],
    pump: { t: EV.pumpOn, sync: 'av' }, tower: EV.towerFill[0], trunk: EV.trunkFlow[0][0],
    crash: EV.crash[0], flash: { t: EV.flash, sync: 'av' }, end: DURATION - 1,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, PENTA, BEATS, EV, VO, markers, kf, kfInv, GRID, HOUSES };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
