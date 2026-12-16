// THE FILM — Ep 08 "How Petra was built". One shot per sentence of the voiceover (score.js).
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

  // ---------- Petra / Nabataean building parts ----------
  const OUTFIT = 'nabat';
  const ROSE = '#D9906E', ROSE_L = '#E8AE8C', ROSE_D = '#B5664C', ROSE_DD = '#8E4A3A', SANDG = '#E2C08E', IRONC = '#5E6068', CLAY = '#C0703F', WATER = '#5E9BD0';
  function dSky(ctx, c, { warm = false, hot = 0 } = {}) {
    sky(ctx, warm ? '#EE8E62' : '#86BDE6', warm ? '#FBD7A6' : '#F6E6C8', warm ? '#F5B080' : '#CFE4F0');
    if (hot) { ctx.save(); ctx.globalAlpha = hot; ctx.fillStyle = '#F6C67A'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // a rock face with horizontal sandstone strata, filling a polygon
  function rockFace(ctx, pts, { col = ROSE, seed = 1, lw = 6 } = {}) {
    poly(ctx, pts, col, lw);
    ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.clip();
    const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    for (let y = y0 + 30, i = 0; y < y1; y += 46 + hash(seed, i) * 40, i++) {
      ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(x0, y); for (let x = x0; x <= x1; x += 60) ctx.lineTo(x, y + Math.sin(x / 140 + i) * 8); ctx.lineWidth = 10 + hash(seed, i, 2) * 14; ctx.strokeStyle = i % 3 === 0 ? '#F2C2A0' : i % 3 === 1 ? ROSE_D : '#E9B48E'; ctx.stroke();
    }
    ctx.restore();
  }
  // the Treasury (Al-Khazneh) front: origin bottom centre, s scale (1 = 640 x 920 px).
  // carve: 0..1 how much is revealed from the top; below the carve line the rock is still a solid block with a ledge on top.
  // o.holes: bullet marks on the urn, o.broken: a column on the lower story snapped (0..1 fall)
  function treasury(ctx, cx, by, s, o = {}) {
    const carve = o.carve === undefined ? 1 : o.carve, HT = 920;
    const cutY = -HT + carve * HT; // local y of the carve line
    ctx.save(); ctx.translate(cx, by); ctx.scale(s, s);
    // the recess cut into the cliff
    poly(ctx, [[-360, 0], [360, 0], [360, -HT - 20], [-360, -HT - 20]], ROSE_D, 6);
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -HT - 60, 800, Math.max(0, cutY + HT + 60)); ctx.clip();
    const C = (x, y0, y1, w = 40) => { rect(ctx, x - w / 2, y1, w, y0 - y1, ROSE_L, 5, 3); rect(ctx, x - w / 2 - 8, y1 - 18, w + 16, 18, ROSE, 4, 2); rect(ctx, x - w / 2 - 6, y0 - 12, w + 12, 12, ROSE, 4, 2); ctx.save(); ctx.globalAlpha = 0.3; ln(ctx, [[x + w * 0.18, y1 + 6], [x + w * 0.18, y0 - 14]], 5, ROSE_D); ctx.restore(); };
    // lower story: six columns, the door, an entablature and a triangular pediment
    rect(ctx, -300, -400, 600, 400, ROSE, 0);
    rect(ctx, -36, -240, 72, 240, '#3A2420', 5, 4);
    for (const x of [-120, -60, 60, 120]) rect(ctx, x - 26, -230, 52, 120, ROSE_D, 3, 2);
    const cols = [-270, -170, -60, 60, 170, 270];
    cols.forEach((x, i) => {
      if (o.broken && i === 4) {
        const f = o.broken; C(x, 0, -150);
        ctx.save(); ctx.translate(x + 140 * f, -150 + 150 * f * f); ctx.rotate(1.3 * f); rect(ctx, -20, -180, 40, 180, ROSE_L, 5, 3); ctx.restore();
        ln(ctx, [[x - 20, -150], [x - 6, -160], [x + 6, -146], [x + 20, -156]], 5);
      } else C(x, 0, -330);
    });
    rect(ctx, -310, -400, 620, 52, ROSE_L, 6, 2); ctx.save(); ctx.globalAlpha = 0.4; ln(ctx, [[-306, -374], [306, -374]], 4, ROSE_D); ctx.restore();
    poly(ctx, [[-210, -400], [210, -400], [0, -490]], ROSE_L, 6); poly(ctx, [[-170, -408], [170, -408], [0, -474]], ROSE, 4);
    // upper story: round tholos in the middle with a conical roof and the urn, broken half pediments on the sides
    rect(ctx, -310, -540, 620, 40, ROSE_L, 6, 2);
    for (const x of [-270, -150, 150, 270]) C(x, -540, -770, 36);
    rect(ctx, -80, -770, 160, 230, ROSE_D, 5, 2);
    for (const x of [-50, 50]) C(x, -540, -770, 34);
    for (const sx of [-1, 1]) { rect(ctx, sx > 0 ? 130 : -300, -790, 170, 24, ROSE_L, 5, 2); poly(ctx, [[sx * 300, -790], [sx * 130, -790], [sx * 130, -850]], ROSE_L, 6); }
    rect(ctx, -90, -790, 180, 24, ROSE_L, 5, 2);
    poly(ctx, [[-90, -790], [90, -790], [0, -860]], ROSE, 6);
    // the urn
    rect(ctx, -12, -872, 24, 14, ROSE_L, 4, 2); ell(ctx, 0, -892, 26, 24, ROSE_L, 5); rect(ctx, -10, -926, 20, 16, ROSE_L, 4, 3);
    for (let i = 0; i < (o.holes || 0); i++) ell(ctx, -14 + hash(55, i) * 28, -900 + hash(56, i) * 20, 4, 4, ROSE_DD);
    ctx.restore();
    // the uncut block below the carve line: a solid lump with a lighter ledge on top where the carvers stand
    if (carve < 1) { rockFace(ctx, [[-360, cutY], [360, cutY], [360, 0], [-360, 0]], { col: ROSE, seed: 7 }); poly(ctx, [[-370, cutY - 6], [370, cutY - 6], [360, cutY + 14], [-360, cutY + 14]], ROSE_L, 5); }
    ctx.restore();
    return { cut: by + cutY * s, top: by - HT * s };
  }
  // the cliff around the treasury: rock from the top of the frame down to the ground, the recess left open
  function cliff(ctx, cx, by, s, { x0 = -600, x1 = 1700, top = -200 } = {}) {
    rockFace(ctx, [[x0, top], [x1, top], [x1, by], [cx + 360 * s, by], [cx + 360 * s, by - 940 * s], [cx - 360 * s, by - 940 * s], [cx - 360 * s, by], [x0, by]], { col: ROSE, seed: 3 });
  }
  function sandGround(ctx, y, col = SANDG) { poly(ctx, [[-1200, y], [2400, y], [2400, 3200], [-1200, 3200]], col, 5); ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 24; i++) ell(ctx, -200 + hash(81, i) * 1500, y + 30 + hash(82, i) * 400, 30, 5, '#B8945E'); ctx.restore(); }
  const chiselTool = (k, hand, ang = -0.5, L = 120) => { ln(k, [[hand[0], hand[1]], [hand[0] + Math.cos(ang) * L, hand[1] + Math.sin(ang) * L]], 12, IRONC); };
  const mallet = (k, hand) => { ln(k, [[hand[0], hand[1] + 20], [hand[0], hand[1] - 70]], 12, '#7A4E2D'); rect(k, hand[0] - 34, hand[1] - 106, 68, 40, '#8A5A33', 6, 8); };
  // Karim's hammer: drawn in his own space (prop), head ABOVE the fist so the hit lands on the head
  const kHammer = (k, h) => { ln(k, [[h[0], h[1] + 50], [h[0] - 10, h[1] - 170]], 26, '#7A4E2D'); rect(k, h[0] - 80, h[1] - 230, 140, 80, IRONC, 14, 14); };
  const kChisel = (k, h) => { ln(k, [[h[0], h[1] - 30], [h[0] + 40, h[1] + 230]], 24, IRONC); };

  // ---------- the shots ----------
  const SH = {};
  const wordT = (si, w) => S.wt(si, w);

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / d);
    const c = { x: 540, y: lerp(900, 1000, u), z: lerp(1.25, 1.0, u) };
    dSky(ctx, c);
    cam(ctx, c, () => {
      cliff(ctx, 540, 1420, 0.85, { top: 250 });
      const carve = clamp((t - S.stampCarved + 0.2) / 1.6);
      treasury(ctx, 540, 1420, 0.85, { carve: 0.12 + 0.88 * carve });
      sandGround(ctx, 1420);
      K(ctx, { x: 250, y: 1690, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.8) / 0.4) });
    });
    label(ctx, 'NEVER BUILT', 540, 450, { size: 64, t, t0: S.stampNever, rot: -0.03 });
    label(ctx, 'CARVED TOP DOWN', 540, 590, { size: 58, t, t0: S.stampCarved, red: true, rot: 0.03 });
  };

  SH.siq = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.12, eio(lt / d)) };
    dSky(ctx, c);
    cam(ctx, c, () => {
      // the narrow canyon (the Siq): two tall walls, light at the far end showing the Treasury
      sandGround(ctx, 1300);
      ctx.save(); ctx.beginPath(); ctx.rect(380, 500, 320, 800); ctx.clip(); cliff(ctx, 540, 1300, 0.42, { x0: 300, x1: 800, top: 500 }); treasury(ctx, 540, 1300, 0.42); ctx.restore();
      rockFace(ctx, [[-300, -200], [470, -200], [420, 400], [400, 900], [380, 1330], [-300, 1800]], { col: ROSE_D, seed: 11 });
      rockFace(ctx, [[1380, -200], [610, -200], [660, 400], [690, 900], [700, 1330], [1380, 1800]], { col: ROSE_D, seed: 12 });
      poly(ctx, [[380, 1330], [700, 1330], [1380, 1800], [-300, 1800]], SANDG, 5);
      const kx = lerp(380, 520, clamp(lt / d)), ky = 1720;
      K(ctx, { x: kx, y: ky, t, step: 1 });
    });
    label(ctx, '~2,000 YEARS AGO', 540, 450, { size: 58, t, t0: S.stampYears, rot: -0.03 });
    label(ctx, 'JORDAN', 540, 590, { size: 66, t, t0: S.stampJordan, red: true, rot: 0.03 });
  };

  SH.tools = (ctx, t, lt, d) => {
    const G0 = 1560;
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      rockFace(ctx, [[-300, 700], [1400, 760], [1400, G0], [-300, G0]], { col: ROSE, seed: 21 });
      sandGround(ctx, G0);
      // a stone block on the ground being squared: Karim holds the chisel on it and strikes with the hammer
      const BX0 = 330, BX1 = 650, BT = G0 - 180;
      rockFace(ctx, [[BX0, BT], [BX1, BT], [BX1, G0], [BX0, G0]], { col: ROSE_L, seed: 22 });
      for (const h of S.chiselHits) chips(ctx, 400, BT, t, h, 0.7, Math.round(h * 10), '232,170,140');
      const kx = 240, ky = G0 + 6;
      const LY = (BT - 97 - ky) / KS + 120, LX = (400 - kx) / KS;
      K(ctx, { x: kx, y: ky, t, arms: (side, tt) => side < 0 ? [LX - 40, LY, 30, 'fist'] : [LX + 40, poundY(tt + 0.1, -1000, LY + 120), -20, 'fist'],
        prop: (k, hands) => { kChisel(k, hands[-1]); kHammer(k, hands[1]); } });
      // a worker coils a rope
      worker(ctx, 860, G0 + 4, 0.8, { t, i: 2, flip: true, col: '#8F3E2E', pose: 'stand', front: (k, hl, hr) => { for (let q = 0; q < 3; q++) ell(k, hr[0], hr[1] + 30, 40 - q * 6, 24 - q * 4, null, 0); k.save(); k.lineWidth = 9; k.strokeStyle = '#C49A5C'; for (let q = 0; q < 3; q++) { k.beginPath(); k.ellipse(hr[0], hr[1] + 30, 40 - q * 6, 24 - q * 4, 0, 0, Math.PI * 2); k.stroke(); } k.restore(); } });
    });
    const icons = [[330, S.xCrane, 'crane'], [750, S.xScaff, 'scaff']];
    for (const [ix, t0, kind] of icons) {
      if (t < t0 - 0.35 || PUNCH.on) continue;
      ell(ctx, ix, 470, 100, 100, '#F4E6C4', 6);
      if (kind === 'crane') { ln(ctx, [[ix - 30, 540], [ix - 30, 410]], 12, '#E2A23C'); ln(ctx, [[ix - 50, 410], [ix + 60, 410]], 12, '#E2A23C'); ln(ctx, [[ix + 50, 410], [ix + 50, 470]], 4); rect(ctx, ix + 38, 470, 24, 18, '#7E8894', 3); }
      if (kind === 'scaff') { for (const x of [-40, 0, 40]) ln(ctx, [[ix + x, 540], [ix + x, 400]], 8, '#9A6A3E'); for (const y of [430, 480, 530]) ln(ctx, [[ix - 50, y], [ix + 50, y]], 8, '#9A6A3E'); }
      redX(ctx, ix, 470, 66, t, t0);
    }
    label(ctx, 'IRON CHISELS + ROPES', 540, 640, { size: 50, t, t0: wordT(2, 'iron'), red: true, rot: 0.02 });
  };

  SH.steps = (ctx, t, lt, d) => {
    const G0 = 1600;
    const c = { x: 540, y: lerp(1000, 960, eio(lt / d)), z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      // the raw cliff: a staircase is cut up its side, one new step per hit; footholds above
      rockFace(ctx, [[-300, 300], [1400, 300], [1400, G0], [-300, G0]], { col: ROSE, seed: 31 });
      sandGround(ctx, G0);
      const nh = S.stepHits.filter((h) => t >= h).length;
      const stepsN = 6 + nh;
      for (let i = 0; i < stepsN; i++) { const x = 500 + i * 50, y = G0 - i * 70; poly(ctx, [[x, y], [x + 50, y], [x + 50, y - 70], [x + 56, y - 70], [x + 56, y + 6], [x, y + 6]], ROSE_D, 4); rect(ctx, x, y - 6, 50, 10, ROSE_L, 3); }
      for (let i = 0; i < 5; i++) { const x = 500 + (stepsN + 1) * 50 + (i % 2) * 40 - 20, y = G0 - (stepsN + 1) * 70 - i * 90; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, 44, 24, 8); ctx.fillStyle = ROSE_DD; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
      // a carver stands on the newest step and cuts the next one
      const sx = 500 + (stepsN - 1) * 50 + 25, sy = G0 - (stepsN - 1) * 70 - 6;
      worker(ctx, sx - 10, sy, 0.62, { t, i: 3, col: '#7A5A8C', hands: (tt) => [[100, -190], [120, poundY(tt, -420, -240)]], front: (k, hl, hr) => { ln(k, [[hl[0], hl[1]], [hl[0] + 30, hl[1] + 70]], 10, IRONC); rect(k, hr[0] - 24, hr[1] - 50, 48, 30, '#8A5A33', 4, 5); } });
      for (const h of S.stepHits) chips(ctx, sx + 70, sy - 20, t, h, 0.6, Math.round(h * 10), '232,170,140');
      // Karim climbs the first steps (one foot up), pointing up the stair
      K(ctx, { x: 360, y: G0 + 4, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, 'STEPS + FOOTHOLDS', 540, 450, { size: 56, t, t0: wordT(3, 'steps'), red: true, rot: -0.03 });
  };

  SH.topdown = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const by = 1500, s = 0.95;
      cliff(ctx, 540, by, s);
      const carve = 0.3 + 0.25 * eio(clamp((t - S.downT) / 2.0));
      const R = treasury(ctx, 540, by, s, { carve });
      sandGround(ctx, by);
      // carvers stand on the ledge of uncut rock and chip the facade above them
      for (const [x, i] of [[320, 1], [520, 4], [740, 5]]) worker(ctx, x, R.cut, 0.55, { t: t + i * 0.3, i, col: TUNICS[i], hands: (tt) => [[60, -380], [80, poundY(tt + i * 0.3, -520, -440)]], front: (k, hl, hr) => { ln(k, [[hl[0], hl[1]], [hl[0] + 20, hl[1] - 60]], 9, IRONC); rect(k, hr[0] - 22, hr[1] - 46, 44, 28, '#8A5A33', 4, 5); } });
      // a red arrow shows the direction of the work: top to bottom
      if (t >= S.downT) { const k = clamp((t - S.downT) / 0.4); ln(ctx, [[960, 640], [960, 640 + 560 * k]], 14, '#C8372D'); if (k >= 1) poly(ctx, [[960, 1230], [934, 1190], [986, 1190]], '#C8372D', 0); }
      K(ctx, { x: 170, y: 1690, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, 'TOP FIRST', 540, 450, { size: 64, t, t0: S.topT, rot: -0.03 });
    label(ctx, 'WORKING DOWN', 540, 590, { size: 60, t, t0: S.downT, red: true, rot: 0.03 });
  };

  SH.chips = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const by = 1500, s = 0.95;
      cliff(ctx, 540, by, s);
      const R = treasury(ctx, 540, by, s, { carve: 0.62 });
      sandGround(ctx, by);
      // every hit sends a shower of chips down the face of the uncut block to the rubble pile
      const nh = S.chipHits.filter((h) => t >= h).length;
      for (const h of S.chipHits) for (let i = 0; i < 6; i++) { const a = t - h - i * 0.03; if (a < 0 || a > 0.9) continue; const x = 450 + hash(h * 10 | 0, i) * 180, y = R.cut - 40 + a * a * 1400; if (y < by) ell(ctx, x + a * 40, y, 8, 7, '#E8AE8C', 3); }
      ctx.save(); ctx.beginPath(); ctx.moveTo(300, by + 2); ctx.quadraticCurveTo(540, by - 70 - nh * 22, 780, by + 2); ctx.closePath(); ctx.fillStyle = '#C98A68'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
      worker(ctx, 540, R.cut, 0.55, { t, i: 1, col: '#5E6E8C', hands: (tt) => [[60, -380], [80, poundY(tt, -520, -440)]], front: (k, hl, hr) => { ln(k, [[hl[0], hl[1]], [hl[0] + 20, hl[1] - 60]], 9, IRONC); rect(k, hr[0] - 22, hr[1] - 46, 44, 28, '#8A5A33', 4, 5); } });
      // Karim carries a basket of rubble away over his head
      const kx = lerp(300, 170, clamp(lt / d)), ky = 1700;
      K(ctx, { x: kx, y: ky, t, step: 1, pose: 'lift', prop: (k, hands) => { const a = hands[-1], b = hands[1]; poly(k, [[a[0] - 40, a[1] + 8], [b[0] + 40, b[1] + 8], [b[0] + 26, b[1] - 60], [a[0] - 26, a[1] - 60]], '#C9A257', 6); for (let q = 0; q < 5; q++) ell(k, a[0] + 10 + q * 55, a[1] - 60, 26, 20, '#D9A07E', 5); } });
    });
    label(ctx, 'RUBBLE FALLS DOWN', 540, 450, { size: 56, t, t0: wordT(5, 'fell'), rot: -0.03 });
    label(ctx, 'ALWAYS BELOW', 540, 590, { size: 58, t, t0: S.belowT, red: true, rot: 0.03 });
  };

  SH.mistake = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const by = 1500, s = 0.95;
      cliff(ctx, 540, by, s);
      const f = clamp((t - S.snapT) / 0.45);
      treasury(ctx, 540, by, s, { broken: t >= S.snapT ? f : 0 });
      sandGround(ctx, by);
      if (t >= S.snapT + 0.45) dust(ctx, 540 + 170 * 0.95 + 140 * 0.95, by, t, S.snapT + 0.45, 1.0, 3);
      // Karim lifts a little pot of glue towards the broken column. It will not work.
      const up = clamp((t - S.glueT + 0.3) / 0.4);
      K(ctx, { x: 190, y: 1690, t, arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [lerp(235, 260, up), lerp(-620, -900, up), -40, 'fist'], prop: (k, hands) => { const h = hands[1]; rect(k, h[0] - 120, h[1] - 220, 240, 230, '#EDE3C8', 12, 24); rect(k, h[0] - 130, h[1] - 250, 260, 40, '#C8372D', 10, 10); ctx0(k, () => { k.fillStyle = OL; k.font = '800 84px Inter'; k.textAlign = 'center'; k.fillText('GLUE', h[0], h[1] - 70); }); } });
      if (t >= S.glueT + 0.3) redX(ctx, 701, 1330, 60, t, S.glueT + 0.3);
    });
    label(ctx, 'NO UNDO', 540, 450, { size: 66, t, t0: S.snapT, red: true, rot: -0.03 });
  };

  SH.height = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const by = 1520, s = 1.0;
      cliff(ctx, 440, by, s);
      treasury(ctx, 440, by, s);
      sandGround(ctx, by);
      // the height, ground to urn, and a modern 12-floor block beside it for scale
      if (t >= S.stamp40) { const k = clamp((t - S.stamp40) / 0.3); ln(ctx, [[860, by], [860, by - 940 * k]], 10, '#C8372D'); if (k >= 1) { poly(ctx, [[860, by - 960], [842, by - 930], [878, by - 930]], '#C8372D', 0); poly(ctx, [[860, by + 4], [842, by - 26], [878, by - 26]], '#C8372D', 0); } }
      if (t >= S.stamp12) {
        const k = clamp((t - S.stamp12) / 0.6), fl = Math.ceil(k * 12);
        rect(ctx, 900, by - 940 * k, 170, 940 * k, '#9AA6B2', 5, 2);
        for (let i = 0; i < fl; i++) for (let q = 0; q < 3; q++) rect(ctx, 916 + q * 52, by - (i + 1) * 78 + 20, 34, 40, '#E8F0F6', 3, 2);
      }
      worker(ctx, 300, by, 0.4, { t, i: 1 }); worker(ctx, 600, by, 0.4, { t: t + 0.4, i: 3, flip: true });
      K(ctx, { x: 160, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, '~40 M TALL', 540, 450, { size: 64, t, t0: S.stamp40, red: true, rot: -0.03 });
    label(ctx, '= 12 FLOORS', 540, 590, { size: 60, t, t0: S.stamp12, rot: 0.03 });
  };

  SH.desert = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.05, eio(lt / d)) };
    dSky(ctx, c, { hot: 0.25 }); sun(ctx, 820, 520, 110, '#FFF4C0');
    cam(ctx, c, () => {
      mountains(ctx, 41, 1150, 140, ROSE, { lw: 5, f: 1 / 300 });
      sandGround(ctx, 1380, '#E6C48E');
      // dry, cracked ground
      ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 14; i++) { const x = hash(91, i) * 1000 + 40, y = 1420 + hash(92, i) * 400; ln(ctx, [[x, y], [x + 30, y + 14], [x + 60, y + 6], [x + 90, y + 22]], 4, '#9A7A4E'); } ctx.restore();
      // a single rain drop falls at 'six'
      if (t >= S.stamp6 - 0.6) { const a = clamp((t - S.stamp6 + 0.6) / 0.6); ctx.save(); ctx.translate(680, 600 + 900 * a * a); ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(30, 10, 0, 26); ctx.quadraticCurveTo(-30, 10, 0, -40); ctx.fillStyle = WATER; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
      if (t >= S.stamp6) { const a = t - S.stamp6; if (a < 0.6) { ctx.save(); ctx.globalAlpha = 1 - a / 0.6; ell(ctx, 680, 1530, 30 + a * 100, 8 + a * 20, null, 4); ctx.restore(); } }
      // Karim holds out an empty bowl
      K(ctx, { x: 260, y: 1700, t, arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [235, -620, -40, 'fist'], prop: (k, hands) => { const h = hands[1]; k.beginPath(); k.moveTo(h[0] - 90, h[1] - 40); k.quadraticCurveTo(h[0], h[1] + 110, h[0] + 90, h[1] - 40); k.closePath(); k.fillStyle = CLAY; k.fill(); k.lineWidth = 12; k.strokeStyle = OL; k.stroke(); } });
    });
    label(ctx, 'WATER', 540, 450, { size: 70, t, t0: S.waterT, rot: -0.03 });
    label(ctx, '6 INCHES OF RAIN', 540, 590, { size: 56, t, t0: S.stamp6, red: true, rot: 0.03 });
  };

  SH.channels = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const G0 = 1560;
      // a canyon wall with a channel cut along it, sloping gently towards the city on the right
      rockFace(ctx, [[-300, 300], [1400, 300], [1400, G0], [-300, G0]], { col: ROSE, seed: 51 });
      sandGround(ctx, G0);
      const cy = (x) => 1060 + (x + 100) * 0.08;
      const ch = clamp((t - S.chanT) / 0.6);
      if (ch > 0) { const xe = lerp(-100, 1300, ch); poly(ctx, [[-100, cy(-100) - 34], [xe, cy(xe) - 34], [xe, cy(xe) + 10], [-100, cy(-100) + 10]], ROSE_DD, 5); }
      // clay pipe segments laid in the channel, one per hit, from left to right
      const np = t >= S.pipeT ? 3 + S.pipeHits.filter((h) => t >= h).length * 3 : 0;
      for (let i = 0; i < Math.min(np, 14); i++) { const x = -60 + i * 100; ctx.save(); ctx.translate(x, cy(x) - 12); ctx.rotate(Math.atan(0.08)); rect(ctx, 0, -20, 96, 40, CLAY, 5, 18); rect(ctx, 80, -24, 20, 48, '#A85E32', 4, 6); ctx.restore(); }
      // water flows through once it is turned on
      if (t >= S.flowT) { const xe = lerp(-100, 1300, clamp((t - S.flowT) / 1.0)); ctx.save(); ctx.globalAlpha = 0.9; for (let x = -100; x < xe; x += 40) { ell(ctx, x + ((t * 300) % 40), cy(x) - 12, 14, 6, '#CDE6F7'); } ctx.restore(); }
      // Karim lays the next pipe: holds it under his arm and sets it down at each hit
      const kx = 470, ky = 1700;
      K(ctx, { x: kx, y: ky, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.3) / 0.4) });
      worker(ctx, 900, G0 - 400, 0.55, { t, i: 2, flip: true, hands: (tt) => [[-60, -260], [40, poundY(tt, -360, -260)]] });
      rockFace(ctx, [[820, G0 - 400], [1100, G0 - 400], [1100, G0], [820, G0]], { col: ROSE_D, seed: 52 });
    });
    label(ctx, 'CHANNELS', 540, 450, { size: 64, t, t0: S.chanT, rot: -0.03 });
    label(ctx, 'CLAY PIPES', 540, 590, { size: 62, t, t0: S.pipeT, red: true, rot: 0.03 });
  };

  SH.dams = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c, { hot: t < S.floodT ? 0 : 0 });
    cam(ctx, c, () => {
      const G0 = 1380;
      mountains(ctx, 61, 1000, 140, ROSE, { lw: 5, f: 1 / 300 });
      sandGround(ctx, G0);
      // a flash flood rushes down the wadi from the left and is stopped by a stone dam; the cistern behind fills
      const fk = clamp((t - S.floodT + 0.4) / 0.8);
      if (fk > 0) { ctx.save(); ctx.beginPath(); ctx.moveTo(-200, G0 - 10); for (let x = -200; x <= lerp(-200, 560, fk); x += 30) ctx.lineTo(x, G0 - 70 - Math.sin(x / 40 + t * 8) * 14); ctx.lineTo(lerp(-200, 560, fk), G0 + 4); ctx.lineTo(-200, G0 + 4); ctx.closePath(); ctx.fillStyle = '#8AA8B8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
      // the dam
      const dk = clamp((t - S.damT) / 0.3);
      if (dk > 0) { ctx.save(); ctx.globalAlpha = dk; for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) ashlar(ctx, 560 + q * 60 - r * 4, G0 - (r + 1) * 46, 60, 46, { col: ROSE_L, seed: r * 2 + q }); ctx.restore(); }
      // the cistern cut into the ground, filling up
      const CX0 = 220, CX1 = 860, CT = 1480, CB = 1640;
      rockFace(ctx, [[CX0, CT], [CX1, CT], [CX1, CB], [CX0, CB]], { col: ROSE_DD, seed: 62 });
      const lvl = clamp((t - S.floodT - 0.2) / 2.0);
      if (lvl > 0) rect(ctx, CX0 + 8, CB - (CB - CT - 10) * lvl, CX1 - CX0 - 16, (CB - CT - 10) * lvl, '#6FA8D6', 0);
      ln(ctx, [[CX0, CT], [CX0, CB], [CX1, CB], [CX1, CT]], 7);
      // the city: little houses on the right
      for (const [x, w, h] of [[800, 110, 90], [910, 120, 110], [1010, 90, 80]]) { rect(ctx, x - w / 2, G0 - h, w, h, ROSE_L, 5); rect(ctx, x - 14, G0 - 44, 28, 44, '#3A2420', 4, 3); }
      for (const [x, i] of [[960, 2], [1000, 4], [1035, 5]]) worker(ctx, x, 1420, 0.35, { t, i });
      K(ctx, { x: 150, y: 1720, t, pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.3) / 0.4) });
    });
    label(ctx, 'DAMS + CISTERNS', 540, 450, { size: 58, t, t0: S.damT, rot: -0.03 });
    label(ctx, '20,000 PEOPLE', 540, 590, { size: 62, t, t0: S.stamp20k, red: true, rot: 0.03 });
  };

  SH.bedouins = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    dSky(ctx, c);
    cam(ctx, c, () => {
      const by = 1500, s = 0.95;
      cliff(ctx, 600, by, s);
      const holes = S.shotHits.filter((h) => t >= h).length * 4;
      treasury(ctx, 600, by, s, { holes });
      sandGround(ctx, by);
      // the urn glows like treasure for a moment when it is named
      if (t >= S.urnT && t < S.urnT + 0.8) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - (t - S.urnT) / 0.8); const g = ctx.createRadialGradient(600, by - 892 * s, 5, 600, by - 892 * s, 120); g.addColorStop(0, '#FFE08A'); g.addColorStop(1, 'rgba(255,224,138,0)'); ctx.fillStyle = g; ctx.fillRect(480, by - 892 * s - 120, 240, 240); ctx.restore(); }
      for (const h of S.shotHits) chips(ctx, 600, by - 892 * s, t, h, 0.5, Math.round(h * 10), '232,170,140');
      // two Bedouin figures aim long rifles up at the urn, a flash at every shot
      for (const [x, i] of [[200, 0], [340, 1]]) {
        worker(ctx, x, 1600, 0.6, { t, i: i + 4, col: i ? '#3E5A6E' : '#6B4A2E', hands: () => [[90, -330], [170, -380]], front: (k, hl, hr) => { const e = held(k, hl, hr, 40, 220, 9, '#4A3A2E'); for (const h of S.shotHits) { const a = t - h; if (a >= 0 && a < 0.12) { ell(k, e[0] + 20, e[1] - 10, 34, 24, '#FFE08A'); ell(k, e[0] + 20, e[1] - 10, 16, 12, '#FFF'); } } } });
      }
      K(ctx, { x: 950, y: 1700, t, pose: 'shrug', flip: true });
    });
    label(ctx, 'TREASURE?', 540, 450, { size: 66, t, t0: wordT(11, 'treasure'), rot: -0.03 });
    label(ctx, 'THE URN', 540, 590, { size: 60, t, t0: S.urnT, red: true, rot: 0.03 });
  };

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    dSky(ctx, c, { warm: true });
    cam(ctx, c, () => {
      const by = 1460, s = 0.9;
      cliff(ctx, 540, by, s);
      treasury(ctx, 540, by, s, { holes: 16 });
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#F08A4A'; ctx.fillRect(-200, -200, 1500, 1660); ctx.restore();
      sandGround(ctx, by, '#D9AE78');
      rect(ctx, 560, 1480, 420, 80, ROSE_D, 5, 6);
      worker(ctx, 660, 1560, 0.85, { t, pose: 'sit', i: 1, col: '#8F3E2E' });
      worker(ctx, 880, 1560, 0.85, { t: t + 0.6, pose: 'eat', i: 4, col: '#3E5A6E' });
      K(ctx, { x: 260, y: 1700, t, pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Notre-Dame', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'NO TREASURE', 540, 450, { size: 62, t, t0: S.wt(12, 'treasure'), red: true, rot: -0.03 });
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
    hook: [[S.stampCarved + 0.6, 1.35, 480, 900]],
    siq: [[S.stampJordan, 1.3, 520, 1100]],
    tools: [[onHit(S.chiselHits, S.wt(2, 'hammers')), 1.45, 400, 1350]],
    steps: [[onHit(S.stepHits, S.wt(3, 'rock')), 1.3, 640, 1250]],
    topdown: [[S.standT + 0.4, 1.35, 440, 1000]],
    chips: [[onHit(S.chipHits, S.belowT), 1.35, 440, 1250]],
    mistake: [[S.glueT - 0.2, 1.35, 440, 1250]],
    height: [[S.stamp12 + 0.7, 1.0, 540, 1000]],
    desert: [[S.stamp6 - 0.3, 1.3, 480, 1300]],
    channels: [[onHit(S.pipeHits, S.flowT), 1.35, 480, 1150]],
    dams: [[S.stamp20k, 1.35, 420, 1350]],
    bedouins: [[S.shotHits[1], 1.35, 440, 1150]],
    outro: [[S.wt(12, 'bullets'), 1.35, 420, 1350], W1(S.endCard - 0.3)],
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
