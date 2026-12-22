// THE FILM — Ep 22 "How the Terracotta Army was built" (2D, Stil v3). One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => globalThis.L.K(ctx, Object.assign({ s: KS, out: 'china', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // Ep 22 TERRACOTTA ARMY — Stil v3 parts
  // ======================================================================================
  const CLAY_RAW = '#9C765A', CLAY_F = '#A8988A', EARTH = '#B99B6E', EARTH_D = '#8C7050', LOESS = '#CDB487';
  const PAINT = { robe: '#B8402E', trous: '#4F7A4A', armor: '#3A302C', face: '#EDBFA6', hair: '#2A2220', shoe: '#3A2E2A', scarf: '#6A4A8A', cuff: '#3E6A9A', rivet: '#E07A62', plinth: null };
  const ROBES = ['#B8402E', '#4F7A4A', '#6A4A8A', '#3E6A9A', '#C4782E'];
  const TROUS = ['#4F7A4A', '#3E6A9A', '#B8402E', '#6A4A8A', '#7A8A4A'];
  // a terracotta warrior standing on its plinth; ground at (x, yb); about 470 units tall at s = 1 (~1.85 m next to a 1.7 m worker at 0.95)
  // o.parts: {plinth, legs, skirt, torso, arms, head} 0..1 (legs grow upward), o.raw: wet clay, o.paint 0..1 or o.pk(part), o.seed: face,
  // o.coils: cut-away torso built from clay coils (0..6), o.hollow 0..1 shows the empty inside, o.det: {beard, hair, ears} 0..1, o.weapon: 'spear', o.wk 0..1
  function warrior(ctx, x, yb, s, o = {}) {
    const P = o.parts || {}, has = (k) => (P[k] === undefined ? 1 : P[k]);
    const sd = o.seed || 0, base = o.raw ? CLAY_RAW : CLAY_F;
    const pal = Object.assign({}, PAINT, { robe: ROBES[sd % ROBES.length], trous: TROUS[(sd + 2) % TROUS.length] }, o.pal || {});
    const pk = (part) => (o.pk ? o.pk(part) : o.paint || 0);
    const C = (part) => { const k = pk(part); return k > 0 && pal[part] ? T2.mix(base, pal[part], clamp(k)) : base; };
    const det = Object.assign({ beard: 1, hair: 1, ears: 1 }, o.det || {});
    ctx.save(); ctx.translate(x, yb); ctx.scale((o.flip ? -1 : 1) * s, s);
    if (o.shadow !== false) T2.cast(ctx, 0, 0, 92, 30, 0.32);
    if (has('plinth')) { T2.roundPoly(ctx, [[-68, -26], [68, -26], [68, 0], [-68, 0]], 4, 3); ctx.fillStyle = T2.litGrad(ctx, -68, -26, 136, 26, base); ctx.fill(); T2.stroke(ctx, 5); }
    // legs: solid clay pillars, wrapped shins (puttees), square-toed shoes
    const lg = has('legs');
    if (lg > 0) for (const sx of [-1, 1]) {
      const lh = 148 * lg, lx = sx * 28;
      T2.roundPoly(ctx, [[lx - 17, -40], [lx + 17, -40], [lx + 16, -40 - lh], [lx - 16, -40 - lh]], 6, 4 + sx); ctx.fillStyle = T2.litGrad(ctx, lx - 17, -40 - lh, 34, lh, C('trous')); ctx.fill(); T2.stroke(ctx, 5);
      ctx.save(); ctx.globalAlpha = 0.3; for (let yy = -52; yy > -40 - Math.min(lh, 90); yy -= 13) ln(ctx, [[lx - 15, yy], [lx + 15, yy - 6]], 2.5, T2.lo(C('trous'), 0.6)); ctx.restore();
      T2.roundPoly(ctx, [[lx - 22 + sx * 2, -26], [lx + 22 + sx * 6, -26], [lx + 24 + sx * 6, -40], [lx - 20, -44]], 5, 7 + sx); ctx.fillStyle = T2.litGrad(ctx, lx - 22, -44, 46, 18, C('shoe')); ctx.fill(); T2.stroke(ctx, 4);
    }
    // robe hem (skirt) over the knees
    if (has('skirt') > 0) {
      ctx.save(); ctx.globalAlpha = has('skirt');
      T2.roundPoly(ctx, [[-60, -178], [60, -178], [52, -256], [-52, -256]], 10, 9); ctx.fillStyle = T2.litGrad(ctx, -60, -256, 120, 78, C('robe')); ctx.fill(); T2.stroke(ctx, 5);
      ctx.globalAlpha *= 0.3; for (const fx of [-30, -8, 16, 38]) ln(ctx, [[fx * 0.9, -248], [fx * 1.1, -184]], 3, T2.lo(C('robe'), 0.6)); ctx.restore();
    }
    // torso: armour vest over the robe, or the cut-away coil build
    const coilH = 17, tTop = -350;
    const torsoPath = (k) => { k.moveTo(-52, -250); k.lineTo(52, -250); k.quadraticCurveTo(58, -300, 50, -336); k.quadraticCurveTo(40, -354, 0, -354); k.quadraticCurveTo(-40, -354, -50, -336); k.quadraticCurveTo(-58, -300, -52, -250); k.closePath(); };
    if (o.coils !== undefined) {
      const n = Math.min(6, o.coils);
      ctx.save(); ctx.beginPath(); torsoPath(ctx); ctx.clip();
      for (let i = 0; i < Math.floor(n); i++) { const y = -250 - (i + 1) * coilH; T2.roundPoly(ctx, [[-62, y], [62, y], [62, y + coilH], [-62, y + coilH]], 8, i + 2); ctx.fillStyle = T2.litGrad(ctx, -62, y, 124, coilH, CLAY_RAW, { k1: 0.4, k2: 0.45 }); ctx.fill(); T2.stroke(ctx, 3); }
      const fr = n - Math.floor(n); if (fr > 0 && n < 6) { const y = -250 - (Math.floor(n) + 1) * coilH; ctx.save(); ctx.translate(0, -(1 - fr) * 60); ctx.globalAlpha = fr; T2.roundPoly(ctx, [[-62, y], [62, y], [62, y + coilH], [-62, y + coilH]], 8, 9); ctx.fillStyle = CLAY_RAW; ctx.fill(); T2.stroke(ctx, 3); ctx.restore(); }
      if (o.hollow > 0) { ctx.globalAlpha = clamp(o.hollow); const hTop = -250 - Math.floor(n) * coilH; T2.roundPoly(ctx, [[-36, -254], [36, -254], [36, hTop + 4], [-36, hTop + 4]], 10, 5); ctx.fillStyle = T2.vGrad(ctx, hTop, -250, [[0, '#2A1C14'], [1, '#4A3426']]); ctx.fill(); T2.stroke(ctx, 3, '#2A1C14'); }
      ctx.restore();
      ctx.save(); ctx.setLineDash([12, 10]); ctx.beginPath(); torsoPath(ctx); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke(); ctx.restore();
    } else if (has('torso') > 0) {
      ctx.save(); ctx.globalAlpha = has('torso');
      ctx.beginPath(); torsoPath(ctx); ctx.fillStyle = T2.litGrad(ctx, -58, -354, 116, 104, C('robe')); ctx.fill(); T2.stroke(ctx, 5);
      // armour: rows of small lacquered plates with rivets
      const vest = [[-44, -258], [44, -258], [47, -326], [24, -340], [-24, -340], [-47, -326]];
      T2.roundPoly(ctx, vest, 8, 11); ctx.fillStyle = T2.litGrad(ctx, -47, -340, 94, 82, C('armor')); ctx.fill(); T2.stroke(ctx, 4);
      ctx.save(); T2.roundPoly(ctx, vest, 8, 11); ctx.clip(); ctx.globalAlpha = 0.55;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const px = -44 + c * 16 + (r % 2) * 8, py = -336 + r * 13; ctx.strokeStyle = T2.lo(C('armor'), 0.5); ctx.lineWidth = 2; ctx.strokeRect(px, py, 14, 11); ell(ctx, px + 7, py + 3, 1.8, 1.8, pk('armor') > 0.5 ? PAINT.rivet : T2.hi(base, 0.4)); }
      ctx.restore();
      ctx.restore();
    }
    // arms: one fist at the waist (holds the spear), one hanging; wide sleeves with coloured cuffs
    if (has('arms') > 0) {
      ctx.save(); ctx.globalAlpha = has('arms');
      const arm = (pts, hand) => { ln(ctx, pts, 36, OL); ln(ctx, pts, 27, C('robe')); ctx.save(); ctx.globalAlpha *= 0.35; ln(ctx, pts.map(([a, b]) => [a + 4, b + 5]), 9, T2.lo(C('robe'), 0.6)); ctx.restore();
        const [ex, ey] = pts[pts.length - 1]; ell(ctx, ex, ey, 16, 12, C('cuff'), 4); ell(ctx, hand[0], hand[1], 13, 12, C('face'), 4); };
      arm([[-50, -336], [-72, -288], [-44, -258]], [-36, -250]);
      arm([[50, -336], [66, -286], [62, -244]], [62, -230]);
      ctx.restore();
    }
    if (o.weapon === 'spear' && (o.wk === undefined || o.wk > 0)) {
      const dy = -(1 - (o.wk === undefined ? 1 : clamp(o.wk))) * 260;
      ctx.save(); ctx.translate(0, dy); ln(ctx, [[-36, -40], [-36, -610]], 14, OL); ln(ctx, [[-36, -40], [-36, -610]], 8, '#7A5230');
      poly(ctx, [[-36, -660], [-48, -612], [-24, -612]], '#B8863A', 4); ln(ctx, [[-44, -604], [-28, -604]], 6, '#8E6A2A'); ctx.restore();
      ell(ctx, -36, -250, 13, 12, C('face'), 4); // fist closes over the shaft
    }
    // head
    if (has('head') > 0) {
      ctx.save(); ctx.globalAlpha = has('head');
      ell(ctx, 0, -358, 30, 11, C('scarf'), 4);
      head(ctx, 0, -404, 1, { C, det, seed: sd, pk, base, bald: o.bald });
      ctx.restore();
    }
    if (o.front) o.front(ctx);
    ctx.restore();
  }
  // a warrior's head, face centre (x, y): every seed gets its own face (brows, moustache, beard, face width)
  function head(ctx, x, y, s, o) {
    const sd = o.seed || 0, det = o.det || { beard: 1, hair: 1, ears: 1 }, C = o.C, pk = o.pk || (() => 0);
    const fw = 38 + 6 * hash(sd, 1), fh = 48;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (det.ears > 0) for (const sx of [-1, 1]) { ctx.save(); ctx.globalAlpha *= clamp(det.ears); ell(ctx, sx * (fw + 2), 2, 9, 14, C('face'), 4); ctx.restore(); }
    ell(ctx, 0, 0, fw, fh, null, 0); ctx.fillStyle = T2.litGrad(ctx, -fw, -fh, fw * 2, fh * 2, C('face'), { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    // hair: cap with a side topknot (Qin infantry style), combed lines
    if (!o.bald && det.hair > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(det.hair);
      ctx.beginPath(); ctx.ellipse(0, 0, fw + 2, fh + 2, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.quadraticCurveTo(fw * 0.6, -fh * 0.55, 0, -fh * 0.62); ctx.quadraticCurveTo(-fw * 0.6, -fh * 0.55, -fw - 2, -6); ctx.closePath();
      ctx.fillStyle = T2.litGrad(ctx, -fw, -fh, fw * 2, fh, C('hair')); ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.4; for (let i = -3; i <= 3; i++) ln(ctx, [[i * 9, -fh * 0.62], [i * 13, -fh + 4]], 2, T2.hi(C('hair'), 0.4)); ctx.restore();
      const kx = (hash(sd, 2) > 0.5 ? 1 : -1) * fw * 0.5; ell(ctx, kx, -fh - 10, 17, 14, C('hair'), 4.5); ln(ctx, [[kx - 14, -fh - 2], [kx + 14, -fh - 2]], 5, pk('hair') > 0.5 ? '#B8402E' : T2.lo(C('hair'), 0.3));
      ctx.restore();
    }
    // face: statue eyes (no white highlight until painted), brows, nose, moustache, mouth, optional goatee
    const ba = (hash(sd, 3) - 0.5) * 0.5, ink = pk('face') > 0.5 ? '#2A1E1A' : T2.lo(C('face'), 0.7);
    for (const sx of [-1, 1]) {
      ln(ctx, [[sx * 8, -16 + sx * ba * 4], [sx * 26, -18 - sx * ba * 6]], 4, ink);
      ctx.beginPath(); ctx.moveTo(sx * 9, -6); ctx.quadraticCurveTo(sx * 17, -12, sx * 25, -6); ctx.quadraticCurveTo(sx * 17, -2, sx * 9, -6); ctx.fillStyle = pk('face') > 0.5 ? '#FFFFFF' : T2.lo(C('face'), 0.25); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = ink; ctx.stroke();
      ell(ctx, sx * 17 + 1, -6, 3, 3, ink);
    }
    ln(ctx, [[1, -8], [5, 10], [-3, 13]], 3, ink);
    const mt = Math.floor(hash(sd, 4) * 3);
    if (mt === 0) { for (const sx of [-1, 1]) ln(ctx, [[sx * 2, 21], [sx * 14, 20], [sx * 22, 12]], 4.5, ink); }
    else if (mt === 1) { for (const sx of [-1, 1]) ln(ctx, [[sx * 2, 21], [sx * 15, 23], [sx * 20, 30]], 4.5, ink); }
    else ln(ctx, [[-13, 21], [13, 21]], 5, ink);
    ln(ctx, [[-7, 31], [7, 31]], 3, ink);
    if ((hash(sd, 5) > 0.45 || o.forceBeard) && det.beard > 0) { ctx.save(); ctx.globalAlpha *= clamp(det.beard); poly(ctx, [[-8, 38], [8, 38], [2, 54], [-2, 54]], C('hair'), 3); ctx.restore(); }
    ctx.restore();
  }
  const HEADC = (o = {}) => { const base = o.raw ? CLAY_RAW : CLAY_F; return (part) => (o.paint && PAINT[part] ? T2.mix(base, PAINT[part], o.paint) : base); };

  // rammed earth: layered tan with thin dark seams
  function rammed(ctx, pts, seed = 1, col = EARTH) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    poly(ctx, pts, T2.litGrad(ctx, x0, y0, x1 - x0, y1 - y0, col, { k1: 0.2, k2: 0.3 }), 4);
    ctx.save(); poly(ctx, pts, null, 0); ctx.clip(); ctx.globalAlpha = 0.22; for (let y = y0 + 8; y < y1; y += Math.max(6, (y1 - y0) / 14)) ln(ctx, [[x0, y + (hash(seed, y | 0) - 0.5) * 3], [x1, y]], 2, EARTH_D); ctx.restore();
  }
  // the excavated pit seen along its corridors: rows of warriors between earth walls
  function pitView(ctx, t, o = {}) {
    light({ haze: '#E8DCC8' });
    daySky(ctx, t, { top: '#86B4DA', mid: '#C2DAEC', bot: '#F2E6CE', seed: 21, n: 3, y0: 230 });
    T2.range(ctx, 22, 560, 50, '#9AA6A2', { depth: 0.75, lw: 2 });
    T2.range(ctx, 23, 590, 30, '#A8A68A', { depth: 0.55, lw: 2 });
    const VY = 650, GY = 1500, fy = (f) => VY + (GY - VY) * f;
    // field edge + far wall of the pit
    ctx.fillStyle = T2.vGrad(ctx, 600, 640, [[0, '#B9B27A'], [1, '#A89A62']]); ctx.fillRect(-200, 600, 1480, 40);
    rammed(ctx, [[-200, 636], [1280, 636], [1280, fy(0.1) + 2], [-200, fy(0.1) + 2]], 5, '#AD9068');
    // floor: brick paving converging to the far wall
    ctx.fillStyle = T2.vGrad(ctx, fy(0.1), H, [[0, '#A88E6A'], [1, '#8E7454']]); ctx.fillRect(-200, fy(0.1), 1480, H - fy(0.1));
    L.texFloor(ctx, 'stone', fy(0.1), H + 60, 0.9); ctx.save(); ctx.globalAlpha = 0.18; for (let c = -2000; c <= 2000; c += 90) ln(ctx, [[540 + c * 0.1, fy(0.1)], [540 + c * 1.4, fy(1.4)]], 2, '#4A3626'); let f = 0.1; while (f < 1.4) { ln(ctx, [[-200, fy(f)], [1280, fy(f)]], 2, '#4A3626'); f *= 1.13; } ctx.restore();
    const rows = [0.1, 0.13, 0.165, 0.21, 0.265, 0.335, 0.42, 0.53, 0.67, 0.84, 1.06, 1.35];
    const WALLS = [-880, -300, 300, 880], WW = 170, WH = 300, FILES = [-700, -470, -125, 125, 470, 700];
    const wallSeg = (off, fa, fb) => {
      const L = (f) => 540 + (off - WW / 2) * f, R = (f) => 540 + (off + WW / 2) * f, fl = (f) => fy(f), tp = (f) => fy(f) - WH * f;
      const side = off < 0 ? [[R(fa), tp(fa)], [R(fb), tp(fb)], [R(fb), fl(fb)], [R(fa), fl(fa)]] : [[L(fa), tp(fa)], [L(fb), tp(fb)], [L(fb), fl(fb)], [L(fa), fl(fa)]];
      rammed(ctx, side, off + fa * 100, '#9C7C58');
      poly(ctx, [[L(fa), tp(fa)], [R(fa), tp(fa)], [R(fb), tp(fb)], [L(fb), tp(fb)]], T2.hi('#B8996C', 0.2), 4);
    };
    for (let i = 0; i < rows.length - 1; i++) {
      const f = rows[i];
      if (o.ghost !== false) for (let c = 0; c < FILES.length; c++) {
        const s = 0.78 * f, x = 540 + FILES[c] * f;
        if (x - 72 * s < 6 || x + 72 * s > 1074) continue;
        const sd = i * 7 + c * 3 + 1, hi2 = o.high && o.high(i, c);
        warrior(ctx, x, fy(f), s, { seed: sd, shadow: f > 0.3 });
        if (hi2) { ctx.save(); ctx.globalAlpha = hi2; ctx.beginPath(); ctx.arc(x, fy(f) - 404 * s, 64 * s, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = '#FFD23F'; ctx.stroke(); ctx.restore(); }
      }
      for (const off of WALLS) wallSeg(off, f, rows[i + 1]);
    }
    return { fy, VY, GY };
  }
  // workshop yard: timber frame with plaster panels, tiled roof edge, packed-earth floor, props
  function shed(ctx, t, o = {}) {
    light({ haze: '#E6D8C4', warm: '#FFE2B0' });
    const FY = o.floor || 1180;
    ctx.fillStyle = T2.vGrad(ctx, 0, FY, [[0, '#D9C6A4'], [1, '#C4AE88']]); ctx.fillRect(0, 0, W, FY);
    // plaster panels between posts
    for (let i = 0; i < 6; i++) { const x0 = -60 + i * 240; ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#E8D9BC'; ctx.fillRect(x0 + 30, 420, 180, FY - 470); ctx.restore(); }
    for (let i = 0; i < 7; i++) { const x = -60 + i * 240; T2.roundPoly(ctx, [[x - 20, 340], [x + 20, 340], [x + 20, FY], [x - 20, FY]], 6, i); ctx.fillStyle = T2.litGrad(ctx, x - 20, 340, 40, FY - 340, OAK); ctx.fill(); T2.stroke(ctx, 5); }
    // a window opening with the sky + a kiln's smoke outside
    if (o.window !== false) { const wx = o.wx || 560; rect(ctx, wx - 120, 520, 240, 230, '#BFD8EA', 6, 6); ctx.save(); ctx.beginPath(); ctx.rect(wx - 117, 523, 234, 224); ctx.clip(); T2.range(ctx, 31, 700, 30, '#9AA6A2', { depth: 0.6, x0: wx - 140, x1: wx + 140 }); smoke(ctx, wx + 40, 740, t, 3, { s: 0.5, n: 5, a: 0.4 }); ctx.restore(); ln(ctx, [[wx, 523], [wx, 747]], 6, OAK_D); ln(ctx, [[wx - 117, 635], [wx + 117, 635]], 6, OAK_D); }
    // roof beam + grey tiles along the top
    rect(ctx, -40, 320, 1160, 34, OAK_D, 6, 4);
    for (let i = 0; i < 24; i++) { const x = -40 + i * 50; T2.roundPoly(ctx, [[x, 250], [x + 48, 250], [x + 48, 324], [x, 324]], 10, i); ctx.fillStyle = T2.litGrad(ctx, x, 250, 48, 74, '#6E6A66'); ctx.fill(); T2.stroke(ctx, 4); }
    // floor
    ctx.fillStyle = T2.vGrad(ctx, FY, H, [[0, '#B89E78'], [1, '#9A805C']]); ctx.fillRect(-200, FY, 1480, H - FY + 20); ln(ctx, [[-200, FY], [1280, FY]], 6, OL);
    for (let i = 0; i < 18; i++) T2.pebble(ctx, hash(51, i) * 1080, FY + 40 + hash(52, i) * 600, 5 + 7 * hash(53, i), 60 + i, '#A89070');
    if (o.props !== false) { claypile(ctx, 120, FY + 40, 0.9); jar(ctx, 980, FY + 60, 0.8); }
  }
  function claypile(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 90, 20, 0.3); T2.smooth(ctx, T2.wobble([[-90, 0], [-60, -50], [-10, -72], [40, -58], [90, 0]], 6, 3, 14)); ctx.fillStyle = T2.litGrad(ctx, -90, -72, 180, 72, CLAY_RAW); ctx.fill(); T2.stroke(ctx, 5); ctx.restore(); }
  function jar(ctx, x, y, s = 1, col = '#8E5A3A') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); T2.cast(ctx, 0, 0, 60, 16, 0.3); T2.smooth(ctx, [[-30, 0], [-58, -60], [-46, -120], [-26, -136], [26, -136], [46, -120], [58, -60], [30, 0]]); ctx.fillStyle = T2.litGrad(ctx, -58, -136, 116, 136, col); ctx.fill(); T2.stroke(ctx, 5); rect(ctx, -30, -150, 60, 16, T2.lo(col, 0.2), 4, 4); ctx.restore(); }
  // red chalk arrow on the floor/board
  function rArrow(ctx, x0, y0, x1, y1, p, w = 12) { if (p <= 0) return; const x = lerp(x0, x1, clamp(p)), y = lerp(y0, y1, clamp(p)); ln(ctx, [[x0, y0], [x, y]], w + 6, OL); ln(ctx, [[x0, y0], [x, y]], w, '#C8372D'); if (p >= 1) { const a = Math.atan2(y1 - y0, x1 - x0); poly(ctx, [[x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26], [x1 + Math.cos(a + 2.3) * 26, y1 + Math.sin(a + 2.3) * 26], [x1 + Math.cos(a - 2.3) * 26, y1 + Math.sin(a - 2.3) * 26]], '#C8372D', 5); } }
  // a cross-section through the pit: ground surface GS, four corridors between rammed-earth walls, floor FL
  const GS = 780, FL = 1190, WALLX = [-35, 235, 505, 775, 1045], WTOP = FL - 236;
  function section(ctx, t, o = {}) {
    light({ haze: '#E8DCC8' });
    daySky(ctx, t, { top: '#86B4DA', mid: '#C2DAEC', bot: '#F2E6CE', seed: 31, n: 2, y0: 300 });
    T2.range(ctx, 32, GS - 60, 40, '#9AA6A2', { depth: 0.7, lw: 2 });
    // earth body with strata
    ctx.fillStyle = T2.vGrad(ctx, GS, H, [[0, LOESS], [0.4, EARTH], [1, '#8C7454']]); ctx.fillRect(-200, GS, 1480, H - GS + 20);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 10; i++) { const y = GS + 40 + i * 110; ctx.beginPath(); for (let x = -200; x <= 1280; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 8); ctx.lineWidth = 3; ctx.strokeStyle = EARTH_D; ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 26; i++) T2.pebble(ctx, hash(61, i) * 1080, FL + 60 + hash(62, i) * 640, 5 + 8 * hash(63, i), 70 + i, '#9A8462');
    // surface: field strip
    const fill = o.fill || 0; // 0 = open pit, 1 = filled with earth (forgotten)
    const pitL = -200, pitR = 1280;
    // the open pit: back wall (shadowed earth)
    if (fill < 1) { rammed(ctx, [[pitL, GS], [pitR, GS], [pitR, FL], [pitL, FL]], 7, '#8E7356'); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#2A1E18'; ctx.fillRect(pitL, GS, pitR - pitL, FL - GS); ctx.restore(); }
    // floor bricks
    const bk = o.bricks === undefined ? 1 : o.bricks;
    rect(ctx, -200, FL, 1480, 22, '#7A5E44', 4);
    if (bk > 0) for (let x = -40; x < -40 + 1180 * bk; x += 46) rect(ctx, x, FL, 44, 22, T2.mix('#9A5A3E', '#B8704E', hash(71, x)), 3, 2);
    // warriors in the corridors (two per corridor, seen head-on)
    for (let c = 0; c < 4; c++) { const cx = (WALLX[c] + WALLX[c + 1]) / 2; for (const dx of [-46, 46]) {
      const tilt = o.broken ? (hash(c, dx) - 0.5) * 0.5 : 0;
      ctx.save(); ctx.translate(cx + dx, FL); ctx.rotate(tilt); warrior(ctx, 0, 0, 0.42, { seed: c * 5 + (dx > 0 ? 2 : 0) + 3, weapon: o.spears ? 'spear' : null, paint: o.paint || 0 }); ctx.restore(); } }
    // partition walls (rammed earth)
    for (const x of WALLX) rammed(ctx, [[x - 35, WTOP], [x + 35, WTOP], [x + 35, FL], [x - 35, FL]], x, '#B49470');
    // roof: beams on the wall tops, reed mats, then earth up to (and above) the surface
    const beams = o.beams || [];
    beams.forEach((k, i) => { if (k <= 0) return; const y = lerp(WTOP - 420, WTOP - 26, eo(k)); const x0 = -200 + i * 300; ctx.save(); ctx.translate(0, 0);
      for (let j = 0; j < 3; j++) { const bx = x0 + j * 100; T2.roundPoly(ctx, [[bx, y], [bx + 96, y], [bx + 96, y + 26], [bx, y + 26]], 8, i * 3 + j); ctx.fillStyle = T2.litGrad(ctx, bx, y, 96, 26, OAK); ctx.fill(); T2.stroke(ctx, 4); ell(ctx, bx + 48, y + 13, 7, 7, OAK_D); }
      ctx.restore(); });
    if (o.mats > 0) { const y = WTOP - 26, x1 = lerp(-200, 1280, eo(o.mats)); ctx.save(); ctx.beginPath(); ctx.rect(-200, y - 22, x1 + 200, 24); ctx.clip(); rect(ctx, -200, y - 20, 1480, 20, '#D8BE6A', 4); ctx.globalAlpha = 0.5; for (let x = -200; x < 1280; x += 14) ln(ctx, [[x, y - 18], [x + 8, y - 2]], 3, '#9A7E30'); ctx.restore(); }
    if (o.earth > 0) { const top = lerp(WTOP - 46, GS - 50, eo(o.earth)); rammed(ctx, [[-200, WTOP - 46], [1280, WTOP - 46], [1280, top + 20], [800, top], [300, top + 6], [-200, top + 24]], 9, LOESS); }
    if (fill > 0) { ctx.save(); ctx.globalAlpha = fill; rammed(ctx, [[-200, GS], [1280, GS], [1280, FL - 1], [-200, FL - 1]], 13, EARTH); ctx.restore(); }
    // ground surface line + grass
    if (!o.mound) { ctx.fillStyle = '#A8A060'; ctx.fillRect(-200, GS - 10, 1480, 14); ln(ctx, [[-200, GS - 10], [1280, GS - 10]], 5, OL); for (let i = 0; i < 40; i++) T2.tuft(ctx, hash(81, i) * 1100, GS - 8, 0.6 + 0.4 * hash(82, i), 90 + i); }
  }
  // kiln in cross-section: brick dome, fire under the floor, chimney
  function kiln(ctx, cx, yb, glow, t) {
    const R = 330;
    T2.cast(ctx, cx, yb, R + 60, 40, 0.3);
    rect(ctx, cx + 120, yb - 560, 64, 200, '#9A5636', 5, 4); smoke(ctx, cx + 152, yb - 570, t, 7, { s: 0.7, n: 6, a: 0.5 });
    ctx.save(); ctx.beginPath(); ctx.arc(cx, yb - 120, R + 50, Math.PI, 0); ctx.lineTo(cx + R + 50, yb); ctx.lineTo(cx - R - 50, yb); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, cx - R - 50, yb - R - 170, 2 * R + 100, R + 170, '#A8603E'); ctx.fill(); T2.stroke(ctx, 6); ctx.clip();
    ctx.globalAlpha = 0.35; for (let r = 0; r < 14; r++) { const y = yb - 20 - r * 34; ln(ctx, [[cx - R - 60, y], [cx + R + 60, y]], 3, '#5A2E1E'); for (let x = cx - R - 60 + (r % 2) * 30; x < cx + R + 60; x += 60) ln(ctx, [[x, y], [x, y - 34]], 3, '#5A2E1E'); } ctx.restore();
    // chamber (cut open)
    ctx.save(); ctx.beginPath(); ctx.arc(cx, yb - 120, R - 10, Math.PI, 0); ctx.lineTo(cx + R - 10, yb - 120); ctx.closePath(); ctx.lineTo(cx - R + 10, yb - 120); ctx.closePath();
    const g = ctx.createRadialGradient(cx, yb - 200, 20, cx, yb - 200, R); g.addColorStop(0, T2.mix('#3A2A22', '#FFB060', glow)); g.addColorStop(1, T2.mix('#20140E', '#C24A1E', glow)); ctx.fillStyle = g; ctx.fill(); T2.stroke(ctx, 5); ctx.restore();
    rect(ctx, cx - R + 10, yb - 120, 2 * R - 20, 20, '#7A4A32', 5);
    // fire box under the floor
    rect(ctx, cx - 160, yb - 100, 320, 100, '#1E1410', 5, 8);
    fire(ctx, cx - 60, yb - 4, 0.55, t, 0.5 + glow); fire(ctx, cx + 60, yb - 4, 0.5, t + 0.4, 0.5 + glow);
  }
  function thermo(ctx, x, y, h, k) {
    rect(ctx, x - 26, y - h, 52, h, '#F4EEE2', 6, 26); ell(ctx, x, y + 10, 44, 44, '#C8372D', 6);
    const fh = (h - 40) * clamp(k); rect(ctx, x - 12, y - 20 - fh, 24, fh + 30, '#C8372D', 0, 12);
    ctx.save(); ctx.globalAlpha = 0.5; for (let i = 1; i < 6; i++) ln(ctx, [[x + 26, y - 20 - i * (h - 40) / 6], [x + 44, y - 20 - i * (h - 40) / 6]], 4, OL); ctx.restore();
  }
  function counter(ctx, text, x, y, size, col = '#FFFFFF') { bigText(ctx, text, x, y, size, col); }
  // a little bronze arrowhead bundle on a table
  function bundle(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 9; i++) { const dx = -40 + (i % 5) * 20 + (i > 4 ? 10 : 0), dy = i > 4 ? -18 : 0; ln(ctx, [[dx, dy], [dx + 70, dy - 6]], 8, OL); ln(ctx, [[dx, dy], [dx + 70, dy - 6]], 4, '#8E6A3A'); poly(ctx, [[dx + 70, dy - 12], [dx + 92, dy - 7], [dx + 70, dy]], '#C99A44', 3); } rect(ctx, 0, -24, 14, 30, '#C49A5C', 3, 3); ctx.restore(); }
  function pot(ctx, x, y, s = 1) { jar(ctx, x, y, s, CLAY_RAW); ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 5; i++) ln(ctx, [[x - 50 * s, y - (25 + i * 22) * s], [x + 50 * s, y - (25 + i * 22) * s]], 3, '#5A3A26'); ctx.restore(); }
  function stopwatch(ctx, x, y, r, k, txt) { ell(ctx, x, y, r, r, '#F4EEE2', 7); rect(ctx, x - 14, y - r - 26, 28, 22, '#6C7078', 5, 4); ln(ctx, [[x, y], [x + Math.sin(k * Math.PI * 2) * r * 0.75, y - Math.cos(k * Math.PI * 2) * r * 0.75]], 8, '#C8372D'); ell(ctx, x, y, 8, 8, OL); if (txt) { ctx.save(); ctx.font = `800 ${r * 0.42}px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = OL; ctx.fillText(txt, x, y + r * 0.6); ctx.restore(); } }

  // ======================= the scenes =======================
  const HOOKTXT = '8,000 SOLDIERS. NO TWINS.';
  const PW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: ['#5F7390', '#7D5A3C', '#8C6B47', '#6B7F5A', '#9A5A3E', '#5A6A7A'][(o.i || 0) % 6] }, o));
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
    hook: { mood: 'gold' }, map: {}, line: { mood: 'lamp', fg: (c, t) => bench(c, t) }, legs: { mood: 'lamp' }, torso: { mood: 'lamp' }, heads: { mood: 'lamp', fg: (c, t) => bench(c, t, 1) }, mark: { mood: 'lamp', fg: (c, t) => bench(c, t) }, kiln: { mood: 'lamp', fg: (c) => { L.logPile(c, 400, 1850, 40); L.crate(c, 860, 1860, 180, 130, 3); } }, weapons: { mood: 'lamp', fg: (c) => { L.crate(c, 60, 1850, 200, 140, 4); bundle(c, 110, 1700, 1.1); L.barrel(c, 380, 1850, 110, 150); } }, pit: { mood: 'day' }, roof: { mood: 'gold' }, found: { mood: 'fresh', labelY: 465 }, paint: { mood: 'lamp', fg: (c, t) => bench(c, t, 1) }, end: { mood: 'dusk' },
  };
  const HD = (raw) => HEADC({ raw });
  function bench(ctx, t, few) { jar(ctx, 60, 1840, 1.25); head(ctx, 215, 1800, 1.05, { C: HD(true), seed: 6 }); claypile(ctx, 960, 1860, 1.35); if (!few) { pot(ctx, 800, 1845, 0.9); head(ctx, 330, 1830, 0.9, { C: HD(false), seed: 12 }); } }
  const rammed0 = rammed; rammed = function (ctx, pts, seed, col) { rammed0(ctx, pts, seed, col); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(-240, Math.min(...xs)), x1 = Math.min(1320, Math.max(...xs)), y0 = Math.min(...ys), y1 = Math.min(H + 40, Math.max(...ys)); if (x1 - x0 < 16 || y1 - y0 < 30) return; clipTex(ctx, ptsPath(ctx, pts), [x0, y0, x1 - x0, y1 - y0], 'dirt', 0.8, 1); };
  // the workshop as one real room: plaster, thick posts, rafters, shelves with heads and jars, oil lamps, sun through the window
  shed = function (ctx, t, o = {}) {
    light({ haze: '#E6D8C4', warm: '#FFE2B0' }); const FY = o.floor || 1180, win = o.window !== false, wx = o.wx || 560;
    ctx.fillStyle = L.vg(ctx, 300, FY, [0, '#c08c56'], [1, '#a86c48']); ctx.fillRect(-200, 0, 1480, FY); L.tex(ctx, 'dirt', -200, 300, 1480, FY - 300, 1, 1.6);
    for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 41) * 1000, y = 420 + hash(i, 42) * (FY - 560), w = 70 + 60 * hash(i, 43); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) if (hash(i, r, q) > 0.35) rect(ctx, x + q * w * 0.36 + (r % 2) * 14, y + r * 24, w * 0.33, 20, ['#b5653f', '#a55a3a', '#c4764a'][(r + q) % 3], 2.5, 3); L.crack(ctx, x + w, y + 70, 150, i * 7 + 2, 'rgba(70,34,30,0.55)', 1); }
    if (win) { const sx = wx < 540 ? 640 : 90, sw = 360; if (!o.noShelf) for (const yy of [640, 820]) { L.shadow(ctx, sx + sw / 2, yy + 34, sw * 0.52, 0.4); rect(ctx, sx, yy, sw, 22, L.hg(ctx, sx, sx + sw, [0, '#b9804c'], [1, '#6b4030']), 5, 3); for (let i = 0; i < 4; i++) { const x = sx + 50 + i * 88, k = (i + (yy > 700 ? 1 : 0)) % 3; if (k === 0) jar(ctx, x, yy, 0.55, ['#8E5A3A', '#7a6a5a'][i % 2]); else head(ctx, x, yy - 38, 0.72, { C: HD(k === 1), seed: 20 + i + yy }); } }
      rect(ctx, wx - 138, 502, 276, 266, '#6b4030', 6, 6); ctx.save(); ctx.beginPath(); ctx.rect(wx - 117, 523, 234, 224); ctx.clip(); ctx.fillStyle = L.vg(ctx, 520, 750, [0, '#7fb8dc'], [1, '#ffe9b8']); ctx.fillRect(wx - 120, 520, 240, 230); T2.range(ctx, 31, 700, 30, '#9AA6A2', { depth: 0.4, x0: wx - 140, x1: wx + 140 }); L.bank(ctx, wx + 20 + 14 * Math.sin(t * 0.2), 590, 150, 34, 5, '#fff', '#d8dcea', 0.9); smoke(ctx, wx + 40, 740, t, 3, { s: 0.5, n: 5, a: 0.4 }); ctx.restore(); ln(ctx, [[wx, 523], [wx, 747]], 10, OAK_D); ln(ctx, [[wx - 117, 635], [wx + 117, 635]], 10, OAK_D); }
    for (const x of [-10, 540, 1090]) { if (win && Math.abs(x - wx) < 150) continue; rect(ctx, x - 30, 330, 60, FY - 330, L.hg(ctx, x - 30, x + 30, [0, '#d79a5e'], [0.4, '#a5683e'], [1, '#54302a']), 6, 6); ctx.save(); ctx.beginPath(); ctx.rect(x - 28, 332, 56, FY - 334); ctx.clip(); ctx.translate(x, 0); ctx.rotate(Math.PI / 2); L.tex(ctx, 'wood', 330, -30, FY - 330, 60, 0.9, 1); ctx.restore(); }
    ctx.fillStyle = L.vg(ctx, 0, 330, [0, '#24141c'], [1, '#4a2c28']); ctx.fillRect(-200, -60, 1480, 400); for (let i = -1; i < 8; i++) { ln(ctx, [[i * 170, 330], [i * 170 + 120, -60]], 34, OL); ln(ctx, [[i * 170, 330], [i * 170 + 120, -60]], 24, '#7a4a32'); }
    rect(ctx, -60, 296, 1200, 54, L.vg(ctx, 296, 350, [0, '#c98a54'], [1, '#6a3e2c']), 6, 5); L.tex(ctx, 'wood', -60, 298, 1200, 50, 0.9, 1);
    ctx.fillStyle = L.vg(ctx, FY, H, [0, '#b98352'], [0.5, '#96643f'], [1, '#6a4238']); ctx.fillRect(-200, FY, 1480, H - FY + 60); L.texFloor(ctx, 'dirt', FY, H + 60, 0.55); ln(ctx, [[-200, FY], [1280, FY]], 7, OL); ctx.fillStyle = L.vg(ctx, FY, FY + 60, [0, 'rgba(40,16,40,0.45)'], [1, 'rgba(40,16,40,0)']); ctx.fillRect(-200, FY + 3, 1480, 60);
    for (let i = 0; i < 60; i++) { const u = hash(i, 51), x = hash(i, 52) * 1100, y = FY + 20 + u * 660, a = hash(i, 53) * 3, l = 12 + 26 * u; ln(ctx, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.35]], 2 + 2 * u, i % 3 ? '#d9b468' : '#6a4430'); }
    dim(ctx, win ? wx : 540, 860, 1400, 0.66); if (win) { L.glow(ctx, wx, 635, 330, '255,236,190', 0.42, 'screen'); const d = wx < 540 ? 1 : -1; shaft(ctx, [[wx - 110, 525], [wx + 110, 525], [wx + 110 + d * 420 + 90, FY + 330], [wx - 110 + d * 420 - 90, FY + 330]], 0.4); }
    if (FY < 1400) { lamp(ctx, win ? (wx < 540 ? 560 : 500) : 90, 470, 0.8, t); if (!win) lamp(ctx, 990, 470, 0.8, t); } else { lamp(ctx, 90, 520, 1, t); }
    if (o.props !== false) { claypile(ctx, 120, FY + 40, 0.9); jar(ctx, 980, FY + 60, 0.8); }
  };
  const section0 = section; section = function (ctx, t, o = {}) {
    section0(ctx, t, o); ctx.save(); ctx.beginPath(); ctx.rect(-200, FL + 24, 1480, H); ctx.clip();
    for (let i = 0; i < 6; i++) { const y = FL + 40 + i * 120; ctx.beginPath(); for (let x = -200; x <= 1280; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.007 + i * 2) * 16 + Math.sin(x * 0.021 + i) * 6); ctx.lineTo(1280, H + 60); ctx.lineTo(-200, H + 60); ctx.closePath(); ctx.fillStyle = ['#a97c50', '#94663f', '#7f5538', '#6b4634', '#573830', '#452c2c'][i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,224,160,0.25)'; ctx.stroke(); }
    L.tex(ctx, 'dirt', -200, FL, 1480, H - FL + 60, 1, 1.5); for (let i = 0; i < 26; i++) { const x = hash(i, 61) * 1100 - 20, y = FL + 90 + hash(i, 62) * 620, r = 16 + 34 * hash(i, 63); T2.stone(ctx, x, y, r * 2, r * 1.3, { col: ['#9a8a78', '#7d7066', '#b09a7c'][i % 3], seed: i + 5, lw: 4 }); }
    ctx.restore(); ctx.save(); ctx.translate(250, 1640); ctx.rotate(-0.5); jar(ctx, 0, 60, 0.9, '#a5633c'); ctx.restore(); ctx.save(); ctx.translate(820, 1580); ctx.rotate(0.45); head(ctx, 0, 0, 1.1, { C: HD(false), seed: 9 }); ctx.restore(); ctx.save(); ctx.translate(560, 1790); ctx.rotate(-0.25); head(ctx, 0, 0, 0.9, { C: HD(false), seed: 14, bald: true }); ctx.restore();
    ctx.fillStyle = L.vg(ctx, FL + 20, H, [0, 'rgba(30,10,30,0)'], [1, 'rgba(30,10,30,0.45)']); ctx.fillRect(-200, FL + 20, 1480, H);
    ctx.fillStyle = L.vg(ctx, GS - 14, GS + 20, [0, '#8fae4c'], [1, '#5f7a38']); ctx.fillRect(-200, GS - 12, 1480, 22); for (let i = 0; i < 60; i++) T2.tuft(ctx, hash(i, 71) * 1120 - 20, GS - 6, 0.7 + 0.6 * hash(i, 72), i, i % 2 ? '#7f9f45' : '#a9b455');
  };

  SH.hook = (ctx, t) => {
    pitView(ctx, t, { high: (i, c) => (t >= S.faceT - 0.1 && i >= 6 && i <= 9 && (c === 2 || c === 3) ? clamp((t - S.faceT + 0.1 - (i - 6) * 0.12) / 0.2) : 0) });
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.eightT - 0.25 ? 'point' : 'down' });
    label(ctx, HOOKTXT, 540, 360, { t: t + 1, t0: 0, size: 54, red: t >= S.faceT });
    if (t < S.faceT) label(ctx, '8,000 CLAY SOLDIERS', 540, 480, { t, t0: S.soldiersT, size: 48 });
    else label(ctx, 'EVERY FACE DIFFERENT', 540, 480, { t, t0: S.faceT, size: 48 });
  };
  SH.map = (ctx, t) => { const s = S.shot('map'); if (globalThis.MAP) globalThis.MAP.draw(ctx, (t - s.t0) / (s.t1 - s.t0), t); };
  // the assembly line: four stations, each one step further
  SH.line = (ctx, t) => {
    shed(ctx, t, { floor: 1170, wx: 820 });
    const xs = [320, 535, 750, 965], hits = [S.trickT, S.assemblyT, S.assemblyT + 0.35, S.assemblyT + 0.7];
    const stage = [{ parts: { skirt: 0, torso: 0, arms: 0, head: 0 } }, { parts: { arms: 0, head: 0 } }, { parts: {}, bald: true, det: { beard: 0, hair: 0, ears: 0 } }, { parts: {} }];
    // workers at the stations (behind the line, between the figures)
    for (const [x, i, flip] of [[428, 1, false], [642, 2, true], [858, 3, false]]) { T2.longShadow(ctx, x, 1205, 60, 40, 0.25); PW(ctx, x, 1205, 0.62, { t: t + i, i, flip, pose: 'trowel', look: flip ? -0.4 : 0.4 }); }
    xs.forEach((x, i) => { const k = pop(t, hits[i] - 0.1); if (k <= 0) { warrior(ctx, x, 1250, 0.8, { raw: true, parts: { legs: 0, skirt: 0, torso: 0, arms: 0, head: 0 } }); return; }
      warrior(ctx, x, 1250, 0.8, Object.assign({ raw: i < 3, seed: 4 + i }, stage[i])); });
    for (let i = 0; i < 3; i++) rArrow(ctx, xs[i] + 50, 1230, xs[i + 1] - 50, 1230, (t - S.assemblyT - i * 0.25) / 0.3, 10);
    T2.longShadow(ctx, 130, G0, 140, 90, 0.3);
    K(ctx, { x: 130, y: G0, t, pose: t >= S.trickT - 0.2 ? 'point' : 'down' });
    label(ctx, 'ASSEMBLY LINE', 540, 360, { t, t0: S.assemblyT, size: 54 });
    label(ctx, '2,000 YEARS EARLY', 540, 480, { t, t0: S.twoT, size: 50, red: true });
  };
  const STX = 560, STY = 1480, STS = 1.1; // the statue on the work floor
  SH.legs = (ctx, t, lt) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const lg = lerp(0.35, 1, eio((t - S.legsT) / 1.4));
    warrior(ctx, STX, STY, STS, { raw: true, seed: 9, parts: { legs: lg, skirt: 0, torso: 0, arms: 0, head: 0 } });
    // a worker presses clay onto the legs
    T2.longShadow(ctx, 380, G0, 110, 70, 0.3);
{ const kx = 362, ks = 0.37, yT = STY - (40 + 148 * lg) * STS, k = Math.sin(t * 6) * 6; K(ctx, { x: kx, y: G0, t, s: ks, look: 1, tilt: 0.05, rot: 0.03 + 0.02 * Math.sin(t * 6), arms: (sd) => [...kArm(kx, G0, ks, sd < 0 ? [496, yT - 4 + k] : [532, yT - 12 - k]), sd < 0 ? 30 : -20, 'open'] }); }
    // SOLID: the near leg cut open shows clay all the way through
    if (t >= S.solidT - 0.1) { const a = clamp((t - S.solidT + 0.1) / 0.3); ctx.save(); ctx.globalAlpha = a; const x0 = STX + 28 * STS - 15, y0 = STY - (40 + 148) * STS; ctx.beginPath(); ctx.rect(x0 + 15, y0, 16, 148 * STS); ctx.fillStyle = '#6E4E36'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke(); for (let y = y0 + 8; y < y0 + 148 * STS; y += 12) ln(ctx, [[x0 + 16, y], [x0 + 30, y - 8]], 2, '#4A3020'); ctx.restore(); }
    // the whole heavy body above, as a dashed ghost, pressing down
    if (t >= S.carryT - 0.1) { const a = clamp((t - S.carryT + 0.1) / 0.35); ctx.save(); ctx.globalAlpha = a * 0.55; ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.roundRect(STX - 62 * STS, STY - 460 * STS, 124 * STS, 276 * STS, 30); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(STX, STY - 404 * STS, 42 * STS, 48 * STS, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      for (const dx of [-90, 90]) rArrow(ctx, STX + dx, STY - 400, STX + dx * 0.5, STY - 230, (t - S.heavyT + 0.1) / 0.3, 10); }
    label(ctx, 'SOLID CLAY LEGS', 540, 360, { t, t0: S.solidT, size: 52 });
    label(ctx, '~200 KG ON TOP', 540, 480, { t, t0: S.heavyT, size: 50, red: true });
  };
  SH.torso = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const n = S.coilHits.reduce((a, h) => a + clamp((t - h + 0.15) / 0.15), 0);
    warrior(ctx, STX, STY, STS, { raw: true, seed: 9, parts: { arms: 0, head: 0 }, coils: n, hollow: clamp((t - S.hollowT + 0.1) / 0.3) });
    // a worker rolls the next rope of clay between the hands
    T2.longShadow(ctx, 360, G0, 110, 70, 0.3);
    const rk = Math.sin(t * 7) * 18;
{ const kx = 358, ks = 0.37; K(ctx, { x: kx, y: G0, t, s: ks, look: 1, tilt: 0.06, arms: (sd) => [...kArm(kx, G0, ks, sd < 0 ? [330 + rk, G0 - 205] : [452 - rk, G0 - 205]), sd < 0 ? 20 : -20, 'open'], noCast: true });
      ln(ctx, [[300, G0 - 192], [492, G0 - 192]], 34, OL); ln(ctx, [[300, G0 - 192], [492, G0 - 192]], 25, CLAY_RAW); ln(ctx, [[304, G0 - 198], [488, G0 - 198]], 6, 'rgba(255,226,180,0.4)'); }
    if (t >= S.potT - 0.15) { const k = pop(t, S.potT - 0.15); ctx.save(); ctx.translate(820, 1060); ctx.scale(k, k); pot(ctx, 0, 0, 1.1); ctx.restore(); }
    if (t < S.hollowT) label(ctx, 'ROPES OF CLAY', 540, 360, { t, t0: S.ropesT, size: 52 });
    else label(ctx, 'HOLLOW INSIDE', 540, 360, { t, t0: S.hollowT, size: 52, red: true });
    label(ctx, 'LIKE A GIANT POT', 540, 480, { t, t0: S.potT, size: 46 });
  };
  // heads: a two-part mould, then the sculptor adds beard, hair and ears
  SH.heads = (ctx, t) => {
    shed(ctx, t, { floor: 1240, window: false, props: false });
    // workbench
    rect(ctx, 40, 1180, 1000, 46, L.vg(ctx, 1180, 1226, [0, '#d79a5e'], [1, '#7a4a32']), 6, 6); for (const x of [90, 990]) rect(ctx, x - 18, 1226, 36, 300, OAK_D, 5, 4);
    T2.cast(ctx, 540, 1530, 520, 40, 0.25);
    // the mould (left): two halves close around the clay, then open on "molds"
    const close = eio((t - S.headsT + 0.2) / 0.35) * (1 - eio((t - S.moldsT) / 0.35));
    const mx = 270, my = 1180;
    head(ctx, mx, my - 110, 1.4, { C: HEADC({ raw: true }), det: { beard: 0, hair: 0, ears: 0 }, seed: 3, bald: true });
    for (const sx of [-1, 1]) { const off = lerp(150, 62, close); T2.roundPoly(ctx, [[mx + sx * off - 60, my - 220], [mx + sx * off + 60, my - 220], [mx + sx * off + 60, my], [mx + sx * off - 60, my]], 14, sx + 3); ctx.fillStyle = T2.litGrad(ctx, mx + sx * off - 60, my - 220, 120, 220, '#8E7A62'); ctx.fill(); T2.stroke(ctx, 6); }
    // "about ten" mould types along the top shelf
    const tk = clamp((t - S.tenT + 0.1) / 0.6);
    if (tk > 0) { rect(ctx, 60, 610, 960, 20, OAK_D, 5, 4); for (let i = 0; i < 10; i++) { if (i / 10 > tk) break; const x = 108 + i * 96; T2.roundPoly(ctx, [[x - 36, 540], [x + 36, 540], [x + 36, 610], [x - 36, 610]], 10, i); ctx.fillStyle = T2.litGrad(ctx, x - 36, 540, 72, 70, '#8E7A62'); ctx.fill(); T2.stroke(ctx, 4); ell(ctx, x, 575, 16 + (i % 3) * 3, 22, '#5E4C3A', 3); } }
    L.tex(ctx, 'wood', 40, 1182, 1000, 42, 0.9, 1);
    // the big head on the right: details appear on beard / hair / ears
    const D = S.detailHits, dk = (i) => clamp((t - D[i] + 0.12) / 0.2);
    rect(ctx, 640, 1100, 120, 80, CLAY_RAW, 5, 6);
    head(ctx, 700, 960, 2.3, { C: HEADC({ raw: true }), det: { beard: dk(0), hair: dk(1), ears: dk(2) }, seed: 5, forceBeard: true });
    for (let i = 0; i < 3; i++) if (t >= D[i] - 0.12) chips(ctx, [700, 640, 790][i], [1080, 830, 970][i], t, D[i] - 0.12, 0.6, i + 3, '156,118,90');
    // the sculptor with a wooden tool
    T2.longShadow(ctx, 930, G0, 110, 70, 0.3);
    PW(ctx, 930, G0, 0.95, { t, i: 4, flip: true, look: 0.4, face: t >= S.earsT ? 'smile' : 'neutral', hands: (tt) => [[60, -300], [150 + Math.sin(tt * 8) * 12, -420 + Math.cos(tt * 8) * 10]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 50, hr[1] - 20]], 10, OAK); } });
    label(ctx, 'ONLY ~10 MOLDS', 540, 360, { t, t0: S.tenT, size: 52 });
    label(ctx, 'DETAILS BY HAND', 540, 480, { t, t0: S.beardsT, size: 48, red: true });
  };
  // every workshop scratched its name into the clay
  SH.mark = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 300 });
    const cracked = t >= S.badT;
    warrior(ctx, STX, STY, STS, { raw: true, seed: 11, front: (k) => {
      // the mark on the robe hem: strokes appear while the stylus scratches
      const p = clamp((t - S.scratchedT + 0.1) / 1.0); k.save(); k.translate(-22, -214);
      const strokes = [[[-14, -14], [14, -14]], [[0, -14], [0, 14]], [[-14, 2], [14, 2]], [[-12, 14], [12, 14]], [[20, -14], [34, -14]], [[20, -14], [20, 14]], [[34, -14], [34, 14]]];
      strokes.forEach((sg, i) => { const q = clamp(p * strokes.length - i); if (q > 0) ln(k, [sg[0], [lerp(sg[0][0], sg[1][0], q), lerp(sg[0][1], sg[1][1], q)]], 3.5, '#3A2418'); }); k.restore();
      if (cracked) { const a = clamp((t - S.badT) / 0.15); k.save(); k.globalAlpha = a; ln(k, [[12, -350], [-4, -320], [14, -296], [-6, -270]], 5, OL); k.restore(); }
    } });
    // stylus worker
    T2.longShadow(ctx, 330, G0, 110, 70, 0.3);
    const sk = Math.sin(t * 9) * 8;
    PW(ctx, 330, G0, 0.95, { t, i: 3, look: 0.5, face: cracked ? 'wow' : 'neutral', hands: () => [[90, -300], [170 + sk, -330]], front: (k, hl, hr) => ln(k, [hr, [hr[0] + 44, hr[1] + 8]], 7, OAK_D) });
    // magnifier on the mark
    const mg = clamp((t - S.nameT + 0.1) / 0.3);
    if (mg > 0) { const mx0 = STX - 22, my0 = STY - 214; ctx.save(); ctx.globalAlpha = mg; ctx.beginPath(); ctx.arc(760, 760, 120, 0, Math.PI * 2); ctx.fillStyle = CLAY_RAW; ctx.fill(); ctx.clip();
      ctx.translate(760, 760); ctx.scale(3.2, 3.2); ctx.translate(-mx0, -my0); warrior(ctx, STX, STY, STS, { raw: true, seed: 11, parts: { arms: 0, head: 0 }, front: (k) => { k.save(); k.translate(-22, -214); [[[-14, -14], [14, -14]], [[0, -14], [0, 14]], [[-14, 2], [14, 2]], [[-12, 14], [12, 14]], [[20, -14], [34, -14]], [[20, -14], [20, 14]], [[34, -14], [34, 14]]].forEach((sg) => ln(k, sg, 3.5, '#3A2418')); k.restore(); } }); ctx.restore();
      ctx.save(); ctx.globalAlpha = mg; ctx.beginPath(); ctx.arc(760, 760, 120, 0, Math.PI * 2); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#C9A85A'; ctx.stroke(); ln(ctx, [[675, 845], [STX - 10, STY - 205]], 6, 'rgba(255,255,255,0.6)'); ctx.restore(); }
    if (t >= S.tracedT - 0.1) rArrow(ctx, 860, 860, 960, 1000, (t - S.tracedT + 0.1) / 0.3, 10);
    T2.longShadow(ctx, 935, G0, 140, 90, 0.3);
    PW(ctx, 935, G0, 0.95, { t, i: 0, flip: true, look: -0.3, face: t >= S.tracedT ? 'wow' : 'neutral', hat: true, hatCol: '#6A5A3A' });
    label(ctx, 'WORKSHOP NAME', 540, 360, { t, t0: S.nameT, size: 52 });
    label(ctx, 'TRACED BACK', 540, 480, { t, t0: S.tracedT, size: 50, red: true });
  };
  // fired in the kiln, then painted
  SH.kiln = (ctx, t) => {
    if (t < S.paintedT - 0.12) {
      shed(ctx, t, { floor: 1180, window: false, props: false });
      const glow = clamp((t - S.firedT) / (S.degreesT - S.firedT + 0.3));
      kiln(ctx, 420, 1420, glow, t);
      ctx.save(); ctx.beginPath(); ctx.arc(420, 1300, 310, Math.PI, 0); ctx.closePath(); ctx.clip(); warrior(ctx, 420, 1300, 0.72, { seed: 13, raw: glow < 0.5, shadow: false }); ctx.save(); ctx.globalAlpha = 0.35 * glow; ctx.fillStyle = '#FF8A3A'; ctx.fillRect(100, 900, 740, 420); ctx.restore(); ctx.restore();
      thermo(ctx, 935, 930, 360, glow);
      T2.longShadow(ctx, 915, G0, 140, 90, 0.3); K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.firedT - 0.2 ? 'point' : 'down' });
      label(ctx, '~1,000 °C', 540, 360, { t, t0: S.thousandT, size: 58, red: true });
    } else {
      shed(ctx, t, { floor: 1180, wx: 300 });
      const p0 = S.paintedT - 0.12, order = { robe: 0, trous: 0.3, armor: 0.6, cuff: 0.8, scarf: 0.9, face: 1.0, hair: 1.2, shoe: 0.5, rivet: 1.3 };
      const pkf = (part) => clamp((t - p0 - (order[part] || 0) * (S.colorsT - p0) / 1.3) / 0.25);
      warrior(ctx, STX, STY, STS, { seed: 0, pk: pkf });
      T2.longShadow(ctx, 300, G0, 110, 70, 0.3);
      const bk = Math.sin(t * 8) * 14;
      PW(ctx, 300, G0, 0.95, { t, i: 1, look: 0.5, face: 'smile', hands: () => [[100, -260], [200 + bk, -330 + bk * 0.5]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 46, hr[1] - 30]], 8, OAK); ell(k, hr[0] + 50, hr[1] - 33, 8, 8, '#B8402E', 3); } });
      for (const [x, c] of [[160, '#B8402E'], [210, '#4F7A4A'], [260, '#6A4A8A']]) { ell(ctx, x, 1640, 26, 12, c, 4); }
      T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
      K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.brightT - 0.2 ? 'point' : 'down' });
      label(ctx, '~1,000 °C', 540, 360, { t: 99, t0: 0, size: 58, red: true });
      label(ctx, 'BRIGHT COLORS', 540, 480, { t, t0: S.brightT, size: 52 });
    }
  };
  SH.weapons = (ctx, t) => {
    shed(ctx, t, { floor: 1180, wx: 820, props: false });
    const wk = (i) => eio((t - S.weaponsT + 0.1 - i * 0.25) / 0.35);
    warrior(ctx, 300, 1330, 0.78, { seed: 2, paint: 1, weapon: 'spear', wk: wk(1) });
    warrior(ctx, 780, 1330, 0.78, { seed: 3, paint: 1, weapon: 'spear', wk: wk(2) });
    warrior(ctx, 540, 1470, 0.95, { seed: 1, paint: 1, weapon: 'spear', wk: wk(0) });
    // a table with bundles of 100 bronze arrowheads
    rect(ctx, 700, 1500, 340, 30, OAK, 5, 5); for (const x of [720, 1020]) rect(ctx, x - 12, 1530, 24, 120, OAK_D, 4, 3);
    const nb = Math.floor(clamp((t - S.fortyT + 0.2) / 0.8) * 6); for (let i = 0; i < nb; i++) bundle(ctx, 740 + (i % 3) * 90, 1490 - Math.floor(i / 3) * 28, 0.8);
    if (t >= S.fortyT) { const n = Math.round(lerp(0, 40000, eio((t - S.fortyT) / 0.9)) / 100) * 100; counter(ctx, n.toLocaleString('en-US') + (n >= 40000 ? '+' : ''), 870, 1400, 70, '#FFD23F'); }
    T2.longShadow(ctx, 140, G0, 140, 90, 0.3);
    K(ctx, { x: 140, y: G0, t, pose: t >= S.bronzeT - 0.2 ? 'point' : 'down' });
    label(ctx, 'REAL BRONZE', 540, 360, { t, t0: S.bronzeT, size: 54 });
    label(ctx, '40,000+ PIECES', 540, 480, { t, t0: S.fortyT, size: 50, red: true });
  };
  SH.pit = (ctx, t) => {
    section(ctx, t, { bricks: clamp((t - S.floorT + 0.1) / 0.8), spears: true, paint: 1 });
    // corridor numbers 1..4, then "... 11" off to the right
    for (let c = 0; c < 4; c++) { const tc = S.elevenT - 0.2 + c * 0.18; if (t >= tc) { const k = pop(t, tc); ctx.save(); ctx.translate((WALLX[c] + WALLX[c + 1]) / 2, WTOP - 60); ctx.scale(k, k); bigText(ctx, String(c + 1), 0, 0, 58, '#FFD23F'); ctx.restore(); } }
    if (t >= S.corridorsT) { rArrow(ctx, 860, WTOP - 130, 1010, WTOP - 130, (t - S.corridorsT) / 0.3, 10); bigText(ctx, '…11', 930, WTOP - 200, 50, '#FFD23F'); }
    label(ctx, '11 CORRIDORS', 540, 360, { t, t0: S.elevenT, size: 54 });
    label(ctx, 'BRICK FLOOR', 540, 480, { t, t0: S.bricksT, size: 50, red: true });
  };
  SH.roof = (ctx, t) => {
    const beams = S.beamHits.map((h) => clamp((t - h + 0.3) / 0.3));
    section(ctx, t, { spears: true, paint: 1, beams, mats: clamp((t - S.reedT + 0.1) / 0.6), earth: clamp((t - S.earthT + 0.1) / 0.8) });
    // two workers shovel earth on the surface
    for (const [x, i, flip] of [[160, 1, false], [920, 2, true]]) { T2.longShadow(ctx, x, GS - 4, 60, 40, 0.25); PW(ctx, x, GS - 4, 0.42, { t: t + i, i, flip, pose: 'ram' }); }
    if (t < S.matsT) label(ctx, 'WOODEN BEAMS', 540, 360, { t, t0: S.beamsT, size: 54 });
    else label(ctx, 'REED MATS', 540, 360, { t, t0: S.matsT, size: 54 });
    label(ctx, 'EARTH ON TOP', 540, 480, { t, t0: S.earthT, size: 50, red: true });
  };
  SH.found = (ctx, t) => {
    section(ctx, t, { fill: 0.8, broken: true, paint: 0.25, beams: [1, 1, 1, 1, 1] });
    // the well shaft goes down step by step until it hits a head
    const wx = 640, dug = S.digHits.reduce((a, h) => a + clamp((t - h) / 0.15), 0), depth = Math.min(FL - 150 - GS, 30 + dug * ((FL - 150 - GS - 30) / S.digHits.length) + clamp((t - S.hitT + 0.3) / 0.3) * 60);
    ctx.save(); ctx.beginPath(); ctx.rect(wx - 52, GS - 10, 104, depth + 10); ctx.fillStyle = T2.vGrad(ctx, GS, GS + depth, [[0, '#5A4430'], [1, '#2E2218']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
    if (t >= S.hitT - 0.05) { const a = clamp((t - S.hitT + 0.05) / 0.2); ctx.save(); ctx.globalAlpha = a; head(ctx, wx + 10, GS + depth + 26, 0.8, { C: HEADC({}), seed: 7 }); ctx.restore(); chips(ctx, wx, GS + depth, t, S.hitT, 0.8, 9, '200,170,130'); }
    // field: wheat + a persimmon tree, two farmers at the well
    for (let i = 0; i < 30; i++) { const x = hash(91, i) * 1080; if (Math.abs(x - wx) < 140) continue; ln(ctx, [[x, GS - 10], [x + 4, GS - 60]], 4, '#C9A84A'); ell(ctx, x + 5, GS - 64, 5, 12, '#D9B85A', 2); }
    ln(ctx, [[180, GS - 10], [190, GS - 220]], 22, OL); ln(ctx, [[180, GS - 10], [190, GS - 220]], 14, '#6B4526'); for (const [dx, dy, r] of [[-60, 10, 70], [50, 0, 75], [0, -50, 80], [-20, 30, 70]]) { ell(ctx, 190 + dx, GS - 260 + dy, r, r * 0.8, null, 0); ctx.fillStyle = T2.litGrad(ctx, 190 + dx - r, GS - 260 + dy - r, 2 * r, 2 * r, '#5E7A3A'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); }
    for (let i = 0; i < 6; i++) ell(ctx, 130 + hash(93, i) * 120, GS - 300 + hash(94, i) * 90, 10, 10, '#E8802E', 3);
    const fw = t >= S.hitT ? 'wow' : 'neutral';
    T2.longShadow(ctx, 520, GS - 6, 50, 30, 0.25); PW(ctx, 520, GS - 6, 0.42, { t, i: 1, look: 0.5, face: fw, hands: () => [[110, -230], [150, -250]], front: (k, hl, hr) => rope(k, [hr, [235, 40]], 5) });
    T2.longShadow(ctx, 780, GS - 6, 50, 30, 0.25); PW(ctx, 780, GS - 6, 0.42, { t: t + 0.5, i: 2, flip: true, look: 0.5, face: fw, pose: 'ram' });
    if (t >= S.y1974T - 0.1) bigText(ctx, '1974', 540, 360, 110 * (1 + 0.15 * (1 - clamp((t - S.y1974T + 0.1) / 0.2))), '#FFD23F');
    if (t < S.y1974T - 0.1) label(ctx, 'BURIED & FORGOTTEN', 540, 360, { t, t0: S.vanishedT, size: 48 });
    label(ctx, 'A CLAY HEAD!', 540, 480, { t, t0: S.cheadT, size: 54, red: true });
  };
  // paint flakes off in the dry air within seconds
  SH.paint = (ctx, t) => {
    shed(ctx, t, { floor: 1500, window: false, props: false });
    const fl = clamp((t - S.curlT + 0.1) / (S.secondsT - S.curlT + 0.4));
    // the painted head, big; flakes lift where the paint goes
    head(ctx, 470, 960, 5.2, { C: HEADC({ paint: 1 - fl * 0.85 }), seed: 1, pk: () => 1 - fl * 0.6, forceBeard: true });
    for (let i = 0; i < 16; i++) { const q = clamp(fl * 1.3 - hash(101, i) * 0.5); if (q <= 0) continue; const x = 470 + (hash(102, i) - 0.5) * 360, y = 960 + (hash(103, i) - 0.5) * 380 + q * q * 500, r = q * 6;
      ctx.save(); ctx.translate(x + q * 60 * (hash(104, i) - 0.5), y); ctx.rotate(r); poly(ctx, [[-16, -6], [14, -10], [18, 6], [-12, 10]], i % 2 ? '#EDBFA6' : '#B8402E', 3); ctx.restore(); }
    stopwatch(ctx, 900, 760, 110, fl, Math.round(15 * fl) + ' s');
    T2.longShadow(ctx, 915, G0, 140, 90, 0.3);
    K(ctx, { x: 915, y: G0, t, flip: true, pose: t >= S.dryT - 0.2 ? 'point' : 'down' });
    label(ctx, 'DRY AIR', 540, 360, { t, t0: S.dryT, size: 54 });
    label(ctx, 'GONE IN ~15 SECONDS', 540, 480, { t, t0: S.fifteenT, size: 48, red: true });
  };
  SH.end = (ctx, t) => {
    pitView(ctx, t, {});
    T2.longShadow(ctx, 160, G0, 140, 90, 0.3);
    K(ctx, { x: 160, y: G0, t, pose: t >= S.buildT - 0.2 && t < S.endCard ? 'point' : 'down' });
    if (t < S.endCard) {
      label(ctx, 'BUILD THE BODIES?', 540, 360, { t, t0: S.bodiesT, size: 50 });
      label(ctx, 'OR CARVE 8,000 FACES?', 540, 480, { t, t0: S.facesT, size: 46, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) { ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
  };

  const ANG = { hook: [], map: [], line: [], legs: [[S.shot('legs').t0, 1.6, 600, 1345]], torso: [[S.shot('torso').t0, 1.6, 600, 1345]], heads: [], mark: [], kiln: [], weapons: [], pit: [], roof: [], found: [], paint: [], end: [] };
  Studio.film({
    async init() {
      const wt = S.wt, s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [110.0, 34.8, 26], to: [112.6, 34.2, 62],
        light: [{ text: 'Yellow Sea', lon: 122.2, lat: 34.6, at: s.t0 + 0.3, size: 34, spacing: 1 }],
        big: [{ text: 'CHINA', lon: 110.2, lat: 38.4, at: s.t0 + 0.1, size: 72, spacing: 14, zmax: 170 }, { text: "XI'AN", lon: 107.1, lat: 35.6, at: wt(1, 'xian') - 0.1, size: 54, spacing: 6 }],
        site: { lon: 109.273, lat: 34.385, name: 'TERRACOTTA ARMY', at: wt(1, 'terracotta') - 0.1, dx: 0, dy: 230, size: 50 } });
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
      if (t >= S.endCard) { L.pill(ctx, 'HOW IT WAS BUILT', 540, 820, t, S.endCard, { size: 76, red: true }); L.pill(ctx, 'next: Ellora Caves', 540, 970, t, S.endCard + 0.45, { size: 50, rot: 0.02 }); }
      title(ctx, t); subs(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.22, grain: 0.025 },
    fadeOut: 0, // QUALITAET.md: no fade to black at the end
  });
})();
