// THE SOUND — music bed + effects from score.js, the Kokoro voice (vo/vo.wav) on top, music ducked under it.
//   LUFS=-14 node song.js
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, clock } = sc;
const U = require('./engine/util');

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pluck = bus(), str = bus(), pad = bus(), drum = bus(), fx = bus(), verb = bus(), dly = bus();
const bars = Math.ceil((DURATION - 0.3) / (4 * BEAT));

// ---------- music bed: Neolithic feel. D dorian drone, frame-drum pulse, sparse marimba (wood), low strings ----------
// Dm | C | Dm | G/D (dorian lift), two bars each, drone on D underneath
const PROG = [['D3', ['A3', 'D4', 'F4']], ['C3', ['G3', 'C4', 'E4']], ['D3', ['A3', 'D4', 'F4']], ['G2', ['G3', 'B3', 'D4']]];
const DOR = ['D', 'E', 'F', 'G', 'A', 'B', 'C'];
const rnd = U.mulberry32(404);
const HITS = [...sc.digHits, ...sc.hammerHits, sc.stampMiles, sc.stampTons, sc.slide.land, sc.upright.t1, sc.click, ...sc.cribSteps];
for (let b = 0; b < bars; b++) {
  const [root, notes] = PROG[Math.floor(b / 2) % 4];
  const t0 = T(b);
  if (b % 2 === 0) {
    for (const n of notes) { const p = I.padNote(m(n), 8 * BEAT, { cutoff: 900, attack: 1.0, release: 1.6 }); pad.addStereo(p.L, p.R, t0, 0.065); }
    const dr = I.padNote(m('D2'), 8 * BEAT, { cutoff: 500, attack: 1.2, release: 1.6 }); pad.addStereo(dr.L, dr.R, t0, 0.08);
    { const s = I.strings(m(root), 8 * BEAT, { attack: 0.9, release: 1.2, bright: 0.6, seed: b }); str.addStereo(s.L, s.R, t0, 0.07); }
  }
  // frame drum: low on 1, soft on 3, ghost on the and-of-4
  const clear = (tt) => !HITS.some((h) => tt > h - 0.3 && tt < h + 0.15);
  if (clear(t0)) drum.addMono(I.tom(66, 0.4, b), t0, 0.5);
  if (clear(t0 + 2 * BEAT)) drum.addMono(I.tom(80, 0.25, b + 5), t0 + 2 * BEAT, 0.25);
  if (clear(t0 + 3.5 * BEAT)) drum.addMono(I.tom(96, 0.12, b + 9), t0 + 3.5 * BEAT, 0.12);
  // marimba: sparse dorian 8ths, kept clear of the hits so each one stands alone
  for (let s = 0; s < 8; s++) {
    const r0 = rnd(), tn = t0 + s * BEAT / 2;
    if (HITS.some((h) => tn > h - 0.3 && tn < h + 0.15)) { rnd(); rnd(); continue; }
    if (r0 < (s % 2 ? 0.2 : 0.45)) {
      const oct = rnd() < 0.3 ? 5 : 4;
      const midi = m(DOR[Math.floor(rnd() * 7)] + oct);
      const g = I.marimba(midi, { decay: 0.5, seed: b * 8 + s });
      pluck.addMono(g, t0 + s * BEAT / 2, 0.3, (rnd() - 0.5) * 0.6);
      dly.addMono(g, t0 + s * BEAT / 2, 0.07);
    }
  }
}

// ---------- effects, each tied to an event in the score ----------
// antler picks into chalk
for (const t of sc.digHits) { fx.addMono(I.thud(120, 0.06, Math.round(t * 10)), t, 0.6); fx.addMono(I.woodTick(1.8), t, 0.22); }
// stamps: 150 MILES, 25 TONS
for (const t of [sc.stampMiles, sc.stampTons]) { fx.addMono(I.thwack(), t, 0.4); fx.addMono(I.tom(58, 0.45, 3), t, 0.6); verb.addMono(I.tom(58, 0.45, 3), t, 0.3); }
fx.addMono(I.subBoom(1.4, 55, 30), sc.stampTons, 0.35);
// hammer stones
for (const t of sc.hammerHits) { fx.addMono(I.thud(150, 0.05, Math.round(t * 10)), t, 0.6); fx.addMono(I.woodTick(2.2), t, 0.25); }
// stone slides into the pit, then lands
fx.addMono(I.noiseSweep(sc.slide.land - sc.slide.t0, 400, 1200, { q: 0.9, pink: true, seed: 61 }), sc.slide.t0, 0.25);
fx.addMono(I.thud(60, 0.14, 7), sc.slide.land, 0.9); fx.addMono(I.subBoom(1.0, 60, 30), sc.slide.land, 0.3);
// hauled upright: rope creak swell, then a thud as it stands
fx.addMono(I.noiseSweep(sc.upright.t1 - sc.upright.t0 - 0.15, 250, 700, { q: 2.5, pink: true, seed: 62 }), sc.upright.t0, 0.12);
fx.addMono(I.thud(70, 0.12, 8), sc.upright.t1, 0.85); fx.addMono(I.woodTick(1.0), sc.upright.t1, 0.3);
// timber crib steps
sc.cribSteps.forEach((t, i) => { fx.addMono(I.woodTick(0.9 + i * 0.1), t, 0.35); fx.addMono(I.thud(100, 0.06, 20 + i), t, 0.4); });
// lintel locks: click
fx.addMono(I.thud(90, 0.08, 31), sc.click, 0.7); fx.addMono(I.woodTick(1.4), sc.click, 0.45); verb.addMono(I.woodTick(1.4), sc.click, 0.2);
// sunrise: soft bell shimmer + swell
[0, 0.18, 0.36].forEach((d, i) => { const b = I.bell([587, 880, 1175][i], 0.9); fx.addMono(b, sc.sunUp + d, 0.12); verb.addMono(b, sc.sunUp + d, 0.18); });
fx.addMono(I.noiseSweep(1.6, 1500, 6000, { q: 0.8, pink: true, seed: 63 }), sc.sunUp - 1.2, 0.08);
// ages: a whoosh for each building stage
sc.stages.forEach((t, i) => fx.addMono(I.noiseSweep(0.5, 500, 2400, { q: 1.2, pink: true, seed: 70 + i }), t - 0.25, 0.16, (i - 1.5) * 0.3));
// a soft paper swish on each cut
for (const s of sc.shots.slice(1)) fx.addMono(I.paperFwip(0.6, Math.round(s.t0 * 10)), s.t0 - 0.05, 0.1);
// end card: bell + timpani
fx.addMono(I.bell(587, 0.5), sc.endCard, 0.25); verb.addMono(I.bell(587, 0.5), sc.endCard, 0.2);
drum.addMono(I.timpani(m('D2')), sc.endCard, 0.5);

// ---------- voice ----------
const voice = MIX.loadAudio(path.join(__dirname, 'vo', 'vo_clean.wav'), { at: 0, length: DURATION });

const music = [pluck, str, pad, drum];
MIX.duck(music, voice, { depth: 0.55 });
const stems = { pluck, str, pad, drum, fx, voice, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3000) };
const GAIN = { pluck: 0.75, str: 1.8, pad: 1.4, drum: 0.5, fx: 0.8, voice: 1.8, verb: 1, dly: 0.8 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
