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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'med', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f)); return `rgb(${c.join(',')})`; }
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
  const toDev = (ctx, p) => ctx.getTransform().transformPoint(new DOMPoint(p[0], p[1]));
  function devLine(ctx, pts, w, col, z) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (col === 'rope') rope(ctx, pts.map((p) => [p.x, p.y]), w * z); else ln(ctx, pts.map((p) => [p.x, p.y]), w * z, col); ctx.restore(); }
  // Karim's hand target (local space) -> world point, with the same arm drag the renderer uses (tip lags 0.1 s)
  const kHand = (kx, ky, tgt, t, step = 0) => { const bob = step ? -Math.abs(Math.sin(t * Math.PI * 1.5)) * 14 * step : Math.sin(t * 2.1) * 4; return [kx + KS * tgt[0], ky + KS * (-120 + bob + tgt[1])]; };
  // a worker's hand (local) -> world
  const wHand = (x, y, s, h, flip = false) => [x + (flip ? -1 : 1) * h[0] * s, y + h[1] * s];
  // the pound cycle used by everyone who shapes stone (1.0 Hz): q=0..1, hit (lowest) at t = n + 0.62 for the hand tip
  const poundY = (t, top, bot) => { const q = (((t + 0.27) % 1) + 1) % 1; if (q < 0.65) return lerp(bot, top, ease.inOutQuad(q / 0.65)); if (q < 0.77) return top; if (q < 0.87) return lerp(top, bot, ease.inQuad((q - 0.77) / 0.1)); return bot; };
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
  // =====================================================================================================
  // Ep 09 Notre-Dame: building parts (Stil v2). Limestone, Paris sky, facade, board, timber, gargoyle.
  // =====================================================================================================
  const T2 = globalThis.ST;
  const LS = '#E6DAC0', LM = '#D2C5A8', LD = '#A89E96', LINK = '#6B5F66';
  const WOOD1 = '#A67C4A', WOOD2 = '#7A5530', WOOD3 = '#5C3F22';
  const SEINE = '#6F95B0';
  const dayLight = (o = {}) => T2.setLight(Object.assign({ dir: [-0.62, -0.78], sun: [160, 260], back: false, warm: '#FFF1D2', cool: '#5E6A96', haze: '#E6EAF2', rim: '#FFF6DC' }, o));
  // shadow that fits the light: sun behind the scene -> long shadow to the viewer, otherwise a soft cast shadow to the right
  const dsh = (ctx, x, y, w, len, a = 0.35) => { if (T2.LIGHT && T2.LIGHT.back) T2.longShadow(ctx, x, y, w, len, a); else T2.cast(ctx, x - w * 0.45, y, w, len * 0.55, a); };
  const css = (hex, a) => T2.css(T2.rgbOf(hex), a);

  // ---- sky: Paris, soft and bauschig. mood: 'day' | 'dusk' | 'rain' | 'night'
  function pSky(ctx, t, c, mood = 'day') {
    const M = {
      day: [[0, '#7FA7D0'], [0.32, '#B3CBE2'], [0.58, '#EDE6D2'], [1, '#F8ECD4']],
      dusk: [[0, '#2E2748'], [0.28, '#7A3F58'], [0.5, '#D9733E'], [0.7, '#F4A85C'], [1, '#F9D595']],
      rain: [[0, '#6F7C8E'], [0.4, '#9AA6B4'], [0.75, '#C3C9CF'], [1, '#D8D8D2']],
      night: [[0, '#1E2142'], [0.4, '#3C4570'], [0.75, '#7C7A9C'], [1, '#C79A8C']],
    }[mood];
    ctx.fillStyle = T2.vGrad(ctx, 0, H, M); ctx.fillRect(0, 0, W, H);
    if (mood === 'day') { const g = ctx.createRadialGradient(160, 260, 20, 160, 260, 700); g.addColorStop(0, 'rgba(255,248,214,0.8)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const cl = { day: ['#FFFBF0', '#BFC7DA'], dusk: ['#FFD59A', '#8A4A66'], rain: ['#B9C1CB', '#7C8796'], night: ['#8A8DB8', '#3C406A'] }[mood];
    cam(ctx, c, () => {
      for (const [x, y, s, sd] of [[120, 360, 1.0, 3], [800, 270, 1.3, 8], [1000, 560, 0.7, 13], [460, 480, 0.6, 21], [-80, 640, 0.8, 5]]) T2.cloud(ctx, ((x + t * 7 * s + 300) % 1700) - 300, y, s, sd, { top: cl[0], bottom: cl[1] });
    }, 0.12);
  }
  // ---- the ground: soft wavy edge, hazy far, rich near; tufts and pebbles
  function pGround(ctx, y, { col0 = '#B5C27C', col1 = '#6E8446', seed = 5, x0 = -1200, x1 = 2400, depth = 480 } = {}) {
    const gt = (x) => y + (U.noise1(x * 0.006, seed) - 0.5) * 22;
    const gp = []; for (let x = x0; x <= x1; x += 40) gp.push([x, gt(x)]); gp.push([x1, y + 3000], [x0, y + 3000]);
    T2.smooth(ctx, gp); ctx.fillStyle = T2.vGrad(ctx, y - 20, y + depth, [[0, col0], [0.4, T2.mix ? col0 : col0], [1, col1]]); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 22; i++) { const px = x0 + U.hash(seed + 1, i) * (x1 - x0), py = y + 40 + U.hash(seed + 2, i) * depth, r = 30 + 70 * U.hash(seed + 3, i); ctx.globalAlpha = 0.16; ctx.fillStyle = i % 2 ? '#6C7A3E' : '#D8D49A'; T2.smooth(ctx, T2.wobble([[px - r, py], [px, py - r * 0.25], [px + r, py], [px, py + r * 0.25]], r * 0.2, i, r * 0.3)); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
    T2.smooth(ctx, gp.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink('#8C9858'));
    for (let r = 0; r < 6; r++) { const yy = y + 24 + r * 58 + r * r * 4; T2.grassBand(ctx, x0 + (r % 2) * 40, x1, () => yy + (U.noise1(r * 3.1 + seed, 5) - 0.5) * 24, 14 + r * 7, seed * 7 + r, '#7E9446', 0, 0.2 + r * 0.03); }
    for (let i = 0; i < 16; i++) T2.pebble(ctx, x0 + U.hash(seed + 4, i) * (x1 - x0), y + 40 + U.hash(seed + 5, i) * depth, 5 + 11 * U.hash(seed + 6, i), 900 + i);
  }
  // ---- Seine band
  function seine(ctx, y0, y1, t, { col = SEINE, glow = null } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, T2.hi(col, 0.3)], [1, T2.lo(col, 0.3)]]); ctx.fillRect(-1200, y0, 3600, y1 - y0);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = -200 + U.hash(11, i) * 1500 + Math.sin(t * 0.6 + i) * 14, y = y0 + 10 + U.hash(12, i) * (y1 - y0 - 20), w = 30 + U.hash(13, i) * 90; ctx.strokeStyle = glow || 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
    ctx.restore(); ln(ctx, [[-1200, y0], [2400, y0]], 5, T2.ink(col));
  }

  // ---- masonry
  const courses = (ctx, x, y, w, h, n, seed, a = 0.3) => { // horizontal joint lines + staggered verticals, drawn inside the current clip/path
    ctx.save(); ctx.strokeStyle = css('#6B5F66', a); ctx.lineWidth = 2.2; ctx.beginPath();
    const rh = h / n; for (let r = 0; r <= n; r++) { ctx.moveTo(x, y + r * rh); ctx.lineTo(x + w, y + r * rh); }
    for (let r = 0; r < n; r++) { let bx = x + ((r % 2) ? 0.5 : 0) * 46 + U.hash(seed, r) * 20; while (bx < x + w) { ctx.moveTo(bx, y + r * rh); ctx.lineTo(bx, y + (r + 1) * rh); bx += 36 + U.hash(seed + 1, Math.round(bx), r) * 40; } }
    ctx.stroke(); ctx.restore();
  };
  // a pointed (gothic) arch path: base centre x, base y, half-width a, height h
  function pointedPath(ctx, x, yb, a, h) {
    const sp = yb - h + a * 1.2; // spring line
    ctx.moveTo(x - a, yb); ctx.lineTo(x - a, sp); ctx.quadraticCurveTo(x - a, yb - h + a * 0.3, x, yb - h); ctx.quadraticCurveTo(x + a, yb - h + a * 0.3, x + a, sp); ctx.lineTo(x + a, yb); ctx.closePath();
  }
  function pointed(ctx, x, yb, a, h, fill, { lw = 4, ring = 0, ringCol = LM } = {}) {
    for (let i = ring; i >= 0; i--) { const k = i * 9; ctx.beginPath(); pointedPath(ctx, x, yb, a + k, h + k * 1.3); ctx.fillStyle = i ? (i % 2 ? ringCol : T2.hi(ringCol, 0.1)) : fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); }
  }
  const stage = (ctx, st, x0, x1, yb, H0, fn, scaf = true, t = 0) => { // draw fn clipped to the built height st (0..1); a timber scaffold marks the working edge
    if (st >= 1) { fn(); return; }
    const top = yb - H0 * st;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, yb - top + 40); ctx.clip(); fn(); ctx.restore();
    if (scaf && st > 0.02) {
      const w = x1 - x0;
      for (let i = 0; i <= 5; i++) { const x = x0 + 10 + (w - 20) * i / 5; ln(ctx, [[x, yb], [x, top - 40]], 8, WOOD2); }
      for (let yy = yb - 90; yy > top - 60; yy -= 130) { rect(ctx, x0 - 6, yy, w + 12, 12, WOOD1, 3.5); }
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.65; ln(ctx, [[x0 + 10 + (w - 20) * i / 5, yb], [x0 + 10 + (w - 20) * (i + 1) / 5, yb - 130]], 5, WOOD2); ctx.restore(); }
    }
  };

  // ---- the west facade. origin: bottom centre. s = scale, st = built fraction (0..1), glow = rose window glow
  function facade(ctx, cx, yb, s, { st = 1, glow = 0.35, scaf = true, t = 0, dark = 0 } = {}) {
    ctx.save(); ctx.translate(cx, yb); ctx.scale(s, s);
    const body = () => {
      // main mass: lit left side, shaded right side (sun comes from the left)
      dsh(ctx, 60, 6, 800, 420, 0.3);
      const block = (x0, x1, y0, y1, seed) => { ctx.beginPath(); ctx.rect(x0, y1, x1 - x0, y0 - y1); ctx.fillStyle = T2.litGrad(ctx, x0, y1, x1 - x0, y0 - y1, LS, { k1: 0.28, k2: 0.34 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, x0, y1, x1 - x0, y0 - y1, Math.max(4, Math.round((y0 - y1) / 38)), seed); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); };
      block(-380, 380, 0, -330, 3);               // lower zone with portals
      block(-380, -195, -330, -800, 4);           // left tower
      block(195, 380, -330, -800, 5);             // right tower
      block(-195, 195, -330, -640, 6);            // centre section (rose window)
      // buttress piers: vertical bands that divide the facade
      for (const px of [-195, 195]) { rect(ctx, px - 18, -800, 36, 800, css(LM, 0.55), 0); ln(ctx, [[px - 18, -800], [px - 18, 0]], 3, T2.ink(LINK)); ln(ctx, [[px + 18, -800], [px + 18, 0]], 3, T2.ink(LINK)); }
      for (const px of [-380, 380]) { rect(ctx, px - (px < 0 ? 0 : 30), -800, 30, 800, css(LM, 0.5), 0); }
      // portals: three pointed arches with stepped rings and dark door openings
      for (const [px, a, h, ring] of [[-285, 50, 190, 3], [0, 62, 240, 4], [285, 50, 190, 3]]) { pointed(ctx, px, 0, a, h, '#3B3040', { ring, ringCol: LM }); ln(ctx, [[px, 0], [px, -h + a * 1.2]], 4, '#241C2A'); rect(ctx, px - a - 14, -60, 6, 60, 0, 0); }
      // gallery of kings: a row of small niches
      rect(ctx, -380, -350, 760, 26, css(LM, 0.9), 4);
      for (let i = 0; i < 28; i++) { const nx = -366 + i * 27.2; ctx.beginPath(); pointedPath(ctx, nx + 10, -328, 9, 18); ctx.fillStyle = '#5A4C5C'; ctx.fill(); ell(ctx, nx + 10, -336, 4, 5, LS); }
      // tall paired windows in the towers (middle zone)
      for (const tx of [-287, 287]) for (const dx of [-26, 26]) pointed(ctx, tx + dx, -392, 17, 184, '#2C2535', { lw: 3.5, ring: 1 });
      // rose window: a wheel of spokes with warm glass, set in a square surround
      const RX = 0, RY = -486, RR = 98;
      rect(ctx, RX - 112, RY - 112, 224, 224, css(LM, 0.9), 4);
      ell(ctx, RX, RY, RR + 8, RR + 8, LD, 5);
      const gl = ctx.createRadialGradient(RX, RY, 6, RX, RY, RR); gl.addColorStop(0, '#FFD66E'); gl.addColorStop(0.5, '#D9524A'); gl.addColorStop(1, '#2F4C9C');
      ell(ctx, RX, RY, RR, RR, '#2D2A4A', 0); ctx.save(); ctx.globalAlpha = 0.55 + glow; ell(ctx, RX, RY, RR, RR, gl, 0); ctx.restore();
      ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = LS; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(RX + Math.cos(a) * 24, RY + Math.sin(a) * 24); ctx.lineTo(RX + Math.cos(a) * RR, RY + Math.sin(a) * RR); ctx.stroke(); ell(ctx, RX + Math.cos(a + 0.26) * 62, RY + Math.sin(a + 0.26) * 62, 15, 15, null, 0); ctx.beginPath(); ctx.arc(RX + Math.cos(a + 0.26) * 66, RY + Math.sin(a + 0.26) * 66, 17, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); ell(ctx, RX, RY, 24, 24, LS, 4); ell(ctx, RX, RY, RR, RR, null, 6);
      // slim arcade under the roof line of the centre, belfry openings in the towers
      rect(ctx, -195, -668, 390, 28, css(LM, 0.9), 4);
      for (let i = 0; i < 14; i++) { const ax = -186 + i * 27.6; ctx.beginPath(); pointedPath(ctx, ax + 8, -640, 8, 26); ctx.fillStyle = '#4B3F50'; ctx.fill(); }
      for (const tx of [-287, 287]) { for (const dx of [-30, 30]) { pointed(ctx, tx + dx, -610, 21, 170, '#2A2230', { lw: 3.5, ring: 1 }); for (let q = 0; q < 6; q++) ln(ctx, [[tx + dx - 18, -590 - q * 22], [tx + dx + 18, -580 - q * 22]], 3, '#5A4A5C'); } rect(ctx, tx - 98, -810, 196, 18, css(LM, 0.95), 4); for (let q = 0; q < 6; q++) rect(ctx, tx - 98 + q * 36, -832, 24, 24, LS, 3.5); }
      // soft ambient shade on the right half (sun is left)
      ctx.save(); const sg = ctx.createLinearGradient(-380, 0, 380, 0); sg.addColorStop(0, 'rgba(255,240,200,0.10)'); sg.addColorStop(0.55, 'rgba(0,0,0,0)'); sg.addColorStop(1, css('#5E6A96', 0.30)); ctx.fillStyle = sg; ctx.fillRect(-380, -830, 760, 830); ctx.restore();
      if (dark > 0) { ctx.save(); ctx.globalAlpha = dark; ctx.fillStyle = '#2A1E3A'; ctx.fillRect(-390, -840, 780, 850); ctx.restore(); }
    };
    stage(ctx, st, -400, 400, 0, 840, body, scaf, t);
    ctx.restore();
  }
  // a plain stone block (carried, hoisted, placed)
  const limeBlock = (ctx, x, y, w, h, seed = 1, o = {}) => T2.stone(ctx, x, y, w, h, Object.assign({ col: LM, seed, lw: 5, cracks: false }, o));

  // ---- the wooden board (a Holzbrett-Tafel): planks, frame, rope hangers. Only the board is visible, Karim is gone.
  function board(ctx, t) {
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#3C2A1C'], [1, '#2A1C12']]); ctx.fillRect(0, 0, W, H);
    // the board itself
    const X0 = 60, X1 = 1020, Y0 = 300, Y1 = 1470, n = 5, pw = (X1 - X0) / n;
    ctx.save(); ctx.globalAlpha = 0.45; rect(ctx, X0 + 14, Y0 + 20, X1 - X0, Y1 - Y0, '#000', 0, 18); ctx.restore();
    for (let i = 0; i < n; i++) {
      const x = X0 + i * pw, col = ['#A9804C', '#9C7442', '#B08652', '#966C3D', '#A67C48'][i];
      ctx.beginPath(); ctx.rect(x, Y0, pw + 1, Y1 - Y0); ctx.fillStyle = T2.litGrad(ctx, x, Y0, pw, Y1 - Y0, col, { k1: 0.1, k2: 0.18 }); ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(70,44,20,0.32)'; ctx.lineWidth = 2.5;
      for (let g = 0; g < 9; g++) { const gx = x + 14 + U.hash(i, g) * (pw - 28); ctx.beginPath(); ctx.moveTo(gx, Y0); for (let y = Y0; y <= Y1; y += 60) ctx.lineTo(gx + Math.sin(y * 0.01 + g + i) * 5, y); ctx.stroke(); }
      for (let k = 0; k < 2; k++) { const kx = x + 40 + U.hash(i, 40 + k) * (pw - 80), ky = Y0 + 80 + U.hash(i, 50 + k) * (Y1 - Y0 - 160); ell(ctx, kx, ky, 14, 20, '#6F4B27', 0); ell(ctx, kx, ky, 8, 12, null, 0); ctx.strokeStyle = 'rgba(50,30,12,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(kx, ky, 14, 20, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); ln(ctx, [[x, Y0], [x, Y1]], 4, '#4A3018');
    }
    rect(ctx, X0, Y0, X1 - X0, Y1 - Y0, 0, 9, 8);
    // cross battens + nails
    for (const by of [Y0 + 70, Y1 - 70]) { rect(ctx, X0 + 10, by - 24, X1 - X0 - 20, 48, '#7A5530', 5, 4); for (const nx of [X0 + 36, X1 - 36, (X0 + X1) / 2]) ell(ctx, nx, by, 7, 7, '#2A2A2E', 2); }
    // hanging ropes
    for (const hx of [200, 880]) { ln(ctx, [[hx, Y0 + 40], [hx, 60]], 14, OL); ln(ctx, [[hx, Y0 + 40], [hx, 60]], 8, '#C49A5C'); }
    ln(ctx, [[200, 60], [880, 60]], 14, OL); ln(ctx, [[200, 60], [880, 60]], 8, '#C49A5C');
  }
  // chalk strokes: draw a polyline up to progress p (0..1) with a slightly shaky white line
  function chalk(ctx, pts, p = 1, { w = 8, col = '#F6F0E0', seed = 1, dash = null } = {}) {
    if (p <= 0) return;
    let total = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    let need = total * Math.min(1, p); const out = [pts[0]];
    for (let i = 1; i < pts.length && need > 0; i++) { const d = seg[i - 1]; if (need >= d) { out.push(pts[i]); need -= d; } else { const u = need / d; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); need = 0; } }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
    for (const [wd, a, off] of [[w + 6, 0.18, 0], [w, 0.9, 1], [w * 0.4, 0.5, 2]]) { ctx.beginPath(); out.forEach((q, i) => { const jx = Math.sin(q[1] * 0.09 + seed * 3 + off) * 1.6, jy = Math.cos(q[0] * 0.08 + seed + off) * 1.6; if (i) ctx.lineTo(q[0] + jx, q[1] + jy); else ctx.moveTo(q[0] + jx, q[1] + jy); }); ctx.strokeStyle = css(col, a); ctx.lineWidth = wd; ctx.stroke(); }
    ctx.restore();
  }
  const chalkArc = (cx, cy, r, a0, a1, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  function chalkArrow(ctx, x0, y0, x1, y1, p, col = '#FF8A6E', w = 12) {
    if (p <= 0) return; const q = Math.min(1, p), ex = x0 + (x1 - x0) * q, ey = y0 + (y1 - y0) * q, a = Math.atan2(y1 - y0, x1 - x0);
    chalk(ctx, [[x0, y0], [ex, ey]], 1, { w, col, seed: x0 });
    if (q > 0.85) chalk(ctx, [[ex - Math.cos(a - 0.5) * 38, ey - Math.sin(a - 0.5) * 38], [ex, ey], [ex - Math.cos(a + 0.5) * 38, ey - Math.sin(a + 0.5) * 38]], 1, { w, col, seed: y0 });
  }

  // ---- timber: scaffold section, treadwheel, centering
  function post(ctx, x0, y0, x1, y1, w = 12, col = WOOD1) { ln(ctx, [[x0, y0], [x1, y1]], w + 5, OL); ln(ctx, [[x0, y0], [x1, y1]], w, col); ln(ctx, [[x0 - w * 0.2, y0], [x1 - w * 0.2, y1]], w * 0.25, T2.hi(col, 0.3)); }
  function plank(ctx, x, y, w, h = 14, col = WOOD1) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = T2.litGrad(ctx, x, y, w, h, col, { k1: 0.2, k2: 0.3 }); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); }
  function wallScaffold(ctx, x0, x1, yb, h) {
    const n = Math.max(2, Math.round((x1 - x0) / 130));
    for (let i = 0; i <= n; i++) post(ctx, x0 + (x1 - x0) * i / n, yb, x0 + (x1 - x0) * i / n, yb - h, 10, WOOD2);
    for (let y = yb - 150; y > yb - h; y -= 150) plank(ctx, x0 - 10, y, x1 - x0 + 20, 14, WOOD1);
    for (let i = 0; i < n; i++) { ctx.save(); ctx.globalAlpha = 0.7; post(ctx, x0 + (x1 - x0) * i / n, yb, x0 + (x1 - x0) * (i + 1) / n, yb - 150, 7, WOOD2); ctx.restore(); }
  }
  // treadwheel: a big drum of rungs. rot = rotation angle. Walkers are drawn by the caller between back() and front().
  const wheelBack = (ctx, x, y, r, rot) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = css('#2A1C12', 0.55); ctx.fill();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5; ln(ctx, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 12, WOOD3); }
    ell(ctx, x, y, 38, 38, WOOD2, 6); ell(ctx, x, y, 14, 14, '#2A2A2E', 3);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 34; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = WOOD2; ctx.stroke();
    for (let i = 0; i < 20; i++) { const a = rot + i * Math.PI / 10; ln(ctx, [[x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)], [x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)]], 22, WOOD1); }
  };
  const wheelFront = (ctx, x, y, r, rot) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 22; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = WOOD1; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 6, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = T2.hi(WOOD1, 0.4); ctx.stroke();
  };
  // gothic gargoyle: a horned stone creature leaning out of the wall (origin at the wall, facing +x). o.t0 = time the water starts
  function gargoyle(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s, s);
    const body = [[0, -60], [90, -70], [190, -64], [260, -30], [300, 14], [262, 36], [200, 20], [140, 34], [70, 52], [0, 64]];
    
    T2.roundPoly(ctx, body, 22, 11); ctx.fillStyle = T2.litGrad(ctx, 0, -70, 300, 130, '#CFC4AC', { k1: 0.3, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6, T2.ink(LINK));
    // wing stub, spine bumps, horns, ear
    ctx.beginPath(); ctx.moveTo(70, -60); ctx.quadraticCurveTo(110, -150, 190, -130); ctx.quadraticCurveTo(160, -100, 170, -66); ctx.closePath(); ctx.fillStyle = '#B9AE98'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(230, -40); ctx.lineTo(250, -104); ctx.lineTo(272, -34); ctx.closePath(); ctx.fillStyle = '#C0B59F'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(262, -26); ctx.lineTo(300, -86); ctx.lineTo(300, -20); ctx.closePath(); ctx.fillStyle = '#B9AE98'; ctx.fill(); ctx.stroke();
    // open mouth with dark throat, teeth, angry eye
    ctx.beginPath(); ctx.moveTo(270, 8); ctx.lineTo(332, 4); ctx.lineTo(318, 36); ctx.lineTo(268, 34); ctx.closePath(); ctx.fillStyle = '#2B2230'; ctx.fill(); ctx.stroke();
    for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(280 + q * 16, 6); ctx.lineTo(286 + q * 16, 20); ctx.lineTo(292 + q * 16, 5); ctx.fillStyle = '#F2EBDA'; ctx.fill(); }
    ell(ctx, 262, -16, 11, 9, '#F4EFE2', 3); ell(ctx, 265, -15, 4, 5, OL); ln(ctx, [[246, -34], [280, -24]], 6, OL);
    for (let q = 0; q < 6; q++) ln(ctx, [[40 + q * 30, -62 - (q % 2) * 6], [40 + q * 30, -58]], 1, OL);
    if (o.water) { // water runs out of the mouth in an arc (computed in the caller's space too)
      const a = o.water; if (a > 0) { for (let i = 0; i < 18; i++) { const u = i / 17 * Math.min(1, a); const px = 330 + u * 420, py = 34 + 1500 * 0.0 + (u * u) * 740; ctx.fillStyle = css('#BFE2F4', 0.9); ctx.beginPath(); ctx.arc(px, py, 11 - u * 4, 0, Math.PI * 2); ctx.fill(); } }
    }
    ctx.restore();
  }
  // oak tree mini icon for the "forest" stamp
  function oakIcon(ctx, x, y, s) { ln(ctx, [[x, y], [x, y - 30 * s]], 9 * s, '#6B4A2A'); for (const [dx, dy, r, c] of [[0, -50, 24, '#5E8A3C'], [-16, -38, 18, '#4F7A34'], [16, -38, 18, '#6E9A46'], [0, -64, 15, '#78A84E']]) ell(ctx, x + dx * s, y + dy * s, r * s, r * s, c, 2); }
  // gothic window with glowing stained glass (vertical lancet): x centre, yb base, a half width, h height
  function glassWindow(ctx, x, yb, a, h, glow, seed) {
    pointed(ctx, x, yb, a + 6, h + 8, '#2A2230', { lw: 4 });
    ctx.save(); ctx.beginPath(); pointedPath(ctx, x, yb, a, h); ctx.clip();
    const cols = ['#C8372D', '#2F5FB0', '#E2A23C', '#3E8A5A', '#7A3F9A'];
    const n = Math.max(3, Math.round(h / 52));
    for (let r = 0; r < n; r++) for (const dx of [-1, 1]) { ctx.globalAlpha = 0.45 + 0.55 * glow; ctx.fillStyle = cols[(Math.floor(U.hash(seed, r, dx) * 5)) % 5]; ctx.fillRect(x + (dx < 0 ? -a : 0), yb - h + r * (h / n), a, h / n + 1); }
    ctx.globalAlpha = 1; ctx.strokeStyle = '#2A2230'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, yb - h); ctx.lineTo(x, yb); for (let r = 1; r < n; r++) { ctx.moveTo(x - a, yb - h + r * (h / n)); ctx.lineTo(x + a, yb - h + r * (h / n)); } ctx.stroke();
    ctx.restore();
  }

  // ---------- the shots (Ep 09 Notre-Dame) ----------
  const SH = {};
  const G0 = 1500; // ground line in every site scene: Karim's head stays above the subtitle line (y 1260)
  const KY = G0 + 6;
  const iconBadge = (ctx, x, y, kind, t, t0) => {
    if (t < t0 - 0.35 || PUNCH.on) return;
    ell(ctx, x, y, 92, 92, '#F4E6C4', 6);
    ctx.save(); ctx.translate(x, y);
    if (kind === 'engine') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ln(ctx, [[Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 52, Math.sin(a) * 52]], 15, '#5E6068'); } ell(ctx, 0, 0, 38, 38, '#7A7E88', 5); ell(ctx, 0, 0, 14, 14, '#F4E6C4', 4); }
    if (kind === 'steel') { rect(ctx, -50, -46, 100, 18, '#7A7E88', 5); rect(ctx, -50, 28, 100, 18, '#7A7E88', 5); rect(ctx, -12, -30, 24, 60, '#7A7E88', 5); }
    if (kind === 'tool') { rect(ctx, -46, -12, 70, 34, '#E2A23C', 5, 6); ln(ctx, [[24, 5], [58, 5]], 10, '#5E6068'); rect(ctx, -22, 20, 26, 40, '#E2A23C', 5, 5); }
    ctx.restore(); redX(ctx, x, y, 62, t, t0);
  };
  const pickProp = (hl, hr) => (k) => { const e = held(k, hl, hr, 50, 190 - (hr[1] - hl[1]) * 0.2, 10, '#7A4E2D'); ln(k, [[e[0] - 46, e[1] + 6], [e[0] + 46, e[1] - 10]], 15, '#5E6068'); };

  // 1. the hook: the facade rises through 182 years while the counter runs
  SH.hook = (ctx, t, lt, d) => {
    dayLight();
    const p = 0.16 + 0.84 * eio(clamp(lt / (d * 0.86)));
    const c = { x: 540, y: lerp(1050, 1000, eio(lt / d)), z: lerp(1.18, 1.0, eio(lt / d)) };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 31, 1180, 140, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      for (let i = 0; i < 9; i++) { const hx = -120 + i * 170 + (i % 2) * 20, hh = 120 + 50 * U.hash(5, i); T2.cast(ctx, hx + 70, G0 - 20, 150, 60, 0.18); poly(ctx, [[hx, G0 - 16], [hx, G0 - 16 - hh], [hx + 70, G0 - 16 - hh - 52], [hx + 140, G0 - 16 - hh], [hx + 140, G0 - 16]], ['#D9C9A8', '#CDB894', '#E0D0AE'][i % 3], 5); rect(ctx, hx + 50, G0 - 16 - hh * 0.6, 28, 40, '#4B3F50', 3); }
      pGround(ctx, G0, { seed: 3 });
      facade(ctx, 540, G0 - 6, 1.02, { st: p, t, scaf: true });
      dsh(ctx, 240, G0 + 280, 70, 130, 0.35);
      K(ctx, { x: 240, y: G0 + 280, s: 0.3, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.3) / 0.5) });
    });
    const yr = Math.round(lerp(1163, 1345, p));
    if (t >= S.stamp182) label(ctx, '182 YEARS', 540, 470, { size: 74, t, t0: S.stamp182, red: true, rot: -0.03 });
    else label(ctx, String(yr), 540, 470, { size: 74, t, t0: -9, rot: -0.03 });
  };

  // 2. the first stone: a trench, a carried block, three things they did not have
  SH.stone = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.85] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 32, 1130, 120, '#A9B6CC', { depth: 0.6, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 8 });
      // the foundation trench: dark earth, a first course of rubble stone already in it
      const TX0 = 470, TX1 = 1100, TD = 150;
      ctx.beginPath(); ctx.rect(TX0, G0 - 4, TX1 - TX0, TD + 8); ctx.fillStyle = T2.vGrad(ctx, G0, G0 + TD, [[0, '#6E5638'], [1, '#3E2E20']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
      for (let i = 0; i < 6; i++) limeBlock(ctx, TX0 + 40 + i * 98, G0 + 70, 90 + (i % 3) * 8, 76, 20 + i, { col: i % 2 ? LM : '#C4B696' });
      // the first stone, laid by Karim at the trench corner
      const down = t >= S.downT; const drop = down ? Math.max(0, 1 - (t - S.downT) / 0.16) : 0;
      if (down) { limeBlock(ctx, TX0 - 4, G0 + 80 - drop * 60, 128, 72, 41, { col: '#EFE3C8' }); }
      dust(ctx, TX0 + 60, G0 + 80, t, S.downT, 1.0, 4);
      // two diggers with picks and one with a barrow of rubble
      for (const [wx, i, ph] of [[760, 2, 0], [900, 4, 0.5]]) { const sw = (t * 1.0 + ph) % 1, up = sw < 0.6 ? Math.sin(sw / 0.6 * Math.PI * 0.5) : 1 - (sw - 0.6) / 0.4;
        worker(ctx, wx, G0 - 4, 0.62, { t, i, col: ['#8F3E2E', '#5E6E8C'][i % 2], hands: () => [[70, -250 - 120 * up], [120, -210 - 140 * up]], front: (k, hl, hr) => pickProp(hl, hr)(k), face: t > S.stamp1163 ? 'wow' : 'neutral' }); }
      dsh(ctx, 250, G0 + 6, 120, 200, 0.4);
      const kx = lerp(170, 330, eio(clamp((t - S.shot('stone').t0 - 0.2) / (S.downT - S.shot('stone').t0 - 0.5))));
      K(ctx, { x: kx, y: KY, t, out: 'med', pose: down ? 'down' : 'carry', step: down ? 0 : 1,
        prop: down ? null : (k) => limeBlock(k, -160, -650, 320, 210, 55, { col: '#EFE3C8', lw: 9 }) });
    });
    iconBadge(ctx, 200, 650, 'engine', t, S.xEng); iconBadge(ctx, 540, 650, 'steel', t, S.xSteel); iconBadge(ctx, 880, 650, 'tool', t, S.xTools);
    label(ctx, '1163', 540, 470, { size: 80, t, t0: S.stamp1163, rot: -0.03 });
  };

  // 3. quarries under Paris, boats on the Seine
  SH.quarry = (ctx, t, lt, d) => {
    dayLight();
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => {
      const SURF = 880, FLOOR = 1480;
      // earth cross-section: surface grass, layered earth, the quarry cave cut into it
      const earth = [[-100, SURF], [640, SURF], [700, 1160], [1180, 1250], [1180, 1960], [-100, 1960]];
      T2.smooth(ctx, T2.wobble(earth, 6, 3, 60), true); ctx.fillStyle = T2.vGrad(ctx, SURF, 1960, [[0, '#A08A66'], [0.3, '#8A7456'], [1, '#4E3E2C']]); ctx.fill(); T2.stroke(ctx, 6);
      ctx.save(); ctx.clip(); for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.2; ctx.fillStyle = i % 2 ? '#5E4A32' : '#D2B88C'; const px = U.hash(60, i) * 1100, py = SURF + 70 + U.hash(61, i) * 900; ell(ctx, px, py, 30 + U.hash(62, i) * 70, 8 + U.hash(63, i) * 14, ctx.fillStyle); } ctx.globalAlpha = 1; ctx.restore();
      T2.grassBand(ctx, -100, 660, () => SURF + 2, 22, 61, '#6F8F3F', 0, 0.35);
      // Paris above: small houses and the first walls of the cathedral far away
      for (let i = 0; i < 5; i++) { const hx = 20 + i * 120, hh = 70 + 40 * U.hash(7, i); poly(ctx, [[hx, SURF], [hx, SURF - hh], [hx + 50, SURF - hh - 44], [hx + 100, SURF - hh], [hx + 100, SURF]], ['#D9C9A8', '#CDB894', '#E0D0AE'][i % 3], 5); rect(ctx, hx + 36, SURF - hh * 0.6, 24, 34, '#4B3F50', 3); }
      // the cave: dark, lamp-lit, pillars of uncut rock left standing
      const cave = [[40, FLOOR], [40, 1080], [180, 1000], [560, 990], [650, 1090], [650, FLOOR]];
      T2.smooth(ctx, T2.wobble(cave, 6, 7, 50), true); ctx.fillStyle = T2.vGrad(ctx, 990, FLOOR, [[0, '#2E2434'], [1, '#54402C']]); ctx.fill(); T2.stroke(ctx, 6);
      ctx.save(); ctx.clip();
      for (const px of [120, 330, 560]) { ctx.beginPath(); ctx.rect(px - 38, 990, 76, FLOOR - 990); ctx.fillStyle = T2.litGrad(ctx, px - 38, 990, 76, 500, '#B7A98B', { k1: 0.2, k2: 0.4 }); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); }
      const glow = ctx.createRadialGradient(240, 1240, 20, 240, 1240, 460); glow.addColorStop(0, 'rgba(255,200,110,0.5)'); glow.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 980, 700, 560);
      ctx.restore();
      // a lantern hanging from the roof of the cave
      ln(ctx, [[240, 1000], [240, 1090]], 5); rect(ctx, 226, 1090, 28, 36, '#E2A23C', 4, 4); ell(ctx, 240, 1108, 7, 10, '#FFF1B8');
      // the block being cut free, and a finished one
      const BX = 200, BY = FLOOR - 210;
      limeBlock(ctx, BX, BY, 260, 210, 71, { col: LS });
      for (const h of S.sawHits) chips(ctx, BX + 50, BY + 10, t, h, 0.7, Math.round(h * 10));
      const kx = 120, LY = (BY + 40 - KY) / KS + 120, LX = (BX + 40 - kx) / KS;
      K(ctx, { x: kx, y: FLOOR + 6, t, out: 'med', arms: (side, tt) => side < 0 ? [LX - 40, LY, 30, 'fist'] : [LX + 40, poundY(tt + 0.1, -1000, LY + 120), -20, 'fist'], prop: (k, hands) => { ln(k, [[hands[-1][0], hands[-1][1] - 30], [hands[-1][0] + 40, hands[-1][1] + 230]], 24, '#5E6068'); ln(k, [[hands[1][0], hands[1][1] + 50], [hands[1][0] - 10, hands[1][1] - 170]], 26, '#7A4E2D'); rect(k, hands[1][0] - 80, hands[1][1] - 230, 140, 80, '#5E6068', 14, 14); } });
      worker(ctx, 500, FLOOR + 4, 0.62, { t, i: 3, flip: true, col: '#5E6E8C', face: t > S.stampQ ? 'smile' : 'neutral', nod: 1 });
      // the Seine: a band on the right, a barge loaded with blocks drifts in
      ctx.save(); ctx.beginPath(); ctx.rect(770, 1250, 420, 230); ctx.clip(); seine(ctx, 1250, 1480, t, {}); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(770, 1250, 420, 230); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
      const bx = lerp(1500, 840, eio(clamp((t - S.boatT + 0.9) / 1.7)));
      ctx.save(); ctx.beginPath(); ctx.rect(770, 1150, 420, 330); ctx.clip(); ctx.translate(bx, 1368);
      dsh(ctx, 0, 112, 360, 40, 0.3);
      T2.smooth(ctx, [[-190, 40], [-170, 108], [180, 108], [200, 30], [190, 20], [-180, 20]], true); ctx.fillStyle = T2.litGrad(ctx, -190, 20, 390, 90, '#8A6038', { k1: 0.2, k2: 0.4 }); ctx.fill(); T2.stroke(ctx, 6);
      for (let i = 0; i < 3; i++) limeBlock(ctx, -150 + i * 108, -56 - (i === 1 ? 52 : 0), 100, 76 + (i === 1 ? 0 : 0), 80 + i, { col: LS, lw: 6 }); limeBlock(ctx, -150 + 54 + 108 * 0.0 + 108 - 54, -56, 100, 76, 90, { col: LM, lw: 6 });
      ln(ctx, [[-200, 40], [-230, 60]], 6, WOOD2);
      ctx.restore();
    });
    label(ctx, 'QUARRIES UNDER PARIS', 540, 470, { size: 52, t, t0: S.stampQ, red: true, rot: -0.02 });
  };

  // 4. treadwheel crane: men walk inside the wheel, a block rises up the wall
  SH.crane = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.4, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 41, 1160, 150, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 12 });
      // the wall under construction with scaffold; masons stand on its top
      const WX0 = 700, WX1 = 1090, WTOP = 700;
      ctx.beginPath(); ctx.rect(WX0, WTOP, WX1 - WX0, G0 - WTOP); ctx.fillStyle = T2.litGrad(ctx, WX0, WTOP, WX1 - WX0, G0 - WTOP, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, WX0, WTOP, WX1 - WX0, G0 - WTOP, 14, 9, 0.35); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      wallScaffold(ctx, WX0 - 30, WX0 + 90, G0, 640);
      T2.cast(ctx, WX0 + 190, G0 - 6, 400, 120, 0.25);
      // the jib: a timber post with a pulley beam over the wall
      post(ctx, 610, G0, 610, 470, 18, WOOD2); post(ctx, 610, 470, 840, 470, 16, WOOD1); post(ctx, 610, 700, 760, 470, 11, WOOD2);
      ell(ctx, 800, 484, 20, 20, '#2A2A2E', 5);
      // the wheel: Karim and a worker walk inside it, the rope runs up over the pulley to the block
      const WXc = 270, WYc = 1130, WR = 300, rot = -(t - S.shot('crane').t0) * 0.5;
      post(ctx, WXc - 200, G0, WXc - 30, WYc, 14, WOOD2); post(ctx, WXc + 200, G0, WXc + 30, WYc, 14, WOOD2);
      wheelBack(ctx, WXc, WYc, WR, rot);
      rope(ctx, [[WXc, WYc], [800, 484]], 7);
      worker(ctx, WXc - 150, WYc + WR - 24, 0.6, { t, i: 3, flip: false, col: '#8F3E2E', pose: 'walk', step: 1 });
      K(ctx, { x: WXc + 20, y: WYc + WR - 24, t, out: 'med', step: 1, pose: 'down' });
      wheelFront(ctx, WXc, WYc, WR, rot);
      // block: rises from the ground to the wall top between liftT and landT
      const u = eio(clamp((t - S.liftT) / (S.landT - S.liftT))), by = lerp(G0 - 80, WTOP - 70, u), bxx = 800;
      rope(ctx, [[800, 484], [bxx, by - 4]], 7);
      ln(ctx, [[bxx - 40, by - 4], [bxx, by - 40], [bxx + 40, by - 4]], 5);
      limeBlock(ctx, bxx - 56, by - 4, 112, 80, 33, { col: '#EFE3C8', lw: 6 });
      if (t >= S.landT) dust(ctx, bxx, WTOP - 4, t, S.landT, 0.9, 9);
      // two masons on top of the wall guide the block home
      for (const [mx, i] of [[960, 1], [1040, 5]]) worker(ctx, mx, WTOP + 2, 0.58, { t: t + i * 0.3, i, flip: true, col: ['#5E6E8C', '#8F3E2E'][i % 2], face: t > S.hamsterT ? 'laugh' : 'neutral', nod: 0.6 });
    });
    label(ctx, 'TREADWHEEL', 540, 470, { size: 66, t, t0: S.stampTW, red: true, rot: -0.03 });
  };

  // 5. wooden templates: each stone cut to a pattern so it fits
  SH.template = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.85] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 51, 1150, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 14 });
      // trestle bench with the stone block being cut to the template
      const BX0 = 320, BX1 = 660, BT = G0 - 200;
      post(ctx, BX0 + 30, BT + 4, BX0 + 30, G0, 20, WOOD2); post(ctx, BX1 - 30, BT + 4, BX1 - 30, G0, 20, WOOD2);
      const nh = S.tplHits.filter((h) => t >= h).length;
      T2.cast(ctx, (BX0 + BX1) / 2 + 120, G0, 420, 130, 0.25);
      limeBlock(ctx, BX0, BT - 160, BX1 - BX0, 164, 61, { col: '#D2C5A8', lw: 7 });
      // the carved profile (a pointed moulding) grows with every hit
      chalk(ctx, [[BX0 + 40, BT - 20], [BX0 + 40, BT - 90], [BX0 + 120, BT - 140], [BX0 + 200, BT - 90], [BX0 + 200, BT - 20]], Math.min(1, 0.15 + nh * 0.38), { w: 7, col: '#8E8270', seed: 3 });
      for (const h of S.tplHits) chips(ctx, BX0 + 70, BT - 150, t, h, 0.7, Math.round(h * 10));
      const kx = 190, LY = (BT - 140 - KY) / KS + 120, LX = (BX0 + 70 - kx) / KS;
      K(ctx, { x: kx, y: KY, t, out: 'med', arms: (side, tt) => side < 0 ? [LX - 40, LY, 30, 'fist'] : [LX + 40, poundY(tt + 0.1, -1000, LY + 120), -20, 'fist'], prop: (k, hands) => { ln(k, [[hands[-1][0], hands[-1][1] - 30], [hands[-1][0] + 40, hands[-1][1] + 230]], 24, '#5E6068'); ln(k, [[hands[1][0], hands[1][1] + 50], [hands[1][0] - 10, hands[1][1] - 170]], 26, '#7A4E2D'); rect(k, hands[1][0] - 80, hands[1][1] - 230, 140, 80, '#5E6068', 14, 14); } });
      // the wooden template: a thin board with the same pointed profile cut out, held up by a mason
      const tx = 760;
      worker(ctx, tx + 90, G0 + 2, 0.66, { t, i: 2, flip: true, col: '#5E6E8C', face: t >= S.fitT ? 'smile' : 'neutral', nod: t >= S.tplT ? 0.7 : 0, hands: () => [[-80, -300], [-30, -300]] });
      ctx.save(); ctx.translate(tx, 1180); T2.smooth(ctx, [[-60, 240], [-60, 80], [0, 16], [60, 80], [60, 240]], true); ctx.fillStyle = T2.litGrad(ctx, -60, 16, 120, 224, '#C99A5C', { k1: 0.2, k2: 0.3 }); ctx.fill(); T2.stroke(ctx, 6);
      T2.smooth(ctx, [[-34, 240], [-34, 96], [0, 52], [34, 96], [34, 240]], true); ctx.fillStyle = '#35302C'; ctx.fill(); T2.stroke(ctx, 4); ctx.restore();
      // the wall: a gap in the lowest course, the finished stone slides in at "exactly"
      const WX0 = 870, WY = G0 - 340; ctx.beginPath(); ctx.rect(WX0, WY, 260, 340); ctx.fillStyle = T2.litGrad(ctx, WX0, WY, 260, 340, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, WX0, WY, 260, 340, 4, 17, 0.4); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      const fit = t >= S.fitT, slide = fit ? 0 : lerp(1, 0, eio(clamp((t - S.fitT + 0.7) / 0.7)));
      if (!fit) rect(ctx, WX0 + 70, G0 - 85, 120, 85, '#3E3440', 0);
      limeBlock(ctx, WX0 + 70, G0 - 85 - slide * 140, 120, 85, 99, { col: '#EFE3C8', lw: 6 });
      dust(ctx, WX0 + 130, G0 - 4, t, S.fitT, 0.8, 5);
    });
    label(ctx, 'WOODEN TEMPLATE', 540, 470, { size: 56, t, t0: S.tplT, red: true, rot: -0.03 });
  };

  // 6. THE BOARD: a vault pushes the walls outward (chalk cross-section)
  const SECX = 540, SECY = 1150; // section origin: nave centre line at the floor line
  function sectionNave(ctx, o) {
    // o: p (build 0..1), lean (0..1 walls tilt outward), crack, aisle (0..1), butt (0..1)
    const WH = 400, WX = 130, TH = 34;
    const col = '#F6F0E0';
    ctx.save(); ctx.translate(SECX, SECY);
    chalk(ctx, [[-520, 0], [520, 0]], 1, { w: 8, seed: 2 });
    // walls (rotate about their base when leaning outward)
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * (WX + TH / 2), 0); ctx.rotate(sd * o.lean * 0.22);
      const x0 = -TH / 2, x1 = TH / 2;
      chalk(ctx, [[x0, 0], [x0, -WH], [x1, -WH], [x1, 0]], o.p, { w: 8, col, seed: 3 + sd });
      if (o.crack > 0) chalk(ctx, [[x0, -140], [x1 - 6, -170], [x0 + 6, -210], [x1, -240]], o.crack, { w: 6, col: '#FF8A6E', seed: 9 });
      ctx.restore();
    }
    // the pointed vault arch on top of the walls (broken stones when it falls)
    const topL = [-WX, -WH], topR = [WX, -WH];
    const arch = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30, x = lerp(-WX, WX, u), y = -WH - 150 * Math.sin(Math.PI * u) ** 0.8; arch.push([x, y]); }
    ctx.save(); ctx.translate(0, 0 + o.sag * 60);
    chalk(ctx, arch, o.p, { w: 9, col, seed: 5 });
    for (let i = 3; i < 29; i += 4) chalk(ctx, [arch[i], [arch[i][0] * 0.9, arch[i][1] + 34]], o.p, { w: 5, col: '#CFC8B6', seed: i });
    ctx.restore();
    // aisle, pier, flying buttress (the fix)
    if (o.aisle > 0) for (const sd of [-1, 1]) {
      chalk(ctx, [[sd * (WX + TH), -200], [sd * 330, -200], [sd * 330, 0]], o.aisle, { w: 8, col, seed: 20 + sd });
      chalk(ctx, [[sd * 330, 0], [sd * 330, -270], [sd * 386, -270], [sd * 386, 0]], o.aisle, { w: 8, col, seed: 24 + sd });
    }
    if (o.butt > 0) for (const sd of [-1, 1]) {
      const arc = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arc.push([sd * lerp(358, WX + TH, u), -270 - 190 * Math.sin(u * Math.PI * 0.5) * 0.0 - 130 * u - 60 * Math.sin(Math.PI * u)]); }
      chalk(ctx, arc, o.butt, { w: 11, col: '#9FD2FF', seed: 30 + sd });
      chalk(ctx, arc.map((q) => [q[0], q[1] + 30]), o.butt, { w: 8, col: '#9FD2FF', seed: 33 + sd });
    }
    ctx.restore();
  }
  SH.thrust = (ctx, t, lt, d) => {
    board(ctx, t);
    const build = clamp(lt / 1.4), arrow = clamp((t - S.pushT) / 0.9), lean = eio(clamp((t - S.fallT + 0.9) / 1.0));
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1170); ctx.clip();
    sectionNave(ctx, { p: build, lean, sag: lean, crack: clamp((t - S.pushT - 0.6) / 0.6), aisle: 0, butt: 0 });
    // outward arrows at the top of the walls
    const k = arrow * (1 - 0.0);
    for (const sd of [-1, 1]) { chalkArrow(ctx, SECX + sd * 130, SECY - 400, SECX + sd * (130 + 170 * k), SECY - 400 - 6, arrow, '#FF8A6E', 14); }
    // vault weight: a downward arrow
    chalkArrow(ctx, SECX, SECY - 640, SECX, SECY - 500, arrow, '#FFD23F', 12);
    ctx.restore();
    label(ctx, 'THE VAULT PUSHES OUT', 540, 470, { size: 50, t, t0: S.pushT - 0.1, red: true, rot: -0.02 });
    if (t >= S.fallT) { const a = t - S.fallT; chalk(ctx, [[SECX - 300, SECY - 130], [SECX - 250, SECY - 30], [SECX - 200, SECY - 140]], 1, { w: 5, col: '#CFC8B6', seed: 4 }); }
  };

  // 7. THE BOARD: the flying buttress pushes back
  SH.buttress = (ctx, t, lt, d) => {
    board(ctx, t);
    const aisle = clamp((t - S.butT + 0.6) / 0.9), butt = clamp((t - S.butT) / 1.0), back = clamp((t - S.backT) / 0.8);
    ctx.save(); ctx.beginPath(); ctx.rect(60, 300, 960, 1170); ctx.clip();
    sectionNave(ctx, { p: 1, lean: 0, sag: 0, crack: 0, aisle, butt });
    for (const sd of [-1, 1]) {
      chalkArrow(ctx, SECX + sd * 130, SECY - 400, SECX + sd * 300, SECY - 406, 1 - back * 0.55, '#FF8A6E', 14);
      chalkArrow(ctx, SECX + sd * 400, SECY - 440, SECX + sd * (400 - 150 * back), SECY - 440, back, '#9FD2FF', 16);
    }
    ctx.restore();
    label(ctx, 'FLYING BUTTRESS', 540, 470, { size: 60, t, t0: S.butT, red: true, rot: -0.03 });
  };

  // 8. arches grow on a wooden frame (centering), then the frame is struck
  SH.frame = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.45, -0.88] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 61, 1130, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 17 });
      // two stone piers, the arch springs from their tops at y = SPR
      const SPR = 960, PL = 230, PR = 850, PW = 120;
      for (const [px, sd] of [[PL, -1], [PR, 1]]) { ctx.beginPath(); ctx.rect(px - PW / 2, SPR, PW, G0 - SPR); ctx.fillStyle = T2.litGrad(ctx, px - PW / 2, SPR, PW, G0 - SPR, LS, { k1: 0.25, k2: 0.35 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, px - PW / 2, SPR, PW, G0 - SPR, 9, 30 + sd, 0.4); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke(); T2.cast(ctx, px + 60, G0 - 4, 160, 90, 0.2); }
      const free = t >= S.freeT, drop = free ? Math.min(1, (t - S.freeT) / 0.5) : 0;
      // the wooden frame (centering): props from the ground, a curved timber rib, cross braces
      const R = (PR - PL) / 2, CX = (PL + PR) / 2, apex = SPR - 250;
      const ribY = (u) => SPR - 250 * Math.sin(Math.PI * u) ** 0.8 + drop * 36;
      if (drop < 1) {
        ctx.save(); ctx.globalAlpha = 1 - drop * 0.9;
        for (const [px, py] of [[CX - 160, 1100], [CX, 1000], [CX + 160, 1100]]) { post(ctx, px, G0, px, py + drop * 36, 16, WOOD2); }
        post(ctx, CX - 250, G0, CX - 250, SPR + 90 + drop * 36, 14, WOOD2); post(ctx, CX + 250, G0, CX + 250, SPR + 90 + drop * 36, 14, WOOD2);
        const rib = []; for (let i = 0; i <= 24; i++) { const u = i / 24; rib.push([lerp(PL + PW / 2, PR - PW / 2, u), ribY(u)]); }
        ln(ctx, rib, 30, OL); ln(ctx, rib, 22, WOOD1); ln(ctx, rib.map((q) => [q[0], q[1] - 6]), 5, T2.hi(WOOD1, 0.3));
        for (let i = 2; i < 23; i += 4) ln(ctx, [rib[i], [CX, 1030 + drop * 36]], 8, WOOD2);
        ctx.restore();
      }
      // voussoirs (arch stones) set one after another; the last one in the middle is the keystone
      const N = 9;
      S.vOrder.forEach((idx, j) => {
        const tv = S.vTimes[j];
        if (t < tv) return;
        const u0 = idx / N, u1 = (idx + 1) / N, a = t - tv, bounce = a < 0.18 ? (1 - a / 0.18) * 46 : 0;
        const mk = (u, rr) => { const x = lerp(PL + PW / 2, PR - PW / 2, u), y = ribY(u) + drop * 0; const nx = Math.cos(Math.PI * (1 - u)) * 0, ny = 0; return [x, y]; };
        const inn0 = mk(u0), inn1 = mk(u1);
        const o0 = [inn0[0] - (0.5 - u0) * 22, inn0[1] - 70], o1 = [inn1[0] - (0.5 - u1) * 22, inn1[1] - 70];
        ctx.save(); ctx.translate(0, -bounce); T2.roundPoly(ctx, [inn0, inn1, o1, o0], 6, 40 + idx); ctx.fillStyle = T2.litGrad(ctx, o0[0], o0[1], 100, 80, idx === 4 ? '#F2E5C4' : LS, { k1: 0.2, k2: 0.3 }); ctx.fill(); T2.stroke(ctx, 5, T2.ink(LINK)); ctx.restore();
      });
      dust(ctx, CX, apex - 20, t, S.keyT, 1.0, 2);
      for (const h of S.frameHits) chips(ctx, 780, 1210, t, h, 0.6, Math.round(h * 10));
      // masons on a scaffold plank beside the left pier set the stones, Karim points at the frame
      post(ctx, 420, G0, 420, 1180, 10, WOOD2); post(ctx, 640, G0, 640, 1180, 10, WOOD2); plank(ctx, 100, 1180, 560, 14);
      dsh(ctx, 330, KY, 120, 200, 0.4);
      K(ctx, { x: 330, y: KY, t, out: 'med', pose: 'pointlow', pose2: 'down', k: 1 - clamp((t - S.freeT - 0.3) / 0.5) });
      worker(ctx, 560, 1182, 0.52, { t, i: 3, col: '#8F3E2E', face: free ? 'laugh' : 'neutral' });
      worker(ctx, 900, G0 + 2, 0.62, { t, i: 1, flip: true, col: '#5E6E8C', face: free ? 'smile' : 'wow', nod: free ? 1 : 0, look: -0.5 });
    });
    label(ctx, 'WOODEN FRAME', 540, 470, { size: 62, t, t0: S.shot('frame').t0 + 0.5, red: true, rot: -0.03 });
  };

  // 9. thin walls full of stained glass, thirty-three meters up
  SH.glass = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.5, -0.86] });
    const c = { x: 540, y: lerp(1020, 990, eio(lt / d)), z: 1.0 };
    pSky(ctx, t, c, 'day');
    cam(ctx, c, () => T2.range(ctx, 71, 1160, 130, '#A9B6CC', { depth: 0.62, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 19 });
      // the nave seen from the side: a tall wall, windows between buttress piers, flying arms
      const TOP = 640, BAY = 300, glow = clamp((t - S.glassT + 0.2) / 0.8);
      ctx.beginPath(); ctx.rect(-40, TOP, 1160, G0 - TOP); ctx.fillStyle = T2.litGrad(ctx, -40, TOP, 1160, G0 - TOP, LS, { k1: 0.25, k2: 0.3 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, -40, TOP, 1160, G0 - TOP, 20, 73, 0.3); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      for (let b = 0; b < 4; b++) {
        const px = -40 + b * BAY + 60; // pier x
        ctx.beginPath(); ctx.rect(px - 34, TOP + 40, 68, G0 - TOP - 40); ctx.fillStyle = T2.litGrad(ctx, px - 34, TOP + 40, 68, G0 - TOP - 40, LM, { k1: 0.2, k2: 0.4 }); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
        poly(ctx, [[px - 40, TOP + 40], [px, TOP - 40], [px + 40, TOP + 40]], LS, 5);
        rect(ctx, px - 40, TOP + 36, 80, 14, LM, 4);
        // window between this pier and the next
        glassWindow(ctx, px + BAY / 2 + 18, G0 - 120, 62, 560, 0.35 + 0.65 * glow, 100 + b);
        T2.cast(ctx, px + 20, G0 - 4, 70, 90, 0.2);
      }
      // height: red measure line, ground to the top of the vault
      if (t >= S.h33T) { const k = clamp((t - S.h33T) / 0.4); ln(ctx, [[1030, G0], [1030, G0 - (G0 - TOP) * k]], 9, '#C8372D'); if (k >= 1) { poly(ctx, [[1012, TOP + 22], [1048, TOP + 22], [1030, TOP - 4]], '#C8372D', 0); poly(ctx, [[1012, G0 - 22], [1048, G0 - 22], [1030, G0 + 4]], '#C8372D', 0); } }
      dsh(ctx, 150, G0 + 80, 70, 100, 0.3);
      K(ctx, { x: 150, y: G0 + 80, s: 0.34, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.4) / 0.5) });
      worker(ctx, 330, G0 + 80, 0.42, { t, i: 4, col: '#5E6E8C', face: t > S.glassT ? 'wow' : 'neutral', look: -0.3, point: [-85, -490], pointHand: 'l' });
    });
    if (t >= S.glassT) { ctx.save(); ctx.globalAlpha = 0.14 * clamp((t - S.glassT) / 0.6); const g = ctx.createLinearGradient(0, 600, 700, 1500); g.addColorStop(0, '#FF8A6E'); g.addColorStop(0.5, '#6FA6FF'); g.addColorStop(1, '#FFD23F'); ctx.fillStyle = g; ctx.fillRect(0, 600, W, 900); ctx.restore(); }
    label(ctx, '33 METERS', 540, 470, { size: 70, t, t0: S.h33T, red: true, rot: -0.03 });
    label(ctx, 'STAINED GLASS', 540, 600, { size: 46, t, t0: S.glassT, rot: 0.02 });
  };

  // 10. the forest: a roof frame of oak, row after row of trusses in warm light
  SH.forest = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.3, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#2A1D14'], [0.5, '#5A3E26'], [1, '#2E2016']]); ctx.fillRect(0, 0, W, H);
    // dust-lit shafts from the gaps in the roof
    ctx.save(); for (let i = 0; i < 4; i++) { const x0 = 140 + i * 240; const g = ctx.createLinearGradient(x0, 300, x0 + 220, 1500); g.addColorStop(0, 'rgba(255,214,140,0.34)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 300); ctx.lineTo(x0 + 70, 300); ctx.lineTo(x0 + 330, 1500); ctx.lineTo(x0 + 90, 1500); ctx.closePath(); ctx.fill(); } ctx.restore();
    // trusses receding to a vanishing point at the centre
    const VPX = 540, VPY = 900, base = 1330;
    for (let i = 9; i >= 0; i--) {
      const z = 1 / (1 + i * 0.42), s = z, cx = VPX, wy = VPY + (base - VPY) * z; // floor y of this truss
      const hw = 470 * s, ht = 640 * s; const shade = clamp(1 - i * 0.09);
      const wc = T2.mix ? WOOD1 : WOOD1;
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * shade;
      // tie beam (floor), two rafters, collar beam, king post
      const lw = Math.max(6, 22 * s);
      post(ctx, cx - hw, wy, cx - 4 * s, wy - ht, lw, WOOD1); post(ctx, cx + hw, wy, cx + 4 * s, wy - ht, lw, WOOD2);
      post(ctx, cx - hw, wy, cx + hw, wy, lw * 1.2, WOOD2);
      post(ctx, cx - hw * 0.55, wy - ht * 0.45, cx + hw * 0.55, wy - ht * 0.45, lw * 0.9, WOOD1);
      post(ctx, cx, wy - ht, cx, wy, lw * 0.8, WOOD3);
      post(ctx, cx - hw * 0.7, wy, cx - hw * 0.25, wy - ht * 0.6, lw * 0.6, WOOD3); post(ctx, cx + hw * 0.7, wy, cx + hw * 0.25, wy - ht * 0.6, lw * 0.6, WOOD3);
      ctx.restore();
    }
    // the floor: planks leading away
    ctx.save(); ctx.globalAlpha = 0.9; poly(ctx, [[60, 1500], [VPX - 40, VPY + 60], [VPX + 40, VPY + 60], [1020, 1500]], '#4A3220', 0); ctx.restore();
    // Karim and a worker carry an oak beam along the tie beam walkway
    const bx = 540 + Math.sin(lt * 0.5) * 0; const KY2 = 1480;
    plank(ctx, -20, 1480, 1120, 30, WOOD2);
    dsh(ctx, 330, KY2 + 30, 100, 160, 0.3);
    worker(ctx, 760, 1680, 0.55, { t, i: 1, flip: true, col: '#5E6E8C', face: t > S.forestT ? 'laugh' : 'neutral', pose: 'stand' });
    K(ctx, { x: 330, y: KY2, t, out: 'med', pose: 'point', pose2: 'down', k: 1 - clamp((lt - 0.4) / 0.5), step: 0 });
    // thirteen hundred oaks: a stamped tag with a little grove
    label(ctx, '~1,300 OAKS', 540, 470, { size: 70, t, t0: S.oakT, red: true, rot: -0.03 });
    if (t >= S.oakT + 0.1 && !PUNCH.on) { const a = clamp((t - S.oakT - 0.1) / 0.3); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 9; i++) oakIcon(ctx, 150 + i * 96, 700 + (i % 2) * 24, 0.85 + 0.2 * U.hash(3, i)); ctx.restore(); }
    label(ctx, 'THE FOREST', 540, 590, { size: 54, t, t0: S.forestT, rot: 0.02 });
  };

  // 11. gargoyles are water spouts
  SH.gargoyle = (ctx, t, lt, d) => {
    dayLight({ dir: [-0.4, -0.9] });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'rain');
    cam(ctx, c, () => {
      pGround(ctx, G0, { seed: 21, col0: '#9BA878', col1: '#5E7048' });
      // tower wall on the left with the gargoyle sticking out near the top
      const WX1 = 400;
      ctx.beginPath(); ctx.rect(-60, 300, WX1 + 60, G0 - 300); ctx.fillStyle = T2.litGrad(ctx, -60, 300, WX1 + 60, G0 - 300, LS, { k1: 0.25, k2: 0.38 }); ctx.fill(); ctx.save(); ctx.clip(); courses(ctx, -60, 300, WX1 + 60, G0 - 300, 22, 81, 0.35); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = T2.ink(LINK); ctx.stroke();
      for (let i = 0; i < 3; i++) rect(ctx, -60 + i * 20, 300 - 30 + i * 0, WX1 + 60, 36, css(LM, 0.9), 4);
      // water spout: gargoyle head leans out, water arcs down and away from the wall
      const w = clamp((t - S.throwT + 0.2) / 0.5);
      gargoyle(ctx, WX1 - 10, 700, 1.0, t, { water: w });
      // splash where the water lands, far from the wall
      const lx = 370 + 330 + 420 * 1, ly = G0 + 20;
      if (w > 0.9) { for (let i = 0; i < 8; i++) { const ph = (t * 2.2 + i / 8) % 1; ell(ctx, 790 + (i - 4) * 14, G0 + 10 - Math.sin(ph * Math.PI) * 26, 6, 6, css('#BFE2F4', 0.9)); } ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 790, G0 + 18, 70, 14, '#8FB4CF'); ctx.restore(); }
      // the dry strip along the wall (nothing runs down the stone)
      worker(ctx, 150, G0 + 4, 0.66, { t, i: 2, col: '#8F3E2E', face: t > S.spoutT ? 'smile' : 'neutral', nod: t > S.spoutT ? 1 : 0 });
      dsh(ctx, 860, KY, 110, 160, 0.3);
      K(ctx, { x: 860, y: KY, t, out: 'med', flip: true, pose: 'pointlow', pose2: 'down', k: 1 - clamp((t - S.spoutT) / 0.6 + 0.2) });
    });
    rainStreaks(ctx, t, 0.5, 120);
    label(ctx, 'WATER SPOUT', 540, 470, { size: 66, t, t0: S.spoutT, red: true, rot: -0.03 });
  };

  // 12. 2019: fire in the forest, the stone vault holds
  SH.fire = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFC27A', cool: '#3A2A54', haze: '#F2B48A', dir: [0.2, -0.95], sun: [540, 900], back: true, rim: '#FFB070' });
    const c = { x: 540, y: 1000, z: 1.0 };
    pSky(ctx, t, c, 'dusk');
    const k = eio(clamp((t - S.fireT) / 1.0)), calm = eio(clamp((t - S.survT) / 1.4));
    // smoke columns behind the towers
    cam(ctx, c, () => { smoke(ctx, 540, 860, t, 3, { s: 1.6, rise: 1200, n: 10, col: '60,50,60', a: 0.6 * k * (1 - 0.6 * calm), rate: 0.2 }); }, 0.6);
    cam(ctx, c, () => T2.range(ctx, 81, 1250, 110, '#6A5070', { depth: 0.5, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      seine(ctx, 1480, 1700, t, { col: '#5C4A6E', glow: 'rgba(255,170,90,0.45)' });
      pGround(ctx, G0 + 190, { seed: 23, col0: '#6A5A56', col1: '#3C3040' });
      // the cathedral in silhouette against the glow, the roof burning between the towers
      { const fall = clamp((t - S.fireT - 1.4) / 1.0); // the roof and the old spire behind the towers
        poly(ctx, [[335, 900], [540, 668], [745, 900]], '#3A2C3C', 6);
        ctx.save(); ctx.translate(540, 668); ctx.rotate(eio(fall) * 1.25 * (k > 0 ? 1 : 0)); ctx.globalAlpha = 1 - clamp(fall - 0.7) * 3.3; poly(ctx, [[-9, 0], [0, -250], [9, 0]], '#2E2232', 5); ctx.restore(); }
      facade(ctx, 540, G0 + 30, 1.0, { st: 1, glow: 0.8, dark: 0.55, t });
      const fx = [[410, 1.1, 0], [540, 1.6, 1.3], [670, 1.2, 2.2], [480, 0.9, 3.1], [610, 1.0, 4.0], [345, 0.8, 5.0], [735, 0.8, 6.0]];
      for (const [x, s, ph] of fx) fire(ctx, x, 892 - (x > 450 && x < 640 ? 70 : 0), s * 1.8, t + ph, k * (1 - 0.7 * calm));
      // the fire's reflection on the Seine
      ctx.save(); ctx.globalAlpha = 0.28 * k * (1 - calm * 0.7); const rg = ctx.createLinearGradient(0, 1480, 0, 1700); rg.addColorStop(0, '#FF9A3A'); rg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = rg; ctx.fillRect(300, 1480, 480, 220); ctx.restore();
      // Karim and two workers watch from the quay (backlit: dark fronts, glowing rims)
      dsh(ctx, 200, G0 + 190, 90, 150, 0.35);
      worker(ctx, 330, G0 + 190, 0.5, { t, i: 3, col: '#5E6E8C', face: 'wow', look: 0.4 });
      K(ctx, { x: 200, y: G0 + 190, s: 0.34, t, out: 'med', pose: 'down' });
      worker(ctx, 860, G0 + 190, 0.5, { t, i: 1, flip: true, col: '#8F3E2E', face: t >= S.survT ? 'neutral' : 'wow', look: -0.4 });
    });
    label(ctx, '2019', 540, 470, { size: 84, t, t0: S.y2019T, red: true, rot: -0.03 });
    label(ctx, 'THE STONE VAULT HELD', 540, 600, { size: 46, t, t0: S.survT, rot: 0.02 });
  };

  // 13. outro: the finished cathedral at dusk, a bench by the Seine
  SH.outro = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFE2A8', cool: '#4A3460', haze: '#F2C6A8', dir: [-0.33, -0.94], sun: [300, 820], back: true, rim: '#FFD592' });
    const c = { x: 540, y: lerp(1010, 980, eio(lt / d)), z: lerp(1.04, 1.0, eio(lt / d)) };
    pSky(ctx, t, c, 'dusk');
    { const g = ctx.createRadialGradient(300, 820, 40, 300, 820, 620); g.addColorStop(0, 'rgba(255,244,210,0.9)'); g.addColorStop(0.2, 'rgba(255,226,160,0.5)'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.arc(300, 820, 80, 0, Math.PI * 2); ctx.fillStyle = '#FFF3D2'; ctx.fill(); }
    cam(ctx, c, () => T2.range(ctx, 91, 1100, 150, '#8B6F88', { depth: 0.55, lw: 0, f: 1 / 340 }), 0.3);
    cam(ctx, c, () => {
      facade(ctx, 700, 1330, 0.62, { st: 1, glow: 0.7, dark: 0.35, t });
      seine(ctx, 1300, 1420, t, { col: '#7A6490', glow: 'rgba(255,196,130,0.5)' });
      pGround(ctx, 1420, { seed: 27, col0: '#B9A06A', col1: '#5E5032' });
      T2.cast(ctx, 760, 1610, 440, 260, 0.35);
      const BX0 = 470, BX1 = 790;
      dsh(ctx, (BX0 + BX1) / 2, 1710, BX1 - BX0, 300, 0.42);
      T2.stone(ctx, BX0, 1620, BX1 - BX0, 90, { col: '#CFC5B0', seed: 44, lw: 6, moss: 0.4 });
      { const top = [[BX0 + 4, 1624], [BX1 - 4, 1624], [BX1 + 12, 1578], [BX0 + 22, 1578]]; T2.roundPoly(ctx, top, 14, 45); ctx.fillStyle = T2.vGrad(ctx, 1578, 1624, [[0, '#FBEBC8'], [1, '#D9CDB2']]); ctx.fill(); T2.roundPoly(ctx, top, 14, 45); T2.stroke(ctx, 6, T2.ink('#CFC5B0')); }
      const tW = S.doneT, tP = S.neverT;
      const W1f = t >= tW ? 'laugh' : t >= tP + 0.6 ? 'smile' : 'neutral', W2f = t >= tW ? 'smile' : t >= tP ? 'wow' : 'neutral';
      for (const [wx, wti, wi, wc, o2] of [[550, t, 1, '#8F3E2E', { face: W1f, nod: t >= tP + 0.6 ? 1 : 0, look: -0.6 }], [710, t + 0.6, 4, '#5E6E8C', Object.assign({ face: W2f, look: -1, nod: t >= tW ? 1 : 0 }, t >= tP && t < tW ? { point: [-85, -490], pointHand: 'l' } : {})]]) {
        dsh(ctx, wx, 1712, 95, 260, 0.38);
        worker(ctx, wx, 1600, 0.9, Object.assign({ t: wti, pose: 'perch', knee: 34, drop: 112 / 0.9, i: wi, col: wc }, o2));
      }
      dsh(ctx, 290, 1517, 150, 420, 0.42);
      K(ctx, { x: 290, y: 1515, t, out: 'med', pose: 'down', pose2: 'lift', k: clamp(Math.sin(Math.PI * clamp((lt - 1.0) / 3.0)) * 1.4) });
      T2.grassBand(ctx, 170, 420, () => 1527, 26, 77, '#748C40', 0, 0.35);
    });
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Eiffel Tower', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else label(ctx, 'NEVER FINISHED BY THEM', 540, 470, { size: 50, t, t0: S.neverT, red: true, rot: -0.03 });
  };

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
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.stamp182, 1.3, 440, 1350]],
    stone: [[S.downT - 0.15, 1.5, 460, 1400], W1(S.xEng - 0.45)],
    quarry: [[S.sawHits[1], 1.4, 250, 1250], [S.boatT, 1.3, 880, 1330]],
    crane: [[S.liftT + 0.2, 1.25, 330, 1180], [S.landT - 0.9, 1.3, 840, 800]],
    template: [[S.tplHits[0], 1.25, 520, 1300], W1(S.fitT - 0.7), [S.fitT - 0.1, 1.4, 960, 1350]],
    thrust: [[S.pushT + 0.2, 1.3, 540, 900]],
    buttress: [[S.backT - 0.1, 1.3, 700, 950]],
    frame: [[S.keyT - 0.1, 1.35, 540, 1000]],
    glass: [[S.h33T - 0.1, 1.25, 820, 1050]],
    forest: [[S.forestT, 1.35, 420, 1300]],
    gargoyle: [[S.spoutT - 0.2, 1.3, 600, 900]],
    fire: [[S.survT, 1.3, 540, 1150]],
    outro: [[S.neverT + 0.2, 1.4, 560, 1500], W1(S.endCard - 0.3)],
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

