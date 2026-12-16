// THE FILM — Ep 04 "How Stonehenge was built". One shot per sentence of the voiceover (score.js).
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
  // ridge height: smooth deterministic noise
  const ridgeY = (x, seed, base, amp, f = 1 / 420) => base + amp * (0.6 * U.noise1(x * f, seed) + 0.4 * U.noise1(x * f * 2.3, seed + 7));
  function mountains(ctx, seed, base, amp, fill, { x0 = -1600, x1 = 2700, f, lw = 6, hatch } = {}) {
    const pts = []; for (let x = x0; x <= x1; x += 30) pts.push([x, ridgeY(x, seed, base, amp, f)]);
    pts.push([x1, 4000], [x0, 4000]); poly(ctx, pts, fill, lw);
    if (hatch) { ctx.save(); ctx.globalAlpha = 0.18; for (let x = x0; x < x1; x += 90) { const y = ridgeY(x, seed, base, amp, f); ln(ctx, [[x, y + 40], [x + 40, y + 120]], 5, hatch); } ctx.restore(); }
  }
  // a stretch of wall following f(x): body, walkway, crenellations
  function wall(ctx, f, x0, x1, { h = 60, col = '#B9B1A2', dark = '#8E8576', step = 24, lw = 5, bricks = true, crumble = null } = {}) {
    const top = [], bot = [];
    for (let x = x0; x <= x1; x += 12) { const y = f(x); let hh = h; if (crumble) hh = h * crumble(x); top.push([x, y - hh]); bot.push([x, y + h * 0.25]); }
    poly(ctx, [...top, ...bot.reverse()], col, lw);
    if (bricks && h > 30) {
      ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1.5, h / 30);
      for (let r = 1; r < 4; r++) { ctx.beginPath(); for (let x = x0 + 6; x <= x1 - 6; x += 12) { const y = f(x); const hh = crumble ? h * crumble(x) : h; const yy = y - h + (r * h) / 4; if (yy < y - hh) { ctx.moveTo(x + 12, yy); continue; } x === x0 + 6 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
      ctx.restore();
    }
    // walkway: a lighter top surface (people stand in it); crenellations sit on its BACK edge
    const walk = h >= 60 && !crumble;
    const wk = walk ? h * 0.3 : 0;
    if (walk) { const a = [], b = []; for (let x = x0; x <= x1; x += 12) { a.push([x, f(x) - h - wk]); b.push([x, f(x) - h]); } poly(ctx, [...a, ...b.reverse()], '#D6CFBF', lw); }
    if (!crumble) for (let x = x0 + step / 2; x < x1 - step / 2; x += step * 2) { const y = f(x) - h - wk; rect(ctx, x - step / 2, y - h * 0.32, step, h * 0.34, col, lw * 0.8); }
  }
  function tower(ctx, x, y, w, h, { col = '#ADA595', roof = false, lw = 6, door = true, glow = 0, gate = null } = {}) {
    // gate = y of the wall walkway: the wall runs THROUGH the tower, so the walkway enters through an arched doorway at that level
    if (gate != null) door = false;
    shadow(ctx, x, y + 6, w * 0.7, 0.2);
    rect(ctx, x - w / 2, y - h, w, h, col, lw);
    ctx.save(); ctx.globalAlpha = 0.25; for (let r = 1; r < 6; r++) ln(ctx, [[x - w / 2 + 4, y - h + (r * h) / 6], [x + w / 2 - 4, y - h + (r * h) / 6]], Math.max(1.5, w / 90), '#6E6658'); ctx.restore();
    const cw = w / 7; for (let i = 0; i < 4; i++) rect(ctx, x - w / 2 + i * 2 * cw, y - h - cw * 0.8, cw, cw * 0.8, col, lw * 0.8);
    const gH = gate != null ? Math.min((gate - (y - h)) * 0.5, w * 0.62) : 0, gW = gH * 0.56, gTop = gate != null ? gate - gH : 0;
    const winH = gate != null ? Math.min(h * 0.2, (gTop - (y - h)) * 0.42) : h * 0.2, winY = gate != null ? (y - h) + ((gTop - (y - h)) - winH) * 0.5 : y - h * 0.72;
    if (gate != null) {
      ctx.beginPath(); ctx.roundRect(x - gW / 2, gTop, gW, gH, [gW / 2, gW / 2, 0, 0]); ctx.fillStyle = '#2E2A26'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(214,207,191,0.55)'; ctx.fillRect(x - gW / 2, gate - gH * 0.14, gW, gH * 0.14); ctx.restore();
      ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OL; ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.35; ln(ctx, [[x - gW / 2 - gW * 0.18, gTop + gW * 0.5], [x - gW / 2 - gW * 0.18, gate]], Math.max(1.5, lw * 0.5), '#6E6658'); ln(ctx, [[x + gW / 2 + gW * 0.18, gTop + gW * 0.5], [x + gW / 2 + gW * 0.18, gate]], Math.max(1.5, lw * 0.5), '#6E6658'); ctx.restore();
    }
    for (const dx of [-w * 0.22, w * 0.22]) { ctx.beginPath(); ctx.roundRect(x + dx - w * 0.07, winY, w * 0.14, winH, [w * 0.07, w * 0.07, 0, 0]); ctx.fillStyle = glow ? `rgba(255,170,60,${glow})` : '#3B3630'; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OL; ctx.stroke(); }
    if (door) { ctx.beginPath(); ctx.roundRect(x - w * 0.12, y - h * 0.32, w * 0.24, h * 0.32, [w * 0.12, w * 0.12, 0, 0]); ctx.fillStyle = '#3B3630'; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OL; ctx.stroke(); }
    if (roof) { poly(ctx, [[x - w * 0.62, y - h - cw * 0.8], [x + w * 0.62, y - h - cw * 0.8], [x + w * 0.4, y - h - w * 0.38], [x - w * 0.4, y - h - w * 0.38]], '#7A3B2E', lw); }
  }
  // RULE: towers stand on the same base as the wall (wall bottom), never floating or in front of it
  const towerOnWall = (ctx, f, x, wallH, w, h, o = {}) => { const by = Math.max(f(x), f(x - w * 0.6), f(x + w * 0.6)) + wallH * 0.25; return tower(ctx, x, by, w, h + (by - f(x) - wallH * 0.25), Object.assign({ gate: f(x) - wallH - (wallH >= 60 ? wallH * 0.12 : 0) }, o)); };
  // towers stand on a level spot: flatten a wall path around each tower so the walkway meets the gate on both sides
  const flatAt = (f, xs, half, blend = 110) => (x) => { let y = f(x); for (const tx of xs) { const d = Math.abs(x - tx), k = d <= half ? 1 : d >= half + blend ? 0 : 1 - eio((d - half) / blend); y = lerp(y, f(tx), k); } return y; };
  // feet of someone standing on a wall's walkway
  const onWall = (f, x, h) => f(x) - h - h * 0.12;
  function brick(ctx, x, y, s = 1, rot = 0, col = '#B5654A') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rect(ctx, -34 * s, -14 * s, 68 * s, 28 * s, col, 4 * s, 4 * s); ln(ctx, [[-28 * s, -6 * s], [20 * s, -6 * s]], 3 * s, 'rgba(255,255,255,0.25)'); ctx.restore();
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
  const PUNCH = { on: false, base: null };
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
    shadow(ctx, 0, 4, 90, 0.22);
    const walk = o.step ? Math.sin(t * 2 * Math.PI * 1.5 + (o.i || 0)) : 0;
    const bob = o.step ? -Math.abs(walk) * 8 : 0;
    const sit = pose === 'sit' || pose === 'eat';
    // legs
    if (sit) { for (const sx of [-1, 1]) { ln(ctx, [[sx * 18, -110], [60 + sx * 10, -100], [70 + sx * 10, -10]], 11); ell(ctx, 86 + sx * 10, -6, 24, 11, OL); } }
    else for (const sx of [-1, 1]) {
      const sw = walk * sx * 34, lift = o.step ? Math.max(0, walk * sx) * 26 : 0;
      ln(ctx, [[sx * 18, -200 + bob], [sx * 22 + sw * 0.5 + 10, -100 - lift + bob], [sx * 26 + sw, -12 - lift]], 11); ell(ctx, sx * 26 + sw + 14, -8 - lift, 24, 11, OL);
    }
    ctx.translate(0, (sit ? 90 : 0) + bob);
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
    if (o.hands) { const hh = o.hands(t); hl = hh[0]; hr = hh[1]; }
    if (o.behind) o.behind(ctx, hl, hr);
    // body
    ctx.beginPath(); ctx.moveTo(-30, -344); ctx.quadraticCurveTo(-50, -342, -50, -318); ctx.quadraticCurveTo(-50, -250, -66, -176); ctx.quadraticCurveTo(0, -164, 66, -176);
    ctx.quadraticCurveTo(50, -250, 50, -318); ctx.quadraticCurveTo(50, -342, 30, -344); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.25; ln(ctx, [[-20, -200], [-26, -174]], 4); ln(ctx, [[22, -200], [28, -174]], 4); ctx.restore();
    ln(ctx, [[-54, -208], [54, -208]], 8, '#3A2A1E');
    for (const [hx, hy] of [hl, hr]) { const sx = hx < 0 ? -1 : 1; ln(ctx, [[sx * 40, -322], [(sx * 40 + hx) / 2 + sx * 12, (-322 + hy) / 2 + 8], [hx, hy]], 10); ell(ctx, hx, hy, 12, 12, OL); }
    // head (white, like Karim), neutral face
    ln(ctx, [[0, -340], [0, -365]], 10);
    ell(ctx, 0, -410, 56, 56, '#F4F5F8', 6);
    for (const sx of [-1, 1]) { ell(ctx, sx * 19 + 8, -414, 6.5, 10, OL); }
    ln(ctx, [[-6, -386], [22, -386]], 4.5);
    if (o.band) { ctx.save(); ctx.beginPath(); ctx.arc(0, -410, 59, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.moveTo(-70, -452); ctx.quadraticCurveTo(0, -430, 70, -452); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = o.band; ctx.stroke(); ctx.restore(); ell(ctx, 0, -410, 56, 56, null, 6); }
    if (o.hat === true) { poly(ctx, [[-92, -440], [0, -506], [92, -440]], o.hatCol || '#D9B76A', 5); }
    if (o.front) o.front(ctx, hl, hr);
    ctx.restore();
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'stone', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
  // ---------- Stonehenge building blocks ----------
  const STONE = '#A9A598', STONE_D = '#7E7A6E', BLUE = '#7F8E9C', CHALK = '#ECE7D8', TURF = '#7FA05A', GRASS = '#8DB26A';
  // an upright stone in its own space: base centre at (0,0), top at y=-L. tenons: x offsets of knobs on top.
  function stone(ctx, w, L, { col = STONE, seed = 1, lw = 6, tenons = null, rough = 0.5, spots = true } = {}) {
    const j = (i, a) => (hash(seed, i) - 0.5) * a;
    const hw = w / 2, tw = hw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-hw + j(1, 6), 0);
    ctx.quadraticCurveTo(-hw - 6 + j(2, 14) * rough, -L * 0.5, -tw + j(3, 10) * rough, -L + 14);
    ctx.quadraticCurveTo(-tw + 4, -L - 4 + j(4, 8) * rough, 0, -L - 2 + j(5, 8) * rough);
    ctx.quadraticCurveTo(tw - 4, -L - 4 + j(6, 8) * rough, tw + j(7, 10) * rough, -L + 14);
    ctx.quadraticCurveTo(hw + 6 + j(8, 14) * rough, -L * 0.5, hw + j(9, 6), 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-hw, -L, hw, 0); g.addColorStop(0, col); g.addColorStop(1, STONE_D === col ? col : shade(col, 0.8));
    ctx.fillStyle = g; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke(); }
    if (spots) {
      ctx.save(); ctx.clip();
      ctx.globalAlpha = 0.28; for (let i = 0; i < Math.max(3, L / 70); i++) ell(ctx, -hw + hash(seed, i, 2) * w, -hash(seed, i, 3) * L, 8 + hash(seed, i, 4) * 16, 5 + hash(seed, i, 5) * 9, i % 3 ? '#6F6B60' : '#B9C27A');
      ctx.globalAlpha = 0.3; for (let i = 0; i < 2; i++) { const x = -hw * 0.5 + hash(seed, i, 6) * hw; ln(ctx, [[x, -L * (0.2 + 0.3 * i)], [x + 10, -L * (0.3 + 0.3 * i)], [x + 4, -L * (0.42 + 0.3 * i)]], 3, '#55524A'); }
      ctx.restore();
    }
    if (tenons) for (const tx of tenons) rect(ctx, tx - w * 0.13, -L - w * 0.14, w * 0.26, w * 0.16, col, lw * 0.8, w * 0.06);
  }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f)); return `rgb(${c.join(',')})`; }
  // a lying stone (sarsen on the ground / on a sledge): drawn as an upright stone turned on its side. x0..x1 = extent, yb = bottom
  function lying(ctx, x0, x1, yb, h, o = {}) { ctx.save(); ctx.translate(x1, yb - h / 2); ctx.rotate(-Math.PI / 2); stone(ctx, h, x1 - x0, o); ctx.restore(); }
  function lintel(ctx, x0, x1, yb, h, { col = STONE, seed = 3, lw = 6, mortise = null, tongue = 0, groove = 0 } = {}) {
    ctx.beginPath(); ctx.moveTo(x0 + (groove < 0 ? 0 : 0), yb);
    const L = x1 - x0;
    ctx.lineTo(x0 + 6, yb - h + 8); ctx.quadraticCurveTo(x0 + 10, yb - h, x0 + 30, yb - h - 2);
    ctx.quadraticCurveTo(x0 + L / 2, yb - h - 6, x1 - 30, yb - h - 2); ctx.quadraticCurveTo(x1 - 10, yb - h, x1 - 6, yb - h + 8);
    if (tongue) { ctx.lineTo(x1 - 6, yb - h * 0.68); ctx.lineTo(x1 + tongue, yb - h * 0.5); ctx.lineTo(x1 - 6, yb - h * 0.32); }
    ctx.lineTo(x1, yb);
    ctx.quadraticCurveTo(x0 + L / 2, yb + 4, x0, yb);
    if (groove) { ctx.lineTo(x0, yb - h * 0.32); ctx.lineTo(x0 + groove, yb - h * 0.5); ctx.lineTo(x0, yb - h * 0.68); }
    ctx.closePath();
    const g = ctx.createLinearGradient(x0, yb - h, x0, yb); g.addColorStop(0, col); g.addColorStop(1, shade(col, 0.82));
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < L / 60; i++) ell(ctx, x0 + hash(seed, i) * L, yb - hash(seed, i, 2) * h, 9, 5, '#6F6B60'); ctx.restore();
    if (mortise) { ctx.save(); ctx.setLineDash([10, 8]); for (const mx of mortise) { ctx.beginPath(); ctx.roundRect(mx - 26, yb - 34, 52, 34, 10); ctx.lineWidth = 4; ctx.strokeStyle = '#3B3832'; ctx.stroke(); } ctx.restore(); }
  }
  // a rope: dark outline + hemp colour
  function rope(ctx, pts, w = 7) { ln(ctx, pts, w + 5, OL); ln(ctx, pts, w, '#C49A5C'); }
  // antler pick: shaft held through both hands, curved tine at the working end
  function antler(ctx, a, b, back, fwd, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const p0 = [a[0] - ux * back, a[1] - uy * back], p1 = [b[0] + ux * fwd, b[1] + uy * fwd];
    const pts = [p0, [(p0[0] + p1[0]) / 2 + uy * w * 0.6, (p0[1] + p1[1]) / 2 - ux * w * 0.6], p1];
    ln(ctx, pts, w + w * 0.5, OL); ln(ctx, pts, w, '#E6D9BA');
    const tip = [p1[0] - uy * w * 3 + ux * w * 1.5, p1[1] + ux * w * 3 + uy * w * 1.5];
    ln(ctx, [[p1[0] - ux * w, p1[1] - uy * w], tip], w * 1.2, OL); ln(ctx, [[p1[0] - ux * w, p1[1] - uy * w], tip], w * 0.7, '#E6D9BA');
    const kn = [p0[0] + ux * L * 0.3 + uy * w * 2.2, p0[1] + uy * L * 0.3 - ux * w * 2.2];
    ln(ctx, [[p0[0] + ux * L * 0.25, p0[1] + uy * L * 0.25], kn], w * 0.9, OL); ln(ctx, [[p0[0] + ux * L * 0.25, p0[1] + uy * L * 0.25], kn], w * 0.5, '#E6D9BA');
    return p1;
  }
  function chips(ctx, x, y, t, t0, s = 1, seed = 1, col = '242,238,226') {
    const a = t - t0; if (a < 0 || a > 0.6) return;
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI * (0.1 + 0.8 * hash(seed, i)), sp = 260 + hash(seed, i, 2) * 260;
      const xx = x + Math.cos(ang) * sp * a * s, yy = y + Math.sin(ang) * sp * a * s + 700 * a * a * s;
      ctx.fillStyle = `rgba(${col},${1 - a / 0.6})`; ctx.beginPath(); ctx.arc(xx, yy, (6 + hash(seed, i, 3) * 8) * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save(); ctx.globalAlpha = 0.6 * (1 - a / 0.6); ell(ctx, x, y, (30 + 120 * a) * s, (12 + 40 * a) * s, `rgb(${col})`); ctx.restore();
  }
  // wooden sledge: two runners with upturned fronts and cross bars, standing on the ground at yb
  function sledge(ctx, x0, x1, yb, h = 46) {
    for (const dy of [0]) {
      ctx.beginPath(); ctx.moveTo(x0, yb - h); ctx.lineTo(x1 - 40, yb - h); ctx.quadraticCurveTo(x1 + 20, yb - h, x1 + 30, yb - h - 40); ctx.lineTo(x1 + 44, yb - h - 30);
      ctx.quadraticCurveTo(x1 + 30, yb, x1 - 50, yb); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fillStyle = '#8A5A33'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    }
    ctx.save(); ctx.globalAlpha = 0.3; ln(ctx, [[x0 + 10, yb - h * 0.5], [x1 - 40, yb - h * 0.5]], 3, '#3A2414'); ctx.restore();
  }
  // timber rails: two long logs with cross sleepers, lying on the ground
  function rails(ctx, x0, x1, yb) {
    for (let x = x0; x < x1; x += 150) rect(ctx, x, yb - 16, 40, 20, '#7A4E2D', 4, 5);
    rect(ctx, x0, yb - 30, x1 - x0, 22, '#9A6A3E', 5, 10);
    ctx.save(); ctx.globalAlpha = 0.3; ln(ctx, [[x0 + 10, yb - 20], [x1 - 10, yb - 20]], 3, '#3A2414'); ctx.restore();
  }
  function logEnd(ctx, x, y, r) { ell(ctx, x, y, r, r, '#B07A45', 5); ell(ctx, x, y, r * 0.6, r * 0.6, null, 2.5); ell(ctx, x, y, r * 0.25, r * 0.25, '#7A4E2D'); }
  // the stone circle seen from the side, slightly from above. stage: 0 ditch+bank, 1 + bluestones, 2 + sarsen ring, 3 complete. ruin: today's state
  function henge(ctx, cx, cy, s, { stage = 3, ruin = false, dark = 0, fresh = false, gap = 0 } = {}) {
    const col = dark ? shade(STONE, 1 - 0.55 * dark) : STONE, bcol = dark ? shade(BLUE, 1 - 0.55 * dark) : BLUE;
    // bank and ditch around it
    ell(ctx, cx, cy + 6 * s, 600 * s, 170 * s, fresh ? CHALK : (dark ? shade('#A3C27A', 1 - 0.5 * dark) : '#A3C27A'), 4);
    ell(ctx, cx, cy + 6 * s, 560 * s, 152 * s, fresh ? '#CFC8B4' : (dark ? shade('#7B9A55', 1 - 0.5 * dark) : '#7B9A55'), 3);
    ell(ctx, cx, cy + 6 * s, 530 * s, 140 * s, dark ? shade(GRASS, 1 - 0.5 * dark) : GRASS, 3);
    if (stage < 1) return;
    const items = [];
    const N = 30, R = [330 * s, 92 * s];
    if (stage >= 2) for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.PI / 2 + gap;
      const k = 1 + 0.16 * Math.sin(a);
      const miss = ruin && hash(9, i) < 0.22;
      items.push({ y: cy + R[1] * Math.sin(a), draw: () => { if (miss) return; ctx.save(); ctx.translate(cx + R[0] * Math.cos(a), cy + R[1] * Math.sin(a)); stone(ctx, 46 * s * k, 205 * s * k, { col, seed: i + 1, lw: 3.5 * s, rough: 0.3 }); ctx.restore(); } , ring: i, a, k, miss });
    }
    if (stage >= 1) for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + 0.1;
      const k = 1 + 0.16 * Math.sin(a);
      if (ruin && hash(19, i) < 0.35) continue;
      items.push({ y: cy + 70 * s * Math.sin(a), draw: () => { ctx.save(); ctx.translate(cx + 250 * s * Math.cos(a), cy + 70 * s * Math.sin(a)); stone(ctx, 24 * s * k, 90 * s * k, { col: bcol, seed: 40 + i, lw: 3 * s, spots: false, rough: 0.3 }); ctx.restore(); } });
    }
    if (stage >= 2) {
      // horseshoe of five trilithons, open towards the viewer (the sunrise side)
      const TR = [[-150, -10], [-95, -45], [0, -58], [95, -45], [150, -10]];
      TR.forEach(([dx, dy], i) => {
        const y = cy + dy * s, k = 1 + 0.16 * (dy / 92), h = (i === 2 ? 330 : 280) * s * k, w = 44 * s * k;
        items.push({ y, draw: () => {
          for (const sx of [-1, 1]) { ctx.save(); ctx.translate(cx + dx * s + sx * w * 0.62, y); stone(ctx, w, h, { col, seed: 70 + i * 2 + sx, lw: 3.5 * s, rough: 0.3 }); ctx.restore(); }
          if (stage >= 3 && !(ruin && i === 1)) lintel(ctx, cx + dx * s - w * 1.25, cx + dx * s + w * 1.25, y - h + 4 * s, 34 * s * k, { col, seed: 90 + i, lw: 3.5 * s });
        } });
        if (ruin && i === 1) items.push({ y: y + 30 * s, draw: () => lying(ctx, cx + dx * s - 30 * s, cx + dx * s + 160 * s, y + 30 * s, 40 * s, { col, seed: 5, lw: 3.5 * s }) });
      });
    }
    items.sort((p, q) => p.y - q.y);
    // ring lintels: drawn right after the later stone of each neighbouring pair
    const ringStones = items.filter((it) => it.ring !== undefined);
    const drawn = new Set();
    for (const it of items) {
      it.draw();
      if (it.ring === undefined || stage < 3) continue;
      drawn.add(it.ring);
      for (const nb of [(it.ring + 1) % N, (it.ring + N - 1) % N]) {
        if (!drawn.has(nb)) continue;
        const A = ringStones.find((r) => r.ring === Math.min(it.ring, nb) && (Math.abs(it.ring - nb) === 1)) || ringStones.find((r) => r.ring === Math.max(it.ring, nb));
        const p = it, q = ringStones.find((r) => r.ring === nb);
        if (p.miss || q.miss) continue;
        if (ruin && hash(29, Math.min(p.ring, q.ring)) < 0.45) continue;
        const px = cx + R[0] * Math.cos(p.a), py = cy + R[1] * Math.sin(p.a) - 205 * s * p.k;
        const qx = cx + R[0] * Math.cos(q.a), qy = cy + R[1] * Math.sin(q.a) - 205 * s * q.k;
        const kk = (p.k + q.k) / 2, th = 26 * s * kk;
        const [L, Rr] = px < qx ? [[px - 24 * s * p.k, py], [qx + 24 * s * q.k, qy]] : [[qx - 24 * s * q.k, qy], [px + 24 * s * p.k, py]];
        poly(ctx, [[L[0], L[1] + 3], [Rr[0], Rr[1] + 3], [Rr[0], Rr[1] - th], [L[0], L[1] - th]], col, 3 * s);
      }
    }
  }
  // badge with an icon and a red cross ("no metal / no wheels / no writing")
  function badge(ctx, x, y, kind, t, t0) {
    const a = t - t0; if (a < 0) return;
    const k = a < 0.12 ? lerp(1.4, 0.95, a / 0.12) : a < 0.22 ? lerp(0.95, 1, (a - 0.12) / 0.1) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, 6, 8, 84, 84, '#000'); ctx.restore();
    ell(ctx, 0, 0, 84, 84, '#F4E6C4', 6);
    if (kind === 'metal') { ctx.save(); ctx.rotate(-0.6); rect(ctx, -8, -50, 16, 100, '#8A5A33', 4, 6); poly(ctx, [[-8, -48], [-48, -60], [-52, -20], [-8, -26]], '#AEB6C0', 4); ctx.restore(); }
    if (kind === 'wheel') { ell(ctx, 0, 0, 48, 48, '#B07A45', 6); ell(ctx, 0, 0, 12, 12, '#7A4E2D', 4); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 4; ln(ctx, [[Math.cos(an) * -40, Math.sin(an) * -40], [Math.cos(an) * 40, Math.sin(an) * 40]], 6); } }
    if (kind === 'writing') { rect(ctx, -40, -50, 80, 100, '#FFF8E6', 5, 6); for (let i = 0; i < 5; i++) ln(ctx, [[-26, -30 + i * 16], [i % 2 ? 14 : 26, -30 + i * 16]], 5, '#555'); }
    if (a > 0.18) { const u = clamp((a - 0.18) / 0.15); ctx.save(); ctx.globalAlpha = 0.95; ln(ctx, [[-60, -60], [lerp(-60, 60, u), lerp(-60, 60, u)]], 16, '#C8372D'); if (u >= 1) ln(ctx, [[60, -60], [-60, 60]], 16, '#C8372D'); ctx.restore(); }
    ctx.restore();
  }
  // device-space helpers (props that connect a character's hand with the world)
  const toDev = (ctx, p) => ctx.getTransform().transformPoint(new DOMPoint(p[0], p[1]));
  function devLine(ctx, pts, w, col, z) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (col === 'rope') rope(ctx, pts.map((p) => [p.x, p.y]), w * z); else ln(ctx, pts.map((p) => [p.x, p.y]), w * z, col); ctx.restore(); }
  // Karim's hand target (local space) -> world point, with the same arm drag the renderer uses (tip lags 0.1 s)
  const kHand = (kx, ky, tgt, t, step = 0) => { const bob = step ? -Math.abs(Math.sin(t * Math.PI * 1.5)) * 14 * step : Math.sin(t * 2.1) * 4; return [kx + KS * tgt[0], ky + KS * (-120 + bob + tgt[1])]; };
  // a worker's hand (local) -> world
  const wHand = (x, y, s, h, flip = false) => [x + (flip ? -1 : 1) * h[0] * s, y + h[1] * s];
  // the pound cycle used by everyone who shapes stone (1.0 Hz): q=0..1, hit (lowest) at t = n + 0.62 for the hand tip
  const poundY = (t, top, bot) => { const q = (((t + 0.27) % 1) + 1) % 1; if (q < 0.65) return lerp(bot, top, ease.inOutQuad(q / 0.65)); if (q < 0.77) return top; if (q < 0.87) return lerp(top, bot, ease.inQuad((q - 0.77) / 0.1)); return bot; };
  // plain with distant low hills; ground line y
  function plain(ctx, c, y, { sky0 = '#86BCE3', sky1 = '#F0DFBF', hill = '#A9C2A0', ground = GRASS, sunAt = null, cl = true, seed = 1 } = {}) {
    sky(ctx, sky0, sky1); if (sunAt) sun(ctx, sunAt[0], sunAt[1], 60, '#FFF1C8'); if (cl) clouds(ctx, 0, 260, seed);
    cam(ctx, c, () => mountains(ctx, 200 + seed, y - 90, 45, hill, { lw: 4, f: 1 / 600 }), 0.3);
  }
  function groundCut(ctx, x0, x1, G0, depth = 3000) {
    // a cross-section: thin turf on top of white chalk
    poly(ctx, [[x0, G0], [x1, G0], [x1, G0 + depth], [x0, G0 + depth]], CHALK, 6);
    rect(ctx, x0, G0, x1 - x0, 26, TURF, 0); ln(ctx, [[x0, G0], [x1, G0]], 6);
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 40; i++) ell(ctx, x0 + hash(31, i) * (x1 - x0), G0 + 60 + hash(32, i) * 500, 10 + hash(33, i) * 10, 6 + hash(34, i) * 5, '#9C9486'); ctx.restore();
  }

  // ---------- the shots ----------
  const SH = {};
  const KO = (o) => o; // readability

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / (d * 0.55));
    const kx = 250, ky = 1600;
    const c = { x: lerp(kx + 60, 540, u), y: lerp(ky - 330, 980, u), z: lerp(2.0, 1.0, u) };
    sky(ctx, '#8DBDE0', '#F7D9A8', '#C6DDEB'); cam(ctx, c, () => sun(ctx, 880, 820, 70, '#FFF1C8'), 0.2);
    cam(ctx, c, () => clouds(ctx, t, 300, 3), 0.15);
    cam(ctx, c, () => mountains(ctx, 5, 1180, 40, '#A9C2A0', { lw: 4, f: 1 / 700 }), 0.35);
    cam(ctx, c, () => {
      poly(ctx, [[-1200, 1200], [2400, 1200], [2400, 3200], [-1200, 3200]], GRASS, 5);
      ctx.save(); ctx.globalAlpha = 0.2; for (let i = 0; i < 50; i++) { const x = -400 + hash(41, i) * 1900, y = 1260 + hash(42, i) * 500; ln(ctx, [[x, y], [x + 8, y - 16]], 4, '#3E5A2A'); } ctx.restore();
      henge(ctx, 620, 1330, 1.15, { stage: 3, ruin: true });
      K(ctx, { x: kx, y: ky, t, pose: 'down', pose2: 'wave', k: clamp((lt - 2.2) / 0.4) * clamp((6.4 - lt) / 0.4) });
    });
    badge(ctx, 300, 560, 'metal', t, S.wt(0, 'metal'));
    badge(ctx, 540, 560, 'wheel', t, S.wt(0, 'wheels'));
    badge(ctx, 780, 560, 'writing', t, S.wt(0, 'writing'));
  };

  SH.ditch = (ctx, t, lt, d) => {
    const G0 = 1420, c = { x: 560, y: lerp(1030, 990, eio(lt / d)), z: lerp(1.0, 1.06, eio(lt / d)) };
    sky(ctx, '#9CC7E3', '#EFE2C4'); clouds(ctx, t, 300, 9);
    cam(ctx, c, () => {
      mountains(ctx, 31, 1180, 40, '#A9C2A0', { lw: 4, f: 1 / 700 });
      // far away: the same ditch curving round in a big ring, with tiny diggers (it is a circle)
      ctx.save(); ctx.beginPath(); ctx.ellipse(560, 1250, 640, 70, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 16; ctx.strokeStyle = CHALK; ctx.stroke(); ctx.restore();
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.11), x = 560 + 640 * Math.cos(a), y = 1250 + 70 * Math.sin(a); worker(ctx, x, y, 0.16, { t: t - 0.1, pose: 'ram', i, hat: false }); }
    }, 0.5);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1300], [2200, 1300], [2200, 3000], [-800, 3000]], GRASS, 4);
      // the bank: chalk dug out of the ditch, piled up on the inner side
      ctx.beginPath(); ctx.moveTo(800, G0); ctx.quadraticCurveTo(960, G0 - 250, 1400, G0 - 230); ctx.lineTo(1400, G0); ctx.closePath(); ctx.fillStyle = CHALK; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke();
      // the ground in cross-section, with the ditch cut into it
      const DX0 = 400, DX1 = 790, DB = 1620;
      groundCut(ctx, -800, 2200, G0);
      poly(ctx, [[DX0, G0 - 3], [DX1, G0 - 3], [DX1 - 70, DB], [DX0 + 70, DB]], '#CDC6B1', 0);
      ln(ctx, [[DX0, G0], [DX0 + 70, DB], [DX1 - 70, DB], [DX1, G0]], 6);
      ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 8; i++) ln(ctx, [[DX0 + 90 + i * 32, DB - 6], [DX0 + 100 + i * 32, DB - 26]], 4, '#7E776A'); ctx.restore();
      // a basket carrier on the bank, tipping chalk onto it
      const bx = 1000, by = G0 - 205;
      worker(ctx, bx, by, 0.85, { t, pose: 'pour', i: 3, hat: false, band: '#7A5230', front: (k, hl, hr) => {
        k.save(); k.translate(hr[0] - 10, hr[1] + 10); k.rotate(1.0); poly(k, [[-50, -30], [50, -30], [36, 40], [-36, 40]], '#C8A46A', 5); k.restore();
        for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + i / 7) % 1; ell(k, hr[0] + 40 + hash(7, i) * 30, hr[1] + 50 + ph * 200, 9, 9, '#F2EEE2', 2); } } });
      // a digger standing on the ditch floor, swinging his antler pick in time with Karim
      worker(ctx, 610, DB, 0.85, { t, pose: 'ram', i: 1, hat: false, front: (k, hl, hr) => antler(k, hl, hr, 60, 205, 16) });
      // Karim on the rim, hacking the edge of the ditch
      const kx = 290, ky = G0 + 4;
      K(ctx, { x: kx, y: ky, t, pose: 'ram', prop: (k, hands) => antler(k, hands[1], hands[-1], 120, 545, 36) });
      for (const h of S.digHits) { chips(ctx, kx + 100, G0 + 4, t, h, 1, Math.round(h * 10)); chips(ctx, 610 + 70, DB - 4, t, h, 0.7, Math.round(h * 10) + 3); }
      label(ctx, '3000 BC', 540, 560, { size: 70, t, t0: S.wt(1, 'three'), red: true, rot: -0.03 });
    });
  };

  SH.blue = (ctx, t, lt, d) => {
    const G0 = 1440, mv = 28 * lt;
    const c = { x: 560 + mv * 0.7, y: 1000, z: 1.02 };
    sky(ctx, '#A7C3D8', '#E6E1CF', '#C9D7DE'); clouds(ctx, t, 260, 15, 'rgba(255,255,255,0.8)', 5);
    cam(ctx, c, () => {
      mountains(ctx, 51, 1000, 150, '#8FA88A', { lw: 4, f: 1 / 380 });
      // the Preseli crags where the bluestones were split off: columns of blue rock on the hill top
      const cxr = 380, cyr = ridgeY(380, 51, 1000, 150, 1 / 380);
      for (let i = 0; i < 6; i++) { const x = cxr - 90 + i * 34, h = 70 + hash(52, i) * 60; ctx.save(); ctx.translate(x, cyr + 14); stone(ctx, 30, h, { col: BLUE, seed: 50 + i, lw: 3, spots: false, rough: 0.2 }); ctx.restore(); }
    }, 0.35);
    cam(ctx, c, () => {
      mountains(ctx, 53, 1260, 90, '#7FA06E', { lw: 5, f: 1 / 500 });
      poly(ctx, [[-800, G0 - 20], [2600, G0 - 20], [2600, 3000], [-800, 3000]], '#93AE6C', 6);
      ctx.save(); ctx.globalAlpha = 0.5; poly(ctx, [[-800, G0 + 10], [2600, G0 + 10], [2600, G0 + 120], [-800, G0 + 120]], '#B59E76', 0); ctx.restore();
      // the bluestone on its sledge, hauled to the right
      const sx0 = 80 + mv, sx1 = 520 + mv;
      sledge(ctx, sx0, sx1, G0 + 60);
      lying(ctx, sx0 + 30, sx1 - 40, G0 + 60 - 46, 120, { col: BLUE, seed: 61, rough: 0.6 });
      for (const rx of [sx0 + 120, sx1 - 150]) rope(ctx, [[rx - 10, G0 + 14], [rx + 6, G0 - 112], [rx + 14, G0 + 14]], 5);
      // three haulers: Karim in front of the stone, two workers further ahead. Each rope runs from the sledge nose to a hand.
      const nose = [sx1 + 40, G0 + 60 - 70];
      const kx = 650 + mv, ky = G0 + 70;
      const kT = [-250, -600];
      const kh = kHand(kx, ky, kT, t - 0.1, 1);
      const pullers = [[850 + mv, G0 + 50, 0.88, 2], [1020 + mv, G0 + 40, 0.84, 4]];
      const wH = [-110, -235];
      for (const [x, y, s, i] of pullers) { const walk = Math.sin(t * 2 * Math.PI * 1.5 + i), bob = -Math.abs(walk) * 8; const h = wHand(x, y + bob * s, s, wH); rope(ctx, [nose, [(nose[0] + h[0]) / 2, (nose[1] + h[1]) / 2 + 18], h], 6); }
      rope(ctx, [nose, [(nose[0] + kh[0]) / 2, (nose[1] + kh[1]) / 2 + 14], kh], 6);
      for (const [x, y, s, i] of pullers) worker(ctx, x, y, s, { t, step: 1, i, hat: false, band: i === 2 ? '#7A5230' : null, hands: () => [wH, [70, -190]] });
      K(ctx, { x: kx, y: ky, t, step: 1, arms: (side) => side < 0 ? [kT[0], kT[1], -30, 'fist'] : [168, -400, 22, 'fist'] });
      label(ctx, 'PRESELI HILLS, WALES', 540 + mv * 0.7, 520, { size: 50, t, t0: S.wt(2, 'preseli'), rot: -0.02 });
      label(ctx, '150 MILES', 540 + mv * 0.7, 650, { size: 64, t, t0: S.stampMiles, red: true, rot: 0.03 });
    });
  };

  SH.sarsen = (ctx, t, lt, d) => {
    const G0 = 1460, shake = t >= S.stampTons && t < S.stampTons + 0.15 ? 6 : 0;
    const c = { x: 560 + U.noise1(t * 40, 2) * shake, y: lerp(1010, 980, eio(lt / d)) + U.noise1(t * 40, 3) * shake, z: lerp(1.0, 1.05, eio(lt / d)) };
    sky(ctx, '#9CC3DF', '#EFE3C6'); clouds(ctx, t, 280, 22);
    cam(ctx, c, () => {
      mountains(ctx, 61, 1150, 60, '#A3B98E', { lw: 4, f: 1 / 600 });
      // West Woods: a tree line behind the field
      for (let i = 0; i < 16; i++) { const x = -300 + i * 110 + hash(62, i) * 40, y = 1215; ln(ctx, [[x, y], [x, y - 50]], 8, '#5A3B22'); ell(ctx, x, y - 90, 55 + hash(63, i) * 20, 60, '#5E8C55', 4); }
    }, 0.5);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1250], [2200, 1250], [2200, 3000], [-800, 3000]], '#9DBA72', 5);
      // scattered sarsen boulders in the field (smaller, further away)
      for (const [x, y, w, h, sd] of [[60, 1300, 220, 70, 3], [930, 1290, 260, 80, 4], [520, 1320, 180, 60, 5]]) lying(ctx, x, x + w, y, h, { seed: sd, lw: 4 });
      poly(ctx, [[-800, G0 - 10], [2200, G0 - 10], [2200, 3000], [-800, 3000]], '#93AE6C', 0);
      // the giant: lying on the ground, far longer than Karim is tall
      const X0 = 330, X1 = 1320, SH_ = 330;
      shadow(ctx, (X0 + X1) / 2, G0 + 6, (X1 - X0) * 0.55, 0.22);
      lying(ctx, X0, X1, G0, SH_, { seed: 11, rough: 0.7, lw: 7 });
      // a worker standing ON the stone shows its size
      worker(ctx, 860, G0 - SH_ + 6, 0.9, { t, i: 5, hat: false, band: '#7A5230' });
      // Karim pushes with both hands on the stone's end; it does not move an inch
      const jit = Math.sin(t * 40) * 1.5;
      K(ctx, { x: 215 + jit, y: G0 + 6, t, pose: 'push' });
      label(ctx, '20 MILES NORTH', 540, 520, { size: 48, t, t0: S.wt(3, 'twenty'), rot: -0.02 });
      label(ctx, '25 TONS', 540, 650, { size: 84, t, t0: S.stampTons, red: true, rot: 0.03 });
    });
  };

  SH.sledge = (ctx, t, lt, d) => {
    const G0 = 1450, mv = 34 * lt;
    const c = { x: 560 + mv, y: 1000, z: 1.0 };
    sky(ctx, '#9DC4E2', '#EADFC8'); clouds(ctx, t, 300, 41, 'rgba(255,255,255,0.9)', 5);
    cam(ctx, c, () => mountains(ctx, 81, 1180, 50, '#A3B98E', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1250], [2800, 1250], [2800, 3000], [-800, 3000]], '#9DBA72', 5);
      // the timber track: rails on sleepers; the sledge rides on top
      rails(ctx, -700, 2600, G0);
      const sx0 = -120 + mv, sx1 = 560 + mv;
      sledge(ctx, sx0, sx1, G0 - 26, 50);
      lying(ctx, sx0 + 10, sx1 - 30, G0 - 26 - 50, 260, { seed: 11, rough: 0.7, lw: 7 });
      for (const rx of [sx0 + 160, sx1 - 170]) rope(ctx, [[rx - 14, G0 - 70], [rx + 8, G0 - 340], [rx + 20, G0 - 70]], 6);
      // the team: a long line of haulers on the ground in front of the track, every rope from the sledge nose to a hand
      const nose = [sx1 + 44, G0 - 120];
      const team = [];
      for (let i = 0; i < 7; i++) team.push([sx1 + 170 + i * 150, G0 + 40 + (i % 2) * 22, 0.92 - (i % 2) * 0.06, i]);
      const wH = [-110, -235];
      for (const [x, y, s, i] of team) { const walk = Math.sin(t * 2 * Math.PI * 1.5 + i), bob = -Math.abs(walk) * 8; const h = wHand(x, y + bob * s, s, wH); rope(ctx, [nose, [(nose[0] + h[0]) / 2, (nose[1] + h[1]) / 2 + 16], h], 5); }
      for (const [x, y, s, i] of team.slice().sort((a, b) => a[1] - b[1])) worker(ctx, x, y, s, { t, step: 1, i, hat: false, band: i % 3 === 0 ? '#7A5230' : null, hands: () => [wH, [70, -190]] });
      // Karim brings the next rail forward: a log carried over his head, walking beside the track
      const kx = 120 + mv * 1.6, ky = G0 + 70;
      K(ctx, { x: kx, y: ky, t, step: 1, pose: 'lift', prop: (k) => { rect(k, -420, -1340, 840, 92, '#9A6A3E', 14, 46); logEnd(k, 400, -1294, 46); } });
      label(ctx, '~200 PEOPLE', 560 + mv, 560, { size: 58, t, t0: S.wt(4, 'two'), rot: -0.03 });
    });
  };

  SH.hammer = (ctx, t, lt, d) => {
    const G0 = 1480, hit = S.hammerHits.some((h) => t >= h && t < h + 0.1);
    const c = { x: 560 + (hit ? U.noise1(t * 50, 2) * 4 : 0), y: lerp(1020, 990, eio(lt / d)), z: lerp(1.04, 1.1, eio(lt / d)) };
    sky(ctx, '#A9CDE6', '#EEDDB9'); clouds(ctx, t, 250, 12);
    cam(ctx, c, () => mountains(ctx, 91, 1180, 45, '#A9C2A0', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1260], [2200, 1260], [2200, 3000], [-800, 3000]], '#9DBA72', 5);
      // a worker behind the stone pounds in the same rhythm (feet on the ground behind it)
      const wx = 900, wy = G0 - 40, ws = 0.9;
      const wTop = -470, wBot = -300;
      worker(ctx, wx, wy, ws, { t, i: 2, hat: false, band: '#7A5230', flip: true, hands: (tt) => { const y = poundY(tt + 0.1 - 0.1, wTop, wBot); return [[-70, -190], [95, y]]; }, front: (k, hl, hr) => ell(k, hr[0] + 8, hr[1] + 30, 30, 26, '#8E8B86', 4) });
      // the stone on two timber blocks, waist high; its top gets smoother the longer they pound
      const X0 = 380, X1 = 1180, TOPY = G0 - 280, BOT = G0 - 110;
      for (const bx of [480, 1000]) rect(ctx, bx - 50, BOT - 6, 100, G0 - BOT + 6, '#8A5A33', 5, 6);
      const sm = clamp(lt / d);
      ctx.beginPath(); ctx.moveTo(X0, BOT); ctx.lineTo(X0 - 6, TOPY + 30); ctx.quadraticCurveTo(X0, TOPY, X0 + 40, TOPY);
      for (let x = X0 + 40; x <= X1 - 40; x += 20) { const bump = x < 520 ? 0 : (1 - sm * 0.85) * 26 * (0.5 + 0.5 * Math.sin(x * 0.09 + 1.3)) * hash(17, Math.round(x / 20)); ctx.lineTo(x, TOPY - bump); }
      ctx.quadraticCurveTo(X1, TOPY, X1 + 4, TOPY + 30); ctx.lineTo(X1, BOT); ctx.quadraticCurveTo((X0 + X1) / 2, BOT + 8, X0, BOT); ctx.closePath();
      const g = ctx.createLinearGradient(0, TOPY, 0, BOT); g.addColorStop(0, STONE); g.addColorStop(1, shade(STONE, 0.8)); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 14; i++) ell(ctx, X0 + 60 + hash(18, i) * (X1 - X0 - 120), TOPY + 40 + hash(19, i) * 120, 14, 8, '#6F6B60'); ctx.restore();
      // pecked smooth patch near Karim
      ctx.save(); ctx.globalAlpha = 0.35 * sm; ell(ctx, 430, TOPY + 20, 60, 14, '#D8D4C8'); ctx.restore();
      // a pile of spare hammer stones on the ground
      for (let i = 0; i < 5; i++) ell(ctx, 120 + i * 34 + (i > 2 ? -50 : 0), G0 + 6 - (i > 2 ? 26 : 0), 22, 18, '#8E8B86', 4);
      // Karim: one round hammer stone in one hand, raised and brought down on the stone's top
      const kx = 255, ky = G0 + 4;
      K(ctx, { x: kx, y: ky, t, arms: (side, tt) => side < 0 ? [-168, -400, -22, 'fist'] : [300, poundY(tt + 0.1, -1040, -640), -30, 'fist'], prop: (k, hands) => ell(k, hands[1][0] + 18, hands[1][1] + 34, 64, 56, '#8E8B86', 12) });
      for (const h of S.hammerHits) { chips(ctx, 400, TOPY + 4, t, h, 0.9, Math.round(h * 10), '205,200,188'); chips(ctx, wx - 95 * ws, TOPY + 8, t, h, 0.6, Math.round(h * 10) + 5, '205,200,188'); }
      label(ctx, 'FOR MONTHS', 540, 560, { size: 62, t, t0: S.wt(5, 'months'), rot: -0.03 });
    });
  };

  // shared geometry of the pit scenes (cross-section): ground G0, pit right wall at PR, pit floor PB, ramp from E down to the corner
  const PIT = { G0: 1380, PR: 520, PB: 1640, E: [160, 1380], W: 170, L: 1050 };
  function pitGround(ctx, t, opts = {}) {
    const { G0, PR, PB, E } = PIT;
    poly(ctx, [[-800, 1240], [2200, 1240], [2200, 3000], [-800, 3000]], '#9DBA72', 5);
    groundCut(ctx, -800, 2200, G0);
    // the hole: sloping side (ramp) on the left, straight side lined with wooden stakes on the right
    poly(ctx, [[E[0], G0 - 3], [PR, G0 - 3], [PR, PB], [E[0], G0]], '#CDC6B1', 0);
    ln(ctx, [[E[0], G0], [PR, PB], [PR, G0]], 6);
    for (let y = G0 + 10; y < PB - 20; y += 52) rect(ctx, PR - 22, y, 22, 46, '#9A6A3E', 4, 4);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; ln(ctx, [[lerp(E[0], PR, u) - 8, lerp(G0, PB, u) - 8], [lerp(E[0], PR, u) + 14, lerp(G0, PB, u) - 4]], 4, '#7E776A'); } ctx.restore();
  }
  // the stone as a rectangle: base centre B, phi = angle of the axis (top -> base) below the horizontal
  function pitStone(ctx, B, phi) { ctx.save(); ctx.translate(B[0], B[1]); ctx.rotate(phi - Math.PI / 2); stone(ctx, PIT.W, PIT.L, { seed: 21, rough: 0.5, lw: 7 }); ctx.restore(); }
  function stonePose(t) {
    const { G0, PR, PB, E, W, L } = PIT;
    const phr = Math.atan2(PB - G0, PR - E[0]);
    const nLow = (p) => [-Math.sin(p), Math.cos(p)];
    const onEdge = (p, dd) => { const u = [Math.cos(p), Math.sin(p)], n = nLow(p); return [E[0] - W / 2 * n[0] + dd * u[0], E[1] - W / 2 * n[1] + dd * u[1]]; };
    const s0 = S.slide.t0, s1 = S.slide.land;
    if (t < s0) return { B: [E[0] - 10, G0 - W / 2], phi: 0 };
    if (t < s1) {
      const u = (t - s0) / (s1 - s0);
      if (u < 0.5) { const x = lerp(E[0] - 10, E[0] + 300, ease.inQuad(u / 0.5)); return { B: [x, G0 - W / 2], phi: 0 }; }
      const p = phr * ease.inQuad((u - 0.5) / 0.5); return { B: onEdge(p, 300), phi: p };
    }
    // resting on the ramp, base against the stakes; then hauled upright: the upper base corner slides down the stakes
    const restB = onEdge(phr, 300);
    const P0 = [restB[0] - W / 2 * nLow(phr)[0], restB[1] - W / 2 * nLow(phr)[1]];
    const u = clamp((t - S.upright.t0) / (S.upright.t1 - S.upright.t0));
    if (u <= 0) return { B: restB, phi: phr };
    const ue = u < 0.5 ? ease.inOutQuad(u / 0.5) * 0.45 : 0.45 + 0.55 * ease.inQuad((u - 0.5) / 0.5);
    const p = lerp(phr, Math.PI / 2, ue);
    const P = [PR, lerp(P0[1], PB, ue)];
    const n = nLow(p);
    return { B: [P[0] + W / 2 * n[0], P[1] + W / 2 * n[1]], phi: p };
  }

  SH.pit = (ctx, t, lt, d) => {
    const c = { x: 560, y: lerp(1060, 1080, eio(lt / d)), z: lerp(1.0, 1.04, eio(lt / d)) };
    sky(ctx, '#A6CBE4', '#EFE1C2'); clouds(ctx, t, 300, 71);
    cam(ctx, c, () => mountains(ctx, 72, 1150, 45, '#A9C2A0', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      pitGround(ctx, t);
      // a digger on the pit floor finishing the hole
      // the stone waiting on the ground at the top of the slope
      const P = stonePose(t); pitStone(ctx, P.B, P.phi);
      // Karim on the far edge, pointing at the hole
      K(ctx, { x: 760, y: PIT.G0 + 4, t, flip: true, pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.8) / 0.4) });
      label(ctx, 'DEEP PIT', 540, 620, { size: 66, t, t0: S.wt(6, 'pit'), rot: -0.03 });
      const ta = S.wt(6, 'sloping');
      if (t > ta) { const u = clamp((t - ta) / 0.5), A = [PIT.E[0] + 10, PIT.G0 - 70], B = [lerp(A[0], PIT.PR - 60, u), lerp(A[1], PIT.PB - 90, u)]; ln(ctx, [A, B], 12, '#C8372D'); if (u >= 1) poly(ctx, [[B[0] + 22, B[1] + 20], [B[0] - 26, B[1] + 4], [B[0] + 4, B[1] - 26]], '#C8372D', 0); }
    });
  };

  SH.raise = (ctx, t, lt, d) => {
    const jolt = [S.slide.land, S.upright.t1].some((h) => t >= h && t < h + 0.14) ? 7 : 0;
    const c = { x: 620 + U.noise1(t * 40, 2) * jolt, y: 1050 + U.noise1(t * 40, 3) * jolt, z: 1.0 };
    sky(ctx, '#A6CBE4', '#EFE1C2'); clouds(ctx, t, 300, 71);
    cam(ctx, c, () => mountains(ctx, 72, 1150, 45, '#A9C2A0', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      pitGround(ctx, t);
      const { G0, PR, PB } = PIT;
      const P = stonePose(t);
      const u = [Math.cos(P.phi), Math.sin(P.phi)];
      const top = [P.B[0] - PIT.L * u[0], P.B[1] - PIT.L * u[1]];
      // the wooden A-frame on the far side, legs on the ground
      const AX = PR + 210, AY = G0 - 640;
      ln(ctx, [[PR + 90, G0 + 4], [AX, AY]], 22, OL); ln(ctx, [[PR + 90, G0 + 4], [AX, AY]], 13, '#8A5A33');
      ln(ctx, [[PR + 330, G0 + 4], [AX, AY]], 22, OL); ln(ctx, [[PR + 330, G0 + 4], [AX, AY]], 13, '#8A5A33');
      ln(ctx, [[PR + 135, G0 - 250], [PR + 285, G0 - 250]], 14, OL); ln(ctx, [[PR + 135, G0 - 250], [PR + 285, G0 - 250]], 7, '#8A5A33');
      // haulers on the far side; ropes run from the stone's top over the frame to their hands
      const pull = clamp((t - S.upright.t0) / (S.upright.t1 - S.upright.t0));
      const team = [[PR + 480 + 30 * pull, G0 + 30, 0.84, 1], [PR + 575 + 30 * pull, G0 + 40, 0.86, 3]];
      const kx = PR + 390 + 30 * pull, ky = G0 + 50, kT = [-250, -600];
      const kh = kHand(kx, ky, kT, t - 0.1, 0);
      const wH = [-110, -235];
      pitStone(ctx, P.B, P.phi);
      rope(ctx, [top, [AX, AY]], 7);
      for (const [x, y, s] of team) rope(ctx, [[AX, AY], wHand(x, y, s, wH)], 6);
      rope(ctx, [[AX, AY], kh], 6);
      for (const [x, y, s, i] of team) worker(ctx, x, y, s, { t, i, hat: false, band: i === 3 ? '#7A5230' : null, hands: () => [wH, [70, -190]] });
      K(ctx, { x: kx, y: ky, t, arms: (side) => side < 0 ? [kT[0], kT[1], -30, 'fist'] : [168, -400, 22, 'fist'] });
      // once upright, rubble is packed into the gap
      const pk = clamp((t - S.upright.t1 - 0.2) / 1.2);
      for (let i = 0; i < 16 * pk; i++) ell(ctx, PIT.E[0] + 130 + (i % 5) * 44 + (Math.floor(i / 5) % 2) * 20, PB - 20 - Math.floor(i / 5) * 40 - (i % 5) * 26, 26, 18, i % 2 ? '#9C9486' : '#B5AE9F', 4);
      dust(ctx, PR - 85, PB - 10, t, S.slide.land, 1, 3);
      dust(ctx, PR - 85, G0, t, S.upright.t1, 1.2, 4);
    });
  };

  SH.lintel = (ctx, t, lt, d) => {
    const G0 = 1520, CX = 630, LAY = 95, UPH = 760;
    const steps = S.cribSteps;
    let n = 4; for (const s of steps) if (t >= s) n++;
    // the lintel lifts during the 0.3 s before each step, then the new layer is under it
    let lift = 0; for (const s of steps) if (t > s - 0.3 && t < s) lift = LAY * ease.outQuad((t - (s - 0.3)) / 0.3);
    const cribTop = G0 - n * LAY;
    const c = { x: 560, y: lerp(1000, 930, eio(lt / d)), z: 0.97 };
    sky(ctx, '#9DC4E2', '#EADFC8'); clouds(ctx, t, 300, 81);
    cam(ctx, c, () => mountains(ctx, 82, 1200, 45, '#A9C2A0', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1300], [2200, 1300], [2200, 3000], [-800, 3000]], '#9DBA72', 5);
      // the two uprights stand behind the timber tower
      for (const [ux, sd] of [[CX - 260, 31], [CX + 260, 32]]) { ctx.save(); ctx.translate(ux, G0); stone(ctx, 190, UPH, { seed: sd, rough: 0.4, tenons: [0] }); ctx.restore(); }
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#93AE6C', 6);
      // the timber tower (crib): alternate layers of log ends and long logs
      const CW = 700;
      for (let i = 0; i < n; i++) {
        const yb = G0 - i * LAY;
        if (i % 2 === 0) { for (let j = 0; j < 6; j++) logEnd(ctx, CX - CW / 2 + 58 + j * ((CW - 116) / 5), yb - LAY / 2, LAY / 2 - 2); }
        else rect(ctx, CX - CW / 2, yb - LAY + 4, CW, LAY - 8, '#9A6A3E', 5, LAY / 2);
      }
      // the lintel resting on the tower top (lifted by the levers)
      const LB = cribTop - lift;
      lintel(ctx, CX - 340, CX + 340, LB, 120, { seed: 7 });
      // a lever man on each end of the tower platform, pressing his lever down at every step
      const press = (tt) => { let k = 0; for (const s of steps) { const a = tt - (s - 0.3); if (a > 0 && a < 0.45) k = Math.sin(Math.PI * a / 0.45); } return k; };
      for (const [x, flip, i] of [[CX - CW / 2 + 40, false, 2], [CX + CW / 2 - 40, true, 4]]) {
        const s = 0.8, hy = -320 + 110 * press(t);
        const hand = wHand(x, cribTop, s, [120, hy], flip);
        const tip = [CX + (flip ? 1 : -1) * 300, LB + 6];
        // lever: from the hand, over the tower's edge, under the lintel end
        const dx = tip[0] - hand[0], dy = tip[1] - hand[1], L = Math.hypot(dx, dy);
        worker(ctx, x, cribTop, s, { t, i, hat: false, flip, band: i === 2 ? '#7A5230' : null, hands: () => [[-70, -190], [120, hy]] });
        ln(ctx, [[hand[0] - dx / L * 40, hand[1] - dy / L * 40], [tip[0] + dx / L * 30, tip[1] + dy / L * 30]], 16, OL); ln(ctx, [[hand[0] - dx / L * 40, hand[1] - dy / L * 40], [tip[0] + dx / L * 30, tip[1] + dy / L * 30]], 9, '#8A5A33');
        ell(ctx, hand[0], hand[1], 12 * s, 12 * s, OL);
      }
      for (const s of steps) dust(ctx, CX, cribTop + 4, t, s, 0.8, Math.round(s * 10));
      // Karim brings the next log, carried over his head
      const kx = 40 + 22 * Math.min(lt, 3), ky = G0 + 60;
      K(ctx, { x: kx, y: ky, t, step: lt < 3 ? 1 : 0, pose: 'lift', prop: (k) => { rect(k, -330, -1330, 660, 84, '#9A6A3E', 14, 42); logEnd(k, 310, -1288, 42); } });
      label(ctx, 'BIT BY BIT', 560, 420, { size: 56, t, t0: S.wt(8, 'bit'), rot: -0.03 });
    });
  };

  SH.joints = (ctx, t, lt, d) => {
    const G0 = 1600, UPH = 760, TOP = G0 - UPH;
    const drop = clamp((t - (S.click - 0.2)) / 0.2);
    const wout = clamp((t - (S.click - 0.5)) / 0.3), wedges = wout < 1;
    const LB = TOP - 34 * (1 - ease.inQuad(drop));
    const jolt = t >= S.click && t < S.click + 0.14 ? 6 : 0;
    const c = { x: lerp(560, 600, eio(lt / d)) + U.noise1(t * 40, 2) * jolt, y: lerp(1050, 960, eio(lt / d)) + U.noise1(t * 40, 3) * jolt, z: lerp(1.0, 1.06, eio(lt / d)) };
    sky(ctx, '#A9CDE6', '#EEDDB9'); clouds(ctx, t, 260, 91);
    cam(ctx, c, () => mountains(ctx, 92, 1300, 45, '#A9C2A0', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1380], [2400, 1380], [2400, 3000], [-800, 3000]], '#9DBA72', 5);
      const ups = [[300, [0]], [790, [-48, 48]], [1280, [0]]];
      for (const [ux, tn] of ups) { ctx.save(); ctx.translate(ux, G0); stone(ctx, 200, UPH, { seed: ux, rough: 0.4, tenons: tn }); ctx.restore(); }
      poly(ctx, [[-800, G0], [2400, G0], [2400, 3000], [-800, 3000]], '#93AE6C', 6);
      // the right lintel is already in place; its end has a groove
      lintel(ctx, 790, 1500, TOP, 120, { seed: 4, groove: 28, mortise: [838, 1280] });
      // the new lintel: resting on wooden wedges, then dropping onto the tenons; its end has a tongue
      if (wedges) for (const [wx, sd] of [[300, -1], [742, 1]]) { const ox = sd * 120 * ease.inQuad(wout); ctx.save(); ctx.globalAlpha = 1 - wout; poly(ctx, [[wx - 30 + ox, TOP], [wx + 30 + ox, TOP], [wx + 30 + ox, TOP - 34], [wx - 30 + ox, TOP - 16]], '#9A6A3E', 4); ctx.restore(); }
      lintel(ctx, 200, 790, LB, 120, { seed: 5, tongue: 28, mortise: [300, 742] });
      // x-ray of the hidden knobs inside the holes
      ctx.save(); ctx.setLineDash([8, 7]); for (const mx of [300, 742, 838]) { ctx.beginPath(); ctx.roundRect(mx - 26, TOP - 28, 52, 28, 8); ctx.lineWidth = 4; ctx.strokeStyle = '#C8372D'; ctx.stroke(); } ctx.restore();
      if (t >= S.click && t < S.click + 0.3) { ctx.save(); ctx.globalAlpha = 1 - (t - S.click) / 0.3; for (const mx of [300, 742]) ell(ctx, mx, TOP, 70, 22, '#FFF6D8'); ctx.restore(); }
      dust(ctx, 520, TOP + 4, t, S.click, 0.8, 9);
      K(ctx, { x: 175, y: G0 + 6, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.6) / 0.4) });
      label(ctx, 'WOODWORK JOINTS', 560, 470, { size: 54, t, t0: S.wt(9, 'joints'), red: true, rot: -0.03 });
      label(ctx, 'MORTISE + TENON', 470, 590, { size: 40, t, t0: S.click + 0.3, rot: 0.02 });
    });
  };

  SH.sunrise = (ctx, t, lt, d) => {
    const k = clamp((t - (S.sunUp - 2.2)) / 3.0);
    const c = { x: 540, y: lerp(1000, 980, eio(lt / d)), z: lerp(1.0, 1.04, eio(lt / d)) };
    const top = U.lerpColor ? null : null;
    const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
    sky(ctx, mix('#1E2552', '#6E8FC4', k), mix('#5A4A78', '#F6B26B', k), mix('#3B3466', '#E9A27E', k));
    for (let i = 0; i < 40; i++) { ell(ctx, hash(1, i) * W, hash(2, i) * 800, 2.5, 2.5, `rgba(255,255,240,${(1 - k) * 0.7})`); }
    const sunY = lerp(1300, 930, ease.outQuad(clamp((t - (S.sunUp - 1.0)) / 3.0)));
    cam(ctx, c, () => {
      // the sun rises exactly in the axis of the circle
      const g = ctx.createRadialGradient(540, sunY, 20, 540, sunY, 420); g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 600, W, 900);
      ell(ctx, 540, sunY, 70, 70, '#FFE8A8');
      mountains(ctx, 99, 1235, 20, mix('#2E3550', '#7E8C6E', k), { lw: 3, f: 1 / 800 });
      poly(ctx, [[-800, 1250], [2200, 1250], [2200, 3000], [-800, 3000]], mix('#253041', '#6F8F52', k), 5);
      henge(ctx, 540, 1340, 1.1, { stage: 3, dark: 1 - 0.6 * k, gap: Math.PI / 30 });
      // the beam of the first light along the axis
      if (t > S.sunUp) { ctx.save(); ctx.globalAlpha = 0.35 * clamp((t - S.sunUp) / 0.6); poly(ctx, [[520, sunY + 40], [560, sunY + 40], [760, 1920], [320, 1920]], '#FFE2A0', 0); ctx.restore(); }
      K(ctx, { x: 200, y: 1600, t, pose: 'down', pose2: 'point', k: clamp((t - S.sunUp) / 0.4) });
      label(ctx, 'LONGEST DAY', 540, 520, { size: 64, t, t0: S.wt(10, 'longest'), red: true, rot: -0.03 });
    });
  };

  SH.ages = (ctx, t, lt, d) => {
    const st = S.stages; let stage = 0; st.forEach((s, i) => { if (t >= s) stage = i; });
    const years = ['3000 BC', '2500 BC', '2000 BC', '1500 BC'];
    const dayk = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI * 1.1);
    const c = { x: 540, y: 1000, z: 1.0 };
    const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
    sky(ctx, mix('#2A3060', '#8DBDE0', dayk), mix('#4A3E66', '#F0DFBF', dayk));
    cam(ctx, c, () => {
      mountains(ctx, 111, 1180, 40, mix('#4A5A50', '#A9C2A0', dayk), { lw: 4, f: 1 / 700 });
      poly(ctx, [[-800, 1200], [2200, 1200], [2200, 3000], [-800, 3000]], mix('#3E5A38', GRASS, dayk), 5);
      henge(ctx, 560, 1320, 1.1, { stage: [0, 1, 2, 3][stage], fresh: stage === 0, dark: 0.45 * (1 - dayk) });
      // generations of builders come and go around it
      for (let i = 0; i < 6; i++) {
        const gen = Math.floor((t * 1.6 + i * 0.37)), a = ((t * 1.6 + i * 0.37) % 1);
        const al = Math.sin(Math.PI * a);
        const x = 120 + ((i * 167 + gen * 61) % 840), y = 1420 + (i % 3) * 40;
        ctx.save(); ctx.globalAlpha = al * 0.9; worker(ctx, x, y, 0.55, { t, i: i + gen, hat: false, pose: i % 2 ? 'carry' : 'stand' }); ctx.restore();
      }
      const kx = 160 + 120 * lt;
      K(ctx, { x: kx, y: 1620, t, step: 1, pose: 'down' });
      // the flash at each stage change
      for (const s of st.slice(1)) if (t >= s && t < s + 0.2) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - (t - s) / 0.2); ctx.fillStyle = '#FFF6D8'; ctx.fillRect(-800, 0, 2800, 3000); ctx.restore(); }
      label(ctx, years[stage], 540, 520, { size: 74, t, t0: st[stage], red: true, rot: -0.03 });
      label(ctx, '60 GENERATIONS', 540, 650, { size: 50, t, t0: S.wt(11, 'sixty'), rot: 0.02 });
    });
  };

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    sky(ctx, '#F4A36C', '#FBE2B8', '#F7C38E'); sun(ctx, 820, 1060, 90, '#FFE9B0');
    cam(ctx, c, () => {
      mountains(ctx, 121, 1200, 30, '#B08A72', { lw: 4, f: 1 / 700 });
      poly(ctx, [[-800, 1220], [2200, 1220], [2200, 3000], [-800, 3000]], '#8C9A58', 5);
      henge(ctx, 620, 1330, 1.0, { stage: 3 });
      poly(ctx, [[-800, 1460], [2200, 1460], [2200, 3000], [-800, 3000]], '#7F8E4E', 5);
      // tools left on the grass: a coil of rope, hammer stones, an antler pick
      for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.ellipse(760, 1540, 70 - r * 14, 24 - r * 5, 0, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#C49A5C'; ctx.stroke(); }
      for (let i = 0; i < 3; i++) ell(ctx, 900 + i * 44, 1556 - (i === 1 ? 20 : 0), 24, 20, '#8E8B86', 4);
      antler(ctx, [980, 1600], [1040, 1606], 40, 60, 9);
      // tired builders sitting on a low stone
      lying(ctx, 540, 960, 1522, 92, { seed: 33, rough: 0.5, lw: 6 });
      worker(ctx, 620, 1520, 0.9, { t, pose: 'sit', i: 1, hat: false });
      worker(ctx, 860, 1520, 0.9, { t: t + 0.6, pose: 'sit', i: 4, hat: false, band: '#7A5230' });
      // Karim stretches his sore shoulders: arms up, then down again
      K(ctx, { x: 320, y: 1620, t, pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.2) / 3.2)) * 1.4) });
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Parthenon', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    }
  };

  // ---------- words on screen ----------
  function title(ctx, t) {
    const a = clamp(t / 0.25) * clamp((S.endCard - t) / 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; let ts = 62; ctx.font = `800 ${ts}px Inter`; while (ctx.measureText(S.TITLE).width > 900) { ts -= 2; ctx.font = `800 ${ts}px Inter`; } ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(S.TITLE, 540, 140); ctx.fillStyle = '#fff'; ctx.fillText(S.TITLE, 540, 140);
    ctx.restore();
  }
  function subs(ctx, t) {
    const c = S.subtitles.find((s) => t >= s.t && t < s.end); if (!c) return;
    const a = (t - c.t) * 1000;
    const k = a < 80 ? lerp(0.7, 1.08, a / 80) : a < 150 ? lerp(1.08, 1, (a - 80) / 70) : 1;
    ctx.save(); ctx.translate(540, 1745); ctx.scale(k, k);
    ctx.font = '800 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size = 96; while (ctx.measureText(c.text).width > 1000 && size > 60) { size -= 4; ctx.font = `800 ${size}px Inter`; }
    ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(6, 6); ctx.globalAlpha = 0.55; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(c.text, 0, 0); ctx.fillStyle = '#000'; ctx.fillText(c.text, 0, 0); ctx.restore();
    ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = c.key ? '#FFD23F' : '#FFFFFF'; ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }

  // camera angles per shot: [from time, zoom, focus x, focus y] (world coords; z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  // cut exactly on the strike nearest a word, so the cut and the hit land together
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    ditch: [[onHit(S.digHits, S.wt(1, 'dug')), 1.5, 330, 1250]],
    blue: [[S.shot('blue').t0, 1.45, 380, 1250], W1(S.wt(2, 'preseli'))],
    sarsen: [[S.shot('sarsen').t0, 1.3, 520, 1150], W1(S.wt(3, 'twenty') - 0.1)],
    sledge: [[S.wt(4, 'sledges'), 1.3, 430, 1100]],
    hammer: [[onHit(S.hammerHits, S.wt(5, 'pounding')), 1.3, 320, 1050]],
    pit: [[S.shot('pit').t0, 1.4, 760, 1150], W1(S.wt(6, 'dug'))],
    raise: [[S.wt(7, 'ropes'), 1.3, 620, 1150]],
    lintel: [[S.wt(8, 'lifted'), 1.25, 630, 1000]],
    joints: [[S.wt(9, 'joints') - 0.15, 1.45, 680, 820]],
    sunrise: [[S.wt(10, 'sunrise') - 0.3, 1.4, 480, 1000]],
    outro: [[S.wt(12, 'rope'), 1.45, 520, 1350], W1(S.endCard - 0.3)],
  };
  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      // second camera angle inside a shot: a hard cut to a close-up (Ali 07.12.: more cuts, more action)
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1;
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
