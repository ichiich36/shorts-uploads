// THE FILM — Ep 05 "How the Parthenon was built". One shot per sentence of the voiceover (score.js).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'greek', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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

  // ---------- Greek building parts ----------
  const MARBLE = '#EFE8D8', MARBLE_D = '#CEC4AC', ROCK = '#B9A98C', ROCK_D = '#9C8B70', OLIVE = '#9AA66A', IRON = '#5E6068', LEAD = '#8C9099';
  // one column: base centre (x, yb), width w, height h. drums: show drum joints; lean: top shifts by lean px; bulge: extra mid width;
  // built: 0..1 of the height stands (whole drums only); cap: capital on top
  function column(ctx, x, yb, w, h, { drums = 10, lean = 0, bulge = 0, built = 1, cap = true, flutes = true, col = MARBLE, lw = 5, hi = -1 } = {}) {
    const n = Math.max(1, Math.round(drums || 1)), nb = built >= 1 ? n : Math.floor(built * n + 1e-6);
    if (nb <= 0) return yb;
    const hh = h * nb / n, top = yb - hh;
    const half = (y) => { const u = (yb - y) / h; return w / 2 * (1 - 0.2 * u) + bulge * Math.sin(Math.PI * u); };
    const cx = (y) => x + lean * ((yb - y) / h);
    const pts = []; for (let i = 0; i <= 12; i++) { const y = yb - hh * i / 12; pts.push([cx(y) - half(y), y]); }
    for (let i = 12; i >= 0; i--) { const y = yb - hh * i / 12; pts.push([cx(y) + half(y), y]); }
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, shade(col, 0.82)); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, 0.78));
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke();
    if (flutes) { ctx.save(); ctx.globalAlpha = 0.28; for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const y = yb - hh * i / 8; const px = cx(y) + f * half(y); i ? ctx.lineTo(px, y) : ctx.moveTo(px, y); } ctx.lineWidth = Math.max(2, lw * 0.6); ctx.strokeStyle = shade(col, 0.55); ctx.stroke(); } ctx.restore(); }
    if (drums) for (let i = 1; i < nb; i++) { const y = yb - h * i / n; ctx.save(); ctx.globalAlpha = i === hi ? 1 : 0.5; ln(ctx, [[cx(y) - half(y), y], [cx(y) + half(y), y]], i === hi ? lw + 2 : Math.max(2, lw * 0.7), i === hi ? '#C8372D' : OL); ctx.restore(); }
    if (cap && built >= 1) { const tx = cx(top); poly(ctx, [[tx - w * 0.55, top], [tx + w * 0.55, top], [tx + w * 0.7, top - h * 0.05], [tx - w * 0.7, top - h * 0.05]], col, lw); rect(ctx, tx - w * 0.75, top - h * 0.085, w * 1.5, h * 0.035, col, lw); return top - h * 0.085; }
    return top;
  }
  // the stylobate (3 marble steps); curve: how far the top rises in the middle (px). returns the top-y function
  function steps(ctx, x0, x1, gy, sh, curve = 0, col = MARBLE) {
    const yAt = (k) => (x) => { const u = (x - x0) / (x1 - x0); return gy - sh * k - curve * (k / 3) * 4 * u * (1 - u); };
    for (let k = 0; k < 3; k++) {
      const a = x0 + k * sh * 0.9, b = x1 - k * sh * 0.9, top = yAt(k + 1), bot = yAt(k);
      ctx.beginPath(); for (let i = 0; i <= 16; i++) { const x = a + (b - a) * i / 16; i ? ctx.lineTo(x, top(x)) : ctx.moveTo(x, top(x)); }
      for (let i = 16; i >= 0; i--) { const x = a + (b - a) * i / 16; ctx.lineTo(x, k ? bot(x) : gy); }
      ctx.closePath(); ctx.fillStyle = k % 2 ? shade(col, 0.93) : col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    }
    const a = x0 + 2 * sh * 0.9, b = x1 - 2 * sh * 0.9; return { top: yAt(3), a, b };
  }
  // the Parthenon front: centre x, ground y, scale. built: 0..1 (columns rising, no roof until 1); ruin: broken middle
  function temple(ctx, cx, gy, s, { curve = 0, lean = 0, bulge = 0, built = 1, ruin = 0, cols = 8, dark = 0, drums = 0 } = {}) {
    const W2 = 470 * s, x0 = cx - W2, x1 = cx + W2, sh = 26 * s, ch = 470 * s, cw = 58 * s;
    const st = steps(ctx, x0, x1, gy, sh, curve);
    const xs = []; for (let i = 0; i < cols; i++) xs.push(st.a + cw * 0.9 + (st.b - st.a - cw * 1.8) * i / (cols - 1));
    let topY = 1e9;
    xs.forEach((x, i) => {
      if (ruin && (i === 3 || i === 4) && ruin > 0.5) { column(ctx, x, st.top(x), cw, ch, { built: i === 3 ? 0.4 : 0.2, drums: 10, cap: false, lw: 4 * s + 1 }); return; }
      const b = built >= 1 ? 1 : clamp(built * 1.6 - hash(77, i) * 0.6);
      const side = (x - cx) / W2; // inward lean: left columns lean right, right columns lean left
      const t = column(ctx, x, st.top(x), cw, ch, { built: b, drums: drums || (built < 1 ? 10 : 0), lean: -side * lean, bulge, lw: 4 * s + 1 });
      topY = Math.min(topY, t);
    });
    if (built < 1) return st;
    const eY = gy - sh * 3 - ch - curve - 0.085 * ch;
    const ent = (k) => { k.beginPath(); };
    // architrave + frieze + cornice, then the pediment; ruin knocks a bite out of the middle
    ctx.save();
    if (ruin) { ctx.beginPath(); ctx.rect(-5000, -5000, 10000, 10000); ctx.moveTo(cx - 170 * s, eY + 40); ctx.lineTo(cx - 120 * s, eY - 260 * s); ctx.lineTo(cx + 140 * s, eY - 260 * s); ctx.lineTo(cx + 190 * s, eY + 40); ctx.lineTo(cx + 60 * s, eY - 60 * s); ctx.lineTo(cx - 40 * s, eY - 20 * s); ctx.closePath(); ctx.clip('evenodd'); }
    rect(ctx, x0 + sh * 1.8, eY - 52 * s, (x1 - x0) - sh * 3.6, 52 * s, MARBLE, 4 * s + 1);
    rect(ctx, x0 + sh * 1.8, eY - 112 * s, (x1 - x0) - sh * 3.6, 60 * s, shade(MARBLE, 0.95), 4 * s + 1);
    for (let i = 0; i < 16; i++) { const tx = x0 + sh * 2.4 + i * ((x1 - x0) - sh * 4.8) / 15.5; rect(ctx, tx, eY - 108 * s, 18 * s, 52 * s, shade(MARBLE, 0.72), 0); }
    rect(ctx, x0 + sh, eY - 136 * s, (x1 - x0) - sh * 2, 24 * s, MARBLE, 4 * s + 1);
    poly(ctx, [[x0 + sh, eY - 136 * s], [cx, eY - 300 * s], [x1 - sh, eY - 136 * s]], MARBLE, 4 * s + 1);
    poly(ctx, [[x0 + sh * 3, eY - 150 * s], [cx, eY - 280 * s], [x1 - sh * 3, eY - 150 * s]], shade(MARBLE, 0.88), 0);
    ctx.restore();
    if (dark) { ctx.save(); ctx.globalAlpha = dark; ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); }
    return st;
  }
  // the Acropolis rock under a temple
  function acropolis(ctx, cx, topY, w, col = ROCK) {
    const pts = [[cx - w * 0.75, topY + 420], [cx - w * 0.6, topY + 60], [cx - w * 0.5, topY], [cx + w * 0.5, topY], [cx + w * 0.62, topY + 50], [cx + w * 0.8, topY + 420]];
    poly(ctx, pts, col, 6);
    ctx.save(); ctx.globalAlpha = 0.3; for (let i = 0; i < 12; i++) { const x = cx - w * 0.55 + hash(91, i) * w * 1.1, y = topY + 50 + hash(92, i) * 320; ln(ctx, [[x, y], [x + 30, y + 14]], 5, ROCK_D); } ctx.restore();
  }
  function olive(ctx, x, y, s = 1) { ln(ctx, [[x, y], [x + 6 * s, y - 70 * s]], 12 * s, '#6E5638'); for (let i = 0; i < 4; i++) ell(ctx, x + (hash(5, i) - 0.5) * 90 * s, y - 90 * s - hash(6, i) * 50 * s, 46 * s, 30 * s, OLIVE, 4); }
  function greekSky(ctx, c, { warm = false } = {}) { sky(ctx, warm ? '#F4A36C' : '#7FB6E6', warm ? '#FBE2B8' : '#F3E6C8', warm ? '#F7C38E' : '#BFDDF2'); }
  function block(ctx, x, y, w, h, col = MARBLE, seed = 1) {
    rect(ctx, x, y, w, h, col, 6, 6);
    ctx.save(); ctx.globalAlpha = 0.3; for (let i = 0; i < 3; i++) { const yy = y + h * (0.25 + 0.25 * i) + (hash(seed, i) - 0.5) * 10; ln(ctx, [[x + 14, yy], [x + w * 0.5, yy + 8 * (hash(seed, i, 2) - 0.5)], [x + w - 14, yy + 4]], 3, '#9C9686'); } ctx.restore();
  }
  function hammerHead(k, hand) { ln(k, [[hand[0] - 30, hand[1] - 60], [hand[0] + 18, hand[1] + 30]], 14, '#7A5230'); rect(k, hand[0] - 42, hand[1] + 14, 120, 76, IRON, 10, 10); }
  function ox(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const lx of [-80, -40, 50, 90]) { const sw = Math.sin(t * 4 + lx) * 8; ln(ctx, [[lx, -120], [lx + sw, 0]], 16); }
    ell(ctx, 0, -150, 140, 70, '#8A6A4A', 6); ell(ctx, 150, -170, 52, 40, '#7A5C3E', 6);
    ln(ctx, [[150, -205], [120, -245]], 8); ln(ctx, [[170, -205], [200, -245]], 8); ell(ctx, 168, -175, 6, 8, OL);
    ctx.restore();
  }
  function cart(ctx, x, y, s, t, load = true) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (load) block(ctx, -120, -250, 240, 110, MARBLE, 4);
    rect(ctx, -150, -140, 300, 40, '#8A5A33', 6, 6); ln(ctx, [[150, -120], [260, -150]], 12, '#6E4A2A');
    const a = t * 3; ell(ctx, 0, -70, 70, 70, '#9A6A3E', 7); for (let i = 0; i < 4; i++) ln(ctx, [[0, -70], [Math.cos(a + i * Math.PI / 2) * 64, -70 + Math.sin(a + i * Math.PI / 2) * 64]], 6);
    ctx.restore();
  }
  function boom(ctx, x, y, t, t0) {
    const a = t - t0; if (a < 0 || a > 2.4) return;
    const k = clamp(a / 0.25), fade = 1 - clamp((a - 1.2) / 1.2);
    ctx.save(); ctx.globalAlpha = fade;
    if (a < 0.12) { ctx.fillStyle = 'rgba(255,245,210,0.9)'; ctx.fillRect(-2000, -2000, 5000, 5000); }
    for (let i = 0; i < 12; i++) { const ang = hash(61, i) * Math.PI * 2, r = (80 + hash(62, i) * 220) * k + a * 40; ell(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.6 - a * 120, (70 + hash(63, i) * 60) * (0.6 + k * 0.5), (60 + hash(64, i) * 50) * (0.6 + k * 0.5), i % 3 ? '#9A948C' : '#F2B45A', 5); }
    ell(ctx, x, y - a * 100, 120 * k, 100 * k, '#FFE08A', 5);
    ctx.restore();
  }

  // ---------- the shots ----------
  const SH = {};
  const KO = (o) => o;
  const wordT = (si, w) => S.wt(si, w);

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / (d * 0.6));
    const kx = 220, ky = 1660;
    const c = { x: lerp(kx + 60, 540, u), y: lerp(ky - 330, 1000, u), z: lerp(2.0, 1.0, u) };
    greekSky(ctx, c); cam(ctx, c, () => sun(ctx, 860, 640, 70, '#FFF1C8'), 0.2);
    cam(ctx, c, () => clouds(ctx, t, 300, 5), 0.15);
    cam(ctx, c, () => mountains(ctx, 15, 1150, 50, '#A7B79A', { lw: 4, f: 1 / 700 }), 0.35);
    cam(ctx, c, () => {
      poly(ctx, [[-1200, 1420], [2400, 1420], [2400, 3200], [-1200, 3200]], '#B8B07C', 5);
      acropolis(ctx, 620, 1200, 760);
      const line = t >= wordT(0, 'straight');
      temple(ctx, 620, 1205, 0.82, { curve: line ? 26 : 10 });
      if (line) { ctx.save(); ctx.setLineDash([22, 14]); ln(ctx, [[620 - 400, 1205 - 64], [620 + 400, 1205 - 64]], 7, '#C8372D'); ctx.restore(); }
      olive(ctx, 70, 1480, 1.2); olive(ctx, 1010, 1470, 1.1);
      K(ctx, { x: kx, y: ky, t, out: 'greek', pose: 'down', pose2: 'point', k: clamp((lt - 1.6) / 0.4) });
    });
    label(ctx, 'NO STRAIGHT LINES', 540, 470, { size: 60, t, t0: wordT(0, 'straight'), red: true, rot: -0.03 });
  };

  SH.years = (ctx, t, lt, d) => {
    const G0 = 1560, sh = t >= S.stampYears && t < S.stampYears + 0.15 ? 6 : 0;
    const c = { x: 560 + U.noise1(t * 40, 2) * sh, y: lerp(1020, 990, eio(lt / d)) + U.noise1(t * 40, 3) * sh, z: lerp(1.0, 1.05, eio(lt / d)) };
    greekSky(ctx, c); clouds(ctx, t, 260, 21);
    cam(ctx, c, () => mountains(ctx, 22, 1250, 45, '#A7B79A', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      // the temple going up: columns at different heights, scaffold poles beside the short ones
      const st = temple(ctx, 620, 1360, 0.78, { built: 0.55 });
      for (const x of [420, 760]) { ln(ctx, [[x, 1290], [x, 920]], 12, '#8A5A33'); ln(ctx, [[x + 70, 1290], [x + 70, 920]], 12, '#8A5A33'); for (let y = 960; y < 1290; y += 90) ln(ctx, [[x - 6, y], [x + 76, y]], 9, '#8A5A33'); }
      // workers carrying blocks on their heads
      for (const [i, x0, sp] of [[1, 1180, -60], [4, 1400, -60]]) { const x = x0 + sp * lt; worker(ctx, x, G0 + 10, 0.8, { t, i, step: 1, pose: 'carry', flip: true, front: (k, hl, hr) => block(k, -90, -440, 180, 80, MARBLE, i) }); }
      // Karim carries a marble block on his raised hands
      const kx = lerp(120, 330, clamp(lt / 3.5)), ky = G0 + 40;
      K(ctx, { x: kx, y: ky, t, out: 'greek', step: lt < 3.5 ? 1 : 0, pose: 'lift', prop: (k) => block(k, -260, -1360, 520, 130, MARBLE, 9) });
    });
    label(ctx, '447 BC', 540, 450, { size: 76, t, t0: wordT(1, 'four'), red: true, rot: -0.03 });
    label(ctx, 'ONLY 9 YEARS', 540, 590, { size: 58, t, t0: S.stampYears, rot: 0.02 });
  };

  SH.quarry = (ctx, t, lt, d) => {
    const G0 = 1500, hit = S.hammerHits.some((h) => t >= h && t < h + 0.1);
    const c = { x: 560 + (hit ? U.noise1(t * 50, 2) * 4 : 0), y: lerp(1020, 990, eio(lt / d)), z: lerp(1.04, 1.1, eio(lt / d)) };
    greekSky(ctx, c); clouds(ctx, t, 240, 31);
    cam(ctx, c, () => {
      // stepped white marble quarry faces behind
      poly(ctx, [[-800, 640], [1900, 640], [1900, G0], [-800, G0]], '#E2DCCB', 6);
      for (const [y, x0] of [[820, -200], [1010, 100], [1200, -100]]) { poly(ctx, [[x0 - 900, y], [x0 + 2200, y], [x0 + 2200, y + 18], [x0 - 900, y + 18]], '#C9C2AE', 0); ln(ctx, [[-900, y], [2400, y]], 5); }
      ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 18; i++) { const x = -200 + hash(33, i) * 1500, y = 680 + hash(34, i) * 760; ln(ctx, [[x, y], [x + 60, y + 30], [x + 90, y + 20]], 4, '#9E978A'); } ctx.restore();
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#D9D1BC', 6);
      for (let i = 0; i < 10; i++) ell(ctx, 700 + hash(35, i) * 500, G0 + 30 + hash(36, i) * 60, 14, 9, '#BDB5A0');
      // the block being split: wedges sit in a row of slots along a crack line; every hit drives Karim's wedge in deeper
      const X0 = 380, X1 = 1180, TOPY = G0 - 240;
      block(ctx, X0, TOPY, X1 - X0, G0 - TOPY, MARBLE, 12);
      const nh = S.hammerHits.filter((h) => t >= h).length, crack = clamp(nh / S.hammerHits.length);
      ln(ctx, [[400, TOPY], [404, TOPY + 30 + 200 * crack]], 5, '#6E685C');
      for (const [wx, deep] of [[400, Math.min(30, nh * 6)], [640, 12], [880, 14], [1050, 10]]) poly(ctx, [[wx - 22, TOPY - 40 + deep], [wx + 22, TOPY - 40 + deep], [wx + 9, TOPY + 10 + deep], [wx - 9, TOPY + 10 + deep]], IRON, 5);
      // a quarryman on the far side hammers his own wedge in the same rhythm
      const wx = 1010, wy = G0 - 10, ws = 0.9;
      worker(ctx, wx, wy, ws, { t, i: 2, flip: true, hands: (tt) => [[-70, -190], [95, poundY(tt, -470, -300)]], front: (k, hl, hr) => { ln(k, [[hr[0] - 10, hr[1] - 30], [hr[0] + 8, hr[1] + 20]], 8, '#7A5230'); rect(k, hr[0] - 22, hr[1] + 10, 56, 36, IRON, 5, 6); } });
      const kx = 255, ky = G0 + 4;
      K(ctx, { x: kx, y: ky, t, out: 'greek', arms: (side, tt) => side < 0 ? [-168, -400, -22, 'fist'] : [300, poundY(tt + 0.1, -1040, -640), -30, 'fist'], prop: (k, hands) => hammerHead(k, hands[1]) });
      for (const h of S.hammerHits) { chips(ctx, 400, TOPY - 40, t, h, 0.9, Math.round(h * 10), '235,230,215'); chips(ctx, 1050, TOPY - 30, t, h, 0.6, Math.round(h * 10) + 5, '235,230,215'); }
    });
    label(ctx, 'MOUNT PENTELICUS', 540, 450, { size: 52, t, t0: wordT(2, 'mount'), rot: -0.02 });
    label(ctx, '10 MILES', 540, 580, { size: 70, t, t0: S.stampMiles, red: true, rot: 0.03 });
  };

  SH.haul = (ctx, t, lt, d) => {
    const sh = t >= S.stampTons && t < S.stampTons + 0.15 ? 6 : 0;
    const c = { x: 400 + U.noise1(t * 40, 2) * sh, y: 1000 + U.noise1(t * 40, 3) * sh, z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 260, 41);
    cam(ctx, c, () => mountains(ctx, 42, 1050, 80, '#A7B79A', { lw: 4, f: 1 / 500 }), 0.3);
    cam(ctx, c, () => {
      // the mountain road falls from upper left to lower right; flat road at the bottom
      const Y = (x) => 1080 + 0.38 * (x + 200);
      poly(ctx, [[-800, Y(-800)], [1300, Y(1300)], [2200, Y(1300)], [2200, 3000], [-800, 3000]], '#C8B98E', 6);
      ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 14; i++) { const x = -100 + i * 90; ln(ctx, [[x, Y(x) + 8], [x + 40, Y(x + 40) + 8]], 6, '#8A7A5A'); } ctx.restore();
      // ox cart on the flat road below, rolling to the right
      ox(ctx, 760 + lt * 22, 1730, 0.55, t); cart(ctx, 620 + lt * 22, 1730, 0.55, t);
      // the block on a sledge slides down; the team above holds it back with ropes
      const sx = 560 + lt * 40, sy = Y(sx), ang = Math.atan(0.38);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang); rect(ctx, -170, -36, 340, 36, '#8A5A33', 6, 8); block(ctx, -150, -190, 300, 156, MARBLE, 7); ctx.restore();
      const anchor = [sx - 150 * Math.cos(ang), sy - 150 * Math.sin(ang) - 20];
      const team = [[330 + lt * 40, 3], [150 + lt * 40, 5]];
      for (const [x, i] of team) { const h = wHand(x, Y(x) + 6, 0.82, [95, -240]); rope(ctx, [anchor, h], 6); }
      for (const [x, i] of team) worker(ctx, x, Y(x) + 6, 0.82, { t, i, hands: () => [[60, -230], [95, -240]] });
      const kx = -10 + lt * 40, ky = Y(kx) + 10, kT = [300, -620];
      rope(ctx, [anchor, kHand(kx, ky, kT, t - 0.1)], 6);
      K(ctx, { x: kx, y: ky, t, out: 'greek', arms: (side) => side < 0 ? [220, -600, -30, 'fist'] : [kT[0], kT[1], -30, 'fist'] });
    });
    label(ctx, '100,000 TONS', 540, 480, { size: 78, t, t0: S.stampTons, red: true, rot: -0.03 });
  };

  SH.drums = (ctx, t, lt, d) => {
    const G0 = 1560;
    const c = { x: 560, y: lerp(1000, 980, eio(lt / d)), z: lerp(1.0, 1.06, eio(lt / d)) };
    greekSky(ctx, c); clouds(ctx, t, 260, 51);
    cam(ctx, c, () => mountains(ctx, 52, 1250, 45, '#A7B79A', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      const st = steps(ctx, 520, 1300, 1420, 30, 0);
      // a column on the stylobate: 10 drums, the joints light up one by one as they are counted
      const cnt = clamp((t - S.stampDrums + 1.2) / 1.2);
      column(ctx, 820, st.top(820), 120, 900, { drums: 10, built: 1, cap: true, lw: 6, hi: Math.ceil(cnt * 9) });
      // spare drums standing around
      for (const [x, h] of [[1060, 95], [1180, 90]]) { rect(ctx, x - 62, st.top(x) - h, 124, h, MARBLE, 6, 6); ell(ctx, x, st.top(x) - h, 62, 14, shade(MARBLE, 0.95), 5); }
      // Karim rolls a drum on its edge across the yard (the drum turns as it rolls)
      const dx = lerp(380, 520, eio(lt / d)), R = 92, a = (dx - 380) / R;
      ell(ctx, dx, G0 - R, R, R, MARBLE, 7); ell(ctx, dx, G0 - R, R * 0.4, R * 0.4, null, 4);
      for (let i = 0; i < 3; i++) ln(ctx, [[dx + Math.cos(a + i * 2.1) * R * 0.42, G0 - R + Math.sin(a + i * 2.1) * R * 0.42], [dx + Math.cos(a + i * 2.1) * R * 0.92, G0 - R + Math.sin(a + i * 2.1) * R * 0.92]], 4, shade(MARBLE, 0.6));
      const kx = dx - R - 150, ky = G0 + 4;
      K(ctx, { x: kx, y: ky, t, out: 'greek', step: 1, pose: 'push' });
    });
    label(ctx, '~10 DRUMS', 540, 470, { size: 72, t, t0: S.stampDrums, red: true, rot: -0.03 });
  };

  SH.crane = (ctx, t, lt, d) => {
    const G0 = 1560, CX = 700, CT = 1560 - 120 - 6 * 70; // column of 6 drums, each 70 high, on a low base
    const jolt = t >= S.lift.land && t < S.lift.land + 0.14 ? 7 : 0;
    const c = { x: 560 + U.noise1(t * 40, 2) * jolt, y: 980 + U.noise1(t * 40, 3) * jolt, z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 260, 61);
    cam(ctx, c, () => mountains(ctx, 62, 1250, 45, '#A7B79A', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      rect(ctx, CX - 110, G0 - 120, 220, 120, MARBLE, 6, 4);
      for (let i = 0; i < 6; i++) rect(ctx, CX - 70, G0 - 120 - (i + 1) * 70, 140, 70, MARBLE, 5, 3);
      // the drum: lies at the pick-up spot, rises, the crane leans over, it is lowered onto the column
      const P0 = [430, G0], u = clamp((t - S.lift.t0) / (S.lift.land - S.lift.t0));
      const up = clamp(u / 0.45), sw = clamp((u - 0.45) / 0.3), dn = clamp((u - 0.75) / 0.25);
      const dX = lerp(P0[0], CX, eio(sw)), hiY = CT - 140, dYb = t < S.lift.t0 ? G0 : u < 0.75 ? lerp(G0, hiY, eio(up)) : lerp(hiY, CT, ease.inQuad(dn));
      const apex = [lerp(P0[0], CX, eio(sw)) , CT - 560];
      // shear legs from a pivot on the ground (left of the column), leaning over with the swing
      const foot = [560, G0];
      for (const off of [-40, 40]) { ln(ctx, [[foot[0] + off, G0 + 4], apex], 22, OL); ln(ctx, [[foot[0] + off, G0 + 4], apex], 13, '#8A5A33'); }
      ell(ctx, apex[0], apex[1], 22, 22, '#6E4A2A', 5);
      rope(ctx, [apex, [160, G0 - 30]], 5); // back stay
      rect(ctx, dX - 70, dYb - 70, 140, 70, MARBLE, 6, 3);
      rope(ctx, [apex, [dX, dYb - 70]], 6);
      // the hauling rope runs from the apex down to a pulley at the foot and on to the team
      const kx = 230, ky = G0 + 6, kT = [300, -600], pul = [foot[0] - 70, G0 - 30];
      ell(ctx, pul[0], pul[1], 16, 16, '#6E4A2A', 4); rope(ctx, [apex, pul], 6);
      const wsH = [[90, 1], [-60, 4]].map(([x, i]) => [x, i, wHand(x, G0 + 10, 0.85, [95, -240])]);
      for (const [x, i, h] of wsH) rope(ctx, [pul, h], 6);
      for (const [x, i] of wsH) worker(ctx, x, G0 + 10, 0.85, { t, i, hands: () => [[70, -230], [95, -240]] });
      rope(ctx, [pul, kHand(kx, ky, kT, t - 0.1)], 6);
      K(ctx, { x: kx, y: ky, t, out: 'greek', arms: (side) => side < 0 ? [220, -600, -30, 'fist'] : [kT[0], kT[1], -30, 'fist'] });
      dust(ctx, CX, CT, t, S.lift.land, 1, 5);
    });
    label(ctx, 'WOODEN CRANES', 540, 470, { size: 60, t, t0: wordT(5, 'cranes'), rot: -0.03 });
  };

  SH.plug = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.08, eio(lt / d)) };
    sky(ctx, '#BFDDF2', '#F3E6C8');
    cam(ctx, c, () => {
      const G0 = 1650, X0 = 300, X1 = 900, LT = 1230; // lower drum top at LT
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      rect(ctx, X0, LT, X1 - X0, G0 - LT, MARBLE, 7, 4);
      // the hole and the wooden plug with its round pin (shown as an x-ray cut)
      rect(ctx, 560, LT, 80, 70, '#6E6656', 4); rect(ctx, 566, LT, 68, 64, '#B07A45', 4); rect(ctx, 588, LT - 50, 24, 56, '#9A6A3E', 4, 6);
      // the upper drum comes down on the crane rope until its hole sits over the pin
      const yb = lerp(780, LT, ease.inOutQuad(clamp((t - (S.click - 1.8)) / 1.8)));
      rope(ctx, [[600, -200], [600, yb - 380]], 7);
      rect(ctx, X0, yb - 380, X1 - X0, 380, MARBLE, 7, 4);
      ctx.save(); ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.rect(560, yb - 70, 80, 70); ctx.lineWidth = 5; ctx.strokeStyle = '#C8372D'; ctx.stroke(); ctx.restore();
      if (t >= S.click && t < S.click + 0.3) { ctx.save(); ctx.globalAlpha = 1 - (t - S.click) / 0.3; ell(ctx, 600, LT, 160, 26, '#FFF6D8'); ctx.restore(); }
      K(ctx, { x: 160, y: G0 + 6, t, out: 'greek', pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.6) / 0.4) });
    });
    label(ctx, 'WOODEN PLUG', 540, 470, { size: 64, t, t0: wordT(6, 'plug'), red: true, rot: -0.03 });
  };

  SH.clamps = (ctx, t, lt, d) => {
    const G0 = 1600, TOPY = G0 - 300, JX = 640;
    const c = { x: 540, y: 1000, z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 260, 71);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      block(ctx, 340, TOPY, JX - 340, G0 - TOPY, MARBLE, 21); block(ctx, JX, TOPY, 1200 - JX, G0 - TOPY, MARBLE, 22);
      // the clamp slot across the joint (seen cut open), the iron clamp drops in, then lead fills it
      rect(ctx, JX - 90, TOPY, 180, 40, '#6E6656', 4);
      const cy = lerp(TOPY - 260, TOPY, ease.inQuad(clamp((t - (S.clampDrop - 0.35)) / 0.35)));
      if (t > S.clampDrop - 0.6) { rect(ctx, JX - 80, cy, 160, 18, IRON, 4, 3); rect(ctx, JX - 80, cy, 18, 34, IRON, 4, 3); rect(ctx, JX + 62, cy, 18, 34, IRON, 4, 3); }
      const pt1 = Math.min(S.pour.t1, S.shot('clamps').t1 - 0.1), fill = clamp((t - S.pour.t0 - 0.2) / (pt1 - S.pour.t0 - 0.2));
      if (fill > 0) { ctx.save(); ctx.globalAlpha = 0.95; rect(ctx, JX - 86, TOPY + 40 - 40 * fill, 172, 40 * fill, fill < 1 ? '#F08A3C' : LEAD, 0); ctx.restore(); }
      // Karim pours from a long-handled ladle held in both hands; the bowl is right above the slot
      const kx = 220, ky = G0 + 6, A = [200, -720], B = [300, -700];
      K(ctx, { x: kx, y: ky, t, out: 'greek', arms: (side) => side < 0 ? [A[0], A[1], -20, 'fist'] : [B[0], B[1], -20, 'fist'] });
      const a = kHand(kx, ky, A, t), b = kHand(kx, ky, B, t), ux = (b[0] - a[0]), uy = (b[1] - a[1]), L = Math.hypot(ux, uy);
      const tip = [JX - 10, TOPY - 90], p0 = [a[0] - ux / L * 30, a[1] - uy / L * 30];
      ln(ctx, [p0, tip], 12, '#5A4030');
      const tilt = t >= S.pour.t0 && t < pt1 ? 0.6 : 0.1;
      ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(tilt); ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI); ctx.closePath(); ctx.fillStyle = IRON; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ell(ctx, 0, 2, 38, 10, '#F7A24A', 0); ctx.restore();
      if (t >= S.pour.t0 && t < pt1) { ln(ctx, [[tip[0] + 36, tip[1] + 26], [tip[0] + 40, TOPY + 30 - 30 * fill]], 12, '#F7A24A'); ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, JX, TOPY + 10, 90, 30, '#FFD27A'); ctx.restore(); }
    });
    label(ctx, 'NO MORTAR', 540, 450, { size: 72, t, t0: wordT(7, 'mortar'), red: true, rot: -0.03 });
    label(ctx, 'IRON + LEAD', 540, 590, { size: 52, t, t0: wordT(7, 'lead'), rot: 0.02 });
  };

  SH.joints = (ctx, t, lt, d) => {
    const G0 = 1600, TOPY = G0 - 320, JX = 600;
    const c = { x: 540, y: 1000, z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 260, 81);
    cam(ctx, c, () => {
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      block(ctx, 300, TOPY, JX - 300, G0 - TOPY, MARBLE, 31); block(ctx, JX, TOPY, 1250 - JX, G0 - TOPY, MARBLE, 32);
      ln(ctx, [[JX, TOPY], [JX, G0]], 3, '#8E8778');
      // a mason grinds the top smooth with a flat stone, back and forth
      const gx = 880 + Math.sin(t * 6) * 60;
      worker(ctx, 1000, TOPY + 4, 0.8, { t, i: 3, flip: true, hands: () => [[(1000 - gx) / 0.8 - 20, -150], [(1000 - gx) / 0.8 + 20, -150]], front: (k, hl, hr) => rect(k, hl[0] - 40, -150, 120, 50, '#8E8B86', 5, 8) });
      // Karim tries to push a knife blade into the joint: it will not go in and bounces off
      const kx = 250, ky = G0 + 6;
      const bnc = t >= S.knife ? Math.exp(-(t - S.knife) * 6) * Math.abs(Math.sin((t - S.knife) * 30)) * 40 : 0;
      const press = clamp((t - (S.knife - 1.2)) / 1.2);
      const tip = [JX, TOPY - 2 - bnc - (1 - press) * 60];
      const hT = [300, -760];
      K(ctx, { x: kx, y: ky, t, out: 'greek', arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [hT[0], hT[1] - bnc * 1.5, -40, 'fist'] });
      const h = kHand(kx, ky, [hT[0], hT[1] - bnc * 1.5], t);
      const dx = tip[0] - h[0], dy = tip[1] - h[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const hiltEnd = [h[0] + ux * 30, h[1] + uy * 30];
      ln(ctx, [[h[0] - ux * 40, h[1] - uy * 40], hiltEnd], 18, '#5A4030');
      poly(ctx, [[hiltEnd[0] - uy * 12, hiltEnd[1] + ux * 12], [hiltEnd[0] + uy * 12, hiltEnd[1] - ux * 12], tip], '#C9CDD4', 4);
      if (t >= S.knife && t < S.knife + 0.25) { ctx.save(); ctx.globalAlpha = 1 - (t - S.knife) / 0.25; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 5); ln(ctx, [[JX + Math.cos(a) * 20, TOPY + Math.sin(a) * 20], [JX + Math.cos(a) * 60, TOPY + Math.sin(a) * 60]], 5, '#FFD27A'); } ctx.restore(); }
    });
    label(ctx, 'TOO TIGHT', 540, 470, { size: 72, t, t0: S.knife, red: true, rot: -0.03 });
  };

  SH.floor = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 260, 91);
    cam(ctx, c, () => mountains(ctx, 92, 1250, 45, '#A7B79A', { lw: 4, f: 1 / 600 }), 0.3);
    cam(ctx, c, () => {
      const G0 = 1500;
      poly(ctx, [[-800, 1330], [2200, 1330], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      // side view of the floor; the rise is drawn 20x bigger so you can see it
      const k = clamp((t - S.rise) / 1.0), cv = 90 * eio(k);
      const st = steps(ctx, 60, 1020, G0, 36, cv);
      for (let i = 0; i < 7; i++) { const x = st.a + 50 + (st.b - st.a - 100) * i / 6; column(ctx, x, st.top(x), 62, 520, { drums: 0, lw: 5 }); }
      ctx.save(); ctx.setLineDash([22, 14]); ln(ctx, [[st.a, st.top(st.a)], [st.b, st.top(st.b)]], 7, '#C8372D'); ctx.restore();
      if (k > 0) { const mx = 540, y0 = st.top(st.a), y1 = st.top(mx); ln(ctx, [[mx + 150, y0], [mx + 150, y1]], 7, '#C8372D'); poly(ctx, [[mx + 136, y1 + 18], [mx + 164, y1 + 18], [mx + 150, y1]], '#C8372D', 0); }
      K(ctx, { x: 160, y: G0 + 120, t, out: 'greek', pose: 'down', pose2: 'point', k: clamp((t - S.rise) / 0.4) });
    });
    label(ctx, '+4 INCHES', 540, 470, { size: 72, t, t0: S.wt(9, 'four'), red: true, rot: -0.03 });
    label(ctx, 'drawn 20x bigger', 540, 590, { size: 36, t, t0: S.wt(9, 'four') + 0.3, rot: 0.02 });
  };

  SH.lean = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1040, 980, eio(lt / d)), z: 1.0 };
    greekSky(ctx, c); clouds(ctx, t, 230, 101);
    cam(ctx, c, () => {
      const G0 = 1560;
      poly(ctx, [[-800, 1400], [2200, 1400], [2200, 3000], [-800, 3000]], '#C9BD92', 5);
      // the real lean and bulge, drawn much bigger; then the view from below: they look straight
      const e = 1 - eio(clamp((t - S.straight.t0) / (S.straight.t1 - S.straight.t0)));
      const st = steps(ctx, 40, 1040, G0, 36, 0);
      const xs = [160, 330, 500, 670, 840, 990];
      if (e > 0.02) { ctx.save(); ctx.globalAlpha = e; ctx.setLineDash([16, 12]); for (const x of xs) ln(ctx, [[x, st.top(x)], [x, st.top(x) - 900]], 4, '#2F5E9E'); ctx.restore(); }
      for (const x of xs) { const side = (x - 540) / 450; column(ctx, x, st.top(x), 96, 860, { drums: 0, lean: -side * 70 * e, bulge: 16 * e, lw: 6 }); }
      rect(ctx, 60, st.top(160) - 860 - 74, 960, 60, MARBLE, 6);
      K(ctx, { x: 300, y: G0 + 160, t, out: 'greek', pose: 'down', pose2: 'point', k: 1 });
    });
    label(ctx, 'BULGE + LEAN', 540, 470, { size: 64, t, t0: S.wt(10, 'bulge'), red: true, rot: -0.03 });
    label(ctx, 'LOOKS STRAIGHT', 540, 600, { size: 56, t, t0: S.straight.t1, rot: 0.02 });
  };

  SH.blast = (ctx, t, lt, d) => {
    const sh = t >= S.blast && t < S.blast + 0.4 ? 12 * (1 - (t - S.blast) / 0.4) : 0;
    const c = { x: 540 + U.noise1(t * 40, 2) * sh, y: 1000 + U.noise1(t * 40, 3) * sh, z: 1.0 };
    greekSky(ctx, c); cam(ctx, c, () => clouds(ctx, t, 300, 111), 0.15);
    cam(ctx, c, () => mountains(ctx, 112, 1150, 50, '#A7B79A', { lw: 4, f: 1 / 700 }), 0.35);
    cam(ctx, c, () => {
      poly(ctx, [[-1200, 1420], [2400, 1420], [2400, 3200], [-1200, 3200]], '#B8B07C', 5);
      acropolis(ctx, 620, 1200, 760);
      temple(ctx, 620, 1205, 0.82, { ruin: t >= S.blast + 0.15 ? 1 : 0 });
      if (t > S.blast) smoke(ctx, 620, 1000, t, 7, { s: 1.2, rise: 400, n: 6 });
      boom(ctx, 620, 1000, t, S.blast);
      olive(ctx, 70, 1480, 1.2);
      K(ctx, { x: 220, y: 1660, t, out: 'greek', pose: 'down', pose2: 'point', k: clamp((lt - 0.5) / 0.4) });
    });
    label(ctx, '2,500 YEARS', 540, 450, { size: 64, t, t0: S.wt(11, 'two'), rot: -0.02 });
    label(ctx, '1687', 540, 590, { size: 84, t, t0: S.blast, red: true, rot: 0.03 });
  };

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    greekSky(ctx, c, { warm: true }); sun(ctx, 860, 1000, 90, '#FFE9B0');
    cam(ctx, c, () => {
      mountains(ctx, 121, 1150, 30, '#B08A72', { lw: 4, f: 1 / 700 });
      poly(ctx, [[-1200, 1420], [2400, 1420], [2400, 3200], [-1200, 3200]], '#A89A6A', 5);
      acropolis(ctx, 620, 1160, 700, '#B39A7E');
      temple(ctx, 620, 1165, 0.74, { ruin: 1 });
      // tired builders sitting on a marble block; tools on the ground
      block(ctx, 480, 1500, 460, 100, MARBLE, 44);
      worker(ctx, 590, 1500, 0.9, { t, pose: 'sit', i: 1 });
      worker(ctx, 830, 1500, 0.9, { t: t + 0.6, pose: 'sit', i: 4 });
      for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.ellipse(900, 1690, 70 - r * 14, 24 - r * 5, 0, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#C49A5C'; ctx.stroke(); }
      rect(ctx, 990, 1660, 90, 50, IRON, 5, 6); ln(ctx, [[1035, 1660], [1060, 1600]], 9, '#7A5230');
      K(ctx, { x: 300, y: 1700, t, out: 'greek', pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Machu Picchu', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'OPTICAL ILLUSION', 540, 470, { size: 60, t, t0: S.wt(12, 'illusion'), red: true, rot: -0.03 });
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
    years: [[S.stampYears, 1.35, 330, 1150]],
    quarry: [[onHit(S.hammerHits, S.wt(2, 'wedges')), 1.45, 330, 1250]],
    haul: [[S.wt(3, 'sledges'), 1.35, 420, 1250]],
    drums: [[S.wt(4, 'not'), 1.35, 400, 1300]],
    crane: [[S.lift.land - 0.7, 1.4, 700, 950]],
    clamps: [[S.pour.t0, 1.4, 480, 1250]],
    joints: [[S.knife - 0.9, 1.45, 480, 1250]],
    blast: [[S.shot('blast').t0, 1.3, 480, 1100], W1(S.blast)],
    outro: [[S.wt(12, 'giant'), 1.4, 420, 1400], W1(S.endCard - 0.3)],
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
