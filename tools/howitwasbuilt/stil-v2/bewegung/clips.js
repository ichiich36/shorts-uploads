// Test clips for natural motion (Ali 10.12.): A = walk 3 s left->right (side view), B = pick up a hammer, strike a stone twice.
(function () {
  const R = globalThis.RIG, ST = globalThis.ST, U = globalThis.U;
  const { track, E, rot, add, sub, mul, D2R, clamp, lerp } = R;
  const W = 1080, H = 1920, GY = 1500;

  function bg(ctx, seed = 1) {
    ST.setLight({ warm: '#FFE9B8', cool: '#3B2D52', haze: '#E8C4B0', dir: [-0.75, -0.66], sun: null, back: false, rim: '#FFF0C8' });
    ctx.fillStyle = ST.vGrad(ctx, 0, H, [[0, '#7FB2E0'], [0.55, '#CFE3EE'], [1, '#F2E6CC']]); ctx.fillRect(0, 0, W, H);
    ST.cloud(ctx, 260, 520, 1.0, 3, { top: '#FFFFFF', bottom: '#B9C6D9' }); ST.cloud(ctx, 820, 380, 0.8, 8, { top: '#FFFFFF', bottom: '#B9C6D9' });
    ST.range(ctx, 301, 1240, 220, '#7D8FA6', { depth: 0.6, lw: 0, f: 1 / 300 });
    ST.range(ctx, 121, 1360, 120, '#7E9A5E', { depth: 0.3, lw: 2.5, f: 1 / 380 });
    const gp = []; for (let x = -100; x <= W + 100; x += 40) gp.push([x, GY - 40 + (U.noise1(x * 0.006, 41) - 0.5) * 20]); gp.push([W + 100, H + 50], [-100, H + 50]);
    ST.smooth(ctx, gp); ctx.fillStyle = ST.vGrad(ctx, GY - 60, H, [[0, '#B9C27E'], [0.25, '#A3A866'], [1, '#6F6E3E']]); ctx.fill();
    for (let r = 0; r < 6; r++) ST.grassBand(ctx, -40, W + 40, () => GY - 30 + r * 70 + r * r * 6, 16 + r * 7, 300 + r + seed, '#7E9446', 0, 0.25);
    for (let i = 0; i < 14; i++) ST.pebble(ctx, U.hash(81, i, seed) * W, GY + 20 + U.hash(82, i) * 300, 6 + 10 * U.hash(83, i), 800 + i);
  }

  // ---------------- A: walk ----------------
  const SA = 1.1;
  function clipA(ctx, t) {
    bg(ctx, 1);
    ctx.save(); ctx.translate(0, GY); ctx.scale(SA, SA);
    const w = R.walk(t, { x0: 150 / SA, step: 0.5, stepLen: 118 }), id = R.idle(t, 2);
    const lean = w.lean, hip = w.hip;
    const sh = add(hip, rot([0, -R.B.spine], lean));
    // arms: FK swing (opposite to legs), forearm bends more on the forward swing, then solved with the same fixed bones
    const arm = (f, side) => { const ua = (90 - 26 * f) * D2R, fa = ua - (16 + 16 * Math.max(0, f)) * D2R, s0 = add(sh, [side ? 3 : -3, 0]);
      return add(add(s0, [Math.cos(ua) * R.B.upper, Math.sin(ua) * R.B.upper]), [Math.cos(fa) * R.B.fore, Math.sin(fa) * R.B.fore]); };
    const fFar = w.armSwing[1], fNear = w.armSwing[0];
    // shadows (sun upper left -> shadow to the right of each foot)
    for (const f of w.feet) ST.cast(ctx, f.ankle[0] + 10, 2, 60, 40, f.planted ? 0.28 : 0.14);
    ST.cast(ctx, hip[0] + 20, 3, 120, 90, 0.18);
    R.draw(ctx, {
      hip, lean, ankles: [w.feet[1].ankle, w.feet[0].ankle], footAng: [w.feet[1].ang, w.feet[0].ang],
      wrists: [arm(fFar, 0), arm(fNear, 1)], hands: ['relaxed', 'relaxed'],
      breathe: id.breathe, blink: id.blink, headTilt: -0.04 * Math.cos(2 * Math.PI * (w.q - 0.3)), // the head trails the bob a little
      hem: -5 * Math.sin(2 * Math.PI * (w.q - 0.25)) - 3, look: [0.2, 0],
    }, { tunic: '#8F3E2E' });
    ctx.restore();
  }

  // ---------------- B: hammer ----------------
  const SB = 1.3, X0 = 0;
  const STONE = { x0: 560, x1: 770, top: -130 };
  const HAM = { back: 20, len: 92, headL: 50, headT: 28 };
  function hammerShape(ctx) { // handle frame: origin = grip, +x towards the head
    ctx.save();
    const hp = [[-HAM.back, -5], [HAM.len - 10, -5.5], [HAM.len - 10, 5.5], [-HAM.back, 5]];
    ST.roundPoly(ctx, hp, 4, 3); ctx.fillStyle = ST.litGrad(ctx, -HAM.back, -6, HAM.len, 12, '#A8743F'); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.4; for (const y of [-2, 2]) { ctx.beginPath(); ctx.moveTo(-HAM.back, y); ctx.quadraticCurveTo(30, y + 1.5, HAM.len - 10, y - 0.5); ctx.lineWidth = 1.2; ctx.strokeStyle = '#6B4524'; ctx.stroke(); } ctx.restore(); // wood grain
    ST.roundPoly(ctx, hp, 4, 3); ctx.lineWidth = 3; ctx.strokeStyle = '#15101c'; ctx.stroke();
    const hh = [[HAM.len - HAM.headT / 2, -HAM.headL / 2], [HAM.len + HAM.headT / 2, -HAM.headL / 2], [HAM.len + HAM.headT / 2, HAM.headL / 2], [HAM.len - HAM.headT / 2, HAM.headL / 2]];
    ST.roundPoly(ctx, hh, 5, 7); ctx.fillStyle = ST.litGrad(ctx, HAM.len - 14, -25, 28, 50, '#8C8F98', { k1: 0.45, k2: 0.4 }); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#15101c'; ctx.stroke();
    ctx.restore();
  }
  const BETA = 50 * D2R; // the handle leaves the closed hand at 50° to the hand axis (fixed: the hammer never slips)
  // handle angle h (deg) + grip point -> hand angle and wrist target
  const handFromGrip = (grip, h) => { const ha = h * D2R - BETA; return { ha, wrist: sub(grip, rot(R.GRIP, ha)) }; };
  // resting hammer: head on the ground, handle leaning against the stone (it stands ON something)
  const REST_H = 115, restHead = [STONE.x0 - 58, 0];
  const restGrip = (() => { const d = [Math.cos(REST_H * D2R), Math.sin(REST_H * D2R)]; return sub(add(restHead, mul(d, -HAM.headT / 2)), mul(d, HAM.len)); })();
  // impact: the head's bottom face lands on the stone top
  const IMP_H = 85, impHead = [STONE.x0 + 52, STONE.top];
  const impGrip = (() => { const d = [Math.cos(IMP_H * D2R), Math.sin(IMP_H * D2R)]; return sub(add(impHead, mul(d, -HAM.headT / 2)), mul(d, HAM.len)); })();
  const FEET = { far: 418, near: 448 };
  const T_GRIP = 1.5, HITS = [89 / 30, 116 / 30]; // impacts exactly on frames
  const body = (t) => ({
    down: track([[0, 0], [0.8, 0], [T_GRIP, 58], [2.2, 0], [2.6, 0], [2.8, 4], [89 / 30, 14, 'in'], [3.2, 6, 'out'], [3.65, 3], [116 / 30, 14, 'in'], [4.1, 6, 'out'], [4.8, 0]], t),
    dx: track([[0, 0], [0.8, -4], [T_GRIP, 22], [2.2, 0], [2.8, -12], [89 / 30, 14, 'in'], [3.2, 6, 'out'], [3.65, -12], [116 / 30, 14, 'in'], [4.1, 6, 'out'], [4.8, 0]], t),
    lean: track([[0, 3], [0.6, 1], [T_GRIP, 34], [2.2, 6], [2.8, -8], [89 / 30, 18, 'in'], [3.2, 10, 'out'], [3.65, -8], [116 / 30, 18, 'in'], [4.1, 10, 'out'], [4.8, 3]], t) * D2R,
  });
  const hipAt = (t) => { const b = body(t), id = R.idle(t, 5); return [440 + b.dx + id.sway * 0.5, -(R.LEG - 12) + b.down]; };
  const shAt = (t) => add(hipAt(t), rot([0, -R.B.spine], body(t).lean));
  // grip keys: world points or polar (deg, r) around the shoulder; positions are interpolated as polar -> the hand moves in ARCS
  const GK = [
    [0, { pol: [90, 168], h: 140 }], [0.8, { pol: [88, 168], h: 140 }],
    [T_GRIP, { w: restGrip, h: REST_H }],
    [2.2, { pol: [30, 140], h: 100 }],
    [2.8, { pol: [-134, 134], h: 215 }],                 // wind-up (anticipation): arm back over the head
    [HITS[0], { w: impGrip, h: 445 }, 'in'],             // strike: accelerates into the impact
    [HITS[0] + 0.17, { w: add(impGrip, [-8, -34]), h: 428 }, 'out'], // recoil
    [3.65, { pol: [-134, 134], h: 215 }],
    [HITS[1], { w: impGrip, h: 445 }, 'in'],
    [HITS[1] + 0.17, { w: add(impGrip, [-8, -34]), h: 428 }, 'out'],
    [4.8, { pol: [42, 140], h: 462 }], [5.4, { pol: [44, 140], h: 462 }],
  ];
  const toPol = (t, k) => { if (k.pol) return [k.pol[0], k.pol[1], k.h]; const v = sub(k.w, shAt(t)); return [Math.atan2(v[1], v[0]) / D2R, Math.hypot(...v), k.h]; };
  const GP = GK.map(([t, k, e]) => [t, toPol(t, k), e]);
  for (let i = 1; i < GP.length; i++) { const a = GP[i - 1][1], b = GP[i][1]; while (b[0] - a[0] > 180) b[0] -= 360; while (b[0] - a[0] < -180) b[0] += 360; }
  function gripAt(t) { const [a, r, h] = track(GP, t); return { grip: add(shAt(t), [Math.cos(a * D2R) * r, Math.sin(a * D2R) * r]), h }; }

  function chips(ctx, t) {
    for (const th of HITS) {
      const a = t - th; if (a < 0 || a > 0.9) continue;
      for (let i = 0; i < 7; i++) {
        const vx = (U.hash(9, i, th * 10) - 0.35) * 260, vy = -(180 + 220 * U.hash(8, i, th * 10)), x = impHead[0] + vx * a, y = impHead[1] + vy * a + 0.5 * 900 * a * a;
        if (y > 0) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(a * 9 + i); ctx.fillStyle = i % 2 ? '#D8D0BE' : '#A9A08E'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(4, -4); ctx.lineTo(5, 3); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#15101c'; ctx.stroke(); ctx.restore();
      }
      if (a < 0.6) for (let i = 0; i < 6; i++) { const k = a / 0.6, x = impHead[0] + (i - 2.5) * 16 * (1 + k * 2), y = impHead[1] - 6 - k * 26 * U.hash(3, i); ctx.fillStyle = `rgba(225,215,195,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, 10 + k * 26, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  function clipB(ctx, t) {
    bg(ctx, 2);
    ctx.save(); ctx.translate(X0, GY); ctx.scale(SB, SB);
    ST.cast(ctx, (STONE.x0 + STONE.x1) / 2 + 30, 2, STONE.x1 - STONE.x0, 80, 0.3);
    ST.stone(ctx, STONE.x0, STONE.top, STONE.x1 - STONE.x0, -STONE.top, { col: '#C9C0AC', seed: 12, lw: 5, moss: 0.3 });
    // tiny shake of the stone at each impact (contact is felt)
    const id = R.idle(t, 5), b = body(t), hip = hipAt(t);
    const g = gripAt(t), held = t >= T_GRIP - 0.02;
    const hf = handFromGrip(g.grip, g.h);
    // before the grip the hammer lies where it was put down; the hand travels to exactly that grip
    if (!held) { ctx.save(); ctx.translate(...restGrip); ctx.rotate(REST_H * D2R); hammerShape(ctx); ctx.restore(); }
    const lean = b.lean, sh = shAt(t);
    const leanPrev = body(t - 0.1).lean;
    // far arm hangs (gravity) and trails the torso slightly
    const farW = add(add(sh, [-3, 0]), rot([0, R.ARM * 0.96], (lean - leanPrev) * 1.2 + 0.04));
    ST.cast(ctx, FEET.near + 14, 2, 80, 50, 0.3); ST.cast(ctx, hip[0] + 30, 3, 140, 80, 0.16);
    const look = t < 2.2 ? [0.6, 0.8] : [0.8, 0.6];
    const S = R.draw(ctx, {
      hip, lean, ankles: [R.footAnkle(FEET.far, 0), R.footAnkle(FEET.near, 0)], footAng: [0, 0],
      wrists: [farW, hf.wrist], handAng: [null, hf.ha],
      hands: ['relaxed', t < 1.0 ? 'relaxed' : t < T_GRIP - 0.08 ? 'open' : 'grip'],
      held: [null, held ? (k) => { k.save(); k.translate(...R.GRIP); k.rotate(BETA); hammerShape(k); k.restore(); } : null],
      breathe: id.breathe, blink: id.blink, headTilt: (lean - leanPrev) * -0.6 + (t < 2.2 ? 0.25 : 0.12), hem: (leanPrev - lean) * 120, look, brow: t > 2.6 && t < 4.1 ? 1 : 0,
    }, { tunic: '#5E6E8C' });
    chips(ctx, t);
    ctx.restore();
    return S;
  }
  globalThis.CLIPS = { A: { dur: 3.0, draw: clipA }, B: { dur: 5.4, draw: clipB } };
})();
