
  // ---------- narrator, labels, titles ----------
  const VW = (globalThis.TIMING && globalThis.TIMING.words) || [];
  const mouthAt = (t) => { let lo = 0, hi = VW.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (VW[mid].b < t) lo = mid + 1; else hi = mid - 1; } const w = VW[lo]; if (!w || t < w.a || t > w.b) return 0; const len = w.b - w.a, n = Math.max(1, Math.round(len / 0.17)), u = (t - w.a) / len, env = Math.min(1, (t - w.a) / 0.04, (w.b - t) / 0.05); return env * (0.12 + 0.88 * Math.abs(Math.sin(Math.PI * n * u))) * (0.85 + 0.3 * hash(7, Math.floor(n * u), w.a * 100 | 0)); };
  // Karim talks with his hands: a new gesture on a spoken word every ~1.4 s, eased with a small overshoot, plus head tilt and weight shift
  const GEST = { point: [[-168, -400, -22, 'fist'], [250, -930, -20, 'point']], show: [[-168, -400, -22, 'fist'], [300, -650, -44, 'open']], both: [[-262, -640, 48, 'open'], [262, -640, -48, 'open']], hip: [[-196, -500, 62, 'fist'], [282, -800, -34, 'point']], up: [[-196, -500, 62, 'fist'], [240, -900, -30, 'open']] };
  const SEQ = ['point', 'show', 'hip', 'both', 'up'];
  const CUES = S.shots.map((sh, n) => { const L = [[sh.t0 - 9, SEQ[0]]]; let last = sh.t0 - 0.2, i = n % 2; for (const w of VW) if (w.a > last + 1.35 && w.a < sh.t1 - 0.5) { i++; L.push([w.a - 0.08, SEQ[1 + (i % 4)]]); last = w.a; } return L; });
  const shotAt = (t) => { for (let i = S.shots.length - 1; i > 0; i--) if (t >= S.shots[i].t0) return i; return 0; };
  const gest = (n) => (side, tt) => { const Q = CUES[n]; let i = Q.length - 1; while (i > 0 && tt < Q[i][0]) i--; const j = side < 0 ? 0 : 1, B = GEST[Q[i][1]][j], A = i ? GEST[Q[i - 1][1]][j] : B, u = clamp((tt - Q[i][0]) / 0.36), k = back(u), m = 14 * mouthAt(tt) + 6 * Math.sin(tt * 2.6 + side); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - m, lerp(A[2], B[2], clamp(k)), u > 0.4 ? B[3] : A[3]]; };
  function K(ctx, o) {
    const t = o.t || 0, n = shotAt(t), d = t - S.shots[n].t0, p = Object.assign({ s: 0.4, out: 'china', blink: ((t + 0.6 * Math.sin(Math.floor(t / 3.1))) % 3.1) < 0.12 && t > 0.3, mouth: mouthAt(t), tilt: 0.045 * Math.sin(t * 1.25) + 0.03 * Math.sin(t * 2.9), look: 0.5 + 0.5 * Math.sin(t * 0.9) }, o);
    if (p.pose === 'point' && !p.arms) p.arms = gest(n);
    if (o.enter && d < 0.55) { const u = eo(d / 0.55); p.x -= (1 - u) * 330; if (u < 0.97) p.step = 1; p.rot = (p.rot || 0) + 0.07 * (1 - u); }
    else if (!o.step) p.rot = (p.rot || 0) + 0.012 * Math.sin(t * 1.25 + 0.5);
    if (!o.noCast) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s); cast(ctx, 900, 100); ctx.restore(); }
    Karim.draw(ctx, p);
  }
  const hat = (o) => Object.assign({ hat: true }, o);
  function pill(ctx, text, x, y, t, t0, { size = 54, red = false, t1 = 1e9, rot = -0.03, gold = false } = {}) {
    const a = t - t0; if (a < 0 || t > t1) return; const k = (a < 0.13 ? lerp(1.55, 0.94, a / 0.13) : a < 0.26 ? lerp(0.94, 1, (a - 0.13) / 0.13) : 1), out = clamp((t1 - t) / 0.12);
    ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.globalAlpha = Math.min(1, a / 0.06) * out; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.95, h = size * 1.5;
    rect(ctx, -w / 2 + 5, -h / 2 + 10, w, h, 'rgba(20,8,24,0.38)', 0, 16); rect(ctx, -w / 2, -h / 2, w, h, red ? vg(ctx, -h / 2, h / 2, [0, '#D8452F'], [1, '#A82A24']) : gold ? vg(ctx, -h / 2, h / 2, [0, '#FFDF75'], [1, '#F0A92C']) : vg(ctx, -h / 2, h / 2, [0, '#FFF6DE'], [1, '#EBD7AC']), 5, 16); rect(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, null, 2.5, 10, red ? 'rgba(255,224,150,0.85)' : 'rgba(150,90,30,0.45)');
    ctx.fillStyle = red ? '#FFF3DC' : '#2a1518'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05); ctx.restore();
  }
  // big outlined number/word without a box
  function big(ctx, text, x, y, size, col = '#FFD23F', a = 1) { ctx.save(); ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.globalAlpha = a; ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#14080f'; ctx.strokeText(text, x, y + size * 0.05); ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
  function title(ctx, t) { const a = clamp((S.endCard - t) / 0.3); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#120810'; ctx.strokeText(S.TITLE, 540, 176); ctx.fillStyle = '#fff'; ctx.fillText(S.TITLE, 540, 176); ctx.restore(); }
  function subs(ctx, t) {
    const c = S.subtitles.find((s) => t >= s.t && t < s.end); if (!c) return; const a = (t - c.t) * 1000, k = a < 70 ? lerp(0.82, 1.06, a / 70) : a < 140 ? lerp(1.06, 1, (a - 70) / 70) : 1;
    ctx.save(); ctx.translate(540, 1260); ctx.scale(k, k); let size = 92; ctx.font = `800 ${size}px Inter`; while (ctx.measureText(c.text).width > 960 && size > 56) { size -= 4; ctx.font = `800 ${size}px Inter`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(10,4,12,0.45)'; ctx.strokeText(c.text, 5, 9); ctx.strokeStyle = '#120810'; ctx.lineWidth = 20; ctx.strokeText(c.text, 0, 0); ctx.fillStyle = c.key ? '#FFD23F' : '#fff'; ctx.fillText(c.text, 0, 0); ctx.restore();
  }
  globalThis.L = { finish, moveCut, tex, texFloor, texTile, crack, wearFloor, ding, banner, brazier, crate, barrel, logPile, blossom, wash, ENV, cast, mouthAt, U, G, S, ST, clamp, lerp, ease, eio, eo, back, T01, W, H, M, OL, TAU, hash, ln, poly, ell, rect, shadow, vg, hg, glow, sprite, layer, tint, sky, bank, fog, rays, motes, snow, embers, birds, puff, flame, grade, cam, hall, terrace, paving, roof, column, brackets, beamBand, worker, wHand2, K, hat, pill, big, title, subs, INK, RED, RED_L, RED_D, TEAL, BLUE, GOLD, GOLD_L, GOLD_D };
})();
