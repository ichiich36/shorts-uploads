// THE FILM — Ep 06 "How Machu Picchu was built". One shot per sentence of the voiceover (score.js).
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
    const by = sit ? -56 : -180;
    if (sit) for (const lx of [-60, 40]) { ell(ctx, lx, -10, 34, 12, '#E4DBCB', 5); } // folded legs tucked under the body, on the ground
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

  // ---------- the shots ----------
  const SH = {};
  const wordT = (si, w) => S.wt(si, w);
  const GROUND = (ctx, y, col = '#A9B872') => poly(ctx, [[-1200, y], [2400, y], [2400, 3200], [-1200, 3200]], col, 5);

  SH.hook = (ctx, t, lt, d) => {
    const u = eio(lt / (d * 0.55));
    const kx = 200, ky = 1690;
    const c = { x: lerp(kx + 80, 540, u), y: lerp(ky - 330, 1000, u), z: lerp(2.0, 1.0, u) };
    andesSky(ctx, c); cam(ctx, c, () => clouds(ctx, t, 330, 5), 0.15);
    cam(ctx, c, () => mountains(ctx, 15, 1050, 120, '#8FB08A', { lw: 4, f: 1 / 380 }), 0.35);
    cam(ctx, c, () => {
      peak(ctx, 820, 1180, 470, 660, '#6E9A54', { seed: 3 });
      ridgeCity(ctx, 540, 1000, 0.95, { xr: clamp((t - S.reveal) / 0.35), deep: 330 });
      GROUND(ctx, 1640);
      K(ctx, { x: kx, y: ky, t, pose: 'down', pose2: 'point', k: clamp((lt - 1.4) / 0.4) });
    });
    label(ctx, 'HIDDEN UNDERGROUND', 540, 470, { size: 58, t, t0: S.reveal, red: true, rot: -0.03 });
  };

  SH.years = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 990, eio(lt / d)), z: lerp(1.0, 1.04, eio(lt / d)) };
    andesSky(ctx, c); clouds(ctx, t, 250, 21);
    cam(ctx, c, () => mountains(ctx, 22, 1000, 160, '#9DB79A', { lw: 4, f: 1 / 300 }), 0.3);
    cam(ctx, c, () => {
      peak(ctx, 860, 1060, 360, 520, '#6E9A54', { seed: 7 });
      ridgeCity(ctx, 560, 900, 0.62);
      // cloud forest below the ridge, the river far down in the valley
      ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 6; i++) ell(ctx, 60 + i * 200 + Math.sin(t * 0.4 + i) * 20, 1260 + (i % 2) * 30, 150, 45, '#F4F6F8'); ctx.restore();
      GROUND(ctx, 1560, '#9FB46C');
      poly(ctx, [[-1200, 1610], [2400, 1590], [2400, 1640], [-1200, 1660]], '#6FA6D6', 4);
      // the height, valley to city
      if (t >= S.stampFeet) { const k = clamp((t - S.stampFeet) / 0.3); ln(ctx, [[1000, 1590], [1000, 1590 - (1590 - 905) * k]], 9, '#C8372D'); if (k >= 1) { poly(ctx, [[982, 930], [1018, 930], [1000, 900]], '#C8372D', 0); poly(ctx, [[982, 1565], [1018, 1565], [1000, 1595]], '#C8372D', 0); } }
      // Karim leads a llama along the valley trail
      const kx = lerp(400, 560, clamp(lt / d)), ky = 1700;
      const lx = kx - 300;
      llama(ctx, lx, ky - 10, 0.75, t, { step: 1 });
      rope(ctx, [kHand(kx, ky, [-168, -400], t, 1), [lx + 0.75 * 135, ky - 10 + 0.75 * (-180 - 150)]], 4);
      K(ctx, { x: kx, y: ky, t, step: 1 });
    });
    label(ctx, '~1450', 540, 450, { size: 76, t, t0: S.stampYears, rot: -0.03 });
    label(ctx, '8,000 FT', 540, 590, { size: 70, t, t0: S.stampFeet, red: true, rot: 0.03 });
  };

  SH.tools = (ctx, t, lt, d) => {
    const G0 = 1560;
    const c = { x: 540, y: 1000, z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 260, 31);
    cam(ctx, c, () => mountains(ctx, 32, 1250, 90, '#9DB79A', { lw: 4, f: 1 / 400 }), 0.3);
    cam(ctx, c, () => {
      GROUND(ctx, 1330, '#B2B47A');
      // the block being dressed; a worker chisels it with a bronze chisel and a hammerstone
      const BX0 = 560, BX1 = 860, BT = G0 - 210;
      ashlar(ctx, BX0, BT, BX1 - BX0, G0 - BT, { seed: 5 });
      for (const h of S.chiselHits) chips(ctx, 720, BT, t, h, 0.7, Math.round(h * 10), '230,226,214');
      const wx = 900, ws = 0.85, tipW = [(wx - 735) / ws, (BT - G0) / ws];
      worker(ctx, wx, G0, ws, { t, i: 2, flip: true, col: '#8F3E2E', hands: (tt) => [[tipW[0] - 20, tipW[1] - 60], [tipW[0] - 34, poundY(tt, -520, tipW[1] - 142)]],
        front: (k, hl, hr) => { ln(k, [[tipW[0], tipW[1]], [tipW[0] - 30, tipW[1] - 110]], 12, BRONZE); ell(k, hr[0], hr[1] + 22, 26, 24, '#8E8B84', 5); } });
      // Karim shows the tools: a bronze chisel at his side, the hammerstone held up
      const kx = 380, ky = G0 + 6, up = clamp((t - (wordT(2, 'only') - 0.2)) / 0.4);
      K(ctx, { x: kx, y: ky, t, arms: (side) => side < 0 ? [-168, -400, -22, 'fist'] : [lerp(168, 250, up), lerp(-400, -900, up), -20, 'fist'],
        prop: (k, hands) => { ln(k, [[hands[-1][0] - 4, hands[-1][1] - 40], [hands[-1][0] + 6, hands[-1][1] + 120]], 14, BRONZE); hammerstone(k, hands[1], 40); } });
      // what they did NOT have
      const icons = [[220, S.xIron, 'iron'], [540, S.xWheels, 'wheel'], [860, S.xHorses, 'horse']];
      for (const [ix, t0, kind] of icons) {
        if (t < t0 - 0.35 || PUNCH.on) continue;
        ell(ctx, ix, 700, 105, 105, '#F4E6C4', 6);
        if (kind === 'iron') { ln(ctx, [[ix - 40, 760], [ix + 30, 650]], 14, '#7A5230'); poly(ctx, [[ix - 10, 640], [ix + 70, 640], [ix + 60, 660], [ix - 20, 660]], IRON, 5); poly(ctx, [[ix - 10, 640], [ix - 60, 670], [ix - 20, 660]], IRON, 5); }
        if (kind === 'wheel') { ell(ctx, ix, 700, 62, 62, '#B07A45', 7); for (let q = 0; q < 6; q++) ln(ctx, [[ix, 700], [ix + Math.cos(q * Math.PI / 3) * 58, 700 + Math.sin(q * Math.PI / 3) * 58]], 6); ell(ctx, ix, 700, 12, 12, '#6E4A2A', 4); }
        if (kind === 'horse') { poly(ctx, [[ix - 40, 770], [ix - 30, 690], [ix + 10, 640], [ix + 30, 620], [ix + 70, 660], [ix + 60, 680], [ix + 20, 670], [ix + 20, 770]], '#8A5A3A', 6); ln(ctx, [[ix - 30, 690], [ix + 14, 632]], 10, '#3A2A1E'); ell(ctx, ix + 34, 645, 5, 6, OL); }
        redX(ctx, ix, 700, 70, t, t0);
      }
    });
    label(ctx, 'STONE + BRONZE', 540, 470, { size: 58, t, t0: wordT(2, 'bronze'), rot: -0.02 });
  };

  SH.quarry = (ctx, t, lt, d) => {
    const G0 = 1500, hit = S.hammerHits.some((h) => t >= h && t < h + 0.1);
    const c = { x: 560 + (hit ? U.noise1(t * 50, 2) * 4 : 0), y: lerp(1020, 990, eio(lt / d)), z: lerp(1.04, 1.1, eio(lt / d)) };
    andesSky(ctx, c); clouds(ctx, t, 240, 41);
    cam(ctx, c, () => {
      // a granite outcrop on the mountain behind, the block being split in front
      poly(ctx, [[-800, 1000], [-200, 700], [300, 640], [900, 720], [1500, 620], [2000, 900], [2000, G0], [-800, G0]], GRANITE_D, 6);
      ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 16; i++) { const x = -200 + hash(43, i) * 1500, y = 760 + hash(44, i) * 620; ln(ctx, [[x, y], [x + 50, y + 40], [x + 70, y + 90]], 4, '#7E776A'); } ctx.restore();
      poly(ctx, [[-800, G0], [2200, G0], [2200, 3000], [-800, 3000]], '#B9B08E', 6);
      const X0 = 380, X1 = 1180, TOPY = G0 - 240, CR = 470;
      const sp = t >= S.split ? 1 : 0, gap = sp * 26;
      // left part and right part, split along the natural crack at CR
      ashlar(ctx, X0, TOPY, CR - X0, G0 - TOPY, { seed: 12 });
      ctx.save(); ctx.translate(gap, 0); ashlar(ctx, CR, TOPY, X1 - CR, G0 - TOPY, { seed: 13 }); ctx.restore();
      const nh = S.hammerHits.filter((h) => t >= h).length, crack = clamp(nh / S.hammerHits.length);
      if (!sp) ln(ctx, [[CR, TOPY], [CR + 6, TOPY + 60], [CR - 4, TOPY + 60 + 170 * crack]], 5, '#5E584C');
      // wooden wedges in the crack line: Karim's goes deeper with every hit
      for (const [wx, deep] of [[CR + gap / 2, Math.min(30, nh * 7)], [760, 12], [1000, 10]]) poly(ctx, [[wx - 22, TOPY - 40 + deep], [wx + 22, TOPY - 40 + deep], [wx + 8, TOPY + 10 + deep], [wx - 8, TOPY + 10 + deep]], '#9A6A3E', 5);
      const wx = 1080, wy = G0 - 10, ws = 0.9;
      worker(ctx, wx, wy, ws, { t, i: 2, flip: true, col: '#7A5A8C', hands: (tt) => [[-70, -190], [(wx - 1000) / ws - 30, poundY(tt, -470, -312)]], front: (k, hl, hr) => ell(k, hr[0], hr[1] + 30, 28, 26, '#8E8B84', 5) });
      const kx = 330, ky = G0 + 4;
      K(ctx, { x: kx, y: ky, t, arms: (side, tt) => side < 0 ? [-168, -400, -22, 'fist'] : [300, poundY(tt + 0.1, -1040, -622), -30, 'fist'], prop: (k, hands) => hammerstone(k, hands[1]) });
      for (const h of S.hammerHits) { chips(ctx, CR, TOPY - 40, t, h, 0.9, Math.round(h * 10), '225,220,208'); chips(ctx, 1000, TOPY - 30, t, h, 0.6, Math.round(h * 10) + 5, '225,220,208'); }
      if (sp) dust(ctx, CR + 13, TOPY + 120, t, S.split, 1, 9);
    });
    label(ctx, 'GRANITE', 540, 450, { size: 64, t, t0: wordT(3, 'granite'), rot: -0.02 });
    label(ctx, 'NATURAL CRACKS', 540, 590, { size: 56, t, t0: wordT(3, 'cracks'), red: true, rot: 0.03 });
  };

  SH.haul = (ctx, t, lt, d) => {
    const c = { x: 600, y: 1060, z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 260, 51);
    cam(ctx, c, () => mountains(ctx, 52, 1000, 120, '#9DB79A', { lw: 4, f: 1 / 380 }), 0.3);
    cam(ctx, c, () => {
      // a stone ramp climbs to the right; the team pulls the block up on a wooden sledge
      const Y = (x) => 1580 - 0.3 * (x - 200);
      poly(ctx, [[-800, 1700], [-800, Y(-800)], [1800, Y(1800)], [1800, 1700]], '#9DAE6A', 6);
      poly(ctx, [[-800, Y(-800)], [1800, Y(1800)], [1800, Y(1800) + 34], [-800, Y(-800) + 34]], PATH, 5);
      ctx.save(); ctx.globalAlpha = 0.3; for (let i = 0; i < 16; i++) { const x = -100 + i * 90; ln(ctx, [[x, Y(x) + 4], [x + 8, Y(x + 8) + 30]], 4, '#7E6A4A'); } ctx.restore();
      const sx = 230 + lt * 34, ang = -Math.atan(0.3);
      ctx.save(); ctx.translate(sx, Y(sx)); ctx.rotate(ang); rect(ctx, -170, -34, 340, 34, '#8A5A33', 6, 8); ashlar(ctx, -150, -210, 300, 176, { seed: 7 }); ctx.restore();
      const anchor = [sx + 150 * Math.cos(ang), Y(sx) + 150 * Math.sin(ang) - 30];
      const team = [[sx + 300, 3, '#8F3E2E'], [sx + 450, 5, '#5E6E8C']];
      for (const [x, i] of team) { const h = wHand(x, Y(x) + 6, 0.82, [-60, -235]); rope(ctx, [anchor, h], 6); }
      for (const [x, i, col] of team) worker(ctx, x, Y(x) + 6, 0.82, { t, i, col, step: 1, hands: () => [[-90, -225], [-60, -235]] });
      const kx = sx + 620, ky = Y(kx) + 10, kT = [-230, -600];
      rope(ctx, [team[1] && wHand(team[1][0], Y(team[1][0]) + 6, 0.82, [-60, -235]), kHand(kx, ky, kT, t - 0.1, 1)], 6);
      K(ctx, { x: kx, y: ky, t, step: 1, arms: (side) => side < 0 ? [kT[0], kT[1], 30, 'fist'] : [-90, -640, 30, 'fist'] });
      // a llama carries the small stones along the lower path
      llama(ctx, lerp(130, 380, lt / d), 1700, 0.72, t, { step: 1 });
    });
    label(ctx, 'RAMPS + ROPES', 540, 470, { size: 64, t, t0: S.stampRamps, red: true, rot: -0.03 });
    label(ctx, 'LLAMAS', 540, 600, { size: 58, t, t0: S.stampLlamas, rot: 0.02 });
  };

  SH.pound = (ctx, t, lt, d) => {
    const G0 = 1560, hit = S.poundHits.some((h) => t >= h && t < h + 0.1);
    const c = { x: 540 + (hit ? U.noise1(t * 50, 4) * 4 : 0), y: 1000, z: lerp(1.0, 1.05, eio(lt / d)) };
    andesSky(ctx, c); clouds(ctx, t, 260, 61);
    cam(ctx, c, () => mountains(ctx, 62, 1200, 90, '#9DB79A', { lw: 4, f: 1 / 400 }), 0.3);
    cam(ctx, c, () => {
      GROUND(ctx, 1330, '#B2B47A');
      // a low wall; the stone in the slot does not fit yet: light shows round it, less after every hit
      const WX0 = 300, WX1 = 980, TOP = G0 - 240, SX0 = 455, SX1 = 645, SH2 = 120;
      incaWall(ctx, WX0, WX1, G0, 240, { rows: 2, seed: 4, skip: (s) => s.r === 1 && s.x + s.w > SX0 && s.x < SX1 });
      const nh = S.poundHits.filter((h) => t >= h).length, g = t >= S.fit ? 0 : 16 * (1 - nh / S.poundHits.length) + 4;
      rect(ctx, SX0 - 2, TOP, SX1 - SX0 + 4, SH2, '#FFF4D0', 0);
      const sy = TOP + (t >= S.fit ? 0 : -g);
      ashlar(ctx, SX0 + g, sy + g * 0.4, SX1 - SX0 - 2 * g, SH2 - g * 0.4, { seed: 9 });
      for (const h of S.poundHits) chips(ctx, 500, TOP - 6, t, h, 0.8, Math.round(h * 10), '225,220,208');
      if (t >= S.fit && t < S.fit + 0.3) { ctx.save(); ctx.globalAlpha = 1 - (t - S.fit) / 0.3; ctx.setLineDash([]); ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 12; ctx.strokeRect(SX0, TOP, SX1 - SX0, SH2); ctx.restore(); }
      // Karim stands beside the slot and pounds the stone's top with a hammerstone
      const kx = 370, ky = G0 + 6;
      K(ctx, { x: kx, y: ky, t, arms: (side, tt) => side < 0 ? [-168, -400, -22, 'fist'] : [300, poundY(tt + 0.1, -1040, -527), -30, 'fist'], prop: (k, hands) => hammerstone(k, hands[1]) });
      // a mason shapes the next stone on the ground
      const wx = 1010, ws = 0.85;
      ashlar(ctx, 780, G0 - 110, 150, 110, { seed: 15 });
      worker(ctx, wx, G0 + 4, ws, { t: t + 0.5, i: 3, flip: true, col: '#5E6E8C', hands: (tt) => [[(wx - 870) / ws - 20, poundY(tt, -330, -196)], [(wx - 870) / ws + 24, poundY(tt, -330, -196)]], front: (k, hl, hr) => ell(k, (hl[0] + hr[0]) / 2, hl[1] + 22, 26, 24, '#8E8B84', 5) });
    });
    label(ctx, 'HAMMERSTONES', 540, 470, { size: 60, t, t0: wordT(5, 'hammerstones'), rot: -0.02 });
    label(ctx, 'PERFECT FIT', 540, 600, { size: 66, t, t0: S.fit, red: true, rot: 0.03 });
  };

  // the house front used by 'walls' and 'quake'
  function houseFront(ctx, t, { off = null, guides = 0, trap = 0 } = {}) {
    const G0 = 1560, X0 = 250, X1 = 930, HT = 560, cx = 590;
    const L = 34; // inward lean at the top
    const st = incaWall(ctx, X0, X1, G0, HT, { rows: 6, seed: 8, lean: L, cx, off });
    // trapezoid door and two niches (narrower at the top)
    const trapz = (x, yb, wb, wt, h, col) => poly(ctx, [[x - wb / 2, yb], [x + wb / 2, yb], [x + wt / 2, yb - h], [x - wt / 2, yb - h]], col, 6);
    trapz(cx, G0, 150, 104, 372, '#3A332C'); trapz(380, G0 - 186, 100, 70, 186, '#4A423A'); trapz(800, G0 - 186, 100, 70, 186, '#4A423A');
    ashlar(ctx, cx - 92, G0 - 372 - 52, 184, 52, { seed: 3 }); ashlar(ctx, 380 - 66, G0 - 186 - 186 - 36, 132, 36, { seed: 4 }); ashlar(ctx, 800 - 66, G0 - 186 - 186 - 36, 132, 36, { seed: 5 });
    // gable and thatch roof
    const tl = X0 + L, tr = X1 - L, ty = G0 - HT;
    poly(ctx, [[tl - 30, ty + 6], [cx, ty - 300], [tr + 30, ty + 6]], THATCH, 6);
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 1; i < 7; i++) { const u = i / 7; ln(ctx, [[lerp(tl - 30, cx, u), lerp(ty + 6, ty - 300, u)], [lerp(tr + 30, cx, u), lerp(ty + 6, ty - 300, u)]], 4, '#8A6A30'); } ctx.restore();
    if (guides > 0) { ctx.save(); ctx.globalAlpha = guides; ctx.setLineDash([16, 12]); ln(ctx, [[X0, G0], [X0, ty]], 5, '#2F5E9E'); ln(ctx, [[X1, G0], [X1, ty]], 5, '#2F5E9E'); ctx.setLineDash([]); ln(ctx, [[X0, G0], [tl, ty]], 8, '#C8372D'); ln(ctx, [[X1, G0], [tr, ty]], 8, '#C8372D'); ctx.restore(); }
    if (trap > 0) { ctx.save(); ctx.globalAlpha = trap; ctx.lineWidth = 9; ctx.strokeStyle = '#C8372D'; for (const [x, yb, wb, wt, h] of [[cx, G0, 150, 104, 372], [380, G0 - 186, 100, 70, 186], [800, G0 - 186, 100, 70, 186]]) { ctx.beginPath(); ctx.moveTo(x - wb / 2 - 8, yb + 4); ctx.lineTo(x + wb / 2 + 8, yb + 4); ctx.lineTo(x + wt / 2 + 8, yb - h - 6); ctx.lineTo(x - wt / 2 - 8, yb - h - 6); ctx.closePath(); ctx.stroke(); } ctx.restore(); }
    return st;
  }

  SH.walls = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 990, eio(lt / d)), z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 250, 71);
    cam(ctx, c, () => { peak(ctx, 900, 1300, 420, 560, '#7FA463', { seed: 9 }); mountains(ctx, 72, 1250, 70, '#9DB79A', { lw: 4, f: 1 / 400 }); }, 0.3);
    cam(ctx, c, () => {
      GROUND(ctx, 1500, '#B2B47A');
      houseFront(ctx, t, { guides: clamp((t - S.leanT) / 0.3), trap: t >= S.trapT ? 0.75 + 0.25 * Math.sin((t - S.trapT) * 8) : 0 });
      K(ctx, { x: 140, y: 1610, t, pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, 'LEANS INWARD', 540, 470, { size: 62, t, t0: S.leanT, red: true, rot: -0.03 });
    label(ctx, 'TRAPEZOIDS', 540, 600, { size: 58, t, t0: S.trapT, rot: 0.02 });
  };

  SH.quake = (ctx, t, lt, d) => {
    const Q = S.quake, on = t >= Q.t0 && t < Q.settle, sh = on ? 10 : 0;
    const c = { x: 540 + U.noise1(t * 45, 2) * sh, y: 1000 + U.noise1(t * 45, 3) * sh, z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 250, 81);
    cam(ctx, c, () => { peak(ctx, 900, 1300, 420, 560, '#7FA463', { seed: 9 }); mountains(ctx, 72, 1250, 70, '#9DB79A', { lw: 4, f: 1 / 400 }); }, 0.3);
    cam(ctx, c, () => {
      GROUND(ctx, 1500, '#B2B47A');
      // the stones hop a little on their own and drop back; at the settle hit they are all home again
      const b = t >= Q.bounce && t < Q.settle;
      const off = (i) => { if (!b) return [0, 0]; const a = t - Q.bounce, e = 1 - 0.5 * a / (Q.settle - Q.bounce); return [Math.sin(a * 11 + i * 1.7) * 6 * e, -Math.abs(Math.sin(a * 9 + i * 1.3)) * 20 * e]; };
      houseFront(ctx, t, { off });
      if (t >= Q.settle) for (const x of [330, 590, 850]) dust(ctx, x, 1560, t, Q.settle, 0.8, x);
      const wob = on ? Math.sin(t * 30) * 8 : 0;
      K(ctx, { x: 140 + wob, y: 1610, t, pose: on ? 'shrug' : 'down' });
    });
    label(ctx, 'EARTHQUAKE', 540, 470, { size: 66, t, t0: Q.t0, red: true, rot: -0.03 });
    label(ctx, 'BACK IN PLACE', 540, 600, { size: 56, t, t0: Q.settle, rot: 0.02 });
  };

  SH.rain = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: lerp(1.0, 1.05, eio(lt / d)) };
    const fl = t >= S.thunder && t < S.thunder + 0.2 ? 1 - (t - S.thunder) / 0.2 : 0;
    andesSky(ctx, c, { storm: 0.55 });
    cam(ctx, c, () => { ctx.save(); ctx.globalAlpha = 0.95; for (let i = 0; i < 7; i++) ell(ctx, -60 + i * 190, 330 + (i % 2) * 40, 170, 80, '#6B7380', 5); ctx.restore(); }, 0.15);
    cam(ctx, c, () => mountains(ctx, 15, 1050, 120, '#6F8A6A', { lw: 4, f: 1 / 380 }), 0.35);
    cam(ctx, c, () => {
      peak(ctx, 820, 1180, 470, 660, '#557A44', { seed: 3 });
      ridgeCity(ctx, 540, 1040, 0.95, { body: '#4C7139' });
      GROUND(ctx, 1640, '#7F9458');
      // puddles and run-off on the terraces
      ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) ell(ctx, 260 + i * 110, 1046 + (i % 3) * 44, 40, 6, '#9CC4E6'); ctx.restore();
      K(ctx, { x: 200, y: 1690, t, pose: 'lift', prop: (k, hands) => { poly(k, [[hands[-1][0] - 60, hands[-1][1] + 10], [hands[1][0] + 60, hands[1][1] + 10], [hands[1][0] + 40, hands[1][1] - 20], [hands[-1][0] - 40, hands[-1][1] - 20]], '#C9A257', 6); } });
    });
    rainStreaks(ctx, t, 0.55);
    if (fl > 0) { ctx.save(); ctx.globalAlpha = fl * 0.7; ctx.fillStyle = '#F4F6FF'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = fl; ln(ctx, [[760, 300], [720, 470], [780, 520], [700, 760]], 16, '#FFF6B0'); ctx.restore(); }
    label(ctx, '80 INCHES', 540, 470, { size: 72, t, t0: S.stamp80, red: true, rot: -0.03 });
    label(ctx, 'OF RAIN A YEAR', 540, 600, { size: 50, t, t0: S.stamp80 + 0.25, rot: 0.02 });
  };

  SH.layers = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 250, 91);
    cam(ctx, c, () => {
      const GY = 1060, X0 = 300, X1 = 1000, BOT = 1600;
      // the ground cut open beside Karim
      GROUND(ctx, GY, '#9FB46C');
      poly(ctx, [[X0, GY], [X1, GY], [X1, BOT], [X0, BOT]], '#6B5440', 6);
      const LAY = [[BOT - 240, BOT, '#8E8B84', 'big'], [BOT - 360, BOT - 240, '#B3AA98', 'gravel'], [BOT - 450, BOT - 360, '#E3CF9C', 'sand']];
      LAY.forEach(([y0, y1, col, kind], i) => {
        const a = t - S.layerT[i]; if (a < -0.25) return;
        const dy = a < 0 ? (-a / 0.25) * -300 : 0;
        ctx.save(); ctx.beginPath(); ctx.rect(X0, -2000, X1 - X0, BOT + 2000); ctx.clip(); ctx.translate(0, dy);
        rect(ctx, X0, y0, X1 - X0, y1 - y0, col, 0);
        if (kind === 'big') for (let q = 0; q < 14; q++) ell(ctx, X0 + 40 + (q % 7) * 100 + (q > 6 ? 50 : 0), y0 + 60 + (q > 6 ? 110 : 0), 48, 44, '#A19D94', 5);
        if (kind === 'gravel') for (let q = 0; q < 60; q++) ell(ctx, X0 + 10 + hash(301, q) * (X1 - X0 - 20), y0 + 10 + hash(302, q) * (y1 - y0 - 20), 10, 8, '#8E8778', 3);
        if (kind === 'sand') { ctx.globalAlpha = 0.4; for (let q = 0; q < 80; q++) ell(ctx, X0 + hash(303, q) * (X1 - X0), y0 + hash(304, q) * (y1 - y0), 3, 3, '#A88E5A'); ctx.globalAlpha = 1; }
        ln(ctx, [[X0, y0], [X1, y0]], 5);
        ctx.restore();
      });
      // topsoil and a house on top once the sand is in
      if (t >= S.layerT[2] + 0.4) { rect(ctx, X0, GY, X1 - X0, BOT - 450 - GY, '#7A5A3A', 5); hut(ctx, 650, GY, 260, 160, 1.4); }
      ln(ctx, [[X0, GY], [X0, BOT], [X1, BOT], [X1, GY]], 7);
      // rain soaks straight down through the layers and runs out of a drain at the bottom
      const a = t - S.drain.t0;
      if (a > 0) {
        ctx.save(); ctx.lineCap = 'round';
        for (let q = 0; q < 9; q++) { const x = X0 + 60 + q * 75, y = GY - 200 + ((a * 520 + q * 60) % 700); if (y > GY - 200) { ln(ctx, [[x, y], [x + 6, y + 40]], 9, '#5E9BD0'); } }
        rect(ctx, X1 - 10, BOT - 70, 140, 50, '#5E9BD0', 5, 6);
        ctx.restore();
      }
      K(ctx, { x: 170, y: GY + 10, t, pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.3) / 0.4) });
    });
    label(ctx, 'BIG ROCKS', 760, 1500, { size: 40, t, t0: S.layerT[0], rot: -0.02 });
    label(ctx, 'GRAVEL', 760, 1300, { size: 40, t, t0: S.layerT[1], rot: 0.02 });
    label(ctx, 'SAND', 860, 1195, { size: 40, t, t0: S.layerT[2], rot: -0.02 });
    label(ctx, 'DRAINS', 540, 470, { size: 66, t, t0: S.drain.t0, red: true, rot: -0.03 });
  };

  SH.below = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1000, 1060, eio(clamp((t - S.xray) / 1.5))), z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 250, 101);
    cam(ctx, c, () => mountains(ctx, 102, 1000, 120, '#9DB79A', { lw: 4, f: 1 / 380 }), 0.3);
    cam(ctx, c, () => {
      peak(ctx, 860, 1060, 380, 520, '#6E9A54', { seed: 11 });
      const xr = clamp((t - S.xray) / 0.35);
      ridgeCity(ctx, 560, 880, 0.9, { xr, deep: 760 });
      // a gauge: 40 % above, 60 % below
      if (xr > 0) { ctx.save(); ctx.globalAlpha = xr; rect(ctx, 960, 758, 60, 360, '#86AD5C', 5, 6); rect(ctx, 960, 1118, 60, 540, '#C8372D', 5, 6); ctx.restore(); }
      K(ctx, { x: 170, y: 1700, t, pose: 'down', pose2: 'point', k: clamp((lt - 0.3) / 0.4) });
    });
    label(ctx, '60%', 540, 450, { size: 90, t, t0: S.xray, red: true, rot: -0.03 });
    label(ctx, 'BELOW GROUND', 540, 600, { size: 56, t, t0: wordT(10, 'below'), rot: 0.02 });
  };

  SH.terraces = (ctx, t, lt, d) => {
    const c = { x: 540, y: 1000, z: 1.0 };
    andesSky(ctx, c); clouds(ctx, t, 250, 111);
    cam(ctx, c, () => mountains(ctx, 112, 1000, 140, '#9DB79A', { lw: 4, f: 1 / 380 }), 0.3);
    cam(ctx, c, () => {
      // steps down the slope to the right; the second one is cut open: wall in front, soil, sand, gravel, rocks behind
      const T0 = [[-200, 1030], [330, 1200], [620, 1370], [900, 1540], [1180, 1710]];
      for (let i = 0; i < T0.length - 1; i++) {
        const [x0, y0] = T0[i], [x1, y1] = T0[i + 1];
        poly(ctx, [[x0, y0], [x1, y0], [x1, 3000], [x0, 3000]], '#8A6A48', 0);
        rect(ctx, x0, y0, x1 - x0, 24, GRASSG, 0);
        ashlar(ctx, x1 - 40, y0, 40, y1 - y0, { seed: 50 + i });
        for (let r = 0; r < 3; r++) ashlar(ctx, x1 - 44, y0 + (y1 - y0) * r / 3, 44, (y1 - y0) / 3, { seed: 60 + i * 3 + r });
        ln(ctx, [[x0, y0], [x1, y0]], 5);
      }
      poly(ctx, [[1180, 1710], [2400, 1710], [2400, 3000], [1180, 3000]], '#8A6A48', 5);
      { // cut-away of terrace 1 (x 330..620, top 1200)
        const x0 = 360, x1 = 576, y0 = 1224, y1 = 1370;
        const bands = [[y0, y0 + 30, '#6B4A2E'], [y0 + 30, y0 + 58, '#E3CF9C'], [y0 + 58, y0 + 96, '#B3AA98'], [y0 + 96, y1, '#8E8B84']];
        for (const [a, b, col] of bands) rect(ctx, x0, a, x1 - x0, b - a, col, 3);
        for (let q = 0; q < 5; q++) ell(ctx, x0 + 24 + q * 44, y1 - 34, 20, 18, '#A19D94', 4);
        ctx.save(); ctx.setLineDash([12, 9]); ctx.strokeStyle = '#C8372D'; ctx.lineWidth = 6; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
      }
      // maize on the terraces
      for (const [x, y] of [[660, 1370], [990, 1540], [1060, 1540], [120, 1030], [-20, 1030]]) { ln(ctx, [[x, y], [x + 4, y - 80]], 7, '#5F8C46'); ell(ctx, x - 14, y - 52, 16, 7, '#86AD5C', 3); ell(ctx, x + 18, y - 70, 16, 7, '#86AD5C', 3); }
      // a few pebbles start to roll at 'slide' and stop against the next wall
      if (t >= S.slide) for (let q = 0; q < 3; q++) { const a = clamp((t - S.slide - q * 0.1) / 0.5); ell(ctx, 300 + q * 20 + 20 * eio(a), 1200 + 12 - 6 * Math.sin(a * Math.PI), 9, 8, '#8E8778', 3); }
      K(ctx, { x: 760, y: 1374, t, pose: 'down', pose2: 'pointlow', k: clamp((lt - 0.4) / 0.4) });
    });
    label(ctx, 'TERRACES', 540, 470, { size: 66, t, t0: S.stampTerr, red: true, rot: -0.03 });
    label(ctx, 'NO LANDSLIDES', 540, 600, { size: 54, t, t0: S.slide, rot: 0.02 });
  };

  // ======== STYLE v2 test (Ali 09.12.): light from the sun upper left, gradients, organic lines, textures, depth ========
  const T2 = globalThis.ST;
  const GR2 = '#D0C6B2', THATCH2 = '#C99A4E';
  // Huayna Picchu: an organic sugarloaf, sunny left flank, shaded right flank, bushes and cliffs, a bit of haze
  function peak2(ctx, x, base, w, h, seed, depth = 0.22) {
    const col = T2.haze('#6F8F4E', depth), pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, sh = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1.08) / 1.08, 2.4)), 0.62);
      const n = (U.noise1(u * 7, seed) - 0.5) * 0.07 + (U.noise1(u * 19, seed + 3) - 0.5) * 0.025;
      pts.push([x - w / 2 + u * w, base - h * Math.max(0, sh + n * Math.min(1, sh * 3))]);
    }
    const path = () => { ctx.beginPath(); ctx.moveTo(x - w / 2 - 20, base + 400); T2.smooth(ctx, pts, false, false); ctx.lineTo(x + w / 2 + 20, base + 400); ctx.closePath(); };
    path(); ctx.fillStyle = T2.litGrad(ctx, x - w / 2, base - h, w, h, col, { k1: 0.38, k2: 0.3 }); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // core shadow: everything right of a wobbly line from the summit down
    const term = T2.wobble([[x + w * 0.08, base - h * 1.05], [x + w * 0.02, base - h * 0.55], [x + w * 0.14, base + 50]], 26, seed + 11, 30, false);
    ctx.globalAlpha = 0.42; ctx.fillStyle = T2.lo(col, 0.6); ctx.beginPath(); ctx.moveTo(x + w, base - h * 1.1); term.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(x + w, base + 60); ctx.closePath(); ctx.fill();
    // bare rock faces
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const rx = x - w * 0.3 + U.hash(seed, i, 1) * w * 0.6, ry = base - h * (0.35 + 0.5 * U.hash(seed, i, 2)), rw = 16 + 22 * U.hash(seed, i, 3), rh = 30 + 40 * U.hash(seed, i, 4);
      const rock = T2.haze('#857B6E', depth), sh = rx > x + w * 0.05;
      T2.smooth(ctx, T2.wobble([[rx, ry], [rx + rw, ry + rh * 0.2], [rx + rw * 0.8, ry + rh], [rx - rw * 0.2, ry + rh * 0.8]], 8, seed + i, 14));
      ctx.fillStyle = sh ? T2.lo(rock, 0.35) : T2.litGrad(ctx, rx, ry, rw, rh, rock); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(rx + 3, ry + 4); ctx.lineTo(rx + rw * 0.3, ry + rh * 0.9); T2.stroke(ctx, 3, T2.hi(rock, 0.6)); ctx.globalAlpha = 1;
    }
    // bushes, denser lower down, each lit from the left
    // vegetation: clumps of very different sizes, denser and bigger lower down, some growing together into bands
    const CL = [];
    for (let i = 0; i < 34; i++) { const v = Math.pow(U.hash(seed, i, 6), 0.6), sz = (16 + 60 * Math.pow(U.hash(seed, i, 7), 1.6)) * (0.6 + 0.6 * v); CL.push([x - w * 0.42 + U.hash(seed, i, 5) * w * 0.84, base - h * (1 - v) * 0.92 + 20, sz, i]); }
    for (let b = 0; b < 3; b++) { const yb = base - h * (0.25 + 0.2 * b); for (let q = 0; q < 6; q++) CL.push([x - w * 0.3 + q * w * 0.11 + (U.hash(seed, b, q) - 0.5) * 30, yb + Math.sin(q + b) * 14, 30 + 22 * U.hash(seed, b, q, 2), 100 + b * 10 + q]); }
    CL.sort((a, b) => a[1] - b[1]);
    for (const [bx, by, sz, i] of CL) { const shd = bx > x + w * 0.06 ? 0.25 : 0; T2.clump(ctx, bx, by, sz, seed * 7 + i, T2.lo('#4E7A36', shd), depth); }
    ctx.restore();
    ctx.beginPath(); T2.smooth(ctx, pts, false, false); T2.stroke(ctx, 4.5, T2.ink(col, depth));
  }

  // an Inca house in three-quarter view: sunny gable front of fitted stones, shaded side wall, thick thatch with strands
  function hut2(ctx, x, yb, w, h, s, seed, { thatch = THATCH2, win = false } = {}) {
    const j = (i, a) => (U.hash(seed, i) - 0.5) * a;
    const gh = h * (0.95 + j(1, 0.3)), ov = 12 * s, dx = w * (0.36 + j(2, 0.08)), dy = -w * 0.15;
    const A = [x - w / 2, yb], B = [x + w / 2, yb], Bt = [x + w / 2, yb - h], At = [x - w / 2, yb - h], P = [x + j(3, w * 0.06), yb - h - gh];
    if (T2.LIGHT.back) T2.longShadow(ctx, x, yb + 2, w * 0.95, 34 * s, 0.4); else T2.cast(ctx, x + w * 0.35, yb + 2, w * 1.1, w * 0.7, 0.32);
    // side wall (away from the sun)
    const side = [B, [B[0] + dx, B[1] + dy], [Bt[0] + dx, Bt[1] + dy], Bt];
    T2.roundPoly(ctx, side, 4 * s, seed + 1); ctx.fillStyle = T2.lo(GR2, 0.42); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.35; for (let r = 1; r < 4; r++) { const yy = yb - h * r / 4 + j(10 + r, 6); ctx.beginPath(); ctx.moveTo(B[0], yy); ctx.lineTo(B[0] + dx, yy + dy); T2.stroke(ctx, 2 * s, T2.lo(GR2, 0.7)); } ctx.restore();
    T2.roundPoly(ctx, side, 4 * s, seed + 1); T2.stroke(ctx, 3.5 * s, T2.ink(GR2));
    // roof plane over the side wall
    const E = [Bt[0] + ov, Bt[1] + ov * 0.5], roof = [P, [P[0] + dx, P[1] + dy], [E[0] + dx, E[1] + dy], E];
    T2.smooth(ctx, T2.wobble(roof, 3 * s, seed + 2, 16 * s)); ctx.fillStyle = T2.litGrad(ctx, P[0], P[1], E[0] + dx - P[0], E[1] - P[1], T2.lo(thatch, 0.15), { k1: 0.25, k2: 0.35 }); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 26; i++) { const u = (i + U.hash(seed, i, 20) * 0.6) / 26, sx = P[0] + dx * u, sy = P[1] + dy * u, ex = E[0] + dx * u, ey = E[1] + dy * u, k = 0.6 + 0.45 * U.hash(seed, i, 21);
      ctx.globalAlpha = 0.25 + 0.3 * U.hash(seed, i, 22); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (ex - sx) * k, sy + (ey - sy) * k); T2.stroke(ctx, 2 * s, i % 3 ? T2.lo(thatch, 0.6) : T2.hi(thatch, 0.5)); }
    ctx.restore();
    // ragged eave: strands hanging below the edge
    ctx.save(); for (let i = 0; i < 12; i++) { const u = i / 11, ex = E[0] + dx * u, ey = E[1] + dy * u, L = (6 + 10 * U.hash(seed, i, 30)) * s; ctx.beginPath(); ctx.moveTo(ex, ey - 2); ctx.lineTo(ex + 2 * s, ey + L); T2.stroke(ctx, 2.5 * s, T2.lo(thatch, 0.45)); } ctx.restore();
    T2.smooth(ctx, T2.wobble(roof, 3 * s, seed + 2, 16 * s)); T2.stroke(ctx, 3.5 * s, T2.ink(thatch));
    // front gable of fitted stones
    const front = [A, B, Bt, [P[0], P[1] + 10 * s], At];
    T2.roundPoly(ctx, front, 5 * s, seed + 3); ctx.fillStyle = T2.litGrad(ctx, A[0], P[1], w, yb - P[1], GR2, { k1: 0.4, k2: 0.25 }); ctx.fill();
    ctx.save(); ctx.clip();
    let yy = yb, r = 0;
    while (yy > P[1]) {
      const rh = (11 + 7 * U.hash(seed, r, 40)) * s; let xx = A[0] - U.hash(seed, r, 41) * 20 * s, q = 0;
      while (xx < B[0]) { const sw = (16 + 20 * U.hash(seed, r, q, 42)) * s;
        ctx.globalAlpha = 0.5; T2.roundPoly(ctx, [[xx + 1, yy - rh + 1], [xx + sw - 1, yy - rh + 1 + j(r * 9 + q, 2)], [xx + sw - 1, yy - 1], [xx + 1, yy - 1]], rh * 0.35, seed + r * 13 + q);
        ctx.fillStyle = U.hash(seed, r, q, 43) > 0.6 ? T2.hi(GR2, 0.3) : U.hash(seed, r, q, 43) < 0.2 ? T2.lo(GR2, 0.15) : 'rgba(0,0,0,0)'; ctx.fill();
        ctx.globalAlpha = 0.45; T2.stroke(ctx, 1.6 * s, T2.lo(GR2, 0.6)); xx += sw; q++; }
      yy -= rh; r++;
    }
    ctx.globalAlpha = 1; T2.innerShade(ctx, A[0], P[1], w, yb - P[1], 0.3);
    ctx.restore();
    // doorway: trapezoid with a dark inside and a stone lintel
    const dw = w * 0.17, dh = h * 0.78, door = [[x - dw, yb], [x + dw, yb], [x + dw * 0.72, yb - dh], [x - dw * 0.72, yb - dh]];
    T2.roundPoly(ctx, door, 3 * s, seed + 5); ctx.fillStyle = T2.vGrad(ctx, yb - dh, yb, [[0, '#1E1714'], [1, '#3E3127']]); ctx.fill(); T2.stroke(ctx, 3 * s, T2.ink(GR2));
    ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x - dw * 0.72 + 3 * s, yb - dh + 4 * s); ctx.lineTo(x - dw + 3 * s, yb - 2); T2.stroke(ctx, 3 * s, T2.lo('#3E3127', 0.2)); ctx.restore();
    T2.stone(ctx, x - dw * 0.95, yb - dh - 9 * s, dw * 1.9, 10 * s, { col: '#D8CFBB', seed: seed + 6, lw: 2.5 * s, cracks: false });
    if (win) { const wx = x + w * 0.3, wy = yb - h * 0.62; T2.roundPoly(ctx, [[wx - 8 * s, wy + 18 * s], [wx + 8 * s, wy + 18 * s], [wx + 6 * s, wy - 8 * s], [wx - 6 * s, wy - 8 * s]], 2 * s, seed + 7); ctx.fillStyle = '#2A211C'; ctx.fill(); T2.stroke(ctx, 2.5 * s, T2.ink(GR2)); }
    T2.backLit(ctx, (k) => T2.roundPoly(k, front, 5 * s, seed + 3, false), P[1], yb, { a: 0.3, w: 4 * s });
    T2.roundPoly(ctx, front, 5 * s, seed + 3); T2.stroke(ctx, 4 * s, T2.ink(GR2));
    // thick thatch edge along the gable, lit left half, shaded right half
    const L0 = [At[0] - ov, At[1] + ov * 0.5], th = 13 * s;
    for (const [a, b, lit] of [[L0, P, true], [P, E, false]]) {
      const n = [b[1] - a[1], -(b[0] - a[0])], nl = Math.hypot(...n); const o = [n[0] / nl * th * (lit ? 1 : -1), n[1] / nl * th * (lit ? 1 : -1)];
      const q = [a, b, [b[0] - o[0] * 0.2, b[1] + Math.abs(o[1]) + th * 0.3], [a[0] - o[0] * 0.2, a[1] + th]];
      const band = [[a[0], a[1] - th * 0.6], [b[0], b[1] - th * 0.6], [b[0], b[1] + th * 0.5], [a[0], a[1] + th * 0.5]];
      T2.smooth(ctx, T2.wobble(band, 2.5 * s, seed + (lit ? 8 : 9), 10 * s)); ctx.fillStyle = lit ? T2.hi(thatch, 0.25) : T2.lo(thatch, 0.25); ctx.fill();
      ctx.save(); ctx.clip(); for (let i = 0; i < 18; i++) { const u = i / 17, px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(px, py - th * 0.6); ctx.lineTo(px + (lit ? -4 : 4) * s, py + th * 0.5); T2.stroke(ctx, 1.8 * s, T2.lo(thatch, 0.55)); } ctx.restore();
      T2.smooth(ctx, T2.wobble(band, 2.5 * s, seed + (lit ? 8 : 9), 10 * s)); T2.stroke(ctx, 3.5 * s, T2.ink(thatch)); void q;
    }
  }


  // a llama in style v2: four legs (far pair darker), fluffy wool outline, fur strokes, shaded body, rim light, banana ears.
  // feet at (x,y), h = height to the ear tips in px, faces left (flip: faces right). t: small idle motion (chewing, ear flick, tail)
  function llama2(ctx, x, y, h, t, { flip = false, seed = 7, wool = '#EADBC0', face = '#F3E9D6' } = {}) {
    const s = h / 420, P = T2;
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
    const fluff = (cx, cy, rx, ry, n, amp, sd) => { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + (i % 2 ? amp : -amp * 0.4) * (0.6 + 0.8 * U.hash(sd, i)); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return pts; };
    const leg = (x0, kneeDx, col, ph) => { const sw = Math.sin(t * 1.3 + ph) * 2; ctx.beginPath(); ctx.moveTo(x0 - 11, -150); ctx.quadraticCurveTo(x0 - 13 + kneeDx, -80, x0 - 8 + sw, -10); ctx.lineTo(x0 + 9 + sw, -10); ctx.quadraticCurveTo(x0 + 13 + kneeDx, -80, x0 + 12, -150); ctx.closePath();
      ctx.fillStyle = P.litGrad(ctx, x0 - 12, -150, 24, 140, col, { k1: 0.2, k2: 0.4 }); ctx.fill(); P.stroke(ctx, 5, P.ink(col));
      ctx.beginPath(); ctx.ellipse(x0 + sw, -6, 14, 8, 0, 0, Math.PI * 2); ctx.fillStyle = '#3A2E28'; ctx.fill(); P.stroke(ctx, 4, OL); };
    // far legs (in shadow), then body, then near legs
    leg(-62, 4, P.lo(wool, 0.35), 1); leg(78, -4, P.lo(wool, 0.35), 2);
    // tail
    const tail = P.wobble(fluff(150, -222 + Math.sin(t * 2) * 3, 26, 20, 10, 0.25, seed + 3), 2, seed, 8);
    P.smooth(ctx, tail); ctx.fillStyle = P.litGrad(ctx, 124, -244, 52, 40, wool); ctx.fill(); P.stroke(ctx, 5, P.ink(wool));
    // body: fluffy oval, wool lumps along the outline
    const bodyPts = fluff(30, -205, 138, 66, 26, 0.09, seed);
    const body = (k) => P.smooth(k, bodyPts, true, false);
    ctx.beginPath(); body(ctx); ctx.fillStyle = P.litGrad(ctx, -108, -271, 276, 132, wool, { k1: 0.3, k2: 0.35 }); ctx.fill();
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
    ctx.globalAlpha = 0.4; const ub = ctx.createLinearGradient(0, -200, 0, -140); ub.addColorStop(0, 'rgba(0,0,0,0)'); ub.addColorStop(1, P.LIGHT.cool); ctx.fillStyle = ub; ctx.fillRect(-120, -210, 300, 80);
    for (let i = 0; i < 46; i++) { const fx = -95 + U.hash(seed, i, 1) * 245, fy = -260 + U.hash(seed, i, 2) * 105; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(fx, fy, 7 + 5 * U.hash(seed, i, 3), Math.PI * 0.15, Math.PI * 0.95); P.stroke(ctx, 3, i % 3 ? P.lo(wool, 0.45) : P.hi(wool, 0.6)); }
    ctx.restore(); P.backLit(ctx, body, -271, -140, { a: 0.28, w: 7 });
    ctx.beginPath(); body(ctx); P.stroke(ctx, 6, P.ink(wool));
    leg(-92, 6, wool, 3); leg(104, -6, wool, 4);
    // neck: a thick woolly column rising at the front
    const neckPts = P.wobble([[-70, -240], [-118, -250], [-150, -370], [-112, -380]], 6, seed + 5, 18);
    const neck = (k) => P.smooth(k, neckPts, true, false);
    ctx.beginPath(); neck(ctx); ctx.fillStyle = P.litGrad(ctx, -150, -380, 80, 140, wool); ctx.fill();
    ctx.save(); ctx.beginPath(); neck(ctx); ctx.clip(); for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(-128 + U.hash(seed, i, 6) * 40, -360 + i * 10, 7, Math.PI * 0.2, Math.PI); P.stroke(ctx, 2.6, P.lo(wool, 0.45)); } ctx.restore();
    P.backLit(ctx, neck, -380, -240, { a: 0.25, w: 6 }); ctx.beginPath(); neck(ctx); P.stroke(ctx, 6, P.ink(wool));
    // head: long face, snout to the left, ears up
    const chew = Math.sin(t * 5) * 1.5;
    for (const [ex, rot, sh] of [[-118, 0.18, 0.3], [-138, -0.12, 0]]) { ctx.save(); ctx.translate(ex, -410); ctx.rotate(rot + Math.sin(t * 0.9 + ex) * 0.04); const ear = [[-7, 0], [-10, -30], [-2, -52], [6, -34], [7, 0]];
      P.smooth(ctx, ear); ctx.fillStyle = P.lo(face, sh); ctx.fill(); P.stroke(ctx, 5, P.ink(face)); ctx.beginPath(); ctx.moveTo(-1, -6); ctx.quadraticCurveTo(-4, -28, -1, -42); P.stroke(ctx, 3.5, '#C9A08A'); ctx.restore(); }
    const headPts = P.wobble([[-112, -418], [-160, -416], [-196, -392 + chew * 0.3], [-198, -372 + chew], [-160, -366], [-110, -376]], 3, seed + 9, 14);
    const head = (k) => P.smooth(k, headPts, true, false);
    ctx.beginPath(); head(ctx); ctx.fillStyle = P.litGrad(ctx, -200, -420, 90, 56, face); ctx.fill(); P.backLit(ctx, head, -420, -366, { a: 0.22, w: 5 }); ctx.beginPath(); head(ctx); P.stroke(ctx, 6, P.ink(face));
    ell(ctx, -140, -400, 7, 8, OL); ell(ctx, -142, -403, 2.4, 2.4, '#fff');
    ctx.beginPath(); ctx.moveTo(-150, -411); ctx.quadraticCurveTo(-140, -416, -130, -410); P.stroke(ctx, 3, OL);
    ctx.beginPath(); ctx.ellipse(-190, -386, 4, 3, 0.5, 0, Math.PI * 2); ctx.fillStyle = '#3A2E28'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-197, -375 + chew); ctx.quadraticCurveTo(-185, -371 + chew, -174, -374); P.stroke(ctx, 3, P.lo(face, 0.6));
    ctx.restore();
  }

  // the ridge city in the new style: an organic hill, terraces of individual worn stones, grass tufts, varied houses
  function ridgeCity2(ctx, cx, topY, s, seed = 5) {
    const n = 6, dy = 44 * s, h0 = 300 * s, dxs = 46 * s;
    const L = (i) => cx - h0 - i * dxs + (U.hash(seed, i, 1) - 0.5) * 14 * s, R = (i) => cx + h0 + i * dxs + (U.hash(seed, i, 2) - 0.5) * 14 * s;
    // the hill under the city
    const hill = T2.wobble([[L(n) - 900 * s, topY + n * dy + 1500 * s], [L(n) - 60 * s, topY + n * dy - 10 * s], [R(n) + 60 * s, topY + n * dy - 10 * s], [R(n) + 900 * s, topY + n * dy + 1500 * s]], 22 * s, seed + 3, 40);
    T2.smooth(ctx, hill); ctx.fillStyle = T2.litGrad(ctx, L(n) - 400 * s, topY, (R(n) - L(n)) + 800 * s, 1200 * s, '#7E8A52', { k1: 0.3, k2: 0.4 }); ctx.fill();
    ctx.save(); ctx.clip();
    { const g = ctx.createLinearGradient(0, topY + n * dy, 0, topY + n * dy + 420 * s); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, T2.css(T2.rgbOf(T2.LIGHT.cool), 0.35)); ctx.fillStyle = g; ctx.fillRect(cx - 2000, topY + n * dy, 4000, 1600 * s); }
    for (let r = 0; r < 9; r++) T2.grassBand(ctx, cx - 1100 * s, cx + 1100 * s, (x) => topY + n * dy + (30 + r * 34) * s + (U.noise1(x * 0.01, r) - 0.5) * 20, (12 + r * 1.5) * s, seed * 50 + r, '#6D8F40', 0, 0.45);
    for (let i = 0; i < 40; i++) T2.bush(ctx, cx + (U.hash(seed, i, 3) - 0.5) * 1400 * s, topY + n * dy + (40 + U.hash(seed, i, 4) * 500) * s, (20 + 24 * U.hash(seed, i, 5)) * s, seed * 3 + i, '#55803C', 0.1); ctx.restore();
    T2.smooth(ctx, hill); T2.stroke(ctx, 5 * s, T2.ink('#7E8A52'));
    for (let i = n - 1; i >= 0; i--) {
      const y0 = topY + i * dy, y1 = y0 + dy, a = L(i), b = R(i), gy = y0 + dy * 0.36;
      const top = (x) => y0 + (U.noise1(x * 0.01, seed + i) - 0.5) * 6 * s;
      // retaining wall: rows of separate stones of different widths, offset per row
      ctx.save(); T2.roundPoly(ctx, [[a, gy - 4], [b, gy - 4], [b + 6 * s, y1 + 2], [a - 6 * s, y1 + 2]], 8 * s, seed + i); ctx.fillStyle = T2.lo(GR2, 0.55); ctx.fill(); ctx.clip();
      for (let r = 0; r < 2; r++) { const ry = gy + (y1 - gy) * r / 2, rh = (y1 - gy) / 2; let x = a - 10 - U.hash(seed, i, r, 6) * 30 * s, q = 0;
        while (x < b) { const sw = (34 + 46 * U.hash(seed, i, r, q, 7)) * s; T2.stone(ctx, x + 1.5, ry + 1.5, sw - 3, rh - 3, { col: T2.mix(GR2, '#B8AE98', U.hash(seed, i, r, q, 8) * 0.6), seed: seed * 100 + i * 37 + r * 11 + q, lw: 2 * s, cracks: U.hash(seed, i, q, 9) > 0.7 }); x += sw; q++; } }
      // light falls from the left: the right end of every wall is in shade
      const gsh = ctx.createLinearGradient(a, 0, b, 0); gsh.addColorStop(0, 'rgba(255,233,184,0.18)'); gsh.addColorStop(0.55, 'rgba(0,0,0,0)'); gsh.addColorStop(1, T2.css(T2.rgbOf(T2.LIGHT.cool), 0.35)); ctx.fillStyle = gsh; ctx.fillRect(a - 10, gy - 10, b - a + 20, y1 - gy + 20);
      ctx.restore();
      // grass top (seen slightly from above), sunny on the left
      const gpts = []; for (let x = a; x < b; x += 20 * s) gpts.push([x, top(x)]); gpts.push([b, top(b)], [b + 3 * s, gy + 2], [a - 3 * s, gy + 2]);
      T2.roundPoly(ctx, gpts, 5 * s, seed + i); ctx.fillStyle = T2.litGrad(ctx, a, y0, b - a, gy - y0, i ? '#86A852' : '#B4A878', { k1: 0.35, k2: 0.3 }); ctx.fill();
      ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; const ao = ctx.createLinearGradient(0, y0, 0, y0 + 12 * s); ao.addColorStop(0, T2.LIGHT.cool); ao.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = ao; ctx.fillRect(a - 10, y0 - 4, b - a + 20, 20 * s); ctx.restore();
      T2.roundPoly(ctx, gpts, 5 * s, seed + i); T2.stroke(ctx, 3.5 * s, T2.ink('#86A852'));
      if (i) T2.grassBand(ctx, a + 8 * s, b - 8 * s, () => gy + 3, 16 * s, seed * 11 + i, '#6F9442', 0, 0.8);
    }
    // houses: different sizes, roof heights, thatch tones; one has a window niche
    const HS = [[-220, 104, 64, 0, '#C99A4E'], [-78, 132, 78, 1, '#BF8F45'], [70, 108, 60, 0, '#D2A85E'], [212, 122, 72, 1, '#C3934A']];
    for (const [hx, hw, hh, win, tc] of HS) hut2(ctx, cx + hx * s, topY + 2 * s, hw * s, hh * s, s, seed * 13 + hx, { thatch: tc, win: !!win });
    T2.grassBand(ctx, L(0) + 10 * s, R(0) - 10 * s, () => topY + 4 * s, 13 * s, seed + 77, '#8E9A55', 0, 0.35);
  }

  SH.outro = (ctx, t, lt, d) => {
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    // the sun sets BEHIND the scene (300,820): back light -> fronts in shade, glowing rims, long shadows towards the viewer
    T2.setLight({ warm: '#FFE2A8', cool: '#4A3460', haze: '#F2C6A8', dir: [-0.33, -0.94], sun: [300, 820], back: true, rim: '#FFD592' });
    // sky: deep at the top, glowing at the horizon, a big soft sun
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#9C6C8E'], [0.28, '#E2866E'], [0.5, '#F6B27C'], [0.62, '#FCD9A6'], [1, '#FCE6C0']]); ctx.fillRect(0, 0, W, H);
    { const g = ctx.createRadialGradient(300, 820, 40, 300, 820, 620); g.addColorStop(0, 'rgba(255,244,210,0.95)'); g.addColorStop(0.18, 'rgba(255,226,160,0.55)'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(300, 820, 84, 0, Math.PI * 2); ctx.fillStyle = '#FFF3D2'; ctx.fill(); }
    // clouds: every one a different shape and size, slowly drifting
    cam(ctx, c, () => {
      for (const [x, y, s, sd] of [[140, 430, 0.9, 3], [760, 330, 1.25, 8], [1010, 600, 0.7, 13], [520, 640, 0.55, 21]]) T2.cloud(ctx, x + t * 6 * s, y, s, sd, { top: '#FFE7C4', bottom: '#C48C9A' });
    }, 0.12);
    // depth: far ranges pale and lilac, nearer ones richer and darker
    cam(ctx, c, () => T2.range(ctx, 301, 1000, 300, '#7D6E9A', { depth: 0.72, lw: 0, f: 1 / 300, snow: 0.6 }), 0.2);
    cam(ctx, c, () => T2.range(ctx, 121, 1040, 170, '#8B6F78', { depth: 0.45, lw: 2.5, f: 1 / 380 }), 0.3);
    cam(ctx, c, () => {
      peak2(ctx, 820, 1180, 470, 660, 3, 0.22);
      ridgeCity2(ctx, 540, 1040, 0.95);
      // a llama grazing on the lowest terrace: far away, so small (perspective), standing ON the terrace grass, its shadow towards us
      T2.longShadow(ctx, 975, 1258, 80, 40, 0.35);
      llama2(ctx, 975, 1257, 190, t, { flip: false });
      // ground: soft wavy edge, hazy and light far away, rich and dark near the camera
      const gtop = (x) => 1500 + (U.noise1(x * 0.006, 41) - 0.5) * 26;
      const gp = []; for (let x = -1200; x <= 2400; x += 40) gp.push([x, gtop(x)]); gp.push([2400, 3200], [-1200, 3200]);
      T2.smooth(ctx, gp); ctx.fillStyle = T2.vGrad(ctx, 1480, 2000, [[0, '#D4BC82'], [0.3, '#A48F58'], [1, '#5E5032']]); ctx.fill();
      ctx.save(); ctx.clip();
      // sunlight pooling on the left, shade to the right
      const gl = ctx.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, 'rgba(255,226,168,0.12)'); gl.addColorStop(1, T2.css(T2.rgbOf('#4A3460'), 0.18)); ctx.fillStyle = gl; ctx.fillRect(-1200, 1450, 3600, 1800);
      // soil patches
      for (let i = 0; i < 26; i++) { const px = -100 + U.hash(91, i) * 1300, py = 1530 + U.hash(92, i) * 420, r = 30 + 70 * U.hash(93, i); ctx.globalAlpha = 0.18; ctx.fillStyle = i % 2 ? '#7A6438' : '#D8C690';
        T2.smooth(ctx, T2.wobble([[px - r, py], [px, py - r * 0.25], [px + r, py], [px, py + r * 0.25]], r * 0.2, i, r * 0.3)); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.restore();
      T2.smooth(ctx, gp.slice(0, -2), false); T2.stroke(ctx, 4.5, T2.ink('#A8955C'));
      // tufts get bigger towards the camera (rows further down); pebbles in between
      for (let r = 0; r < 7; r++) { const y = 1520 + r * 64 + r * r * 4; T2.grassBand(ctx, -150 + (r % 2) * 40, 1250, () => y + (U.noise1(r * 3.1, 5) - 0.5) * 30, 18 + r * 7, 300 + r, '#7E9446', 0, 0.22 + r * 0.03); }
      for (let i = 0; i < 18; i++) T2.pebble(ctx, U.hash(81, i) * 1100, 1540 + U.hash(82, i) * 380, 6 + 12 * U.hash(83, i) * (1 + U.hash(82, i)), 800 + i);
      // the bench stone: worn, cracked, with its shadow to the right
      T2.cast(ctx, 760, 1610, 440, 260, 0.35);
      // the bench as a real block: a top face catching the low sun (you can sit on it), a front face in shade, the legs hang down it
      const BX0 = 470, BX1 = 790;
      T2.longShadow(ctx, (BX0 + BX1) / 2, 1710, BX1 - BX0, 300, 0.42);
      T2.stone(ctx, BX0, 1620, BX1 - BX0, 90, { col: '#CFC5B0', seed: 44, lw: 6, moss: 0.5 });
      { const top = [[BX0 + 4, 1624], [BX1 - 4, 1624], [BX1 + 12, 1578], [BX0 + 22, 1578]]; T2.roundPoly(ctx, top, 14, 45); ctx.fillStyle = T2.vGrad(ctx, 1578, 1624, [[0, '#FBEBC8'], [1, '#D9CDB2']]); ctx.fill();
        ctx.save(); ctx.clip(); for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.25; ctx.fillStyle = T2.lo('#E6DDC8', 0.5); ctx.beginPath(); ctx.ellipse(BX0 + 30 + U.hash(46, i) * (BX1 - BX0 - 60), 1584 + U.hash(47, i) * 34, 3 + U.hash(48, i) * 5, 2 + U.hash(49, i) * 2, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
        T2.roundPoly(ctx, top, 14, 45); T2.stroke(ctx, 6, T2.ink('#CFC5B0')); }
      // the two workers REACT: the blue one points at the city in awe, the red one smiles and nods, both laugh at "waterproofed"
      const tW = S.wt(12, 'waterproofed'), tP = S.shot('outro').t0 + 1.0;
      const W1f = t >= tW ? 'laugh' : t >= tP + 0.8 ? 'smile' : 'neutral', W2f = t >= tW ? 'smile' : t >= tP ? 'wow' : 'neutral';
      for (const [wx, wt, wi, wc, o2] of [[550, t, 1, '#8F3E2E', { face: W1f, nod: t >= tP + 0.8 ? 1 : 0, look: -0.6 }], [710, t + 0.6, 4, '#5E6E8C', Object.assign({ face: W2f, look: -1, nod: t >= tW ? 1 : 0 }, t >= tP && t < tW ? { point: [-85, -490], pointHand: 'l' } : {})]]) {
        T2.longShadow(ctx, wx, 1712, 95, 260, 0.38);
        worker(ctx, wx, 1600, 0.9, Object.assign({ t: wt, pose: 'perch', knee: 34, drop: 112 / 0.9, i: wi, col: wc }, o2));
      }
      T2.longShadow(ctx, 290, 1517, 150, 420, 0.42);
      K(ctx, { x: 290, y: 1515, t, pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
      T2.grassBand(ctx, 170, 420, () => 1527, 26, 77, '#748C40', 0, 0.35);
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Hagia Sophia', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'WATERPROOF', 540, 470, { size: 62, t, t0: S.wt(12, 'waterproofed'), red: true, rot: -0.03 });
  };

  // ---------- words on screen ----------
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
  const W1 = (t) => [t, 1, 540, 1000];
  // cut exactly on the strike nearest a word, so the cut and the hit land together
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    years: [[S.stampYears, 1.35, 330, 1450], W1(S.stampFeet)],
    tools: [[onHit(S.chiselHits, S.wt(2, 'only')), 1.35, 620, 1300]],
    quarry: [[onHit(S.hammerHits, S.wt(3, 'wedges')), 1.45, 420, 1250]],
    pound: [[onHit(S.poundHits, S.wt(5, 'until')), 1.45, 520, 1250]],
    walls: [[S.trapT, 1.4, 440, 1250]],
    quake: [[S.quake.bounce, 1.35, 400, 1250], W1(S.quake.settle)],
    rain: [[S.stamp80, 1.3, 400, 1350]],
    layers: [[S.drain.t0, 1.4, 694, 1300]],
    below: [[S.wt(10, 'foundations'), 1.3, 440, 1250]],
    terraces: [[S.wt(11, 'layers'), 1.4, 520, 1230]],
    outro: [[S.wt(12, 'basically'), 1.4, 480, 1400], W1(S.endCard - 0.3)],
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
