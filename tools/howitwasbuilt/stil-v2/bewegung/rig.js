// RIG — a side-view character built on a skeleton with FIXED bone lengths (Ali 10.12.: natural motion).
// Hands and feet are put on their targets (grip, ground) and elbows/knees follow by 2-bone IK, bending only the natural way.
// Includes: walk cycle with 4 key poses and planted feet (no sliding), easing helpers, keyframe tracks along arcs,
// idle life (breathing, blinking, weight shift), follow-through on clothing/head, and ONE fixed 4-finger cartoon hand
// with a fixed pose set (relaxed, fist, point, grip, open, wave). Units: local px, ground y = 0, +x = facing direction.
(function () {
  const ST = globalThis.ST, OL = '#15101c';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const D2R = Math.PI / 180;
  // ---------- easing (rule 6: nothing moves linearly) ----------
  const E = {
    inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), // slow in, slow out
    in: (u) => u * u * u,                       // accelerate (strike into impact)
    out: (u) => 1 - Math.pow(1 - u, 3),         // decelerate (recoil, settle)
    sine: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
    back: (u) => { const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }, // overshoot then settle
  };
  // keyframe track: keys = [[t, value(number|array), easeName?], ...]; the ease of a key applies to the segment ENDING at it
  function track(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i]; if (t > t1) continue;
      const [t0, v0] = keys[i - 1], u = (E[e || 'inOut'])(clamp((t - t0) / (t1 - t0)));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], u)) : lerp(v0, v1, u);
    }
    return keys[keys.length - 1][1];
  }
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const len = (v) => Math.hypot(v[0], v[1]);

  // ---------- skeleton: fixed bone lengths (rule 14/15) ----------
  const B = { thigh: 104, shin: 102, spine: 148, neck: 16, headR: 58, upper: 80, fore: 76, ankleH: 14, heel: 12, toe: 36 };
  const LEG = B.thigh + B.shin, ARM = B.upper + B.fore;
  // 2-bone IK: root A, target T, lengths, bend = +1/-1 picks the side. Never stretches: an unreachable target is clamped,
  // and the END POINT IS RETURNED so whatever the hand holds is attached to where the hand really is.
  function ik(A, T, l1, l2, bend) {
    const v = sub(T, A), d0 = len(v) || 1e-6, d = clamp(d0, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const base = Math.atan2(v[1], v[0]), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ang = base + bend * a, J = add(A, [Math.cos(ang) * l1, Math.sin(ang) * l1]);
    const end = add(A, mul(v, d / d0));
    return { J, end, a1: ang, a2: Math.atan2(end[1] - J[1], end[0] - J[0]) };
  }
  // knee bends forward (-1), elbow bends backward (+1) for a figure facing +x
  const legIK = (hip, ankle) => ik(hip, ankle, B.thigh, B.shin, -1);
  const armIK = (sh, wrist) => ik(sh, wrist, B.upper, B.fore, +1);

  // ---------- feet ----------
  // foot frame: flat foot, ankle at (0,0), heel (-heel, ankleH), toe (toe, ankleH). angle a > 0 = heel up (pivot toe),
  // a < 0 = toes up (pivot heel). Returns the ankle position for a foot whose ground point (flat ankle x) is P.
  function footAnkle(P, a) {
    const ank = [P, -B.ankleH];
    if (a > 0) { const piv = [P + B.toe, 0]; return add(piv, rot(sub(ank, piv), a)); }
    if (a < 0) { const piv = [P - B.heel, 0]; return add(piv, rot(sub(ank, piv), a)); }
    return ank;
  }

  // ---------- WALK (rules 1-5) ----------
  // step = 0.5 s (rule 5), stride = 2 steps. Each foot: stance 60 % (planted: exactly fixed on the ground, rule 4), swing 40 %.
  // 4 key poses per step: CONTACT (heel strikes, toes up), DOWN (knee bent, body lowest), PASSING (leg swings past), UP (body highest).
  function walk(t, { step = 0.5, stepLen = 118, x0 = 0 } = {}) {
    const C = 2 * step, v = stepLen / step, stance = 0.6, reach = (v * stance * C) / 2;
    const bodyX = (tt) => x0 + v * tt;
    const feet = [0, 0.5].map((ph) => {
      const cyc = t / C + ph, n = Math.floor(cyc), p = cyc - n;
      const plant = (k) => bodyX((k - ph) * C) + reach;            // flat-foot x of the k-th contact of this foot
      const stanceAng = (q) => (q < 0.1 ? lerp(-16, 0, E.out(q / 0.1)) : q > 0.4 ? lerp(0, 38, E.in((q - 0.4) / 0.2)) : 0) * D2R;
      if (p <= stance) { const a = stanceAng(p); return { ankle: footAnkle(plant(n), a), ang: a, p, planted: true }; }
      // swing: from toe-off (end of this stance) to the next contact, in an arc, ankle start/end match the stance poses exactly
      const u = (p - stance) / (1 - stance), A0 = footAnkle(plant(n), 38 * D2R), A1 = footAnkle(plant(n + 1), -16 * D2R);
      const k = E.sine(u), lift = 32 * Math.sin(Math.PI * Math.pow(u, 0.8));
      return { ankle: [lerp(A0[0], A1[0], k), lerp(A0[1], A1[1], k) - lift], ang: lerp(38, -16, E.inOut(u)) * D2R, p, planted: false };
    });
    // body bob (rule 2): lowest just after each contact (DOWN), highest at UP
    const q = (t / step) % 1, bob = 7 * Math.cos(2 * Math.PI * (q - 0.15));
    const hip = [bodyX(t), -(LEG + 2) + bob]; // hip high enough that the stance leg is almost straight at PASSING/UP
    // arms swing opposite to the legs (rule 3), slightly behind them (follow-through)
    const fwd = (i) => Math.cos(2 * Math.PI * (((t - 0.06) / C + (i ? 0.5 : 0)) % 1)); // 1 = that leg is forward
    return { hip, feet, lean: 5 * D2R, armSwing: [fwd(1), fwd(0)], bob, q, v };
  }

  // ---------- HANDS (rules 11-13): one fixed cartoon hand, 3 fingers + thumb, fixed pose set ----------
  // hand frame: wrist at (0,0), +x along the hand, +y = palm side. Size is identical in every frame.
  const SK = '#F4F5F8', HLW = 3.2;
  const POSES = {
    relaxed: { f: [0.45, 0.5, 0.6], spread: 0.12, th: 0.45 },
    open: { f: [0.03, 0.03, 0.05], spread: 0.32, th: -0.15 },
    wave: { f: [0.0, 0.0, 0.02], spread: 0.36, th: -0.25 },
    point: { f: [0.0, 1, 1], spread: 0.08, th: 0.95 },
    fist: { f: [1, 1, 1], spread: 0.0, th: 0.95 },
    grip: { f: [1, 1, 1], spread: 0.0, th: 0.9, grip: true },
  };
  const GRIP = [22, 3]; // where a held handle passes through the closed hand (hand frame)
  function handParts(pose) {
    const P = POSES[pose] || POSES.relaxed, parts = [];
    // fingers: two segments each (fixed lengths 13 + 11), curling towards the palm side
    [-7, 0, 7].forEach((yo, i) => {
      const c = P.f[i], a0 = (i - 1) * P.spread, s0 = [24, yo * 0.9];
      const a1 = a0 + c * 1.7, a2 = a1 + c * 1.5;
      const m = add(s0, [Math.cos(a1) * 13, Math.sin(a1) * 13]), e = add(m, [Math.cos(a2) * 11, Math.sin(a2) * 11]);
      parts.push({ pts: [s0, m, e], w: 8.5 });
    });
    // thumb from the back of the palm, rotating across the palm when closed
    const ta = -0.9 + P.th * 1.9, t0 = [9, -9], tm = add(t0, [Math.cos(ta) * 11, Math.sin(ta) * 11]), te = add(tm, [Math.cos(ta + 0.5 * P.th) * 9, Math.sin(ta + 0.5 * P.th) * 9]);
    return { P, fingers: parts, thumb: { pts: [t0, tm, te], w: 9 } };
  }
  function palmPath(k) { k.moveTo(2, -10); k.bezierCurveTo(10, -14, 24, -13, 28, -6); k.bezierCurveTo(31, 2, 28, 11, 20, 12); k.bezierCurveTo(10, 13, 2, 11, 1, 5); k.bezierCurveTo(-1, 1, -1, -6, 2, -10); k.closePath(); }
  // draw the hand at wrist (x,y), angle ang (world), mirrored if flip. held(ctx): draws a held object IN the hand frame between
  // the palm and the curled fingers, so the fingers close AROUND it (rule 13)
  function hand(ctx, x, y, ang, pose = 'relaxed', { held = null, far = false } = {}) {
    const H = handParts(pose), chains = [...H.fingers, H.thumb];
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const skin = far ? '#D9D8E2' : SK;
    const drawChains = (list, pass) => { for (const c of list) { ctx.beginPath(); ctx.moveTo(...c.pts[0]); for (const p of c.pts.slice(1)) ctx.lineTo(...p); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = c.w + (pass ? 0 : 2 * HLW); ctx.strokeStyle = pass ? skin : OL; ctx.stroke(); } };
    const closed = H.P.f[2] > 0.8;
    // back layer: palm (+ for an open hand the fingers, which are behind nothing)
    for (const pass of [0, 1]) { if (!closed) drawChains(chains, pass); ctx.beginPath(); palmPath(ctx); ctx.fillStyle = pass ? skin : OL; if (!pass) { ctx.lineWidth = 2 * HLW; ctx.strokeStyle = OL; ctx.stroke(); } ctx.fill(); }
    if (held) held(ctx);
    if (closed) {
      // curled fingers in front: a row of knuckles wrapping over the grip point, then the thumb across them
      for (const pass of [0, 1]) {
        ctx.beginPath(); ctx.ellipse(GRIP[0] + 1, GRIP[1] + 1, 12.5 + (pass ? 0 : HLW), 13.5 + (pass ? 0 : HLW), 0, -Math.PI * 0.55, Math.PI * 0.55); ctx.lineTo(GRIP[0] - 4, GRIP[1] + 10); ctx.lineTo(GRIP[0] - 4, GRIP[1] - 10); ctx.closePath();
        ctx.fillStyle = pass ? skin : OL; ctx.fill();
      }
      ctx.strokeStyle = 'rgba(30,20,40,0.55)'; ctx.lineWidth = 1.8; for (const yy of [-5, 2, 9]) { ctx.beginPath(); ctx.moveTo(GRIP[0] + 4, GRIP[1] + yy - 1); ctx.lineTo(GRIP[0] + 12, GRIP[1] + yy - 0.5); ctx.stroke(); }
      if (H.P.f[0] < 0.5) for (const pass of [0, 1]) drawChains([H.fingers[0]], pass); // pointing finger
      for (const pass of [0, 1]) drawChains([H.thumb], pass);
    }
    // shading like everything else: cool on the palm side
    ctx.save(); ctx.beginPath(); palmPath(ctx); ctx.clip(); ctx.fillStyle = 'rgba(70,52,100,0.22)'; ctx.fillRect(0, 2, 32, 14); ctx.restore();
    ctx.restore();
  }

  // ---------- the figure (side view) ----------
  // pose: { hip:[x,y], lean (rad), ankles:[[x,y] far, [x,y] near], footAng:[a,a], wrists:[far,near] (targets), handAng:[a,a],
  //         hands:[pose,pose], held:[fn|null, fn|null], breathe, blink, headTilt, hem (secondary swing), tunic, look }
  function solve(p) {
    const sh = add(p.hip, rot([0, -B.spine * (1 + (p.breathe || 0) * 0.012)], p.lean));
    const legs = p.ankles.map((a) => legIK(p.hip, a));
    const arms = p.wrists.map((w, i) => armIK(add(sh, [i ? 3 : -3, 0]), w));
    const neck = add(sh, rot([0, -B.neck], p.lean * 0.6)), head = add(neck, rot([0, -B.headR], p.lean * 0.6 + (p.headTilt || 0)));
    return { sh, legs, arms, neck, head };
  }
  function limb(ctx, A, J, Bp, w, col = OL) { ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...J); ctx.lineTo(...Bp); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function shoe(ctx, ankle, ang, far) {
    ctx.save(); ctx.translate(...ankle); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-B.heel - 2, 2); ctx.bezierCurveTo(-B.heel - 4, B.ankleH + 1, 0, B.ankleH + 2, B.toe - 4, B.ankleH + 1); ctx.bezierCurveTo(B.toe + 4, B.ankleH, B.toe + 4, 2, B.toe - 8, -2); ctx.bezierCurveTo(6, -8, -4, -7, -B.heel - 2, 2); ctx.closePath();
    ctx.fillStyle = far ? '#2a2333' : OL; ctx.fill(); ctx.restore();
  }
  function draw(ctx, p, o = {}) {
    const S = solve(p), col = o.tunic || '#8F3E2E', far = '#3a3046';
    // far arm + far leg first (behind the body), a bit lighter/cooler
    const [fa, na] = S.arms, [fl, nl] = S.legs;
    limb(ctx, p.hip, fl.J, fl.end, 11, far); shoe(ctx, fl.end, p.footAng[0], true);
    limb(ctx, S.sh, fa.J, fa.end, 10, far);
    hand(ctx, ...fa.end, (p.handAng && p.handAng[0] != null ? p.handAng[0] : fa.a2), p.hands ? p.hands[0] : 'relaxed', { far: true, held: p.held && p.held[0] });
    limb(ctx, p.hip, nl.J, nl.end, 12); shoe(ctx, nl.end, p.footAng[1], false);
    // tunic along the spine, the hem swings behind the body's motion (rule 8)
    const up = rot([0, -1], p.lean), rt = rot([1, 0], p.lean), hem = p.hem || 0;
    const P = (u, r) => add(add(p.hip, mul(up, u)), mul(rt, r));
    const tun = (k) => {
      const a = P(B.spine - 4, -26), b = P(B.spine - 4, 24), hb = add(P(-46, 34), [hem, 0]), hf = add(P(-46, -36), [hem, 0]);
      k.moveTo(...a); k.quadraticCurveTo(...P(B.spine + 4, 0), ...b); k.quadraticCurveTo(...P(B.spine * 0.4, 30), ...add(P(-8, 30), [hem * 0.3, 0])); k.lineTo(...hb);
      k.quadraticCurveTo(...add(P(-52, 0), [hem, 4]), ...hf); k.lineTo(...add(P(-8, -30), [hem * 0.3, 0])); k.quadraticCurveTo(...P(B.spine * 0.4, -30), ...a); k.closePath();
    };
    ctx.beginPath(); tun(ctx); ctx.fillStyle = ST ? ST.litGrad(ctx, p.hip[0] - 40, p.hip[1] - B.spine, 80, B.spine + 50, col, { k1: 0.3, k2: 0.4 }) : col; ctx.fill();
    ctx.save(); ctx.beginPath(); tun(ctx); ctx.clip(); ctx.globalAlpha = 0.25; for (const r of [-14, 4, 18]) { ctx.beginPath(); ctx.moveTo(...P(-6, r)); ctx.lineTo(...add(P(-44, r * 1.2), [hem * 0.8, 0])); ctx.lineWidth = 2.5; ctx.strokeStyle = '#2a1a18'; ctx.stroke(); } ctx.restore();
    ctx.beginPath(); tun(ctx); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...P(6, -29)); ctx.quadraticCurveTo(...P(2, 0), ...P(6, 29)); ctx.lineWidth = 7; ctx.strokeStyle = '#3A2A1E'; ctx.stroke(); // belt
    // neck + head (head lags a little behind the body: p.headTilt from the caller)
    limb(ctx, S.sh, S.neck, S.neck, 10);
    const [hx, hy] = S.head, r = B.headR;
    ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fillStyle = SK; ctx.fill(); if (ST) ST.headShade(ctx, hx, hy, r);
    ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    // side face: one eye towards the front, brow, small mouth; blink
    const la = p.lean * 0.6 + (p.headTilt || 0), F = (dx, dy) => add([hx, hy], rot([dx, dy], la)), look = p.look || [0, 0];
    const eye = F(26 + look[0] * 4, -8 + look[1] * 4);
    if (p.blink) { ctx.beginPath(); ctx.moveTo(eye[0] - 6, eye[1] + 2); ctx.lineTo(eye[0] + 6, eye[1] + 2); ctx.lineWidth = 3.5; ctx.strokeStyle = OL; ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 5.5, 8.5, la, 0, Math.PI * 2); ctx.fillStyle = OL; ctx.fill(); ctx.beginPath(); ctx.arc(eye[0] + 1.5, eye[1] - 3, 1.8, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); }
    const br = F(24, -24); ctx.beginPath(); ctx.moveTo(br[0] - 9, br[1] + 2); ctx.quadraticCurveTo(br[0], br[1] - 3 - (p.brow || 0) * 4, br[0] + 9, br[1] + 1); ctx.lineWidth = 3.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke();
    const m0 = F(30, 22), m1 = F(44, 18); ctx.beginPath(); ctx.moveTo(...m0); ctx.quadraticCurveTo(...F(38, 24 + (p.smile || 0) * 5), ...m1); ctx.lineWidth = 3.5; ctx.stroke();
    // near arm last (in front of the body)
    limb(ctx, S.sh, na.J, na.end, 11);
    hand(ctx, ...na.end, (p.handAng && p.handAng[1] != null ? p.handAng[1] : na.a2), p.hands ? p.hands[1] : 'relaxed', { held: p.held && p.held[1] });
    return S;
  }
  // idle life (rule 10): breathing, blinking every few seconds, slow weight shift
  const idle = (t, seed = 1) => ({ breathe: Math.sin((t / 3.6) * 2 * Math.PI), blink: ((t + seed * 1.7) % 3.3) < 0.11, sway: Math.sin((t / 4.7) * 2 * Math.PI + seed) * 3 });

  globalThis.RIG = { B, LEG, ARM, ik, legIK, armIK, footAnkle, walk, hand, POSES, GRIP, draw, solve, idle, track, E, rot, add, sub, mul, len, D2R, clamp, lerp };
})();
