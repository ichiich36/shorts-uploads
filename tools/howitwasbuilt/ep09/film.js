// THE FILM — Ep 09 "How Notre-Dame was built". One shot per sentence of the voiceover (score.js).
// Every frame is a pure function of t. Karim lives IN the world (under the camera), so when the camera
// pushes, pulls or pans he moves with it, like everything else in the shot.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Karim = globalThis.Karim;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const OL = '#0d0d12';
  const KS = 0.42; // Karim's scale (about 550 px tall)
  const eio = (u) => ease.inOutQuad(clamp(u));
  const hash = (...a) => U.hash(...a);

  // ---------- drawing helpers ----------
  function poly(ctx, pts, fill, lw = 6, stroke = OL) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function rect(ctx, x, y, w, h, fill, lw = 5, r = 0) {
    ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function ln(ctx, pts, w, col = OL) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function ell(ctx, x, y, rx, ry, fill, lw = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.stroke(); } }
  const shadow = (ctx, x, y, rx, a = 0.25) => { ctx.save(); ctx.globalAlpha = a; ell(ctx, x, y, rx, rx * 0.16, '#000'); ctx.restore(); };
  function sky(ctx, top, bot, mid) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); if (mid) g.addColorStop(0.55, mid); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function sun(ctx, x, y, r, col) {
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); ell(ctx, x, y, r, r, col);
  }
  function clouds(ctx, t, y, seed, col = 'rgba(255,255,255,0.85)', n = 4) {
    for (let i = 0; i < n; i++) {
      const x = ((hash(seed, i) * 1600 + t * (12 + 8 * hash(seed, i, 2))) % 1700) - 300, yy = y + hash(seed, i, 3) * 260, s = 0.7 + hash(seed, i, 4) * 0.7;
      ctx.fillStyle = col;
      for (const [dx, dy, r] of [[0, 0, 60], [60, -25, 70], [125, 0, 55], [60, 15, 60]]) { ctx.beginPath(); ctx.arc(x + dx * s, yy + dy * s, r * s, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  function smoke(ctx, x, y, t, seed, { s = 1, rise = 520, n = 7, col = '200,200,205', a = 0.55, rate = 0.35 } = {}) {
    for (let i = 0; i < n; i++) {
      const ph = (t * rate + i / n + hash(seed, 1)) % 1;
      const yy = y - ph * rise * s, xx = x + Math.sin(ph * 5 + seed + i) * 30 * s + ph * 80 * s, r = (30 + ph * 90) * s;
      ctx.fillStyle = `rgba(${col},${a * (1 - ph) * Math.min(1, ph * 6)})`; ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  function fire(ctx, x, y, s, t, k = 1) {
    if (k <= 0) return;
    const g = ctx.createRadialGradient(x, y - 40 * s, 5, x, y - 40 * s, 260 * s * k); g.addColorStop(0, 'rgba(255,200,90,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 260 * s, y - 300 * s, 520 * s, 560 * s);
    for (const [c, sc, ph] of [['#E8442E', 1, 0], ['#F59A2A', 0.72, 1.3], ['#FFE27A', 0.42, 2.1]]) {
      const hh = (110 + 18 * Math.sin(t * 13 + ph)) * s * sc * k, ww = 52 * s * sc;
      ctx.beginPath(); ctx.moveTo(x - ww, y); ctx.quadraticCurveTo(x - ww * 1.1, y - hh * 0.5, x + Math.sin(t * 9 + ph) * 10 * s, y - hh); ctx.quadraticCurveTo(x + ww * 1.1, y - hh * 0.5, x + ww, y); ctx.closePath();
      ctx.fillStyle = c; ctx.fill();
    }
  }
  function dust(ctx, x, y, t, t0, s = 1, seed = 1) {
    const a = t - t0; if (a < 0 || a > 0.7) return;
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI + (i / 8) * Math.PI, sp = 120 + hash(seed, i) * 140;
      const xx = x + Math.cos(ang) * sp * a * s * 1.6, yy = y + Math.sin(ang) * sp * a * s * 0.6 - 20 * a * s, r = (14 + a * 50) * s;
      ctx.fillStyle = `rgba(214,190,150,${0.8 * (1 - a / 0.7)})`; ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  const PUNCH = { on: false, base: null, used: [] };
  function label(ctx, text, x, y, { size = 58, t = 99, t0 = -99, bg = '#F4E6C4', col = OL, rot = -0.04, red = false } = {}) {
    const a = t - t0; if (a < 0) return;
    const k = a < 0.12 ? lerp(1.5, 0.95, a / 0.12) : a < 0.24 ? lerp(0.95, 1, (a - 0.12) / 0.12) : 1;
    ctx.save();
    ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.5;
    if (PUNCH.on) {
      // in a close-up the label stays screen-sized and on screen, below the title
      const p = PUNCH.base.inverse().transformPoint(ctx.getTransform().transformPoint(new DOMPoint(x, y)));
      ctx.setTransform(PUNCH.base);
      x = Math.max(w / 2 + 40, Math.min(1040 - w / 2, p.x)); y = Math.max(300, Math.min(1450, p.y));
      // two labels clamped to the same spot would overlap: push the later one below the earlier
      for (const u of PUNCH.used) if (Math.abs(x - u.x) < (w + u.w) / 2 && Math.abs(y - u.y) < (h + u.h) / 2 + 12) y = u.y + (h + u.h) / 2 + 16;
      PUNCH.used.push({ x, y, w, h });
    }
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.save(); ctx.globalAlpha = 0.3; rect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, '#000', 0, 14); ctx.restore();
    rect(ctx, -w / 2, -h / 2, w, h, red ? '#C8372D' : bg, 6, 14);
    if (red) { ctx.strokeStyle = 'rgba(255,230,200,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); }
    ctx.fillStyle = red ? '#FFF3DC' : col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04);
    ctx.restore();
  }

  // ---------- the other workers: same family as Karim (black limbs, round white head, neutral face), smaller ----------
  const TUNICS = ['#8C6B47', '#A0825C', '#6F5B44', '#9B7A52', '#7D6A55', '#B09070', '#86704F'];
  function worker(ctx, x, y, s, o = {}) {
    const t = o.t || 0, col = o.col || TUNICS[(o.i || 0) % TUNICS.length], pose = o.pose || 'stand';
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s, s);
    // perch: sitting ON a seat whose top is at y (origin); legs hang down its front to the ground o.drop (local units) below
    const perch = pose === 'perch', drop = o.drop || 110;
    if (!perch) shadow(ctx, 0, 4, 90, 0.22); else { shadow(ctx, 0, drop + 4, 70, 0.25); ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, 0, 6, 70, 12, '#2A1E30'); ctx.restore(); }
    const walk = o.step ? Math.sin(t * 2 * Math.PI * 1.5 + (o.i || 0)) : 0;
    const bob = o.step ? -Math.abs(walk) * 8 : 0;
    const sit = pose === 'sit' || pose === 'eat';
    // legs
    if (perch) { for (const sx of [-1, 1]) { const kx = sx * 58, ky = o.knee || 26; ln(ctx, [[sx * 14, -4], [kx, ky]], 16); ln(ctx, [[kx, ky], [sx * 40, drop - 12]], 11); ell(ctx, kx, ky, 15, 14, OL); ell(ctx, sx * 46, drop - 6, 22, 12, OL); } }
    else if (sit) { for (const sx of [-1, 1]) { ln(ctx, [[sx * 18, -110], [60 + sx * 10, -100], [70 + sx * 10, -10]], 11); ell(ctx, 86 + sx * 10, -6, 24, 11, OL); } }
    else for (const sx of [-1, 1]) {
      const sw = walk * sx * 34, lift = o.step ? Math.max(0, walk * sx) * 26 : 0;
      ln(ctx, [[sx * 18, -200 + bob], [sx * 22 + sw * 0.5 + 10, -100 - lift + bob], [sx * 26 + sw, -12 - lift]], 11); ell(ctx, sx * 26 + sw + 14, -8 - lift, 24, 11, OL);
    }
    ctx.translate(0, (perch ? 186 : sit ? 90 : 0) + bob);
    // hands per pose
    const ph = t * 2 * Math.PI * 0.9;
    let hl = [-70, -190], hr = [70, -190];
    if (o.step && pose === 'walk') { hl = [-60 - walk * 30, -200]; hr = [60 + walk * 30, -200]; }
    if (pose === 'carry') { hl = [-40, -352]; hr = [55, -352]; }
    if (pose === 'ram') { const q = ((((t - 2 / 3) / 1.1) % 1) + 1) % 1; const k = q < 0.6 ? 1 - (q / 0.6) * (q / 0.6) * (3 - 2 * q / 0.6) : q < 0.82 ? 0 : ((q - 0.82) / 0.18) ** 2; hl = [80, -400 + 110 * k]; hr = [80, -330 + 110 * k]; }
    if (pose === 'pass') { const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.6 + (o.i || 0) * 1.1); hl = [40 + 40 * k, -260 - 150 * k]; hr = [80 + 40 * k, -270 - 150 * k]; }
    if (pose === 'pour') { hl = [70, -330]; hr = [120, -380]; }
    if (pose === 'trowel') { hl = [-60, -190]; hr = [110 + 20 * Math.sin(t * 5), -260 + 30 * Math.cos(t * 5)]; }
    if (pose === 'eat') { const k = 0.5 + 0.5 * Math.sin(t * 2.4 + (o.i || 0)); hl = [50, -250]; hr = [30 + 10 * k, -280 - 90 * k]; }
    if (pose === 'paddle') { hl = [70, -260]; hr = [130, -300]; }
    if (pose === 'spear') { hl = [-70, -190]; hr = [70, -260]; }
    if (perch) { hl = [-56, (o.knee || 26) - 186 - 10]; hr = [56, (o.knee || 26) - 186 - 10]; } // hands resting on the knees
    if (o.point) hl = o.point; // left hand pointing at something (with pointHand: 'l')
    if (o.hands) { const hh = o.hands(t); hl = hh[0]; hr = hh[1]; }
    if (o.behind) o.behind(ctx, hl, hr);
    // body
    ctx.beginPath(); ctx.moveTo(-30, -344); ctx.quadraticCurveTo(-50, -342, -50, -318); ctx.quadraticCurveTo(-50, -250, -66, -176); ctx.quadraticCurveTo(0, -164, 66, -176);
    ctx.quadraticCurveTo(50, -250, 50, -318); ctx.quadraticCurveTo(50, -342, 30, -344); ctx.closePath(); ctx.fillStyle = globalThis.ST ? globalThis.ST.litGrad(ctx, -66, -344, 132, 180, col, { k1: 0.3, k2: 0.4 }) : col; ctx.fill();
    const tunic = (k) => { k.moveTo(-30, -344); k.quadraticCurveTo(-50, -342, -50, -318); k.quadraticCurveTo(-50, -250, -66, -176); k.quadraticCurveTo(0, -164, 66, -176); k.quadraticCurveTo(50, -250, 50, -318); k.quadraticCurveTo(50, -342, 30, -344); k.closePath(); };
    if (globalThis.ST) globalThis.ST.backLit(ctx, tunic, -344, -170, { a: 0.3, w: 5 });
    ctx.beginPath(); tunic(ctx); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.25; ln(ctx, [[-20, -200], [-26, -174]], 4); ln(ctx, [[22, -200], [28, -174]], 4); ctx.restore();
    ln(ctx, [[-54, -208], [54, -208]], 8, '#3A2A1E');
    for (const [hx, hy] of [hl, hr]) { const sx = hx < 0 ? -1 : 1; ln(ctx, [[sx * 40, -322], [(sx * 40 + hx) / 2 + sx * 12, (-322 + hy) / 2 + 8], [hx, hy]], 10); wHand2(ctx, hx, hy, Math.atan2(hy - (-322 + hy) / 2 - 8, hx - (sx * 40 + hx) / 2 - sx * 12), o.pointHand === (hx < 0 ? 'l' : 'r') ? 'point' : 'fist'); }
    // head (white, like Karim), shaded to the light; the face REACTS (o.face: neutral | smile | wow | laugh), o.nod: nodding 0..1, o.look: eyes x shift
    ln(ctx, [[0, -340], [0, -365]], 10);
    const nod = (o.nod || 0) * Math.max(0, Math.sin(t * 7)) * 9;
    ctx.save(); ctx.translate(0, nod);
    ell(ctx, 0, -410, 56, 56, '#F4F5F8', 0); if (globalThis.ST) globalThis.ST.headShade(ctx, 0, -410, 56); ell(ctx, 0, -410, 56, 56, null, 6);
    workerFace(ctx, o.face || 'neutral', o.look || 0, nod);
    ctx.restore();
    if (o.band) { ctx.save(); ctx.beginPath(); ctx.arc(0, -410, 59, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.moveTo(-70, -452); ctx.quadraticCurveTo(0, -430, 70, -452); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = o.band; ctx.stroke(); ctx.restore(); ell(ctx, 0, -410, 56, 56, null, 6); }
    if (o.hat === true) { poly(ctx, [[-92, -440], [0, -506], [92, -440]], o.hatCol || '#D9B76A', 5); }
    if (o.front) o.front(ctx, hl, hr);
    ctx.restore();
  }
  // simple worker hand: round palm, thumb, optional pointing finger along the arm direction (no black dots)
  function wHand2(ctx, x, y, ang, kind = 'fist') {
    const SK = '#F4F5F8', r = 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    for (const pass of [0, 1]) {
      ctx.fillStyle = pass ? SK : OL; ctx.strokeStyle = pass ? SK : OL; ctx.lineCap = 'round';
      if (kind === 'point') { ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(30, -5); ctx.lineWidth = pass ? 7 : 13; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(2, 0, r + (pass ? 0 : 3.5), r * 0.88 + (pass ? 0 : 3.5), 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-2, -9); ctx.lineTo(8, -14); ctx.lineWidth = pass ? 7 : 13; ctx.stroke();
    }
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#3B2D52'; ctx.beginPath(); ctx.ellipse(5, 4, r * 0.7, r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(40,30,50,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(13, 2); ctx.stroke();
    ctx.restore();
  }
  function workerFace(ctx, face, look = 0) {
    const ex = (sx) => sx * 19 + 8 + look * 6, ey = -414;
    if (face === 'laugh') { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ex(sx), ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); } }
    else { const big = face === 'wow'; for (const sx of [-1, 1]) { ell(ctx, ex(sx), ey, big ? 8 : 6.5, big ? 12 : 10, OL); ell(ctx, ex(sx) + 2.5, ey - 4, 2.2, 2.2, '#fff'); } }
    if (face === 'wow') for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ex(sx), ey - 10, 12, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
    const mx = 8 + look * 4, my = -384;
    if (face === 'smile') { ctx.beginPath(); ctx.moveTo(mx - 15, my - 4); ctx.quadraticCurveTo(mx, my + 10, mx + 15, my - 4); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (face === 'wow') { ell(ctx, mx, my, 7, 9.5, '#5A2A26', 4); }
    else if (face === 'laugh') { ctx.beginPath(); ctx.moveTo(mx - 17, my - 7); ctx.quadraticCurveTo(mx, my - 9, mx + 17, my - 7); ctx.quadraticCurveTo(mx + 12, my + 14, mx, my + 14); ctx.quadraticCurveTo(mx - 12, my + 14, mx - 17, my - 7); ctx.closePath(); ctx.fillStyle = '#5A2A26'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
    else ln(ctx, [[mx - 14, my - 2], [mx + 14, my - 2]], 4.5);
  }
  // RULE: anything held with two hands is drawn THROUGH both hand points (never guessed separately)
  function held(ctx, a, b, back, fwd, w, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const p0 = [a[0] - ux * back, a[1] - uy * back], p1 = [b[0] + ux * fwd, b[1] + uy * fwd];
    ln(ctx, [p0, p1], w, col); return p1;
  }
  const rammerProp = (hl, hr) => (ctx) => { const e = held(ctx, hl, hr, 60, 250 - (hr[1] - hl[1]), 9, '#8A5A33'); rect(ctx, e[0] - 30, e[1] - 6, 60, 40, '#6E6658', 5, 6); };

  // ---------- camera ----------
  function cam(ctx, c, fn, p = 1) {
    const cx = 540 + (c.x - 540) * p, cy = 960 + (c.y - 960) * p, z = 1 + (c.z - 1) * p;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore();
  }
  // lip sync: Karim is the narrator, his mouth opens and closes along each spoken word (vo/timing.json)
  const VW = (globalThis.TIMING && globalThis.TIMING.words) || [];
  const mouthAt = (t) => {
    let lo = 0, hi = VW.length - 1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (VW[mid].b < t) lo = mid + 1; else hi = mid - 1; }
    const w = VW[lo]; if (!w || t < w.a || t > w.b) return 0;
    const len = w.b - w.a, n = Math.max(1, Math.round(len / 0.17)), u = (t - w.a) / len;
    const env = Math.min(1, (t - w.a) / 0.04, (w.b - t) / 0.05);
    return env * (0.12 + 0.88 * Math.abs(Math.sin(Math.PI * n * u))) * (0.85 + 0.3 * hash(7, Math.floor(n * u), w.a * 100 | 0));
  };
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'inca', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
  function chips(ctx, x, y, t, t0, s = 1, seed = 1, col = '242,238,226') {
    const a = t - t0; if (a < 0 || a > 0.6) return;
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI * (0.1 + 0.8 * hash(seed, i)), sp = 260 + hash(seed, i, 2) * 260;
      const xx = x + Math.cos(ang) * sp * a * s, yy = y + Math.sin(ang) * sp * a * s + 700 * a * a * s;
      ctx.fillStyle = `rgba(${col},${1 - a / 0.6})`; ctx.beginPath(); ctx.arc(xx, yy, (6 + hash(seed, i, 3) * 8) * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save(); ctx.globalAlpha = 0.6 * (1 - a / 0.6); ell(ctx, x, y, (30 + 120 * a) * s, (12 + 40 * a) * s, `rgb(${col})`); ctx.restore();
  }

  // ======================================================================
  // Ep 09 building blocks: Gothic cathedral, timber, river, animals
  // ======================================================================
  const T2 = globalThis.ST;
  const K0 = 'medieval';
  const STN = '#CDBFA3', STN_D = '#9C8E78', WOOD = '#9A6B3E', WOOD_D = '#6B4526', LEAD = '#8D97A3';
  const ease3 = (u) => 1 - Math.pow(1 - clamp(u), 3);
  const sm = (a, b, t) => eio((t - a) / (b - a));
  const mixc = (a, b, k) => T2.mix(a, b, clamp(k));
  const skyFill = (ctx, stops) => { ctx.fillStyle = T2.vGrad(ctx, 0, H, stops); ctx.fillRect(0, 0, W, H); };
  const glowAt = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const noise = (x, s) => U.noise1(x, s);

  // ---- sky that runs through a day: u in [0,1) = dawn, noon, dusk, night; sun and moon travel across it
  function skyCycle(ctx, u, W0 = W) {
    u = ((u % 1) + 1) % 1;
    const P = [[[0, '#8FB8E6'], [0.6, '#F3D9B6'], [1, '#FBE8C8']], [[0, '#4F94DA'], [0.55, '#9CCBEE'], [1, '#EAF2F2']], [[0, '#6E5FA0'], [0.5, '#E9856A'], [1, '#FDC98A']], [[0, '#101638'], [0.6, '#2B3170'], [1, '#4B4A86']]];
    const k = u * 4, i = Math.floor(k) % 4, f = eio(k - Math.floor(k));
    const A = P[i], B = P[(i + 1) % 4];
    skyFill(ctx, A.map((s, j) => [s[0], T2.mix(s[1], B[j][1], f)]));
    const night = u > 0.72 && u < 0.98 ? 1 : 0;
    // sun on an arc during u 0..0.7, moon during 0.7..1
    const sx = (v) => 90 + v * 900, sy = (v) => 900 - Math.sin(Math.PI * v) * 620;
    if (u < 0.72) { const v = u / 0.72; glowAt(ctx, sx(v), sy(v), 260, '255,225,160', 0.55); ell(ctx, sx(v), sy(v), 58, 58, '#FFF1C4'); }
    else if (u < 1) { const v = (u - 0.72) / 0.28; ell(ctx, sx(v), sy(v) + 120, 44, 44, '#EEF1FF'); ell(ctx, sx(v) + 16, sy(v) + 110, 38, 38, mixc('#101638', '#2B3170', 0.2)); }
    return night;
  }
  function starsAt(ctx, a, t) { ctx.save(); for (let i = 0; i < 46; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); ctx.globalAlpha = a * (0.4 + 0.6 * tw); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hash(5, i) * W, 120 + hash(6, i) * 760, 1.6 + 2 * hash(7, i), 0, 7); ctx.fill(); } ctx.restore(); }

  // ---- ground with a wobbly edge, tufts, pebbles (a real surface, never a flat rectangle)
  function groundG(ctx, y, cols, seed = 3, grass = '#7E9446', dens = 0.3) {
    const f = (x) => y + (noise(x * 0.004, seed) - 0.5) * 22;
    const pts = []; for (let x = -1300; x <= 2500; x += 60) pts.push([x, f(x)]); pts.push([2500, 3600], [-1300, 3600]);
    T2.smooth(ctx, pts); ctx.fillStyle = T2.vGrad(ctx, y - 30, y + 520, cols); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 24; i++) { const px = -200 + hash(seed, i) * 1500, py = y + 40 + hash(seed, i, 2) * 380, r = 30 + 90 * hash(seed, i, 3); ctx.globalAlpha = 0.16; ctx.fillStyle = i % 2 ? T2.lo(cols[1][1], 0.4) : T2.hi(cols[0][1], 0.4); T2.smooth(ctx, T2.wobble([[px - r, py], [px, py - r * 0.22], [px + r, py], [px, py + r * 0.22]], r * 0.18, i, r * 0.3)); ctx.fill(); }
    ctx.restore();
    T2.smooth(ctx, pts.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink(cols[0][1]));
    T2.grassBand(ctx, -200, 1300, f, 20, seed * 7, grass, 0, dens);
    for (let i = 0; i < 9; i++) T2.pebble(ctx, hash(seed, i, 9) * 1100, y + 60 + hash(seed, i, 8) * 300, 5 + 11 * hash(seed, i, 7), 40 + i);
  }

  // ---- gothic pointed arch path. Base centre x, base y, width, total height to the apex
  function archP(k, x, yb, w, h) {
    const r = w / 2, ys = yb - (h - w * 0.62);
    k.moveTo(x - r, yb); k.lineTo(x - r, ys); k.bezierCurveTo(x - r, ys - w * 0.28, x - w * 0.14, yb - h + w * 0.1, x, yb - h);
    k.bezierCurveTo(x + w * 0.14, yb - h + w * 0.1, x + r, ys - w * 0.28, x + r, ys); k.lineTo(x + r, yb); k.closePath();
  }
  // a masonry rectangle: gradient, courses of different lengths, worn edge
  function masonry(ctx, x, y, w, h, col, seed = 1, { course = 34, lw = 4, dark = 0 } = {}) {
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = T2.litGrad(ctx, x, y, w, h, col, { k1: 0.22, k2: 0.3 + dark }); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = T2.ink(col, 0.3); ctx.lineWidth = Math.max(1.4, lw * 0.4); ctx.globalAlpha = 0.45;
    let r = 0;
    for (let yy = y + course; yy < y + h; yy += course, r++) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); let xx = x + (hash(seed, r) * 60); while (xx < x + w) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - course); ctx.stroke(); xx += 46 + hash(seed, r, xx | 0) * 60; } }
    ctx.restore();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.strokeStyle = T2.ink(col); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
  }

  // ---- WEST FRONT of Notre-Dame, local units (base centre 0,0; towers 560 tall). o.prog 0..1 = how much is built (bottom-up, ragged top)
  function facade(ctx, cx, yb, sc, o = {}) {
    const prog = o.prog === undefined ? 1 : o.prog, t = o.t || 0;
    ctx.save(); ctx.translate(cx, yb); ctx.scale(sc, sc);
    const TOP = 570, hCut = TOP * prog;
    // ragged cut line: stone by stone
    ctx.save(); ctx.beginPath();
    ctx.moveTo(-420, 20); ctx.lineTo(-420, -hCut);
    for (let x = -420; x < 420; x += 38) { const j = prog < 1 ? (hash(11, x | 0) - 0.5) * 34 : 0; ctx.lineTo(x, -hCut - j); ctx.lineTo(x + 38, -hCut - j); }
    ctx.lineTo(420, -hCut); ctx.lineTo(420, 20); ctx.closePath(); ctx.clip();
    const C = o.col || '#CDBFA3', Cs = T2.lo(C, 0.35);
    // shadowed central recess + the two towers (lit from the left, right tower a bit darker)
    masonry(ctx, -300, -450, 150, 450, C, 3, { course: 30, dark: 0.05 });
    masonry(ctx, 150, -450, 150, 450, C, 4, { course: 30, dark: 0.12 });
    masonry(ctx, -150, -400, 300, 400, mixc(C, '#A89B83', 0.2), 5, { course: 30, dark: 0.1 });
    masonry(ctx, -300, -TOP, 150, 130, C, 6, { course: 30, dark: 0.05 });
    masonry(ctx, 150, -TOP, 150, 130, C, 7, { course: 30, dark: 0.12 });
    // pilasters (vertical buttresses)
    for (const bx of [-318, -150, 150, 294]) { ctx.fillStyle = T2.litGrad(ctx, bx, -TOP, 24, TOP, C, { k1: 0.3, k2: 0.3 }); ctx.fillRect(bx, -TOP + 40, 24, TOP - 40); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 4; ctx.strokeRect(bx, -TOP + 40, 24, TOP - 40); }
    // portals: three pointed arches with nested archivolts and dark openings
    for (const [px, pw, ph] of [[-215, 84, 176], [0, 108, 220], [215, 84, 176]]) {
      for (let k = 3; k >= 1; k--) { ctx.beginPath(); archP(ctx, px, 0, pw + k * 22, ph + k * 16); ctx.fillStyle = T2.litGrad(ctx, px - 60, -ph, 120, ph, k % 2 ? '#BBAC90' : C, { k1: 0.2, k2: 0.3 }); ctx.fill(); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 4; ctx.stroke(); }
      ctx.beginPath(); archP(ctx, px, 0, pw, ph); ctx.fillStyle = T2.vGrad(ctx, -ph, 0, [[0, '#2B2336'], [1, '#463A52']]); ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,150,0.18)'; ctx.fillRect(px - pw / 2 + 6, -34, pw - 12, 30);
    }
    // gallery of kings: a row of small niches
    ctx.fillStyle = T2.lo(C, 0.5); ctx.fillRect(-300, -262, 600, 34);
    for (let i = 0; i < 26; i++) { const nx = -288 + i * 23; ctx.beginPath(); archP(ctx, nx + 8, -230, 12, 28); ctx.fillStyle = '#41384A'; ctx.fill(); }
    // rose window with coloured glass, spokes and a bright rim
    const rx = 0, ry = -335, rr = 70;
    ell(ctx, rx, ry, rr + 14, rr + 14, T2.lo(C, 0.15), 5);
    const glass = ['#3F6FD0', '#C8372D', '#E8B83A', '#3F6FD0', '#7A3FA0', '#E8B83A'];
    for (let i = 0; i < 12; i++) { const a0 = (i / 12) * 6.283, a1 = ((i + 1) / 12) * 6.283; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, rr, a0, a1); ctx.closePath(); ctx.fillStyle = T2.mix(glass[i % 6], '#ffffff', 0.12 + 0.1 * Math.sin(t * 1.3 + i)); ctx.fill(); ctx.strokeStyle = '#2a2030'; ctx.lineWidth = 3; ctx.stroke(); }
    ell(ctx, rx, ry, 26, 26, '#2a2030'); ell(ctx, rx, ry, 18, 18, '#F4D77A');
    ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 7); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 5; ctx.stroke();
    // tall lancet windows and the big louvres of the upper towers
    for (const lx of [-225, 225]) {
      ctx.beginPath(); archP(ctx, lx, -300, 58, 150); ctx.fillStyle = '#2B2336'; ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); archP(ctx, lx, -300, 44, 128); ctx.fillStyle = T2.vGrad(ctx, -430, -300, [[0, '#4B6FC8'], [1, '#B45A8A']]); ctx.fill();
      for (const dx of [-15, 15]) { ctx.beginPath(); archP(ctx, lx + dx, -480, 26, 118); ctx.fillStyle = '#2B2336'; ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 3.5; ctx.stroke(); for (let q = 0; q < 5; q++) { ctx.fillStyle = 'rgba(160,140,110,0.8)'; ctx.fillRect(lx + dx - 11, -470 - q * 16, 22, 5); } }
    }
    // arcade of slim columns between the towers (the grand gallery) + crenellated parapets
    ctx.fillStyle = T2.lo(C, 0.45); ctx.fillRect(-150, -452, 300, 46);
    for (let i = 0; i < 14; i++) { ctx.fillStyle = T2.hi(C, 0.3); ctx.fillRect(-142 + i * 21, -448, 8, 38); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 2; ctx.strokeRect(-142 + i * 21, -448, 8, 38); }
    for (const [x0, x1] of [[-300, -150], [150, 300], [-150, 150]]) { const top = x0 === -150 ? -456 : -TOP; for (let x = x0; x < x1 - 8; x += 22) { ctx.fillStyle = T2.litGrad(ctx, x, top - 16, 14, 16, C); ctx.fillRect(x, top - 16, 14, 16); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 3; ctx.strokeRect(x, top - 16, 14, 16); } }
    // grime near the ground
    const gg = ctx.createLinearGradient(0, -90, 0, 0); gg.addColorStop(0, 'rgba(60,45,40,0)'); gg.addColorStop(1, 'rgba(60,45,40,0.28)'); ctx.fillStyle = gg; ctx.fillRect(-420, -90, 840, 90);
    if (o.dim) { ctx.fillStyle = `rgba(20,16,50,${o.dim})`; ctx.fillRect(-420, -TOP - 40, 840, TOP + 60); }
    if (o.glow) { ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, 0, -330, 160, '255,170,70', o.glow); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    // stones lying at the building line while it grows
    if (prog < 1) { for (let i = 0; i < 5; i++) { const sx = -340 + i * 175 + hash(2, i) * 40, sy = -hCut - 6; T2.stone(ctx, sx, sy - 24, 50 + hash(3, i) * 24, 26, { col: C, seed: 20 + i, lw: 3 }); } }
    ctx.restore();
  }

  // ---- timber scaffolding standing ON the ground: poles, putlog beams, planks, cross braces
  function scaffold(ctx, x0, x1, yb, hgt, { a = 1, t = 0 } = {}) {
    if (hgt < 40 || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const cols = Math.max(2, Math.round((x1 - x0) / 120)), dx = (x1 - x0) / cols, lv = Math.floor(hgt / 130);
    for (let i = 0; i <= cols; i++) { const x = x0 + i * dx; ln(ctx, [[x, yb], [x + (hash(8, i) - 0.5) * 3, yb - hgt]], 11, WOOD_D); ln(ctx, [[x - 2, yb], [x - 2, yb - hgt]], 5, T2.hi(WOOD, 0.3)); }
    for (let l = 1; l <= lv; l++) {
      const y = yb - l * 130;
      ln(ctx, [[x0 - 20, y], [x1 + 30, y]], 10, WOOD_D); ln(ctx, [[x0 - 20, y - 3], [x1 + 30, y - 3]], 5, T2.hi(WOOD, 0.25));
      for (let i = 0; i < cols; i++) { const xa = x0 + i * dx, xb2 = xa + dx; if ((i + l) % 2) ln(ctx, [[xa, y], [xb2, y - 130]], 6, WOOD); else ln(ctx, [[xb2, y], [xa, y - 130]], 6, WOOD); }
      for (let i = 0; i < cols; i++) rect(ctx, x0 + i * dx + 4, y - 14, dx - 8, 12, T2.litGrad(ctx, 0, y - 14, 10, 12, '#B98A55'), 3);
    }
    ctx.restore();
  }

  // ---- a worn stone block (own proportions, for hoisting / carrying)
  const blockAt = (ctx, x, y, w, h, seed = 1, col = '#D4C7AA') => { T2.cast(ctx, x - w / 2 + 8, y + h / 2 + 3, w, w * 0.3, 0.22); T2.stone(ctx, x - w / 2, y - h / 2, w, h, { col, seed, lw: 4 }); };

  // ---- treadwheel crane: a big wooden wheel, men walk inside it, a drum winds the rope. angle = how far it has turned
  function treadwheel(ctx, x, y, R, t, spin) {
    ctx.save(); ctx.translate(x, y);
    // back rim and spokes
    ell(ctx, 0, 0, R + 16, R + 16, null, 0);
    ctx.save(); ctx.rotate(spin);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.strokeStyle = WOOD_D; ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = T2.hi(WOOD, 0.25); ctx.lineWidth = 14; ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; ln(ctx, [[0, 0], [Math.cos(a) * (R - 10), Math.sin(a) * (R - 10)]], 11, WOOD_D); ln(ctx, [[0, 0], [Math.cos(a) * (R - 10), Math.sin(a) * (R - 10)]], 5, WOOD); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; ln(ctx, [[Math.cos(a) * (R - 14), Math.sin(a) * (R - 14)], [Math.cos(a) * (R + 10), Math.sin(a) * (R + 10)]], 7, WOOD_D); }
    ell(ctx, 0, 0, 40, 40, WOOD, 6); ell(ctx, 0, 0, 12, 12, '#3a2a1e');
    ctx.restore();
    ctx.restore();
    // two men walking at the bottom inside: they climb a step that never gets higher
    for (const [wx, ph] of [[-62, 0], [34, 1.6]]) worker(ctx, x + wx, y + R - 22, 0.3, { t: t + ph, pose: 'walk', step: 1, i: Math.round(ph * 3) + 1, col: ph ? '#7A6A55' : '#8A5A3A', flip: false, face: 'neutral' });
  }

  // ---- ox (side view, facing right). pull = lean into the yoke
  function ox(ctx, x, y, s, t, { flip = false, col = '#8A5E3C', step = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale((flip ? -1 : 1) * s, s);
    shadow(ctx, 10, 4, 170, 0.28);
    const ph = t * 2.6, leg = (i, dx) => { const a = Math.sin(ph + i * 1.57) * 22 * step; return [dx, a]; };
    const legCol = T2.lo(col, 0.3);
    for (const [i, dx, back] of [[0, -92, 1], [2, 66, 1]]) { const [lx, a] = leg(i, dx); ln(ctx, [[lx, -118], [lx + a * 0.4, -60], [lx + a, -6]], 22, legCol); ell(ctx, lx + a + 6, -6, 17, 9, '#2a2028'); }
    // body
    ctx.beginPath(); ctx.moveTo(-150, -150); ctx.bezierCurveTo(-150, -230, -60, -250, 20, -236); ctx.bezierCurveTo(100, -250, 160, -222, 178, -176); ctx.bezierCurveTo(190, -140, 160, -108, 120, -110); ctx.lineTo(-100, -104); ctx.bezierCurveTo(-150, -100, -158, -120, -150, -150); ctx.closePath();
    ctx.fillStyle = T2.litGrad(ctx, -150, -250, 340, 150, col, { k1: 0.3, k2: 0.4 }); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.2; ln(ctx, [[-60, -216], [-40, -140]], 6, '#3a2418'); ln(ctx, [[20, -226], [34, -130]], 6, '#3a2418'); ctx.restore();
    // head with horns, eye, nostril
    ctx.save(); ctx.translate(184, -172); ctx.rotate(0.28 + Math.sin(ph) * 0.03);
    ctx.beginPath(); ctx.moveTo(-18, -44); ctx.bezierCurveTo(30, -56, 70, -30, 82, 8); ctx.bezierCurveTo(86, 34, 60, 50, 24, 44); ctx.bezierCurveTo(-6, 40, -26, 20, -18, -44); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, -20, -50, 100, 100, col); ctx.fill(); ctx.stroke();
    ln(ctx, [[-4, -44], [8, -86], [34, -96]], 11, '#E8DCC0'); ln(ctx, [[-4, -44], [8, -86], [34, -96]], 5, '#F7F0DC');
    ell(ctx, 22, -14, 7, 7, OL); ell(ctx, 24, -16, 2.3, 2.3, '#fff'); ell(ctx, 74, 22, 5, 7, '#3a2018');
    ctx.restore();
    ln(ctx, [[-148, -170], [-188, -118], [-176, -90]], 9, T2.lo(col, 0.3));
    ctx.restore();
  }

  // ---- a river with moving highlights; edge top y0, bottom y1
  function river(ctx, y0, y1, t, { a = '#7FB4D4', b = '#3F7AA6', hl = 'rgba(255,255,255,0.55)' } = {}) {
    const pts = []; for (let x = -100; x <= 1200; x += 50) pts.push([x, y0 + Math.sin(x * 0.01 + t) * 5]); pts.push([1200, y1], [-100, y1]);
    T2.smooth(ctx, pts); ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, a], [1, b]]); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 24; i++) { const yy = y0 + 18 + hash(31, i) * (y1 - y0 - 30), xx = ((hash(32, i) * 1400 + t * (30 + 40 * hash(33, i))) % 1300) - 100, ww = 40 + 90 * hash(34, i); ctx.strokeStyle = hl; ctx.lineWidth = 3 + 2 * hash(35, i); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + ww / 2, yy - 5, xx + ww, yy); ctx.stroke(); }
    ctx.restore();
    T2.smooth(ctx, pts.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink(a));
  }

  // ---- flat-bottomed river boat loaded with stone blocks, drawn at (x, waterline y)
  function boat(ctx, x, y, s, t, { load = 3 } = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 4); ctx.rotate(Math.sin(t * 1.4) * 0.025); ctx.scale(s, s);
    ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, 0, 14, 300, 20, '#143048'); ctx.restore();
    for (let i = 0; i < load; i++) blockAt(ctx, -150 + i * 124, -124 - (i === 1 ? 70 : 0), 112, 96, 60 + i, ['#D4C7AA', '#C9BB9C', '#DDD0B2'][i % 3]);
    if (load > 1) blockAt(ctx, -88, -218, 100, 84, 70);
    ctx.beginPath(); ctx.moveTo(-290, -86); ctx.quadraticCurveTo(-300, 0, -250, 22); ctx.lineTo(250, 22); ctx.quadraticCurveTo(300, 0, 304, -92); ctx.quadraticCurveTo(0, -60, -290, -86); ctx.closePath();
    ctx.fillStyle = T2.litGrad(ctx, -290, -90, 590, 112, WOOD, { k1: 0.25, k2: 0.4 }); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) ln(ctx, [[-300, -66 + i * 22], [310, -70 + i * 22]], 3, 'rgba(60,35,18,0.55)'); ctx.restore();
    ctx.restore();
  }

  // ---- distant medieval Paris: a band of steep roofs, chimneys and a few towers (haze colours, no outlines to speak of)
  function parisFar(ctx, y, depth = 0.6, seed = 4, x0 = -100, x1 = 1200, tall = 1) {
    let x = x0, i = 0;
    while (x < x1) {
      const w = 60 + 70 * hash(seed, i), h = (60 + 90 * hash(seed, i, 2)) * tall, col = ['#C9A27E', '#B88F78', '#D8B890', '#A98E86'][Math.floor(hash(seed, i, 3) * 4)];
      const c = T2.haze(col, depth);
      ctx.beginPath(); ctx.rect(x, y - h, w, h + 6); ctx.fillStyle = T2.litGrad(ctx, x, y - h, w, h, c); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 6, y - h); ctx.lineTo(x + w * (0.3 + 0.4 * hash(seed, i, 4)), y - h - 40 - 50 * hash(seed, i, 5)); ctx.lineTo(x + w + 6, y - h); ctx.closePath(); ctx.fillStyle = T2.haze(['#7A5048', '#6A4A44', '#8A5A4A'][i % 3], depth); ctx.fill();
      if (hash(seed, i, 6) > 0.6) { ctx.fillStyle = T2.haze('#6A5048', depth); ctx.fillRect(x + w * 0.7, y - h - 60, 12, 40); }
      x += w + 4 + 14 * hash(seed, i, 7); i++;
    }
  }
  // ---- one medieval house (timber frame, steep roof, upper floors leaning out)
  function house(ctx, x, yb, w, floors, seed, t = 0) {
    const fh = 54, h = floors * fh, col = ['#D9C29A', '#CFAE8A', '#E0CBA6', '#C4A284'][seed % 4];
    const roofCol = ['#8A4A3A', '#6F4C44', '#9A5C44'][seed % 3];
    for (let f = 0; f < floors; f++) {
      const yy = yb - (f + 1) * fh, ow = f * 5;
      ctx.beginPath(); ctx.rect(x - ow / 2, yy, w + ow, fh); ctx.fillStyle = T2.litGrad(ctx, x, yy, w + ow, fh, col, { k1: 0.2, k2: 0.3 }); ctx.fill(); ctx.strokeStyle = T2.ink(col); ctx.lineWidth = 3.5; ctx.stroke();
      ln(ctx, [[x - ow / 2, yy], [x + w + ow / 2, yy]], 5, WOOD_D);
      for (let k = 0; k <= 2; k++) ln(ctx, [[x + (k * (w + ow)) / 2 - ow / 2, yy], [x + (k * (w + ow)) / 2 - ow / 2, yy + fh]], 3.5, WOOD_D);
      if (f > 0 || hash(seed, 5) > 0.5) { const wx = x + w * 0.5 - 9; rect(ctx, wx, yy + 12, 18, 24, hash(seed, f, 7) > 0.5 ? '#F4D77A' : '#4A3A50', 3); }
    }
    ctx.beginPath(); ctx.moveTo(x - 16, yb - h); ctx.lineTo(x + w / 2, yb - h - 56 - 14 * (seed % 3)); ctx.lineTo(x + w + 16, yb - h); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, x - 16, yb - h - 70, w + 32, 70, roofCol); ctx.fill(); ctx.strokeStyle = T2.ink(roofCol); ctx.lineWidth = 4; ctx.stroke();
    if (seed % 2) { rect(ctx, x + w * 0.65, yb - h - 62, 13, 36, '#7A5A50', 3); smoke(ctx, x + w * 0.65 + 6, yb - h - 64, t, seed, { s: 0.35, rise: 220, n: 4, a: 0.4, rate: 0.25 }); }
  }

  // ---- flying-buttress arch: stones between the wall point A and the pier point B; n = how many are placed
  function buttressStones(ctx, A, B, n, t0, t, col = '#CDBFA3') {
    const N = 9, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N; const x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u - Math.sin(Math.PI * u) * 70; pts.push([x, y]); }
    for (let i = 0; i < N; i++) {
      const a = clamp((t - t0 - i * 0.1) / 0.28); if (a <= 0) continue;
      const p = pts[i], q = pts[i + 1], dxn = q[0] - p[0], dyn = q[1] - p[1], L = Math.hypot(dxn, dyn), nx = -dyn / L, ny = dxn / L, th = 34;
      const drop = (1 - ease3(a)) * -90;
      const quad = [[p[0] + nx * th, p[1] + ny * th], [q[0] + nx * th, q[1] + ny * th], [q[0] - nx * th, q[1] - ny * th], [p[0] - nx * th, p[1] - ny * th]].map((v) => [v[0], v[1] + drop]);
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); T2.roundPoly(ctx, quad, 6, 50 + i); ctx.fillStyle = T2.litGrad(ctx, p[0] - 40, p[1] - 40, 90, 90, i % 2 ? col : T2.lo(col, 0.12), { k1: 0.25, k2: 0.35 }); ctx.fill(); T2.stroke(ctx, 4, T2.ink(col)); ctx.restore();
    }
    return pts;
  }
  function arrow(ctx, x0, y0, x1, y1, col, w = 14, a = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hw = w * 1.9, hl = w * 2.2;
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ln(ctx, [[x0, y0], [x1 - ux * hl * 0.6, y1 - uy * hl * 0.6]], w + 6, OL); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * hl - uy * hw, y1 - uy * hl + ux * hw); ctx.lineTo(x1 - ux * hl + uy * hw, y1 - uy * hl - ux * hw); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke();
    ln(ctx, [[x0, y0], [x1 - ux * hl * 0.6, y1 - uy * hl * 0.6]], w, col);
    ctx.restore();
  }

  // ---- the cathedral from the SIDE (nave, buttresses, west tower, crossing spire). base centre cx, ground yb
  // o.roof: 'lead' | 'burn' | 'new' | 'none'; o.spire: 0..1 standing; o.fall: spire tilt
  function sideNd(ctx, cx, yb, sc, o = {}) {
    const t = o.t || 0; ctx.save(); ctx.translate(cx, yb); ctx.scale(sc, sc);
    const C = o.col || '#CDBFA3', roof = o.roof || 'lead';
    // nave wall with row of windows
    masonry(ctx, -360, -260, 900, 260, C, 9, { course: 30 });
    for (let i = 0; i < 9; i++) { const wx = -300 + i * 100; ctx.beginPath(); archP(ctx, wx, -40, 46, 170); ctx.fillStyle = o.lit ? T2.vGrad(ctx, -210, -40, [[0, '#FFD27A'], [1, '#FF9A4A']]) : '#3D3350'; ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 4; ctx.stroke(); if (!o.lit) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,150,220,0.35)'; ctx.fillRect(wx - 30, -210, 60, 80); ctx.restore(); } }
    // buttress piers between the windows, with pinnacles, and short flying arches leaning on the wall
    for (let i = 0; i < 9; i++) { const bx = -250 + i * 100; masonry(ctx, bx - 13, -250, 26, 250, C, 40 + i, { course: 30, lw: 3 }); poly(ctx, [[bx - 15, -250], [bx, -300], [bx + 15, -250]], C, 4); ctx.beginPath(); ctx.moveTo(bx + 13, -228); ctx.quadraticCurveTo(bx + 36, -250, bx + 48, -214); ctx.lineTo(bx + 48, -196); ctx.quadraticCurveTo(bx + 34, -226, bx + 13, -204); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, bx, -250, 50, 50, C); ctx.fill(); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 3; ctx.stroke(); }
    // roof
    if (roof !== 'none') {
      const rc = roof === 'new' ? '#C99A5C' : roof === 'burn' ? '#5A3A30' : LEAD;
      ctx.beginPath(); ctx.moveTo(-380, -258); ctx.lineTo(-330, -400); ctx.lineTo(500, -400); ctx.lineTo(560, -258); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, -380, -400, 940, 150, rc, { k1: 0.3, k2: 0.4 }); ctx.fill(); ctx.strokeStyle = T2.ink(rc); ctx.lineWidth = 5; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = roof === 'new' ? 'rgba(110,70,30,0.5)' : 'rgba(40,50,60,0.4)'; ctx.lineWidth = 3; for (let x = -340; x < 560; x += 26) { ctx.beginPath(); ctx.moveTo(x, -398); ctx.lineTo(x - 18, -258); ctx.stroke(); } ctx.restore();
      ln(ctx, [[-330, -402], [500, -402]], 8, roof === 'new' ? '#E8C07A' : '#6B7683');
    }
    // west tower (left), square, with pointed louvres
    masonry(ctx, -520, -520, 160, 520, C, 12, { course: 30, dark: 0.05 });
    for (let k = 0; k < 2; k++) { ctx.beginPath(); archP(ctx, -480 + k * 80, -330 + 0, 34, 120); ctx.fillStyle = '#2B2336'; ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 3.5; ctx.stroke(); }
    for (let x = -520; x < -368; x += 24) { ctx.fillStyle = T2.litGrad(ctx, x, -536, 15, 16, C); ctx.fillRect(x, -536, 15, 16); ctx.strokeStyle = T2.ink(C); ctx.lineWidth = 3; ctx.strokeRect(x, -536, 15, 16); }
    // crossing transept block + spire
    masonry(ctx, 120, -420, 120, 170, C, 14, { course: 30, dark: 0.08 });
    if (o.spire !== 0) {
      const st = o.spire === undefined ? 1 : o.spire, fall = o.fall || 0;
      ctx.save(); ctx.translate(180, -420); ctx.rotate(fall * 0.9); ctx.translate(fall * 80, fall * fall * 700);
      const H1 = 430 * st;
      const sp = (k) => { k.moveTo(-34, 0); k.lineTo(-18, -H1 * 0.45); k.lineTo(-6, -H1 * 0.82); k.lineTo(0, -H1); k.lineTo(6, -H1 * 0.82); k.lineTo(18, -H1 * 0.45); k.lineTo(34, 0); k.closePath(); };
      ctx.beginPath(); sp(ctx); ctx.fillStyle = T2.litGrad(ctx, -40, -H1, 80, H1, o.spireCol || (roof === 'new' ? '#C99A5C' : LEAD), { k1: 0.3, k2: 0.4 }); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.stroke();
      for (let i = 1; i < 7; i++) { const yy = -H1 * (i / 7.5); ln(ctx, [[-30 + i * 3.5, yy], [30 - i * 3.5, yy]], 3, 'rgba(20,20,30,0.55)'); ell(ctx, i % 2 ? -20 + i * 2 : 20 - i * 2, yy - 6, 5, 5, '#E8D8A8'); }
      ln(ctx, [[0, -H1], [0, -H1 - 36]], 5, '#E8C07A'); ell(ctx, 0, -H1 - 40, 7, 7, '#E8C07A');
      ctx.restore();
    }
    ctx.restore();
  }
  function title(ctx, t) {
    const a = clamp(t / 0.25) * clamp((S.endCard - t) / 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; let ts = 62; ctx.font = `800 ${ts}px Inter`; while (ctx.measureText(S.TITLE).width > 900) { ts -= 2; ctx.font = `800 ${ts}px Inter`; } ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(S.TITLE, 540, 140); ctx.fillStyle = '#fff'; ctx.fillText(S.TITLE, 540, 140);
    ctx.restore();
  }
  const SUB_Y = 1260; // Ali 09.12.: subtitles at ~2/3 of the height, never in the bottom fifth (TikTok/Shorts buttons + description)
  function subs(ctx, t) {
    const c = S.subtitles.find((s) => t >= s.t && t < s.end); if (!c) return;
    const a = (t - c.t) * 1000;
    const k = a < 80 ? lerp(0.7, 1.08, a / 80) : a < 150 ? lerp(1.08, 1, (a - 80) / 70) : 1;
    ctx.save(); ctx.translate(540, SUB_Y); ctx.scale(k, k);
    ctx.font = '800 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size = 96; while (ctx.measureText(c.text).width > 1000 && size > 60) { size -= 4; ctx.font = `800 ${size}px Inter`; }
    ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(6, 6); ctx.globalAlpha = 0.55; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(c.text, 0, 0); ctx.fillStyle = '#000'; ctx.fillText(c.text, 0, 0); ctx.restore();
    ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = c.key ? '#FFD23F' : '#FFFFFF'; ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }


  // ======================================================================
  // SCENES: one shot per sentence of the voiceover
  // ======================================================================
  const KM = (ctx, o) => K(ctx, Object.assign({ out: K0 }, o));
  const LDAY = { dir: [-0.7, -0.7], sun: null, back: false, warm: '#FFE9B8', cool: '#3B2D52', haze: '#E8C4B0', rim: '#FFE7B0' };
  const LNIGHT = { dir: [0.2, -0.9], sun: null, back: false, warm: '#FF9A4A', cool: '#141238', haze: '#4B4A86', rim: '#FFB070' };
  const GRASS_C = [[0, '#B4BC78'], [0.5, '#8E9C58'], [1, '#5E6B3C']];
  const SH = {};
  const bgClouds = (ctx, t, k = 1) => { for (const [x, y, s, sd] of [[180, 380, 0.9, 3], [800, 300, 1.2, 8], [1010, 560, 0.7, 13], [520, 600, 0.6, 21]]) T2.cloud(ctx, ((x + t * 7 * s + 300) % 1500) - 300, y, s, sd, { top: '#FFFFFF', bottom: '#C8D2E6', a: 0.9 * k }); };
  const bishop = (ctx, x, y, s, t, o = {}) => worker(ctx, x, y, s, Object.assign({ t, col: '#7A2E5A', i: 2, face: 'smile',
    front: (c2, hl, hr) => { poly(c2, [[-48, -452], [-32, -566], [0, -606], [32, -566], [48, -452]], '#F2E9D2', 5); ln(c2, [[-48, -474], [48, -474]], 10, '#C8372D'); ln(c2, [[0, -552], [0, -590]], 6, '#C8A23A'); ln(c2, [[hr[0], hr[1] + 230], [hr[0], hr[1] - 330]], 9, '#C8A23A'); c2.beginPath(); c2.arc(hr[0] + 24, hr[1] - 330, 24, Math.PI * 0.6, Math.PI * 2.1); c2.lineWidth = 9; c2.strokeStyle = '#C8A23A'; c2.stroke(); } }, o));
  const nightK = (u) => { u = ((u % 1) + 1) % 1; return clamp(1 - Math.abs(u - 0.87) / 0.17); };

  // ---------- 1: nobody lived to see it finished ----------
  SH.hook = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    const u = 0.1 + (lt / d) * 1.18, nk = nightK(u); skyCycle(ctx, u); if (nk > 0.2) starsAt(ctx, nk, t);
    const c = { x: 540, y: lerp(1090, 1010, eio(lt / d)), z: lerp(1.0, 1.1, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1450, 0.7, 4, -400, 1500, 1.3), 0.3);
    cam(ctx, c, () => {
      groundG(ctx, 1560, GRASS_C, 3);
      const prog = 0.34 + 0.66 * eio(lt / (d * 0.92));
      facade(ctx, 540, 1560, 1.35, { prog, t, dim: 0.55 * nk, glow: 0.5 * nk });
      scaffold(ctx, 130, 950, 1560, prog * 770 + 30, { a: 1 - sm(d * 0.78, d * 0.95, lt), t });
      KM(ctx, { x: 170, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 1.6) / 0.4) });
    });
    label(ctx, 'NOBODY', 540, 470, { size: 74, t, t0: S.stampNobody, rot: -0.03 });
    label(ctx, 'SAW IT FINISHED', 540, 600, { size: 62, t, t0: S.stampFinished - 0.1, red: true, rot: 0.03 });
  };

  // ---------- 2: the first stone, 1163, then 180 years in fast forward ----------
  SH.years = (ctx, t, lt, d) => {
    const tLand = S.stamp1163 - S.shot('years').t0 + 0.25, cut = Math.min(d - 3.4, tLand + 1.6);
    if (lt < cut + 0.35) {
      ctx.save(); ctx.globalAlpha = 1 - sm(cut, cut + 0.35, lt);
      T2.setLight(LDAY);
      skyFill(ctx, [[0, '#BFD6EC'], [1, '#F4E6CF']]); bgClouds(ctx, t, 0.9);
      const z = lerp(1.0, 1.1, eio(lt / cut)); ctx.translate(540, 1300); ctx.scale(z, z); ctx.translate(-540, -1300);
      parisFar(ctx, 1250, 0.75, 6, -300, 1400);
      // soil cutaway: surface at y 1250, strata below, the trench with the first row of the foundation
      const earth = (x0, x1) => { ctx.fillStyle = T2.vGrad(ctx, 1250, 1920, [[0, '#9A7A50'], [0.35, '#755A38'], [1, '#3F3024']]); ctx.fillRect(x0, 1250, x1 - x0, 900); };
      earth(-400, 1500);
      ctx.save(); ctx.beginPath(); ctx.rect(-400, 1250, 1900, 900); ctx.clip(); for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.18; ctx.fillStyle = i % 2 ? '#2B2018' : '#C7A672'; T2.smooth(ctx, T2.wobble([[hash(4, i) * 1300 - 100, 1300 + hash(5, i) * 700], [hash(4, i) * 1300 + 40, 1294 + hash(5, i) * 700], [hash(4, i) * 1300 + 86, 1310 + hash(5, i) * 700]], 8, i, 20)); ctx.fill(); } ctx.restore();
      for (let i = 0; i < 16; i++) T2.pebble(ctx, hash(7, i) * 1200 - 60, 1330 + hash(8, i) * 560, 6 + 12 * hash(9, i), 70 + i, '#B09A78');
      T2.grassBand(ctx, -300, 1400, () => 1252, 22, 5, '#7E9446', 0, 0.35);
      ctx.beginPath(); ctx.moveTo(250, 1250); ctx.lineTo(300, 1540); ctx.lineTo(780, 1540); ctx.lineTo(830, 1250); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, 1250, 1540, [[0, '#2E2118'], [1, '#3F2D20']]); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.stroke();
      for (let i = 0; i < 5; i++) T2.stone(ctx, 304 + i * 100 + (i % 2) * 6, 1450, 98, 88, { col: i % 2 ? '#BFB296' : '#CDBFA3', seed: 90 + i, lw: 4 });
      // tripod crane lowering THE first stone into the trench
      const A = [540, 800]; for (const bx of [380, 700]) ln(ctx, [[bx, 1250], A], 14, WOOD_D), ln(ctx, [[bx - 3, 1250], [A[0] - 3, A[1]]], 6, T2.hi(WOOD, 0.3));
      ln(ctx, [[540, 1250], A], 10, WOOD_D);
      const by = lerp(900, 1362, ease3(lt / tLand));
      ln(ctx, [A, [540, by - 50]], 6, '#6a5238');
      blockAt(ctx, 540, by, 150, 120, 31, '#E0D2B2');
      dust(ctx, 540, 1456, t, S.stamp1163 + 0.1, 1.5, 3);
      // the bishop blesses it, helpers watch and react
      bishop(ctx, 930, 1250, 0.9, t, { hands: (tt) => [[-70, -190], [90 + 10 * Math.sin(tt * 3), -330]], face: lt > tLand ? 'smile' : 'neutral' });
      worker(ctx, 330, 1250, 0.8, { t, i: 3, col: '#8C6B47', face: lt > tLand - 0.3 ? 'wow' : 'neutral', look: 0.6 });
      KM(ctx, { x: 130, y: 1250, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.8) / 0.4), flip: false });
      ctx.restore();
      label(ctx, '1163', 540, 470, { size: 96, t, t0: S.stamp1163, red: true, rot: -0.04 });
    }
    if (lt >= cut) {
      const v = clamp((lt - cut) / (d - cut)); ctx.save(); ctx.globalAlpha = sm(cut, cut + 0.35, lt);
      T2.setLight(LDAY); const u = 0.08 + eio(v) * 3.2, nk = nightK(u); skyCycle(ctx, u); if (nk > 0.2) starsAt(ctx, nk, t);
      cam(ctx, { x: 540, y: 1060, z: 1.0 }, () => { parisFar(ctx, 1450, 0.7, 4, -400, 1500, 1.3); }, 0.3);
      groundG(ctx, 1560, GRASS_C, 3);
      const prog = 0.02 + 0.98 * eio(v);
      facade(ctx, 540, 1560, 1.35, { prog, t, dim: 0.55 * nk, glow: 0.5 * nk });
      scaffold(ctx, 130, 950, 1560, prog * 770 + 30, { a: 1 - sm(0.86, 0.98, v), t });
      KM(ctx, { x: 170, y: 1700, t, pose: 'point', flip: false });
      // the calendar
      const yr = Math.round(lerp(1163, 1345, eio(v)));
      ctx.save(); ctx.font = '800 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(String(yr), 540, 345); ctx.fillStyle = '#FFE9B0'; ctx.fillText(String(yr), 540, 345); ctx.restore();
      ctx.restore();
      label(ctx, 'ABOUT 180 YEARS', 540, 560, { size: 64, t, t0: S.stamp180 - 0.1, red: true, rot: 0.03 });
    }
  };

  // ---------- 3: wooden scaffolding, ropes, treadwheel cranes ----------
  SH.tools = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#9CC6E8'], [1, '#F4E8D0']]); bgClouds(ctx, t);
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.07, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1480, 0.7, 9, -300, 1500), 0.3);
    cam(ctx, c, () => {
      groundG(ctx, 1560, GRASS_C, 5);
      // the half-built tower behind its scaffold
      masonry(ctx, 700, 960, 460, 640, '#CDBFA3', 21, { course: 34 });
      for (let i = 0; i < 6; i++) T2.stone(ctx, 700 + i * 80 + hash(2, i) * 20, 930, 70, 36, { col: '#CDBFA3', seed: 30 + i, lw: 3 });
      scaffold(ctx, 660, 1160, 1560, 700, { t });
      // frame + platform for the wheel
      for (const px of [200, 640]) { ln(ctx, [[px, 1560], [px, 680]], 22, WOOD_D); ln(ctx, [[px - 5, 1560], [px - 5, 680]], 9, T2.hi(WOOD, 0.3)); }
      ln(ctx, [[180, 1140], [660, 1140]], 24, WOOD_D); ln(ctx, [[190, 1560], [640, 1140]], 14, WOOD); ln(ctx, [[640, 1560], [200, 1140]], 14, WOOD);
      ln(ctx, [[170, 690], [940, 700]], 22, WOOD_D); ln(ctx, [[640, 920], [900, 706]], 16, WOOD_D);
      treadwheel(ctx, 420, 930, 190, t, -lt * 0.9);
      // the rope: drum -> pulley at the boom tip -> the stone that rises one step per beat
      const hoist = eio(lt / d), by = lerp(1500, 930, hoist) - 28 * Math.abs(Math.sin(lt * Math.PI));
      ell(ctx, 900, 724, 30, 30, WOOD, 6); ell(ctx, 900, 724, 8, 8, OL);
      ln(ctx, [[420, 892], [884, 700]], 6, '#6a5238'); ln(ctx, [[900, 754], [900, by - 54]], 6, '#6a5238');
      blockAt(ctx, 900, by, 130, 104, 41, '#E0D2B2');
      for (const h of S.craneHits) if (t >= h && t < h + 0.5) chips(ctx, 420, 1150, t, h, 0.9, 5);
      KM(ctx, { x: 120, y: 1700, t, pose: lt > 1.6 ? 'point' : 'down', flip: false });
    });
    label(ctx, 'WOOD SCAFFOLDING', 540, 470, { size: 56, t, t0: S.scaffT, rot: -0.03 });
    label(ctx, 'TREADWHEEL CRANE', 540, 600, { size: 56, t, t0: S.wheelT, red: true, rot: 0.03 });
  };

  // ---------- 4: stone by boat on the Seine, then oxen ----------
  SH.boat = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#B6D4EC'], [1, '#F6E8D0']]); bgClouds(ctx, t);
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.05, eio(lt / d)) };
    cam(ctx, c, () => { parisFar(ctx, 1200, 0.75, 12, -300, 1500, 1.1); facade(ctx, 840, 1215, 0.42, { prog: 0.55, t }); scaffold(ctx, 660, 1020, 1215, 150); }, 0.3);
    cam(ctx, c, () => {
      river(ctx, 1210, 1470, t);
      boat(ctx, lerp(40, 470, ease3(lt / d)), 1400, 0.72, t);
      groundG(ctx, 1470, GRASS_C, 6);
      const xo = lerp(30, 300, lt / d), yo = 1650;
      // sledge with a block, a rope to the yoke, two oxen
      const sx = xo - 120, sled = [[sx - 150, yo - 6], [sx + 150, yo - 6]];
      ln(ctx, [[sx - 160, yo - 4], [sx + 170, yo - 4]], 14, WOOD_D); blockAt(ctx, sx, yo - 80, 230, 150, 51, '#E0D2B2');
      ln(ctx, [[sx + 170, yo - 24], [xo + 190, yo - 160]], 6, '#6a5238');
      ox(ctx, xo + 60, yo - 20, 0.6, t, { col: '#7A5236', step: 1 }); ox(ctx, xo + 200, yo + 6, 0.64, t + 0.5, { col: '#8A5E3C', step: 1 });
      ln(ctx, [[xo + 50, yo - 170], [xo + 330, yo - 150]], 11, WOOD_D);
      for (const h of S.dragHits) if (t >= h && t < h + 0.6) dust(ctx, sx - 160, yo, t, h, 0.8, 3);
      KM(ctx, { x: xo + 640, y: yo + 150, t, step: 1, pose: 'down', flip: true });
    });
    label(ctx, 'BY BOAT', 540, 470, { size: 70, t, t0: S.boatT, rot: -0.03 });
    label(ctx, 'THEN OXEN', 540, 600, { size: 62, t, t0: S.oxenT, red: true, rot: 0.03 });
  };

  // ---------- 5: the pointed arch ----------
  SH.arch = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#A9CBE8'], [1, '#F2E6CE']]); bgClouds(ctx, t);
    const tP = S.pointedT - S.shot('arch').t0, c = { x: 540, y: 1000, z: 1.0 };
    cam(ctx, c, () => parisFar(ctx, 1450, 0.7, 5, -300, 1500), 0.3);
    groundG(ctx, 1500, GRASS_C, 8);
    const ys = 1010, Ax = 300, Bx = 780, R = 480, N = 7;
    masonry(ctx, 226, ys, 76, 1500 - ys, '#CDBFA3', 61, { course: 36 }); masonry(ctx, 778, ys, 76, 1500 - ys, '#C2B496', 62, { course: 36 });
    // the flat beam: everything pushes straight down
    const gone = sm(tP - 0.1, tP + 0.5, lt);
    if (gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; ctx.translate(0, -gone * 380); masonry(ctx, 226, ys - 80, 628, 80, '#B8A98C', 63, { course: 40 }); ctx.restore(); }
    if (lt < tP + 0.2) arrow(ctx, 540, ys - 360, 540, ys - 100, '#E8442E', 16, 1 - gone);
    // voussoirs drop in one by one: left half is an arc around B, right half an arc around A
    const P = (cx, r, th) => [cx + r * Math.cos(th), ys + r * Math.sin(th)];
    for (const side of [0, 1]) for (let j = 0; j < N; j++) {
      const k = side ? 2 * j + 1 : 2 * j, a = clamp((lt - tP - 0.15 - k * 0.07) / 0.3); if (a <= 0) continue;
      const th = (q) => (side ? -(q / N) * Math.PI / 3 : Math.PI + (q / N) * Math.PI / 3), cx = side ? Ax : Bx;
      const quad = [P(cx, R, th(j)), P(cx, R + 74, th(j)), P(cx, R + 74, th(j + 1)), P(cx, R, th(j + 1))].map((p) => [p[0], p[1] - (1 - ease3(a)) * 260]);
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 2.5); T2.roundPoly(ctx, quad, 5, 80 + k); ctx.fillStyle = T2.litGrad(ctx, quad[0][0] - 40, quad[0][1] - 40, 120, 120, j % 2 ? '#D4C7AA' : '#C2B496', { k1: 0.25, k2: 0.35 }); ctx.fill(); T2.stroke(ctx, 4, T2.ink('#CDBFA3')); ctx.restore();
    }
    // the force: down the legs, then pushing OUT at the feet
    const tD = S.downT - S.shot('arch').t0, tSd = S.sidewaysT - S.shot('arch').t0;
    if (lt > tD) { const a = clamp((lt - tD) / 0.3); arrow(ctx, 265, ys + 30, 265, ys + 300, '#E8442E', 14, a); arrow(ctx, 815, ys + 30, 815, ys + 300, '#E8442E', 14, a); }
    if (lt > tSd) { const a = clamp((lt - tSd) / 0.3), w = 26 * Math.sin(lt * 9); arrow(ctx, 215, ys + 20, 80 - w, ys + 20, '#FFC83A', 14, a); arrow(ctx, 865, ys + 20, 1000 + w, ys + 20, '#FFC83A', 14, a); }
    KM(ctx, { x: 540, y: 1700, t, pose: 'point', flip: false });
    label(ctx, 'POINTED ARCH', 540, 470, { size: 64, t, t0: S.pointedT, rot: -0.03 });
    label(ctx, 'SIDEWAYS PUSH', 540, 590, { size: 60, t, t0: S.sidewaysT, red: true, rot: 0.03 });
  };

  // ---------- 6: ribs carry the vault, the walls are free (seen from inside) ----------
  SH.ribs = (ctx, t, lt, d) => {
    T2.setLight({ dir: [0.1, -0.9], warm: '#FFD7A0', cool: '#2A2040' });
    ctx.fillStyle = '#17121F'; ctx.fillRect(0, 0, W, H);
    const f = 1, VY = 1130, EY = 150;
    const Pj = (X, Y, Z) => [540 + (X * f) / Z, VY - ((Y - EY) * f) / Z];
    const Zs = [0.9, 1.9, 3.1, 4.6, 6.6, 9.2];
    // far end: a glowing window
    glowAt(ctx, 540, Pj(0, 520, 9.2)[1], 300, '255,210,140', 0.9);
    // simpler: half arch as a cubic from the springing point to the apex
    const half = (Z, sx) => { const out = []; for (let i = 0; i <= 14; i++) { const u = i / 14, o = 1 - u; out.push(Pj(sx * (330 * o ** 3 + 330 * 3 * o * o * u + 92 * 3 * o * u * u), 520 * o ** 3 + 705 * 3 * o * o * u + 734 * 3 * o * u * u + 800 * u ** 3, Z)); } return out; };
    const pulse = 0.5 + 0.5 * Math.sin(t * 6), tR = S.ribsT - S.shot('ribs').t0, tV = S.vaultT - S.shot('ribs').t0, tW = S.wallsT - S.shot('ribs').t0;
    const ribCol = lt > tR ? T2.mix('#CDBFA3', '#FFD27A', (lt < tR + 1.2 ? pulse : 0.15)) : '#CDBFA3';
    // draw bays back to front
    for (let i = Zs.length - 2; i >= 0; i--) {
      const z0 = Zs[i], z1 = Zs[i + 1];
      // side walls with a coloured lancet window each
      for (const sx of [-1, 1]) {
        const w0 = Pj(sx * 330, 0, z0), w1 = Pj(sx * 330, 520, z0), v0 = Pj(sx * 330, 0, z1), v1 = Pj(sx * 330, 520, z1);
        ctx.beginPath(); ctx.moveTo(...w0); ctx.lineTo(...w1); ctx.lineTo(...v1); ctx.lineTo(...v0); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, v1[1], w0[1], [[0, '#4A3E58'], [1, '#2A2236']]); ctx.fill();
        const free = lt > tW ? sm(tW, tW + 0.5, lt) : 0;
        const zm = (z0 + z1) / 2, a0 = Pj(sx * 330, 120, zm), a1 = Pj(sx * 330, 480, zm), zw = (z1 - z0) * 0.3;
        const q = [Pj(sx * 330, 130, zm - zw), Pj(sx * 330, 130, zm + zw), Pj(sx * 330, 440, zm + zw * 0.5), Pj(sx * 330, 440, zm - zw * 0.5)];
        ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.lineTo(...q[2]); ctx.lineTo(...q[3]); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, q[2][1], q[0][1], [[0, T2.mix('#4B6FC8', '#FFF3C4', free)], [1, T2.mix('#B45A8A', '#FFE0A0', free)]]); ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 3; ctx.stroke();
      }
      // vault web between two ribs: warm stone, brighter when 'the vault' is named
      const A = half(z0, -1), B2 = half(z0, 1), A1 = half(z1, -1), B1 = half(z1, 1);
      ctx.beginPath(); ctx.moveTo(...A[0]); for (const p of A) ctx.lineTo(...p); for (const p of B2.slice().reverse()) ctx.lineTo(...p); for (const p of B1) ctx.lineTo(...p); for (const p of A1.slice().reverse()) ctx.lineTo(...p); ctx.closePath();
      ctx.fillStyle = T2.vGrad(ctx, A1[14][1], A[0][1], [[0, T2.mix('#8E8168', '#E8D4A0', lt > tV ? 0.5 : 0)], [1, '#4E4258']]); ctx.fill();
      // diagonal ribs: an X across the bay, meeting at a boss in the middle
      for (const [za, zb] of [[z0, z1], [z1, z0]]) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(Pj(-330 + 660 * u, 520 + 280 * Math.pow(Math.sin(Math.PI * u), 0.8), za + (zb - za) * u)); } ln(ctx, pts, 11 / z0, '#1a1420'); ln(ctx, pts, 7 / z0, ribCol); }
    }
    for (const z of Zs) { for (const sx of [-1, 1]) { const h = half(z, sx); ln(ctx, h, 15 / z, '#1a1420'); ln(ctx, h, 10 / z, ribCol); const a = Pj(sx * 330, 0, z), b = Pj(sx * 330, 520, z); ln(ctx, [a, b], 22 / z, '#1a1420'); ln(ctx, [a, b], 15 / z, T2.hi('#CDBFA3', 0.2)); } }
    // floor with stone slabs running to the vanishing point, light pools from the windows
    { const fl = [Pj(-330, 0, 9.2), Pj(330, 0, 9.2), Pj(330, 0, 0.18), Pj(-330, 0, 0.18)];
      ctx.save(); ctx.beginPath(); fl.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, fl[0][1], 1920, [[0, '#8A7A66'], [1, '#4A3E38']]); ctx.fill(); ctx.clip();
      for (const z of [0.3, 0.5, 0.7, 0.9, 1.4, 1.9, 2.5, 3.1, 3.8, 4.6, 5.6, 6.6, 9.2]) ln(ctx, [Pj(-900, 0, z), Pj(900, 0, z)], 3, 'rgba(20,14,20,0.45)');
      for (let k = -4; k <= 4; k++) ln(ctx, [Pj(k * 85, 0, 0.18), Pj(k * 85, 0, 9.2)], 3, 'rgba(20,14,20,0.4)');
      ctx.restore(); }
    const hand = lt > tV ? 'point' : 'down';
    KM(ctx, { x: 300, y: 1850, t, pose: hand, flip: false });
    label(ctx, 'RIBS', 540, 470, { size: 74, t, t0: S.ribsT, rot: -0.03 });
    label(ctx, 'THE VAULT', 540, 590, { size: 64, t, t0: S.vaultT, red: true, rot: 0.03 });
    label(ctx, 'WALLS ARE FREE', 540, 720, { size: 56, t, t0: S.wallsT, rot: -0.02 });
  };

  // ---------- 7: flying buttresses catch the sideways push ----------
  SH.buttress = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#B6D4EC'], [1, '#F6E8D0']]); bgClouds(ctx, t);
    const tB = S.buttT - S.shot('buttress').t0, done = sm(tB + 0.9, tB + 1.7, lt);
    const lean = 46 * (1 - done) * sm(0.3, 1.6, lt);
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.06, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1450, 0.7, 14, -300, 1500), 0.3);
    cam(ctx, c, () => {
      groundG(ctx, 1560, GRASS_C, 9);
      // the nave in section: two thin walls, a pointed vault inside, a timber roof on top
      const Lw = 60, Rw = 540;
      ctx.beginPath(); ctx.moveTo(Lw, 800); ctx.lineTo(300, 500); ctx.lineTo(Rw + 10, 800); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, Lw, 500, 500, 300, '#B7855A', { k1: 0.25, k2: 0.4 }); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.stroke();
      for (let i = 0; i < 4; i++) ln(ctx, [[110 + i * 100, 800], [300, 520 + i * 24]], 5, WOOD_D);
      // interior (dark) with the vault arch
      ctx.beginPath(); ctx.rect(130, 800, 340, 760); ctx.fillStyle = T2.vGrad(ctx, 800, 1560, [[0, '#2B2336'], [1, '#463A52']]); ctx.fill();
      ctx.beginPath(); ctx.moveTo(130, 1000); ctx.bezierCurveTo(130, 880, 250, 760, 300, 700); ctx.bezierCurveTo(350, 760, 470, 880, 470, 1000); ctx.lineTo(470, 800); ctx.lineTo(130, 800); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, 130, 700, 340, 300, '#CDBFA3'); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.stroke();
      // walls (the right one leans out until the buttress arrives)
      const wallL = (x0, x1, lx) => { ctx.beginPath(); ctx.moveTo(x0, 1560); ctx.lineTo(x1, 1560); ctx.lineTo(x1 + lx, 800); ctx.lineTo(x0 + lx, 800); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, x0, 800, x1 - x0, 760, '#CDBFA3', { k1: 0.2, k2: 0.3 }); ctx.fill(); ctx.strokeStyle = T2.ink('#CDBFA3'); ctx.lineWidth = 5; ctx.stroke(); };
      wallL(60, 130, 0); wallL(470, 540, lean);
      if (lean > 8) { ln(ctx, [[520 + lean * 0.6, 880], [500 + lean * 0.6, 960], [524 + lean * 0.6, 1030]], 4, '#2a2030'); }
      // the pier outside, with a pinnacle
      masonry(ctx, 850, 800, 90, 760, '#C2B496', 71, { course: 36 }); poly(ctx, [[842, 800], [895, 690], [948, 800]], '#CDBFA3', 5);
      // buttress stones
      const pts = buttressStones(ctx, [540 + lean * 0.9, 900], [850, 1010], 9, S.buttT - S.shot('buttress').t0 + S.shot('buttress').t0, t);
      // forces
      const push = clamp((lt - 1.0) / 0.3);
      if (done < 1) arrow(ctx, 380, 900, 560 + lean, 900, '#E8442E', 16, push * (1 - done * 0.6));
      if (done > 0) { const a = clamp((lt - tB - 1.4) / 0.3); arrow(ctx, 560, 880, 800, 960, '#3F8CE8', 15, a); arrow(ctx, 895, 1040, 895, 1380, '#3F8CE8', 15, a); }
      KM(ctx, { x: 700, y: 1590, t, pose: lt > tB + 1 ? 'point' : 'pointlow', flip: false });
    });
    label(ctx, 'THE PUSH', 540, 470, { size: 66, t, t0: S.shot('buttress').t0 + 1.0, rot: -0.03 });
    label(ctx, 'FLYING BUTTRESS', 540, 600, { size: 60, t, t0: S.buttT, red: true, rot: 0.03 });
  };

  // ---------- 8: thin walls, huge coloured windows ----------
  SH.glass = (ctx, t, lt, d) => {
    T2.setLight({ dir: [0.2, -0.9], warm: '#FFE9B8', cool: '#2A2040' });
    ctx.fillStyle = '#251C30'; ctx.fillRect(0, 0, W, H);
    const w1 = sm(S.windowsT - S.shot('glass').t0, S.windowsT - S.shot('glass').t0 + 0.5, lt), w2 = sm(S.windowsT - S.shot('glass').t0 + 0.1, S.windowsT - S.shot('glass').t0 + 1.1, lt);
    masonry(ctx, 0, 220, 1080, 1340, '#7A6C60', 81, { course: 44, dark: 0.35 });
    const cols = ['#C8372D', '#3F6FD0', '#E8B83A', '#3FA06A', '#7A3FA0', '#E87A2A'];
    const wins = [[190, 150], [540, 170], [890, 150]];
    // light shafts on the floor
    wins.forEach(([wx, ww], i) => { if (w2 > 0) { const col = [[232, 80, 60], [90, 130, 240], [250, 200, 70]][i]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(wx, 800, wx + 160, 1700); g.addColorStop(0, `rgba(${col},${0.26 * w2})`); g.addColorStop(1, `rgba(${col},${0.05 * w2})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx - ww / 2, 860); ctx.lineTo(wx + ww / 2, 860); ctx.lineTo(wx + ww / 2 + 330, 1700); ctx.lineTo(wx - ww / 2 + 330, 1700); ctx.closePath(); ctx.fill(); ctx.restore(); } });
    wins.forEach(([wx, ww], i) => {
      ctx.save(); ctx.beginPath(); archP(ctx, wx, 1380, ww, 1000); ctx.clip();
      ctx.fillStyle = T2.vGrad(ctx, 380, 1380, [[0, '#F6F0DC'], [1, '#FFE9B8']]); ctx.globalAlpha = w1; ctx.fillRect(wx - ww, 380, ww * 2, 1000); ctx.globalAlpha = 1;
      if (w2 > 0) { const n = 14; for (let r = 0; r < n; r++) for (let c2 = 0; c2 < 4; c2++) { const cw = ww / 4, ch = 1000 / n, rr = hash(i + 3, r, c2); ctx.globalAlpha = w2 * clamp((w2 * 1.6 - r / n * 0.6)); ctx.fillStyle = T2.mix(cols[Math.floor(rr * 6)], '#ffffff', 0.12 + 0.2 * Math.sin(t * 1.5 + r + c2)); ctx.fillRect(wx - ww / 2 + c2 * cw, 380 + r * ch, cw + 1, ch + 1); } ctx.globalAlpha = 1;
        ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 4; for (let r = 0; r <= 14; r++) { ctx.beginPath(); ctx.moveTo(wx - ww / 2, 380 + r * (1000 / 14)); ctx.lineTo(wx + ww / 2, 380 + r * (1000 / 14)); ctx.stroke(); } for (let q = 0; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(wx - ww / 2 + q * ww / 4, 380); ctx.lineTo(wx - ww / 2 + q * ww / 4, 1380); ctx.stroke(); } }
      ctx.restore(); ctx.beginPath(); archP(ctx, wx, 1380, ww, 1000); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 7; ctx.stroke();
    });
    // floor
    ctx.fillStyle = T2.vGrad(ctx, 1560, 1920, [[0, '#6A5A52'], [1, '#3A2E30']]); ctx.fillRect(0, 1560, 1080, 360); ln(ctx, [[0, 1560], [1080, 1560]], 6, '#1a1420');
    KM(ctx, { x: 640, y: 1800, t, pose: 'point', flip: false });
    if (w2 > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 * w2; ctx.fillStyle = '#7A9AF0'; ctx.fillRect(0, 1250, 1080, 600); ctx.restore(); }
    label(ctx, 'THIN WALLS', 540, 470, { size: 66, t, t0: S.thinT, rot: -0.03 });
    label(ctx, 'COLORED GLASS', 540, 600, { size: 60, t, t0: S.glassT, red: true, rot: 0.03 });
  };

  // ---------- 9: a forest of oak becomes the roof ----------
  SH.forest = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    const tBeams = S.stamp1300 - S.shot('forest').t0 + 0.9, sw = sm(tBeams, tBeams + 0.4, lt);
    if (sw < 1) {
      skyFill(ctx, [[0, '#9CC6E8'], [1, '#F4E8D0']]); bgClouds(ctx, t);
      T2.range(ctx, 33, 1180, 160, '#7FA07A', { depth: 0.6, lw: 2.5, f: 1 / 340 });
      groundG(ctx, 1380, [[0, '#8CA85A'], [0.5, '#6E8C46'], [1, '#4A6232']], 15, '#5E7E3A', 0.4);
      const tFell = S.stamp1300 - S.shot('forest').t0 + 0.1;
      const trees = []; for (let i = 0; i < 26; i++) trees.push({ x: -40 + hash(9, i) * 1160, y: 1400 + hash(9, i, 2) * 440, s: 0.6 + 0.8 * (hash(9, i, 2)), i });
      trees.sort((a, b) => a.y - b.y);
      trees.forEach((tr) => {
        const fall = clamp((lt - tFell - tr.i * 0.07) / 0.55), ang = ease3(fall) * (tr.i % 2 ? 1.45 : -1.45);
        ctx.save(); ctx.translate(tr.x, tr.y); ctx.scale(tr.s, tr.s); T2.cast(ctx, -50, 0, 120, 120, 0.25); ctx.rotate(ang);
        ln(ctx, [[0, 0], [0, -250]], 38, '#4A3220'); ln(ctx, [[-6, 0], [-6, -240]], 14, '#8A6038');
        T2.clump(ctx, 0, -300, 150, 400 + tr.i, '#4F7A3A', 0.0); T2.clump(ctx, -60, -250, 90, 500 + tr.i, '#5E8A44', 0.1); T2.clump(ctx, 66, -260, 90, 600 + tr.i, '#44703A', 0.0);
        ctx.restore();
      });
      // woodcutters chop the front trees
      for (const [wx, ii] of [[200, 1], [880, 4]]) worker(ctx, wx, 1830, 0.55, { t: t + ii, i: ii, col: ii % 2 ? '#8C6B47' : '#7A6A55', hands: (tt) => [[-60, -190], [50 + 20 * Math.sin(tt * 6), -300 + 40 * Math.cos(tt * 6)]], flip: ii > 2 });
      KM(ctx, { x: 540, y: 1840, t, pose: 'point', flip: false });
      label(ctx, '1,300 OAKS', 540, 470, { size: 74, t, t0: S.stamp1300, red: true, rot: -0.03 });
    }
    if (sw > 0) {
      ctx.save(); ctx.globalAlpha = sw; skyFill(ctx, [[0, '#8FB8E6'], [1, '#F4E8D0']]); bgClouds(ctx, t);
      // a timber roof frame: three trusses in a row, each built from many oak beams, sitting on the stone vault
      const bt = lt - tBeams - 0.1;
      masonry(ctx, 60, 1400, 960, 520, '#B8A98C', 91, { course: 40, dark: 0.1 });
      let n = 0;
      for (const [off, sc2, a] of [[-150, 0.72, 0.8], [0, 0.86, 0.9], [150, 1, 1]]) {
        const bx = 540 + off, by = 1400 - off * -0.0;
        const beam = (p, q, w) => { const k = clamp((bt - n * 0.04) / 0.15); n++; if (k <= 0) return; const e = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; ctx.save(); ctx.globalAlpha = a; ln(ctx, [p, e], w * sc2 + 6, OL); ln(ctx, [p, e], w * sc2, T2.mix('#B98A55', '#8A5A33', 0.4 + 0.3 * hash(3, n))); ln(ctx, [[p[0], p[1] - 2], [e[0], e[1] - 2]], w * sc2 * 0.35, T2.hi('#C99A5C', 0.3)); ctx.restore(); };
        const X = (x) => bx + x * sc2, Y = (y) => by - y * sc2;
        beam([X(-440), Y(0)], [X(440), Y(0)], 22);
        beam([X(-440), Y(0)], [X(0), Y(520)], 22); beam([X(440), Y(0)], [X(0), Y(520)], 22);
        beam([X(0), Y(0)], [X(0), Y(520)], 16);
        beam([X(-300), Y(0)], [X(-100), Y(350)], 12); beam([X(300), Y(0)], [X(100), Y(350)], 12);
        beam([X(-220), Y(180)], [X(220), Y(180)], 12); beam([X(-150), Y(270)], [X(150), Y(270)], 12);
        beam([X(-440), Y(0)], [X(-220), Y(180)], 11); beam([X(440), Y(0)], [X(220), Y(180)], 11);
      }
      KM(ctx, { x: 150, y: 1760, t, pose: 'point', flip: false });
      ctx.restore();
      label(ctx, 'OAK BEAMS', 540, 470, { size: 70, t, t0: S.beamsT - 0.15, rot: -0.03 });
    }
  };

  // ---------- 10: gargoyles are rain spouts ----------
  SH.gargoyle = (ctx, t, lt, d) => {
    T2.setLight({ dir: [-0.5, -0.8], warm: '#E8E4EC', cool: '#2A3050', haze: '#9AA6C0' });
    skyFill(ctx, [[0, '#6A7894'], [1, '#B8C2D2']]);
    for (const [x, y, s, sd] of [[200, 330, 1.3, 3], [760, 280, 1.5, 8], [980, 520, 0.9, 13]]) T2.cloud(ctx, x + t * 8 * s, y, s, sd, { top: '#B8C0D2', bottom: '#5A6682' });
    cam(ctx, { x: 540, y: 1000, z: 1 }, () => parisFar(ctx, 1450, 0.8, 21, -300, 1500), 0.3);
    groundG(ctx, 1560, [[0, '#8E9A78'], [0.5, '#6E7A5C'], [1, '#4A5444']], 17, '#5E7050');
    // the wall with the gargoyle sticking out of it at the roof gutter
    masonry(ctx, -40, 240, 400, 1330, '#B8AD98', 101, { course: 40, dark: 0.15 });
    ctx.fillStyle = '#9A8E78'; ctx.fillRect(-40, 232, 440, 22); ln(ctx, [[-40, 232], [440, 232]], 6, OL);
    const gx = 360, gy = 740, gs = 0.95, tS = S.spoutT - S.shot('gargoyle').t0;
    ctx.save(); ctx.translate(gx, gy); ctx.scale(gs, gs);
    // body, wing, head with horns and open mouth (all stone)
    const gcol = '#A89E88';
    T2.roundPoly(ctx, [[-20, -90], [120, -118], [240, -84], [296, -24], [300, 50], [250, 78], [170, 54], [90, 76], [-20, 60]], 26, 7); ctx.fillStyle = T2.litGrad(ctx, -20, -118, 320, 190, gcol, { k1: 0.3, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6, T2.ink(gcol));
    T2.roundPoly(ctx, [[40, -100], [110, -190], [190, -150], [150, -90]], 10, 8); ctx.fillStyle = T2.litGrad(ctx, 40, -190, 150, 100, '#9A907A'); ctx.fill(); T2.stroke(ctx, 5, T2.ink(gcol));
    T2.roundPoly(ctx, [[250, -70], [340, -50], [400, 10], [392, 44], [300, 36]], 14, 9); ctx.fillStyle = T2.litGrad(ctx, 250, -70, 150, 110, gcol, { k1: 0.3, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6, T2.ink(gcol));
    ctx.beginPath(); ctx.moveTo(330, 30); ctx.lineTo(420, 30); ctx.lineTo(400, 64); ctx.lineTo(330, 70); ctx.closePath(); ctx.fillStyle = '#2A2030'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.stroke();
    T2.roundPoly(ctx, [[300, 52], [398, 52], [424, 84], [380, 98], [310, 82]], 10, 11); ctx.fillStyle = T2.litGrad(ctx, 300, 50, 120, 50, gcol); ctx.fill(); T2.stroke(ctx, 5, T2.ink(gcol));
    for (const fx of [348, 372, 396]) poly(ctx, [[fx, 36], [fx + 10, 36], [fx + 5, 54]], '#F4EEDC', 2);
    poly(ctx, [[280, -66], [300, -140], [330, -64]], '#8A7E68', 5); poly(ctx, [[338, -56], [372, -124], [388, -44]], '#8A7E68', 5);
    ell(ctx, 330, -10, 12, 9, '#F4EEDC', 3); ell(ctx, 334, -8, 4.5, 4.5, OL); ln(ctx, [[306, -26], [352, -18]], 7, '#6A6050');
    ln(ctx, [[0, 60], [-60, 90]], 20, gcol);
    ctx.restore();
    // rain, then the spout: a real parabola, travelling droplets, a splash far from the wall
    for (let i = 0; i < 90; i++) { const x = ((hash(51, i) * 1300 + t * 260) % 1300) - 100, y = ((hash(52, i) * 1900 + t * 1500 * (0.8 + 0.4 * hash(53, i))) % 1900); ln(ctx, [[x, y], [x - 16, y + 52]], 2.4, 'rgba(210,225,245,0.55)'); }
    const mx = gx + 400 * gs, my = gy + 54 * gs, vx = 255, g = 1500, tg = Math.sqrt((2 * (1556 - my)) / g);
    if (lt > tS) {
      const a = clamp((lt - tS) / 0.35), arc = (tt) => [mx + vx * tt, my + 40 * tt + 0.5 * g * tt * tt];
      ctx.save(); ctx.lineCap = 'round'; const pts = []; for (let k = 0; k <= 40; k++) pts.push(arc((k / 40) * tg * a));
      ln(ctx, pts, 22, 'rgba(80,130,190,0.9)'); ln(ctx, pts, 12, '#A8D4F2'); ctx.setLineDash([12, 26]); ctx.lineDashOffset = -t * 260; ln(ctx, pts, 5, '#FFFFFF'); ctx.setLineDash([]);
      const ex = arc(tg)[0]; if (a >= 1) { for (let i = 0; i < 10; i++) { const ph = (t * 2 + i * 0.1) % 1; ctx.fillStyle = 'rgba(190,220,245,0.8)'; ctx.beginPath(); ctx.arc(ex + (i - 5) * 11 * ph, 1556 - 90 * ph * (1 - ph) * 3, 6 * (1 - ph) + 2, 0, 7); ctx.fill(); } ell(ctx, ex, 1562, 80 + 30 * Math.sin(t * 3), 16, 'rgba(120,170,210,0.65)'); }
      ctx.restore();
    }
    KM(ctx, { x: 190, y: 1690, t, pose: 'point', flip: false });
    label(ctx, 'RAIN SPOUTS', 540, 470, { size: 66, t, t0: S.spoutT, rot: -0.03 });
    label(ctx, 'AWAY FROM THE WALLS', 540, 600, { size: 50, t, t0: S.awayT, red: true, rot: 0.03 });
  };

  // ---------- 11: 69 metres, taller than everything in medieval Paris ----------
  SH.towers = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#8FC0EA'], [1, '#F8E8CC']]); bgClouds(ctx, t);
    const c = { x: 540, y: lerp(1210, 1000, eio(lt / d)), z: lerp(1.0, 1.08, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1500, 0.7, 31, -400, 1500, 1.1), 0.3);
    cam(ctx, c, () => {
      groundG(ctx, 1560, [[0, '#B9A878'], [0.5, '#9C8A60'], [1, '#6E6044']], 19, '#8E9A50', 0.15);
      facade(ctx, 540, 1560, 1.15, { prog: 1, t });
      for (const [x, fl, s] of [[-50, 3, 1], [48, 2, 2], [892, 3, 5], [984, 2, 6]]) house(ctx, x, 1560, 92, fl, s, t);
      // the ruler on the right: red, with ticks every 10 m
      const k = clamp((lt - (S.stamp70 - S.shot('towers').t0 - 0.2)) / 0.5), top = 1560 - 655 * ease3(k);
      if (k > 0) { ln(ctx, [[150, 1560], [150, top]], 10, '#C8372D'); for (let m2 = 0; m2 <= 6; m2++) { const yy = 1560 - m2 * 109; if (yy > top) ln(ctx, [[130, yy], [170, yy]], 5, '#C8372D'); } ln(ctx, [[110, top], [190, top]], 8, '#C8372D'); }
      const bx = 150 + ((t * 40) % 900); for (let i = 0; i < 3; i++) { const px = bx + i * 70, py = 760 + 30 * Math.sin(t * 2 + i); ln(ctx, [[px - 14, py], [px, py - 8 * Math.sin(t * 14 + i)], [px + 14, py]], 3, OL); }
      KM(ctx, { x: lerp(280, 760, lt / d), y: 1850, t, step: 1, pose: 'down', flip: false, s: 0.34 });
    });
    label(ctx, '69 METERS', 540, 470, { size: 74, t, t0: S.stamp70, red: true, rot: -0.03 });
    label(ctx, 'TALLEST IN PARIS', 540, 600, { size: 56, t, t0: S.tallerT, rot: 0.03 });
  };

  // ---------- 12: the fire of 2019 ----------
  SH.fire = (ctx, t, lt, d) => {
    T2.setLight(LNIGHT);
    const tF = S.fireT - S.shot('fire').t0, tSp = S.spireT - S.shot('fire').t0, tH = S.heldT - S.shot('fire').t0;
    const burn = sm(tF - 0.02, tF + 0.8, lt) * (1 - sm(tH + 0.2, tH + 1.6, lt) * 0.8), fall = clamp((lt - tSp) / 1.1);
    skyFill(ctx, [[0, '#0B0E26'], [0.5, T2.mix('#2A2A58', '#8A3A28', burn * 0.7)], [1, T2.mix('#4B4A86', '#E8742A', burn * 0.9)]]); starsAt(ctx, 0.8 * (1 - burn), t);
    const c = { x: lerp(560, 480, eio(lt / d)), y: 1000, z: lerp(1.0, 1.06, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1480, 0.8, 41, -400, 1600, 1.2), 0.3);
    glowAt(ctx, 540, 1000, 900, '255,120,40', 0.55 * burn);
    cam(ctx, c, () => {
      groundG(ctx, 1540, [[0, '#4A3E4C'], [0.5, '#2E2638'], [1, '#1C1624']], 23, '#3A3A48', 0.1);
      const roofGone = sm(tH + 0.6, tH + 1.4, lt);
      sideNd(ctx, 620, 1540, 0.8, { t, roof: roofGone > 0.5 ? 'none' : 'burn', spire: fall < 1.2 ? 1 : 0, fall, lit: burn > 0.2, col: T2.mix('#CDBFA3', '#E89A60', burn * 0.5), spireCol: '#6A6A74' });
      // flames along the roof ridge and at the spire foot; they sink after the vault holds
      const fk = burn * (lt < tH ? 1 : 0.4);
      for (let i = 0; i < 9; i++) { const x = 620 + (-330 + i * 105) * 0.8; fire(ctx, x, 1540 - 330 * 0.8, 1.2 + 0.5 * hash(5, i), t + i * 0.37, fk * (0.7 + 0.5 * hash(6, i))); }
      if (fall < 1) fire(ctx, 620 + 180 * 0.8, 1540 - 420 * 0.8 - 360 * (1 - fall), 1.0, t, burn);
      smoke(ctx, 740, 1160, t, 3, { s: 1.5, rise: 900, n: 9, col: '60,50,60', a: 0.6, rate: 0.22 }); smoke(ctx, 400, 1180, t, 8, { s: 1.2, rise: 800, n: 7, col: '70,60,70', a: 0.5, rate: 0.18 });
      for (let i = 0; i < 40; i++) { const ph = (t * 0.6 + hash(7, i)) % 1, sx = 560 + (hash(7, i, 2) - 0.5) * 700, sy = 1180 - ph * 900; if (burn > 0.1) { ctx.fillStyle = `rgba(255,${160 + 80 * hash(7, i, 3) | 0},60,${(1 - ph) * burn})`; ctx.beginPath(); ctx.arc(sx + Math.sin(t * 3 + i) * 30, sy, 2 + 3 * hash(7, i, 4), 0, 7); ctx.fill(); } }
      // the vault stays: stone ribs stand in the open after the roof is gone
      if (roofGone > 0) { ctx.save(); ctx.globalAlpha = roofGone; for (let i = 0; i < 6; i++) { const bx = 620 + (-300 + i * 150) * 0.8; ctx.beginPath(); archP(ctx, bx, 1540 - 258 * 0.8, 110, 160); ctx.strokeStyle = '#CDBFA3'; ctx.lineWidth = 9; ctx.stroke(); } ctx.restore(); }
      KM(ctx, { x: 90, y: 1840, t, pose: 'down', flip: false, s: 0.3 });
    });
    ctx.save(); ctx.globalAlpha = 0.18 * burn; ctx.fillStyle = '#FF7A2A'; ctx.fillRect(0, 0, W, H); ctx.restore();
    label(ctx, 'APRIL 2019', 540, 470, { size: 66, t, t0: S.fireT, red: true, rot: -0.03 });
    label(ctx, 'THE VAULT HELD', 540, 600, { size: 62, t, t0: S.heldT, rot: 0.03 });
  };

  // ---------- 13: reopened, with a brand new roof ----------
  SH.outro = (ctx, t, lt, d) => {
    T2.setLight(LDAY);
    skyFill(ctx, [[0, '#8FB8E6'], [0.5, '#F2D3A6'], [1, '#FBE8C8']]); glowAt(ctx, 780, 800, 420, '255,230,170', 0.7); bgClouds(ctx, t);
    const c = { x: lerp(480, 560, eio(lt / d)), y: 1000, z: lerp(1.06, 1.0, eio(lt / d)) };
    cam(ctx, c, () => parisFar(ctx, 1480, 0.7, 51, -400, 1600, 1.2), 0.3);
    cam(ctx, c, () => {
      groundG(ctx, 1540, [[0, '#C8B98C'], [0.5, '#A89868'], [1, '#76683E']], 27, '#8E9A50', 0.12);
      sideNd(ctx, 600, 1540, 0.8, { t, roof: 'new', spire: 1, spireCol: '#C99A5C', col: '#D8CBB0' });
      const tR = S.reopenT - S.shot('outro').t0;
      // the crowd on the square: every person different, cheering once the doors reopen
      for (let i = 0; i < 11; i++) { const x = 120 + i * 85 + hash(3, i) * 30, jump = lt > tR ? Math.max(0, Math.sin(t * 7 + i * 1.3)) * 22 : 0; worker(ctx, x, 1640 + (i % 3) * 36 - jump, 0.34, { t: t + i, i: i + 1, col: ['#C8372D', '#3F6FD0', '#E8B83A', '#3FA06A', '#7A3FA0', '#E87A2A'][i % 6], face: lt > tR ? 'laugh' : 'smile', hands: lt > tR ? () => [[-70, -420], [70, -420]] : undefined }); }
      KM(ctx, { x: 960, y: 1850, t, pose: lt > tR ? 'lift' : 'point', flip: true, s: 0.34 });
      // confetti
      if (lt > tR) for (let i = 0; i < 60; i++) { const ph = (t * 0.45 + hash(9, i)) % 1; ctx.save(); ctx.translate(40 + hash(9, i, 2) * 1000, 300 + ph * 1200); ctx.rotate(t * 3 + i); ctx.fillStyle = ['#C8372D', '#3F6FD0', '#E8B83A', '#3FA06A', '#fff'][i % 5]; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
    });
    label(ctx, 'REOPENED 2024', 540, 470, { size: 70, t, t0: S.reopenT, red: true, rot: -0.03 });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Eiffel Tower', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    }
  };

  // ---------- cameras: a hard cut to a close-up on key words ----------
  const W1 = (t) => [t, 1, 540, 1000];
  const ANG = {
    tools: [[S.craneHits[0] || S.scaffT, 1.3, 760, 1150]],
    arch: [[S.sidewaysT - 0.2, 1.3, 540, 1100]],
    buttress: [[S.buttT + 1.4, 1.25, 700, 1150]],
  };
  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1; PUNCH.used = [];
      if (A) {
        const [ta, z0, fx0, fy0] = A, z = z0 * (1 + 0.025 * (t - ta));
        const fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0));
        ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-fx, -fy);
      }
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore(); PUNCH.on = false;
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.15, vignette: 0.25, grain: 0.03 },
  });
})();
