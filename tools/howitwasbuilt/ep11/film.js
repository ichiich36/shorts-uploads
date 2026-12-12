// THE FILM — Ep 11 "How Roman aqueducts were built". One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'roman', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // ---------- the shots ----------
  const dayGard = () => setDay({ haze: '#E6DCCB' });
  SH.hook = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 3, top: '#6FA6D6', mid: '#B4D3EC', bot: '#F1E4C8', y0: 240 });
    const c = { x: 540, y: 960, z: 1 + 0.012 * lt };
    cam(ctx, c, () => {
      garrigue(ctx, 1180, 4);
      // the Gardon valley: far bank, the river under the big arch, the near bank where Karim stands
      riverBand(ctx, 1400, 1500, t);
      const P = pont(ctx, 540, 1420, 900, { lw: 5 });
      // a thin line of water running along the top (the channel), shown with arrows in the close-up
      if (t >= S.waterT) { const a = clamp((t - S.waterT) / 0.4); ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 60; ln(ctx, [[-60, P.y3 + 16], [1140, P.y3 + 20]], 8, '#3F8FC0'); ctx.restore(); }
      if (t >= S.downT) { const a = clamp((t - S.downT) / 0.3); ctx.save(); ctx.globalAlpha = a; chalk(ctx, [[300, P.y3 - 40], [780, P.y3 - 36]], 1, { w: 6, col: '#FFF6D8' }); arrow(ctx, 640, P.y3 - 38, 800, P.y3 - 35, clamp((t - S.downT) / 0.4), '#FFF6D8', 8); ctx.restore(); }
      // near bank: grass, rocks, scrub
      groundV2(ctx, 1490, { seed: 6, rows: 5, c0: '#B9B47E', c1: '#8E9A56', c2: '#55623A' });
      for (let i = 0; i < 5; i++) T2.pebble(ctx, 380 + i * 150 + hash(i, 4) * 40, 1530 + hash(i, 5) * 30, 14 + 10 * hash(i, 6), 40 + i, '#B8AD94');
      T2.clump(ctx, 1010, 1520, 40, 31, '#5E7A3E');
      T2.cast(ctx, 880, 1550, 70, 50, 0.3);
      RW(ctx, 880, 1550, 0.86, { t, i: 1, flip: true, look: -0.5, face: t >= S.stamp49 + 0.2 ? 'wow' : 'neutral', point: t >= S.stamp49 + 0.3 ? [140, -560] : null, pointHand: 'l' });
      T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
      K(ctx, { x: 200, y: G0, t, pose: t >= S.stamp49 - 0.2 ? 'point' : 'down' });
    });
    label(ctx, '49 m TALL', 540, 400, { t, t0: S.stamp49, size: 64 });
    label(ctx, '2.5 cm DOWNHILL', 540, 540, { t, t0: S.stamp25, size: 56, red: true });
  };

  SH.map = (ctx, t, lt, d) => {
    board(ctx, t);
    // the spring in the hills (top left) and Nîmes (bottom right), the channel winding 50 km between them
    const sp = [230, 520], ci = [850, 1060];
    const pr = clamp((t - S.springT) / 0.5), pc = clamp((t - S.nimesT + 0.3) / 0.5);
    chalk(ctx, [[110, 600], [190, 470], [260, 540], [330, 430], [420, 600]], pr * 1.3, { w: 9 });
    if (pr > 0.6) { chalk(ctx, [[sp[0] - 30, sp[1] + 60], [sp[0] + 30, sp[1] + 60]], 1, { w: 8, col: '#9FD3F0' }); ctx.save(); ctx.globalAlpha = clamp((pr - 0.6) / 0.4); ctx.font = '800 38px Inter'; ctx.fillStyle = '#F2EEE2'; ctx.textAlign = 'center'; ctx.fillText('SPRING', 270, 400); ctx.restore(); }
    const path = [[230, 590], [300, 690], [250, 790], [380, 850], [520, 800], [600, 900], [520, 990], [640, 1040], [760, 990], [850, 1040]];
    chalk(ctx, path, clamp((t - S.stamp50 + 0.6) / 1.6), { w: 12, col: '#9FD3F0' });
    // little Nîmes: a temple and three houses
    if (pc > 0) { ctx.save(); ctx.globalAlpha = pc; chalk(ctx, [[800, 1060], [800, 990], [830, 960], [860, 990], [860, 1060]], 1, { w: 7 }); chalk(ctx, [[880, 1060], [880, 1000], [960, 1000], [960, 1060]], 1, { w: 7 }); chalk(ctx, [[870, 1000], [920, 960], [970, 1000]], 1, { w: 7 });
      ctx.font = '800 38px Inter'; ctx.fillStyle = '#F2EEE2'; ctx.textAlign = 'center'; ctx.fillText('NÎMES', 880, 1130); ctx.restore(); }
    // height profile under the subtitles: the spring is only 17 m higher than the city
    const hp = clamp((t - S.stamp17 + 0.3) / 0.6);
    if (hp > 0) { chalk(ctx, [[120, 1430], [960, 1470]], hp, { w: 10 }); chalk(ctx, [[960, 1470], [960, 1430]], hp * 2 - 1, { w: 8, col: '#FFD23F' }); chalk(ctx, [[120, 1430], [960, 1430]], hp * 2 - 1, { w: 4, col: 'rgba(242,238,226,0.5)' }); }
    label(ctx, '50 km', 560, 420, { t, t0: S.stamp50, size: 66 });
    label(ctx, 'ONLY 17 m HIGHER', 540, 1560, { t, t0: S.stamp17, size: 52, red: true });
  };

  // the chorobates: a 6 m (20 Roman feet) levelling table with a water groove on top and plumb lines at the legs
  function chorobates(ctx, x0, x1, top, t, fill) {
    const legH = G0 - top;
    for (const lx of [x0 + 90, x1 - 90]) { T2.cast(ctx, lx, G0 + 4, 60, 40, 0.3); for (const sd of [-1, 1]) { ln(ctx, [[lx + sd * 60, G0], [lx, top + 30]], 20, OL); ln(ctx, [[lx + sd * 60, G0], [lx, top + 30]], 11, OAK); } }
    // diagonal braces with a plumb line in front of a scratched mark
    for (const [lx, sd] of [[x0 + 90, 1], [x1 - 90, -1]]) { ln(ctx, [[lx, top + 40], [lx + sd * 230, top + 40]], 14, OL); ln(ctx, [[lx, top + 40], [lx + sd * 230, top + 40]], 7, OAK_D);
      const px = lx + sd * 150; ln(ctx, [[px, top + 40], [px, top + 200]], 3, '#E8E0CC'); ell(ctx, px, top + 212, 12, 14, '#7C8088', 4); ln(ctx, [[px, top + 160], [px, top + 230]], 4, 'rgba(60,30,10,0.5)'); }
    T2.roundPoly(ctx, [[x0, top + 36], [x1, top + 36], [x1, top - 8], [x0, top - 8]], 6, 5); ctx.fillStyle = T2.litGrad(ctx, x0, top - 8, x1 - x0, 44, '#B98A58'); ctx.fill(); T2.stroke(ctx, 6);
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#5E3E26'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0 + 10, top + 4 + k * 10); for (let x = x0 + 10; x < x1 - 10; x += 80) ctx.lineTo(x, top + 4 + k * 10 + Math.sin(x * 0.02 + k) * 2); ctx.stroke(); } ctx.restore();
    // the groove along the top (dark), water filling it from the right end
    rect(ctx, x0 + 30, top - 16, x1 - x0 - 60, 14, '#4E3420', 3, 3);
    if (fill > 0) { const xf = lerp(x1 - 30, x0 + 30, clamp(fill)); ctx.fillStyle = '#5EA8D6'; ctx.fillRect(xf, top - 14, x1 - 30 - xf, 9); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(xf, top - 14, x1 - 30 - xf, 2); }
  }
  SH.level = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 5, y0: 300 });
    const pan = eio((t - S.sixmT + 0.3) / 1.9), cx = lerp(540, 1790, pan);
    cam(ctx, { x: cx, y: 960, z: 1 }, () => {
      T2.range(ctx, 8, 1180, 260, '#8FA0A8', { depth: 0.6, x0: -400, x1: 2700, lw: 2 });
      T2.range(ctx, 9, 1300, 160, '#8E9A5C', { depth: 0.3, x0: -400, x1: 2700 });
      groundV2(ctx, 1330, { seed: 9, rows: 6, x0: -300, x1: 2600, c0: '#C2B98A', c1: '#9AA066', c2: '#5F6A3A' });
      // survey stakes running down the valley (the line the channel will follow)
      for (let i = 0; i < 7; i++) { const sx = 1100 + i * 180, sy = 1350 + i * 4; ln(ctx, [[sx, sy], [sx, sy - 70 + i * 3]], 7, '#6B4526'); ctx.fillStyle = '#C8372D'; ctx.fillRect(sx - 4, sy - 72 + i * 3, 8, 14); }
      for (let i = 0; i < 6; i++) T2.clump(ctx, -200 + i * 520 + hash(i, 7) * 100, 1360 + hash(i, 8) * 40, 34 + 20 * hash(i, 9), 60 + i, '#5E7A3E', 0.2);
      const X0 = 260, X1 = 2130, TOP = G0 - 330;
      const fill = clamp((t - S.grooveT + 1.6) / 1.4);
      chorobates(ctx, X0, X1, TOP, t, fill);
      // the surveyor at the left end, eye along the table
      T2.cast(ctx, 150, G0, 70, 50, 0.3);
      RW(ctx, 150, G0, 1.0, { t, i: 3, look: 0.8, face: t >= S.slopeT ? 'smile' : 'neutral', nod: t >= S.slopeT + 0.2 ? 1 : 0, hands: () => [[70, -300], [100, -330]] });
      // Karim at the right end pours water into the groove from a jug
      const kx = 2200, jug = [X1 - 40, TOP - 150], hk = kL(kx, G0, jug[0] + 10, jug[1] + 30);
      T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
      K(ctx, { x: kx, y: G0, t, arms: (side) => side === -1 ? [hk[0], hk[1], 30, 'fist'] : (t >= S.slopeT ? [265, -690, -60, 'thumb'] : [168, -400, 22, 'fist']) });
      if (fill < 1 || t < S.slopeT) { ctx.save(); ctx.translate(jug[0], jug[1]); ctx.rotate(-0.9); ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(-40, 20, -20, 40); ctx.lineTo(20, 40); ctx.quadraticCurveTo(40, 20, 26, -30); ctx.lineTo(14, -48); ctx.lineTo(-14, -48); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, -40, -48, 80, 88, TERRA); ctx.fill(); T2.stroke(ctx, 5); ctx.restore();
        if (t >= S.grooveT - 1.6 && fill < 1) ln(ctx, [[jug[0] - 40, jug[1] - 10], [jug[0] - 30, TOP - 14]], 7, '#5EA8D6'); }
    });
    label(ctx, 'CHOROBATES', 540, 400, { t, t0: S.chorT, size: 60 });
    label(ctx, '6 m TABLE', 540, 540, { t, t0: S.sixmT, size: 54 });
    label(ctx, 'WATER = LEVEL', 540, 680, { t, t0: S.grooveT + 0.3, size: 52, red: true });
  };

  SH.slope = (ctx, t, lt, d) => {
    board(ctx, t);
    // 3 km along, 1 m down: drawn as a long line that is almost flat
    const A = [110, 640], B = [970, 664], pr = clamp((t - S.shots.find((s) => s.name === 'slope').t0) / 1.0);
    chalk(ctx, [A, B], pr, { w: 12 });
    if (t >= S.oneT) { chalk(ctx, [[970, 640], [970, 664]], clamp((t - S.oneT) / 0.3), { w: 8, col: '#FFD23F' }); chalk(ctx, [[110, 640], [970, 640]], clamp((t - S.oneT) / 0.6), { w: 3, col: 'rgba(242,238,226,0.45)' }); }
    if (t >= S.threeT) arrow(ctx, 110, 760, 970, 760, clamp((t - S.threeT) / 0.6), '#F2EEE2', 8);
    // water drops creeping along it
    if (t >= S.flowT - 0.3) for (let i = 0; i < 8; i++) { const u = (((t - S.flowT) * 0.08 + i / 8) % 1 + 1) % 1, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) - 16; ctx.save(); ctx.globalAlpha = clamp((t - S.flowT + 0.3) / 0.4); ell(ctx, x, y, 12, 12, '#9FD3F0', 0); ctx.restore(); }
    // below the subtitles: a calm stream yes, a torrent no
    const yC = 1450;
    if (t >= S.flowT) { const a = clamp((t - S.flowT) / 0.4); ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 3; k++) chalk(ctx, Array.from({ length: 9 }, (_, i) => [130 + i * 40, yC + k * 26 + Math.sin(i * 0.9 + t * 2 + k) * 6]), 1, { w: 6, col: '#9FD3F0' }); ctx.restore(); }
    if (t >= S.rushT - 0.2) { const a = clamp((t - S.rushT + 0.2) / 0.3); ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 3; k++) chalk(ctx, Array.from({ length: 9 }, (_, i) => [620 + i * 40, yC + k * 26 + Math.sin(i * 2.4 + t * 9 + k) * 22]), 1, { w: 7, col: '#9FD3F0' }); ctx.restore(); redX(ctx, 780, yC + 26, 90, t, S.rushT); }
    label(ctx, '1 m DOWN', 760, 440, { t, t0: S.oneT, size: 56 });
    label(ctx, 'EVERY 3 km', 360, 880, { t, t0: S.threeT, size: 56, red: true });
  };
  SH.ground = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 7, y0: 280 });
    cam(ctx, { x: 540, y: 1250, z: 0.85 }, () => {
      const SY = 1000, CX = 640, IW = 375, IH = 500, WT = 156;
      T2.range(ctx, 11, 940, 240, '#8FA0A8', { depth: 0.6, lw: 2 });
      T2.range(ctx, 12, 990, 120, '#8E9A5C', { depth: 0.3 });
      // soil in section: strata, the trench (sloped walls), the channel at its bottom
      const top = (x) => SY + (U.noise1(x * 0.006, 4) - 0.5) * 14;
      ctx.beginPath(); ctx.moveTo(-500, 2600); for (let x = -500; x <= 1600; x += 40) ctx.lineTo(x, top(x)); ctx.lineTo(1600, 2600); ctx.closePath();
      ctx.fillStyle = T2.vGrad(ctx, SY, 2000, [[0, '#9C7A52'], [0.5, '#7E5E3E'], [1, '#5A4230']]); ctx.fill();
      ctx.save(); ctx.clip(); ctx.globalAlpha = 0.25; for (let k = 0; k < 7; k++) { ctx.strokeStyle = k % 2 ? '#C9A97A' : '#4E3826'; ctx.lineWidth = 6 + k; ctx.beginPath(); for (let x = -500; x <= 1600; x += 60) ctx.lineTo(x, SY + 120 + k * 130 + Math.sin(x * 0.008 + k) * 14); ctx.stroke(); }
      for (let i = 0; i < 40; i++) T2.pebble(ctx, -400 + hash(i, 1) * 1900, SY + 60 + hash(i, 2) * 900, 6 + 12 * hash(i, 3), 300 + i, '#A89A80'); ctx.restore();
      const yt = SY + 242, ch = specus(ctx, CX, yt + IH, IW, IH, WT, { seed: 23 });
      // trench outline + the loose backfill rising with every shovel
      const tr = [[CX - 360, top(CX - 360)], [CX - IW / 2 - WT - 30, yt - 86], [CX + IW / 2 + WT + 30, yt - 86], [CX + 360, top(CX + 360)]];
      const fillY = lerp(yt - 86, SY + 4, clamp(step01(t, S.digHits) / S.digHits.length * 0.85 + rise(t, S.groundT - 0.4, 0.6) * 0.15));
      ctx.save(); ctx.beginPath(); ctx.moveTo(...tr[0]); tr.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#3E2E24'; ctx.fillRect(CX - 400, SY - 20, 800, yt - SY + 20);
      ctx.fillStyle = T2.vGrad(ctx, fillY, yt, [[0, '#B08A5E'], [1, '#8C6A46']]); ctx.fillRect(CX - 400, fillY, 800, yt - fillY + 2);
      for (let i = 0; i < 14; i++) T2.pebble(ctx, CX - 300 + hash(i, 21) * 600, fillY + 20 + hash(i, 22) * Math.max(0, yt - fillY - 30), 6 + 8 * hash(i, 23), 400 + i, '#9A8A6E');
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(...tr[0]); tr.slice(1).forEach((p) => ctx.lineTo(...p)); T2.stroke(ctx, 4, 'rgba(40,24,12,0.6)');
      // water in the channel
      waterIn(ctx, ch.xi0, ch.xi1, ch.yb, 110, t);
      // grass grows back over the filled trench
      const gg = rise(t, S.groundT - 0.2, 0.5);
      groundV2(ctx, SY, { seed: 12, rows: 2, x0: -500, x1: CX - 360, c0: '#B9B47E', c1: '#9AA066', c2: '#7E8A50' });
      groundV2(ctx, SY, { seed: 13, rows: 2, x0: CX + 360, x1: 1600, c0: '#B9B47E', c1: '#9AA066', c2: '#7E8A50' });
      if (gg > 0) { ctx.save(); ctx.globalAlpha = gg; T2.grassBand(ctx, CX - 360, CX + 360, () => SY + 6, 22, 77, '#7E9446', 0, 0.3); ctx.restore(); }
      // spoil heap left of the trench
      ctx.beginPath(); ctx.moveTo(250, SY + 4); ctx.quadraticCurveTo(330, SY - 90 + step01(t, S.digHits) * 18, 420, SY + 4); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, 250, SY - 90, 170, 94, '#A07A50'); ctx.fill(); T2.stroke(ctx, 4);
      // Karim shovels: scoop on the heap on the hit, throw into the trench half a second later
      const q = (() => { const h = S.digHits.filter((x) => x <= t + 0.45).pop(); if (h == null) return 0; const a = t - (h - 0.45); return a < 0.45 ? 0.6 + 0.4 * (a / 0.45) : a < 0.95 ? 1 - (a - 0.45) / 0.5 : 0; })();
      const ang = lerp(0.35, 1.05, q), B = [lerp(430, 335, q), lerp(SY - 120, SY - 22, q)], dir = [Math.cos(ang), Math.sin(ang)];
      const h2 = [B[0] - dir[0] * 190, B[1] - dir[1] * 190], h1 = [B[0] - dir[0] * 290, B[1] - dir[1] * 290];
      const kx = 200, a1 = kL(kx, SY, h1[0], h1[1]), a2 = kL(kx, SY, h2[0], h2[1]);
      T2.longShadow(ctx, kx, SY, 140, 90, 0.3);
      K(ctx, { x: kx, y: SY, t, arms: (side) => side === -1 ? [a1[0], a1[1], 20, 'fist'] : [a2[0], a2[1], -20, 'fist'], prop: () => {} });
      held(ctx, h1, B, 30, 0, 9, '#8A5A33'); ctx.save(); ctx.translate(B[0], B[1]); ctx.rotate(ang); poly(ctx, [[-6, -26], [56, -22], [62, 0], [56, 22], [-6, 26]], '#7C8088', 5); ctx.restore();
      for (const h of S.digHits) { const a = t - (h + 0.5); if (a > 0 && a < 0.6) { const x = lerp(440, CX - 60, a / 0.6), y = lerp(SY - 130, fillY, (a / 0.6) ** 2) - Math.sin(Math.PI * a / 0.6) * 60; ell(ctx, x, y, 22, 16, '#A07A50', 4); } chips(ctx, 335, SY - 30, t, h, 0.6, Math.round(h * 10), '150,110,70'); }
      // a worker tamps the backfill on the right
      T2.cast(ctx, 1060, SY, 70, 50, 0.3);
      RW(ctx, 1060, SY, 0.9, { t, i: 4, pose: 'ram', flip: true, face: t >= S.groundT ? 'smile' : 'neutral', front: (k2, hl, hr) => rammerProp(hl, hr)(k2) });
    });
    label(ctx, 'NO BRIDGE', 720, 330, { t, t0: S.noBridgeT, size: 54, red: true });
    label(ctx, 'UNDERGROUND', 720, 460, { t, t0: S.groundT, size: 54 });
  };

  SH.quarry = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 9, y0: 160, n: 2 });
    const BY = 1200;
    // the quarry face: pale limestone in benches with pick marks
    const face = (k) => { k.moveTo(-40, 380); for (let x = -40; x <= 1120; x += 60) k.lineTo(x, 360 + (U.noise1(x * 0.01, 3) - 0.5) * 120); k.lineTo(1120, BY); k.lineTo(-40, BY); k.closePath(); };
    ctx.beginPath(); face(ctx); ctx.fillStyle = T2.litGrad(ctx, -40, 300, 1160, 900, '#E2CC9C'); ctx.fill();
    ctx.save(); ctx.beginPath(); face(ctx); ctx.clip();
    for (const [y0, sh] of [[620, 30], [880, 50]]) { ctx.fillStyle = 'rgba(80,50,30,0.25)'; ctx.fillRect(-40, y0, 1160, sh); ln(ctx, [[-40, y0], [1120, y0]], 4, 'rgba(60,40,20,0.6)'); }
    ctx.strokeStyle = 'rgba(90,60,30,0.28)'; ctx.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = hash(i, 1) * 1100, y = 380 + hash(i, 2) * 800; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 22); ctx.stroke(); }
    T2.innerShade(ctx, -40, 300, 1160, 900, 0.2); ctx.restore(); ctx.beginPath(); face(ctx); T2.stroke(ctx, 5);
    T2.clump(ctx, 120, 370, 30, 91, '#5E7A3E', 0.2); T2.clump(ctx, 860, 350, 24, 92, '#5E7A3E', 0.2);
    // the bench Karim stands on + the block being split off it (2.0 x 1.1 m, about 6 tonnes)
    const n = step01(t, S.wedgeHits), split = n >= S.wedgeHits.length - 0.01 ? rise(t, S.wedgeHits[S.wedgeHits.length - 1], 0.3) : 0;
    const bx0 = 120, bx1 = 745, sl = -14 * split;
    ctx.save(); ctx.translate(0, 0);
    const bench = (k) => { k.moveTo(bx1 + 26, BY); k.lineTo(1120, BY); k.lineTo(1120, 1700); k.lineTo(bx1 + 26, 1700); k.closePath(); };
    masonry(ctx, bench, bx1 + 26, BY, 400, 500, { col: '#DCC596', seed: 31, course: 90 });
    ctx.restore();
    const blk = (k) => { k.moveTo(bx0 + sl, BY + 4); k.lineTo(bx1 + sl, BY); k.lineTo(bx1 + sl + 4, 1548); k.lineTo(bx0 + sl, 1548); k.closePath(); };
    T2.cast(ctx, bx0 + 300, 1552, 600, 60, 0.3);
    ctx.beginPath(); blk(ctx); ctx.fillStyle = T2.litGrad(ctx, bx0, BY, bx1 - bx0, 348, '#E6D0A2'); ctx.fill();
    ctx.save(); ctx.beginPath(); blk(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(90,60,30,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = bx0 + hash(i, 5) * 620, y = BY + 20 + hash(i, 6) * 320; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 18); ctx.stroke(); } T2.innerShade(ctx, bx0, BY, 625, 348, 0.3); ctx.restore();
    ctx.beginPath(); blk(ctx); T2.stroke(ctx, 6);
    // the gap behind the block (cut with picks) and the crack the wedges open
    rect(ctx, bx1 + 2, BY, 24, 120, '#4A3A30', 3, 2);
    const cl = clamp(n / S.wedgeHits.length); if (cl > 0) { const pts = [[bx1 + 14, BY + 120]]; for (let i = 1; i <= 8; i++) pts.push([bx1 + 14 + (hash(i, 9) - 0.5) * 14, BY + 120 + (1548 - BY - 120) * cl * i / 8]); ln(ctx, pts, 5, '#3A2A20'); }
    // floor in front
    groundV2(ctx, 1548, { seed: 33, rows: 3, c0: '#D8C49A', c1: '#BCA77A', c2: '#8C7A58', grass: '#8E9A56' });
    for (let i = 0; i < 10; i++) T2.pebble(ctx, 80 + i * 100 + hash(i, 7) * 40, 1590 + hash(i, 8) * 60, 8 + 10 * hash(i, 9), 500 + i, '#E0CFA6');
    // wedges in the top of the gap
    const wi = [bx1 + 6, bx1 + 30]; for (const wx of wi) { const dn = 8 * n; poly(ctx, [[wx - 8, BY - 34 + dn], [wx + 8, BY - 34 + dn], [wx + 3, BY + 10 + dn], [wx - 3, BY + 10 + dn]], '#7C8088', 4); }
    // worker on top of the block cuts a groove with a pick, in step with Karim's blows
    const pk = poundY(t, 0, 1);
    T2.cast(ctx, 220, BY, 70, 50, 0.3);
    RW(ctx, 220, BY, 1.0, { t, i: 5, flip: true, look: -0.4, face: split > 0.5 ? 'wow' : 'neutral', hands: () => [[60, lerp(-420, -250, pk)], [100, lerp(-400, -240, pk)]], front: (k2, hl, hr) => pick(k2, hr, lerp(-1.2, 0.9, pk), 150) });
    for (const h of S.wedgeHits) { chips(ctx, 60, BY - 4, t, h, 0.5, Math.round(h * 7)); chips(ctx, bx1 + 18, BY - 30, t, h, 0.8, Math.round(h * 9)); }
    // Karim on the bench swings a long sledge onto the wedges
    const kx = 920, sh0 = [kx - 46 * 0 + 46, BY - 280];
    const sw = poundY(t, 0, 1), hand = [lerp(860, 830, sw), lerp(960, 1040, sw)], hd = [lerp(860, wi[1] + 8, sw), lerp(780, BY - 54, sw)];
    const ang = Math.atan2(hd[1] - hand[1], hd[0] - hand[0]), hk = kL(kx, BY, hand[0], hand[1]);
    T2.longShadow(ctx, kx, BY, 140, 90, 0.3); void sh0;
    K(ctx, { x: kx, y: BY, t, arms: (side) => side === -1 ? [hk[0] - 20, hk[1] - 10, 30, 'fist'] : [hk[0], hk[1], -20, 'fist'] });
    mallet(ctx, hand, ang, Math.hypot(hd[0] - hand[0], hd[1] - hand[1]));
    label(ctx, 'LIMESTONE', 520, 420, { t, t0: S.cutT, size: 58 });
    label(ctx, 'UP TO 6 TONNES', 520, 560, { t, t0: S.stamp6t, size: 56, red: true });
  };

  SH.crane = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 11, y0: 220 });
    const CG = 1350, z = 0.5, PX0 = 690, PT = 600;
    garrigue(ctx, 1150, 14);
    groundV2(ctx, CG, { seed: 41, rows: 6, c0: '#C8BC8C', c1: '#A4A26A', c2: '#6A7044' });
    // the pier under construction (6 m wide, 5 m built) with putlog stones and the scaffold on them
    const pier = (k) => k.rect(PX0, PT, 700, CG - PT);
    masonry(ctx, pier, PX0, PT, 700, CG - PT, { col: PG, seed: 43, course: 40 });
    T2.cast(ctx, PX0 + 200, CG + 4, 500, 60, 0.3);
    const knobs = [[730, 1180], [900, 1180], [1060, 1180], [730, 980], [900, 980], [1060, 980], [730, 780], [900, 780], [1060, 780]];
    for (const [x, y] of knobs) { ctx.fillStyle = T2.litGrad(ctx, x - 22, y - 18, 44, 36, PG); ctx.fillRect(x - 22, y - 18, 44, 34); ctx.beginPath(); ctx.rect(x - 22, y - 18, 44, 34); T2.stroke(ctx, 4); }
    const scaff = clamp((t - S.stonesT + 0.4) / 0.5) * 0 + 1;
    for (const y of [780, 980]) { ln(ctx, [[700, y - 22], [1100, y - 22]], 16, OL); ln(ctx, [[700, y - 22], [1100, y - 22]], 9, OAK); for (const [x] of knobs.filter((p) => p[1] === y)) ell(ctx, x, y - 26, 12, 12, OAK_D, 3); }
    void scaff;
    RW(ctx, 1010, 758, 0.5, { t, i: 6, flip: true, look: -0.6, face: t >= S.landT ? 'smile' : 'wow', point: t < S.landT ? [140, -560] : null, pointHand: 'l' });
    // the treadwheel crane: two men walk inside the wheel, the rope runs up the jib to the block
    const lifting = t >= S.shots.find((s) => s.name === 'crane').t0 + 0.4 && t < S.landT;
    const ang = (t - 30) * (t < S.landT ? 0.9 : 0) + (t >= S.landT ? (S.landT - 30) * 0.9 : 0);
    const WC = [300, 1030], R = 280, tip = [860, 300];
    ln(ctx, [[470, CG], [tip[0] - 6, tip[1] + 10]], 26, OL); ln(ctx, [[470, CG], [tip[0] - 6, tip[1] + 10]], 15, OAK);
    ln(ctx, [[560, CG], [tip[0] + 6, tip[1] + 10]], 22, OL); ln(ctx, [[560, CG], [tip[0] + 6, tip[1] + 10]], 12, OAK_D);
    T2.cast(ctx, 515, CG + 4, 120, 40, 0.3);
    treadwheel(ctx, WC[0], WC[1], R, ang, 0.6);
    for (const [wx, wi] of [[255, 7], [345, 2]]) RW(ctx, wx, WC[1] + R - 16, 0.5, { t, i: wi, step: lifting ? 1 : 0, pose: 'walk', look: 0.3 });
    const by = lerp(CG, PT, eio((t - (S.liftT - 2.0)) / (S.landT - S.liftT + 2.0))), bw = 190, bh = 124;
    rope(ctx, [[WC[0], WC[1]], [tip[0], tip[1]]], 5); ell(ctx, tip[0], tip[1], 20, 20, '#7C5634', 4);
    rope(ctx, [[tip[0], tip[1]], [tip[0], by - bh - 30]], 5); ln(ctx, [[tip[0], by - bh - 30], [tip[0] - 70, by - bh]], 4, '#4A3020'); ln(ctx, [[tip[0], by - bh - 30], [tip[0] + 70, by - bh]], 4, '#4A3020');
    T2.stone(ctx, tip[0] - bw / 2, by - bh, bw, bh, { col: PG, seed: 47, lw: 5 });
    if (t >= S.landT) chips(ctx, tip[0], PT, t, S.landT, 0.7, 5);
    // Karim (in front) steadies the block with a guide rope
    const kx = 880, hd = kL(kx, G0, 820, 1300);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === -1 ? [hd[0], hd[1], 30, 'fist'] : [168, -400, 22, 'fist'] });
    rope(ctx, [[818, 1296], [tip[0] - bw / 2 + 10, by - 10]], 4);
    void z;
    label(ctx, 'TREADWHEEL', 360, 420, { t, t0: S.wheelT, size: 56 });
    label(ctx, 'SCAFFOLD ON STONES', 540, 560, { t, t0: S.scaffT, size: 48, red: true });
  };

  SH.mortar = (ctx, t, lt, d) => {
    board(ctx, t);
    const C = [540, 1000], r0 = 290, r1 = 390, N = 11, t0 = S.shots.find((s) => s.name === 'mortar').t0;
    const vs = (i) => { const a0 = Math.PI + (i / N) * Math.PI, a1 = Math.PI + ((i + 1) / N) * Math.PI; return [[C[0] + Math.cos(a0) * r0, C[1] + Math.sin(a0) * r0], [C[0] + Math.cos(a0) * r1, C[1] + Math.sin(a0) * r1], [C[0] + Math.cos(a1) * r1, C[1] + Math.sin(a1) * r1], [C[0] + Math.cos(a1) * r0, C[1] + Math.sin(a1) * r0]]; };
    // piers, then the voussoirs one after another, the keystone last (yellow)
    const pr = clamp((t - t0) / 1.4);
    chalk(ctx, [[150, 1000], [150, 1180], [250, 1180], [250, 1000]], pr * 2, { w: 9 }); chalk(ctx, [[830, 1000], [830, 1180], [930, 1180], [930, 1000]], pr * 2, { w: 9 });
    for (let i = 0; i < N; i++) { const p = vs(i), key = i === (N >> 1); chalk(ctx, [...p, p[0]], clamp(pr * N * 1.1 - i * 0.9), { w: key ? 11 : 8, col: key ? '#FFD23F' : '#F2EEE2' }); }
    // tight joints: they flash on "cuts"
    if (t >= S.cutsT) { const a = Math.max(0, 1 - (t - S.cutsT) / 0.8); for (let i = 1; i < N; i++) { const an = Math.PI + (i / N) * Math.PI; ctx.save(); ctx.globalAlpha = a; chalk(ctx, [[C[0] + Math.cos(an) * r0, C[1] + Math.sin(an) * r0], [C[0] + Math.cos(an) * r1, C[1] + Math.sin(an) * r1]], 1, { w: 12, col: '#FFF6C8' }); ctx.restore(); } }
    // gravity: weight presses down, the arch turns it sideways into the piers
    if (t >= S.gravT - 0.1) { const p = clamp((t - S.gravT + 0.1) / 0.5); arrow(ctx, 540, 520, 540, 600, p, '#9FD3F0', 12); arrow(ctx, 300, 820, 220, 980, p * 1.5 - 0.5, '#9FD3F0', 10); arrow(ctx, 780, 820, 860, 980, p * 1.5 - 0.5, '#9FD3F0', 10); }
    // no mortar: a trowel with a blob of mortar, crossed out (under the subtitles)
    if (t >= S.noT - 0.2) { const a = clamp((t - S.noT + 0.2) / 0.3); ctx.save(); ctx.globalAlpha = a; chalk(ctx, [[400, 1480], [520, 1440], [640, 1480], [520, 1520], [400, 1480]], 1, { w: 8 }); chalk(ctx, [[640, 1480], [720, 1480]], 1, { w: 8 }); chalk(ctx, [[460, 1460], [500, 1430], [560, 1440], [580, 1465]], 1, { w: 14, col: '#C9B8A0' }); ctx.restore(); redX(ctx, 560, 1475, 90, t, S.noT + 0.1); }
    label(ctx, 'NO MORTAR', 540, 320, { t, t0: S.noT, size: 60, red: true });
    label(ctx, 'GRAVITY', 540, 450, { t, t0: S.gravT, size: 54 });
  };
  SH.keystone = (ctx, t, lt, d) => {
    // on the deck of the middle tier, 40 m above the river: a small top-tier arch goes up over its wooden centering
    dayGard(); daySky(ctx, t, { seed: 13, y0: 300 });
    T2.range(ctx, 15, 1240, 200, '#8FA0A8', { depth: 0.65, lw: 2 });
    T2.range(ctx, 16, 1330, 110, '#8E9A5C', { depth: 0.45 });
    // the deck (stone slabs, running away from us)
    const DY = 1380;
    ctx.fillStyle = T2.vGrad(ctx, DY, H, [[0, '#E3C998'], [1, '#B7965F']]); ctx.fillRect(0, DY, W, H - DY);
    ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,0.4)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 90, DY); ctx.lineTo(540 + i * 260, H); ctx.stroke(); } for (let y = DY + 40, k = 1; y < H; y += 40 * k, k *= 1.25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore();
    ln(ctx, [[0, DY], [W, DY]], 5, 'rgba(60,40,20,0.7)');
    const CX = 600, R = 337, SPY = DY - 294, TH = 112, N = 13, KEY = N >> 1;
    // piers up to just above the springing
    for (const [x0, x1] of [[-40, CX - R], [CX + R, 1120]]) masonry(ctx, (k) => k.rect(x0, SPY - 60, x1 - x0, DY - SPY + 60), x0, SPY - 60, x1 - x0, DY - SPY + 60, { col: PG, seed: 51 + x0, course: 28 });
    // wooden centering: rib, tie beam, struts, posts on the deck; it is lowered and taken out at the end
    const low = rise(t, S.outT, 0.5) * 34, gone = clamp((t - S.outT - 0.5) / 0.4);
    if (gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; ctx.translate(0, low + gone * 40);
      for (const px of [CX - R + 40, CX + R - 40]) { ln(ctx, [[px, SPY + 8], [px, DY - low]], 18, OL); ln(ctx, [[px, SPY + 8], [px, DY - low]], 10, OAK); }
      ln(ctx, [[CX - R + 8, SPY + 8], [CX + R - 8, SPY + 8]], 22, OL); ln(ctx, [[CX - R + 8, SPY + 8], [CX + R - 8, SPY + 8]], 13, OAK);
      for (let i = 1; i < 6; i++) { const a = Math.PI + (i / 6) * Math.PI; ln(ctx, [[CX, SPY + 8], [CX + Math.cos(a) * (R - 10), SPY + Math.sin(a) * (R - 10)]], 9, OAK_D); }
      ctx.beginPath(); ctx.arc(CX, SPY, R - 8, Math.PI, 0); ctx.lineWidth = 24; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = OAK; ctx.stroke();
      ctx.restore(); }
    // voussoirs: set one by one from both sides; the keystone comes down on the rope and drops in
    const set = clamp((t - S.shots.find((s) => s.name === 'keystone').t0 + 0.6) / (S.frameT - S.shots.find((s) => s.name === 'keystone').t0 + 0.6)) * KEY;
    const vs = (i, dy = 0) => { const a0 = Math.PI + (i / N) * Math.PI, a1 = Math.PI + ((i + 1) / N) * Math.PI; return [[CX + Math.cos(a0) * R, SPY + Math.sin(a0) * R + dy], [CX + Math.cos(a0) * (R + TH), SPY + Math.sin(a0) * (R + TH) + dy], [CX + Math.cos(a1) * (R + TH), SPY + Math.sin(a1) * (R + TH) + dy], [CX + Math.cos(a1) * R, SPY + Math.sin(a1) * R + dy]]; };
    for (let i = 0; i < N; i++) { if (i === KEY) continue; const j = Math.min(i, N - 1 - i); if (j >= set) continue; const p = vs(i); T2.roundPoly(ctx, p, 4, 60 + i); ctx.fillStyle = T2.litGrad(ctx, p[1][0], p[2][1], 80, 80, PG); ctx.fill(); T2.stroke(ctx, 5); }
    const kd = t < S.keyT ? (t < S.keyT - 0.35 ? 260 + Math.sin(t * 2) * 8 : 260 * (1 - ((t - S.keyT + 0.35) / 0.35) ** 2)) : 0;
    { const p = vs(KEY, -kd); T2.roundPoly(ctx, p, 4, 77); ctx.fillStyle = T2.litGrad(ctx, p[1][0], p[2][1], 80, 80, T2.hi(PG, 0.15)); ctx.fill(); T2.stroke(ctx, 6);
      const top = [(p[1][0] + p[2][0]) / 2, Math.min(p[1][1], p[2][1])]; if (t < S.outT) rope(ctx, [[top[0], -40], [top[0], top[1] - 18]], 5); ln(ctx, [[top[0], top[1] - 18], [p[1][0] + 10, p[1][1]]], 4, '#4A3020'); ln(ctx, [[top[0], top[1] - 18], [p[2][0] - 10, p[2][1]]], 4, '#4A3020'); }
    if (t >= S.keyT) { chips(ctx, CX, SPY - R - TH, t, S.keyT, 0.8, 3); dust(ctx, CX, SPY - R, t, S.keyT, 0.8, 4); }
    // masons on the pier tops guide the stones
    for (const [wx, wi, fl] of [[150, 1, false], [1000, 3, true]]) { T2.cast(ctx, wx, SPY - 60, 40, 30, 0.3); RW(ctx, wx, SPY - 60, 0.45, { t, i: wi, flip: fl, look: fl ? -0.6 : 0.6, face: t >= S.keyT ? 'wow' : t >= S.outT ? 'smile' : 'neutral', point: t >= S.keyT - 0.4 && t < S.keyT + 0.6 ? [140, -560] : null, pointHand: 'l' }); }
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.outT ? 'thumb' : t >= S.frameT ? 'point' : 'down' });
    label(ctx, 'WOODEN FRAME', 600, 420, { t, t0: S.frameT, size: 56 });
    label(ctx, 'KEYSTONE', 600, 560, { t, t0: S.keyT, size: 58, red: true });
  };

  // the channel on top of the bridge in cross-section (1.2 m wide, 1.8 m high), 48 m above the river
  function topChannel(ctx, t, lin) {
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#6FA6D6'], [0.5, '#BBD6EC'], [1, '#EFE3C9']]); ctx.fillRect(0, 0, W, H);
    T2.range(ctx, 17, 1500, 260, '#8FA0A8', { depth: 0.7, lw: 2 }); T2.range(ctx, 18, 1640, 160, '#8E9A5C', { depth: 0.5 });
    const ch = specus(ctx, 560, G0, 375, 562, 187, { lining: lin, seed: 61, col: PG, course: 40 });
    // the top tier below the channel: arch crowns of the small arches
    masonry(ctx, (k) => { k.rect(ch.x0 - 30, G0 + 130, ch.x1 - ch.x0 + 60, 400); }, ch.x0 - 30, G0 + 130, ch.x1 - ch.x0 + 60, 400, { col: PG, seed: 63, course: 36 });
    return ch;
  }
  SH.plaster = (ctx, t, lt, d) => {
    dayGard();
    const wet = t >= S.water9T - 0.1;
    const lin = wet ? 1 : clamp(0.3 + 0.7 * (step01(t, S.trowelHits) / S.trowelHits.length) * 0.7 + 0.3 * clamp((t - S.lineT) / 3));
    const ch = topChannel(ctx, t, lin);
    if (!wet) {
      // Karim and a mason press the waterproof plaster onto the walls with trowels
      const sw = Math.sin(t * 5), kx = 470, wl = [ch.xi0 + 30, lerp(1180, 1420, 0.5 + 0.5 * sw)], hk = kL(kx, G0, wl[0] + 10, wl[1] + 10);
      T2.cast(ctx, kx, G0, 120, 40, 0.3);
      K(ctx, { x: kx, y: G0, t, arms: (side) => side === -1 ? [hk[0], hk[1], 60, 'fist'] : [168, -400, 22, 'fist'] });
      trowel(ctx, [wl[0] + 14, wl[1] + 6], Math.PI + 0.2, 1);
      const mx = 680, sw2 = Math.sin(t * 5 + 1.3);
      T2.cast(ctx, mx, G0, 70, 30, 0.3);
      RW(ctx, mx, G0, 0.92, { t, i: 2, look: 0.7, face: t >= S.plasterT ? 'smile' : 'neutral', hands: () => [[-60, -200], [62, lerp(-420, -260, 0.5 + 0.5 * sw2)]], front: (k2, hl, hr) => trowel(k2, hr, -0.2, 1 / 0.92) });
      // a bucket of pink plaster (lime + crushed tile)
      ell(ctx, 600, G0 - 4, 44, 12, '#2A1E30', 0); rect(ctx, 562, G0 - 70, 76, 66, '#8A5A33', 5, 6); ell(ctx, 600, G0 - 70, 38, 10, PLASTER, 4);
    } else {
      // the water runs: everybody is out, standing on the cover slabs
      waterIn(ctx, ch.xi0 + 4, ch.xi1 - 4, G0 - 4, 190, t);
      for (let i = 0; i < 4; i++) { const y = G0 - 40 - i * 36; arrow(ctx, 600 - 60 + ((t * 80 + i * 40) % 60), y, 660 + ((t * 80 + i * 40) % 60), y, 1, 'rgba(255,255,255,0.7)', 5); }
      const ST = ch.yt - 187 * 0.55;
      T2.longShadow(ctx, 380, ST, 130, 60, 0.3);
      K(ctx, { x: 380, y: ST, t, pose: t >= S.stamp27 ? 'point' : 'down' });
      RW(ctx, 760, ST, 0.92, { t, i: 2, flip: true, look: -0.5, face: t >= S.stamp27 + 0.2 ? 'wow' : 'smile' });
    }
    if (!wet) label(ctx, 'WATERPROOF PLASTER', 540, 400, { t, t0: S.plasterT, size: 50 });
    else label(ctx, '27 HOURS TO TOWN', 540, 1440, { t, t0: S.stamp27, size: 54, red: true });
  };

  // a Roman town house: ochre plaster, low red tile roof
  function rhouse(ctx, x, yb, w, h, seed, depth = 0) {
    const col = ['#E8D2A8', '#E2C496', '#EAD9B6', '#D9BC8E'][seed % 4], roof = '#B5563A';
    T2.roundPoly(ctx, [[x, yb], [x, yb - h], [x + w, yb - h], [x + w, yb]], 4, seed); ctx.fillStyle = T2.litGrad(ctx, x, yb - h, w, h, T2.haze(col, depth)); ctx.fill(); T2.stroke(ctx, Math.max(1.5, 4 * (1 - depth)), T2.ink(col, depth));
    if (hash(seed, 3) > 0.35) { ctx.fillStyle = T2.haze('#5A3E36', depth); ctx.fillRect(x + w * 0.4, yb - h * 0.55, w * 0.18, h * 0.3); }
    const rh = h * 0.28; T2.roundPoly(ctx, [[x - w * 0.06, yb - h + 2], [x + w * 0.5, yb - h - rh], [x + w * 1.06, yb - h + 2]], 4, seed + 1); ctx.fillStyle = T2.litGrad(ctx, x, yb - h - rh, w, rh, T2.haze(roof, depth)); ctx.fill(); T2.stroke(ctx, Math.max(1.5, 4 * (1 - depth)), T2.ink(roof, depth));
    ctx.save(); ctx.globalAlpha = 0.35 * (1 - depth); ctx.strokeStyle = '#6E2A1E'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { const u = k / 8; ctx.beginPath(); ctx.moveTo(x - w * 0.06 + (w * 1.12) * u, yb - h + 2); ctx.lineTo(x + w * 0.5 + (u - 0.5) * w * 0.3, yb - h - rh * 0.9); ctx.stroke(); } ctx.restore();
  }
  // the Maison Carrée style temple: podium, six columns, pediment
  function temple(ctx, cx, yb, s, depth = 0) {
    const c = T2.haze('#EADBBE', depth), w = 300 * s, h = 300 * s;
    rect(ctx, cx - w / 2 - 10 * s, yb - 60 * s, w + 20 * s, 60 * s, T2.haze('#D8C49E', depth), 3);
    for (let i = 0; i < 6; i++) { const x = cx - w / 2 + 20 * s + i * (w - 40 * s) / 5; ctx.fillStyle = T2.litGrad(ctx, x - 12 * s, yb - 60 * s - h * 0.7, 24 * s, h * 0.7, c); ctx.fillRect(x - 12 * s, yb - 60 * s - h * 0.7, 24 * s, h * 0.7); ctx.beginPath(); ctx.rect(x - 12 * s, yb - 60 * s - h * 0.7, 24 * s, h * 0.7); T2.stroke(ctx, 2.5, T2.ink(c, depth)); }
    const ey = yb - 60 * s - h * 0.7; rect(ctx, cx - w / 2, ey - 30 * s, w, 30 * s, c, 3);
    poly(ctx, [[cx - w / 2 - 6 * s, ey - 30 * s], [cx, ey - 100 * s], [cx + w / 2 + 6 * s, ey - 30 * s]], T2.haze('#E2D0AE', depth), 3);
  }
  SH.city = (ctx, t, lt, d) => {
    dayGard(); daySky(ctx, t, { seed: 15, y0: 280 });
    T2.range(ctx, 19, 1060, 160, '#8FA0A8', { depth: 0.6, lw: 2 });
    // the aqueduct arrives on low arches in the background, into the round distribution basin (castellum)
    tier(ctx, -60, 360, 900, 1060, 40, 120, 80, 14, { seed: 71, depth: 0.45, lw: 4, course: 10 });
    const fl = t >= S.stamp40k - 0.5 ? 1 : 0;
    for (let i = 0; i < 9; i++) rhouse(ctx, 300 + i * 95 + hash(i, 4) * 30, 1130 + hash(i, 5) * 20, 90 + 30 * hash(i, 6), 90 + 50 * hash(i, 7), 80 + i, 0.4);
    temple(ctx, 760, 1120, 0.75, 0.35);
    // plaza paving
    const PY = 1150; ctx.fillStyle = T2.vGrad(ctx, PY, H, [[0, '#D6C3A0'], [1, '#A88E68']]); ctx.fillRect(0, PY, W, H - PY);
    ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,0.3)'; ctx.lineWidth = 3; for (let y = PY + 30, k = 1; y < H; y += 30 * k, k *= 1.2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (k * 37) % 120; x < W; x += 120 * k) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30 * k); ctx.stroke(); } } ctx.restore();
    // castellum with lead pipes going out, a bath house with steam
    { const cx = 210, cy = 1170; ell(ctx, cx, cy, 120, 34, T2.haze(PG, 0.2), 4); ell(ctx, cx, cy - 6, 100, 24, '#5EA8D6', 3); ln(ctx, [[cx + 140, 1080], [cx + 30, cy - 10]], 8, '#5EA8D6');
      for (let i = 0; i < 5; i++) ln(ctx, [[cx - 80 + i * 40, cy + 30], [cx - 140 + i * 70, cy + 70]], 7, '#7C8088'); }
    { const bx = 900, by = 1150; rhouse(ctx, bx - 110, by, 220, 150, 93, 0.15); smoke(ctx, bx, by - 210, t, 7, { s: 0.6, rise: 260, col: '235,235,240', a: 0.5 }); }
    // the street fountain: Karim fills a jug under the spout
    const FX0 = 250, FX1 = 600, FT = G0 - 230;
    rect(ctx, 312, FT - 200, 44, 200, T2.haze(PG, 0), 5, 4); ell(ctx, 334, FT - 160, 26, 22, '#C9A24A', 4);
    const jug = [318, FT - 60];
    ln(ctx, [[334, FT - 150], [jug[0], jug[1] - 40]], 9, '#5EA8D6');
    T2.cast(ctx, (FX0 + FX1) / 2, G0 + 4, 300, 50, 0.3);
    ctx.fillStyle = T2.litGrad(ctx, FX0, FT, FX1 - FX0, G0 - FT, PG); ctx.fillRect(FX0, FT, FX1 - FX0, G0 - FT); ctx.beginPath(); ctx.rect(FX0, FT, FX1 - FX0, G0 - FT); T2.stroke(ctx, 6);
    ell(ctx, (FX0 + FX1) / 2, FT, (FX1 - FX0) / 2 - 6, 14, '#6FB4DE', 4);
    const hk = kL(190, G0, jug[0] - 4, jug[1] + 10);
    T2.longShadow(ctx, 190, G0, 140, 90, 0.3);
    K(ctx, { x: 190, y: G0, t, arms: (side) => side === 1 ? (t < S.toiletT - 0.2 ? [hk[0], hk[1], -40, 'fist'] : [250, -930, -20, 'point']) : [-168, -400, -22, 'fist'] });
    if (t < S.toiletT - 0.2) { ctx.save(); ctx.translate(jug[0], jug[1]); ctx.beginPath(); ctx.moveTo(-22, -30); ctx.quadraticCurveTo(-34, 16, -16, 34); ctx.lineTo(16, 34); ctx.quadraticCurveTo(34, 16, 22, -30); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, -34, -30, 68, 64, TERRA); ctx.fill(); T2.stroke(ctx, 5); ctx.restore(); }
    // the public latrine: a stone bench with openings, water running in the gutter in front; two citizens chat on it
    const BX0 = 640, BX1 = 1050, SEAT = 1328, FLR = 1440;
    T2.cast(ctx, 845, FLR + 4, 400, 40, 0.3);
    ctx.fillStyle = T2.litGrad(ctx, BX0, SEAT, BX1 - BX0, FLR - SEAT, '#E0CBA2'); ctx.fillRect(BX0, SEAT, BX1 - BX0, FLR - SEAT); ctx.beginPath(); ctx.rect(BX0, SEAT, BX1 - BX0, FLR - SEAT); T2.stroke(ctx, 5);
    rect(ctx, BX0 - 6, SEAT - 14, BX1 - BX0 + 12, 16, '#EAD8B2', 4, 3);
    for (const x of [700, 845, 990]) { ctx.fillStyle = '#4A3A34'; ctx.beginPath(); ctx.moveTo(x - 16, SEAT); ctx.lineTo(x + 16, SEAT); ctx.lineTo(x + 10, SEAT + 60); ctx.lineTo(x - 10, SEAT + 60); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#5EA8D6'; ctx.fillRect(BX0 - 10, FLR + 4, BX1 - BX0 + 20, 16); ln(ctx, [[BX0 - 10, FLR + 4], [BX1 + 10, FLR + 4]], 3, 'rgba(255,255,255,0.7)');
    const fc = t >= S.toiletT ? 'laugh' : 'smile';
    for (const [wx, wi, fl2] of [[772, 3, false], [918, 6, true]]) RW(ctx, wx, SEAT, 0.8, { t, i: wi, pose: 'perch', knee: 30, drop: (FLR - SEAT) / 0.8, flip: fl2, look: fl2 ? -0.7 : 0.7, face: fc, nod: t >= S.toiletT ? 1 : 0 });
    void fl;
    label(ctx, '40,000 m³ A DAY', 540, 420, { t, t0: S.stamp40k, size: 60, red: true });
    label(ctx, 'TOILETS', 845, 1060, { t, t0: S.toiletT, size: 50 });
  };

  SH.crust = (ctx, t, lt, d) => {
    // inside the channel, cut open lengthwise: back wall, vault slabs above, the floor; lime crust grows in layers
    setDay({ warm: '#FFD9A0' });
    const workT = S.wt(11, 'workers'), drained = t >= workT - 0.1, RY = 1000;
    masonry(ctx, (k) => k.rect(-20, -20, W + 40, RY + 20), -20, -20, W + 40, RY + 20, { col: '#BDA27C', seed: 81, course: 50 });
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#2A1E30'; ctx.fillRect(0, 0, W, RY); ctx.restore(); ln(ctx, [[-20, RY], [W + 20, RY]], 8);
    masonry(ctx, (k) => k.rect(-20, RY, W + 40, G0 - RY), -20, RY, W + 40, G0 - RY, { col: '#9C8466', seed: 82, course: 46 });
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = PLASTER; ctx.fillRect(-20, RY + 10, W + 40, G0 - RY - 10); ctx.restore();
    masonry(ctx, (k) => k.rect(-20, G0, W + 40, 400), -20, G0, W + 40, 400, { col: '#BDA27C', seed: 83, course: 50 });
    // lime crust: banded layers on the back wall (low part) and on the floor
    const g = drained ? 1 : clamp((t - S.limeT + 0.3) / (S.halfT - S.limeT + 0.6));
    const TH = 150 * g;
    const front = drained ? lerp(80, 520, clamp(step01(t, S.scrapeHits) / S.scrapeHits.length)) : -40;
    if (TH > 1) {
      ctx.save(); ctx.globalAlpha = 0.55 * g; ctx.fillStyle = SINTER; ctx.fillRect(Math.max(-20, front), G0 - 380 * g, W + 40, 380 * g); ctx.restore();
      const cr = (k) => { k.moveTo(front, G0); for (let x = front; x <= W + 40; x += 30) k.lineTo(x, G0 - TH + Math.sin(x * 0.03) * 6 * g); k.lineTo(W + 40, G0); k.closePath(); };
      ctx.beginPath(); cr(ctx); ctx.fillStyle = T2.vGrad(ctx, G0 - TH, G0, [[0, '#F2E9D2'], [1, '#CDBE9C']]); ctx.fill();
      ctx.save(); ctx.beginPath(); cr(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(150,120,80,0.5)'; ctx.lineWidth = 3; for (let k = 1; k < 9; k++) { const y = G0 - (k / 9) * TH; ctx.beginPath(); ctx.moveTo(front, y); ctx.lineTo(W + 40, y + Math.sin(k) * 3); ctx.stroke(); } ctx.restore();
      ctx.beginPath(); cr(ctx); T2.stroke(ctx, 5);
    }
    if (!drained) {
      waterIn(ctx, -20, W + 20, G0, 120 + TH, t, 0.8);
      for (let i = 0; i < 5; i++) { const y = G0 - TH - 30 - (i % 2) * 40; const x = ((t * 120 + i * 230) % 1300) - 120; arrow(ctx, x, y, x + 60, y, 1, 'rgba(255,255,255,0.7)', 5); }
      if (t >= S.halfT) { ln(ctx, [[960, G0], [960, G0 - TH]], 8, '#FFD23F'); ln(ctx, [[935, G0], [985, G0]], 6, '#FFD23F'); ln(ctx, [[935, G0 - TH], [985, G0 - TH]], 6, '#FFD23F'); }
    } else {
      // drained: Karim on the cleaned floor chips at the edge of the crust, a mason with a pick works on top of it
      const pk = poundY(t + 0.1, 0, 1), kx = Math.max(250, front - 170);
      const hand = [lerp(kx + 80, kx + 110, pk), lerp(1250, 1360, pk)], tip = [front + 14, G0 - TH + 40];
      const hk = kL(kx, G0, hand[0], hand[1]);
      T2.cast(ctx, kx, G0, 120, 40, 0.3);
      K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [hk[0], hk[1], -30, 'fist'] : [-168, -400, -22, 'fist'] });
      pick(ctx, hand, lerp(-1.4, Math.atan2(tip[1] - hand[1], tip[0] - hand[0]), pk), Math.min(150, Math.hypot(tip[0] - hand[0], tip[1] - hand[1])));
      const pw = poundY(t, 0, 1), mx = 820, my = G0 - TH;
      RW(ctx, mx, my, 0.85, { t, i: 4, flip: true, look: -0.4, face: 'neutral', hands: () => [[60, lerp(-430, -250, pw)], [100, lerp(-410, -240, pw)]], front: (k2, hl, hr) => pick(k2, hr, lerp(-1.3, 0.95, pw), 160) });
      for (const h of S.scrapeHits) { chips(ctx, front + 10, G0 - TH + 20, t, h, 0.8, Math.round(h * 5), '240,232,212'); chips(ctx, mx - 120, my + 4, t, h, 0.7, Math.round(h * 3), '240,232,212'); }
      // oil lamp on the floor
      ell(ctx, 120, G0 - 8, 30, 12, '#8A5A33', 4); fire(ctx, 136, G0 - 22, 0.25, t, 1);
    }
    label(ctx, 'LIME CRUST', 540, 400, { t, t0: S.crustT, size: 58 });
    label(ctx, 'UP TO 50 cm', 540, 540, { t, t0: S.halfT, size: 56, red: true });
    label(ctx, 'BY HAND', 540, 680, { t, t0: S.wt(11, 'hand'), size: 52 });
  };

  function trevi(ctx, t) {
    setDay({ warm: '#FFC890', haze: '#C9B8C8', dir: [0.6, -0.8] });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#3E4A7E'], [0.3, '#B07A8E'], [0.5, '#E8A87A'], [1, '#E8A87A']]); ctx.fillRect(0, 0, W, H);
    // palace facade with the central triumphal arch niche, columns, attic
    const FT = 300, FB = 1150;
    ctx.fillStyle = T2.litGrad(ctx, -40, FT, 1160, FB - FT, '#E6D6BA'); ctx.fillRect(-40, FT, 1160, FB - FT);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const x = 30 + c * 140, y = FT + 140 + r * 230; if (x > 330 && x < 750) continue; rect(ctx, x, y, 70, 110, '#5A4A56', 3, 4); rect(ctx, x - 10, y - 20, 90, 14, '#EADCC2', 3); }
    rect(ctx, -40, FT - 60, 1160, 60, '#EADCC2', 5); for (let x = 0; x < 1080; x += 40) ln(ctx, [[x, FT - 56], [x, FT - 8]], 6, 'rgba(90,70,60,0.5)');
    for (const x of [300, 380, 700, 780]) { ctx.fillStyle = T2.litGrad(ctx, x - 22, FT + 60, 44, FB - FT - 60, '#EFE3CC'); ctx.fillRect(x - 22, FT + 60, 44, FB - FT - 60); ctx.beginPath(); ctx.rect(x - 22, FT + 60, 44, FB - FT - 60); T2.stroke(ctx, 4); }
    ctx.beginPath(); ctx.moveTo(440, FB); ctx.lineTo(440, 640); ctx.arc(540, 640, 100, Math.PI, 0); ctx.lineTo(640, FB); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, 540, FB, [[0, '#6E5A66'], [1, '#4A3C46']]); ctx.fill(); T2.stroke(ctx, 5);
    // the statue in the niche (a simple marble figure) on its shell chariot
    ctx.beginPath(); ctx.moveTo(470, 1000); ctx.quadraticCurveTo(540, 950, 620, 1000); ctx.lineTo(600, 1030); ctx.lineTo(480, 1030); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, 470, 950, 150, 80, '#E8DFCC'); ctx.fill(); T2.stroke(ctx, 4);
    ln(ctx, [[560, 790], [610, 720]], 18, OL); ln(ctx, [[560, 790], [610, 720]], 10, '#EFE7D8');
    ctx.beginPath(); ctx.moveTo(510, 780); ctx.quadraticCurveTo(540, 765, 570, 780); ctx.lineTo(590, 900); ctx.quadraticCurveTo(600, 960, 580, 990); ctx.lineTo(500, 990); ctx.quadraticCurveTo(480, 940, 492, 880); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, 480, 770, 120, 220, '#F1EADB'); ctx.fill(); T2.stroke(ctx, 4);
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#9A8E7A'; ctx.lineWidth = 3; for (const x of [515, 540, 565]) { ctx.beginPath(); ctx.moveTo(x, 820); ctx.quadraticCurveTo(x + 6, 900, x - 4, 985); ctx.stroke(); } ctx.restore();
    ell(ctx, 540, 745, 30, 32, '#F4EEE2', 4); ctx.save(); ctx.fillStyle = '#C9C0AE'; ctx.beginPath(); ctx.ellipse(540, 775, 22, 16, 0, 0, Math.PI); ctx.fill(); ctx.restore();
    // travertine rocks + cascades
    ctx.fillStyle = T2.vGrad(ctx, FB, 1310, [[0, '#BFAF92'], [1, '#9E8E74']]); ctx.fillRect(-20, FB - 10, 1120, 1320 - FB);
    for (let i = 0; i < 9; i++) T2.stone(ctx, 120 + i * 95 + hash(i, 2) * 30, 1040 + hash(i, 3) * 120, 120 + 60 * hash(i, 4), 90 + 50 * hash(i, 5), { col: '#D8CDB4', seed: 90 + i, lw: 4 });
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = 200 + i * 28, y0 = 1080 + hash(i, 7) * 80, ph = ((t * 1.5 + hash(i, 8)) % 1); ctx.lineWidth = 4 + 3 * hash(i, 9); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 6, y0 + 120 + 30 * ph); ctx.stroke(); } ctx.restore();
    // the basin
    const WY = 1300, RIM = 1404;
    ctx.fillStyle = T2.vGrad(ctx, WY, RIM, [[0, '#62C4C9'], [1, '#2D8C9A']]); ctx.fillRect(-20, WY, 1120, RIM - WY);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = ((hash(i, 1) * 1100 + t * 20) % 1100) - 10, y = WY + 10 + hash(i, 2) * 80; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 4, x + 40, y); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = T2.litGrad(ctx, -20, RIM, 1120, 60, '#E2D3B6'); ctx.fillRect(-20, RIM, 1120, 60); ln(ctx, [[-20, RIM], [1100, RIM]], 6);
    ctx.fillStyle = T2.vGrad(ctx, RIM + 60, H, [[0, '#C9B596'], [1, '#8E7A5E']]); ctx.fillRect(-20, RIM + 60, 1120, H);
    ctx.save(); ctx.strokeStyle = 'rgba(70,50,40,0.3)'; ctx.lineWidth = 3; for (let y = RIM + 90, k = 1; y < H; y += 30 * k, k *= 1.2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore();
    return { WY, RIM };
  }
  SH.outro = (ctx, t, lt, d) => {
    const rome = t >= S.romeT - 0.1;
    if (!rome) {
      // sunset behind the bridge: long shadows towards us, dark fronts, rim light
      setDay({ back: true, sun: [560, 700], warm: '#FFB870', rim: '#FFD9A0', haze: '#D8A88E' });
      ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#4E5D8E'], [0.35, '#E48C6A'], [0.6, '#F7C27A'], [1, '#F7C27A']]); ctx.fillRect(0, 0, W, H);
      sun(ctx, 560, 760, 90, '#FFE3A0');
      garrigue(ctx, 1180, 21, { scrub: false });
      riverBand(ctx, 1400, 1500, t, { c0: '#E8A27A', c1: '#7A5A6A' });
      pont(ctx, 540, 1420, 820, { col: '#C9925E' });
      groundV2(ctx, 1490, { seed: 26, rows: 5, c0: '#B9A06E', c1: '#8E8450', c2: '#4E5230' });
      T2.stone(ctx, 690, 1440, 340, 100, { col: '#B8A07E', seed: 97, lw: 5 });
      for (const [wx, wi, wc] of [[780, 1, RT[0]], [930, 4, RT[2]]]) worker(ctx, wx, 1440, 0.85, { t: t + wi * 0.3, pose: 'perch', knee: 34, drop: 100 / 0.85, i: wi, col: wc, face: t >= S.standsT ? 'smile' : 'neutral', look: -0.8 });
      T2.longShadow(ctx, 220, G0, 150, 380, 0.42);
      K(ctx, { x: 220, y: G0, t, pose: t >= S.standsT ? 'point' : 'down' });
      label(ctx, 'STILL STANDING', 540, 400, { t, t0: S.standsT, size: 58 });
    } else {
      const TV = trevi(ctx, t);
      // Karim tosses a coin over his shoulder; it splashes into the basin
      const tossing = t >= S.coinT - 0.3 && t < S.coinT + 0.4;
      T2.cast(ctx, 200, G0, 140, 60, 0.3);
      for (const [wx, wi, fl] of [[900, 1, true], [1010, 4, true]]) { T2.cast(ctx, wx, G0, 60, 40, 0.3); RW(ctx, wx, G0, 0.9, { t: t + wi * 0.2, i: wi, flip: fl, look: -0.6, face: t >= S.plumbT ? 'laugh' : t >= S.splashT ? 'smile' : 'neutral', nod: t >= S.plumbT ? 1 : 0 }); }
      K(ctx, { x: 200, y: G0, t, pose: tossing ? 'throw' : t >= S.plumbT ? 'shrug' : 'down' });
      const a = (t - S.coinT) / (S.splashT - S.coinT);
      if (a >= 0 && a < 1) { const x = lerp(320, 640, a), y = lerp(1120, TV.WY + 30, a) - Math.sin(Math.PI * a) * 260; ell(ctx, x, y, 14, 14, '#E8C14A', 4); }
      if (t >= S.splashT) { const e = t - S.splashT; for (let k = 0; k < 3; k++) { const r = 20 + (e - k * 0.15) * 160; if (r > 20 && e < 1.5) { ctx.save(); ctx.globalAlpha = Math.max(0, 0.8 - e * 0.5); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(640, TV.WY + 34, r, r * 0.25, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } } chips(ctx, 640, TV.WY + 30, t, S.splashT, 0.7, 9, '210,240,250'); }
      if (t < S.endCard) { label(ctx, '19 BC', 540, 400, { t, t0: S.bcT, size: 64 });
      label(ctx, 'TREVI FOUNTAIN', 540, 540, { t, t0: S.treviT, size: 56 });
      label(ctx, 'A TIP FOR THE PLUMBERS', 540, 680, { t, t0: S.plumbT, size: 48, red: true }); }
    }
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Angkor Wat', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    }
  };
  // camera angles per shot: [from time, zoom, focus x, focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.waterT - 0.05, 2.0, 540, 560]],
    map: [],
    level: [[S.grooveT - 0.05, 2.4, 560, 1180], W1(S.slopeT - 0.15)],
    slope: [],
    ground: [[S.coveredT - 0.05, 2.0, 640, 1250]],
    quarry: [[onHit(S.wedgeHits, S.cutT), 1.4, 700, 1150]],
    crane: [[S.stonesT - 0.05, 2.2, 835, 590]],
    mortar: [],
    keystone: [[S.frameT, 1.8, 600, 900], W1(S.outT - 0.15)],
    plaster: [[S.plasterT - 0.05, 1.5, 560, 1280], W1(S.water9T - 0.1)],
    city: [[S.toiletT - 0.05, 1.8, 820, 1250]],
    crust: [[S.halfT - 0.05, 1.6, 700, 1350], W1(S.wt(11, 'workers') - 0.1)],
    outro: [[S.coinT + 0.3, 2.2, 570, 1300], W1(S.plumbT - 0.35)],
  };
  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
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
