// THE FILM — Ep 03 "How the Great Wall was built". One shot per sentence of the voiceover (score.js).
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
  function label(ctx, text, x, y, { size = 58, t = 99, t0 = -99, bg = '#F4E6C4', col = OL, rot = -0.04, red = false } = {}) {
    const a = t - t0; if (a < 0) return;
    const k = a < 0.12 ? lerp(1.5, 0.95, a / 0.12) : a < 0.24 ? lerp(0.95, 1, (a - 0.12) / 0.12) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.5;
    ctx.save(); ctx.globalAlpha = 0.3; rect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, '#000', 0, 14); ctx.restore();
    rect(ctx, -w / 2, -h / 2, w, h, red ? '#C8372D' : bg, 6, 14);
    if (red) { ctx.strokeStyle = 'rgba(255,230,200,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); }
    ctx.fillStyle = red ? '#FFF3DC' : col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04);
    ctx.restore();
  }

  // ---------- the other workers: same family as Karim (black limbs, round white head, neutral face), smaller ----------
  const TUNICS = ['#6B7F99', '#8C6A4F', '#5E7D63', '#9A7B5B', '#7A6A8E', '#A3866A'];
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
    if (pose === 'ram') { const k = 0.5 - 0.5 * Math.cos(ph); hl = [80, -400 + 110 * k]; hr = [80, -330 + 110 * k]; }
    if (pose === 'pass') { const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.6 + (o.i || 0) * 1.1); hl = [40 + 40 * k, -260 - 150 * k]; hr = [80 + 40 * k, -270 - 150 * k]; }
    if (pose === 'pour') { hl = [70, -330]; hr = [120, -380]; }
    if (pose === 'trowel') { hl = [-60, -190]; hr = [110 + 20 * Math.sin(t * 5), -260 + 30 * Math.cos(t * 5)]; }
    if (pose === 'eat') { const k = 0.5 + 0.5 * Math.sin(t * 2.4 + (o.i || 0)); hl = [50, -250]; hr = [30 + 10 * k, -280 - 90 * k]; }
    if (pose === 'paddle') { hl = [70, -260]; hr = [130, -300]; }
    if (pose === 'spear') { hl = [-70, -190]; hr = [70, -260]; }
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
    if (o.hat !== false) { poly(ctx, [[-92, -440], [0, -506], [92, -440]], o.hatCol || '#D9B76A', 5); }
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'china', blink: ((o.t || 0) % 3.7) < 0.12 }, o));

  // ---------- the shots ----------
  const SH = {};

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / (d * 0.85));
    const near = flatAt((x) => ridgeY(x, 11, 1430, 140, 1 / 520), [140], 95);
    const kx = 560, ky = onWall((x) => near(x) + 10, kx, 80) - 12;
    const c = { x: lerp(kx + 20, 540, u), y: lerp(ky - 270, 960, u), z: lerp(2.1, 1.0, u) };
    sky(ctx, '#7FB6E0', '#F6DDB3', '#BFD9EC'); sun(ctx, 820, 520, 70, '#FFF1C8');
    cam(ctx, c, () => clouds(ctx, t, 260, 3), 0.15);
    cam(ctx, c, () => { mountains(ctx, 5, 980, 120, '#A9C2A0', { lw: 4 }); wall(ctx, (x) => ridgeY(x, 5, 980, 120) + 4, -400, 1500, { h: 14, step: 7, lw: 2.5, bricks: false });
      for (const x of [-60, 300, 760, 1180]) towerOnWall(ctx, (x) => ridgeY(x, 5, 980, 120) + 4, x, 14, 26, 30, { lw: 2.5 }); }, 0.35);
    cam(ctx, c, () => { mountains(ctx, 8, 1180, 150, '#7FA77A', { lw: 5 }); wall(ctx, (x) => ridgeY(x, 8, 1180, 150) + 6, -800, 1900, { h: 30, step: 12, lw: 3.5 });
      for (const x of [-250, 160, 620, 1050]) towerOnWall(ctx, (x) => ridgeY(x, 8, 1180, 150) + 6, x, 30, 52, 62, { lw: 3.5 }); }, 0.65);
    cam(ctx, c, () => {
      mountains(ctx, 11, 1430, 140, '#5E8C55', { f: 1 / 520, hatch: '#2E4A2A' });
      wall(ctx, (x) => near(x) + 10, -900, 2000, { h: 80, step: 26 });
      towerOnWall(ctx, (x) => near(x) + 10, 140, 80, 170, 260, { roof: true });
      K(ctx, { x: kx, y: ky + 12, t, pose: 'down', pose2: 'wave', k: clamp((lt - 2.6) / 0.4) * clamp((5.6 - lt) / 0.4) });
    });
  };

  SH.kingdoms = (ctx, t, lt, d) => {
    // Three rival kingdoms, each behind ITS OWN rammed-earth wall: separate pieces with open gaps between them
    // (later joined by Qin). Every wall stands on the plain, its town sits behind it, its flag is planted on top.
    const kx = 230 + 470 * eio(lt / d), G0 = 1500, GM = 1330;
    const c = { x: 540 + (kx - 460) * 0.6, y: 1000, z: 1.05 };
    sky(ctx, '#E9C98F', '#F3E3C2'); sun(ctx, 300, 600, 60, '#FFF0C9');
    cam(ctx, c, () => mountains(ctx, 21, 1120, 70, '#C9A779', { lw: 4 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-1400, GM - 8], [2600, GM - 8], [2600, 3000], [-1400, 3000]], '#D8B984', 5); // the plain
      const K3 = [[-330, 130, '#C93A30'], [330, 720, '#3C7D4A'], [930, 1330, '#6B4C9A']];
      for (const [a, b, flag] of K3) {
        // the town behind the wall: houses with roofs in the kingdom's colour
        for (let i = 0; i < 4; i++) {
          const hx = a + 60 + i * ((b - a - 120) / 3), hw = 70 + hash(a, i) * 30, hh = 165 + hash(a, i, 2) * 45, hy = GM - 14;
          rect(ctx, hx - hw / 2, hy - hh, hw, hh, '#E7D2A8', 4);
          poly(ctx, [[hx - hw / 2 - 14, hy - hh], [hx + hw / 2 + 14, hy - hh], [hx, hy - hh - 42]], flag, 4);
        }
        // rammed-earth wall: sloped ends, visible pounded layers, standing on the plain
        const y = GM + 6, h = 125;
        poly(ctx, [[a, y], [a + 34, y - h], [b - 34, y - h], [b, y]], '#C9A06A', 5);
        ctx.save(); ctx.globalAlpha = 0.35; for (let r = 1; r < 6; r++) { const yy = y - (r * h) / 6, inset = 34 * (r / 6); ln(ctx, [[a + inset + 4, yy], [b - inset - 4, yy]], 3, '#8B6A3E'); } ctx.restore();
        // flag planted on top of the wall
        const fx = (a + b) / 2; ln(ctx, [[fx, y - h + 2], [fx, y - h - 170]], 6, '#5A3B22');
        const wv = Math.sin(t * 4 + a) * 8; poly(ctx, [[fx, y - h - 168], [fx + 90, y - h - 154 + wv], [fx + 80, y - h - 116 + wv], [fx, y - h - 126]], flag, 4);
        shadow(ctx, (a + b) / 2, y + 4, (b - a) * 0.5, 0.18);
      }
    }, 0.6);
    cam(ctx, c, () => {
      poly(ctx, [[-1000, G0 - 30], [2200, G0 - 50], [2200, 3000], [-1000, 3000]], '#E2C894', 6);
      for (let i = 0; i < 14; i++) { const x = -300 + i * 160 + hash(4, i) * 60; ell(ctx, x, G0 + 60 + hash(5, i) * 200, 26, 9, 'rgba(150,110,60,0.35)'); }
      K(ctx, { x: kx, y: G0 + 40, t, step: 1, pose: 'down' });
    });
  };

  SH.rammed = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1080, z: lerp(1.0, 1.1, eio(lt / d)) };
    const shake = S.ramHits.reduce((a, h) => a + (t >= h && t < h + 0.12 ? 1 : 0), 0) * 5;
    sky(ctx, '#9CC7E3', '#EBDDBE'); clouds(ctx, t, 300, 9);
    cam(ctx, c, () => mountains(ctx, 31, 1100, 90, '#A9B98E', { lw: 4 }), 0.3);
    cam(ctx, { x: c.x + U.noise1(t * 40, 2) * shake, y: c.y + U.noise1(t * 40, 3) * shake, z: c.z }, () => {
      const TOP = 1300;
      poly(ctx, [[-600, 1560], [1700, 1560], [1700, 3000], [-600, 3000]], '#C9B184', 6);
      // finished rammed-earth layers below
      rect(ctx, 60, TOP + 150, 960, 260, '#C79E6A', 6);
      ctx.save(); ctx.globalAlpha = 0.35; for (let r = 1; r < 6; r++) ln(ctx, [[66, TOP + 150 + r * 43], [1014, TOP + 150 + r * 43]], 4, '#7E5A32'); ctx.restore();
      // soil inside the form (top surface) + the wooden boards in front
      rect(ctx, 60, TOP, 960, 40, '#B48A57', 5);
      for (let b = 0; b < 3; b++) rect(ctx, 50, TOP + 30 + b * 40, 980, 40, b % 2 ? '#B07A45' : '#A26C3B', 5, 4);
      for (const px of [80, 400, 700, 1000]) rect(ctx, px - 14, TOP - 40, 28, 210, '#7A4E2D', 5, 4);
      // pouring worker (left), basket of soil falling
      worker(ctx, 200, TOP + 8, 1.0, { t, pose: 'pour', i: 1, front: (k, hl, hr) => {
        k.save(); k.translate(hr[0] - 10, hr[1] + 10); k.rotate(1.0); poly(k, [[-50, -30], [50, -30], [36, 40], [-36, 40]], '#C8A46A', 5); k.restore();
        for (let i = 0; i < 8; i++) { const ph = (t * 1.7 + i / 8) % 1; ell(k, hr[0] + 40 + hash(7, i) * 30, hr[1] + 50 + ph * 260, 9, 9, '#8B6A3E'); }
      } });
      // Karim pounds in rhythm with the worker on the right (both on the hits in score.js)
      K(ctx, { x: 560, y: TOP + 10, t, pose: 'ram', prop: (k, hands) => { const e = held(k, hands[1], hands[-1], 150, 560 - (hands[-1][1] - hands[1][1]), 22, '#8A5A33'); rect(k, e[0] - 62, e[1] - 20, 124, 92, '#6E6658', 12, 12); } });
      worker(ctx, 860, TOP + 8, 1.0, { t: t + 0.0, pose: 'ram', i: 2, front: (k, hl, hr) => rammerProp(hl, hr)(k) });
      for (const h of S.ramHits) { dust(ctx, 590, TOP + 8, t, h, 1, Math.round(h * 10)); dust(ctx, 945, TOP + 8, t, h, 0.8, Math.round(h * 10) + 3); }
    });
  };

  SH.qin = (ctx, t, lt, d) => {
    const c = { x: 540, y: 960, z: lerp(1.0, 1.06, eio(lt / d)) };
    ctx.fillStyle = '#5A3A26'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.18; for (let i = 0; i < 30; i++) ln(ctx, [[0, i * 70 + 20], [W, i * 70 + 40]], 3, '#2E1C10'); ctx.restore();
    cam(ctx, c, () => {
      // parchment map
      ctx.save(); ctx.globalAlpha = 0.35; rect(ctx, 90, 330, 920, 1080, '#000', 0, 18); ctx.restore();
      rect(ctx, 70, 300, 940, 1080, '#F1E0B8', 7, 18);
      ctx.save(); ctx.globalAlpha = 0.5; ln(ctx, [[140, 1150], [300, 1040], [420, 1100], [560, 980], [700, 1020], [900, 900]], 12, '#6FA8C9'); ctx.restore();
      for (let i = 0; i < 12; i++) { const x = 150 + hash(8, i) * 780, y = 700 + hash(9, i) * 560; poly(ctx, [[x - 26, y], [x, y - 36], [x + 26, y]], '#CDB487', 3); }
      // old kingdom walls (separate pieces) ...
      const segs = [[[150, 640], [270, 600], [340, 620]], [[400, 560], [520, 520], [600, 540]], [[660, 510], [760, 470], [850, 500], [930, 460]]];
      for (const sgm of segs) ln(ctx, sgm, 14, '#8B5E34');
      // ... joined into one barrier: a red line connects them, drawn after the stamp
      const k = clamp((t - S.stampQin - 0.4) / 2.2);
      const path = [[150, 640], [270, 600], [340, 620], [400, 560], [520, 520], [600, 540], [660, 510], [760, 470], [850, 500], [930, 460]];
      if (k > 0) {
        const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(l); tot += l; }
        let rem = tot * k; const pts = [path[0]];
        for (let i = 1; i < path.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); pts.push([lerp(path[i - 1][0], path[i][0], f), lerp(path[i - 1][1], path[i][1], f)]); rem -= L[i - 1]; }
        ln(ctx, pts, 20, '#C8372D');
      }
      ctx.fillStyle = '#5A3A26'; ctx.font = '800 44px Inter'; ctx.textAlign = 'center'; ctx.fillText('CHINA', 540, 420);
      label(ctx, '221 BC', 760, 800, { size: 76, t, t0: S.stampQin, red: true, rot: 0.06 });
      label(ctx, 'QIN SHI HUANG', 700, 950, { size: 46, t, t0: S.stampQin + 0.9, rot: -0.03 });
      label(ctx, 'first emperor', 700, 1040, { size: 34, t, t0: S.stampQin + 1.3, rot: -0.03, bg: '#FFF8E6' });
      K(ctx, { x: 250, y: 1560, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.5) / 0.4) });
    });
  };

  SH.crowd = (ctx, t, lt, d) => {
    const slope = 0.55, gy = (x) => 1700 - slope * x;
    const ks = 260 + 75 * lt;
    const c = { x: ks + 120, y: gy(ks) - 330, z: 1 };
    sky(ctx, '#A9CDE6', '#EEDDB9'); clouds(ctx, t, 250, 12);
    cam(ctx, c, () => mountains(ctx, 41, 900, 130, '#9FB39A', { lw: 4, x0: -400, x1: 2600 }), 0.35);
    cam(ctx, c, () => {
      // the earthen wall going up at the top of the hill
      wall(ctx, (x) => gy(x) + 30, 1250, 1900, { h: 150, col: '#C9A06A', dark: '#8B6A3E', crumble: (x) => clamp((1900 - x) / 300) * 0.6 + 0.4 });
      poly(ctx, [[-800, gy(-800) + 30], [2400, gy(2400) + 30], [2400, 3500], [-800, 3500]], '#9DB56E', 6);
      ctx.save(); ctx.globalAlpha = 0.22; for (let i = 0; i < 40; i++) { const x = -600 + i * 80; ln(ctx, [[x, gy(x) + 80 + hash(3, i) * 300], [x + 14, gy(x) + 60 + hash(3, i) * 300]], 4, '#3E5A2A'); } ctx.restore();
      // a line of workers with carrying poles; Karim is one of them
      const crowd = [];
      for (let i = -6; i <= 8; i++) { if (i === 0) continue; crowd.push(i); }
      const pole = (k, hl, hr) => { ln(k, [[-150, -352], [170, -352]], 9, '#8A5A33'); for (const bx of [-150, 170]) { ln(k, [[bx, -352], [bx - 20, -250]], 3), ln(k, [[bx, -352], [bx + 20, -250]], 3); poly(k, [[bx - 38, -250], [bx + 38, -250], [bx + 28, -180], [bx - 28, -180]], '#C8A46A', 5); } };
      for (const i of crowd) { const s = ks + i * 190; worker(ctx, s, gy(s) + 30, 0.95, { t: t + i * 0.37, pose: 'carry', step: 1, i: i + 6, behind: pole }); }
      K(ctx, { x: ks, y: gy(ks) + 30, t, step: 1, pose: 'lift', prop: (k) => { rect(k, -230, -1330, 460, 120, '#C8A46A', 14, 16); for (let j = 0; j < 5; j++) ell(k, -170 + j * 85, -1340, 40, 26, '#8B6A3E'); } });
    });
  };

  SH.ming = (ctx, t, lt, d) => {
    const c = { x: lerp(540, 600, eio(lt / d)), y: lerp(980, 900, eio(lt / d)), z: lerp(1.0, 1.15, eio(lt / d)) };
    const near = flatAt((x) => 1380 - 0.25 * (x - 540) + 40 * Math.sin(x / 260), [900], 125);
    sky(ctx, '#7DB3DD', '#F2DFB8', '#B9D6EA'); clouds(ctx, t, 240, 21);
    cam(ctx, c, () => { mountains(ctx, 51, 1000, 130, '#A9C2A0', { lw: 4 }); wall(ctx, (x) => ridgeY(x, 51, 1000, 130) + 4, -400, 1600, { h: 16, step: 7, lw: 2.5, bricks: false }); }, 0.3);
    cam(ctx, c, () => {
      mountains(ctx, 52, 1250, 160, '#6E9A63', { lw: 5, f: 1 / 380 });
      const mid = (x) => ridgeY(x, 52, 1250, 160, 1 / 380) + 8;
      wall(ctx, mid, -500, 1700, { h: 40, step: 14, lw: 4 }); for (const x of [-100, 420, 980]) towerOnWall(ctx, mid, x, 40, 70, 96, { lw: 4, roof: x === 420 });
    }, 0.6);
    cam(ctx, c, () => {
      mountains(ctx, 53, 1500, 90, '#4F7B48', { hatch: '#2A4426' });
      wall(ctx, near, -700, 2000, { h: 95, step: 28 });
      towerOnWall(ctx, near, 900, 95, 230, 330, { roof: true });
      K(ctx, { x: 420, y: onWall(near, 420, 95), t, pose: 'down', pose2: 'point', k: clamp((lt - 1.4) / 0.4) });
      label(ctx, 'MING DYNASTY', 540, 520, { size: 64, t, t0: S.stampMing, red: true, rot: -0.03 });
      label(ctx, '1368 – 1644', 540, 640, { size: 44, t, t0: S.stampMing + 0.4, rot: 0.03 });
    });
  };

  SH.kilns = (ctx, t, lt, d) => {
    const G0 = 1460, c = { x: lerp(560, 600, eio(lt / d)), y: 1000, z: lerp(1.0, 1.06, eio(lt / d)) };
    sky(ctx, '#C9D6DE', '#EBD8B8');
    cam(ctx, c, () => mountains(ctx, 61, 1080, 90, '#A8A99A', { lw: 4 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#C2A57A', 6);
      // kilns
      for (const [x, s, sd] of [[180, 1.0, 1], [-150, 0.8, 2], [-430, 0.7, 3]]) {
        const y = G0 - 10 - (1 - s) * 140;
        smoke(ctx, x, y - 300 * s, t, sd, { s, rise: 700 });
        ctx.beginPath(); ctx.ellipse(x, y, 170 * s, 260 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#9C5A43'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke();
        ctx.save(); ctx.globalAlpha = 0.3; for (let r = 1; r < 5; r++) { ctx.beginPath(); ctx.ellipse(x, y, 170 * s, 260 * s * (r / 5), 0, Math.PI, 0); ctx.strokeStyle = '#5E2E22'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
        rect(ctx, x - 30 * s, y - 330 * s, 60 * s, 80 * s, '#7E4535', 5);
        const fl = 0.75 + 0.25 * Math.sin(t * 11 + sd);
        ctx.beginPath(); ctx.roundRect(x - 55 * s, y - 120 * s, 110 * s, 120 * s, [55 * s, 55 * s, 0, 0]); ctx.fillStyle = `rgb(${255},${Math.round(130 + 60 * fl)},40)`; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
        fire(ctx, x, y, 0.55 * s, t, 0.8);
      }
      // brick stacks; the top row gets Karim's brick on the landing
      const SX = 820, SY = G0;
      for (let r = 0; r < 7; r++) for (let q = 0; q < 4; q++) brick(ctx, SX + q * 70 - (r % 2) * 35 + 35, SY - 14 - r * 28, 1, 0, r % 2 ? '#B5654A' : '#A85A42');
      if (t >= S.toss.land) brick(ctx, SX + 105, SY - 14 - 7 * 28, 1);
      dust(ctx, SX + 105, SY - 7 * 28 - 10, t, S.toss.land, 0.8, 5);
      for (let q = 0; q < 5; q++) brick(ctx, 1080 + q * 70, G0 - 14, 1, 0, '#A85A42');
      // Karim: holds a brick, tosses it onto the stack
      const kx = 560, ky = G0 + 30;
      const pose2 = lt < 1.6 ? null : 'point';
      const tk = clamp((t - (S.toss.t0 - 0.3)) / 0.3);
      K(ctx, { x: kx, y: ky, t, pose: 'hold', pose2: tk > 0 ? 'throw' : null, k: ease.outQuad(tk), prop: (k, hands) => { if (t < S.toss.t0) brick(k, hands[1][0] + 10, hands[1][1] - 40, 2.2, -0.2); } });
      if (t >= S.toss.t0 && t < S.toss.land) {
        const u = (t - S.toss.t0) / (S.toss.land - S.toss.t0);
        const x0 = kx + 290 * KS, y0 = ky - 1160 * KS, x1 = SX + 105, y1 = SY - 14 - 7 * 28;
        brick(ctx, lerp(x0, x1, u), lerp(y0, y1, u) - 160 * Math.sin(Math.PI * u), 1, u * 6.2);
      }
      worker(ctx, 140, G0 + 20, 0.95, { t, pose: 'paddle', i: 3, flip: false, front: (k, hl, hr) => { const e = held(k, hl, hr, 40, 150, 8, '#8A5A33'); ell(k, e[0], e[1], 26, 12, '#8A5A33', 4); } });
    });
  };

  SH.mortar = (ctx, t, lt, d) => {
    const G0 = 1500, c = { x: lerp(540, 520, eio(lt / d)), y: lerp(1020, 1060, eio(lt / d)), z: lerp(1.0, 1.08, eio(lt / d)) };
    sky(ctx, '#B7D3E6', '#EFE0C2'); clouds(ctx, t, 280, 31);
    cam(ctx, c, () => mountains(ctx, 71, 1100, 80, '#A9B98E', { lw: 4 }), 0.3);
    cam(ctx, c, () => {
      poly(ctx, [[-800, G0 - 20], [2200, G0 - 20], [2200, 3000], [-800, 3000]], '#C6B08A', 6);
      // the brick wall with bright mortar joints, a worker trowels it on
      const WX = 760, WY = G0 - 20;
      for (let r = 0; r < 12; r++) for (let q = -1; q < 6; q++) { const bx = WX + q * 76 + (r % 2) * 38, by = WY - 18 - r * 34; if (bx < WX - 30) continue; rect(ctx, bx - 34, by - 15, 68, 28, r < 11 - (q % 3) ? '#8E8B86' : '#A09C94', 3, 3); }
      ctx.save(); ctx.globalAlpha = 0.9; for (let r = 0; r < 12; r++) ln(ctx, [[WX - 30, WY - 2 - r * 34], [WX + 470, WY - 2 - r * 34]], 7, '#F7F3E8'); ctx.restore();
      worker(ctx, 690, G0 - 10, 0.9, { t, pose: 'trowel', i: 4, front: (k, hl, hr) => poly(k, [[hr[0], hr[1]], [hr[0] + 60, hr[1] - 10], [hr[0] + 50, hr[1] + 20]], '#AEB6C0', 4) });
      // fire + cauldron of sticky rice soup; Karim stirs with a big paddle
      const PX = 440, PY = G0 - 250;
      // fire pit: ring of stones, crossed logs, flames licking the pot
      ell(ctx, PX, G0 - 10, 230, 34, '#6B5A48', 5);
      for (const [a, b] of [[-1, 0.35], [1, -0.35]]) { ctx.save(); ctx.translate(PX, G0 - 30); ctx.rotate(b); rect(ctx, -150, -16, 300, 32, '#7A4E2D', 5, 14); ln(ctx, [[-120, -4], [110, -4]], 3, 'rgba(0,0,0,0.25)'); ctx.restore(); }
      fire(ctx, PX, G0 - 30, 1.15, t, 1);
      for (const [dx, sz] of [[-205, 1], [205, 1], [-120, 0.8], [120, 0.8]]) { rect(ctx, PX + dx - 44 * sz, G0 - 140 * sz - 10, 88 * sz, 140 * sz, '#8E8B86', 6, 26 * sz); ln(ctx, [[PX + dx - 20 * sz, G0 - 110 * sz], [PX + dx + 10 * sz, G0 - 120 * sz]], 4, 'rgba(255,255,255,0.3)'); }
      for (let i = 0; i < 10; i++) ell(ctx, PX - 220 + i * 49, G0 - 6 + (i % 2) * 8, 26, 16, i % 2 ? '#8E8B86' : '#7A776F', 4);
      // the paddle goes INTO the pot: entry point on the soup surface, the blade below it hidden by the pot wall
      const M = ctx.getTransform(), SURF = M.transformPoint(new DOMPoint(PX - 70, PY + 6)); let HAND = null;
      K(ctx, { x: 170, y: G0 + 20, t, pose: 'stir', prop: (k, hands) => { HAND = k.getTransform().transformPoint(new DOMPoint(hands[1][0], hands[1][1])); } });
      const paddle = (deep) => {
        const dx = SURF.x - HAND.x, dy = SURF.y - HAND.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, z = M.a;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        const end = deep ? [SURF.x + ux * 150 * z, SURF.y + uy * 150 * z] : [SURF.x, SURF.y];
        ln(ctx, [[HAND.x - ux * 90 * z, HAND.y - uy * 90 * z], end], 22 * z, OL); ln(ctx, [[HAND.x - ux * 90 * z, HAND.y - uy * 90 * z], end], 14 * z, '#8A5A33');
        if (deep) { ctx.save(); ctx.translate(end[0], end[1]); ctx.rotate(Math.atan2(uy, ux)); rect(ctx, -10 * z, -24 * z, 90 * z, 48 * z, '#8A5A33', 5 * z, 12 * z); ctx.restore(); }
        ctx.restore();
      };
      paddle(true);   // whole paddle with blade, behind the pot's front wall
      ctx.beginPath(); ctx.ellipse(PX, PY, 200, 150, 0, 0, Math.PI); ctx.lineTo(PX - 200, PY); ctx.closePath(); ctx.fillStyle = '#2E2C2A'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
      ell(ctx, PX, PY, 200, 40, '#3A3734', 7); ell(ctx, PX, PY + 4, 178, 30, '#F4EFE2', 0);
      for (let i = 0; i < 9; i++) ell(ctx, PX - 140 + hash(2, i) * 280, PY + hash(3, i) * 18 - 4, 10, 6, '#FFFFFF');
      paddle(false);  // the handle above the soup, drawn over the rim, ending at the surface
      ctx.save(); ctx.globalAlpha = 0.8; ell(ctx, PX - 70, PY + 8, 34 + 6 * Math.sin(t * 9), 8, '#E2DAC6', 0); ctx.restore();
      // re-draw Karim's hand over the handle so he clearly grips it
      { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ell(ctx, HAND.x, HAND.y, 15 * M.a, 15 * M.a, OL); ctx.restore(); }
      smoke(ctx, PX, PY - 20, t, 7, { s: 0.8, rise: 520, col: '255,255,255', a: 0.6, rate: 0.5 });
      label(ctx, 'LIME + STICKY RICE', 540, 560, { size: 56, t, t0: S.shot('mortar').t0 + 2.2, rot: -0.03 });
    });
  };

  SH.ridge = (ctx, t, lt, d) => {
    const rg = (x) => 1700 - 0.95 * (x - 60);
    const c = { x: lerp(540, 600, eio(lt / d)), y: lerp(1040, 900, eio(lt / d)), z: 1.02 };
    sky(ctx, '#9DC4E2', '#EADFC8'); clouds(ctx, t, 300, 41, 'rgba(255,255,255,0.9)', 5);
    cam(ctx, c, () => { mountains(ctx, 81, 900, 200, '#A3B7C6', { lw: 4, f: 1 / 300 }); }, 0.3);
    cam(ctx, c, () => {
      // finished wall climbing the ridge above, built in steps
      for (let i = 0; i < 6; i++) { const x = 900 + i * 90; const y = rg(x); rect(ctx, x - 45, y - 140, 92, 160, '#B9B1A2', 5); rect(ctx, x - 30, y - 175, 30, 36, '#B9B1A2', 4); }
      poly(ctx, [[-400, rg(-400) + 10], [1800, rg(1800) + 10], [1800, 3200], [-400, 3200]], '#5E8C55', 6);
      ctx.save(); ctx.globalAlpha = 0.2; for (let i = 0; i < 26; i++) { const x = -200 + i * 70; ln(ctx, [[x, rg(x) + 60 + hash(5, i) * 200], [x + 30, rg(x) + 130 + hash(5, i) * 200]], 5, '#2A4426'); } ctx.restore();
      // the chain of workers, passing bricks hand to hand up the slope
      const xs = [420, 560, 700, 840];
      xs.forEach((x, i) => worker(ctx, x, rg(x) + 14, 0.95, { t, pose: 'pass', i, flip: false }));
      K(ctx, { x: 250, y: rg(250) + 14, t, pose: 'pass' });
      // bricks in flight between hands
      const hop = 0.6 / 0.6; // one hand-off per cycle
      const chain = [[250 + 260 * KS, rg(250) - 900 * KS], ...xs.map((x) => [x + 90, rg(x) - 380])];
      for (let b = 0; b < 3; b++) {
        const p = ((t * 0.6 * hop + b / 3) % 1) * (chain.length - 1); const i = Math.floor(p), f = p - i;
        const a = chain[i], z = chain[Math.min(i + 1, chain.length - 1)];
        brick(ctx, lerp(a[0], z[0], f), lerp(a[1], z[1], f) - 50 * Math.sin(Math.PI * f), 0.9, -0.6);
      }
      // a donkey-free ridge: label
      label(ctx, 'NO ROADS', 330, 760, { size: 54, t, t0: S.shot('ridge').t0 + 1.3, rot: -0.05 });
    });
  };

  SH.tower = (ctx, t, lt, d) => {
    const G0 = 1520, c = { x: 560, y: lerp(1040, 930, eio(lt / d)), z: lerp(1.0, 1.05, eio(lt / d)) };
    sky(ctx, '#86BCE3', '#F0DFBF'); clouds(ctx, t, 260, 51);
    cam(ctx, c, () => { mountains(ctx, 91, 1050, 120, '#A9C2A0', { lw: 4 }); const f = (x) => ridgeY(x, 91, 1050, 120) + 4; wall(ctx, f, -400, 1600, { h: 14, step: 7, lw: 2.5, bricks: false }); for (const x of [-80, 330, 1250]) towerOnWall(ctx, f, x, 14, 24, 30, { lw: 2.5 }); }, 0.3);
    cam(ctx, c, () => {
      mountains(ctx, 92, 1320, 70, '#6E9A63', { lw: 5 });
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#5E8C55', 6);
      const f = () => G0 + 10;
      wall(ctx, f, -600, 2000, { h: 110, step: 30 });
      // the tower is built INTO the wall: same base, wall runs into its sides; people stand ON its top platform
      const TX = 700, TH = 600, base = f() + 110 * 0.25, top = base - TH;
      worker(ctx, TX + 100, top + 4, 0.75, { t, pose: 'pass', i: 2, front: (k, hl, hr) => brick(k, hr[0] + 10, hr[1] - 20, 1.3, -0.2) });
      worker(ctx, TX - 110, top + 4, 0.75, { t: t + 1, pose: 'spear', i: 5, hatCol: '#C8372D', front: (k, hl, hr) => { ln(k, [[hr[0], hr[1] + 120], [hr[0], hr[1] - 260]], 6, '#6B4A2A'); poly(k, [[hr[0] - 12, hr[1] - 260], [hr[0], hr[1] - 310], [hr[0] + 12, hr[1] - 260]], '#AEB6C0', 3); } });
      tower(ctx, TX, base, 360, TH, { roof: false, gate: f() - 110 - 110 * 0.12 });
      // bamboo scaffolding standing on the ground
      for (const dx of [-210, 210]) ln(ctx, [[TX + dx, G0 + 30], [TX + dx, top - 90]], 9, '#B89A5A');
      for (const yy of [base - TH * 0.35, base - TH * 0.7]) ln(ctx, [[TX - 220, yy], [TX + 220, yy]], 8, '#B89A5A');
      K(ctx, { x: 270, y: onWall(f, 270, 110), t, pose: 'down', pose2: 'point', k: clamp((lt - 0.6) / 0.4) });
      label(ctx, 'EVERY FEW HUNDRED METERS', 540, 520, { size: 44, t, t0: S.shot('tower').t0 + 0.3, rot: -0.02 });
    });
  };

  SH.signal = (ctx, t, lt, d) => {
    // Night. The wall climbs a mountain ridge from far (upper left) to near (right). The wall sits ON the ridge,
    // the towers are built into the wall (same base, wall runs into their sides), each beacon burns in a brazier on the tower roof.
    const c = { x: lerp(560, 600, eio(lt / d)), y: lerp(1000, 960, eio(lt / d)), z: lerp(1.0, 1.06, eio(lt / d)) };
    sky(ctx, '#1F2350', '#E98A55', '#7A4A78');
    for (let i = 0; i < 40; i++) { const x = hash(1, i) * W, y = hash(2, i) * 700; ell(ctx, x, y, 2.5, 2.5, 'rgba(255,255,240,' + (0.4 + 0.4 * Math.sin(t * 2 + i)) + ')'); }
    const sc = (x) => lerp(0.3, 1.1, clamp((x - 420) / 660));          // perspective: further left = further away
    const R0 = (x) => lerp(860, 1420, clamp((x - 380) / 820)) + 22 * Math.sin(x / 70) * sc(x) + (x < 440 ? -40 * Math.sin((440 - x) / 300) : 0); // ridge top
    const towersX = [1010, 815, 670, 565, 490];
    // each tower stands on a level spot of the ridge, so the walkway meets its gate on both sides
    const R = (x) => { let y = R0(x); for (const tx of towersX) { const hw = 70 * sc(tx), bl = 55 * sc(tx), dd = Math.abs(x - tx); const k = dd <= hw ? 1 : dd >= hw + bl ? 0 : 1 - eio((dd - hw) / bl); y = lerp(y, R0(tx), k); } return y; };
    const WH = (x) => 58 * sc(x);                                         // wall height
    cam(ctx, c, () => {
      mountains(ctx, 101, 900, 90, '#2A2140', { lw: 3 });
      // the ridge the wall stands on: solid land down to the bottom
      { const pts = []; for (let x = -700; x <= 1800; x += 10) pts.push([x, R(x) + 4]); pts.push([1800, 3000], [-700, 3000]); poly(ctx, pts, '#40365A', 4); }
      ctx.save(); ctx.globalAlpha = 0.16; for (let x = -600; x < 1700; x += 70) { const y = R(x); ln(ctx, [[x, y + 40 * sc(x)], [x + 30 * sc(x), y + 110 * sc(x)]], 4, '#120E1C'); } ctx.restore();
      // wall body on the ridge (variable height), walkway, crenellations
      const top = [], bot = []; for (let x = -700; x <= 1800; x += 8) { top.push([x, R(x) - WH(x)]); bot.push([x, R(x) + 6]); }
      poly(ctx, [...top, ...bot.reverse()], '#6A5F80', 3);
      ctx.save(); ctx.globalAlpha = 0.3; ln(ctx, top.map(([x, y]) => [x, y + 0.35 * WH(x)]), 2, '#2A2236'); ctx.restore();
      for (let x = -690; x < 1800;) { const s = sc(x), cw = 12 * s; rect(ctx, x, R(x) - WH(x) - cw * 0.9, cw, cw * 0.9, '#6A5F80', 2.5 * s); x += cw * 2.2; }
      // towers, nearest drawn last
      towersX.map((x, i) => [x, i]).reverse().forEach(([x, i]) => {
        const s = sc(x), w = 125 * s, h = 165 * s;
        const base = Math.max(R(x - w / 2), R(x + w / 2)) + 8 * s;       // reaches the lower side of the slope
        tower(ctx, x, base, w, Math.max(h, base - (R(x) - WH(x)) + 70 * s), { col: '#74688E', lw: 4 * s, gate: R(x) - WH(x), glow: t >= S.fires[i] ? 0.9 : 0 });
        const roof = base - Math.max(h, base - (R(x) - WH(x)) + 70 * s);
        // brazier on the roof platform
        rect(ctx, x - 26 * s, roof - 22 * s, 52 * s, 22 * s, '#2A2236', 3 * s, 4 * s);
        const k = clamp((t - S.fires[i]) / 0.15);
        if (k > 0) { smoke(ctx, x, roof - 120 * s, t, 50 + i, { s, rise: 600, col: '120,110,130', a: 0.4 }); fire(ctx, x, roof - 20 * s, s * 0.9, t, k); }
        if (t >= S.fires[i] && t < S.fires[i] + 0.25) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - (t - S.fires[i]) / 0.25); ell(ctx, x, roof - 60 * s, 200 * s, 200 * s, '#FFE6A8'); ctx.restore(); }
      });
      // near hill in the foreground with Karim's stretch of wall standing on it
      const nf = (x) => 1600 - 0.02 * x;
      { const pts = []; for (let x = -800; x <= 2200; x += 20) pts.push([x, nf(x) + 22 + 6 * Math.sin(x / 140)]); pts.push([2200, 3000], [-800, 3000]); poly(ctx, pts, '#241E33', 6); }
      wall(ctx, nf, -600, 2000, { h: 90, step: 28, col: '#57506A', dark: '#2A2236' });
      K(ctx, { x: 300, y: onWall(nf, 300, 90), t, pose: 'down', pose2: 'point', k: clamp((t - S.fires[0] - 0.2) / 0.4), look: 1 });
    });
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#10122E'; ctx.fillRect(0, 0, W, H); ctx.restore();
  };

  SH.today = (ctx, t, lt, d) => {
    const G0 = 1560, kx = 180 + 560 * eio(lt / d);
    const c = { x: 540 + (kx - 460) * 0.5, y: 1000, z: 1.0 };
    sky(ctx, '#7FB6E0', '#F4E2BE'); sun(ctx, 860, 420, 60, '#FFF6D8'); clouds(ctx, t, 220, 61);
    cam(ctx, c, () => mountains(ctx, 111, 1050, 120, '#A9C2A0', { lw: 4 }), 0.3);
    cam(ctx, c, () => {
      mountains(ctx, 112, 1330, 80, '#7FA77A', { lw: 5 });
      poly(ctx, [[-800, G0 - 60], [2200, G0 - 60], [2200, 3000], [-800, 3000]], '#8DB26A', 6);
      const f = () => G0 - 40;
      // left: crumbled, right: the Ming wall that still stands
      wall(ctx, f, -600, 560, { h: 230, col: '#B3A992', dark: '#7E7462', crumble: (x) => 0.35 + 0.45 * (0.5 + 0.5 * U.noise1(x / 70, 3)) * clamp((x + 600) / 1100) });
      for (let i = 0; i < 14; i++) { const x = -300 + i * 60 + hash(6, i) * 40; brick(ctx, x, G0 - 46 + hash(7, i) * 20, 0.9, hash(8, i) * 2 - 1, '#9F988A'); }
      for (let i = 0; i < 10; i++) { const x = -400 + i * 100; ln(ctx, [[x, f() - 70 - hash(9, i) * 60], [x + 10, f() - 120 - hash(9, i) * 60]], 6, '#4E7A3A'); }
      wall(ctx, f, 560, 2000, { h: 260, step: 36, col: '#B9B1A2' });
      towerOnWall(ctx, f, 1050, 260, 280, 420, { roof: true });
      label(ctx, '500+ YEARS', 860, 560, { size: 62, t, t0: S.shot('today').t0 + 3.2, rot: 0.04 });
      K(ctx, { x: kx, y: G0 + 50, t, step: lt < d - 0.8 ? 1 : 0, pose: 'down' });
    });
  };

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    sky(ctx, '#F4A36C', '#FBE2B8', '#F7C38E'); sun(ctx, 540, 900, 110, '#FFE9B0');
    cam(ctx, c, () => { mountains(ctx, 121, 1050, 120, '#B07A72', { lw: 4 }); wall(ctx, (x) => ridgeY(x, 121, 1050, 120) + 4, -400, 1600, { h: 14, step: 7, lw: 2.5, bricks: false }); }, 0.3);
    cam(ctx, c, () => {
      const WT = 1360;
      poly(ctx, [[-800, 1560], [2200, 1560], [2200, 3000], [-800, 3000]], '#8C6A50', 6);
      rect(ctx, -200, WT, 1500, 220, '#A79D8C', 6);
      ctx.save(); ctx.globalAlpha = 0.25; for (let r = 1; r < 4; r++) ln(ctx, [[-190, WT + r * 55], [1290, WT + r * 55]], 4, '#5E564A'); ctx.restore();
      const bowl = (k, hl) => { ctx.save(); k.beginPath(); k.ellipse(hl[0], hl[1] - 4, 40, 26, 0, 0, Math.PI); k.closePath(); k.fillStyle = '#F2F0EA'; k.fill(); k.lineWidth = 4; k.strokeStyle = OL; k.stroke(); ell(k, hl[0], hl[1] - 6, 36, 9, '#FFFFFF', 3); ctx.restore(); };
      worker(ctx, 150, WT + 10, 0.95, { t, pose: 'eat', i: 0, front: bowl });
      worker(ctx, 830, WT + 10, 0.95, { t: t + 0.7, pose: 'eat', i: 2, front: bowl });
      worker(ctx, 990, WT + 10, 0.95, { t: t + 1.4, pose: 'sit', i: 4, hat: true });
      K(ctx, { x: 500, y: WT + 12, t, pose: 'hold', prop: (k, hands) => { const x = hands[1][0] + 20, y = hands[1][1] - 40; k.beginPath(); k.ellipse(x, y, 95, 64, 0, 0, Math.PI); k.closePath(); k.fillStyle = '#F2F0EA'; k.fill(); k.lineWidth = 12; k.strokeStyle = OL; k.stroke(); ell(k, x, y, 88, 22, '#FFFFFF', 10); for (let i = 0; i < 5; i++) ell(k, x - 52 + i * 26, y - 6, 10, 7, '#F7F3E8', 3); } });
    });
    // end card
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Stonehenge', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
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

  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.15, vignette: 0.25, grain: 0.03 },
  });
})();
