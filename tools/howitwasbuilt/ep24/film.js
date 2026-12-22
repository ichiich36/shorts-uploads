// THE FILM — Ep 24 "How the Ellora Caves were built" (2D, Stil v3). One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => globalThis.L.K(ctx, Object.assign({ s: KS, out: 'belle', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // Ep 24 NEUSCHWANSTEIN — parts (limestone castle on a rock spur, Alps, firs, steam crane, steel frame, 1880s technology)
  // ======================================================================================
  const NLIME = '#E9E2D2', NLIME_D = '#B9AE9A', NSLATE = '#5D6F88', NSLATE_L = '#7E93AE', NBRK = '#B5654A', NROCKC = '#8F8A80', NROCK_D = '#5E5A54', NFIR = '#3F5E3A', NFIR_D = '#2A4230', NSTEEL = '#3E4E62', NSTEEL_L = '#8FA6C0';
  const NBAV = ['#5A6E3A', '#8C5A3A', '#3E5A7A', '#B8402E', '#C9A85A', '#6B6460'];
  const BW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: NBAV[(o.i || 0) % NBAV.length] }, o));
  const alpDay = () => light({ haze: '#DDE6EE', warm: '#FFEFD0' });
  function skyA(ctx, t, seed = 24) { daySky(ctx, t, { top: '#6FA4D8', mid: '#B8D4EE', bot: '#EEE6D4', seed, n: 3, y0: 200 }); }
  function alps(ctx, base = 760, depth = 0.6) { T2.range(ctx, 61, base - 120, 90, '#A9B8C8', { depth: depth + 0.15, snow: 0.45, lw: 2 }); T2.range(ctx, 62, base, 70, '#8E9EA8', { depth, snow: 0.3, lw: 2.5 }); }
  // a fir: stacked tiers, darker underside, outline
  function fir(ctx, x, y, h, seed = 1, col = NFIR, depth = 0) {
    const w = h * 0.42, c = T2.haze(col, depth), d = T2.haze(NFIR_D, depth);
    ln(ctx, [[x, y], [x, y - h * 0.12]], Math.max(3, h * 0.06), T2.haze('#5A3E2C', depth));
    for (let i = 0; i < 4; i++) { const yb = y - h * 0.1 - i * h * 0.21, ww = w * (1 - i * 0.22), th = h * 0.34; const p = [[x - ww / 2, yb], [x - ww * 0.1, yb - th * 0.8], [x, yb - th], [x + ww * 0.1, yb - th * 0.8], [x + ww / 2, yb]];
      T2.smooth(ctx, T2.wobble(p, 3, seed + i, 6)); ctx.fillStyle = T2.vGrad(ctx, yb - th, yb, [[0, T2.hi(c, 0.12)], [1, d]]); ctx.fill(); ctx.lineWidth = Math.max(1.5, h * 0.018); ctx.strokeStyle = OL; ctx.stroke(); }
  }
  function forest(ctx, y, seed, { n = 26, h0 = 70, h1 = 130, depth = 0.3, x0 = -60, x1 = 1140 } = {}) {
    const L = []; for (let i = 0; i < n; i++) L.push([x0 + (x1 - x0) * (i + hash(seed, i)) / n, y + hash(seed, i, 2) * 40, h0 + (h1 - h0) * hash(seed, i, 3)]);
    L.sort((a, b) => a[1] - b[1]).forEach(([x, yy, h], i) => fir(ctx, x, yy, h, seed * 7 + i, NFIR, depth));
  }
  // the rock spur the castle stands on: flat top from x-w/2..x+w/2 at yTop, steep faces down to yb
  function spur(ctx, x, yTop, w, yb, seed = 3, cut = 0) {
    const L0 = x - w / 2, R0 = x + w / 2, top = yTop + cut;
    const pts = [[L0 - 160, yb], [L0 - 60, top + (yb - top) * 0.55], [L0 - 10, top + 20], [L0, top], [R0, top], [R0 + 18, top + 24], [R0 + 90, top + (yb - top) * 0.5], [R0 + 210, yb]];
    T2.smooth(ctx, T2.wobble(pts, 8, seed, 18)); ctx.fillStyle = T2.litGrad(ctx, L0 - 160, top, w + 370, yb - top, NROCKC); ctx.fill(); T2.stroke(ctx, 5);
    ctx.save(); T2.smooth(ctx, T2.wobble(pts, 8, seed, 18)); ctx.clip(); ctx.globalAlpha = 0.35;
    for (let i = 0; i < 16; i++) { const xx = L0 - 120 + hash(seed, i) * (w + 300), yy = top + 30 + hash(seed, i, 2) * (yb - top); ln(ctx, [[xx, yy], [xx + 30 * (hash(seed, i, 3) - 0.5), yy + 60 + 70 * hash(seed, i, 4)]], 3, NROCK_D); }
    ctx.restore(); return top;
  }
  function slate(ctx, pts, x, y, w, h) { poly(ctx, pts, T2.litGrad(ctx, x, y, w, h, NSLATE), 4); ctx.save(); poly(ctx, pts, null, 0); ctx.clip(); ctx.globalAlpha = 0.25; for (let yy = y + 8; yy < y + h; yy += 9) ln(ctx, [[x - 10, yy], [x + w + 10, yy]], 1.4, '#1E2632'); ctx.restore(); }
  function cone(ctx, x, yb, r, h) { slate(ctx, [[x - r - 6, yb], [x, yb - h], [x + r + 6, yb]], x - r, yb - h, 2 * r, h); ln(ctx, [[x, yb - h], [x, yb - h - 16]], 3, OL); }
  function lwall(ctx, x0, y0, x1, y1, col = NLIME) { rect(ctx, x0, y0, x1 - x0, y1 - y0, T2.litGrad(ctx, x0, y0, x1 - x0, y1 - y0, col), 4, 1); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.globalAlpha = 0.16; for (let yy = y0 + 14; yy < y1; yy += 14) ln(ctx, [[x0, yy], [x1, yy]], 1.2, '#5A4E44'); ctx.restore(); }
  function rTower(ctx, x, yb, r, h, roofH, col = NLIME, glow = 0) { lwall(ctx, x - r, yb - h, x + r, yb, col); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = T2.vGrad(ctx, 0, 1, [[0, '#000'], [1, '#000']]); ctx.fillRect(x + r * 0.35, yb - h, r * 0.65, h); ctx.restore(); windows(ctx, x - r, x + r, yb - h * 0.75, 26, 1, 1, false, glow); cone(ctx, x, yb - h, r, roofH); }
  // the castle; origin = middle of the rock top; o.k build height 0..1, o.xray 0..1 (steel frame in the Palas), o.glow windows lit 0..1, o.scaff
  function castle(ctx, x, yb, s, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k), xr = clamp(o.xray || 0), gl = o.glow || 0;
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-420, -760 * k - 2, 840, 760 * k + 10); ctx.clip();
    T2.cast(ctx, 0, 0, 360, 20, 0.3);
    // gatehouse (red brick) with two corner turrets
    rect(ctx, -330, -190, 220, 190, T2.litGrad(ctx, -330, -190, 220, 190, NBRK), 4, 1); ctx.save(); ctx.beginPath(); ctx.rect(-330, -190, 220, 190); ctx.clip(); ctx.globalAlpha = 0.3; for (let yy = -184; yy < 0; yy += 12) for (let xx = -330 + ((yy / 12) % 2 ? 0 : 10); xx < -110; xx += 22) rect(ctx, xx, yy, 20, 10, null, 1); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-245, 0); ctx.lineTo(-245, -70); ctx.arc(-220, -70, 25, Math.PI, 0); ctx.lineTo(-195, 0); ctx.closePath(); ctx.fillStyle = '#2E2630'; ctx.fill(); T2.stroke(ctx, 4);
    windows(ctx, -320, -120, -160, 34, 4, 1, false, gl); for (let i = 0; i < 9; i++) rect(ctx, -330 + i * 25, -204, 14, 16, NBRK, 3, 1);
    rTower(ctx, -330, -150, 26, 110, 60, NBRK, gl); rTower(ctx, -110, -150, 26, 110, 60, NBRK, gl);
    // square tower + bower
    lwall(ctx, -100, -340, -10, 0); windows(ctx, -100, -10, -300, 40, 2, 1, false, gl); windows(ctx, -100, -10, -200, 40, 2, 1, false, gl); for (let i = 0; i < 4; i++) rect(ctx, -100 + i * 24, -356, 14, 18, NLIME, 3, 1);
    lwall(ctx, -10, -300, 30, 0, NLIME_D); slate(ctx, [[-14, -300], [10, -350], [34, -300]], -14, -350, 48, 50);
    // the Palas
    lwall(ctx, 20, -430, 250, 0);
    for (let r = 0; r < 5; r++) windows(ctx, 30, 240, -400 + r * 74, 42, 5, 1, r > 2, gl);
    rect(ctx, 60, -168, 150, 14, NLIME_D, 3, 2); // balcony
    slate(ctx, [[14, -430], [70, -545], [200, -545], [256, -430]], 14, -545, 242, 115);
    rect(ctx, 125, -585, 22, 46, NLIME, 3, 1); // gable chimney / statue base
    rTower(ctx, 20, -430, 18, 60, 52, NLIME, gl); rTower(ctx, 250, -430, 18, 60, 52, NLIME, gl);
    // the tall stair tower
    rTower(ctx, 282, -40, 30, 520, 120, NLIME, gl);
    if (xr > 0) { // x-ray: the steel skeleton inside the Palas
      ctx.save(); ctx.globalAlpha = xr * 0.82; rect(ctx, 22, -428, 226, 426, '#1B2A44', 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = xr; ctx.strokeStyle = '#9FD2FF'; ctx.lineWidth = 7; ctx.shadowColor = '#7FC4FF'; ctx.shadowBlur = 18;
      for (const xx of [40, 92, 135, 178, 230]) { ctx.beginPath(); ctx.moveTo(xx, -10); ctx.lineTo(xx, -420); ctx.stroke(); }
      for (const yy of [-90, -180, -270, -360, -420]) { ctx.beginPath(); ctx.moveTo(30, yy); ctx.lineTo(240, yy); ctx.stroke(); }
      ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 48, -180); ctx.lineTo(88 + i * 48, -270); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    if (k < 1 && o.scaff !== false) { const yt = -760 * k; ctx.save(); ctx.globalAlpha = 0.95; for (let xx = -320; xx <= 300; xx += 70) ln(ctx, [[xx, 0], [xx, Math.max(yt - 40, -760)]], 5, '#8A6440'); for (let yy = -60; yy > yt - 30; yy -= 70) ln(ctx, [[-330, yy], [310, yy]], 4, '#9A7450'); ctx.restore(); }
    ctx.restore();
  }
  function view(ctx, t, o = {}) { // standard view: sky, Alps, far forest, rock spur + castle, meadow
    alpDay(); skyA(ctx, t, o.seed || 24); alps(ctx, o.alps || 820);
    forest(ctx, (o.alps || 820) + 60, 3, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const top = spur(ctx, o.cx || 560, o.top || 1060, 700 * (o.s || 0.9), o.yb || 1420, 5, o.cut || 0);
    castle(ctx, o.cx || 560, top, o.s || 0.9, o);
    forest(ctx, (o.yb || 1420) - 120, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, o.ground || 1420, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 4 });
    return top;
  }
  // Ludwig in a gilded portrait frame
  function portrait(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ell(ctx, 0, 0, 150, 190, T2.litGrad(ctx, -150, -190, 300, 380, '#D9A93A'), 6); ell(ctx, 0, 0, 122, 162, T2.vGrad(ctx, -160, 160, [[0, '#4E5E78'], [1, '#2A3448']]), 4);
    ctx.save(); ell(ctx, 0, 0, 122, 162, null, 0); ctx.clip();
    poly(ctx, [[-110, 170], [-90, 70], [0, 40], [90, 70], [110, 170]], '#2B4C8C', 4); poly(ctx, [[-20, 50], [0, 120], [20, 50]], '#F2EEE2', 3); // uniform + collar
    ell(ctx, 0, -20, 52, 62, '#F1D1B4', 4); // face
    T2.smooth(ctx, [[-56, -30], [-62, -80], [-30, -96], [10, -100], [48, -86], [60, -40], [44, -54], [0, -70], [-40, -54]]); ctx.fillStyle = '#2A1E1A'; ctx.fill(); T2.stroke(ctx, 3);
    ln(ctx, [[-22, -26], [-10, -26]], 4, OL); ln(ctx, [[10, -26], [22, -26]], 4, OL); T2.smooth(ctx, [[-28, 6], [0, -2], [28, 6], [0, 10]]); ctx.fillStyle = '#2A1E1A'; ctx.fill();
    poly(ctx, [[-46, -100], [-50, -140], [-26, -118], [0, -150], [26, -118], [50, -140], [46, -100]], '#E8B830', 4); for (const xx of [-30, 0, 30]) ell(ctx, xx, -112, 6, 6, '#C8372D', 2);
    ctx.restore(); ctx.restore();
  }
  // a swan boat (Lohengrin) on the stage
  function swan(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.smooth(ctx, [[-120, 0], [-130, -50], [-60, -40], [40, -40], [90, -60], [80, -150], [110, -190], [140, -170], [118, -150], [110, -60], [120, 0]]); ctx.fillStyle = T2.litGrad(ctx, -130, -190, 270, 190, '#F6F2EA'); ctx.fill(); T2.stroke(ctx, 5); poly(ctx, [[138, -178], [168, -172], [140, -164]], '#E8A030', 3); ell(ctx, 120, -176, 4, 4, OL, 0); ctx.restore(); }
  function curtains(ctx, t) { for (const sd of [-1, 1]) { const x0 = sd < 0 ? -40 : 1120; for (let i = 0; i < 6; i++) { const xx = x0 - sd * i * 34, w = 40; ctx.fillStyle = T2.hg ? T2.hg(ctx, xx, xx + w) : (i % 2 ? '#8E1E28' : '#B0283A'); ctx.fillStyle = i % 2 ? '#7E1824' : '#A82434'; ctx.beginPath(); ctx.moveTo(xx, 200); ctx.quadraticCurveTo(xx - sd * 20, 900, xx + sd * (10 + 6 * Math.sin(t + i)), 1500); ctx.lineTo(xx - sd * w, 1500); ctx.quadraticCurveTo(xx - sd * (w + 20), 900, xx - sd * w, 200); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke(); } }
    rect(ctx, -40, 170, 1160, 120, T2.vGrad(ctx, 170, 290, [[0, '#B0283A'], [1, '#6E1420']]), 5, 0); for (let i = 0; i < 12; i++) ell(ctx, 40 + i * 92, 290, 40, 22, '#D9A93A', 3); }
  // the old ruin on the ridge (Vorderhohenschwangau)
  function ruin(ctx, x, y, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-200, 0], [-200, -120], [-170, -150], [-150, -100], [-120, -130], [-100, 0]], T2.litGrad(ctx, -200, -150, 100, 150, '#A89C88'), 4);
    poly(ctx, [[-40, 0], [-40, -230], [10, -260], [30, -200], [60, -230], [60, 0]], T2.litGrad(ctx, -40, -260, 100, 260, '#A89C88'), 4); rect(ctx, -10, -170, 22, 40, '#3A3442', 3, 4);
    poly(ctx, [[100, 0], [100, -90], [140, -110], [180, -70], [200, 0]], T2.litGrad(ctx, 100, -110, 100, 110, '#A89C88'), 4); ctx.restore(); }
  function boom(ctx, x, y, t, t0, s = 1, seed = 1) { const a = t - t0; if (a < 0 || a > 1.6) return; const r = 60 + 260 * eo(Math.min(1, a / 0.5));
    ctx.save(); ctx.globalAlpha = clamp(1.4 - a); for (let i = 0; i < 9; i++) { const an = i / 9 * 6.28 + seed, rr = r * (0.5 + 0.5 * hash(seed, i)); T2.cloud(ctx, x + Math.cos(an) * rr * 0.6 * s, y - 40 * s - Math.abs(Math.sin(an)) * rr * 0.7 * s - a * 60, 0.5 * s + 0.4 * s * hash(seed, i, 2), seed * 9 + i, { top: '#F4EEE2', bottom: '#A49C94' }); } ctx.restore();
    if (a < 0.25) { ctx.save(); ctx.globalAlpha = 1 - a / 0.25; L.glow(ctx, x, y - 40, 260 * s, '255,200,120', 1, 'screen'); ctx.restore(); }
    chips(ctx, x, y - 30, t, t0, 1.6 * s, seed, '150,140,128'); }
  // a wooden steam crane: lattice mast, jib, boiler hut with chimney
  function crane(ctx, x, yb, h, t, o = {}) {
    const jx = x + (o.reach || 300), jy = yb - h;
    for (const dx of [-30, 30]) ln(ctx, [[x + dx, yb], [x + dx * 0.4, jy]], 14, '#6E4A30');
    for (let i = 0; i < 8; i++) { const y0 = yb - i * h / 8, y1 = yb - (i + 1) * h / 8; ln(ctx, [[x - 30 + i * 2.2, y0], [x + 30 - (i + 1) * 2.2, y1]], 6, '#8A6440'); ln(ctx, [[x + 30 - i * 2.2, y0], [x - 30 + (i + 1) * 2.2, y1]], 6, '#8A6440'); }
    ln(ctx, [[x - 40, jy + 10], [jx + 20, jy - 30]], 16, '#6E4A30'); ln(ctx, [[x, jy - 70], [jx, jy - 28]], 4, '#3A2A22'); ln(ctx, [[x, jy - 70], [x - 120, jy + 40]], 4, '#3A2A22'); rect(ctx, x - 12, jy - 80, 24, 80, '#6E4A30', 4, 2);
    // boiler hut
    rect(ctx, x - 160, yb - 120, 130, 120, T2.litGrad(ctx, x - 160, yb - 120, 130, 120, '#8A6440'), 4, 4); poly(ctx, [[x - 170, yb - 120], [x - 95, yb - 170], [x - 20, yb - 120]], '#5D4636', 4);
    rect(ctx, x - 70, yb - 230, 24, 120, '#3A3A40', 4, 2); smoke(ctx, x - 58, yb - 235, t, 7, { s: 0.7, n: 6, a: 0.5, rise: 420 });
    ell(ctx, x - 120, yb - 50, 26, 20, `rgba(255,${160 + 40 * Math.sin(t * 9) | 0},80,0.9)`, 3);
    return [jx, jy - 28];
  }
  function sblock(ctx, x, y, w, h, txt) { T2.roundPoly(ctx, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], 6, 2); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, y - h, w, h, NLIME); ctx.fill(); T2.stroke(ctx, 5); L.tex && L.tex(ctx, 'stone', x - w / 2 + 3, y - h + 3, w - 6, h - 6, 0.8, 1); if (txt) { ctx.save(); ctx.font = `800 ${h * 0.34}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6A5E50'; ctx.fillText(txt, x, y - h / 2); ctx.restore(); } }
  function ibeam(ctx, x0, y0, x1, y1, k = 1, w = 26) { if (k <= 0) return; const x = lerp(x0, x1, clamp(k)), y = lerp(y0, y1, clamp(k)); ln(ctx, [[x0, y0], [x, y]], w + 8, OL); ln(ctx, [[x0, y0], [x, y]], w, NSTEEL); ln(ctx, [[x0, y0], [x, y]], w * 0.3, NSTEEL_L);
    const n = Math.floor(Math.hypot(x - x0, y - y0) / 40); for (let i = 1; i < n; i++) ell(ctx, lerp(x0, x, i / n) + (x1 === x0 ? -w * 0.32 : 0), lerp(y0, y, i / n) + (y1 === y0 ? -w * 0.32 : 0), 3.5, 3.5, '#C9D6E6', 0); }
  // 1880s fittings
  function vent(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rect(ctx, -90, -60, 180, 120, T2.litGrad(ctx, -90, -60, 180, 120, '#C9A85A'), 5, 8); for (let i = 0; i < 6; i++) ln(ctx, [[-70 + i * 28, -44], [-70 + i * 28, 44]], 8, '#6A5430');
    ctx.globalAlpha = 0.7; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j < 12; j++) { const yy = -80 - j * 18, xx = -40 + i * 40 + Math.sin(j * 0.9 + t * 4 + i) * 12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 6; ctx.strokeStyle = '#FF9A50'; ctx.stroke(); } ctx.restore(); }
  function tap(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); T2.smooth(ctx, [[-120, 60], [120, 60], [100, 130], [-100, 130]]); ctx.fillStyle = T2.litGrad(ctx, -120, 60, 240, 70, '#F2EEE8'); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -120, 40, 240, 24, '#F2EEE8', 5, 8);
    ln(ctx, [[0, -150], [0, -100], [50, -100], [50, -70]], 22, OL); ln(ctx, [[0, -150], [0, -100], [50, -100], [50, -70]], 14, '#D9A93A'); ell(ctx, 0, -160, 22, 12, '#D9A93A', 4);
    ctx.globalAlpha = 0.85; rect(ctx, 44, -66, 12, 120, '#8FC8EE', 0, 6); for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; ell(ctx, 50, 54 - u * 10, 20 + 30 * u, 6, `rgba(255,255,255,${1 - u})`, 0); } ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 20, -200); ctx.quadraticCurveTo(i * 20 + 30 * Math.sin(t * 3 + i), -260, 10 + i * 20, -320); ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); } ctx.restore(); }
  function loo(ctx, x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rect(ctx, -60, -360, 120, 70, T2.litGrad(ctx, -60, -360, 120, 70, '#8A6440'), 5, 8); ln(ctx, [[0, -290], [0, -110]], 10, '#9A9AA6'); ln(ctx, [[50, -300], [50, -200]], 3, '#5A5A60'); ell(ctx, 50, -194, 9, 12, '#D9A93A', 3);
    T2.smooth(ctx, [[-70, -110], [80, -110], [70, -60], [30, 0], [-40, 0], [-70, -60]]); ctx.fillStyle = T2.litGrad(ctx, -70, -110, 150, 110, '#F2EEE8'); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -84, -124, 176, 20, '#8A6440', 4, 8); ctx.restore(); }
  function phone(ctx, x, y, t, k, ring) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(ring ? 0.05 * Math.sin(t * 40) : 0); rect(ctx, -70, -130, 140, 260, T2.litGrad(ctx, -70, -130, 140, 260, '#7A4A30'), 5, 12); ell(ctx, -26, -90, 18, 18, '#D9A93A', 4); ell(ctx, 26, -90, 18, 18, '#D9A93A', 4);
    ell(ctx, 0, -10, 30, 30, '#2A2A30', 4); ln(ctx, [[70, -40], [110, -40], [110, 10]], 8, '#2A2A30'); ell(ctx, 110, 30, 18, 26, '#2A2A30', 4); ln(ctx, [[70, 60], [100, 60]], 8, '#3A3A40'); ell(ctx, 112, 60, 12, 12, '#D9A93A', 3); ctx.restore();
    if (ring) for (let i = 0; i < 2; i++) { ctx.save(); ctx.globalAlpha = 0.7; ctx.lineWidth = 6; ctx.strokeStyle = '#C8372D'; ctx.beginPath(); ctx.arc(x - 90 * k, y - 120 * k, 30 + i * 22, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 90 * k, y - 120 * k, 30 + i * 22, -Math.PI * 0.45, -Math.PI * 0.05); ctx.stroke(); ctx.restore(); } }
  function coins(ctx, x, yb, n, s = 1) { for (let i = 0; i < n; i++) { const y = yb - i * 22 * s; ell(ctx, x + Math.sin(i * 1.7) * 4, y, 70 * s, 18 * s, T2.litGrad(ctx, x - 70 * s, y - 18 * s, 140 * s, 36 * s, '#E8B830'), 3.5); } }
  function gate(ctx, x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); rect(ctx, -260, -420, 520, 420, T2.litGrad(ctx, -260, -420, 520, 420, NBRK), 5, 2); ctx.save(); ctx.beginPath(); ctx.rect(-260, -420, 520, 420); ctx.clip(); ctx.globalAlpha = 0.3; for (let yy = -412; yy < 0; yy += 22) for (let xx = -260 + ((yy / 22) % 2 ? 0 : 20); xx < 260; xx += 42) rect(ctx, xx, yy, 38, 18, null, 1.4); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-90, -170); ctx.arc(0, -170, 90, Math.PI, 0); ctx.lineTo(90, 0); ctx.closePath(); ctx.fillStyle = '#2E2630'; ctx.fill(); T2.stroke(ctx, 5); windows(ctx, -240, 240, -360, 60, 5, 1, false, 0.2); for (let i = 0; i < 11; i++) rect(ctx, -260 + i * 50, -446, 28, 28, NBRK, 4, 1); ctx.restore(); }

  // ======================= the scenes =======================
  const HOOKTXT = 'MEDIEVAL? BUILT FROM 1869.';
  // ======================================================================================
  // LOOK v3 (tools/howitwasbuilt/lib/look): richer sky, textures, light from real sources, one label at a time, moving cuts
  // ======================================================================================
  const L = globalThis.L, NOW = { shot: 'hook', mood: 'day', labels: [], labelY: 335 };
  const MOODS = {
    day: { sky: [[0, '#2f6fb4'], [0.32, '#6fa9d8'], [0.58, '#c4dcea'], [0.78, '#ffe6bd'], [1, '#ffe9c8']], sun: [150, 250, 60, '255,236,180', '#fff6dc'], bank: ['#ffffff', '#c3cfe4'], ray: '255,240,200', wash: [150, 250, '255,214,140', '70,70,130', 0.5, 0.26] },
    gold: { sky: [[0, '#3b5ea6'], [0.3, '#8c9fcf'], [0.55, '#f3bfa2'], [0.75, '#ffd99a'], [1, '#ffe6b4']], sun: [880, 560, 58, '255,206,120', '#fff0c4'], bank: ['#ffe9dc', '#d79fae'], ray: '255,214,150', wash: [880, 560, '255,190,100', '80,50,130', 0.6, 0.3] },
    dusk: { sky: [[0, '#1f1f55'], [0.3, '#5a4590'], [0.55, '#c96f86'], [0.75, '#ffab6e'], [1, '#ffc98a']], sun: [820, 860, 60, '255,170,90', '#ffe2b0'], bank: ['#e99a9a', '#6a4a86'], ray: '255,180,120', wash: [820, 860, '255,160,80', '40,20,100', 0.6, 0.34] },
    fresh: { sky: [[0, '#1f7f9e'], [0.35, '#6cc0cc'], [0.6, '#cdeadf'], [0.8, '#fff0c6'], [1, '#fff0c6']], sun: [860, 300, 58, '255,246,200', '#fffbe6'], bank: ['#ffffff', '#b4d6dc'], ray: '255,250,214', wash: [860, 300, '255,232,170', '30,70,110', 0.5, 0.28] },
    storm: { sky: [[0, '#232a44'], [0.4, '#4d5a78'], [0.7, '#8b98a8'], [1, '#aab4b8']], bank: ['#6d7894', '#38425e'], wash: [600, 700, '200,220,255', '16,18,60', 0.4, 0.36] },
    lamp: { wash: [540, 520, '255,196,110', '60,24,80', 0.5, 0.24] },
  };
  const mood = () => MOODS[NOW.mood] || MOODS.day;
  daySky = function (ctx, t) {
    const m = mood(), k = m.sky ? m : MOODS.day, sd = NOW.shot.length * 3 + NOW.shot.charCodeAt(0);
    L.sky(ctx, k.sky, k.sun);
    if (k.ray) L.rays(ctx, k.sun[0], k.sun[1], 1500, k.ray, 0.22, t, 8, 0.2, 2.9);
    for (let i = 0; i < 5; i++) { const x = ((hash(sd, i) * 1700 + t * (7 + 9 * i)) % 1800) - 360, y = 330 + i * 74 + 40 * hash(sd, i, 2); L.bank(ctx, x, y, 420 + 300 * hash(sd, i, 3), 64 + 40 * hash(sd, i, 4), sd + i, k.bank[0], k.bank[1], 0.75); }
    if (NOW.mood !== 'storm') L.birds(ctx, 260 + t * 9 % 700, 560, 5, t, 0.9, '#3a3550', sd);
  };
  bigSky = (ctx, t) => daySky(ctx, t);
  const clipTex = (ctx, path, box, kind, a, sc) => { ctx.save(); path(); ctx.clip(); L.tex(ctx, kind, box[0], box[1], box[2], box[3], a, sc); ctx.restore(); };
  const ptsPath = (ctx, pts) => () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const masonry0 = masonry;
  masonry = function (ctx, pathFn, x, y, w, h, o = {}) {
    masonry0(ctx, pathFn, x, y, w, h, o); if (w < 60 || h < 60) return;
    ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip(o.rule || 'evenodd'); L.tex(ctx, 'stone', x, y, w, h, 0.85, 1.1);
    const c = o.course || 30, sd = o.seed || 1; // single stones stand out: lit, dark, mossy; damp foot of the wall
    for (let i = 0; i < Math.min(90, (w * h) / 9000); i++) { const r = Math.floor(hash(sd, i, 21) * (h / c)), sw = c * (1.3 + hash(sd, i, 22)), sx = x + hash(sd, i, 23) * w; ctx.globalAlpha = 0.16 + 0.14 * hash(sd, i, 24); ctx.fillStyle = ['#fff2d2', '#3a2c4e', '#7a8a58', '#b98a66'][i % 4]; ctx.beginPath(); ctx.roundRect(sx, y + r * c + 2, sw, c - 4, 4); ctx.fill(); }
    ctx.globalAlpha = 1; const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,236,196,0.16)'); g.addColorStop(0.5, 'rgba(255,236,196,0)'); g.addColorStop(1, 'rgba(40,24,64,0.34)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
  };
  const sea0 = seaBand;
  seaBand = function (ctx, y0, y1, t, o = {}) {
    sea0(ctx, y0, y1, t, o); const x0 = o.x0 ?? -200, w = (o.x1 ?? 1280) - x0, m = mood(); if (y1 - y0 < 4) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip();
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, 'rgba(255,255,255,0.12)'], [0.4, 'rgba(10,60,96,0.18)'], [1, 'rgba(6,34,74,0.5)']]); ctx.fillRect(x0, y0, w, y1 - y0);
    for (let r = 0; r < 14; r++) { const u = (r / 14) ** 1.7, y = lerp(y0 + 6, y1, u), A = 2 + 12 * u; ctx.beginPath(); for (let x = x0; x <= x0 + w; x += 24) ctx.lineTo(x, y + Math.sin(x * (0.03 - 0.018 * u) + t * (1.2 + 0.4 * (r % 3)) + r * 2) * A * 0.5); ctx.lineTo(x0 + w, y + A * 3); ctx.lineTo(x0, y + A * 3); ctx.closePath(); ctx.fillStyle = r % 2 ? 'rgba(8,52,88,0.13)' : 'rgba(190,236,240,0.12)'; ctx.fill(); }
    if (m.sun) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = hash(i, 71) ** 1.4, y = lerp(y0 + 3, y1, u), s = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7), X = m.sun[0] + (hash(i, 72) - 0.5) * (90 + 420 * u); ctx.fillStyle = `rgba(${m.sun[3]},${0.42 * s})`; ctx.beginPath(); ctx.ellipse(X, y, 8 + 46 * u, 1.5 + 4 * u, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
  };
  const sand0 = sandBand; sandBand = function (ctx, y0, y1, t, o = {}) { sand0(ctx, y0, y1, t, o); L.texFloor(ctx, 'dirt', y0, y1, 0.7); };
  const shore0 = shore; shore = function (ctx, y, seed = 2) { shore0(ctx, y, seed); ctx.save(); ctx.beginPath(); ctx.moveTo(-60, y + 10); ctx.quadraticCurveTo(300, y - 6, 700, y + 8); ctx.lineTo(1140, y - 4); ctx.lineTo(1140, H + 20); ctx.lineTo(-60, H + 20); ctx.clip(); L.texFloor(ctx, 'dirt', y - 8, H + 60, 0.8); ctx.restore(); for (let i = 0; i < 16; i++) T2.tuft(ctx, hash(seed, 61, i) * 1080, y + 20 + hash(seed, 62, i) ** 0.7 * 430, 0.7 + 0.9 * hash(seed, 63, i), seed * 9 + i, i % 3 ? '#7f9a4c' : '#a5aa5c'); };
  const board0 = board; board = function (ctx, t) { board0(ctx, t); L.tex(ctx, 'wood', -40, 0, 1160, H, 0.28, 2.4); dim(ctx, 540, 620, 1150, 0.72); L.glow(ctx, 540, 330, 760, '255,180,90', 0.26 + 0.015 * Math.sin(t * 7), 'screen'); };
  // labels: only the newest one is on screen, always at the same place (IT look)
  label = function (ctx, text, x, y, { size = 58, t = 99, t0 = -99, red = false, rot = -0.03 } = {}) {
    const a = t - t0; if (a < 0) return; const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)), X = p.x / G.scale, Y = p.y / G.scale;
    const it = { text, a, red, rot, size, x: Math.abs(x - 540) > 100 ? X : 540, y: Y };
    if (y < 640) NOW.labels.push(it); else L.pill(ctx, text, X, Y, a, 0, { size, red, rot });
  };
  const flushLabels = (ctx) => { const Q = NOW.labels; NOW.labels = []; if (!Q.length) return; const n = Q.reduce((b, q) => (q.a < b.a ? q : b)); ctx.save(); let sz = n.x === 540 ? 68 : n.size; ctx.font = `800 ${sz}px Inter`; while (ctx.measureText(n.text).width + sz > 900) { sz -= 2; ctx.font = `800 ${sz}px Inter`; } ctx.restore(); L.pill(ctx, n.text, n.x, NOW.labelY, n.a, 0, { size: sz, red: n.red, rot: n.rot }); };
  worker = function (ctx, x, y, s, o = {}) { L.worker(ctx, x, y, s, o); };
  title = (ctx, t) => L.title(ctx, t); subs = (ctx, t) => L.subs(ctx, t);

  // ---------- rooms: dark corners, light only where a lamp or a window is ----------
  function dim(ctx, x, y, r, a = 0.6, rgb = [66, 34, 66]) { ctx.save(); const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r), c = (k) => `rgb(${rgb.map((v) => Math.round(255 + (v - 255) * a * k))})`; g.addColorStop(0, '#fff'); g.addColorStop(0.45, c(0.42)); g.addColorStop(1, c(1)); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
  function shaft(ctx, pts, a = 0.3, rgb = '255,226,160') { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},${a * 0.25})`); ctx.fillStyle = g; ptsPath(ctx, pts)(); ctx.fill(); ctx.restore(); }
  function torch(ctx, x, y, s, t) { L.glow(ctx, x, y - 60 * s, 460 * s, '255,140,50', 0.42 + 0.05 * Math.sin(t * 12 + x), 'screen'); poly(ctx, [[x - 13 * s, y + 90 * s], [x + 13 * s, y + 90 * s], [x + 22 * s, y - 30 * s], [x - 22 * s, y - 30 * s]], '#6b4028', 5 * s); rect(ctx, x - 26 * s, y - 40 * s, 52 * s, 22 * s, '#4a4454', 4 * s, 4 * s); L.flame(ctx, x, y - 34 * s, 62 * s, 120 * s, t, x | 0); }
  function lamp(ctx, x, y, s, t) { const q = 5 * Math.sin(t * 1.1 + x); ln(ctx, [[x, -200], [x + q, y - 60 * s]], 5, OL); L.glow(ctx, x + q, y - 20 * s, 520 * s, '255,176,80', 0.5 + 0.03 * Math.sin(t * 9 + x), 'screen'); ctx.save(); ctx.translate(x + q, y); ctx.scale(s, s); for (const d of [-1, 1]) ln(ctx, [[0, -62], [d * 46, -4]], 4, OL); L.flame(ctx, 0, -4, 34, 70, t, 3 + (x | 0)); ctx.beginPath(); ctx.moveTo(-54, -8); ctx.quadraticCurveTo(0, 62, 54, -8); ctx.closePath(); ctx.fillStyle = L.hg(ctx, -54, 54, [0, '#f0c26a'], [0.5, '#a8713a'], [1, '#4a2c22']); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
  const kArm = (kx, ky, s, p) => [(p[0] - kx) / s, (p[1] - ky) / s + 120]; // world point -> Karim's hand target
  function corner(ctx, seed = 1, col = '#8d8478') { // near stones and grass in the lower corners: depth
    for (const [x, y, w, h] of [[-70, 1775, 250, 170], [120, 1850, 170, 110], [900, 1800, 260, 160], [790, 1870, 150, 90]]) { L.shadow(ctx, x + w / 2 + 14, y + h - 4, w * 0.62, 0.35); T2.stone(ctx, x, y, w, h, { col, seed: seed + x, lw: 6 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 24); ctx.clip(); L.tex(ctx, 'stone', x, y, w, h, 0.9, 1); ctx.restore(); }
    for (let i = 0; i < 12; i++) T2.tuft(ctx, i % 2 ? hash(seed, i) * 260 : 800 + hash(seed, i) * 300, 1800 + 110 * hash(seed, i, 2), 1.5 + hash(seed, i, 3), seed * 7 + i, i % 3 ? '#6f8f45' : '#a9a452');
  }
  const LOOK = {
    hook: { mood: 'gold', fg: (c) => corner(c, 2, '#9AA066') }, map: {}, ludwig: { mood: 'lamp', cam: false }, blast: { mood: 'day', fg: (c) => corner(c, 4, '#9AA066') },
    stone: { mood: 'gold', fg: (c) => corner(c, 6, '#B4AA98') }, brick: { mood: 'day', fg: (c) => corner(c, 8, '#A89C88') }, crane: { mood: 'fresh', fg: (c) => corner(c, 9, '#9AA066') },
    steel: { mood: 'day' }, tech: { mood: 'lamp' }, rooms: { mood: 'lamp', cam: false }, cost: { mood: 'lamp' }, death: { mood: 'dusk' }, today: { mood: 'day' }, end: { mood: 'dusk', fg: (c) => corner(c, 12, '#6E8048') },
  };

  SH.hook = (ctx, t) => {
    const xr = clamp((t - S.skeletonT + 0.1) / 0.6);
    view(ctx, t, { xray: xr, cx: 600 });
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.medievalT - 0.2 ? 'point' : 'down' });
    if (t < S.skeletonT) label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.eighteenT });
    else label(ctx, 'A SKELETON OF STEEL', 540, 360, { t, t0: S.skeletonT, size: 54, red: true });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  SH.ludwig = (ctx, t, lt) => {
    light({ haze: '#E8D8C8', warm: '#FFD8A0' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#2A1A22'], [1, '#140C12']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    // painted backdrop: a knight's castle on a crag in moonlight
    rect(ctx, 60, 300, 960, 1060, T2.vGrad(ctx, 300, 1360, [[0, '#3E5A86'], [0.6, '#8AA0C0'], [1, '#C8B890']]), 5, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1060); ctx.clip(); ell(ctx, 820, 470, 60, 60, '#F4EED6', 0); T2.range(ctx, 71, 980, 110, '#5A6E8A', { depth: 0.2, snow: 0.4, x0: 0, x1: 1100 });
    spur(ctx, 540, 900, 380, 1360, 11); castle(ctx, 540, 900, 0.62, { glow: 0.8 }); ctx.restore();
    // stage floor + swan boat gliding
    ctx.fillStyle = T2.vGrad(ctx, 1360, H, [[0, '#8A5A3A'], [1, '#4A2E22']]); ctx.fillRect(-200, 1360, W + 400, H); for (let i = 0; i < 9; i++) ln(ctx, [[540 + (i - 4) * 60, 1360], [540 + (i - 4) * 260, H + 40]], 3, 'rgba(30,14,10,0.5)');
    rect(ctx, 60, 1300, 960, 70, T2.vGrad(ctx, 1300, 1370, [[0, '#3E6A9A'], [1, '#22446A']]), 4, 0);
    swan(ctx, 150 + 120 * lt, 1330, 0.7);
    curtains(ctx, t);
    if (t >= S.ludwigT - 0.3) { const k = pop(t, S.ludwigT - 0.3); portrait(ctx, 790, 820, 0.95 * k, t); }
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.ludwigT ? 'point' : 'down' });
    if (t < S.operasT) label(ctx, 'KING LUDWIG II', 540, 360, { t, t0: S.ludwigT, size: 54 });
    else label(ctx, 'A CASTLE FROM THE OPERA', 540, 360, { t, t0: S.operasT, size: 50, red: true });
  };
  SH.blast = (ctx, t) => {
    alpDay(); skyA(ctx, t, 31); alps(ctx, 800);
    forest(ctx, 860, 13, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const cut = 90 * eio((t - S.loweredT) / 1.2);
    const top = spur(ctx, 560, 1000, 640, 1420, 5, cut);
    ruin(ctx, 560, top, 1.1, t < S.blastHits[0] + 0.15 ? 1 : 0);
    if (t >= S.blastHits[0] + 0.15 && t < S.loweredT + 1.2) for (let i = 0; i < 5; i++) T2.stone(ctx, 330 + i * 110, top - 18, 70, 40, { col: '#A89C88', seed: i + 3, lw: 4 });
    for (const [x, i] of [[300, 1], [820, 2]]) BW(ctx, x, top, 0.32, { t: t + i, i, pose: 'ram', flip: x > 540 });
    S.blastHits.forEach((h, i) => boom(ctx, 400 + i * 160, top, t, h, 0.9, i + 2));
    if (t >= S.eightT - 0.2) { const k = clamp((t - S.eightT + 0.2) / 0.4); ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([16, 12]); ln(ctx, [[180, 1000], [940, 1000]], 5, '#C8372D'); ctx.setLineDash([]); rArrow(ctx, 960, 1000, 960, 1000 + cut, 1, 10); ctx.restore(); }
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 6 });
    T2.longShadow(ctx, 910, G0, 140, 90, 0.3);
    K(ctx, { x: 910, y: G0, t, flip: true, pose: t >= S.ruinsT - 0.2 ? 'point' : 'down' });
    if (t < S.loweredT) label(ctx, 'OLD RUINS: BLOWN UP', 540, 360, { t, t0: S.blastedT, size: 52 });
    else label(ctx, 'RIDGE: UP TO 8 M LOWER', 540, 360, { t, t0: S.loweredT, size: 50, red: t >= S.eightT });
  };
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1 && Math.hypot(x1 - x0, y1 - y0) > 20) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  SH.stone = (ctx, t) => {
    alpDay(); skyA(ctx, t, 41); alps(ctx, 760);
    forest(ctx, 820, 17, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    // the levelled rock plateau with the foundation trench
    ctx.fillStyle = T2.vGrad(ctx, 900, H, [[0, '#B4AA98'], [1, '#8A8072']]); ctx.fillRect(-200, 900, W + 400, H); ln(ctx, [[-200, 900], [1280, 900]], 5, OL); L.texFloor && L.texFloor(ctx, 'stone', 900, H + 60, 0.8);
    rect(ctx, 260, 1150, 560, 70, T2.vGrad(ctx, 1150, 1220, [[0, '#4A4038'], [1, '#2A2420']]), 5, 4);
    // sheer legs + rope, the stone comes down between "foundation" and "laid"
    ln(ctx, [[360, 1170], [540, 640]], 16, '#6E4A30'); ln(ctx, [[720, 1170], [540, 640]], 16, '#6E4A30'); rect(ctx, 520, 620, 40, 40, '#5A3E2C', 4, 4);
    const y = lerp(930, 1190, eio((t - S.foundT) / Math.max(0.6, S.laidT - S.foundT + 0.6)));
    rope(ctx, [[540, 650], [540, y - 150]]); rope(ctx, [[540, y - 150], [470, y - 120]], 5); rope(ctx, [[540, y - 150], [610, y - 120]], 5);
    sblock(ctx, 540, y, 220, 130, '1869');
    rope(ctx, [[540, 660], [240, 1440]], 6);
    for (const [x, yy, i, sc] of [[220, 1460, 1, 0.55], [130, 1500, 2, 0.6], [860, 1240, 3, 0.4]]) BW(ctx, x, yy, sc, { t: t + i, i, pose: 'ram', flip: x > 540 });
    T2.longShadow(ctx, 900, G0, 140, 90, 0.3);
    K(ctx, { x: 900, y: G0, t, flip: true, pose: t >= S.foundT - 0.2 ? 'point' : 'down' });
    if (t < S.septT) label(ctx, 'THE FOUNDATION STONE', 540, 360, { t, t0: S.foundT, size: 52 });
    else label(ctx, '5 SEPTEMBER 1869', 540, 360, { t, t0: S.septT, size: 54, red: true });
  };
  SH.brick = (ctx, t) => {
    alpDay(); skyA(ctx, t, 51);
    // big wall section: left = finished limestone skin, right = the brick core rising course by course
    const yb = 1440, x0 = 120, x1 = 960, xm = 470;
    ctx.fillStyle = T2.vGrad(ctx, yb, H, [[0, '#A89C88'], [1, '#7A6E60']]); ctx.fillRect(-200, yb, W + 400, H); ln(ctx, [[-200, yb], [1280, yb]], 5, OL);
    const nb = S.brickHits.filter((h) => t >= h).length, rows = 4 + nb * 3;
    for (let r = 0; r < rows; r++) { const yy = yb - (r + 1) * 30; for (let c = 0; c < 9; c++) { const xx = xm + 10 + c * 56 - (r % 2) * 28; if (xx < xm - 10 || xx > x1 - 40) continue; rect(ctx, xx, yy, 52, 26, T2.litGrad(ctx, xx, yy, 52, 26, ['#B5654A', '#A55A3A', '#C4764A'][(r + c) % 3]), 3, 3); } }
    const ht = 4 * 30 + 3 * 8 * 30; // full wall height of the skin
    lwall(ctx, x0, yb - ht * clamp((t - S.limeT + 2) / 2.2), xm, yb); ctx.save(); ctx.beginPath(); ctx.rect(x0, yb - ht, xm - x0, ht); ctx.clip(); for (let r = 0; r < 26; r++) for (let c = 0; c < 3; c++) rect(ctx, x0 + c * 120 + (r % 2) * 60 - 30, yb - (r + 1) * 46, 116, 42, null, 2); ctx.restore();
    ln(ctx, [[xm, yb], [xm, yb - ht]], 8, OL);
    // a mason with a trowel on the brick side
    BW(ctx, 760, yb, 0.7, { t, i: 1, pose: 'trowel', flip: true });
    if (t >= S.fourHT - 0.2) bigText(ctx, (Math.round(400000 * clamp((t - S.fourHT + 0.2) / (S.yearsT - S.fourHT + 0.3)) / 1000) * 1000).toLocaleString('en-US'), 540, 560, 96);
    if (t >= S.fourHT - 0.2) bigText(ctx, 'BRICKS', 540, 650, 46);
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.limeT - 0.2 ? 'point' : 'down' });
    if (t < S.brickT) label(ctx, 'LIMESTONE: ONLY THE SKIN', 540, 360, { t, t0: S.limeT, size: 50 });
    else label(ctx, 'INSIDE: PLAIN BRICK', 540, 360, { t, t0: S.brickT, size: 52, red: true });
  };
  SH.crane = (ctx, t, lt, d) => {
    const nt = clamp((t - S.nightT + 0.3) / 0.8);
    alpDay(); skyA(ctx, t, 61); alps(ctx, 820);
    forest(ctx, 880, 21, { n: 30, h0: 40, h1: 70, depth: 0.55 });
    const top = spur(ctx, 600, 1120, 640, 1440, 7);
    castle(ctx, 600, top, 0.85, { k: 0.5, glow: nt });
    const [jx, jy] = crane(ctx, 260, top, 560, t, { reach: 300 });
    const ly = lerp(top - 40, jy + 200, eio((t - S.liftedT + 0.4) / 2));
    ln(ctx, [[jx, jy], [jx, ly - 90]], 4, '#2A2420'); sblock(ctx, jx, ly, 120, 80);
    for (const [x, i] of [[430, 1], [700, 2], [820, 3]]) BW(ctx, x, top - 4, 0.28, { t: t + i, i, pose: i === 2 ? 'carry' : 'ram', flip: x > 600 });
    forest(ctx, 1340, 9, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1440, { c0: '#B8C07E', c1: '#8EA25A', c2: '#5A7238', seed: 8 });
    if (nt > 0) { ctx.save(); ctx.globalAlpha = 0.62 * nt; ctx.fillStyle = '#141838'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); for (const [x, y] of [[420, top - 120], [600, top - 230], [780, top - 160], [300, top - 20]]) { lamp(ctx, x, y, 0.55, t); L.glow(ctx, x, y, 140 * nt, '255,180,90', 0.6 * nt, 'screen'); } }
    T2.longShadow(ctx, 920, G0, 140, 90, 0.3);
    K(ctx, { x: 920, y: G0, t, flip: true, pose: t >= S.craneT - 0.2 ? 'point' : 'down' });
    if (t < S.threeHT) label(ctx, 'A STEAM CRANE', 540, 360, { t, t0: S.craneT, size: 52 });
    else if (t < S.nightT) label(ctx, 'UP TO 300 MEN', 540, 360, { t, t0: S.threeHT, size: 54 });
    else label(ctx, 'NIGHT SHIFTS BY OIL LAMP', 540, 360, { t, t0: S.nightT, size: 48, red: true });
  };
  SH.steel = (ctx, t) => {
    light({ haze: '#E4E8EE', warm: '#FFE8C4' });
    // the Throne Hall as a cut-away: two storeys high, apse at the back
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#D8D2C4'], [1, '#B4AC9C']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    const yb = 1460, x0 = 110, x1 = 970, yt = 520;
    const gold = clamp((t - S.steel2T + 0.1) / 0.8);
    rect(ctx, x0, yt, x1 - x0, yb - yt, T2.vGrad(ctx, yt, yb, [[0, '#E9E2D2'], [1, '#CFC6B4']]), 6, 0);
    ctx.fillStyle = T2.vGrad(ctx, yb, H, [[0, '#9A8E7E'], [1, '#6E6458']]); ctx.fillRect(-200, yb, W + 400, H); ln(ctx, [[-200, yb], [1280, yb]], 5, OL);
    // steel columns and beams, one per hit
    const cols = [x0 + 40, 400, 680, x1 - 40];
    S.beamHits.forEach((h, i) => { const k = clamp((t - h + 0.25) / 0.25); if (i < 3) { ibeam(ctx, cols[i + (i > 1 ? 1 : 0)], yb, cols[i + (i > 1 ? 1 : 0)], yt, k); } if (i === 3) { ibeam(ctx, cols[2], yb, cols[2], yt, k); ibeam(ctx, x0 + 20, yt + 20, x1 - 20, yt + 20, k, 30); ibeam(ctx, x0 + 20, 990, x1 - 20, 990, k, 24); } });
    if (t >= S.bigT) for (let i = 0; i < 2; i++) ibeam(ctx, x0 + 40, yb - 0, x1 - 40, yt + 20, clamp((t - S.bigT) / 0.6) * (i ? 0 : 0));
    // what visitors see: gold and blue painted arches over the frame
    if (gold > 0) { ctx.save(); ctx.globalAlpha = 0.8 * gold; for (let i = 0; i < 4; i++) { const ax = x0 + 60 + i * 215; rect(ctx, ax, 760, 150, yb - 760, T2.vGrad(ctx, 760, yb, [[0, '#3A5A9A'], [1, '#22346A']]), 4, 0); ctx.beginPath(); ctx.arc(ax + 75, 760, 75, Math.PI, 0); ctx.fillStyle = '#D9A93A'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); } rect(ctx, x0, yt, x1 - x0, 90, '#D9A93A', 4, 0); for (let i = 0; i < 9; i++) ell(ctx, x0 + 50 + i * 96, yt + 45, 16, 16, '#F4EED6', 3); ctx.restore(); }
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.throneT - 0.2 ? 'point' : 'down' });
    if (t < S.frameT) label(ctx, 'THRONE HALL: TOO BIG', 540, 360, { t, t0: S.throneT, size: 52 });
    else label(ctx, 'A FRAME OF STEEL', 540, 360, { t, t0: S.frameT, size: 54, red: true });
  };
  SH.tech = (ctx, t) => {
    light({ haze: '#E8D8C4', warm: '#FFE0B0' });
    // a panelled room with a window
    ctx.fillStyle = T2.vGrad(ctx, 0, 1380, [[0, '#7A4E34'], [1, '#5A3826']]); ctx.fillRect(-200, -200, W + 400, 1580);
    for (let i = 0; i < 7; i++) rect(ctx, 40 + i * 150, 560, 120, 700, T2.litGrad(ctx, 40 + i * 150, 560, 120, 700, '#8A5A3A'), 3, 6);
    rect(ctx, -200, 500, W + 400, 40, '#D9A93A', 4, 0);
    ctx.fillStyle = T2.vGrad(ctx, 1380, H, [[0, '#9A6A44'], [1, '#5E3E2A']]); ctx.fillRect(-200, 1380, W + 400, H); ln(ctx, [[-200, 1380], [1280, 1380]], 6, OL); for (let i = 0; i < 12; i++) ln(ctx, [[i * 100 - 40, 1380], [i * 140 - 300, H + 40]], 3, 'rgba(40,20,14,0.4)');
    vent(ctx, 190, 1310, t, pop(t, S.heatingT - 0.15));
    tap(ctx, 450, 1200, t, pop(t, S.waterT - 0.15));
    loo(ctx, 720, 1380, t, pop(t, S.toiletsT - 0.15));
    phone(ctx, 930, 820, t, pop(t, S.phoneT - 0.15), t >= S.phoneT && t < S.phoneT + 1.4);
    const L0 = [[S.heatingT, 'CENTRAL HEATING'], [S.waterT, 'RUNNING WARM WATER'], [S.toiletsT, 'FLUSHING TOILETS'], [S.phoneT, 'A TELEPHONE!']].filter((a) => t >= a[0] - 0.15).pop();
    if (L0) label(ctx, L0[1], 540, 360, { t, t0: L0[0] - 0.15, size: 52, red: L0[0] === S.phoneT });
  };
  SH.rooms = (ctx, t) => {
    light({ haze: '#E4E8EE', warm: '#FFE8C4' });
    ctx.fillStyle = '#2A3A5A'; ctx.fillRect(-200, -200, W + 400, H + 400);
    // blueprint: the planned castle floor plan as a grid of rooms
    rect(ctx, 90, 470, 900, 1080, T2.vGrad(ctx, 470, 1550, [[0, '#2F5C9A'], [1, '#244A80']]), 6, 8);
    const n = Math.round(210 * clamp((t - S.plannedT + 0.2) / (S.roomsT - S.plannedT + 0.3))), fin = t >= S.fifteenT - 0.1;
    const lit = new Set([3, 17, 22, 40, 41, 58, 63, 77, 96, 101, 118, 133, 150, 171, 188]);
    for (let i = 0; i < n; i++) { const c = i % 14, r = Math.floor(i / 14), x = 130 + c * 59, y = 510 + r * 66; const on = lit.has(i);
      rect(ctx, x, y, 52, 58, fin ? (on ? '#E8B830' : 'rgba(200,220,255,0.12)') : 'rgba(220,236,255,0.25)', 2.5, 3); ctx.strokeStyle = '#DCEBFF'; }
    if (t >= S.twoHT - 0.2) bigText(ctx, fin ? '15' : Math.min(200, n) + (n >= 200 ? '+' : ''), 540, 1660, 120, fin ? '#E8B830' : '#FFFFFF');
    if (!fin) label(ctx, 'PLANNED: 200+ ROOMS', 540, 360, { t, t0: S.plannedT, size: 52 });
    else label(ctx, 'FINISHED: ABOUT 15', 540, 360, { t, t0: S.fifteenT - 0.1, size: 54, red: true });
  };
  SH.cost = (ctx, t) => {
    light({ haze: '#EEE2CC', warm: '#FFE2A8' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#5A3A2A'], [1, '#2E1E18']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    rect(ctx, -200, 1450, W + 400, H, T2.vGrad(ctx, 1450, H, [[0, '#8A5A3A'], [1, '#4A2E22']]), 5, 0);
    const g = clamp((t - S.costT) / 1.4), g2 = clamp((t - S.millionT) / 1.2);
    coins(ctx, 380, 1450, Math.round(14 * g), 1.1); coins(ctx, 700, 1450, Math.round(28 * g2), 1.1);
    if (g > 0.95) bigText(ctx, '3.2 M', 380, 1450 - 14 * 24 - 80, 54);
    if (g2 > 0.95) bigText(ctx, '6.2 M', 700, 1450 - 28 * 24 - 80, 60, '#FFD25A');
    bigText(ctx, 'PLAN', 380, 1530, 40); bigText(ctx, 'REAL', 700, 1530, 40);
    if (t >= S.twiceT) { const k = pop(t, S.twiceT); ctx.save(); ctx.translate(880, 900); ctx.rotate(-0.15); ctx.scale(k, k); rect(ctx, -90, -60, 180, 120, null, 10, 14, '#C8372D'); ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#C8372D'; ctx.fillText('×2', 0, 4); ctx.restore(); }
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: t >= S.costT - 0.2 ? 'point' : 'down' });
    label(ctx, '6.2 MILLION GOLD MARKS', 540, 360, { t, t0: S.sixT, size: 50, red: t >= S.twiceT });
  };
  SH.death = (ctx, t) => {
    light({ haze: '#C8B8C8', warm: '#FFB890', back: true });
    daySky(ctx, t, { top: '#2A2A5A', mid: '#8A6A8A', bot: '#F0A070', seed: 71, n: 2, y0: 300 });
    alps(ctx, 820, 0.4);
    forest(ctx, 880, 23, { n: 30, h0: 40, h1: 70, depth: 0.5 });
    const top = spur(ctx, 600, 1060, 640, 1420, 5);
    castle(ctx, 600, top, 0.9, { glow: 0.5 });
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#9AA070', c1: '#6E8048', c2: '#44562C', seed: 9 });
    // visitors walk up after "opened"
    if (t >= S.openedT - 0.4) for (let i = 0; i < 6; i++) { const u = (t - S.openedT + 0.4) * 0.12 + i * 0.12; const x = 1150 - u * 700, y = 1520 + i * 14; if (x > -60 && x < 1140) BW(ctx, x, y, 0.42, { t: t + i * 0.3, i: i + 1, pose: 'walk', flip: true }); }
    if (t < S.weeksT) label(ctx, '1886: THE KING DIES', 540, 360, { t, t0: S.diedYT, size: 52 });
    else label(ctx, '6 WEEKS LATER: OPEN', 540, 360, { t, t0: S.weeksT, size: 52, red: true });
  };
  SH.today = (ctx, t) => {
    view(ctx, t, { seed: 81, cx: 600 });
    // crowds at the gate and along the path
    for (let i = 0; i < 9; i++) BW(ctx, 120 + i * 105 + 20 * Math.sin(i * 2), 1700 + (i % 3) * 40, 0.5, { t: t + i * 0.4, i, pose: i % 3 ? 'walk' : 'stand', flip: i % 2 === 0 });
    if (t >= S.millionPT - 0.2) { const k = clamp((t - S.millionPT + 0.2) / 0.9); bigText(ctx, Math.round(1000000 * k).toLocaleString('en-US') + (k >= 1 ? '+' : ''), 540, 560, 92); bigText(ctx, 'VISITORS A YEAR', 540, 650, 44); }
    label(ctx, t < S.dreamT ? 'TODAY' : 'AN UNFINISHED DREAM', 540, 360, { t, t0: t < S.dreamT ? S.todayT : S.dreamT, size: 54, red: t >= S.dreamT });
  };
  SH.end = (ctx, t) => {
    light({ haze: '#C8B8C8', warm: '#FFB890', back: true });
    daySky(ctx, t, { top: '#2E3A6A', mid: '#9A7A9A', bot: '#F4B07A', seed: 91, n: 2, y0: 300 });
    alps(ctx, 820, 0.4);
    forest(ctx, 880, 29, { n: 30, h0: 40, h1: 70, depth: 0.5 });
    const top = spur(ctx, 600, 1060, 640, 1420, 5);
    castle(ctx, 600, top, 0.9, { glow: 0.6, xray: clamp((t - S.heartT + 0.3) / 0.6) });
    forest(ctx, 1300, 8, { n: 22, h0: 90, h1: 150, depth: 0.15 });
    groundV2(ctx, 1420, { c0: '#9AA070', c1: '#6E8048', c2: '#44562C', seed: 10 });
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.heartT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) { if (t < S.finishedQT) label(ctx, 'A STEEL HEART', 540, 360, { t, t0: S.heartT, size: 54 }); else label(ctx, 'FINISH IT OR NOT?', 540, 360, { t, t0: S.finishedQT, size: 54, red: true }); }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = {};
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [11.5, 48.5, 34], to: [10.9, 47.2, 150],
        light: [{ text: 'Adriatic Sea', lon: 13.6, lat: 44.6, at: s.t0 + 0.2, size: 38, spacing: 1, zmin: 100 }, { text: 'Mediterranean Sea', lon: 8.0, lat: 41.0, at: s.t0 + 0.2, size: 38, spacing: 1, zmax: 90 }, { text: 'A L P S', lon: 13.3, lat: 46.4, at: wt(1, 'alps') - 0.2, size: 40, spacing: 4, zmin: 60 }],
        big: [{ text: 'GERMANY', lon: 10.4, lat: 50.6, at: s.t0 + 0.1, size: 70, spacing: 12, zmax: 120 }, { text: 'BAVARIA', lon: 12.2, lat: 48.7, at: wt(1, 'gorge') - 0.2, size: 50, spacing: 6 }, { text: 'AUSTRIA', lon: 13.1, lat: 47.75, at: wt(1, 'fssen') - 0.2, size: 44, spacing: 6 }],
        site: { lon: 10.7498, lat: 47.5576, name: 'NEUSCHWANSTEIN', at: wt(1, 'neuschwanstein') - 0.1, dx: 0, dy: 230, size: 46 } });
    },
    draw(ctx, t) {
      ctx.imageSmoothingQuality = 'high';
      let n = S.shots.findIndex((x) => t >= x.t0 && t < x.t1); if (n < 0) n = S.shots.length - 1;
      const s = S.shots[n];
      const scene = (cx, m, tt) => {
        const q = S.shots[m], c = LOOK[q.name] || {}, lt = tt - q.t0, d = q.t1 - q.t0, u = clamp(lt / d);
        NOW.shot = q.name; NOW.mood = c.mood || 'day'; NOW.labels = []; NOW.labelY = c.labelY || 335; const md = mood();
        L.ENV.cast = c.cast ?? (NOW.mood === 'storm' ? 0.12 : 0.24); L.ENV.dir = c.dir || (md.sun && md.sun[0] > 540 ? -1 : 1);
        const A = (ANG[q.name] || []).filter((a) => tt >= a[0]).pop();
        cx.save(); PUNCH.base = cx.getTransform(); PUNCH.on = false; PUNCH.used = [];
        if (A) { const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (tt - ta)), fx0 = typeof fxa === 'function' ? fxa(tt) : fxa, fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0)); cx.translate(540, 1000); cx.scale(z, z); cx.translate(-fx, -fy); }
        else if (q.name !== 'map' && c.cam !== false) { const z = 1.025 + 0.055 * u, dir = m % 2 ? -1 : 1; cx.translate(540 + dir * 540 * (z - 1) * 0.7 * (1 - 2 * u), 1000); cx.scale(z, z); cx.translate(-540, -1000); } // the camera always travels a little
        SH[q.name](cx, tt, lt, d);
        if (q.name !== 'map') { if (c.fg) c.fg(cx, tt, lt); if (c.motes !== false) L.motes(cx, tt, 26, NOW.mood === 'storm' ? '200,220,255' : '255,236,190', 0.4, m + 3); if (md.wash) L.wash(cx, ...md.wash); }
        cx.restore(); if (tt < S.endCard) flushLabels(cx);
      };
      const k = n > 0 ? (t - s.t0 + 1 / 60) / 0.3 : 1, kind = s.name === 'map' ? 'zoom' : (LOOK[s.name] || {}).cut || ['left', 'zoom', 'left', 'up'][n % 4];
      if (k < 1) L.moveCut(ctx, k, kind, (x) => scene(x, n - 1, s.t0 - 0.02), (x) => scene(x, n, t)); else scene(ctx, n, t);
      L.finish(ctx, s.name === 'map' ? { relief: 0.25, bloom: 0 } : {});
      if (t >= S.endCard) { L.pill(ctx, 'HOW IT WAS BUILT', 540, 820, t, S.endCard, { size: 76, red: true }); L.pill(ctx, 'next: Panama Canal', 540, 970, t, S.endCard + 0.45, { size: 50, rot: 0.02 }); }
      title(ctx, t); subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
