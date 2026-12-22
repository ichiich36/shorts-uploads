// THE FILM — Ep 23 "How the Ellora Caves were built" (2D, Stil v3). One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
// Every frame is a pure function of t. Karim lives IN the world.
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
  const TUNICS = ['#4F6E9A', '#6B7F96', '#3F5B80', '#8C6B47', '#5E7088', '#7D6A55', '#46648C'];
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
    if (o.cap !== false && globalThis.__CAP) globalThis.__CAP(ctx);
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'mughal', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
  function rope(ctx, pts, w = 7) { ln(ctx, pts, w + 5, OL); ln(ctx, pts, w, '#C49A5C'); }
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
  const toDev = (ctx, p) => ctx.getTransform().transformPoint(new DOMPoint(p[0], p[1]));
  function devLine(ctx, pts, w, col, z) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (col === 'rope') rope(ctx, pts.map((p) => [p.x, p.y]), w * z); else ln(ctx, pts.map((p) => [p.x, p.y]), w * z, col); ctx.restore(); }
  // Karim's hand target (local space) -> world point, with the same arm drag the renderer uses (tip lags 0.1 s)
  const kHand = (kx, ky, tgt, t, step = 0) => { const bob = step ? -Math.abs(Math.sin(t * Math.PI * 1.5)) * 14 * step : Math.sin(t * 2.1) * 4; return [kx + KS * tgt[0], ky + KS * (-120 + bob + tgt[1])]; };
  // a worker's hand (local) -> world
  const wHand = (x, y, s, h, flip = false) => [x + (flip ? -1 : 1) * h[0] * s, y + h[1] * s];
  // the pound cycle used by everyone who shapes stone (1.0 Hz): q=0..1, hit (lowest) at t = n + 0.62 for the hand tip
  const poundY = (t, top, bot) => { const q = (((t + 0.27) % 1) + 1) % 1; if (q < 0.65) return lerp(bot, top, ease.inOutQuad(q / 0.65)); if (q < 0.77) return top; if (q < 0.87) return lerp(top, bot, ease.inQuad((q - 0.77) / 0.1)); return bot; };
  function hammerstone(k, hand, r = 42) { ell(k, hand[0] + 16, hand[1] + r + 6, r, r * 0.92, '#8E8B84', 7); ctx0(k, () => { k.globalAlpha = 0.4; ell(k, hand[0] + 6, hand[1] + r - 6, r * 0.35, r * 0.25, '#C9C6BE'); }); }
  function ctx0(k, f) { k.save(); f(); k.restore(); }
  function redX(ctx, x, y, r, t, t0) {
    const a = t - t0; if (a < 0) return; const k = a < 0.1 ? lerp(1.6, 1, a / 0.1) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const sg of [1, -1]) { ln(ctx, [[-r, -r * sg], [r, r * sg]], 30, OL); ln(ctx, [[-r, -r * sg], [r, r * sg]], 18, '#C8372D'); } ctx.restore();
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

  // camera angles per shot: [from time, zoom, focus x, focus y] (world coords; z 1 at 540,1000 = the wide shot)
  // cut exactly on the strike nearest a word, so the cut and the hit land together
  // ======================================================================================
  // Ep 09 NOTRE-DAME — Gothic parts in Stil v2 (light, gradients, organic edges, textures)
  // ======================================================================================
  const T2 = globalThis.ST;
  const LIME = '#E2D5B4', LIME_D = '#B9AA88', OAK = '#9A6A3E', OAK_D = '#6B4526', IRONC = '#6C7078', MUD = '#7A6448', WATER = '#5E8FAE';
  const G0 = 1560; // Karim's ground line (head centre ~1115, above the subtitles at 1260)
  const kL = (kx, ky, wx, wy) => [(wx - kx) / KS, (wy - ky) / KS + 120]; // world point -> Karim arm-target space
  const setDay = (o = {}) => T2.setLight(Object.assign({ warm: '#FFEBC0', cool: '#3B2D52', haze: '#DCE3EA', dir: [-0.72, -0.69], sun: [-400, -300], back: false, rim: '#FFF0C8' }, o));
  function daySky(ctx, t, { top = '#79AEDB', mid = '#B9D7EE', bot = '#F3E7CF', seed = 1, n = 3, y0 = 260 } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, top], [0.42, mid], [0.72, bot], [1, bot]]); ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(-80, 120, 30, -80, 120, 900); g.addColorStop(0, 'rgba(255,246,214,0.75)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const s = 0.55 + 0.6 * hash(seed, i), x = ((hash(seed, i, 2) * 1500 + t * 8 * s) % 1500) - 220; T2.cloud(ctx, x, y0 + hash(seed, i, 3) * 360, s, seed * 10 + i, { top: '#FFFDF6', bottom: '#B8C3D8' }); }
  }
  // organic ground: wavy edge, far = pale and hazy, near = rich; soil patches, tufts growing towards the camera, pebbles
  function groundV2(ctx, y, { c0 = '#C9BE8E', c1 = '#9AA066', c2 = '#5F6A3A', seed = 3, x0 = -200, x1 = 1280, rows = 6, grass = '#7E9446', ink = '#8E8A58', tufts = true } = {}) {
    const top = (x) => y + (U.noise1(x * 0.006, seed) - 0.5) * 22;
    const gp = []; for (let x = x0; x <= x1; x += 40) gp.push([x, top(x)]); gp.push([x1, 2400], [x0, 2400]);
    T2.smooth(ctx, gp); ctx.fillStyle = T2.vGrad(ctx, y - 10, Math.min(1920, y + 520), [[0, c0], [0.35, c1], [1, c2]]); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 22; i++) { const px = x0 + hash(seed, i) * (x1 - x0), py = y + 30 + hash(seed, i, 2) * 420, r = 26 + 60 * hash(seed, i, 3); ctx.globalAlpha = 0.16; ctx.fillStyle = i % 2 ? '#6E5A36' : '#E2D6A6';
      T2.smooth(ctx, T2.wobble([[px - r, py], [px, py - r * 0.25], [px + r, py], [px, py + r * 0.25]], r * 0.2, seed + i, r * 0.3)); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
    T2.smooth(ctx, gp.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink(ink));
    if (tufts) for (let r = 0; r < rows; r++) { const yy = y + 24 + r * 60 + r * r * 5; T2.grassBand(ctx, x0 + (r % 2) * 40, x1, () => yy + (U.noise1(r * 3.1, seed) - 0.5) * 26, 14 + r * 6, seed * 50 + r, grass, 0, 0.2 + r * 0.03); }
    for (let i = 0; i < 12; i++) T2.pebble(ctx, x0 + hash(seed, 81, i) * (x1 - x0), y + 30 + hash(seed, 82, i) * 360, 5 + 10 * hash(seed, 83, i), seed * 90 + i);
  }
  // a medieval house: timber-framed plaster, steep roof, some with a window; drawn with light + shade side
  function house(ctx, x, yb, w, h, seed, depth = 0) {
    const roofH = h * (0.55 + 0.25 * hash(seed, 1)), col = ['#E9DDC0', '#DCCBA6', '#E4D3B4', '#D2C19C'][seed % 4], roof = ['#8E4F36', '#7C5A44', '#9A6247', '#6F5A4E'][(seed >> 1) % 4];
    const body = [[x, yb], [x, yb - h], [x + w, yb - h], [x + w, yb]];
    T2.roundPoly(ctx, body, 6, seed); ctx.fillStyle = T2.litGrad(ctx, x, yb - h, w, h, T2.haze(col, depth)); ctx.fill();
    ctx.save(); T2.roundPoly(ctx, body, 6, seed); ctx.clip(); ctx.globalAlpha = 0.75 * (1 - depth);
    ctx.strokeStyle = T2.haze('#5E3E26', depth); ctx.lineWidth = Math.max(2, w * 0.045);
    ctx.beginPath(); ctx.moveTo(x, yb - h * 0.5); ctx.lineTo(x + w, yb - h * 0.5); ctx.moveTo(x + w * 0.5, yb - h); ctx.lineTo(x + w * 0.5, yb); ctx.moveTo(x, yb - h); ctx.lineTo(x + w * 0.5, yb - h * 0.5); ctx.moveTo(x + w, yb - h); ctx.lineTo(x + w * 0.5, yb - h * 0.5); ctx.stroke();
    if (hash(seed, 3) > 0.4) { ctx.globalAlpha = 1; T2.roundPoly(ctx, [[x + w * 0.62, yb - h * 0.42], [x + w * 0.62, yb - h * 0.2], [x + w * 0.84, yb - h * 0.2], [x + w * 0.84, yb - h * 0.42]], 3, seed + 4); ctx.fillStyle = T2.haze('#3E3346', depth); ctx.fill(); }
    T2.innerShade(ctx, x, yb - h, w, h, 0.3); ctx.restore();
    T2.roundPoly(ctx, body, 6, seed); T2.stroke(ctx, Math.max(2, 5 * (1 - depth)), T2.ink(col, depth));
    const rp = [[x - w * 0.08, yb - h + 2], [x + w * 0.5, yb - h - roofH], [x + w * 1.08, yb - h + 2]];
    T2.roundPoly(ctx, rp, 5, seed + 2); ctx.fillStyle = T2.litGrad(ctx, x, yb - h - roofH, w, roofH, T2.haze(roof, depth)); ctx.fill(); T2.stroke(ctx, Math.max(2, 5 * (1 - depth)), T2.ink(roof, depth));
    ctx.save(); ctx.globalAlpha = 0.25 * (1 - depth); ctx.strokeStyle = '#2E1E18'; ctx.lineWidth = 2; for (let k = 1; k < 5; k++) { const u = k / 5; ctx.beginPath(); ctx.moveTo(lerp(rp[0][0], rp[1][0], u), lerp(rp[0][1], rp[1][1], u)); ctx.lineTo(lerp(rp[2][0], rp[1][0], u), lerp(rp[2][1], rp[1][1], u)); ctx.stroke(); } ctx.restore();
  }
  function town(ctx, x0, x1, yb, seed, depth = 0.4, s = 1) { let x = x0, i = 0; while (x < x1) { const w = (70 + 60 * hash(seed, i)) * s, h = (90 + 70 * hash(seed, i, 2)) * s; house(ctx, x, yb + hash(seed, i, 4) * 8 * s, w, h, seed * 13 + i, depth); x += w * (0.85 + 0.25 * hash(seed, i, 3)); i++; } }
  // limestone block (Paris "pierre de Paris")
  const block = (ctx, x, y, w, h, seed, o = {}) => T2.stone(ctx, x, y, w, h, Object.assign({ col: LIME, seed, lw: 5 }, o));
  // pointed (Gothic) arch path, base y, springing height sh, total height ah
  function board(ctx, t) {
    ctx.fillStyle = '#5B3B22'; ctx.fillRect(0, 0, W, H);
    const P = 18;
    for (let i = 0; i < 7; i++) { const y = 230 + i * 205, col = ['#7A5232', '#84593A', '#73492B'][i % 3]; ctx.fillStyle = T2.vGrad(ctx, y, y + 200, [[0, T2.hi(col, 0.12)], [1, T2.lo(col, 0.18)]]); ctx.fillRect(40, y, W - 80, 200);
      ctx.save(); ctx.strokeStyle = 'rgba(40,24,12,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const yy = y + 20 + k * 30 + hash(i, k) * 10; ctx.beginPath(); ctx.moveTo(40, yy); for (let x = 40; x < W - 40; x += 60) ctx.lineTo(x, yy + Math.sin(x * 0.01 + i + k) * 4); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = '#2E1C10'; ctx.lineWidth = 4; ctx.strokeRect(40, y, W - 80, 200); }
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(40, 230, W - 80, 1435);
    for (const [x, y] of [[70, 260], [W - 70, 260], [70, 1635], [W - 70, 1635]]) { ell(ctx, x, y, 12, 12, '#B8B2A6', 4); }
    void P;
  }
  // chalk stroke that draws itself: pts polyline, p 0..1
  function chalk(ctx, pts, p, { w = 12, col = '#F2EEE2' } = {}) {
    if (p <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let left = L * clamp(p); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const draw = (lw, c, a) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...pts[0]); let l = left; for (let i = 1; i < pts.length && l > 0; i++) { const u = Math.min(1, l / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); l -= seg[i - 1]; } ctx.stroke(); };
    draw(w + 6, col, 0.25); draw(w, col, 0.9); ctx.setLineDash([3, 9]); draw(w * 0.5, '#5B3B22', 0.25); ctx.restore();
  }
  function arrow(ctx, x0, y0, x1, y1, p, col, w = 16) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); chalk(ctx, [[x0, y0], [x, y]], 1, { w, col }); const a = Math.atan2(y1 - y0, x1 - x0); chalk(ctx, [[x - Math.cos(a - 0.5) * 46, y - Math.sin(a - 0.5) * 46], [x, y], [x - Math.cos(a + 0.5) * 46, y - Math.sin(a + 0.5) * 46]], 1, { w, col }); }
  // ================= Roman aqueduct parts (Ep 11, Pont du Gard / Nîmes, 1st century AD) =================
  const PG = '#D9B57C', PG_D = '#A8844E', TERRA = '#B5563A', PLASTER = '#C9907C', SINTER = '#E9DFC6', WAT = '#5E9CC0';
  const RT = ['#B08A5A', '#8C6B47', '#A0533C', '#7E8A5A', '#C2A36E', '#6E5A48', '#9B7A50', '#8A7A5E'];
  const RW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: RT[(o.i || 0) % RT.length] }, o));
  const eo = (u) => ease.outQuad(clamp(u));
  const rise = (t, t0, dur = 0.5) => eio((t - t0) / dur);
  const step01 = (t, hits) => hits.reduce((n, h) => n + clamp((t - h) / 0.12), 0);
  const SH = {};
  // fill a closed path with dressed limestone: light gradient, courses with staggered joints, tone patches, AO; then outline
  function masonry(ctx, pathFn, x, y, w, h, { col = PG, seed = 1, course = 30, depth = 0, lw = 5, rule = 'evenodd' } = {}) {
    const c = T2.haze(col, depth);
    ctx.beginPath(); pathFn(ctx); ctx.fillStyle = T2.litGrad(ctx, x, y, w, h, c); ctx.fill(rule);
    ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip(rule);
    const L = Math.max(1, lw * 0.5 * (1 - 0.6 * depth));
    ctx.strokeStyle = T2.ink(c, depth + 0.35); ctx.globalAlpha = 0.55; ctx.lineWidth = L;
    for (let yy = y + h, r = 0; yy > y - course; yy -= course, r++) {
      ctx.beginPath(); ctx.moveTo(x - 10, yy); ctx.lineTo(x + w + 10, yy + (hash(seed, r) - 0.5) * 2); ctx.stroke();
      let xx = x - hash(seed, r, 2) * course * 2;
      while (xx < x + w) { const bw = course * (1.6 + 1.6 * hash(seed, r, xx | 0)); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - course); ctx.stroke();
        if (hash(seed, r, xx | 0, 5) > 0.55) { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = hash(seed, r, xx | 0, 6) > 0.5 ? '#FFF2D0' : '#7A5A34'; ctx.fillRect(xx + 2, yy - course + 2, bw - 4, course - 4); ctx.restore(); }
        xx += bw; }
    }
    ctx.globalAlpha = 1; T2.innerShade(ctx, x, y, w, h, 0.22); ctx.restore();
    ctx.beginPath(); pathFn(ctx); T2.stroke(ctx, Math.max(1.5, lw * (1 - 0.6 * depth)), T2.ink(c, depth));
  }
  // one tier of a Roman arcade: a wall from xa..xb, top yt, bottom yb, round-arched openings every `mod` px (centre at cx + i*mod)
  function tier(ctx, xa, xb, yt, yb, cx, mod, span, band, o = {}) {
    const r = span / 2, sy = yt + band + r, arches = [];
    for (let i = -14; i <= 14; i++) { const ax = cx + i * mod + (o.off || 0); if (ax + r > xa - 40 && ax - r < xb + 40) arches.push(ax); }
    const P = (k) => { k.rect(xa, yt, xb - xa, yb - yt); for (const ax of arches) { k.moveTo(ax - r, yb + 2); k.lineTo(ax - r, sy); k.arc(ax, sy, r, Math.PI, 0); k.lineTo(ax + r, yb + 2); k.closePath(); } };
    masonry(ctx, P, xa, yt, xb - xa, yb - yt, { col: o.col || PG, seed: o.seed || 3, course: o.course || 26, depth: o.depth || 0, lw: o.lw || 5 });
    const c = T2.haze(o.col || PG, o.depth || 0), L = Math.max(1.5, (o.lw || 5) * (1 - 0.6 * (o.depth || 0)));
    for (const ax of arches) {
      // soffit (the arch is thick: its underside shows as a shaded band inside the opening)
      ctx.save(); ctx.beginPath(); ctx.moveTo(ax - r, yb + 2); ctx.lineTo(ax - r, sy); ctx.arc(ax, sy, r, Math.PI, 0); ctx.lineTo(ax + r, yb + 2); ctx.closePath(); ctx.clip();
      ctx.lineWidth = r * 0.16; ctx.strokeStyle = T2.lo(c, 0.45); ctx.beginPath(); ctx.moveTo(ax - r, yb + 2); ctx.lineTo(ax - r, sy); ctx.arc(ax, sy, r, Math.PI, 0); ctx.lineTo(ax + r, yb + 2); ctx.stroke(); ctx.restore();
      // voussoirs: radial joints, the keystone a touch bigger
      ctx.save(); ctx.strokeStyle = T2.ink(c, (o.depth || 0) + 0.25); ctx.lineWidth = L * 0.6; ctx.globalAlpha = 0.7;
      const n = Math.max(5, Math.round(r / 14) | 1);
      for (let k = 1; k < n; k++) { const a = Math.PI + (k / n) * Math.PI; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * r, sy + Math.sin(a) * r); ctx.lineTo(ax + Math.cos(a) * (r + band * 0.9 + 6), sy + Math.sin(a) * (r + band * 0.9 + 6)); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(ax, sy, r + band * 0.9 + 6, Math.PI, 0); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(ax, sy, r, Math.PI, 0); T2.stroke(ctx, L, T2.ink(c, o.depth || 0));
      // projecting stones at the springing (they carried the wooden centering)
      if (o.corbels !== false && r > 30) for (const sd of [-1, 1]) { const cw = r * 0.12; ctx.fillStyle = T2.litGrad(ctx, ax + sd * r - cw, sy - cw * 0.7, cw * 2, cw * 1.3, c); ctx.beginPath(); ctx.rect(ax + sd * r - (sd > 0 ? cw : 0), sy - cw * 0.7, cw, cw * 1.1); ctx.fill(); T2.stroke(ctx, L * 0.6, T2.ink(c, o.depth || 0)); }
    }
    // stones sticking out of the piers (putlog stones for the scaffolding)
    if (o.knobs) for (let i = 0; i <= arches.length; i++) {
      const px = i < arches.length ? arches[i] - mod / 2 : arches[arches.length - 1] + mod / 2;
      for (let yy = yb - (yb - yt) * 0.15; yy > sy - r * 0.2; yy -= (yb - yt) * 0.2) for (const sd of [-1, 1]) {
        const kx = px + sd * (mod - span) * 0.32, kw = (mod - span) * 0.09;
        ctx.fillStyle = T2.litGrad(ctx, kx - kw, yy - kw, kw * 2, kw * 1.6, c); ctx.beginPath(); ctx.rect(kx - kw, yy - kw * 0.8, kw * 2, kw * 1.6); ctx.fill(); T2.stroke(ctx, L * 0.5, T2.ink(c, o.depth || 0));
        ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = T2.LIGHT.cool; ctx.fillRect(kx - kw * 0.6, yy + kw * 0.8, kw * 2.2, kw * 0.6); ctx.restore();
      }
    }
    return { arches, sy, r };
  }
  // the Pont du Gard: three tiers, 48.8 m from the river to the top (k = px per metre). Returns the tier tops.
  function pont(ctx, cx, yb, H, o = {}) {
    const k = H / 48.8, mod = 24 * k, d = o.depth || 0, xa = o.xa ?? -300, xb = o.xb ?? 1380;
    const y1 = yb - 22 * k, y2 = y1 - 20 * k, y3 = y2 - 7 * k;
    const lw = o.lw || 5, col = o.col || PG;
    // tier 1 (6 big arches; the one over the river is the widest), tier 2 (11 arches, same rhythm), tier 3 (35 small ones)
    tier(ctx, xa, xb, y1, yb, cx, mod, 19 * k, 1.6 * k, { seed: 11, depth: d, lw, col, knobs: true, course: Math.max(6, 1.6 * k) });
    tier(ctx, xa + 10, xb - 10, y2, y1, cx, mod, 18 * k, 1.3 * k, { seed: 12, depth: d, lw, col, knobs: true, course: Math.max(5, 1.4 * k) });
    tier(ctx, xa + 20, xb - 20, y3, y2, cx, mod / 3, 4.8 * k, 3.3 * k, { seed: 13, depth: d, lw: lw * 0.8, col, corbels: false, course: Math.max(4, 1.1 * k), off: mod / 6 });
    // the cornices between the tiers + the cover slabs of the water channel on top
    const c = T2.haze(col, d);
    for (const [yy, hh] of [[y1, 0.9 * k], [y2, 0.8 * k]]) { ctx.fillStyle = T2.litGrad(ctx, xa, yy - hh, xb - xa, hh, T2.hi(c, 0.1)); ctx.fillRect(xa, yy - hh, xb - xa, hh); ctx.beginPath(); ctx.rect(xa, yy - hh, xb - xa, hh); T2.stroke(ctx, Math.max(1.2, lw * 0.6 * (1 - 0.6 * d)), T2.ink(c, d)); }
    const sh = 0.7 * k; ctx.fillStyle = T2.litGrad(ctx, xa, y3 - sh, xb - xa, sh, T2.hi(c, 0.15)); ctx.fillRect(xa + 20, y3 - sh, xb - xa - 40, sh);
    ctx.save(); ctx.strokeStyle = T2.ink(c, d); ctx.lineWidth = Math.max(1, lw * 0.4); for (let x = xa + 20; x < xb - 20; x += 2.2 * k) { ctx.beginPath(); ctx.moveTo(x, y3 - sh); ctx.lineTo(x, y3); ctx.stroke(); } ctx.restore();
    ctx.beginPath(); ctx.rect(xa + 20, y3 - sh, xb - xa - 40, sh); T2.stroke(ctx, Math.max(1.2, lw * 0.6 * (1 - 0.6 * d)), T2.ink(c, d));
    return { k, y1, y2, y3: y3 - sh, mod };
  }
  function riverBand(ctx, y0, y1, t, { c0 = '#8CC0C9', c1 = '#3F7F8E', seed = 4, x0 = -200, x1 = 1280 } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, c0], [1, c1]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineCap = 'round';
    for (let i = 0; i < 40; i++) { const yy = y0 + 6 + hash(seed, i) * (y1 - y0 - 10), dd = (yy - y0) / (y1 - y0), x = x0 + ((hash(seed, i, 2) * (x1 - x0) + t * (14 + 24 * dd)) % (x1 - x0)), L = 16 + 50 * dd; ctx.lineWidth = 1.5 + 3 * dd; ctx.globalAlpha = 0.25 + 0.35 * dd; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + L / 2, yy - 3, x + L, yy); ctx.stroke(); }
    ctx.restore();
  }
  // garrigue hills of the Gard: two hazy ranges + scrub clumps
  function garrigue(ctx, base, seed = 1, { scrub = true, near = '#8E9A5C' } = {}) {
    T2.range(ctx, seed, base - 60, 220, '#8FA0A8', { depth: 0.6, lw: 2 });
    T2.range(ctx, seed + 3, base, 150, near, { depth: 0.3, lw: 3 });
    if (scrub) for (let i = 0; i < 9; i++) T2.clump(ctx, -40 + i * 140 + hash(seed, i) * 60, base - 40 + hash(seed, i, 2) * 70, 22 + 26 * hash(seed, i, 3), seed * 20 + i, '#5E7A3E', 0.35);
  }
  // a stone channel in cross-section (specus): walls, floor, plaster lining, optional cover slab; returns the inner box
  function specus(ctx, cx, yb, iw, ih, wt, o = {}) {
    const x0 = cx - iw / 2 - wt, x1 = cx + iw / 2 + wt, yt = yb - ih, fl = wt * 0.7;
    const P = (k) => { k.moveTo(x0, yt); k.lineTo(x0, yb + fl); k.lineTo(x1, yb + fl); k.lineTo(x1, yt); k.lineTo(cx + iw / 2, yt); k.lineTo(cx + iw / 2, yb); k.lineTo(cx - iw / 2, yb); k.lineTo(cx - iw / 2, yt); k.closePath(); };
    masonry(ctx, P, x0, yt, x1 - x0, ih + fl, { col: o.col || '#C9B08A', seed: o.seed || 21, course: o.course || 34, lw: 5 });
    // the inner space (dark, cool), then the lining
    ctx.save(); ctx.beginPath(); ctx.rect(cx - iw / 2, yt, iw, ih); ctx.fillStyle = T2.vGrad(ctx, yt, yb, [[0, '#5A4A52'], [1, '#3A3038']]); ctx.fill(); ctx.restore();
    const lin = o.lining ?? 1;
    if (lin > 0) { ctx.save(); ctx.fillStyle = PLASTER; const th = wt * 0.12, hh = ih * clamp(lin);
      ctx.fillRect(cx - iw / 2, yt, th, hh); ctx.fillRect(cx + iw / 2 - th, yt, th, hh); if (lin >= 1) ctx.fillRect(cx - iw / 2, yb - th, iw, th); ctx.restore(); }
    if (o.cover !== false) { const sl = [[x0 - 10, yt], [x1 + 10, yt], [x1 + 6, yt - wt * 0.55], [x0 - 6, yt - wt * 0.55]]; T2.roundPoly(ctx, sl, 6, 7); ctx.fillStyle = T2.litGrad(ctx, x0, yt - wt * 0.55, x1 - x0, wt * 0.55, '#CDBB96'); ctx.fill(); T2.stroke(ctx, 5); }
    return { x0, x1, xi0: cx - iw / 2, xi1: cx + iw / 2, yt, yb };
  }
  // water inside a channel (cross-section): level from the floor, small ripples moving
  function waterIn(ctx, xa, xb, yb, h, t, a = 1) {
    if (h <= 0) return; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = T2.vGrad(ctx, yb - h, yb, [[0, '#7FB8D6'], [1, '#2F6E92']]); ctx.fillRect(xa, yb - h, xb - xa, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = xa; x <= xb; x += 8) ctx.lineTo(x, yb - h + Math.sin(x * 0.08 + t * 6) * 3); ctx.stroke(); ctx.restore();
  }
  // simple tools held by figures
  const pick = (ctx, hand, ang, L = 150, s = 1) => { const e = [hand[0] + Math.cos(ang) * L * s, hand[1] + Math.sin(ang) * L * s]; held(ctx, hand, e, 20 * s, 0, 9 * s, '#8A5A33'); const p = ang + Math.PI / 2; ln(ctx, [[e[0] - Math.cos(p) * 46 * s, e[1] - Math.sin(p) * 46 * s], [e[0] + Math.cos(p) * 40 * s, e[1] + Math.sin(p) * 40 * s]], 10 * s, '#6C7078'); return e; };
  const mallet = (ctx, hand, ang, L = 120, s = 1) => { const e = [hand[0] + Math.cos(ang) * L * s, hand[1] + Math.sin(ang) * L * s]; held(ctx, hand, e, 16 * s, 0, 9 * s, '#8A5A33'); ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(ang); rect(ctx, -14 * s, -30 * s, 46 * s, 60 * s, '#6C7078', 5 * s, 6 * s); ctx.restore(); return e; };
  const trowel = (ctx, hand, ang, s = 1) => { ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang); ln(ctx, [[0, 0], [26 * s, 0]], 9 * s, '#8A5A33'); poly(ctx, [[26 * s, -4 * s], [70 * s, -18 * s], [74 * s, 10 * s], [28 * s, 6 * s]], '#AEB2BA', 4 * s); ctx.restore(); };
  // ---------- the treadwheel crane ----------
  function treadwheel(ctx, cx, cy, R, ang, s = 1) {
    // A-frame legs standing on the ground (feet at cy + R + 40*s)
    const gy = cy + R + 40 * s;
    for (const sx of [-1, 1]) { ln(ctx, [[cx + sx * R * 0.55, gy], [cx, cy]], 22 * s, OL); ln(ctx, [[cx + sx * R * 0.55, gy], [cx, cy]], 13 * s, '#7C5634'); T2.cast(ctx, cx + sx * R * 0.55, gy, 30 * s, 40 * s, 0.3); }
    // rim: two rings of planks, spokes
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const a = ang + i * Math.PI / 8; ln(ctx, [[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], 9 * s, '#6B4526'); }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.lineWidth = 34 * s; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 24 * s; ctx.strokeStyle = '#A97B4A'; ctx.stroke();
    ctx.lineWidth = 3 * s; ctx.strokeStyle = 'rgba(60,35,20,0.6)'; for (let i = 0; i < 40; i++) { const a = ang + i * Math.PI / 20; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 12 * s), cy + Math.sin(a) * (R - 12 * s)); ctx.lineTo(cx + Math.cos(a) * (R + 12 * s), cy + Math.sin(a) * (R + 12 * s)); ctx.stroke(); }
    ctx.restore();
    ell(ctx, cx, cy, 34 * s, 34 * s, '#7C5634', 6 * s); ell(ctx, cx, cy, 12 * s, 12 * s, '#4A3020');
  }
  // ================= Taj Mahal parts (Ep 13, Mughal India, 1631-1653) =================
  const MARB = '#F2EEE6', RECESS = '#C9C0B2', RSAND = '#B5583E', BRK = '#B8643E';
  const MT = ['#E0922E', '#3E6A8A', '#C23B2E', '#4F7A5A', '#8C4A6A', '#C9A85A', '#5A5A8A'];
  const MW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: MT[(o.i || 0) % MT.length] }, o));
  const dayT = () => setDay({ haze: '#E8DCCB', warm: '#FFE4B4' });
  // ================= Ep 21 MONT-SAINT-MICHEL (2D, Stil v3: three tones, cast shadows, AO, bounce light, more detail) =================
  const GRAN = '#A09888', GRAN_D = '#6E6862', ABB = '#C9BFAE', ROOF = '#5E6670', SAND = '#D8C9A2', SEA0 = '#8FC3D2', SEA1 = '#3F7E98';
  const MED = ['#5F7390', '#7D5A3C', '#8C6B47', '#6B7F5A', '#9A5A3E', '#5A6A7A', '#A07A4A'];
  const MONK = '#2E2A2E';
  const MW2 = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: MED[(o.i || 0) % MED.length] }, o));
  const monk = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: MONK, front: (k) => { // black habit with a hood lying on the shoulders + rope belt
    k.save(); k.globalAlpha = 0.9; T2.smooth(k, [[-58, -350], [0, -326], [58, -350], [40, -372], [0, -360], [-40, -372]]); k.fillStyle = '#423C42'; k.fill(); T2.stroke(k, 5); k.restore();
    ln(k, [[-50, -210], [50, -210]], 6, '#CDB98A'); ln(k, [[30, -210], [36, -150]], 5, '#CDB98A'); } }, o));
  const light = (o = {}) => setDay(Object.assign({ haze: '#DCE6EC', warm: '#FFEBC4', cool: '#3E3A5E' }, o));
  const t0Of = (n) => S.shots.find((s) => s.name === n).t0;
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const cu = (n) => ((ANG[n] || []).find((a) => a[1] > 1) || [1e9])[0];
  function chalkText(ctx, text, x, y, size, p, col = '#F2EEE2') {
    if (p <= 0) return; ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width; ctx.beginPath(); ctx.rect(x - w / 2 - 10, y - size, (w + 20) * clamp(p), size * 2); ctx.clip();
    ctx.globalAlpha = 0.25; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.strokeText(text, x - w / 2, y); ctx.globalAlpha = 0.92; ctx.fillStyle = col; ctx.fillText(text, x - w / 2, y); ctx.restore();
  }
  const ramp01 = (t, a, b) => clamp((t - a) / (b - a));
  const pop = (t, t0, d = 0.35) => { const a = (t - t0) / d; return a <= 0 ? 0 : a >= 1 ? 1 : ease.outBack ? ease.outBack(a) : eo(a); };

  // ---------- sky, sea, sand, coast ----------
  function bigSky(ctx, t, o = {}) {
    daySky(ctx, t, Object.assign({ top: '#6FA5D6', mid: '#B4D4EC', bot: '#F2E6CC', seed: 3, n: 4, y0: 280 }, o));
    // soft light rays from the low sun (top left), Stil v3 atmosphere
    ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#FFF4D6';
    for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.13; ctx.beginPath(); ctx.moveTo(-100, 40); ctx.lineTo(-100 + Math.cos(a - 0.03) * 2400, 40 + Math.sin(a - 0.03) * 2400); ctx.lineTo(-100 + Math.cos(a + 0.03) * 2400, 40 + Math.sin(a + 0.03) * 2400); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  // the low Normandy / Brittany coast on the horizon (hazy, three depth layers)
  function coast(ctx, y, seed = 1, x0 = -200, x1 = 1280) {
    T2.range(ctx, seed, y - 30, 40, '#9DB0B4', { depth: 0.75, lw: 1.5, x0, x1, f: 1 / 260 });
    T2.range(ctx, seed + 4, y - 6, 22, '#8FA48E', { depth: 0.6, lw: 2, x0, x1, f: 1 / 200 });
  }
  function seaBand(ctx, y0, y1, t, { x0 = -200, x1 = 1280, seed = 4, glint = 1 } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, '#B7D8DE'], [0.18, SEA0], [1, SEA1]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const yy = y0 + 4 + Math.pow(hash(seed, i), 1.6) * (y1 - y0 - 6), dd = (yy - y0) / Math.max(1, y1 - y0), x = x0 + ((hash(seed, i, 2) * (x1 - x0) + t * (10 + 26 * dd)) % (x1 - x0)), L = 10 + 70 * dd;
      ctx.lineWidth = 1.2 + 3.5 * dd; ctx.strokeStyle = i % 5 === 0 ? 'rgba(40,80,100,0.35)' : 'rgba(255,255,255,0.55)'; ctx.globalAlpha = (0.3 + 0.5 * dd) * glint; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + L / 2, yy - 2 - 3 * dd, x + L, yy); ctx.stroke(); }
    ctx.restore();
  }
  function sandBand(ctx, y0, y1, t, { x0 = -200, x1 = 1280, seed = 6, wet = 0.5 } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, T2.haze(SAND, 0.4)], [0.4, SAND], [1, '#B9A37A']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    // wet ripples + shallow tidal channels that shine
    for (let i = 0; i < 9; i++) { const yy = y0 + 20 + hash(seed, i) * (y1 - y0 - 40), dd = (yy - y0) / (y1 - y0), w = 80 + 300 * dd, x = x0 + hash(seed, i, 2) * (x1 - x0);
      ctx.globalAlpha = 0.5 * wet; ctx.fillStyle = T2.vGrad(ctx, yy - 8, yy + 14 * (0.4 + dd), [[0, '#CFE3E6'], [1, '#86B4C2']]); T2.smooth(ctx, T2.wobble([[x - w, yy], [x, yy - 6 * dd - 3], [x + w, yy], [x, yy + 12 * dd + 4]], 6, seed + i, 40)); ctx.fill(); }
    ctx.globalAlpha = 0.18; ctx.strokeStyle = '#8A7550'; ctx.lineWidth = 2;
    for (let r = 0; r < 26; r++) { const yy = y0 + 10 + r * r * (y1 - y0) / 700; ctx.beginPath(); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, yy + Math.sin(x * 0.03 + r) * (2 + r * 0.3)); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- the Mont: granite rock + crypts + church + Merveille + village + ramparts (s 1: base 1000 px wide, rock 330 px = 92 m) ----------
  const PH = 330, PY = -300; // rock height, church platform level (local units)
  const rockTop = (dx, seed = 5, sharp = 1) => { const u = Math.min(1, Math.abs(dx) / 520); return -PH * Math.pow(1 - Math.pow(u, 1.2), 1.25 + 0.5 * sharp) + (U.noise1(dx * 0.03, seed) - 0.5) * 18 * (1 - u * 0.5); };
  function rock(ctx, o, L) {
    const cap = o.capped ? PY + 14 : -1e9; const pts = []; for (let dx = -540; dx <= 540; dx += 12) pts.push([dx, Math.min(0, Math.max(cap, rockTop(dx, 5, o.sharp ?? 1)))]);
    pts.push([540, 14], [-540, 14]);
    T2.smooth(ctx, pts); ctx.fillStyle = T2.litGrad(ctx, -540, -PH, 1080, PH + 14, T2.haze(GRAN, o.depth || 0), { k1: 0.4, k2: 0.5 }); ctx.fill();
    ctx.save(); T2.smooth(ctx, pts); ctx.clip();
    // three tones: a cool shadow side on the right, a warm lit face on the left, crags with dark undersides and light lips
    ctx.fillStyle = 'rgba(62,58,94,0.30)'; ctx.beginPath(); ctx.moveTo(30, -PH); for (let dx = 30; dx <= 560; dx += 20) ctx.lineTo(dx + 40, rockTop(dx) * 0.6); ctx.lineTo(560, 20); ctx.lineTo(60, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,196,0.22)'; ctx.beginPath(); ctx.moveTo(-20, -PH + 10); for (let dx = -20; dx >= -540; dx -= 20) ctx.lineTo(dx - 30, rockTop(dx) * 0.55); ctx.lineTo(-560, 20); ctx.lineTo(-80, 20); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 26; i++) { const dx = -470 + hash(11, i) * 940, top = rockTop(dx), y = top + 20 + hash(12, i) * (-top - 30), w = 30 + 60 * hash(13, i);
      ctx.globalAlpha = 0.45; ln(ctx, [[dx - w / 2, y], [dx - w / 6, y + 6 + 6 * hash(14, i)], [dx + w / 2, y + 2]], 3 / L, T2.lo(GRAN_D, 0.3));
      ctx.globalAlpha = 0.35; ln(ctx, [[dx - w / 2, y - 3], [dx + w / 3, y - 4]], 2 / L, '#E8E0D0'); }
    ctx.globalAlpha = 1;
    // weed and wet dark rock at the waterline (AO where rock meets sea/sand)
    ctx.fillStyle = T2.vGrad(ctx, -40, 14, [[0, 'rgba(40,46,40,0)'], [1, 'rgba(40,46,40,0.55)']]); ctx.fillRect(-560, -40, 1120, 60);
    // the little wood on the north (left) flank
    if (o.wood !== false) for (let i = 0; i < 7; i++) { const dx = -470 + i * 46 + hash(15, i) * 20; T2.clump(ctx, dx, rockTop(dx) * 0.35 - 4, (22 + 16 * hash(16, i)) * (o.ws || 1), 40 + i, '#4F7A42', o.depth || 0); }
    ctx.restore();
    T2.smooth(ctx, pts.slice(0, -2), false); T2.stroke(ctx, 4.5 / L, T2.ink(GRAN, o.depth || 0));
  }
  // masonry box in mont-local units with fine courses, three tones and a shadow line under its top
  function mbox(ctx, x0, y0, x1, y1, col, L, seed = 1, course = 10) {
    masonry(ctx, (k) => k.rect(x0, y0, x1 - x0, y1 - y0), x0, y0, x1 - x0, y1 - y0, { col, seed, course, lw: 4 / L });
  }
  function roofTri(ctx, x0, x1, y, h, col, L, seed = 1) {
    const p = [[x0 - 4, y], [x0 + (x1 - x0) * 0.08, y - h], [x1 - (x1 - x0) * 0.08, y - h], [x1 + 4, y]];
    T2.roundPoly(ctx, p, 2, seed); ctx.fillStyle = T2.litGrad(ctx, x0, y - h, x1 - x0, h, col); ctx.fill(); T2.stroke(ctx, 3.5 / L, T2.ink(col));
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#1E2228'; ctx.lineWidth = 1.2 / L; for (let x = x0 + 6; x < x1; x += 7) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x < (x0 + x1) / 2 ? 3 : -3), y - h + 2); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1E1A2A'; ctx.fillRect(x0, y, x1 - x0, 4); ctx.restore(); // cast shadow under the eaves
  }
  function windows(ctx, x0, x1, yt, h, n, L, pointed = false, glow = 0) {
    const step = (x1 - x0) / n, w = step * 0.32;
    for (let i = 0; i < n; i++) { const cx = x0 + step * (i + 0.5); ctx.beginPath(); ctx.moveTo(cx - w / 2, yt + h);
      if (pointed) { ctx.lineTo(cx - w / 2, yt + w * 0.6); ctx.quadraticCurveTo(cx - w / 2, yt, cx, yt - w * 0.2); ctx.quadraticCurveTo(cx + w / 2, yt, cx + w / 2, yt + w * 0.6); }
      else { ctx.lineTo(cx - w / 2, yt + w / 2); ctx.arc(cx, yt + w / 2, w / 2, Math.PI, 0); }
      ctx.lineTo(cx + w / 2, yt + h); ctx.closePath(); ctx.fillStyle = glow ? `rgba(255,${190 + 30 * glow | 0},110,${0.6 + 0.4 * glow})` : '#3A3442'; ctx.fill(); ctx.lineWidth = 2 / L; ctx.strokeStyle = OL; ctx.stroke(); }
  }
  // the whole Mont; o: sharp, crypts 0..4, church 0..1, choir 'rom'|'goth', collapse 0..1, merv 0..3, cloister 0..1, village, walls, spire, tower, glow, depth
  function mont(ctx, cx, yb, s, o = {}) {
    const L = s; ctx.save(); ctx.translate(cx, yb); ctx.scale(s, s);
    rock(ctx, Object.assign({ capped: (o.crypts ?? 4) > 0 || (o.church ?? 1) > 0 }, o), L);
    // the Merveille on the north flank: three floors stacked against the cliff, buttresses, cloister on top
    const mf = o.merv ?? 3;
    if (mf > 0) { const fx0 = -330, fx1 = -160, base = -120, fh = 62;
      for (let f = 0; f < 3; f++) { const k = clamp(mf - f); if (k <= 0) break; const y1 = base - f * fh, y0 = y1 - fh * k;
        mbox(ctx, fx0, y0, fx1, y1, ABB, L, 30 + f, 9); if (k >= 1) windows(ctx, fx0 + 8, fx1 - 8, y0 + 14, f === 2 ? 34 : 24, f === 2 ? 7 : 5, L, f > 0, o.glow || 0);
        for (let b = 0; b <= 4; b++) { const bx = fx0 + b * (fx1 - fx0) / 4; mbox(ctx, bx - 4, y0, bx + 4, y1, T2.lo(ABB, 0.1), L, 40 + b, 9); } }
      if (mf >= 3) { const yt = base - 3 * fh; T2.cast(ctx, (fx0 + fx1) / 2, base + 4, 90, 20, 0.25);
        if ((o.cloister ?? 1) > 0) { ctx.save(); ctx.globalAlpha = clamp(o.cloister ?? 1); for (let i = 0; i <= 12; i++) ln(ctx, [[fx0 + 6 + i * 13, yt], [fx0 + 6 + i * 13, yt - 12]], 2.2 / L, '#E6DCC8'); ln(ctx, [[fx0, yt - 12], [fx1, yt - 12]], 3 / L, OL); roofTri(ctx, fx0, fx1, yt - 12, 8, ROOF, L, 3); ctx.restore(); }
        else { ln(ctx, [[fx0, yt], [fx1, yt]], 3 / L, OL); } }
    }
    // ramparts with round towers along the base, village houses climbing the south-east (right) slope
    if (o.village) { for (let i = 0; i < 46; i++) { const row = i % 4, dx = -60 + (i >> 2) * 44 + row * 14 + hash(21, i) * 14, top = Math.max(rockTop(dx), PY + 40), yb2 = -40 - row * (-top - 60) / 4.2 - hash(22, i) * 10; const w = 26 + 14 * hash(23, i), h = 28 + 18 * hash(24, i);
        if (yb2 - h < top + 8 || dx > 470) continue; ctx.save(); ctx.lineWidth = 1; house(ctx, dx, yb2, w, h, 60 + i, 0.05 + (o.depth || 0)); ctx.restore(); } }
    if (o.walls) { mbox(ctx, -300, -46, 470, 6, '#B7AE9C', L, 50, 8);
      for (let x = -300 + 6; x < 470; x += 14) mbox(ctx, x, -54, x + 7, -46, '#B7AE9C', L, 51 + x, 8);
      for (const tx of [-280, -60, 160, 330, 455]) { mbox(ctx, tx - 18, -78, tx + 18, 6, '#ADA493', L, 60 + tx, 8); roofTri(ctx, tx - 20, tx + 20, -78, 14, '#596270', L, tx); } }
    // crypts around the summit (they form the platform for the church): W and E reach down the rock, S in front
    const cr = o.crypts ?? 4;
    const crypt = (i, x0, x1, deep) => { const k = clamp(cr - i); if (k <= 0) return; const yb2 = Math.max(rockTop(x0), rockTop(x1)) + 6, y0 = PY, y1 = lerp(PY, yb2, k);
      mbox(ctx, x0, y0, x1, y1, T2.lo(ABB, 0.06), L, 70 + i, 8); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#2A2440'; ctx.fillRect(x0, y0, x1 - x0, 5); ctx.restore();
      if (deep && k > 0.6) { for (let a = 0; a < 2; a++) { const ax = x0 + (x1 - x0) * (0.3 + 0.4 * a); ctx.beginPath(); ctx.moveTo(ax - 6, y1 - 4); ctx.lineTo(ax - 6, y1 - 20); ctx.arc(ax, y1 - 20, 6, Math.PI, 0); ctx.lineTo(ax + 6, y1 - 4); ctx.closePath(); ctx.fillStyle = '#3A3442'; ctx.fill(); } } };
    crypt(0, -150, -90, true); crypt(2, 92, 152, true); crypt(1, -60, 20, false); crypt(3, 30, 80, false);
    // the abbey church: Romanesque nave, crossing tower, choir (Romanesque or later Gothic)
    const ch = o.church ?? 1;
    if (ch > 0) { const k = clamp(ch), wt = PY - 50 * k;
      ctx.save(); ctx.beginPath(); ctx.rect(-300, PY - 400, 600, 400); ctx.clip();
      mbox(ctx, -150, wt, 30, PY, ABB, L, 80, 8); if (k >= 1) { windows(ctx, -146, 26, PY - 40, 20, 6, L, false, o.glow || 0); roofTri(ctx, -150, 30, wt, 26, ROOF, L, 81); }
      const goth = o.choir === 'goth', col = o.collapse || 0;
      if (o.choir !== 'none' && col < 1) { const cwt = goth ? PY - 74 * k : wt + 20 * col;
        ctx.save(); if (col > 0) { ctx.globalAlpha = 1 - col; }
        mbox(ctx, 66, cwt, 152, PY, ABB, L, 82, 8); if (k >= 1) { windows(ctx, 70, 148, cwt + 12, goth ? 40 : 20, goth ? 3 : 3, L, goth, o.glow || 0); roofTri(ctx, 66, 152, cwt, goth ? 30 : 26, ROOF, L, 83); }
        if (goth && k >= 1) { for (const px of [74, 110, 146]) { ln(ctx, [[px, cwt + 6], [px + 18, cwt + 30], [px + 22, PY]], 3.5 / L, OL); ln(ctx, [[px, cwt + 6], [px + 18, cwt + 30], [px + 22, PY]], 2 / L, '#D8CEBC'); poly(ctx, [[px + 19, cwt + 22], [px + 22, cwt + 4], [px + 25, cwt + 22]], '#D8CEBC', 1.5 / L); } }
        ctx.restore(); }
      // crossing tower (medieval: pyramid roof; from 1897: neo-Gothic spire with the golden archangel)
      if (k >= 1) { mbox(ctx, 30, PY - 96, 66, PY, T2.hi(ABB, 0.05), L, 84, 8); windows(ctx, 32, 64, PY - 88, 18, 2, L, false, o.glow || 0);
        if (o.spire) { const sp = [[28, PY - 96], [48, PY - 230], [68, PY - 96]]; T2.roundPoly(ctx, sp, 1, 2); ctx.fillStyle = T2.litGrad(ctx, 28, PY - 230, 40, 134, '#7A8088'); ctx.fill(); T2.stroke(ctx, 3 / L);
          for (let y = PY - 110; y > PY - 220; y -= 14) { const w = lerp(20, 2, (PY - 96 - y) / 134); ln(ctx, [[48 - w, y], [48 - w - 3, y - 4]], 1.5 / L, OL); ln(ctx, [[48 + w, y], [48 + w + 3, y - 4]], 1.5 / L, OL); }
          ell(ctx, 48, PY - 238, 3.5, 7, '#E8C048', 1.5 / L); ln(ctx, [[48, PY - 244], [55, PY - 252]], 1.8 / L, '#E8C048'); }
        else if (o.tower !== false) roofTri(ctx, 26, 70, PY - 96, 30, ROOF, L, 85); }
      ctx.restore();
      // other abbey buildings on the south side (only once the abbey stands)
      if (o.lodgings) { mbox(ctx, 152, PY + 16, 250, rockTop(250) + 10, ABB, L, 90, 8); windows(ctx, 158, 244, PY + 30, 18, 4, L, false, o.glow || 0); roofTri(ctx, 152, 250, PY + 16, 22, ROOF, L, 91);
        mbox(ctx, -250, PY + 30, -150, rockTop(-250) + 10, ABB, L, 92, 8); }
    }
    ctx.restore();
    return { top: yb + PY * s, L: s };
  }
  // the Mont mirrored in the water (squashed, pale), clipped to the water area below the base
  function reflect(ctx, cx, yb, s, o, y1, a = 0.22) {
    ctx.save(); ctx.beginPath(); ctx.rect(-200, yb, W + 400, y1 - yb); ctx.clip(); ctx.globalAlpha = a; ctx.translate(0, yb); ctx.scale(1, -0.42); ctx.translate(0, -yb);
    mont(ctx, cx, yb, s, Object.assign({}, o, { wood: false })); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { const y = yb + 8 + i * 12, w = 400 * s * (1 - i / 12); ctx.beginPath(); ctx.moveTo(cx - w / 2 + hash(i, 3) * 40, y); ctx.lineTo(cx + w / 2 - hash(i, 4) * 40, y); ctx.stroke(); } ctx.restore();
  }
  // ---------- other props ----------
  function granite(ctx, x, y, w, h, seed, o = {}) { return T2.stone(ctx, x, y, w, h, Object.assign({ col: '#A8A29A', seed, lw: 5 }, o)); }
  function sledge(ctx, x, yb, w, ang = 0, blk = true, seed = 3) {
    ctx.save(); ctx.translate(x, yb); ctx.rotate(ang);
    T2.cast(ctx, 0, 0, w * 0.55, 30, 0.3);
    // runners with upturned front, cross bars lashed with rope
    for (const dy of [0]) { T2.smooth(ctx, [[-w / 2, dy], [w / 2 - 30, dy], [w / 2 + 6, dy - 26], [w / 2 + 14, dy - 40], [w / 2 - 4, dy - 30], [w / 2 - 34, dy - 16], [-w / 2, dy - 16]]); ctx.fillStyle = T2.litGrad(ctx, -w / 2, dy - 40, w, 40, OAK); ctx.fill(); T2.stroke(ctx, 5); }
    for (let i = 0; i < 4; i++) { const bx = -w / 2 + 20 + i * (w - 60) / 3; rect(ctx, bx - 8, -30, 16, 16, OAK_D, 4, 3); ln(ctx, [[bx - 9, -24], [bx + 9, -20]], 3, '#C49A5C'); ln(ctx, [[bx - 9, -18], [bx + 9, -14]], 3, '#C49A5C'); }
    if (blk) granite(ctx, -w / 2 + 14, -30 - w * 0.5, w - 50, w * 0.5, seed);
    ctx.restore();
  }
  function boat(ctx, x, wl, s, t, o = {}) {
    // a medieval cargo boat (clinker planks, one square sail), waterline wl; o.inside(ctx) draws people/cargo standing in the hull
    const rock2 = Math.sin(t * 1.7) * 0.02, bob = Math.sin(t * 1.3) * 6 * s;
    ctx.save(); ctx.translate(x, wl + bob); ctx.rotate(rock2); ctx.scale(s, s);
    const hull = (k) => { k.moveTo(-380, -150); k.quadraticCurveTo(-330, 10, -200, 30); k.lineTo(220, 30); k.quadraticCurveTo(350, 10, 400, -160); k.lineTo(360, -130); k.lineTo(-340, -125); k.closePath(); };
    if (o.sail !== false) { // mast + sail (behind the hull), rigging with slack ropes
      ln(ctx, [[10, -120], [10, -900]], 22, OL); ln(ctx, [[10, -120], [10, -900]], 13, OAK);
      const bil = Math.sin(t * 1.1) * 14; T2.smooth(ctx, [[-210, -860], [230, -860], [250 + bil, -560], [230, -330], [-200, -330], [-180 + bil, -560]]);
      ctx.fillStyle = T2.litGrad(ctx, -210, -860, 460, 530, '#E9DEC4'); ctx.fill(); T2.stroke(ctx, 6);
      ctx.save(); ctx.globalAlpha = 0.5; for (const sx of [-110, 0, 110]) ln(ctx, [[sx, -856], [sx + bil * 0.3, -334]], 6, '#B8433A'); ctx.restore();
      ln(ctx, [[-240, -862], [260, -862]], 14, OAK_D); ln(ctx, [[10, -900], [-360, -140]], 3, OL); ln(ctx, [[10, -900], [380, -150]], 3, OL);
    }
    if (o.inside) o.inside(ctx);
    ctx.beginPath(); hull(ctx); ctx.fillStyle = T2.litGrad(ctx, -380, -160, 780, 190, '#8A5E38', { k1: 0.35, k2: 0.5 }); ctx.fill();
    ctx.save(); ctx.beginPath(); hull(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(40,24,12,0.55)'; ctx.lineWidth = 4;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-380, -150 + i * 36); ctx.quadraticCurveTo(0, -110 + i * 30, 400, -160 + i * 36); ctx.stroke(); }
    for (let i = 0; i < 16; i++) ell(ctx, -320 + i * 44, -118 + Math.sin(i) * 2, 3, 3, '#3A2A1A');
    ctx.fillStyle = 'rgba(255,230,190,0.18)'; ctx.fillRect(-400, -160, 800, 30); ctx.fillStyle = 'rgba(30,40,60,0.25)'; ctx.fillRect(-400, -10, 800, 50);
    ctx.restore(); ctx.beginPath(); hull(ctx); T2.stroke(ctx, 7);
    ln(ctx, [[-350, -128], [370, -134]], 14, OAK_D);
    ctx.restore();
    // waterline foam
    ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); for (let xx = -360; xx <= 380; xx += 20) ctx.lineTo(x + xx * s, wl + bob + 26 * s + Math.sin(xx * 0.05 + t * 4) * 4); ctx.stroke(); ctx.restore();
  }
  function islet(ctx, x, y, w, h, seed, depth = 0.6) { const p = T2.wobble([[x - w / 2, y], [x - w * 0.3, y - h * 0.8], [x, y - h], [x + w * 0.35, y - h * 0.6], [x + w / 2, y]], h * 0.15, seed, 20); T2.smooth(ctx, p); ctx.fillStyle = T2.haze('#8E8A80', depth); ctx.fill(); T2.stroke(ctx, 2, T2.ink('#8E8A80', depth)); }
  function plaque(ctx, x, y, w, h) { T2.roundPoly(ctx, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], 14, 4); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, y - h / 2, w, h, '#8A6440'); ctx.fill(); T2.stroke(ctx, 6); }
  function bigText(ctx, text, x, y, size, col = '#FFFFFF') { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#1A1210'; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
  function shore(ctx, y, seed = 2) { // granite shore in the foreground: boulders + seaweed + pebbles (Karim's ground)
    ctx.fillStyle = T2.vGrad(ctx, y, H, [[0, '#B8A884'], [1, '#8E7E5E']]); T2.smooth(ctx, [[-60, y + 10], [300, y - 6], [700, y + 8], [1140, y - 4], [1140, H + 20], [-60, H + 20]]); ctx.fill(); T2.stroke(ctx, 4, '#6E6040');
    for (let i = 0; i < 7; i++) { const x = hash(seed, i) * 1080, yy = y + 60 + hash(seed, i, 2) * 300, r = 30 + 40 * hash(seed, i, 3); granite(ctx, x - r, yy - r * 0.7, r * 2, r * 0.9, seed * 10 + i, { lw: 4 }); }
    for (let i = 0; i < 16; i++) T2.pebble(ctx, hash(seed, 31, i) * 1080, y + 40 + hash(seed, 32, i) * 340, 6 + 9 * hash(seed, 33, i), seed * 40 + i, '#9A9286');
    ctx.save(); ctx.globalAlpha = 0.7; for (let i = 0; i < 10; i++) { const x = hash(seed, 41, i) * 1080, yy = y + 8 + hash(seed, 42, i) * 30; ln(ctx, [[x - 30, yy], [x, yy - 6], [x + 30, yy + 2]], 6, '#4E6A3A'); } ctx.restore();
  }
  function basket(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 50, 14, 0.3); T2.roundPoly(ctx, [[-40, 0], [-48, -60], [48, -60], [40, 0]], 8, 3); ctx.fillStyle = T2.litGrad(ctx, -48, -60, 96, 60, '#B88A50'); ctx.fill(); T2.stroke(ctx, 4);
    ctx.save(); ctx.globalAlpha = 0.4; for (let i = 0; i < 4; i++) ln(ctx, [[-44, -12 - i * 14], [44, -12 - i * 14]], 2, '#5E3E20'); ctx.restore(); ln(ctx, [[-30, -60], [-16, -78], [20, -76]], 4, '#6B4526'); ctx.restore(); }
  function ropeCoil(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 44, 12, 0.3); for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.ellipse(0, -6 - r * 7, 40 - r * 3, 12, 0, 0, Math.PI * 2); ctx.lineWidth = 11; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#C49A5C'; ctx.stroke(); } ctx.restore(); }
  function gull(ctx, x, y, s, t, seed = 1) { const f = Math.sin(t * 9 + seed) * 0.5; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ln(ctx, [[-26, -6 * f - 4], [-10, -2], [0, 2], [10, -2], [26, -6 * f - 4]], 5, '#F4F2EC'); ln(ctx, [[-26, -6 * f - 4], [-10, -2], [0, 2], [10, -2], [26, -6 * f - 4]], 2, '#4A4A52'); ctx.restore(); }
  function gulls(ctx, t, seed, n = 3, y0 = 520) { for (let i = 0; i < n; i++) { const x = ((hash(seed, i) * 1300 + t * (40 + 30 * hash(seed, i, 2))) % 1400) - 160, y = y0 + hash(seed, i, 3) * 240 + Math.sin(t + i) * 12; gull(ctx, x, y, 0.8 + 0.6 * hash(seed, i, 4), t, i); } }

  // ======================================================================================
  // Ep 23 ELLORA CAVES — Stil v3 parts (basalt cliff, carved facades, chaitya hall, Kailasa trenches)
  // ======================================================================================
  const BAS = '#766B60', BAS_L = '#948878', BAS_D = '#4C443D', CAVE = '#2C2622', SCRUB = '#7E8A4A', SOIL = '#A8865E';
  const IND = ['#E8DCC0', '#D9822B', '#B8402E', '#C9A85A', '#6B7F5A', '#8C5A3A'];
  const IW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: IND[(o.i || 0) % IND.length], band: o.band === false ? null : '#F2EEE2' }, o));
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  // the basalt escarpment: wobbly top with scrub, horizontal lava-flow layers, vertical joints; from top line y0 down to y1
  function cliff(ctx, y0, y1, seed = 1, { x0 = -200, x1 = 1280, amp = 30, layers = true, depth = 0 } = {}) {
    const top = []; for (let x = x0; x <= x1; x += 24) top.push([x, ridgeY(x, seed, y0, amp, 1 / 300)]);
    const pts = [...top, [x1, y1], [x0, y1]];
    poly(ctx, pts, T2.vGrad(ctx, y0 - amp, y1, [[0, T2.haze(BAS_L, depth)], [0.5, T2.haze(BAS, depth)], [1, T2.haze(BAS_D, depth)]]), 5);
    ctx.save(); poly(ctx, pts, null, 0); ctx.clip();
    if (layers) { ctx.globalAlpha = 0.35; for (let i = 1; i < 9; i++) { const yy = y0 + (y1 - y0) * i / 9; ctx.beginPath(); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, yy + Math.sin(x * 0.006 + i * 1.7 + seed) * 10); ctx.lineWidth = i % 3 ? 2.5 : 5; ctx.strokeStyle = i % 2 ? BAS_D : T2.hi(BAS, 0.3); ctx.stroke(); } }
    ctx.globalAlpha = 0.22; for (let i = 0; i < 26; i++) { const x = x0 + hash(seed, i, 7) * (x1 - x0), yy = y0 + hash(seed, i, 8) * (y1 - y0) * 0.8; ln(ctx, [[x, yy], [x + 6, yy + 60 + 80 * hash(seed, i, 9)]], 3, BAS_D); }
    ctx.restore();
    // scrub + grass on the plateau edge
    for (let i = 0; i < 18; i++) { const x = x0 + hash(seed, i, 11) * (x1 - x0), y = ridgeY(x, seed, y0, amp, 1 / 300); T2.bush ? T2.bush(ctx, x, y + 6, 0.35 + 0.3 * hash(seed, i, 12), seed * 10 + i, SCRUB, depth) : ell(ctx, x, y, 20, 12, SCRUB, 3); }
    return (x) => ridgeY(x, seed, y0, amp, 1 / 300);
  }
  // a carved cave front: dark recess, pillars with cushion capitals, lintel; o.k carved 0..1, o.storeys, o.chaitya (horseshoe window), o.s scale
  function facade(ctx, x, yb, w, h, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k), st = o.storeys || 1, fh = h / st, np = o.pillars || 4;
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
    // cut face around the opening (smoother, lighter than the raw cliff)
    T2.roundPoly(ctx, [[x - w / 2 - 18, yb], [x + w / 2 + 18, yb], [x + w / 2 + 18, yb - h - 26], [x - w / 2 - 18, yb - h - 26]], 6, 3); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, yb - h, w, h, BAS_L); ctx.fill(); T2.stroke(ctx, 4);
    for (let f = 0; f < st; f++) {
      const fb = yb - f * fh, ft = fb - fh + 14, depthK = clamp(k * st - (st - 1 - f)); // carved from the top storey down
      if (depthK <= 0) continue;
      ctx.save(); ctx.globalAlpha *= depthK;
      rect(ctx, x - w / 2, ft, w, fb - ft, CAVE, 4, 2);
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = T2.vGrad(ctx, ft, ft + 40, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - w / 2, ft, w, 40); ctx.restore();
      if (o.chaitya && f === st - 1) { const r = w * 0.28; ctx.beginPath(); ctx.moveTo(x - r, ft + fh * 0.62); ctx.lineTo(x - r, ft + r); ctx.arc(x, ft + r, r, Math.PI, 0); ctx.lineTo(x + r, ft + fh * 0.62); ctx.closePath(); ctx.fillStyle = '#1C1814'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = BAS_L; ctx.stroke(); }
      for (let i = 0; i < np; i++) { const px = x - w / 2 + (i + 0.5) * w / np, pw = Math.max(14, w / np * 0.46);
        rect(ctx, px - pw / 2, ft + 10, pw, fb - ft - 10, T2.litGrad(ctx, px - pw / 2, ft, pw, fb - ft, BAS_L), 3, 2);
        ell(ctx, px, ft + (fb - ft) * 0.42, pw * 0.8, pw * 0.45, T2.hi(BAS_L, 0.1), 3); // cushion capital
        rect(ctx, px - pw * 0.7, fb - 14, pw * 1.4, 14, BAS_L, 3, 2); }
      rect(ctx, x - w / 2 - 8, ft - 4, w + 16, 16, T2.hi(BAS_L, 0.15), 3, 2); // lintel
      ctx.restore();
    }
    ctx.restore();
  }
  // a seated Buddha (simple) in front of a stupa
  function buddha(ctx, x, yb, s, col = BAS_L) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    T2.roundPoly(ctx, [[-90, 0], [90, 0], [80, -40], [-80, -40]], 10, 2); ctx.fillStyle = T2.litGrad(ctx, -90, -40, 180, 40, col); ctx.fill(); T2.stroke(ctx, 4);
    T2.smooth(ctx, [[-70, -40], [70, -40], [50, -80], [36, -150], [0, -168], [-36, -150], [-50, -80]]); ctx.fillStyle = T2.litGrad(ctx, -70, -168, 140, 128, col); ctx.fill(); T2.stroke(ctx, 4);
    ell(ctx, 0, -196, 30, 34, null, 0); ctx.fillStyle = T2.litGrad(ctx, -30, -230, 60, 68, col); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke();
    ell(ctx, 0, -232, 14, 12, T2.lo(col, 0.2), 3);
    ln(ctx, [[-12, -196], [-4, -194]], 3, BAS_D); ln(ctx, [[4, -194], [12, -196]], 3, BAS_D);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(0, -196, 62, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = T2.hi(col, 0.3); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  // forecourt ground below the cliff
  function court(ctx, y, seed = 3) {
    ctx.fillStyle = T2.vGrad(ctx, y, H, [[0, '#9A8E7E'], [1, '#7A6E60']]); ctx.fillRect(-200, y, 1480, H - y + 20); ln(ctx, [[-200, y], [1280, y]], 5, OL);
    for (let i = 0; i < 22; i++) T2.pebble(ctx, hash(seed, i) * 1080, y + 30 + hash(seed, i, 2) * 560, 5 + 9 * hash(seed, i, 3), seed * 30 + i, '#8E8274');
    for (let i = 0; i < 12; i++) T2.tuft(ctx, hash(seed, 5, i) * 1080, y + 10 + hash(seed, 6, i) * 400, 0.6, seed * 50 + i, '#7E8A4A');
  }
  const indiaDay = () => light({ haze: '#E8DCC8', warm: '#FFE2B0' });
  function skyI(ctx, t, seed = 21) { daySky(ctx, t, { top: '#7FB0DA', mid: '#C4DCEC', bot: '#F2E2C4', seed, n: 3, y0: 230 }); }
  // a heap of rubble
  function rubble(ctx, x, y, k, seed = 1) { if (k <= 0) return; const w = 80 + 220 * k, h = 30 + 150 * k; T2.smooth(ctx, T2.wobble([[x - w, y], [x - w * 0.5, y - h * 0.7], [x, y - h], [x + w * 0.5, y - h * 0.6], [x + w, y]], 8, seed, 14)); ctx.fillStyle = T2.litGrad(ctx, x - w, y - h, 2 * w, h, BAS); ctx.fill(); T2.stroke(ctx, 4); for (let i = 0; i < 10; i++) T2.pebble(ctx, x + (hash(seed, i) - 0.5) * w * 1.4, y - hash(seed, i, 2) * h * 0.7, 8 + 8 * hash(seed, i, 3), seed + i, BAS_L); }
  function basketOnHead(k, hand) { T2.roundPoly(k, [[-46, -500], [46, -500], [36, -462], [-36, -462]], 8, 3); k.fillStyle = T2.litGrad(k, -46, -500, 92, 38, '#B88A50'); k.fill(); T2.stroke(k, 4); for (let i = 0; i < 5; i++) ell(k, -30 + i * 15, -506, 10, 7, BAS, 2); }
  // the long escarpment seen from far: thin band with dozens of tiny cave mouths
  function panorama(ctx, y, h, t, o = {}) {
    T2.range(ctx, 41, y - 20, 30, '#9AA69A', { depth: 0.7 });
    const f = cliff(ctx, y, y + h, 9, { amp: 14, layers: false, depth: 0.2 });
    for (let i = 0; i < 34; i++) { const x = 40 + i * 30, yy = y + h * 0.55; const zc = i < 12 ? 0 : i < 29 ? 1 : 2; rect(ctx, x - 9, yy - 14, 18, 24, CAVE, 2, 1);
      if (o.zone && o.zone[zc] > 0) { ctx.save(); ctx.globalAlpha = 0.55 * o.zone[zc]; rect(ctx, x - 14, y + 4, 28, h - 8, ['#E0A030', '#C8372D', '#3E6A9A'][zc], 0, 3); ctx.restore(); } }
    ctx.fillStyle = T2.vGrad(ctx, y + h, y + h + 60, [[0, '#B8A888'], [1, '#A89878']]); ctx.fillRect(-200, y + h, 1480, 60);
    return f;
  }

  // ======================= the scenes =======================
  const HOOKTXT = '34 TEMPLES. ZERO BRICKS.';
  SH.hook = (ctx, t) => {
    indiaDay(); skyI(ctx, t);
    T2.range(ctx, 22, 620, 40, '#9AA69A', { depth: 0.7, lw: 2 });
    cliff(ctx, 520, 1280, 4, { amp: 34 });
    const fx = [[150, 1190, 190, 280, { pillars: 3 }], [430, 1210, 250, 440, { storeys: 2, pillars: 4 }], [735, 1200, 220, 340, { chaitya: true, pillars: 2 }], [965, 1190, 150, 250, { pillars: 2 }]];
    fx.forEach(([x, yb, w, h, o], i) => facade(ctx, x, yb, w, h, Object.assign({ k: 1 }, o)));
    court(ctx, 1260, 5);
    // tiny visitors at the cave mouths for scale
    for (const [x, i] of [[360, 1], [470, 2], [760, 3]]) IW(ctx, x, 1262, 0.22, { t: t + i, i });
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.t34T - 0.2 ? 'point' : 'down' });
    // a brick crossed out on "built"
    if (t >= S.builtT - 0.1) { const k = pop(t, S.builtT - 0.1); ctx.save(); ctx.translate(860, 1520); ctx.scale(k, k); brick(ctx, 0, 0, 1.6); redX(ctx, 0, 0, 60, t, S.builtT); ctx.restore(); }
    label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.cliffT });
    if (t < S.carvedT) label(ctx, 'NOT ONE WAS BUILT', 540, 480, { t, t0: S.notT, size: 48 });
    else label(ctx, 'CARVED FROM ONE CLIFF', 540, 480, { t, t0: S.carvedT, size: 46 });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  // basalt = hardened lava, the cliff runs more than 2 km
  SH.basalt = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 23);
    panorama(ctx, 640, 120, t);
    const bar = clamp((t - S.twoT + 0.1) / 0.8);
    if (bar > 0) { ln(ctx, [[40, 600], [lerp(40, 1040, bar), 600]], 8, '#C8372D'); ln(ctx, [[40, 584], [40, 616]], 6, '#C8372D'); if (bar >= 1) { ln(ctx, [[1040, 584], [1040, 616]], 6, '#C8372D'); } }
    // a cut through the rock: lava flows stacked like layers of a cake
    const y0 = 860; cliff(ctx, y0, 1500, 6, { amp: 10 });
    const lk = clamp((t - S.lavaT + 0.1) / 0.5);
    if (lk > 0) { ctx.save(); ctx.globalAlpha = lk; for (let i = 0; i < 5; i++) { const yy = y0 + 40 + i * 120; ctx.beginPath(); for (let x = -200; x <= 1280; x += 30) ctx.lineTo(x, yy + Math.sin(x * 0.008 + i) * 14); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(200,90,40,0.55)'; ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.globalAlpha = lk; for (let i = 0; i < 3; i++) { const x = 260 + i * 300, yy = 980 + i * 110; ell(ctx, x, yy, 50, 22, '#E8742E', 4); ell(ctx, x, yy, 26, 10, '#FFD27A'); } ctx.restore(); }
    court(ctx, 1480, 7);
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.basaltT - 0.2 ? 'point' : 'down' });
    label(ctx, 'BASALT = OLD LAVA', 540, 360, { t, t0: S.basaltT, size: 52 });
    label(ctx, '2+ KM OF CLIFF', 540, 480, { t, t0: S.twoT, size: 50, red: true });
  };
  SH.faiths = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 25);
    const z = [clamp((t - S.buddhT + 0.1) / 0.3), clamp((t - S.hindusT + 0.1) / 0.3), clamp((t - S.jainsT + 0.1) / 0.3)];
    panorama(ctx, 640, 120, t, { zone: z });
    [[205, '12', 'BUDDHIST'], [650, '17', 'HINDU'], [1000, '5', 'JAIN']].forEach(([x, n, nm], i) => { if (z[i] <= 0) return; const k = pop(t, [S.buddhT, S.hindusT, S.jainsT][i] - 0.1); ctx.save(); ctx.translate(Math.min(x, 1000), 880); ctx.scale(k, k); bigText(ctx, n, 0, 0, 96, ['#E0A030', '#FF6A5A', '#7EB0E0'][i]); bigText(ctx, nm, 0, 80, 34, '#FFFFFF'); ctx.restore(); });
    // a timeline 600 → 1000 AD
    const tl = clamp((t - S.fourT + 0.1) / 0.7);
    if (tl > 0) { rect(ctx, 120, 1100, 840, 26, '#F4EEE2', 5, 13); rect(ctx, 120, 1100, 840 * tl, 26, '#C8372D', 0, 13); bigText(ctx, '600 AD', 180, 1170, 40); if (tl >= 1) bigText(ctx, '1000 AD', 890, 1170, 40); }
    court(ctx, 1460, 9);
    for (const [x, i] of [[300, 0], [520, 2]]) { T2.longShadow(ctx, x, G0 - 40, 80, 50, 0.25); IW(ctx, x, G0 - 40, 0.7, { t: t + i, i, look: 0.3, face: 'smile' }); }
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.buddhT - 0.2 ? 'point' : 'down' });
    label(ctx, '3 FAITHS, 1 CLIFF', 540, 360, { t, t0: S.buddhT, size: 50 });
    label(ctx, '~400 YEARS', 540, 480, { t, t0: S.fourT, size: 52, red: true });
  };
  // building adds, carving takes away (chalk board)
  SH.carve = (ctx, t) => {
    board(ctx, t);
    chalkText(ctx, 'BUILD', 270, 420, 56, clamp((t - S.buildingT + 0.1) / 0.4));
    chalkText(ctx, 'CARVE', 810, 420, 56, clamp((t - S.carvingT + 0.1) / 0.4), '#F2D27A');
    chalk(ctx, [[540, 380], [540, 1500]], clamp((t - t0Of('carve')) / 0.5), { w: 8 });
    // left: bricks stack up row by row
    const nb = Math.floor(clamp((t - S.addsT + 0.1) / 1.6) * 15);
    for (let i = 0; i < nb; i++) { const r = Math.floor(i / 3), c = i % 3; const x = 180 + c * 90 + (r % 2) * 45, y = 1440 - r * 46; ctx.save(); ctx.globalAlpha = 0.9; chalk(ctx, [[x - 40, y - 20], [x + 40, y - 20], [x + 40, y + 20], [x - 40, y + 20], [x - 40, y - 20]], 1, { w: 6 }); ctx.restore(); }
    if (nb > 0) chalkText(ctx, '+', 270, 600, 120, 1);
    // right: one block, pieces fall away as it becomes a hall
    const ck = clamp((t - S.carvingT) / 1.6);
    chalk(ctx, [[640, 1460], [640, 1000], [980, 1000], [980, 1460], [640, 1460]], 1, { w: 8, col: '#F2D27A' });
    if (ck > 0) { ctx.save(); ctx.fillStyle = 'rgba(30,20,12,0.65)'; const ww = 200 * ck, hh = 300 * ck; ctx.beginPath(); ctx.moveTo(810 - ww / 2, 1460); ctx.lineTo(810 - ww / 2, 1460 - hh + ww / 2); ctx.arc(810, 1460 - hh + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(810 + ww / 2, 1460); ctx.closePath(); ctx.fill(); ctx.restore(); chalkText(ctx, '−', 810, 600, 120, 1, '#F2D27A'); }
    for (let i = 0; i < 5; i++) { const ta = S.carvingT + 0.2 + i * 0.3; if (t < ta) continue; const a = Math.min(1.2, t - ta); chalk(ctx, [[800 + i * 12, 1300 + a * a * 200], [830 + i * 12, 1290 + a * a * 200]], 1, { w: 10, col: '#F2D27A' }); }
    // "never put it back": a chip flies back up, red X
    if (t >= S.neverT - 0.1) { const a = clamp((t - S.neverT + 0.1) / 0.5); chalk(ctx, [[900, 1560], [lerp(900, 950, a), lerp(1560, 1100, a)]], 1, { w: 6 }); redX(ctx, 940, 1200, 60, t, S.backT - 0.05); }
    label(ctx, 'NO UNDO', 540, 300, { t, t0: S.neverT, size: 54, red: true });
  };
  // point chisel roughs out a doorway, then the wall is smoothed
  SH.chisel = (ctx, t, lt) => {
    indiaDay();
    cliff(ctx, -40, 1500, 12, { amp: 6 });
    // the opening being cut: depth grows with each strike
    const hits = S.chiselHits, n = hits.filter((h) => t >= h).length, dk = n / hits.length;
    const dx = 600, dy = 1500, dw = 380, dh = 760;
    ctx.save(); ctx.globalAlpha = 0.85; ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#F2EEE2'; ctx.strokeRect(dx - dw / 2, dy - dh, dw, dh); ctx.restore();
    if (dk > 0) { const hh = dh * Math.min(1, dk * 1.1); T2.roundPoly(ctx, T2.wobble([[dx - dw / 2, dy - hh], [dx + dw / 2, dy - hh], [dx + dw / 2, dy], [dx - dw / 2, dy]], t < S.smoothedT ? 14 : 2, 7, 30), 6, 4); ctx.fillStyle = T2.vGrad(ctx, dy - hh, dy, [[0, '#1E1A16'], [1, '#3A332C']]); ctx.fill(); T2.stroke(ctx, 5); }
    // tool marks on the face, they vanish when smoothed
    const sm = clamp((t - S.smoothedT + 0.1) / 1.0);
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - sm); for (let i = 0; i < 40; i++) { const x = dx - dw / 2 - 60 + hash(81, i) * (dw + 120), y = dy - dh - 60 + hash(82, i) * (dh + 40); if (Math.abs(x - dx) < dw / 2 && y > dy - dh * Math.min(1, dk * 1.1)) continue; ln(ctx, [[x, y], [x + 10, y + 6]], 3, BAS_D); } ctx.restore();
    court(ctx, 1500, 11);
    // the carver: chisel in the left hand against the rock, mallet in the right
    const hk = onHit(hits, t), q = t - hk, sw = q >= 0 && q < 0.12 ? 0 : clamp(Math.abs(q) / 0.25);
    const wx = 340, wy = G0, s = 0.95;
    const tip = [dx - dw / 2 + 6, dy - dh * 0.55];
    IW(ctx, wx, wy, s, { t, i: 1, look: 0.6, face: t >= S.smoothedT ? 'smile' : 'neutral', hands: () => [[(tip[0] - 60 - wx) / s, (tip[1] - wy) / s + 10], [(tip[0] - 120 - wx) / s, (tip[1] - wy) / s - 40 - 60 * sw]],
      front: (k, hl, hr) => { ln(k, [hl, [hl[0] + 66, hl[1] - 4]], 9, '#6C7078'); poly(k, [[hl[0] + 64, hl[1] - 9], [hl[0] + 82, hl[1] - 4], [hl[0] + 64, hl[1] + 2]], '#AEB2BA', 3); k.save(); k.translate(hr[0], hr[1]); k.rotate(-0.4 - 0.8 * sw); ln(k, [[0, 0], [70, -10]], 9, '#8A5A33'); rect(k, 60, -34, 34, 50, '#8E6A4A', 4, 6); k.restore(); } });
    for (const h of hits) chips(ctx, tip[0] + 10, tip[1], t, h, 0.8, (h * 10) | 0, '150,140,128');
    // the smoother rubs the wall with a stone on the other side
    if (t >= S.smoothedT - 0.4) { T2.longShadow(ctx, 900, G0, 110, 70, 0.3); const r = Math.sin(t * 7) * 30; IW(ctx, 900, G0, 0.95, { t, i: 3, flip: true, look: -0.5, face: 'neutral', hands: () => [[140, -340 + r], [150, -300 + r]], front: (k, hl) => ell(k, hl[0] + 18, hl[1], 24, 16, '#A8A098', 4) }); }
    label(ctx, 'POINT CHISEL', 540, 360, { t, t0: S.pointT, size: 52 });
    label(ctx, 'SMOOTHED BY HAND', 540, 480, { t, t0: S.smoothedT, size: 48, red: true });
  };
  // a three-storey monastery cut into the rock, top storey first
  SH.monastery = (ctx, t) => {
    indiaDay(); skyI(ctx, t, 27);
    const cf = cliff(ctx, 420, 1400, 14, { amp: 20 });
    const hits = S.storeyHits, kk = hits.reduce((a, h) => a + clamp((t - h + 0.1) / 0.25), 0) / 3;
    facade(ctx, 540, 1380, 620, 780, { storeys: 3, pillars: 6, k: Math.max(0.02, kk) });
    // workers on the ledges while carving
    if (kk < 1) for (const [x, i] of [[330, 2], [760, 4]]) IW(ctx, x, cf(x) + 4, 0.28, { t: t + i, i, pose: 'ram' });
    court(ctx, 1380, 13);
    for (let f = 0; f < 3; f++) if (t >= hits[f]) { const k = pop(t, hits[f]); ctx.save(); ctx.translate(920, 1380 - 780 * (2 - f) / 3 - 130); ctx.scale(k, k); bigText(ctx, String(3 - f), 0, 0, 64, '#FFD23F'); ctx.restore(); }
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.monksT - 0.2 ? 'point' : 'down' });
    label(ctx, '3 STOREYS', 540, 300, { t, t0: S.threeT, size: 54 });
    label(ctx, 'ONE PIECE OF ROCK', 540, 420, { t, t0: S.rockT, size: 48, red: true });
  };
  // Cave 10: a vaulted hall whose stone ribs copy wooden beams
  SH.wood = (ctx, t) => {
    light({ haze: '#5A4E44', warm: '#FFD8A0', cool: '#2A2230' });
    ctx.fillStyle = '#2A2420'; ctx.fillRect(0, 0, W, H);
    // vault
    const vx = 540, vy = 900, R = 520;
    ctx.save(); ctx.beginPath(); ctx.arc(vx, vy, R, Math.PI, 0); ctx.lineTo(vx + R, 1500); ctx.lineTo(vx - R, 1500); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, vy - R, 1500, [[0, '#6A5E52'], [1, '#4A4038']]); ctx.fill(); ctx.restore();
    // light from the horseshoe window behind the viewer
    const g = ctx.createRadialGradient(vx, 640, 30, vx, 640, 700); g.addColorStop(0, 'rgba(255,220,160,0.45)'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // ribs (stone "wood"): they appear on "beams"
    const rk = clamp((t - S.beamsT + 0.2) / 0.8);
    for (let i = 0; i < 9; i++) { if (i / 9 > rk) break; const rr = R - 10 - i * 46; if (rr < 80) break; ctx.beginPath(); ctx.arc(vx, vy, rr, Math.PI * 1.02, Math.PI * 1.98); ctx.lineWidth = 26 - i * 2; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 18 - i * 2; ctx.strokeStyle = t >= S.woodT - 0.1 ? T2.mix('#8E6A4A', '#9A6A3E', 0.5) : '#8E7E6E'; ctx.stroke(); ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(vx, vy, rr - 4, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 3; ctx.strokeStyle = '#3A2A1A'; ctx.stroke(); ctx.restore(); }
    // pillar rows on both sides
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = vx + sx * (470 - i * 90), w2 = 40 - i * 6, top = vy + 20 + i * 30; rect(ctx, x - w2 / 2, top, w2, 1500 - top, T2.litGrad(ctx, x - w2 / 2, top, w2, 600, '#8A7C6C'), 4, 3); }
    // stupa with the Buddha
    ell(ctx, vx, 1080, 170, 150, null, 0); ctx.fillStyle = T2.litGrad(ctx, vx - 170, 930, 340, 300, '#8E8070'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    rect(ctx, vx - 190, 1150, 380, 350, T2.litGrad(ctx, vx - 190, 1150, 380, 350, '#8E8070'), 5, 6);
    rect(ctx, vx - 40, 880, 80, 50, '#8E8070', 4, 4);
    buddha(ctx, vx, 1420, 1.1, '#A89A88');
    ctx.fillStyle = '#4A4038'; ctx.fillRect(-200, 1500, 1480, H - 1500); ln(ctx, [[-200, 1500], [1280, 1500]], 5, OL);
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.beamsT - 0.2 ? 'point' : 'down' });
    label(ctx, 'CAVE 10', 540, 300, { t, t0: S.tenT, size: 54 });
    label(ctx, 'STONE, NOT WOOD', 540, 420, { t, t0: S.woodT, size: 50, red: true });
  };
  // nothing can fall down: a built hall pushes on its walls, the cave is part of the mountain (chalk board)
  SH.nofall = (ctx, t) => {
    board(ctx, t); const t0 = t0Of('nofall');
    const p1 = clamp((t - t0 - 0.1) / 0.8), p2 = clamp((t - S.partT + 0.1) / 0.8);
    // left: a built hall with roof weight and cracks
    chalk(ctx, [[110, 1350], [110, 1000], [470, 1000], [470, 1350]], p1, { w: 10 });
    chalk(ctx, [[90, 1000], [290, 860], [490, 1000]], p1, { w: 10 });
    if (p1 >= 1) { for (const x of [140, 440]) arrow(ctx, x, 820, x, 960, clamp((t - t0 - 0.9) / 0.4), '#F2D27A', 10); chalk(ctx, [[300, 1010], [286, 1090], [310, 1150]], clamp((t - t0 - 1.3) / 0.3), { w: 6, col: '#FF8A7A' }); }
    // right: a hall inside the mountain
    chalk(ctx, [[560, 1350], [640, 900], [780, 720], [900, 860], [1000, 1350]], p2, { w: 10 });
    if (p2 > 0) { ctx.save(); ctx.globalAlpha = 0.25 * p2; ctx.fillStyle = '#F2EEE2'; ctx.beginPath(); ctx.moveTo(560, 1350); ctx.lineTo(640, 900); ctx.lineTo(780, 720); ctx.lineTo(900, 860); ctx.lineTo(1000, 1350); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const ph = clamp((t - S.mountainT) / 0.5); if (ph > 0) { ctx.save(); ctx.globalAlpha = ph; ctx.fillStyle = '#3A2A1A'; ctx.beginPath(); ctx.moveTo(700, 1350); ctx.lineTo(700, 1160); ctx.arc(780, 1160, 80, Math.PI, 0); ctx.lineTo(860, 1350); ctx.closePath(); ctx.fill(); ctx.restore(); chalk(ctx, [[700, 1350], [700, 1160]], ph, { w: 6, col: '#F2D27A' }); }
    if (t >= S.fallT) { chalk(ctx, [[730, 1500], [770, 1540], [850, 1450]], clamp((t - S.fallT) / 0.3), { w: 14, col: '#9CE07A' }); redX(ctx, 290, 1480, 50, t, S.fallT); }
    chalkText(ctx, 'BUILT', 290, 1420, 44, p1); chalkText(ctx, 'CARVED', 780, 1420, 44, p2, '#F2D27A');
    label(ctx, 'PART OF THE MOUNTAIN', 540, 330, { t, t0: S.mountainT, size: 48 });
    label(ctx, 'NOTHING TO FALL', 540, 450, { t, t0: S.fallT, size: 50, red: true });
  };
  // Kailasa: three trenches around one block, seen from the plateau edge
  const KX = 540, KY = 1180, KW = 560, KD = 520; // block centre on the ground plane (perspective by y squash)
  function plateau(ctx, t, o = {}) {
    indiaDay(); skyI(ctx, t, 29);
    T2.range(ctx, 31, 560, 40, '#9AA69A', { depth: 0.7 });
    // ground (plateau top) in perspective
    poly(ctx, [[-200, 600], [1280, 600], [1280, H], [-200, H]], T2.vGrad(ctx, 600, H, [[0, '#A89870'], [1, '#8E7E5A']]), 0);
    for (let i = 0; i < 20; i++) T2.tuft(ctx, hash(91, i) * 1080, 620 + hash(92, i) * 700, 0.7, 90 + i, SCRUB);
    // trenches: back, left, right (front is the open cliff face)
    const tk = o.trench || [0, 0, 0], depth = 420;
    const trench = (pts, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); poly(ctx, pts, T2.vGrad(ctx, pts[0][1], pts[0][1] + depth * k, [[0, '#3A322C'], [1, '#1E1A16']]), 4); ctx.restore(); };
    const bx0 = KX - KW / 2, bx1 = KX + KW / 2, by0 = KY - KD * 0.55, by1 = KY + KD * 0.25;
    trench([[bx0 - 90, by0 - 70], [bx1 + 90, by0 - 70], [bx1 + 90, by0], [bx0 - 90, by0]], tk[0]);
    trench([[bx0 - 90, by0 - 70], [bx0, by0], [bx0, H + 20], [bx0 - 130, H + 20]], tk[1]);
    trench([[bx1 + 90, by0 - 70], [bx1, by0], [bx1, H + 20], [bx1 + 130, H + 20]], tk[2]);
    return { bx0, bx1, by0, by1 };
  }
  SH.trench = (ctx, t) => {
    const tk = S.trenchHits.map((h) => clamp((t - h + 0.15) / 0.5));
    const B = plateau(ctx, t, { trench: tk });
    // the isolated block, highlighted on "block"
    const bk = clamp((t - S.blockT + 0.1) / 0.3);
    if (bk > 0) { ctx.save(); ctx.globalAlpha = 0.5 * bk; ctx.lineWidth = 10; ctx.strokeStyle = '#FFD23F'; ctx.strokeRect(B.bx0 + 6, B.by0 + 6, B.bx1 - B.bx0 - 12, H - B.by0); ctx.restore(); }
    for (let i = 0; i < 3; i++) if (t >= S.trenchHits[i]) { const k = pop(t, S.trenchHits[i]); ctx.save(); ctx.translate([540, B.bx0 - 50, B.bx1 + 50][i], [B.by0 - 120, 1060, 1060][i]); ctx.scale(k, k); bigText(ctx, String(i + 1), 0, 0, 64, '#FFD23F'); ctx.restore(); }
    for (const [x, y, i] of [[300, 760, 1], [760, 760, 2]]) IW(ctx, x, y, 0.3, { t: t + i, i, pose: 'ram' });
    label(ctx, 'KAILASA: 3 TRENCHES', 540, 330, { t, t0: S.kailasaT, size: 46 });
    label(ctx, 'ONE GIANT BLOCK', 540, 450, { t, t0: S.blockT, size: 50, red: true });
  };
  // the block becomes a temple; rubble goes out basket by basket
  SH.tonnes = (ctx, t, lt, d) => {
    const B = plateau(ctx, t, { trench: [1, 1, 1] });
    const p = clamp(lt / d);
    // the temple emerging from the block: a stepped tower + hall, carved top-down
    const bw = B.bx1 - B.bx0, top = B.by0;
    rect(ctx, B.bx0 + 8, top, bw - 16, H - top, T2.litGrad(ctx, B.bx0, top, bw, 900, BAS), 5, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(B.bx0, top, bw, (H - top) * eio(p * 1.2)); ctx.clip();
    ctx.fillStyle = T2.vGrad(ctx, top, H, [[0, '#3A322C'], [1, '#2A241F']]); ctx.fillRect(B.bx0, top, bw, H - top);
    const cx = (B.bx0 + B.bx1) / 2, tw = bw * 0.38;
    for (let i = 0; i < 6; i++) { const w = tw * (1 - i * 0.13), y = top + 120 + i * 60; T2.roundPoly(ctx, [[cx - w / 2, y + 60], [cx + w / 2, y + 60], [cx + w / 2, y], [cx - w / 2, y]], 4, i); ctx.fillStyle = T2.litGrad(ctx, cx - w / 2, y, w, 60, BAS_L); ctx.fill(); T2.stroke(ctx, 4); }
    ell(ctx, cx, top + 100, tw * 0.3, 30, BAS_L, 4);
    rect(ctx, B.bx0 + 30, top + 480, bw - 60, 300, T2.litGrad(ctx, B.bx0, top + 480, bw, 300, BAS_L), 5, 6);
    for (let i = 0; i < 6; i++) rect(ctx, B.bx0 + 60 + i * (bw - 140) / 5, top + 520, 26, 240, BAS, 3, 2);
    for (let i = 0; i < 5; i++) { const x = B.bx0 + 70 + i * (bw - 140) / 4; ctx.save(); ctx.globalAlpha = 0.8; IW(ctx, x, top + 790, 0.2, { t: t + i, i, pose: 'ram' }); ctx.restore(); }
    ctx.restore();
    // rubble heap at the right, growing; porters walk with baskets on their heads
    rubble(ctx, 960, 1720, 0.3 + 0.7 * p, 5);
    for (let i = 0; i < 3; i++) { const ph = ((lt * 0.18 + i / 3) % 1), x = lerp(640, 900, ph), y = 1700 + i * 70; IW(ctx, x, y, 0.55, { t: t + i, i: i + 2, step: 1, pose: 'walk', hands: () => [[-40, -470], [40, -470]], front: (k) => basketOnHead(k) }); }
    const n = Math.round(lerp(0, 200000, eio((t - S.twoHT + 0.1) / 1.2)) / 1000) * 1000;
    if (t >= S.twoHT - 0.1) bigText(ctx, n.toLocaleString('en-US') + ' t', 300, 1680, 72, '#FFD23F');
    label(ctx, '200,000 TONNES', 540, 330, { t, t0: S.tonnesT, size: 52, red: true });
    label(ctx, 'BASKET BY BASKET', 540, 450, { t, t0: S.basketT, size: 48 });
  };
  // a carved wall panel: lime plaster, then colours
  SH.paint = (ctx, t) => {
    indiaDay();
    cliff(ctx, -40, 1500, 16, { amp: 6 });
    const px = 540, py = 960, pw = 760, ph = 720;
    rect(ctx, px - pw / 2, py - ph / 2, pw, ph, T2.litGrad(ctx, px - pw / 2, py - ph / 2, pw, ph, BAS_L), 6, 8);
    const pl = clamp((t - S.plasteredT + 0.1) / 0.9), pc = clamp((t - S.paintedT + 0.1) / 1.4);
    const col = (c) => T2.mix(T2.mix(BAS_L, '#EEE6D6', pl), c, pc);
    // relief: an elephant and two dancers inside a frieze
    ctx.save(); ctx.beginPath(); ctx.rect(px - pw / 2, py - ph / 2, pw, ph); ctx.clip();
    ctx.fillStyle = col('#C8503A'); ctx.fillRect(px - pw / 2, py - ph / 2, pw, 60); ctx.fillRect(px - pw / 2, py + ph / 2 - 60, pw, 60);
    for (let i = 0; i < 12; i++) ell(ctx, px - pw / 2 + 32 + i * 64, py - ph / 2 + 30, 16, 16, col('#E8B84A'), 3);
    // elephant
    ctx.save(); ctx.translate(px - 120, py + 160);
    ell(ctx, 0, -120, 150, 100, col('#8E8EA0'), 5); for (const x of [-100, -40, 40, 100]) rect(ctx, x - 22, -60, 44, 120, col('#8E8EA0'), 4, 8);
    ell(ctx, 150, -170, 70, 64, col('#8E8EA0'), 5); ln(ctx, [[200, -150], [230, -60], [210, 0]], 22, OL); ln(ctx, [[200, -150], [230, -60], [210, 0]], 14, col('#8E8EA0'));
    ell(ctx, 120, -180, 30, 40, col('#B8402E'), 4); ell(ctx, 165, -180, 6, 6, OL); ctx.restore();
    // dancer
    ctx.save(); ctx.translate(px + 230, py + 160); poly(ctx, [[-50, 0], [50, 0], [30, -170], [-30, -170]], col('#3E6A9A'), 5); ell(ctx, 0, -210, 34, 38, col('#E8B88A'), 5); ln(ctx, [[-28, -150], [-90, -220], [-60, -260]], 14, col('#E8B88A')); ln(ctx, [[28, -150], [90, -120]], 14, col('#E8B88A')); poly(ctx, [[-30, -240], [0, -280], [30, -240]], col('#E8B84A'), 4); ctx.restore();
    ctx.restore();
    if (pl > 0 && pl < 1) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#F4EEE2'; ctx.fillRect(px - pw / 2, py - ph / 2, pw * pl, ph); ctx.restore(); }
    court(ctx, 1500, 17);
    const bk = Math.sin(t * 8) * 16, hx = px - pw / 2 + 60;
    T2.longShadow(ctx, 230, G0, 110, 70, 0.3);
    IW(ctx, 230, G0, 0.95, { t, i: 0, look: 0.5, face: pc > 0.5 ? 'smile' : 'neutral', hands: () => [[90, -300], [(hx + 40 - 230) / 0.95 + bk, -420 + bk * 0.5]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 40, hr[1] - 30]], 8, OAK); ell(k, hr[0] + 44, hr[1] - 33, 8, 8, pc > 0 ? '#B8402E' : '#F4EEE2', 3); } });
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.limeT - 0.2 ? 'point' : 'down' });
    label(ctx, 'LIME PLASTER', 540, 360, { t, t0: S.limeT, size: 52 });
    label(ctx, 'BRIGHT COLORS', 540, 480, { t, t0: S.brightT, size: 50, red: true });
  };
  SH.monsoon = (ctx, t) => {
    light({ haze: '#B8C2CA', warm: '#E8E4D8', cool: '#2E3446' });
    daySky(ctx, t, { top: '#5E6E80', mid: '#8E9AA8', bot: '#C2C6C4', seed: 33, n: 4, y0: 180 });
    const f = cliff(ctx, 560, 1400, 18, { amp: 26 });
    facade(ctx, 560, 1380, 300, 380, { pillars: 4 });
    // the waterfall pours over the cliff edge right beside the cave mouth
    const wf = clamp((t - S.waterfallT + 0.3) / 0.6), wx = 790, wtop = f(wx);
    if (wf > 0) { ctx.save(); ctx.globalAlpha = 0.85 * wf; ctx.fillStyle = T2.vGrad(ctx, wtop, 1400, [[0, '#DDEBF2'], [1, '#A8C8D8']]); ctx.beginPath(); ctx.moveTo(wx - 30, wtop); ctx.lineTo(wx + 30, wtop); ctx.lineTo(wx + 70, 1400); ctx.lineTo(wx - 50, 1400); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const ph = (t * 1.6 + i / 8) % 1; const x = wx - 30 + i * 10; ln(ctx, [[x, wtop + ph * 600], [x + 6, wtop + ph * 600 + 120]], 4, 'rgba(255,255,255,0.75)'); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.6 * wf; for (let i = 0; i < 6; i++) ell(ctx, wx + 10 + (hash(i, 3) - 0.5) * 120, 1400 - hash(i, 4) * 30, 40 + 20 * hash(i, 5), 18, '#EEF4F8'); ctx.restore(); }
    // pool + court
    court(ctx, 1400, 19);
    ell(ctx, 800, 1440, 200, 40, 'rgba(94,140,170,0.7)', 4);
    // rain
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 90; i++) { const x = hash(101, i) * 1300 - 100, y = ((hash(102, i) * 2000 + t * 1400) % 2000) - 80; ln(ctx, [[x, y], [x - 12, y + 50]], 2.5, '#E8EEF4'); } ctx.restore();
    T2.longShadow(ctx, 160, G0, 140, 90, 0.2);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.waterfallT - 0.2 ? 'point' : 'down' });
    label(ctx, 'MONSOON', 540, 360, { t, t0: S.monsoonT, size: 54 });
    label(ctx, 'A WATERFALL OVER A CAVE', 540, 480, { t, t0: S.poursT, size: 44, red: true });
  };
  // one wrong hit: the statue's nose is gone forever
  SH.end = (ctx, t) => {
    indiaDay();
    cliff(ctx, -40, 1500, 20, { amp: 6 });
    // a big carved face (relief)
    const fx = 520, fy = 860;
    ell(ctx, fx, fy, 230, 280, null, 0); ctx.fillStyle = T2.litGrad(ctx, fx - 230, fy - 280, 460, 560, BAS_L); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
    poly(ctx, [[fx - 200, fy - 150], [fx, fy - 340], [fx + 200, fy - 150]], T2.lo(BAS_L, 0.1), 6);
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + sx * 40, fy - 30); ctx.quadraticCurveTo(fx + sx * 90, fy - 60, fx + sx * 140, fy - 30); ctx.lineWidth = 7; ctx.strokeStyle = BAS_D; ctx.stroke(); ln(ctx, [[fx + sx * 40, fy - 80], [fx + sx * 150, fy - 90]], 6, BAS_D); }
    ln(ctx, [[fx - 70, fy + 150], [fx, fy + 170], [fx + 70, fy + 150]], 7, BAS_D);
    const gone = t >= S.hitT;
    if (!gone) poly(ctx, [[fx, fy - 40], [fx - 36, fy + 90], [fx + 36, fy + 90]], T2.hi(BAS_L, 0.15), 6);
    else { poly(ctx, [[fx - 20, fy + 30], [fx - 36, fy + 90], [fx + 36, fy + 90], [fx + 18, fy + 20]], '#5A524A', 4); const a = Math.min(1.4, t - S.hitT); ctx.save(); ctx.translate(fx + 40 + a * 120, fy + 40 + a * a * 600); ctx.rotate(a * 6); poly(ctx, [[0, -60], [-30, 40], [30, 40]], T2.hi(BAS_L, 0.15), 5); ctx.restore(); chips(ctx, fx, fy + 40, t, S.hitT, 1.2, 4, '170,160,148'); }
    court(ctx, 1500, 21);
    T2.longShadow(ctx, 860, G0, 140, 90, 0.3);
    K(ctx, { x: 860, y: G0, t, flip: true, pose: t >= S.wrongT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) {
      label(ctx, 'ONE WRONG HIT', 540, 360, { t, t0: S.wrongT, size: 52 });
      label(ctx, 'WOULD YOU DARE?', 540, 480, { t, t0: S.dareT, size: 52, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = {};
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [76.5, 20.8, 40], to: [75.18, 20.03, 600],
        light: [{ text: 'Arabian Sea', lon: 69.0, lat: 17.5, at: s.t0 + 0.2, size: 38, spacing: 1, zmax: 220 }],
        big: [{ text: 'INDIA', lon: 78.8, lat: 23.6, at: s.t0 + 0.1, size: 72, spacing: 14, zmax: 140 }, { text: 'MAHARASHTRA', lon: 75.2, lat: 20.95, at: wt(1, 'maharashtra') - 0.1, size: 44, spacing: 4, zmax: 900 }],
        site: { lon: 75.179, lat: 20.026, name: 'ELLORA CAVES', at: wt(1, 'ellora') - 0.1, dx: 0, dy: 230, size: 52 } });
    },
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1; PUNCH.used = [];
      if (A) {
        const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (t - ta)), fx0 = typeof fxa === 'function' ? fxa(t) : fxa;
        const fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0));
        ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-fx, -fy);
      } else if (s.name !== 'map' && s.name !== 'carve' && s.name !== 'nofall') {
        const z = 1 + 0.012 * (t - s.t0); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
      }
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore(); PUNCH.on = false;
      if (t >= S.endCard) {
        label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
        label(ctx, 'next: Neuschwanstein', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
      }
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
