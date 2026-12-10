// THE FILM — Ep 07 "How Hagia Sophia was built". One shot per sentence of the voiceover (score.js).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: OUTFIT, blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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

  // ---------- Andes / Inca building parts ----------
  const MARBLE = '#EFE8D8', IRON = '#5E6068';
  const GRANITE = '#D3CDC0', GRANITE_D = '#A9A295', GRASSG = '#86AD5C', GRASSD = '#5F8C46', THATCH = '#C9A257', SOIL = '#9A7A55', BRONZE = '#C08A3E', PATH = '#C8B48A';
  function andesSky(ctx, c, { warm = false, storm = 0 } = {}) {
    sky(ctx, warm ? '#F29A6A' : '#78B3E3', warm ? '#FBDDB0' : '#E9F1E6', warm ? '#F6BE8A' : '#B8DBEE');
    if (storm) { ctx.save(); ctx.globalAlpha = storm; ctx.fillStyle = '#3C4450'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // a sugarloaf peak (Huayna Picchu style): base centre x, base y, width, height
  function peak(ctx, x, base, w, h, col = '#6E9A54', { lw = 6, seed = 1 } = {}) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, base);
    ctx.bezierCurveTo(x - w * 0.42, base - h * 0.55, x - w * 0.22, base - h, x, base - h);
    ctx.bezierCurveTo(x + w * 0.2, base - h, x + w * 0.4, base - h * 0.55, x + w / 2, base); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.25;
    for (let i = 0; i < 9; i++) { const xx = x - w * 0.4 + hash(seed, i) * w * 0.8, yy = base - h * (0.2 + 0.7 * hash(seed + 1, i)); ln(ctx, [[xx, yy], [xx + 14, yy + 90]], 6, '#3E6A34'); }
    ctx.globalAlpha = 0.35; ell(ctx, x - w * 0.12, base - h * 0.75, w * 0.08, h * 0.12, '#9C9688');
    ctx.restore();
  }
  // a pillowed granite block (Inca ashlar): soft rounded corners, a light top-left edge
  function ashlar(ctx, x, y, w, h, { col = GRANITE, lw = 5, seed = 1, a = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= a;
    rect(ctx, x, y, w, h, col, lw, Math.min(16, w * 0.2, h * 0.25));
    ctx.globalAlpha *= 0.45; ln(ctx, [[x + 10, y + h - 10], [x + 10, y + 12], [x + w - 14, y + 10]], 4, '#F4F1EA');
    ctx.globalAlpha = 0.25 * a; ln(ctx, [[x + w * 0.3, y + h * (0.4 + 0.3 * hash(seed, 1))], [x + w * 0.6, y + h * (0.5 + 0.2 * hash(seed, 2))]], 3, '#7E776A');
    ctx.restore();
  }
  // a wall of fitted stones: rows of uneven widths. lean: the top moves inward by lean px (towards cx).
  // off(i): per-stone [dx, dy] (earthquake bounce). returns the list of stones
  function incaWall(ctx, x0, x1, yb, h, { rows = 4, seed = 1, lean = 0, cx = null, off = null, lw = 5, skip = null } = {}) {
    const st = [], c = cx === null ? (x0 + x1) / 2 : cx; let k = 0;
    for (let r = 0; r < rows; r++) {
      const y1 = yb - h * r / rows, y0 = yb - h * (r + 1) / rows, u = (yb - (y0 + y1) / 2) / h;
      const sh = (x) => x + (c - x) / Math.max(1, Math.abs(c - x)) * lean * u * Math.min(1, Math.abs(c - x) / 300);
      let x = x0 + (r % 2 ? -30 : 0);
      while (x < x1 - 1) {
        const w = 90 + hash(seed, r, x | 0) * 90, xa = Math.max(x0, x), xb = Math.min(x1, x + w);
        if (xb - xa > 20) st.push({ i: k++, x: sh(xa), y: y0, w: xb - xa, h: y1 - y0, r });
        x += w;
      }
    }
    for (const s of st) { if (skip && skip(s)) continue; const o = off ? off(s.i) : [0, 0]; ashlar(ctx, s.x + o[0], s.y + o[1], s.w, s.h, { lw, seed: seed * 31 + s.i }); }
    return st;
  }
  // a stone house with a thatched roof seen from the front: trapezoid door, walls lean in
  function hut(ctx, x, yb, w, h, s = 1, { door = true, col = GRANITE } = {}) {
    const ti = 7 * s;
    poly(ctx, [[x - w / 2, yb], [x + w / 2, yb], [x + w / 2 - ti, yb - h], [x - w / 2 + ti, yb - h]], col, 4 * s + 1);
    ctx.save(); ctx.globalAlpha = 0.35; for (let r = 1; r < 3; r++) ln(ctx, [[x - w / 2 + ti * r / 3 + 3, yb - h * r / 3], [x + w / 2 - ti * r / 3 - 3, yb - h * r / 3]], 2.5 * s + 0.5); ctx.restore();
    if (door) poly(ctx, [[x - w * 0.13, yb], [x + w * 0.13, yb], [x + w * 0.09, yb - h * 0.72], [x - w * 0.09, yb - h * 0.72]], '#3A332C', 3 * s + 1);
    poly(ctx, [[x - w / 2 - 12 * s, yb - h + 6 * s], [x, yb - h - h * 0.95], [x + w / 2 + 12 * s, yb - h + 6 * s]], THATCH, 4 * s + 1);
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 1; i < 5; i++) { const u = i / 5; ln(ctx, [[x - (w / 2 + 12 * s) * (1 - u), yb - h + 6 * s - (h * 0.95 + 6 * s) * u], [x - (w / 2 + 12 * s) * (1 - u) + 10 * s, yb - h + 6 * s - (h * 0.95 + 6 * s) * u + 18 * s]], 2.5 * s, '#8A6A30'); } ctx.restore();
  }
  // the city on its ridge: terraces stepping down both sides, houses on top. xr: x-ray of the foundations (0..1), big: show the big hidden part
  function ridgeCity(ctx, cx, topY, s, { xr = 0, houses = true, body = GRASSD, deep = 520, stonesCol = GRANITE } = {}) {
    const n = 6, dy = 44 * s, h0 = 300 * s, dx = 46 * s;
    const L = (i) => cx - h0 - i * dx, R = (i) => cx + h0 + i * dx;
    poly(ctx, [[L(n) - 900 * s, topY + n * dy + 1500 * s], [L(n), topY + n * dy], [R(n), topY + n * dy], [R(n) + 900 * s, topY + n * dy + 1500 * s]], body, 6);
    for (let i = n - 1; i >= 0; i--) {
      const y0 = topY + i * dy, y1 = y0 + dy, a = L(i), b = R(i);
      rect(ctx, a, y0, b - a, dy * 0.55, i ? GRASSG : '#B7AE8A', 0);
      rect(ctx, a, y0 + dy * 0.55, b - a, dy * 0.45, GRANITE_D, 0);
      ln(ctx, [[a, y1], [a, y0], [b, y0], [b, y1]], 4 * s + 1);
      ln(ctx, [[a, y0 + dy * 0.55], [b, y0 + dy * 0.55]], 3 * s + 0.5);
    }
    if (xr > 0) {
      // the hidden part: foundations and rubble fill reaching far down into the mountain
      const top = topY + n * dy, bot = top + deep * s, aT = L(n) + 30 * s, bT = R(n) - 30 * s, aB = cx - h0 * 0.9, bB = cx + h0 * 0.9;
      ctx.save(); ctx.globalAlpha = xr;
      ctx.beginPath(); ctx.moveTo(aT, top); ctx.lineTo(bT, top); ctx.lineTo(bB, bot); ctx.lineTo(aB, bot); ctx.closePath();
      ctx.fillStyle = '#D9C9A6'; ctx.fill(); ctx.save(); ctx.clip();
      for (let r = 0; r < 40; r++) { const yy = top + r * 34 * s; if (yy > bot) break; for (let q = 0; q < 16; q++) { const w = (60 + hash(71, r, q) * 50) * s, xx = aT - 60 * s + q * 88 * s + (r % 2) * 40 * s; ashlar(ctx, xx, yy, w, 30 * s, { col: stonesCol, lw: 3, seed: r * 16 + q }); } }
      // drain channels
      ctx.globalAlpha = xr * 0.9; for (const fx of [-0.45, 0.1, 0.5]) ln(ctx, [[cx + fx * h0, top + 30 * s], [cx + fx * h0 + 20 * s, bot]], 10 * s, '#5E9BD0');
      ctx.restore();
      ctx.setLineDash([18, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#C8372D'; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    if (houses) for (const [hx, hw, hh] of [[-210, 110, 70], [-70, 130, 80], [80, 110, 66], [215, 120, 74]]) hut(ctx, cx + hx * s, topY, hw * s, hh * s, s);
    return { L, R, dy, n };
  }
  function llama(ctx, x, y, s, t, { step = 1, load = true, flip = false, sit = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
    shadow(ctx, 0, 2, 120, 0.2);
    const W0 = '#F3EDE2';
    if (!sit) for (const [lx, ph] of [[-70, 0], [-45, Math.PI], [55, Math.PI], [80, 0]]) { const sw = step ? Math.sin(t * 2 * Math.PI * 1.5 + ph) * 16 : 0; ln(ctx, [[lx, -150], [lx + sw, 0]], 15); ell(ctx, lx + sw + 4, -4, 12, 7, OL); }
    const by = sit ? -90 : -180;
    ell(ctx, 0, by, 115, 58, W0, 6);
    ctx.save(); ctx.globalAlpha = 0.3; for (let i = 0; i < 5; i++) ln(ctx, [[-80 + i * 38, by - 30], [-74 + i * 38, by - 10]], 4, '#B9AE9C'); ctx.restore();
    ln(ctx, [[85, by - 15], [118, by - 160]], 50, OL); ln(ctx, [[85, by - 15], [118, by - 160]], 36, W0);
    ell(ctx, 135, by - 172, 40, 27, W0, 6); ell(ctx, 170, by - 166, 12, 9, '#E4DBCB', 0);
    for (const ex of [108, 126]) { ln(ctx, [[ex, by - 190], [ex - 6, by - 232]], 10); ln(ctx, [[ex, by - 194], [ex - 5, by - 224]], 4, '#C8372D'); }
    ell(ctx, 146, by - 178, 5, 7, OL);
    if (load) { rect(ctx, -75, by - 62, 140, 22, '#2E4D7A', 4, 4); rect(ctx, -62, by - 50, 54, 64, '#B5563A', 4, 10); rect(ctx, 6, by - 50, 54, 64, '#D9A441', 4, 10); ln(ctx, [[-62, by - 20], [-8, by - 20]], 4, '#F2EBDD'); }
    ctx.restore();
  }
  // a round hammerstone held below a hand point
  function hammerstone(k, hand, r = 42) { ell(k, hand[0] + 16, hand[1] + r + 6, r, r * 0.92, '#8E8B84', 7); ctx0(k, () => { k.globalAlpha = 0.4; ell(k, hand[0] + 6, hand[1] + r - 6, r * 0.35, r * 0.25, '#C9C6BE'); }); }
  function ctx0(k, f) { k.save(); f(); k.restore(); }
  function redX(ctx, x, y, r, t, t0) {
    const a = t - t0; if (a < 0) return; const k = a < 0.1 ? lerp(1.6, 1, a / 0.1) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const sg of [1, -1]) { ln(ctx, [[-r, -r * sg], [r, r * sg]], 30, OL); ln(ctx, [[-r, -r * sg], [r, r * sg]], 18, '#C8372D'); } ctx.restore();
  }
  function rainStreaks(ctx, t, a = 0.5, n = 140) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#DDE8F2'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = hash(201, i) * 1300 - 100, y = ((hash(202, i) * 2100 + t * 1900) % 2100) - 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 56); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- Byzantine / Hagia Sophia building parts ----------
  const OUTFIT = 'byz';
  const PLASTER = '#D9A27A', PLASTER_D = '#B98060', LEAD = '#93A0AC', LEAD_D = '#6C7A88', BRICK = '#B9654A', MORTAR = '#EADFC6', WOOD = '#9A6A3E', SEA = '#4F86B8';
  function cSky(ctx, c, { warm = false, dark = 0 } = {}) {
    sky(ctx, warm ? '#F0956A' : '#7DB4E0', warm ? '#FBD9A8' : '#F1E8D6', warm ? '#F5B886' : '#BFDDF0');
    if (dark) { ctx.save(); ctx.globalAlpha = dark; ctx.fillStyle = '#2A2630'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // the Bosporus behind the city: a strip of sea with the far shore
  function bosporus(ctx, y, { warm = false } = {}) {
    mountains(ctx, 77, y - 40, 30, warm ? '#B9907A' : '#9FB59A', { lw: 4, f: 1 / 500 });
    poly(ctx, [[-1600, y], [2700, y], [2700, y + 90], [-1600, y + 90]], warm ? '#D08A6A' : SEA, 4);
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 14; i++) ln(ctx, [[-200 + i * 110, y + 30 + (i % 3) * 18], [-150 + i * 110, y + 30 + (i % 3) * 18]], 4, '#E8F2FA'); ctx.restore();
  }
  function arched(ctx, x, yb, w, h, col = '#3B3630', lw = 4) { ctx.beginPath(); ctx.roundRect(x - w / 2, yb - h, w, h, [w / 2, w / 2, 0, 0]); ctx.fillStyle = col; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.stroke(); } }
  // a ribbed lead dome: centre x, base y, half width rx, height ry
  function domeShape(ctx, x, yb, rx, ry, { col = LEAD, lw = 6, ribs = 9, glow = 0 } = {}) {
    ctx.beginPath(); ctx.moveTo(x - rx, yb); ctx.ellipse(x, yb, rx, ry, 0, Math.PI, 0); ctx.closePath();
    const g = ctx.createLinearGradient(x - rx, yb - ry, x + rx, yb); g.addColorStop(0, shade2(col, 1.12)); g.addColorStop(1, shade2(col, 0.8));
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.35;
    for (let i = 1; i < ribs; i++) { const u = i / ribs, a = Math.PI * (1 - u), bx = x + rx * Math.cos(a); ctx.beginPath(); ctx.moveTo(x, yb - ry); ctx.quadraticCurveTo(x + (bx - x) * 0.9, yb - ry * 0.75, bx, yb); ctx.lineWidth = Math.max(2, lw * 0.5); ctx.strokeStyle = LEAD_D; ctx.stroke(); }
    ctx.restore();
    if (glow) { ctx.save(); ctx.globalAlpha = glow; ctx.lineWidth = lw * 2; ctx.strokeStyle = '#FFE08A'; ctx.beginPath(); ctx.ellipse(x, yb, rx, ry, 0, Math.PI, 0); ctx.stroke(); ctx.restore(); }
  }
  function shade2(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.min(255, Math.round(v * f))); return `rgb(${c.join(',')})`; }
  // the drum under the dome with its ring of windows (front half visible: 20 of 40). nWin: how many are open
  function drum(ctx, x, yb, rx, h, s, { nWin = 20, light = 0 } = {}) {
    rect(ctx, x - rx, yb - h, rx * 2, h, PLASTER, 5 * s + 1);
    for (let i = 0; i < 20; i++) {
      const a = Math.PI * (i + 0.5) / 20, wx = x - rx * Math.cos(a), ww = 16 * s * Math.sin(a) + 2;
      if (i >= nWin) continue;
      arched(ctx, wx, yb - h * 0.18, ww, h * 0.6, light ? `rgba(255,214,120,${0.6 + 0.4 * light})` : '#3B3630', Math.max(1.5, 2.5 * s));
    }
  }
  // Hagia Sophia from the west: body, buttress towers, the big semi-dome in front, the drum and the main dome.
  // o.dome: 0..1 how far the main dome is built; o.ry: dome height (105 first dome, 140 rebuilt); o.fall: 0..1 collapse
  function hagia(ctx, cx, by, s, o = {}) {
    const dome = o.dome === undefined ? 1 : o.dome, ry = (o.ry || 140) * s, nWin = o.nWin === undefined ? 20 : o.nWin;
    shadow(ctx, cx, by + 6, 520 * s, 0.22);
    // buttress towers at the corners
    for (const sx of [-1, 1]) { const x = cx + sx * 430 * s; rect(ctx, x - 62 * s, by - 520 * s, 124 * s, 520 * s, PLASTER_D, 6 * s + 1); poly(ctx, [[x - 70 * s, by - 520 * s], [x + 70 * s, by - 520 * s], [x + 40 * s, by - 560 * s], [x - 40 * s, by - 560 * s]], LEAD, 5 * s + 1); for (const yy of [-430, -300]) arched(ctx, x, by + yy * s, 34 * s, 70 * s, '#3B3630', 3 * s + 1); }
    // tympanum wall rising behind the semi-dome, up to the drum
    rect(ctx, cx - 300 * s, by - 480 * s, 600 * s, 160 * s, PLASTER, 6 * s + 1);
    for (let i = 0; i < 7; i++) arched(ctx, cx - 210 * s + i * 70 * s, by - 350 * s, 30 * s, 70 * s, '#3B3630', 3 * s + 1);
    // main body
    rect(ctx, cx - 470 * s, by - 330 * s, 940 * s, 330 * s, PLASTER, 6 * s + 1);
    ctx.save(); ctx.globalAlpha = 0.25; for (let r = 1; r < 5; r++) ln(ctx, [[cx - 466 * s, by - r * 66 * s], [cx + 466 * s, by - r * 66 * s]], 2 * s + 1, PLASTER_D); ctx.restore();
    for (let i = 0; i < 9; i++) arched(ctx, cx - 400 * s + i * 100 * s, by - 190 * s, 40 * s, 90 * s, '#3B3630', 3 * s + 1);
    for (let i = 0; i < 5; i++) arched(ctx, cx - 200 * s + i * 100 * s, by, 56 * s, 110 * s, '#2E2A26', 4 * s + 1);
    // small half domes on the sides of the body
    for (const sx of [-1, 1]) domeShape(ctx, cx + sx * 300 * s, by - 330 * s, 90 * s, 55 * s, { lw: 5 * s + 1, ribs: 5 });
    // the drum and the main dome
    if (o.fall) {
      drum(ctx, cx, by - 470 * s, 220 * s, 55 * s, s, { nWin });
    } else {
      drum(ctx, cx, by - 470 * s, 220 * s, 55 * s, s, { nWin, light: o.light || 0 });
      if (dome > 0) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 400 * s, by - 525 * s - ry * dome - 8, 800 * s, ry * dome + 9); ctx.clip(); domeShape(ctx, cx, by - 525 * s, 225 * s, ry, { lw: 6 * s + 1, ribs: 11, glow: o.glow || 0 }); ctx.restore(); if (dome < 1) ln(ctx, [[cx - Math.sqrt(Math.max(0, 1 - (1 - dome) ** 2)) * 225 * s, by - 525 * s - ry * dome], [cx + Math.sqrt(Math.max(0, 1 - (1 - dome) ** 2)) * 225 * s, by - 525 * s - ry * dome]], 6 * s + 1); }
    }
    // big semi-dome in front of the drum
    domeShape(ctx, cx, by - 330 * s, 260 * s, 150 * s, { lw: 6 * s + 1, ribs: 9 });
  }
  // a wooden scaffold that stands on the ground at yb, from x0 to x1, up to height h
  function scaffold(ctx, x0, x1, yb, h, s = 1) {
    for (let x = x0; x <= x1 + 1; x += (x1 - x0) / 3) ln(ctx, [[x, yb], [x, yb - h]], 9 * s, '#7A4E2D');
    for (let y = yb - h * 0.33; y > yb - h - 1; y -= h * 0.33) { rect(ctx, x0 - 10 * s, y - 8 * s, x1 - x0 + 20 * s, 14 * s, WOOD, 4 * s); }
    ctx.save(); ctx.globalAlpha = 0.7; for (let x = x0; x < x1 - 1; x += (x1 - x0) / 3) ln(ctx, [[x, yb], [x + (x1 - x0) / 3, yb - h * 0.33]], 5 * s, '#7A4E2D'); ctx.restore();
  }
  function flatBrick(ctx, x, y, w = 70, h = 16, col = BRICK) { rect(ctx, x - w / 2, y - h, w, h, col, 3.5, 3); }
  function kiln(ctx, x, yb, s, t) {
    smoke(ctx, x, yb - 300 * s, t, 3, { s: 0.9 * s, rise: 600, n: 7, col: '190,185,180', a: 0.5 });
    ctx.beginPath(); ctx.moveTo(x - 190 * s, yb); ctx.quadraticCurveTo(x - 200 * s, yb - 300 * s, x, yb - 320 * s); ctx.quadraticCurveTo(x + 200 * s, yb - 300 * s, x + 190 * s, yb); ctx.closePath();
    ctx.fillStyle = '#B9805C'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.3; for (let r = 1; r < 6; r++) ln(ctx, [[x - 220 * s, yb - r * 55 * s], [x + 220 * s, yb - r * 55 * s]], 3, '#7A4E2D'); ctx.restore();
    rect(ctx, x - 40 * s, yb - 330 * s, 80 * s, 26 * s, '#9A6A4E', 5);
    arched(ctx, x, yb, 120 * s, 120 * s, '#2A1A12', 5);
    fire(ctx, x, yb - 4, 0.5 * s, t);
  }
  // a treadwheel hoist: wheel on a frame, a rope from the axle over a pulley on a tall mast down to a basket
  function treadwheel(ctx, x, yb, r, t, rot) {
    ln(ctx, [[x - r * 0.9, yb], [x, yb - r - 20]], 14, '#6E4A2A'); ln(ctx, [[x + r * 0.9, yb], [x, yb - r - 20]], 14, '#6E4A2A');
    ell(ctx, x, yb - r - 20, r, r, null, 0);
    ctx.beginPath(); ctx.arc(x, yb - r - 20, r, 0, Math.PI * 2); ctx.lineWidth = 34; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = WOOD; ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4; ln(ctx, [[x, yb - r - 20], [x + Math.cos(a) * r, yb - r - 20 + Math.sin(a) * r]], 10, '#7A4E2D'); }
    ell(ctx, x, yb - r - 20, 26, 26, '#6E4A2A', 5);
  }
  // Justinian: a worker figure in a purple robe with a gold crown
  const crown = (k) => { poly(k, [[-48, -452], [48, -452], [56, -500], [30, -478], [0, -512], [-30, -478], [-56, -500]], '#E2B13C', 5); ell(k, 0, -470, 8, 8, '#C8372D'); };

  // ---------- the shots ----------
  const SH = {};
  const wordT = (si, w) => S.wt(si, w);
  const GROUND = (ctx, y, col = '#C9B98A') => poly(ctx, [[-1200, y], [2400, y], [2400, 3200], [-1200, 3200]], col, 5);
  const PAVE = (ctx, y) => { GROUND(ctx, y, '#D2C29A'); ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 30; i++) ln(ctx, [[-300 + i * 80, y + 10], [-340 + i * 80, y + 400]], 3, '#8A7A5A'); ctx.restore(); };

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / (d * 0.6));
    const c = { x: 540, y: lerp(640, 1000, u), z: lerp(2.1, 1.0, u) };
    cSky(ctx, c); cam(ctx, c, () => clouds(ctx, t, 300, 5), 0.15);
    cam(ctx, c, () => bosporus(ctx, 1240), 0.4);
    cam(ctx, c, () => {
      PAVE(ctx, 1420);
      const cr = clamp((t - S.crackT) / 0.25);
      const sh = t >= S.crackT && t < S.crackT + 0.5 ? Math.sin(t * 60) * 4 : 0;
      ctx.save(); ctx.translate(sh, 0); hagia(ctx, 540, 1420, 0.95); ctx.restore();
      if (cr > 0) {
        // a red crack runs over the dome, a few chunks break off
        const pts = [[430, 905], [470, 878], [455, 852], [520, 828], [556, 802], [600, 812]]; const n = Math.max(2, Math.ceil(cr * pts.length));
        ln(ctx, pts.slice(0, n), 16, OL); ln(ctx, pts.slice(0, n), 8, '#C8372D');
        for (let i = 0; i < 4; i++) { const a = t - S.crackT - 0.1 * i; if (a > 0) poly(ctx, [[0, 0], [26, 6], [18, 28], [-6, 20]].map(([px, py]) => [470 + i * 36 + px, 860 + a * a * 900 + i * 10 + py]), LEAD, 4); }
      }
      K(ctx, { x: 190, y: 1690, t, pose: 'down', pose2: 'point', k: clamp((lt - 1.2) / 0.4) });
    });
    label(ctx, 'BIGGEST DOME', 540, 450, { size: 62, t, t0: S.stampBig - 0.6, rot: -0.03 });
    label(ctx, '1,000 YEARS', 540, 580, { size: 62, t, t0: S.stampBig, red: true, rot: 0.03 });
  };

  SH.emperor = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.05, eio(lt / d)) };
    const burn = clamp((t - S.fireT + 0.8) / 0.6);
    cSky(ctx, c, { dark: 0.25 * burn }); clouds(ctx, t, 260, 15);
    cam(ctx, c, () => bosporus(ctx, 1180), 0.35);
    cam(ctx, c, () => {
      PAVE(ctx, 1380);
      // the old basilica with its wooden roof, burning after the riots
      const bx = 700, by = 1380;
      rect(ctx, bx - 300, by - 300, 600, 300, '#C9B08A', 6);
      for (let i = 0; i < 5; i++) arched(ctx, bx - 220 + i * 110, by - 120, 50, 110, '#3B3630', 4);
      poly(ctx, [[bx - 330, by - 300], [bx, by - 470], [bx + 330, by - 300]], burn > 0.5 ? '#4A3A30' : '#8A5A3A', 6);
      if (burn > 0) { for (const [fx, fs] of [[bx - 200, 1.2], [bx, 1.6], [bx + 180, 1.1], [bx - 90, 0.9]]) fire(ctx, fx, by - 320, fs, t + fx, burn); smoke(ctx, bx, by - 500, t, 9, { s: 1.6, rise: 700, n: 9, col: '80,72,70', a: 0.6 }); }
      // Justinian orders the new church; Karim holds the plan
      worker(ctx, 300, 1560, 1.0, { t, i: 0, col: '#6B2E6E', hands: () => [[-70, -190], [160, -330]], front: (k) => crown(k) });
      const kx = 120, ky = 1700;
      K(ctx, { x: kx, y: ky, t, arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [235, -620, -40, 'fist'],
        prop: (k, hands) => { const h = hands[1]; rect(k, h[0] - 20, h[1] - 150, 150, 210, '#F1E6CC', 6, 8); ctx0(k, () => { k.globalAlpha = 0.7; k.beginPath(); k.ellipse(h[0] + 55, h[1] - 30, 46, 30, 0, Math.PI, 0); k.lineWidth = 6; k.strokeStyle = '#2F5E9E'; k.stroke(); rect(k, h[0] + 9, h[1] - 30, 92, 50, null, 0); k.strokeStyle = '#2F5E9E'; k.lineWidth = 6; k.strokeRect(h[0] + 9, h[1] - 30, 92, 50); }); } });
    });
    label(ctx, '532 AD', 540, 450, { size: 76, t, t0: S.stamp532, rot: -0.03 });
    label(ctx, 'RIOTS', 540, 590, { size: 62, t, t0: wordT(1, 'riots'), red: true, rot: 0.03 });
  };

  SH.crowd = (ctx, t, lt, d) => {
    const c = { x: lerp(500, 580, eio(lt / d)), y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 25);
    cam(ctx, c, () => bosporus(ctx, 1150), 0.35);
    cam(ctx, c, () => {
      PAVE(ctx, 1330);
      // the church half built: walls and piers up, scaffolds standing on the ground
      const by = 1330;
      rect(ctx, 120, by - 300, 940, 300, PLASTER, 6);
      for (let i = 0; i < 9; i++) arched(ctx, 190 + i * 100, by - 160, 40, 90, '#3B3630', 4);
      for (const x of [300, 880]) { rect(ctx, x - 60, by - 430, 120, 430, PLASTER_D, 6); for (let r = 0; r < 8; r++) ln(ctx, [[x - 56, by - 430 + r * 52], [x + 56, by - 430 + r * 52]], 3, '#9A6A4E'); }
      // scaffolds stand on the ground around the piers
      scaffold(ctx, 200, 420, by, 430, 0.9); scaffold(ctx, 760, 980, by, 430, 0.9);
      // workers on the top platforms pass bricks, a line of carriers below
      worker(ctx, 230, by - 437, 0.55, { t, i: 1, pose: 'pass' }); worker(ctx, 950, by - 437, 0.55, { t: t + 0.4, i: 4, pose: 'pass', flip: true });
      for (let i = 0; i < 6; i++) { const x = ((i * 190 + lt * 70) % 1150) - 40; worker(ctx, x, 1460 + (i % 2) * 30, 0.62, { t: t + i * 0.3, i: i + 2, pose: 'carry', step: 1, flip: i % 2 === 1, front: (k, hl, hr) => rect(k, hl[0] - 20, hl[1] - 46, (hr[0] - hl[0]) + 40, 46, '#9A6A3E', 4, 6) }); }
      // Karim carries a basket of bricks over his head and walks with the line
      const kx = lerp(160, 300, clamp(lt / d)), ky = 1700;
      K(ctx, { x: kx, y: ky, t, step: 1, pose: 'lift', prop: (k, hands) => { const a = hands[-1], b = hands[1]; poly(k, [[a[0] - 40, a[1] + 8], [b[0] + 40, b[1] + 8], [b[0] + 26, b[1] - 60], [a[0] - 26, a[1] - 60]], '#C9A257', 6); for (let q = 0; q < 4; q++) flatBrick(k, a[0] + 10 + q * 66, a[1] - 60, 64, 18); } });
    });
    label(ctx, '10,000 WORKERS', 540, 450, { size: 60, t, t0: S.stamp10k, red: true, rot: -0.03 });
    label(ctx, 'UNDER 6 YEARS', 540, 590, { size: 58, t, t0: S.stamp6, rot: 0.03 });
  };

  SH.muscle = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 35);
    cam(ctx, c, () => bosporus(ctx, 1200), 0.35);
    cam(ctx, c, () => {
      const G0 = 1560;
      PAVE(ctx, G0);
      // wall being raised on the right, the treadwheel hoist on the left
      rect(ctx, 760, G0 - 700, 360, 700, PLASTER, 6); for (let r = 1; r < 12; r++) ln(ctx, [[764, G0 - r * 58], [1116, G0 - r * 58]], 3, '#9A6A4E');
      const nh = S.liftHits.filter((h) => t >= h).length;
      const lift = nh * 120 + (t > S.liftHits[S.liftHits.length - 1] + 0.3 ? 0 : 0);
      const rot = nh * 0.9 + (lt * 0.05);
      // mast with a pulley at the top of the wall
      ln(ctx, [[690, G0], [690, G0 - 820]], 16, '#6E4A2A'); ln(ctx, [[690, G0 - 820], [840, G0 - 820]], 14, '#6E4A2A'); ell(ctx, 840, G0 - 808, 18, 18, '#7A4E2D', 5);
      const by = G0 - 60 - lift;
      rope(ctx, [[360, G0 - 240], [690, G0 - 808], [840, G0 - 826], [858, G0 - 808], [858, by - 80]], 5);
      // basket of bricks rising to the top of the wall
      poly(ctx, [[800, by], [916, by], [930, by - 80], [786, by - 80]], '#C9A257', 5); for (let q = 0; q < 3; q++) flatBrick(ctx, 815 + q * 45, by - 80, 44, 16);
      treadwheel(ctx, 360, G0, 220, t, rot);
      // a worker walks inside the wheel: his feet on the rim at the bottom
      worker(ctx, 360, G0 - 30, 0.62, { t, i: 3, step: 1, pose: 'walk' });
      // Karim pulls the guide rope with both hands: each hard pull = one hit
      const kx = 570, ky = 1690, pull = (tt) => { const q = (((tt + 0.27) % 1) + 1) % 1; return q < 0.65 ? ease.inOutQuad(q / 0.65) : q < 0.77 ? 1 : q < 0.87 ? 1 - ease.inQuad((q - 0.77) / 0.1) : 0; };
      const arms = (side, tt) => { const k = t < S.liftHits[0] - 0.8 ? 0.4 : pull(tt + 0.1); return side < 0 ? [190, -1000 + 360 * (1 - k), 20, 'fist'] : [200, -880 + 360 * (1 - k), -20, 'fist']; };
      const top = kHand(kx, ky, arms(1, t - 0.1), t);
      rope(ctx, [[858, by], [858, by + 30], top, [top[0] - 10, 1690]], 5);
      K(ctx, { x: kx, y: ky, t, arms });
    });
    const icons = [[330, S.xEngine, 'gear'], [750, S.xSteel, 'beam']];
    for (const [ix, t0, kind] of icons) {
      if (t < t0 - 0.35 || PUNCH.on) continue;
      ell(ctx, ix, 470, 100, 100, '#F4E6C4', 6);
      if (kind === 'gear') { ell(ctx, ix, 470, 50, 50, '#8E9AA6', 6); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; rect(ctx, ix + Math.cos(a) * 56 - 12, 470 + Math.sin(a) * 56 - 12, 24, 24, '#8E9AA6', 4, 4); } ell(ctx, ix, 470, 16, 16, '#F4E6C4', 5); }
      if (kind === 'beam') { poly(ctx, [[ix - 60, 420], [ix + 60, 420], [ix + 60, 440], [ix + 12, 440], [ix + 12, 500], [ix + 60, 500], [ix + 60, 520], [ix - 60, 520], [ix - 60, 500], [ix - 12, 500], [ix - 12, 440], [ix - 60, 440]], '#7E8894', 5); }
      redX(ctx, ix, 470, 66, t, t0);
    }
    label(ctx, 'ROPES + MUSCLE', 540, 640, { size: 56, t, t0: wordT(3, 'muscle'), red: true, rot: 0.02 });
  };

  SH.bricks = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.04, eio(lt / d)) };
    cSky(ctx, c); clouds(ctx, t, 260, 45);
    cam(ctx, c, () => bosporus(ctx, 1200), 0.35);
    cam(ctx, c, () => {
      const G0 = 1520;
      PAVE(ctx, G0);
      kiln(ctx, 820, G0, 1.0, t);
      // a stack of flat bricks grows by one at each hit; the brick maker lays them from the kiln
      const nh = S.brickHits.filter((h) => t >= h).length;
      const SX = 520, base = G0;
      for (let r = 0; r < 6 + nh; r++) for (let q = 0; q < 3; q++) { if (r >= 6 + nh - 1 && q > 0 && r >= 6) continue; flatBrick(ctx, SX - 70 + q * 70 + (r % 2) * 10, base - r * 18, 68, 18); }
      const topY = base - (6 + nh) * 18;
      const wx = 610, ws = 0.82;
      worker(ctx, wx, G0 + 4, ws, { t, i: 5, flip: true, col: '#7D6A55', hands: (tt) => { const y = poundY(tt, -420, (topY - 18 - G0) / ws); return [[(wx - SX - 10) / ws, y], [(wx - SX + 50) / ws, y]]; }, front: (k, hl, hr) => { const mid = (hl[0] + hr[0]) / 2; rect(k, mid - 40, hl[1] - 4, 80, 22, BRICK, 4, 3); } });
      // Karim shows how thin and light one brick is: held in one hand at his side, the other points to a heavy stone block
      const kx = 170, ky = 1690, up = clamp((t - S.lighterT + 0.3) / 0.35);
      ashlar(ctx, 250, 1560, 150, 120, { col: '#B9B1A2', seed: 4 });
      K(ctx, { x: kx, y: ky, t, arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [lerp(235, 250, up), lerp(-620, -930, up), -40, 'fist'], prop: (k, hands) => { const h = hands[1]; rect(k, h[0] - 46, h[1] - 6, 92, 22, BRICK, 5, 3); } });
    });
    label(ctx, 'THIN FLAT BRICKS', 540, 450, { size: 58, t, t0: wordT(4, 'flat'), rot: -0.03 });
    label(ctx, 'LIGHTER THAN STONE', 540, 590, { size: 54, t, t0: S.lighterT, red: true, rot: 0.03 });
  };

  SH.mortar = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 55);
    cam(ctx, c, () => {
      const G0 = 1560;
      PAVE(ctx, G0);
      // a big cut-away of the wall behind: thin bricks, mortar joints almost as thick
      const X0 = 420, X1 = 1060, TOP = 820;
      rect(ctx, X0, TOP, X1 - X0, G0 - TOP, MORTAR, 6);
      for (let y = G0 - 10, r = 0; y > TOP + 30; y -= 66, r++) for (let x = X0 + 10 - (r % 2) * 60; x < X1 - 10; x += 130) { const xa = Math.max(X0 + 8, x), xb = Math.min(X1 - 8, x + 120); if (xb - xa > 20) rect(ctx, xa, y - 36, xb - xa, 36, BRICK, 3.5, 3); }
      ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = '#C8372D'; ctx.lineWidth = 6; if (t >= S.thickT) { ctx.strokeRect(X1 - 200, G0 - 10 - 66 * 3 - 30, 180, 30); } ctx.restore();
      // Karim builds a little pier beside the wall: one brick per hit, each on a thick bed of mortar
      const nh = S.layHits.filter((h) => t >= h).length;
      const PX = 330, base = G0;
      for (let i = 0; i < nh + 2; i++) { const y = base - i * 66; rect(ctx, PX - 70, y - 30, 140, 30, MORTAR, 4, 4); rect(ctx, PX - 66, y - 66, 132, 36, BRICK, 4, 3); }
      const topY = base - (nh + 2) * 66;
      rect(ctx, PX - 70, topY - 30, 140, 30, MORTAR, 4, 4);
      const kx = 170, ky = G0 + 6;
      const bot = (topY - 30 - ky) / KS + 120 - 18;
      K(ctx, { x: kx, y: ky, t, arms: (side, tt) => side < 0 ? [-168, -400, -22, 'fist'] : [(PX - kx) / KS, poundY(tt + 0.1, bot - 260, bot), -30, 'fist'],
        prop: (k, hands) => { const h = hands[1]; rect(k, h[0] - 157, h[1] + 6, 314, 86, BRICK, 12, 8); } });
      for (const h of S.layHits) chips(ctx, PX, topY - 20, t, h, 0.6, Math.round(h * 10), '234,223,198');
      // a mason spreads mortar on the wall top with a trowel
      worker(ctx, 960, TOP, 0.7, { t, i: 6, pose: 'trowel', flip: true, col: '#5E6E8C', front: (k, hl, hr) => poly(k, [[hr[0] - 6, hr[1]], [hr[0] + 40, hr[1] + 10], [hr[0] + 6, hr[1] + 24]], '#AEB6C0', 4) });
    });
    label(ctx, 'MORTAR', 540, 450, { size: 66, t, t0: wordT(5, 'mortar'), rot: -0.03 });
    label(ctx, 'THICK AS A BRICK', 540, 590, { size: 54, t, t0: S.thickT, red: true, rot: 0.03 });
  };

  // the pendentive diagram (front elevation): two piers, a round arch, the curved triangles above it, the ring on top
  function pendentives(ctx, t, { arch = 1, pend = 0, ring = 0, lean = 0, dome = 0, domeRy = 130, light = 0 } = {}) {
    const X0 = 220, X1 = 860, PB = 1560, PT = 1020, R = (X1 - X0) / 2, CX = (X0 + X1) / 2, RY = PT - R;
    const pier = (x0, x1, dir) => poly(ctx, [[x0, PB], [x1, PB], [x1 + dir * lean, PT], [x0 + dir * lean, PT]], PLASTER_D, 6);
    // the back arch (far side), faint
    ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(CX, PT - 40, R - 40, Math.PI, 0); ctx.lineWidth = 30; ctx.strokeStyle = PLASTER_D; ctx.stroke(); ctx.restore();
    pier(X0 - 90, X0, -1); pier(X1, X1 + 90, 1);
    if (pend > 0) {
      ctx.save(); ctx.globalAlpha = pend;
      for (const sx of [-1, 1]) {
        const ex = sx < 0 ? X0 - 90 + -lean : X1 + 90 + lean;
        ctx.beginPath(); ctx.moveTo(sx < 0 ? X0 - lean : X1 + lean, PT); ctx.lineTo(ex, PT); ctx.lineTo(ex, RY); ctx.lineTo(CX, RY);
        ctx.arc(CX, PT, R + lean, -Math.PI / 2, sx < 0 ? -Math.PI : 0, sx < 0); ctx.closePath();
        ctx.fillStyle = '#E6B98A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.globalAlpha = 0.3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(CX, PT, R + i * 30, Math.PI, 2 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = '#9A6A4E'; ctx.stroke(); } ctx.restore();
      }
      ctx.restore();
    }
    if (arch > 0) {
      ctx.save(); ctx.beginPath(); ctx.arc(CX, PT, R + lean, Math.PI, Math.PI + Math.PI * arch); ctx.lineWidth = 70; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 58; ctx.strokeStyle = PLASTER; ctx.stroke();
      ctx.globalAlpha = 0.4; for (let i = 0; i <= 14 * arch; i++) { const a = Math.PI + i * Math.PI / 14; ln(ctx, [[CX + (R + lean - 30) * Math.cos(a), PT + (R + lean - 30) * Math.sin(a)], [CX + (R + lean + 30) * Math.cos(a), PT + (R + lean + 30) * Math.sin(a)]], 3, '#9A6A4E'); } ctx.restore();
    }
    if (ring > 0) {
      ctx.save(); ctx.globalAlpha = ring; ctx.beginPath(); ctx.ellipse(CX, RY, R + 90 + lean, 46, 0, 0, Math.PI * 2); ctx.lineWidth = 34; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = '#F4E6C4'; ctx.stroke(); ctx.restore();
    }
    if (dome > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, RY - domeRy * 1.3 * dome - 10, 1080, domeRy * 1.3 * dome + 12); ctx.clip(); domeShape(ctx, CX, RY, R + 90 + lean, domeRy * 1.3, { ribs: 13, glow: light }); ctx.restore(); drum(ctx, CX, RY + 14, R + 90 + lean, 0, 1, { nWin: 0 }); }
    return { X0, X1, PB, PT, R, CX, RY };
  }

  SH.arches = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 65);
    cam(ctx, c, () => {
      PAVE(ctx, 1560);
      ctx.save(); ctx.translate(600, 1560); ctx.scale(0.8, 0.8); ctx.translate(-540, -1560);
      const arch = clamp((t - S.archT[0] + 0.3) / 0.8);
      // wooden centering under the arch while it is built
      if (arch < 1) { ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(540, 1020, 280, Math.PI, 0); ctx.lineWidth = 12; ctx.strokeStyle = WOOD; ctx.stroke(); for (const x of [300, 420, 540, 660, 780]) ln(ctx, [[x, 1560], [x, 1020 - Math.sqrt(Math.max(0, 280 * 280 - (x - 540) ** 2))]], 10, '#7A4E2D'); ctx.restore(); }
      pendentives(ctx, t, { arch, pend: clamp((t - S.pendT) / 0.4), ring: clamp((t - S.circleT) / 0.3) });
      worker(ctx, 680, 1560, 0.6, { t, i: 2, pose: 'pass', flip: true });
      ctx.restore();
      K(ctx, { x: 150, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.6) / 0.4) });
    });
    label(ctx, '4 ARCHES + 4 PIERS', 540, 450, { size: 54, t, t0: S.archT[1], rot: -0.03 });
    label(ctx, 'PENDENTIVES', 540, 590, { size: 62, t, t0: S.pendT, red: true, rot: 0.03 });
    label(ctx, 'SQUARE → CIRCLE', 540, 730, { size: 52, t, t0: S.circleT, rot: -0.02 });
  };

  SH.dome = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(980, 1000, eio(lt / d)), z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 240, 75);
    cam(ctx, c, () => bosporus(ctx, 1300), 0.35);
    cam(ctx, c, () => {
      PAVE(ctx, 1460);
      const dk = clamp((t - S.domeT + 0.2) / 1.4), nWin = Math.floor(clamp((t - S.winT) / 0.8) * 20);
      hagia(ctx, 540, 1460, 1.0, { dome: dk, ry: 105, nWin: t >= S.winT ? nWin : 0 });
      // the width, side to side
      if (t >= S.stamp30) { const k = clamp((t - S.stamp30) / 0.3), y = 1460 - 525 - 20; ln(ctx, [[540 - 225 * k, y], [540 + 225 * k, y]], 8, '#C8372D'); if (k >= 1) { poly(ctx, [[315, y], [340, y - 16], [340, y + 16]], '#C8372D', 0); poly(ctx, [[765, y], [740, y - 16], [740, y + 16]], '#C8372D', 0); } }
      // scaffold standing on the roof by the drum, a worker on it
      scaffold(ctx, 770, 880, 1460 - 330, 160, 0.7);
      worker(ctx, 830, 1460 - 490, 0.42, { t, i: 3, pose: 'pass', flip: true });
      K(ctx, { x: 170, y: 1690, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.3) / 0.4) });
    });
    label(ctx, 'OVER 30 M WIDE', 540, 450, { size: 58, t, t0: S.stamp30, red: true, rot: -0.03 });
    label(ctx, '40 WINDOWS', 540, 590, { size: 62, t, t0: S.winT, rot: 0.03 });
  };

  SH.light = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.06, eio(lt / d)) };
    // inside: warm dark hall, the dome above on its ring of windows, light shafts down to the floor
    sky(ctx, '#3A2A22', '#6E4E36');
    cam(ctx, c, () => {
      const fl = clamp((t - S.floatT + 0.2) / 0.5), lift = 26 * fl;
      poly(ctx, [[-600, 1560], [1700, 1560], [1700, 3000], [-600, 3000]], '#8A6A4A', 6);
      ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 12; i++) ln(ctx, [[-100 + i * 110, 1560], [-300 + i * 140, 2100]], 3, '#3A2A1E'); ctx.restore();
      // walls and arcades
      rect(ctx, -100, 700, 1280, 860, '#9A7A5A', 6);
      for (let i = 0; i < 6; i++) { arched(ctx, 90 + i * 180, 1560, 120, 360, '#4A382A', 5); arched(ctx, 90 + i * 180, 1100, 80, 160, '#4A382A', 4); }
      // the dome from below: a big half disc of gold mosaic, a ring of 20 glowing windows at its base
      ctx.save(); ctx.translate(0, -lift);
      ctx.beginPath(); ctx.ellipse(540, 700, 520, 470, 0, Math.PI, 0); ctx.closePath(); const g = ctx.createRadialGradient(540, 420, 40, 540, 600, 520); g.addColorStop(0, '#F2D27A'); g.addColorStop(1, '#B9893C'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.globalAlpha = 0.3; for (let i = 1; i < 16; i++) { const a = Math.PI * (1 + i / 16); ln(ctx, [[540, 300], [540 + 520 * Math.cos(a), 700 + 470 * Math.sin(a)]], 4, '#8A6A2A'); } ctx.restore();
      ctx.restore();
      // the window ring: between dome and wall there is only light, so the dome seems to hover
      rect(ctx, 20, 700 - lift, 1040, 70 + lift, '#FFE9B0', 0);
      for (let i = 0; i < 14; i++) { const x = 60 + i * 72; rect(ctx, x - 6, 700 - lift, 12, 70 + lift, '#9A7A5A', 3); }
      ctx.save(); ctx.globalAlpha = 0.22 + 0.1 * fl; ctx.fillStyle = '#FFF1C8';
      for (const [x0, x1] of [[200, 120], [420, 380], [660, 700], [880, 960]]) { ctx.beginPath(); ctx.moveTo(x0 - 20, 770); ctx.lineTo(x0 + 20, 770); ctx.lineTo(x1 + 110, 1560); ctx.lineTo(x1 - 60, 1560); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      worker(ctx, 620, 1600, 0.6, { t, i: 1, pose: 'stand' }); worker(ctx, 750, 1620, 0.6, { t, i: 4, pose: 'stand', flip: true });
      K(ctx, { x: 240, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, 'FLOATING DOME', 540, 450, { size: 60, t, t0: S.floatT, red: true, rot: -0.03 });
  };

  SH.lean = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 85);
    cam(ctx, c, () => {
      PAVE(ctx, 1560);
      ctx.save(); ctx.translate(600, 1560); ctx.scale(0.8, 0.8); ctx.translate(-540, -1560);
      const lean = 70 * eio(clamp((t - S.outT + 0.3) / 1.2));
      const P = pendentives(ctx, t, { arch: 1, pend: 1, ring: 1, lean, dome: 1, domeRy: 100 });
      // soft mortar: a wet sheen in the joints of the piers
      if (t >= S.softT) { ctx.save(); ctx.globalAlpha = 0.6 * clamp((t - S.softT) / 0.3); for (let r = 0; r < 8; r++) { const y = 1540 - r * 66; for (const [x0, dir] of [[P.X0 - 90, -1], [P.X1, 1]]) { const u = (1560 - y) / (1560 - 1020); ln(ctx, [[x0 + dir * lean * u + 6, y], [x0 + 84 + dir * lean * u, y]], 8, '#8FB4D0'); } } ctx.restore(); }
      // red arrows: the dome's weight pushes the piers outward
      if (t >= S.outT) { const k = clamp((t - S.outT) / 0.3); for (const sx of [-1, 1]) { const x = 540 + sx * (330 + lean), y = 1080; ln(ctx, [[x, y], [x + sx * 110 * k, y]], 14, '#C8372D'); if (k >= 1) poly(ctx, [[x + sx * 140, y], [x + sx * 108, y - 24], [x + sx * 108, y + 24]], '#C8372D', 0); } }
      ctx.restore();
      // Karim leans in and pushes the left pier back (it does not help)
      K(ctx, { x: 128 - lean * 0.27, y: 1700, t, pose: 'push', rot: -0.06 });
    });
    label(ctx, 'SOFT MORTAR', 540, 450, { size: 60, t, t0: S.softT, rot: -0.03 });
    label(ctx, 'LEANING OUT', 540, 590, { size: 60, t, t0: S.outT, red: true, rot: 0.03 });
  };

  SH.fall = (ctx, t, lt, d) => {
    const Q = S.quake, on = t >= Q.t0 && t < Q.crash + 0.6, sh = on ? (t < Q.crash ? 8 : 16) : 0;
    const c = { x: 540 + U.noise1(t * 45, 2) * sh, y: 1000 + U.noise1(t * 45, 3) * sh, z: 1.0 };
    const fl = t >= Q.crash && t < Q.crash + 0.2 ? 1 - (t - Q.crash) / 0.2 : 0;
    cSky(ctx, c, { dark: 0.2 }); clouds(ctx, t, 260, 95);
    cam(ctx, c, () => bosporus(ctx, 1280), 0.35);
    cam(ctx, c, () => {
      PAVE(ctx, 1460);
      const fall = t >= Q.crash;
      hagia(ctx, 540, 1460, 1.0, { ry: 105, fall });
      if (fall) {
        // the dome is gone: an open dark hole on top of the drum, a dust plume rising out of it
        ctx.save(); ctx.beginPath(); ctx.ellipse(540, 935, 215, 34, 0, 0, Math.PI * 2); ctx.fillStyle = '#2A2420'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
        smoke(ctx, 540, 930, t, 12, { s: 2.2, rise: 500, n: 8, col: '214,198,166', a: 0.75, rate: 0.5 });
        // broken stubs of the dome stay on the drum
        for (const [x0, x1, hgt] of [[320, 380, 36], [700, 760, 30], [470, 520, 14]]) poly(ctx, [[x0, 935], [x1, 935], [x1 - 10, 935 - hgt], [x0 + 20, 935 - hgt * 0.6]], LEAD, 5);
        const a = t - Q.crash;
        for (let i = 0; i < 9; i++) { const x0 = 340 + i * 50, y0 = 900 - Math.sin((i + 0.5) / 9 * Math.PI) * 95, yy = y0 + Math.min(a * a * 1600, 140 + hash(5, i) * 40); if (yy < y0 + 150) { ctx.save(); ctx.translate(x0, yy); ctx.rotate(a * (hash(6, i) - 0.5) * 6); poly(ctx, [[-24, -10], [26, -16], [22, 18], [-20, 14]], LEAD, 4); ctx.restore(); } }
        dust(ctx, 540, 930, t, Q.crash, 3.0, 7); dust(ctx, 540, 940, t, Q.crash + 0.25, 2.4, 8);
        ctx.save(); ctx.globalAlpha = clamp(1 - a / 2.5) * 0.7; for (let i = 0; i < 6; i++) ell(ctx, 380 + i * 64, 920 - a * 60 - (i % 2) * 30, 60 + a * 30, 40 + a * 20, '#D6C6A6'); ctx.restore();
      }
      const wob = on ? Math.sin(t * 30) * 8 : 0;
      K(ctx, { x: 170 + wob, y: 1690, t, pose: on ? 'shrug' : 'down' });
    });
    if (fl > 0) { ctx.save(); ctx.globalAlpha = fl * 0.6; ctx.fillStyle = '#FFF4DC'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    label(ctx, '558 AD', 540, 450, { size: 76, t, t0: S.stamp558, rot: -0.03 });
    label(ctx, 'EARTHQUAKES', 540, 590, { size: 60, t, t0: Q.t0, red: true, rot: 0.03 });
  };

  SH.rebuild = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    cSky(ctx, c); clouds(ctx, t, 260, 105);
    cam(ctx, c, () => {
      PAVE(ctx, 1560);
      ctx.save(); ctx.translate(600, 1560); ctx.scale(0.8, 0.8); ctx.translate(-540, -1560);
      const k = eio(clamp((t - S.higherT + 0.2) / 1.0));
      const P = pendentives(ctx, t, { arch: 1, pend: 1, ring: 1, dome: 1, domeRy: lerp(100, 135, k) });
      // the first, flatter dome as a dashed outline
      ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#C8372D'; ctx.beginPath(); ctx.ellipse(P.CX, P.RY, P.R + 90, 130, 0, Math.PI, 0); ctx.stroke(); ctx.restore();
      if (k > 0) { const top = P.RY - lerp(130, 175, k); ln(ctx, [[960, P.RY - 130], [960, top]], 9, '#2F5E9E'); poly(ctx, [[960, top - 24], [944, top + 4], [976, top + 4]], '#2F5E9E', 0); }
      // weight goes straight down through the piers
      if (t >= S.downT) { const a = clamp((t - S.downT) / 0.4); for (const x of [P.X0 - 45, P.X1 + 45]) { ln(ctx, [[x, 1060], [x, 1060 + 380 * a]], 14, '#C8372D'); if (a >= 1) poly(ctx, [[x, 1470], [x - 24, 1436], [x + 24, 1436]], '#C8372D', 0); } }
      ctx.restore();
      worker(ctx, 820, 1600, 0.6, { t, i: 5, pose: 'carry', flip: true, front: (k2, hl, hr) => rect(k2, hl[0] - 20, hl[1] - 46, (hr[0] - hl[0]) + 40, 46, '#9A6A3E', 4, 6) });
      K(ctx, { x: 150, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.3) / 0.4) });
    });
    label(ctx, '+6 M HIGHER', 540, 450, { size: 62, t, t0: S.higherT, red: true, rot: -0.03 });
    label(ctx, 'WEIGHT STRAIGHT DOWN', 540, 590, { size: 48, t, t0: S.downT, rot: 0.03 });
  };

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    cSky(ctx, c, { warm: true }); sun(ctx, 860, 760, 90, '#FFE9B0');
    cam(ctx, c, () => bosporus(ctx, 1220, { warm: true }), 0.35);
    cam(ctx, c, () => {
      GROUND(ctx, 1460, '#C9A97A');
      hagia(ctx, 540, 1460, 0.95, { ry: 140, light: 0.6 });
      rect(ctx, 560, 1480, 420, 80, '#8A6A48', 5, 6);
      worker(ctx, 660, 1560, 0.85, { t, pose: 'sit', i: 1, col: '#8F3E2E' });
      worker(ctx, 880, 1560, 0.85, { t: t + 0.6, pose: 'eat', i: 4, col: '#5E6E8C' });
      K(ctx, { x: 260, y: 1700, t, pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Petra', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'BACKUP DOME', 540, 450, { size: 62, t, t0: S.wt(12, 'backup'), red: true, rot: -0.03 });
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

  // camera angles per shot: [from time, zoom, focus x, focus y]
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.crackT, 1.3, 420, 1000]],
    emperor: [[S.fireT, 1.35, 400, 1250]],
    crowd: [[S.stamp6, 1.3, 360, 1500]],
    muscle: [[onHit(S.liftHits, S.wt(3, 'wooden')), 1.4, 560, 1350]],
    bricks: [[onHit(S.brickHits, S.wt(4, 'million')), 1.4, 420, 1380]],
    mortar: [[onHit(S.layHits, S.thickT), 1.45, 400, 1330]],
    arches: [[S.pendT, 1.3, 440, 1100], W1(S.circleT)],
    dome: [[S.winT, 1.45, 420, 980]],
    light: [[S.floatT - 0.4, 1.3, 420, 900]],
    lean: [[S.outT, 1.35, 400, 1250]],
    fall: [[S.quake.crash, 1.4, 380, 1050], W1(S.quake.crash + 1.4)],
    rebuild: [[S.downT, 1.3, 400, 1250]],
    outro: [[S.wt(12, 'backup'), 1.4, 420, 1350], W1(S.endCard - 0.3)],
  };
  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      // second camera angle inside a shot: a hard cut to a close-up (Ali 07.12.: more cuts, more action)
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
