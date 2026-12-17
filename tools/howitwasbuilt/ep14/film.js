// THE FILM — Ep 14 "How Chichen Itza was built". One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'maya', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // pointed (Mughal) arch outline, open at the bottom
  function parch(k, x, yb, w, h) { k.moveTo(x - w / 2, yb); k.lineTo(x - w / 2, yb - h * 0.55); k.quadraticCurveTo(x - w / 2, yb - h * 0.92, x, yb - h); k.quadraticCurveTo(x + w / 2, yb - h * 0.92, x + w / 2, yb - h * 0.55); k.lineTo(x + w / 2, yb); }
  function fillStroke(ctx, path, x, y, w, h, col, L, ink) { ctx.beginPath(); path(ctx); ctx.fillStyle = T2.litGrad(ctx, x, y, w, h, col); ctx.fill(); ctx.beginPath(); path(ctx); T2.stroke(ctx, L, ink); }
  // onion dome on a drum: base half-width 130, widest 155, tip 262 above the base (units * s)
  const domePath = (cx, y0, s) => (k) => { k.moveTo(cx - 130 * s, y0); k.bezierCurveTo(cx - 178 * s, y0 - 60 * s, cx - 172 * s, y0 - 175 * s, cx - 30 * s, y0 - 228 * s); k.quadraticCurveTo(cx - 8 * s, y0 - 238 * s, cx, y0 - 262 * s); k.quadraticCurveTo(cx + 8 * s, y0 - 238 * s, cx + 30 * s, y0 - 228 * s); k.bezierCurveTo(cx + 172 * s, y0 - 175 * s, cx + 178 * s, y0 - 60 * s, cx + 130 * s, y0); k.closePath(); };
  function minaret(ctx, x, yb, s, tilt, c, L, ink) {
    ctx.save(); ctx.translate(x, yb); ctx.rotate(tilt);
    const H0 = 380 * s, sh = (k) => { k.moveTo(-22 * s, 0); k.lineTo(-16 * s, -H0); k.lineTo(16 * s, -H0); k.lineTo(22 * s, 0); k.closePath(); };
    fillStroke(ctx, sh, -22 * s, -H0, 44 * s, H0, c, L, ink);
    for (const y of [130, 250, 360]) { const w = (36 - y * 0.02) * s; rect(ctx, -w, -y * s - 10 * s, 2 * w, 12 * s, c, L * 0.8, 2); }
    for (const sx of [-12, 0, 12]) ln(ctx, [[sx * s, -H0], [sx * s, -H0 - 26 * s]], L * 0.8, T2.ink(c, 0.2));
    const cap = (k) => { k.moveTo(-26 * s, -H0 - 26 * s); k.quadraticCurveTo(-28 * s, -H0 - 66 * s, 0, -H0 - 74 * s); k.quadraticCurveTo(28 * s, -H0 - 66 * s, 26 * s, -H0 - 26 * s); k.closePath(); };
    fillStroke(ctx, cap, -26 * s, -H0 - 74 * s, 52 * s, 50 * s, c, L, ink);
    ln(ctx, [[0, -H0 - 74 * s], [0, -H0 - 96 * s]], L * 0.8, '#C9A24A');
    ctx.restore();
  }
  function chhatri(ctx, x, y, s, c, L, ink) {
    for (const sx of [-28, 0, 28]) ln(ctx, [[x + sx * s, y], [x + sx * s, y - 50 * s]], L, ink);
    rect(ctx, x - 40 * s, y - 58 * s, 80 * s, 10 * s, c, L * 0.8, 2);
    const d = (k) => { k.moveTo(x - 34 * s, y - 58 * s); k.quadraticCurveTo(x - 38 * s, y - 100 * s, x, y - 110 * s); k.quadraticCurveTo(x + 38 * s, y - 100 * s, x + 34 * s, y - 58 * s); k.closePath(); };
    fillStroke(ctx, d, x - 38 * s, y - 110 * s, 76 * s, 52 * s, c, L, ink);
    ln(ctx, [[x, y - 110 * s], [x, y - 128 * s]], L * 0.7, '#C9A24A');
  }
  // the Taj Mahal from the south (front elevation, real proportions: plinth 95 m wide, dome tip ~73 m). s 1 = plinth 900 px wide.
  // build 0..1 = how high it stands; lean 0..1 = how far the minarets tilt outward (exaggerated); brick 0..1 = dome still bare brick from the top;
  // scaf 0..1 = brick scaffold still standing (removed from the top down)
  function taj(ctx, cx, yb, s, { col = MARB, build = 1, depth = 0, lw = 5, lean = 0, brick = 0, scaf = 0, minarets = true } = {}) {
    const c = T2.haze(col, depth), L = Math.max(1.5, lw * (1 - 0.6 * depth)), ink = T2.ink(c, depth), rc = T2.haze(RECESS, depth);
    ctx.save();
    if (build < 1) { ctx.beginPath(); ctx.rect(cx - 700 * s, yb - 760 * s * build - 2, 1400 * s, 760 * s * build + 4); ctx.clip(); }
    const Y = (u) => yb - u * s, X = (u) => cx + u * s;
    if (minarets) for (const sd of [-1, 1]) minaret(ctx, X(sd * 420), Y(66), s, sd * lean * 0.12, c, L, ink);
    // plinth with a row of blind arches
    rect(ctx, X(-450), Y(66), 900 * s, 66 * s, c, L, 2);
    for (let i = 0; i < 15; i++) { ctx.beginPath(); parch(ctx, X(-420 + i * 60), Y(8), 30 * s, 44 * s); ctx.closePath(); ctx.fillStyle = rc; ctx.fill(); T2.stroke(ctx, L * 0.5, ink); }
    // tomb body with chamfered corners
    rect(ctx, X(-260), Y(366), 520 * s, 300 * s, c, L, 2);
    for (const sx of [-200, 200]) ln(ctx, [[X(sx), Y(366)], [X(sx), Y(66)]], L * 0.6, ink);
    for (const sx of [-1, 1]) for (const [ax, w] of [[155, 70], [230, 50]]) for (const y0 of [80, 222]) { ctx.beginPath(); parch(ctx, X(sx * ax), Y(y0), w * s, 120 * s); ctx.closePath(); ctx.fillStyle = rc; ctx.fill(); T2.stroke(ctx, L * 0.6, ink); }
    // central pishtaq: framed portal rising above the parapet, deep pointed arch, calligraphy frame
    rect(ctx, X(-108), Y(392), 216 * s, 326 * s, c, L, 2);
    ln(ctx, [[X(-92), Y(66)], [X(-92), Y(376)], [X(92), Y(376)], [X(92), Y(66)]], L * 0.8, T2.haze('#3A3430', depth + 0.2));
    ctx.beginPath(); parch(ctx, X(0), Y(66), 150 * s, 250 * s); ctx.closePath(); ctx.fillStyle = T2.vGrad(ctx, Y(316), Y(66), [[0, rc], [1, T2.lo(rc, 0.2)]]); ctx.fill(); T2.stroke(ctx, L, ink);
    ctx.beginPath(); parch(ctx, X(0), Y(66), 60 * s, 100 * s); ctx.closePath(); ctx.fillStyle = T2.haze('#5A4E46', depth); ctx.fill(); T2.stroke(ctx, L * 0.6, ink);
    // chhatris on the roof corners, drum and onion dome
    for (const sx of [-190, 190]) chhatri(ctx, X(sx), Y(366), s, c, L, ink);
    rect(ctx, X(-140), Y(424), 280 * s, 58 * s, c, L, 2);
    const dp = domePath(cx, Y(424), s);
    fillStroke(ctx, dp, X(-178), Y(686), 356 * s, 262 * s, c, L, ink);
    if (brick > 0) { // bare brick shell (top part), marble skin below it
      ctx.save(); ctx.beginPath(); dp(ctx); ctx.clip(); const yc = lerp(Y(424), Y(686), 1 - brick);
      ctx.beginPath(); ctx.rect(X(-200), Y(700), 400 * s, yc - Y(700)); ctx.clip();
      ctx.fillStyle = T2.litGrad(ctx, X(-178), Y(686), 356 * s, 262 * s, BRK); ctx.fillRect(X(-200), Y(700), 400 * s, 290 * s);
      ctx.strokeStyle = 'rgba(80,30,15,0.5)'; ctx.lineWidth = 2.5; for (let r = 0; r < 24; r++) { const y = Y(424) - r * 11 * s; ctx.beginPath(); ctx.moveTo(X(-200), y); ctx.lineTo(X(200), y); ctx.stroke(); for (let q = 0; q < 14; q++) { const x = X(-200 + q * 30 + (r % 2) * 15); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 11 * s); ctx.stroke(); } }
      ctx.restore(); if (brick < 1) ln(ctx, [[X(-180), lerp(Y(424), Y(686), 1 - brick)], [X(180), lerp(Y(424), Y(686), 1 - brick)]], L * 0.6, ink);
      ctx.beginPath(); dp(ctx); T2.stroke(ctx, L, ink);
    }
    ln(ctx, [[X(0), Y(686)], [X(0), Y(736)]], L, '#C9A24A'); ell(ctx, X(0), Y(700), 7 * s, 7 * s, '#D9B45A', 2); ell(ctx, X(0), Y(716), 5 * s, 5 * s, '#D9B45A', 2);
    ctx.restore();
    if (scaf > 0) tajScaffold(ctx, cx, yb, s, scaf, depth);
    return { top: Y(736), dome: Y(686), roof: Y(366), plinth: Y(66) };
  }
  // brick scaffold around the whole building: brick piers + plank floors, profile follows the building, removed top-down
  function tajScaffold(ctx, cx, yb, s, amt, depth = 0) {
    const prof = (u) => { const a = Math.abs(u); return a <= 170 ? 760 : a <= 280 ? 420 : a >= 395 && a <= 445 ? 500 : 110; };
    const lim = 780 * amt;
    for (let u = -470; u <= 470; u += 52) {
      const h = Math.min(prof(u), lim); if (h <= 0) continue;
      const x = cx + u * s; ctx.fillStyle = T2.haze(BRK, depth); ctx.fillRect(x - 7 * s, yb - h * s, 14 * s, h * s); ctx.strokeStyle = T2.ink(BRK, depth); ctx.lineWidth = 2; ctx.strokeRect(x - 7 * s, yb - h * s, 14 * s, h * s);
      for (let y = 70; y < h; y += 78) { const nx = u + 52; if (nx > 470 || Math.min(prof(nx), lim) < y) continue; ln(ctx, [[x, yb - y * s], [cx + nx * s, yb - y * s]], 6 * s, T2.haze('#9A6A3E', depth)); }
    }
  }
  function cypress(ctx, x, yb, h, depth = 0) {
    T2.cast(ctx, x, yb, h * 0.16, h * 0.05, 0.25);
    const p = (k) => { k.moveTo(x, yb - h); k.quadraticCurveTo(x + h * 0.17, yb - h * 0.45, x + h * 0.07, yb - 6); k.lineTo(x - h * 0.07, yb - 6); k.quadraticCurveTo(x - h * 0.17, yb - h * 0.45, x, yb - h); k.closePath(); };
    ctx.beginPath(); p(ctx); ctx.fillStyle = T2.litGrad(ctx, x - h * 0.17, yb - h, h * 0.34, h, T2.haze('#3F6A3A', depth)); ctx.fill(); T2.stroke(ctx, 4, T2.ink('#3F6A3A', depth));
  }
  // elephant (Asian, shoulder height h px), faces right unless flip; walk 0..1 swings the legs
  function elephant(ctx, x, yb, h, { t = 0, walk = 0, flip = false, col = '#8E8A90', face = 'neutral' } = {}) {
    const u = h, ph = t * 2 * Math.PI * 0.8;
    ctx.save(); ctx.translate(x, yb); ctx.scale(flip ? -1 : 1, 1);
    ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, 0, 0, 0.82 * u, 0.07 * u, '#2A1E30', 0); ctx.restore();
    const leg = (lx, k, dark) => { const sw = walk * Math.sin(ph + k) * 0.08 * u; const p = (q) => { q.moveTo(lx - 0.085 * u, -0.55 * u); q.lineTo(lx - 0.08 * u + sw, -0.02 * u); q.lineTo(lx + 0.09 * u + sw, -0.02 * u); q.lineTo(lx + 0.085 * u, -0.55 * u); q.closePath(); }; ctx.beginPath(); p(ctx); ctx.fillStyle = dark ? T2.lo(col, 0.18) : T2.litGrad(ctx, lx - 0.1 * u, -0.6 * u, 0.2 * u, 0.6 * u, col); ctx.fill(); T2.stroke(ctx, 5); };
    leg(-0.30 * u, 1.6, true); leg(0.40 * u, 0, true);
    const body = (k) => { k.ellipse(0, -0.64 * u, 0.62 * u, 0.36 * u, 0, 0, Math.PI * 2); };
    ctx.beginPath(); body(ctx); ctx.fillStyle = T2.litGrad(ctx, -0.62 * u, -1.0 * u, 1.24 * u, 0.72 * u, col); ctx.fill(); T2.stroke(ctx, 6);
    leg(-0.44 * u, 0, false); leg(0.28 * u, 1.6, false);
    ln(ctx, [[-0.6 * u, -0.74 * u], [-0.7 * u, -0.42 * u]], 5);
    // trunk: thick tapering curve down to the ground, curled tip
    const tr = [[0.82 * u, -0.74 * u], [0.98 * u, -0.46 * u], [0.94 * u, -0.16 * u], [1.02 * u, -0.08 * u]];
    ln(ctx, tr, 0.13 * u + 10); ln(ctx, tr, 0.13 * u, col);
    ctx.beginPath(); ctx.arc(0.64 * u, -0.82 * u, 0.26 * u, 0, Math.PI * 2); ctx.fillStyle = T2.litGrad(ctx, 0.38 * u, -1.08 * u, 0.52 * u, 0.52 * u, col); ctx.fill(); T2.stroke(ctx, 6);
    ctx.beginPath(); ctx.ellipse(0.48 * u, -0.78 * u, 0.15 * u, 0.22 * u, -0.2, 0, Math.PI * 2); ctx.fillStyle = T2.lo(col, 0.12); ctx.fill(); T2.stroke(ctx, 5);
    ln(ctx, [[0.80 * u, -0.66 * u], [0.92 * u, -0.6 * u], [0.98 * u, -0.66 * u]], 0.035 * u + 6); ln(ctx, [[0.80 * u, -0.66 * u], [0.92 * u, -0.6 * u], [0.98 * u, -0.66 * u]], 0.035 * u, '#F4EEDD');
    ell(ctx, 0.72 * u, -0.9 * u, 0.025 * u, face === 'wow' ? 0.04 * u : 0.03 * u, OL, 0);
    ctx.restore();
  }
  // zebu ox (shoulder height h)
  function ox(ctx, x, yb, h, { t = 0, walk = 0, flip = false, col = '#D8CCB4' } = {}) {
    const u = h, ph = t * 2 * Math.PI * 1.0;
    ctx.save(); ctx.translate(x, yb); ctx.scale(flip ? -1 : 1, 1);
    ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, 0, 0, 0.7 * u, 0.06 * u, '#2A1E30', 0); ctx.restore();
    for (const [lx, k] of [[-0.42, 0], [-0.3, 1.6], [0.32, 1.6], [0.44, 0]]) { const sw = walk * Math.sin(ph + k) * 0.1 * u; ln(ctx, [[lx * u, -0.55 * u], [lx * u + sw, 0]], 0.07 * u + 6); ln(ctx, [[lx * u, -0.55 * u], [lx * u + sw, 0]], 0.07 * u, T2.lo(col, 0.1)); }
    ctx.beginPath(); ctx.ellipse(0, -0.66 * u, 0.58 * u, 0.24 * u, 0, 0, Math.PI * 2); ctx.fillStyle = T2.litGrad(ctx, -0.58 * u, -0.9 * u, 1.16 * u, 0.48 * u, col); ctx.fill(); T2.stroke(ctx, 5);
    ctx.beginPath(); ctx.ellipse(0.3 * u, -0.9 * u, 0.13 * u, 0.1 * u, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); T2.stroke(ctx, 5);
    ctx.beginPath(); ctx.ellipse(0.7 * u, -0.74 * u, 0.16 * u, 0.11 * u, 0.5, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); T2.stroke(ctx, 5);
    ln(ctx, [[0.62 * u, -0.84 * u], [0.6 * u, -0.98 * u]], 6, '#5A4A3A'); ln(ctx, [[0.72 * u, -0.84 * u], [0.76 * u, -0.98 * u]], 6, '#5A4A3A');
    ell(ctx, 0.74 * u, -0.77 * u, 4, 4, OL, 0); ln(ctx, [[-0.58 * u, -0.7 * u], [-0.66 * u, -0.42 * u]], 4);
    ctx.restore();
  }
  // two-wheeled cart with a marble block; s 1 = 2.4 m long at Karim scale /2
  function cart(ctx, x, yb, s, t = 0, blk = true) {
    T2.cast(ctx, x, yb, 140 * s, 18 * s, 0.3);
    if (blk) T2.stone(ctx, x - 95 * s, yb - 210 * s, 190 * s, 130 * s, { col: MARB, seed: 61, lw: 5 });
    rect(ctx, x - 130 * s, yb - 82 * s, 260 * s, 18 * s, '#8A5A33', 5, 3);
    ln(ctx, [[x - 130 * s, yb - 73 * s], [x - 230 * s, yb - 70 * s]], 9 * s + 4); ln(ctx, [[x - 130 * s, yb - 73 * s], [x - 230 * s, yb - 70 * s]], 9 * s, '#8A5A33');
    const r = 52 * s, wx = x + 20 * s, wy = yb - r, a = -t * 2.2;
    ell(ctx, wx, wy, r, r, '#7C5634', 6); ell(ctx, wx, wy, r - 9 * s, r - 9 * s, '#A07A4C', 3);
    for (let k = 0; k < 6; k++) ln(ctx, [[wx, wy], [wx + Math.cos(a + k * Math.PI / 3) * (r - 8 * s), wy + Math.sin(a + k * Math.PI / 3) * (r - 8 * s)]], 5, '#5E3E26');
    ell(ctx, wx, wy, 9 * s, 9 * s, '#4A3020', 3);
  }
  // a stack of bricks held on top of a worker's head (worker 'carry' pose hands at -352)
  const brickLoad = (n = 3) => (k2) => { for (let i = 0; i < n; i++) rect(k2, -55 + (i % 2) * 8, -482 - i * 22, 110, 22, BRK, 4, 2); };
  const headHands = () => [[-48, -468], [48, -468]]; // both hands up, steadying a load on the head
  // red sandstone wall with cusped blind arches (Mughal fort / palace)
  function fortWall(ctx, x0, y0, w, h, seed = 1) {
    masonry(ctx, (k) => k.rect(x0, y0, w, h), x0, y0, w, h, { col: RSAND, seed, course: 70 });
    for (let x = x0 + 70; x < x0 + w - 60; x += 150) { ctx.beginPath(); parch(ctx, x + 40, y0 + h - 40, 90, Math.min(260, h - 120)); ctx.closePath(); ctx.fillStyle = 'rgba(60,20,10,0.35)'; ctx.fill(); T2.stroke(ctx, 4); }
  }
  function palm(ctx, x, yb, h, seed = 1, depth = 0) {
    const bend = (hash(seed, 1) - 0.5) * 0.25 * h, top = [x + bend, yb - h];
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, yb); ctx.quadraticCurveTo(x + bend * 0.2, yb - h * 0.5, top[0], top[1]); ctx.lineWidth = Math.max(4, h * 0.05) + 4; ctx.strokeStyle = T2.ink('#6B5A44', depth); ctx.stroke(); ctx.lineWidth = Math.max(4, h * 0.05); ctx.strokeStyle = T2.haze('#8A7458', depth); ctx.stroke();
    const n = 14, R = h * 0.28;
    for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI + (hash(seed, i) - 0.5) * 0.2, r = R * (0.8 + 0.3 * hash(seed, i, 2)); const ex = top[0] + Math.cos(a) * r, ey = top[1] + Math.sin(a) * r * 0.75 + r * 0.25;
      ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo((top[0] + ex) / 2, Math.min(top[1], ey) - r * 0.25, ex, ey); ctx.lineWidth = Math.max(3, h * 0.04); ctx.strokeStyle = T2.haze(i % 2 ? '#4F7A3A' : '#3E6A34', depth); ctx.stroke(); }
    ell(ctx, top[0], top[1], h * 0.04, h * 0.035, T2.haze('#5E4A34', depth), 0);
  }
  function jungle(ctx, base, seed = 1) {
    T2.range(ctx, seed, base - 40, 160, '#7E98A0', { depth: 0.6, lw: 2 });
    for (let i = 0; i < 12; i++) T2.clump(ctx, -60 + i * 105 + hash(seed, i) * 40, base + hash(seed, i, 2) * 30, 30 + 30 * hash(seed, i, 3), seed * 30 + i, JUNG, 0.4);
  }
  // ================= Maya parts (Ep 14, Chichen Itza, Yucatan, ~900-1100 AD) =================
  const LS = '#E4D9BF', LS_D = '#B8AB8C', JUNG = '#3F6A34', MAYARED = '#B5362B', JADE = '#2FA37A';
  const YT = ['#EFE6D2', '#D9C29A', '#E8DCC0', '#C9A27A', '#F2EADB', '#B9875A', '#E2D2B0'];
  const YB = ['#2E8C8A', '#C23B2E', '#2E8C8A', '#E0A030', '#C23B2E', '#2E8C8A', '#E0A030'];
  const YW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: YT[(o.i || 0) % YT.length], band: YB[(o.i || 0) % YB.length] }, o));
  const light = (o = {}) => setDay(Object.assign({ haze: '#DCE4D6', warm: '#FFE6B4' }, o));
  const dusk = () => setDay({ haze: '#E9C9A6', warm: '#FFC27A', cool: '#4A2E52', dir: [-0.95, -0.3], sun: [-600, 900], rim: '#FFD08A' });
  // El Castillo (Temple of Kukulcan), north face, real proportions: base 55.3 m, 24 m to the top platform + 6 m temple.
  // s 1 = 900 px base (16.3 px/m). build 0..9 = terraces standing (fractional = the next one dropping in), temple 0..1.
  // stepHi = steps of the front staircase lit from the bottom; serp 0..1 = equinox light triangles on the west balustrade, top down.
  function castillo(ctx, cx, yb, s, { build = 9, temple = 1, depth = 0, col = LS, lw = 5, stepHi = 0, serp = 0, west = false, heads = true } = {}) {
    const W0 = 900 * s, WT = 330 * s, H = 391 * s, th = H / 9, sw = 70 * s, bw = 17 * s;
    const c = T2.haze(col, depth), ink = T2.ink(col, depth), L = Math.max(2, lw * (1 - depth));
    T2.cast(ctx, cx + 40 * s, yb + 4, W0 * 0.62, 40 * s, 0.25);
    let top = yb;
    for (let i = 0; i < 9; i++) {
      const f = clamp(build - i); if (f <= 0) break;
      const wB = lerp(W0, WT, i / 9), wN = lerp(W0, WT, (i + 1) / 9), y0 = yb - th * i, hh = th * eo(f), y1 = y0 - hh;
      const pts = [[cx - wB / 2, y0], [cx - wB / 2 + 9 * s, y1], [cx + wB / 2 - 9 * s, y1], [cx + wB / 2, y0]];
      T2.roundPoly(ctx, pts, 3 * s, 70 + i); ctx.fillStyle = T2.litGrad(ctx, cx - wB / 2, y1, wB, hh, c, { k1: 0.22, k2: 0.3 }); ctx.fill();
      ctx.save(); T2.roundPoly(ctx, pts, 3 * s, 70 + i); ctx.clip();
      // tablero panel: a recessed band with a shadow under its upper moulding
      ctx.globalAlpha = 0.5 * (1 - depth); ctx.fillStyle = T2.lo(c, 0.18); ctx.fillRect(cx - wB / 2, y1 + hh * 0.22, wB, hh * 0.16);
      ctx.globalAlpha = 0.3 * (1 - depth); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 1.6 * s); ctx.beginPath(); ctx.moveTo(cx - wB / 2, y1 + hh * 0.72); ctx.lineTo(cx + wB / 2, y1 + hh * 0.72); ctx.stroke();
      // weathering: grey streaks and a few joints
      ctx.globalAlpha = 0.14 * (1 - depth); for (let k = 0; k < 14; k++) { const x = cx - wB / 2 + hash(i, k) * wB; ln(ctx, [[x, y1 + hh * 0.4], [x + 2 * s, y0]], (3 + 6 * hash(i, k, 2)) * s, '#6E6656'); }
      ctx.restore();
      T2.roundPoly(ctx, pts, 3 * s, 70 + i); T2.stroke(ctx, L, ink);
      // the top of this terrace seen slightly from above: a thin lit ledge back to the next terrace
      if (f >= 1) { ctx.save(); ctx.globalAlpha = 0.9; rect(ctx, cx - wB / 2 + 9 * s, y1 - 4 * s, wB - 18 * s, 5 * s, T2.hi(c, 0.25), 0); ctx.restore(); }
      top = y1; void wN;
    }
    const full = build >= 9, ytop = yb - H;
    // front staircase with its two balustrades (the stairs project from the face, so they keep their width all the way up)
    const sy = full ? ytop : top;
    if (build > 0.3) {
      if (west) { // west side face of the left balustrade (seen at the equinox), in shade
        const xw = cx - sw - bw, ww = 26 * s; poly(ctx, [[xw - ww, yb], [xw - ww * 0.4, sy], [xw, sy], [xw, yb]], T2.haze('#6E5E52', depth), L);
        const n = 7, seg = (yb - sy) / n;
        for (let k = 0; k < n; k++) { const u = clamp(serp * n - k); if (u <= 0) break; const y0 = sy + seg * k, xl = lerp(xw - ww * 0.4, xw - ww, (y0 - sy) / (yb - sy));
          ctx.save(); ctx.globalAlpha = u; poly(ctx, [[xl, y0 + 2 * s], [xw - 1 * s, y0 + seg * 0.5], [xl - 2 * s, y0 + seg - 2 * s]], '#FFD994', 0);
          ctx.globalAlpha = u * 0.5; const g = ctx.createRadialGradient(xw - ww / 2, y0 + seg / 2, 2, xw - ww / 2, y0 + seg / 2, seg * 0.8); g.addColorStop(0, 'rgba(255,214,140,0.8)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(xw - ww * 3, y0 - seg * 0.3, ww * 6, seg * 1.6); ctx.restore(); }
      }
      const st = [[cx - sw, yb], [cx - sw, sy], [cx + sw, sy], [cx + sw, yb]];
      poly(ctx, st, T2.litGrad(ctx, cx - sw, sy, sw * 2, yb - sy, T2.hi(c, 0.08), { k1: 0.15, k2: 0.2 }), 0);
      const N = 91, dy = H / N; ctx.save(); ctx.beginPath(); ctx.rect(cx - sw, sy, sw * 2, yb - sy); ctx.clip();
      for (let k = 0; k < N; k++) { const y = yb - dy * k; if (y < sy) break; ctx.fillStyle = T2.lo(c, 0.22); ctx.globalAlpha = 0.55 * (1 - depth); ctx.fillRect(cx - sw, y - dy * 0.45, sw * 2, dy * 0.45);
        if (k < stepHi) { ctx.globalAlpha = k === Math.floor(stepHi) - 1 ? 1 : 0.65; ctx.fillStyle = '#FFD23F'; ctx.fillRect(cx - sw, y - dy, sw * 2, dy * 0.6); } }
      ctx.restore();
      poly(ctx, st, null, L, ink);
      for (const sx of [-1, 1]) { const x0 = sx < 0 ? cx - sw - bw : cx + sw; poly(ctx, [[x0, yb], [x0, sy], [x0 + bw, sy], [x0 + bw, yb]], T2.litGrad(ctx, x0, sy, bw, yb - sy, c, { k1: 0.2, k2: 0.3 }), L, ink); }
      // the feathered-serpent heads at the foot of the balustrades
      if (heads) for (const sx of [-1, 1]) { const hx = cx + sx * (sw + bw / 2); ctx.save(); ctx.translate(hx, yb); ctx.scale(s * 0.11, s * 0.11); serpentHead(ctx, 0, 0, 1, { face: true, depth }); ctx.restore(); }
    }
    // temple on the top platform: three doorways (serpent columns in the middle one), frieze, roof crest
    if (temple > 0 && full) {
      const tw = 212 * s, tH = 98 * s, yt = ytop - tH * eo(temple);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - tw, yt - 30 * s, tw * 2, ytop - yt + 30 * s); ctx.clip();
      const body = [[cx - tw / 2, ytop], [cx - tw / 2, ytop - tH], [cx + tw / 2, ytop - tH], [cx + tw / 2, ytop]].map(([x, y]) => [x, y + (tH - (ytop - yt))]);
      poly(ctx, body, T2.litGrad(ctx, cx - tw / 2, body[1][1], tw, tH, c), L, ink);
      const by = body[1][1];
      rect(ctx, cx - tw / 2 - 4 * s, by, tw + 8 * s, tH * 0.36, T2.lo(c, 0.06), L * 0.8);
      ctx.save(); ctx.globalAlpha = 0.45 * (1 - depth); for (let k = 0; k < 9; k++) { const x = cx - tw / 2 + 8 * s + k * (tw - 16 * s) / 8; rect(ctx, x - 6 * s, by + tH * 0.08, 12 * s, tH * 0.2, T2.lo(c, 0.3), 0); } ctx.restore();
      for (let k = 0; k < 7; k++) rect(ctx, cx - tw / 2 + k * tw / 6.4, by - 9 * s, tw / 13, 9 * s, c, L * 0.6);
      for (const [dx, dw] of [[-0.3, 0.14], [0, 0.22], [0.3, 0.14]]) { const x = cx + dx * tw, w = dw * tw; rect(ctx, x - w / 2, by + tH * 0.42, w, tH * 0.58, T2.haze('#2E2622', depth), L * 0.7); }
      for (const dx of [-0.035, 0.035]) rect(ctx, cx + dx * tw - 4 * s, by + tH * 0.42, 8 * s, tH * 0.58, c, L * 0.5);
      ctx.restore();
    }
    return { top: full ? ytop : top, ytop, sw, bw, W0, H, th };
  }
  // stone head of the feathered serpent (Kukulcan): heavy jaw, open mouth with fangs and tongue, round eye under a brow, a plume of feathers
  // s 1 = 470 px long (about 1.5 m next to Karim); faces left; face: frontal mini version for the pyramid foot
  function serpentHead(ctx, x, yb, s, { depth = 0, col = '#CFC3A6', face = false, shade = 0 } = {}) {
    const c = T2.haze(col, depth), ink = T2.ink(col, depth);
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    if (face) { // seen from the front, tiny
      T2.roundPoly(ctx, [[-80, 0], [-90, -90], [-40, -130], [40, -130], [90, -90], [80, 0]], 20, 3); ctx.fillStyle = c; ctx.fill(); T2.stroke(ctx, 12, ink);
      rect(ctx, -60, -50, 120, 40, '#3A2E28', 0); ctx.restore(); return;
    }
    // plume of feathers behind the head
    for (let k = 0; k < 6; k++) { const a = -0.3 - k * 0.22; ctx.save(); ctx.translate(250, -250); ctx.rotate(a); T2.roundPoly(ctx, [[0, -24], [150, -34], [190, 0], [150, 34], [0, 24]], 14, 40 + k); ctx.fillStyle = T2.litGrad(ctx, 0, -34, 190, 68, T2.lo(c, 0.06 + k * 0.02)); ctx.fill(); T2.stroke(ctx, 6, ink);
      ctx.globalAlpha = 0.35; ln(ctx, [[20, 0], [170, 0]], 4, ink); ctx.restore(); }
    // skull + upper jaw
    const up = [[-230, -170], [-200, -250], [-60, -310], [150, -320], [300, -270], [330, -150], [260, -120], [60, -150], [-150, -130]];
    T2.smooth(ctx, T2.wobble(up, 6, 7, 40)); ctx.fillStyle = T2.litGrad(ctx, -230, -320, 560, 200, c); ctx.fill(); T2.stroke(ctx, 7, ink);
    // lower jaw resting on the ground
    const lowJ = [[-210, -40], [-160, -100], [40, -110], [280, -110], [320, -20], [300, 0], [-200, 0]];
    T2.smooth(ctx, T2.wobble(lowJ, 5, 9, 40)); ctx.fillStyle = T2.litGrad(ctx, -210, -110, 530, 110, T2.lo(c, 0.06)); ctx.fill(); T2.stroke(ctx, 7, ink);
    // mouth cavity, tongue, fangs
    T2.smooth(ctx, [[-170, -128], [60, -146], [250, -122], [60, -106], [-150, -100]]); ctx.fillStyle = '#3A2420'; ctx.fill(); T2.stroke(ctx, 5, ink);
    ctx.save(); poly(ctx, [[-120, -112], [-240, -96], [-262, -72], [-236, -84], [-250, -52], [-210, -90], [-110, -104]], '#A9473A', 5); ctx.restore();
    for (const [fx, fy, d] of [[-150, -134, 1], [-100, -138, 1], [-140, -102, -1], [-90, -104, -1]]) poly(ctx, [[fx - 10, fy], [fx, fy + d * 30], [fx + 10, fy]], '#F2EEE2', 4);
    // nostril, brow and eye
    ell(ctx, -170, -228, 12, 8, '#4A3A30');
    T2.smooth(ctx, [[-40, -300], [60, -330], [140, -300], [60, -280]]); ctx.fillStyle = T2.lo(c, 0.12); ctx.fill(); T2.stroke(ctx, 5, ink);
    ell(ctx, 50, -240, 40, 34, '#EDE6D4', 6); ell(ctx, 40, -240, 16, 20, '#2E2622');
    // carved scale rings along the jaw
    ctx.save(); ctx.globalAlpha = 0.35; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(140 + k * 40, -60, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke(); } ctx.restore();
    if (shade) { ctx.save(); ctx.globalAlpha = shade; ctx.fillStyle = '#2A1830'; T2.smooth(ctx, T2.wobble(up, 6, 7, 40)); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  // the Red Jaguar Throne: red-painted stone jaguar, side view facing right; jade discs as spots and eyes, shell fangs. s 1 = 300 px long (~0.95 m)
  function jaguarThrone(ctx, x, yb, s, { glint = 0 } = {}) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    T2.cast(ctx, 0, 4, 170, 20, 0.35);
    for (const lx of [-110, -70, 70, 110]) { T2.roundPoly(ctx, [[lx - 18, -100], [lx + 18, -100], [lx + 20, 0], [lx - 22, 0]], 8, lx); ctx.fillStyle = T2.litGrad(ctx, lx - 22, -100, 44, 100, lx < 0 ? '#8E2A22' : MAYARED); ctx.fill(); T2.stroke(ctx, 6); }
    const bodyP = [[-150, -170], [-60, -190], [90, -186], [150, -160], [140, -96], [-150, -92]];
    T2.smooth(ctx, T2.wobble(bodyP, 4, 3, 40)); ctx.fillStyle = T2.litGrad(ctx, -150, -190, 300, 100, MAYARED); ctx.fill(); T2.stroke(ctx, 6);
    // the tail curls up at the back
    ctx.beginPath(); ctx.moveTo(-148, -150); ctx.bezierCurveTo(-210, -140, -220, -60, -186, -40); ctx.lineWidth = 26; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = MAYARED; ctx.stroke();
    // head
    const hd = [[120, -230], [190, -236], [228, -200], [226, -150], [180, -130], [124, -150]];
    T2.smooth(ctx, T2.wobble(hd, 3, 5, 30)); ctx.fillStyle = T2.litGrad(ctx, 120, -236, 110, 106, MAYARED); ctx.fill(); T2.stroke(ctx, 6);
    poly(ctx, [[134, -236], [146, -262], [160, -234]], MAYARED, 5);
    rect(ctx, 176, -160, 52, 18, '#3A2420', 4, 6);
    for (const fx of [190, 212]) poly(ctx, [[fx - 6, -160], [fx, -136], [fx + 6, -160]], '#F4EFE2', 3);
    // jade: eyes and the round spots (discs) on the body
    const jade = (jx, jy, r) => { ell(ctx, jx, jy, r, r, JADE, 4); ell(ctx, jx - r * 0.3, jy - r * 0.3, r * 0.3, r * 0.3, 'rgba(220,255,235,0.8)'); };
    jade(196, -206, 10);
    for (const [jx, jy] of [[-110, -150], [-60, -165], [-10, -150], [40, -168], [90, -150], [-80, -118], [-30, -120], [20, -122], [70, -118], [118, -128]]) jade(jx, jy, 11);
    if (glint > 0) { ctx.save(); ctx.globalAlpha = glint; for (const [jx, jy] of [[-60, -165], [40, -168], [196, -206], [-30, -120]]) { ln(ctx, [[jx - 18, jy], [jx + 18, jy]], 4, '#E8FFF2'); ln(ctx, [[jx, jy - 18], [jx, jy + 18]], 4, '#E8FFF2'); } ctx.restore(); }
    // flat seat on the back (it is a throne)
    rect(ctx, -110, -206, 200, 16, '#7E2620', 4, 4);
    ctx.restore();
  }
  // resplendent quetzal: green body, red belly, crest, two long tail streamers. s 1 = 60 px body; flap 0..1 wings
  function quetzal(ctx, x, y, s, { flap = 0, flip = false, t = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale((flip ? -1 : 1) * s, s);
    for (const [dy, c] of [[0, '#1F8A4C'], [8, '#2FA35C']]) { ctx.beginPath(); ctx.moveTo(-24, 6 + dy * 0.2); ctx.bezierCurveTo(-90, 30 + dy + Math.sin(t * 3) * 6, -150, 40 + dy, -210, 60 + dy + Math.sin(t * 3 + 1) * 8); ctx.lineWidth = 16; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = c; ctx.stroke(); }
    ell(ctx, 0, 0, 34, 26, '#22994F', 5); ell(ctx, 8, 12, 22, 14, '#D23A2E', 0);
    ctx.save(); ctx.translate(-4, -6); ctx.rotate(-0.4 - flap * 1.1); T2.roundPoly(ctx, [[0, 0], [-40, -10], [-64, 8], [-30, 16]], 8, 5); ctx.fillStyle = '#1C7A44'; ctx.fill(); T2.stroke(ctx, 4); ctx.restore();
    ell(ctx, 30, -18, 18, 17, '#26A257', 5);
    poly(ctx, [[22, -34], [34, -46], [42, -32]], '#26A257', 4);
    ell(ctx, 36, -21, 4, 4, OL); poly(ctx, [[46, -18], [58, -14], [46, -10]], '#E8C33A', 3);
    for (const lx of [-6, 8]) ln(ctx, [[lx, 22], [lx, 34]], 4);
    ctx.restore();
  }
  // a stone chisel (obsidian = black glassy, jade = green) held in a hand point, pointing along ang
  function chiselStone(ctx, hand, ang, kind = 'obsidian', L = 70) {
    ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
    const col = kind === 'jade' ? JADE : '#24232A';
    T2.roundPoly(ctx, [[-14, -9], [L, -5], [L + 14, 0], [L, 5], [-14, 9]], 4, 3); ctx.fillStyle = T2.litGrad(ctx, -14, -9, L + 28, 18, col); ctx.fill(); T2.stroke(ctx, 4);
    ctx.globalAlpha = 0.6; ln(ctx, [[0, -3], [L - 6, -2]], 3, kind === 'jade' ? '#BFF5DA' : '#8E8CA0');
    ctx.restore();
  }
  // clay water jar (olla)
  function jar(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    T2.smooth(ctx, [[-22, -40], [-40, -10], [-34, 30], [0, 44], [34, 30], [40, -10], [22, -40]]); ctx.fillStyle = T2.litGrad(ctx, -40, -40, 80, 84, '#B0623E'); ctx.fill(); T2.stroke(ctx, 5);
    rect(ctx, -20, -52, 40, 14, '#9A5232', 4, 4); ctx.globalAlpha = 0.5; ln(ctx, [[-30, 0], [30, 0]], 4, '#E0B080'); ctx.restore();
  }
  // a limestone block on someone's back: drawn BEHIND the body (call before the figure), strap over the forehead drawn AFTER
  const backBlock = (ctx, x, yTop, w, h, seed) => block(ctx, x - w / 2, yTop, w, h, seed, { col: LS });
  function tumpStrap(ctx, hx, hy, r, bx0, bx1, by) { // band across the forehead, two straps down to the block corners
    ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, r + 1, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.moveTo(hx - r * 1.2, hy - r * 0.42); ctx.quadraticCurveTo(hx, hy - r * 0.62, hx + r * 1.2, hy - r * 0.42); ctx.lineWidth = r * 0.32; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = r * 0.2; ctx.strokeStyle = '#9A6A3E'; ctx.stroke(); ctx.restore();
    for (const [sx, bx] of [[-1, bx0], [1, bx1]]) { const p0 = [hx + sx * r * 0.95, hy - r * 0.35]; ln(ctx, [p0, [lerp(p0[0], bx, 0.5) + sx * 8, lerp(p0[1], by, 0.5)], [bx, by]], r * 0.22, OL); ln(ctx, [p0, [lerp(p0[0], bx, 0.5) + sx * 8, lerp(p0[1], by, 0.5)], [bx, by]], r * 0.12, '#9A6A3E'); }
  }
  // jungle edge behind a flat Yucatan plain (no mountains: the peninsula is flat)
  function flatJungle(ctx, base, seed = 1, depth = 0.35) {
    for (let i = 0; i < 16; i++) T2.clump(ctx, -80 + i * 80 + hash(seed, i) * 40, base + hash(seed, i, 2) * 20, 28 + 26 * hash(seed, i, 3), seed * 30 + i, JUNG, depth);
    for (let i = 0; i < 4; i++) palm(ctx, 60 + i * 300 + hash(seed, i, 7) * 120, base + 10, 150 + 60 * hash(seed, i, 8), seed + i, depth + 0.1);
  }
  const ySky = (ctx, t, seed) => daySky(ctx, t, { seed, top: '#5E9ED6', mid: '#A9D0EE', bot: '#EAF0DA', y0: 230 });
  function plaza(ctx, y, seed) { groundV2(ctx, y, { seed, rows: 6, c0: '#B9C27E', c1: '#8EA458', c2: '#55703A', grass: '#6E9440' }); }
  function stoneGround(ctx, y, seed) { groundV2(ctx, y, { seed, rows: 3, c0: '#E2D8BE', c1: '#CBBE9C', c2: '#A3967A', grass: '#7E9446', tufts: true }); }
  // ---------- the shots ----------
  const t0Of = (n) => S.shots.find((s) => s.name === n).t0;
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const cu = (n) => ((ANG[n] || []).find((a) => a[1] > 1) || [1e9])[0]; // start of the first close-up of a shot
  const stonePick = (ctx, hand, ang, L = 110) => { const e = [hand[0] + Math.cos(ang) * L, hand[1] + Math.sin(ang) * L]; held(ctx, hand, e, 20, 0, 9, '#8A5A33'); ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(ang); T2.roundPoly(ctx, [[-8, -34], [10, -30], [16, 24], [4, 40], [-8, 26]], 5, 4); ctx.fillStyle = T2.litGrad(ctx, -8, -34, 24, 74, '#5C5650'); ctx.fill(); T2.stroke(ctx, 4); ctx.restore(); return e; };
  function chalkText(ctx, text, x, y, size, p, col = '#F2EEE2') {
    if (p <= 0) return; ctx.save(); ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width;
    ctx.beginPath(); ctx.rect(x - w / 2 - 10, y - size, (w + 20) * clamp(p), size * 2); ctx.clip();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.25; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.strokeText(text, x, y); ctx.globalAlpha = 0.92; ctx.fillStyle = col; ctx.fillText(text, x, y);
    ctx.restore();
  }
  // stepped pyramid outline for the chalk board: n terraces from wB to wT over height h, temple on top
  function stepOutline(cx, yb, wB, wT, h, n, tw, th) {
    const L = [], R = []; for (let i = 0; i < n; i++) { const w0 = lerp(wB, wT, i / n), w1 = lerp(wB, wT, (i + 1) / n), y0 = yb - (h * i) / n, y1 = yb - (h * (i + 1)) / n; L.push([cx - w0 / 2, y0], [cx - w0 / 2 + 4, y1], [cx - w1 / 2, y1]); R.unshift([cx + w1 / 2, y1], [cx + w0 / 2 - 4, y1], [cx + w0 / 2, y0]); }
    const top = yb - h; return [...L, [cx - tw / 2, top], [cx - tw / 2, top - th], [cx + tw / 2, top - th], [cx + tw / 2, top], ...R];
  }

  SH.hook = (ctx, t) => {
    light(); ySky(ctx, t, 3);
    flatJungle(ctx, 1110, 4, 0.4);
    plaza(ctx, 1180, 7);
    castillo(ctx, 540, 1192, 0.95);
    T2.longShadow(ctx, 950, G0, 120, 80, 0.3);
    YW(ctx, 950, G0, 0.95, { t, i: 1, look: -0.6, face: t >= S.calendarT ? 'wow' : t >= S.wheelsT ? 'smile' : 'neutral', nod: t >= S.animalsT && t < S.calendarT ? 1 : 0 });
    T2.longShadow(ctx, 140, G0, 140, 90, 0.3);
    K(ctx, { x: 140, y: G0, t, pose: t >= S.metalT - 0.2 ? 'point' : 'down' });
    if (t < cu('hook')) {
      label(ctx, 'NO METAL TOOLS', 540, 330, { t, t0: S.metalT, size: 54 });
      label(ctx, 'NO WHEELS', 540, 440, { t, t0: S.wheelsT, size: 54 });
      label(ctx, 'NO PACK ANIMALS', 540, 550, { t, t0: S.animalsT, size: 54 });
    }
    label(ctx, 'WORKS LIKE A CALENDAR', 540, 640, { t, t0: S.calendarT, size: 50, red: true });
  };

  SH.quarry = (ctx, t) => {
    light(); ySky(ctx, t, 5);
    flatJungle(ctx, 1040, 9, 0.35);
    plaza(ctx, 1080, 11);
    // the quarry: a pit cut straight into the white limestone bedrock (thin soil on top), pit floor = Karim's ground
    const top = 1120, fl = 1470;
    const face = [[-30, top], [1110, top], [1110, fl], [-30, fl]];
    poly(ctx, face, T2.vGrad(ctx, top, fl, [[0, '#EFE7D2'], [1, '#CFC3A4']]), 0);
    ctx.save(); ctx.beginPath(); ctx.rect(-30, top, 1140, fl - top); ctx.clip();
    for (let r = 0; r < 4; r++) ln(ctx, [[-30, top + 40 + r * 90], [1110, top + 46 + r * 90]], 3, 'rgba(120,104,80,0.35)');
    ctx.globalAlpha = 0.25; for (let i = 0; i < 40; i++) { const x = hash(i, 4) * 1080, y = top + 20 + hash(i, 5) * 320; ln(ctx, [[x, y], [x + 14, y + 22]], 4, '#8E8064'); }
    ctx.restore();
    ln(ctx, [[-30, top], [1110, top]], 6, '#6E5A3A');
    ctx.fillStyle = T2.vGrad(ctx, fl, H, [[0, '#DCD2B8'], [1, '#B9AD90']]); ctx.fillRect(-30, fl, 1140, H - fl);
    ln(ctx, [[-30, fl], [1110, fl]], 5, '#8E8064');
    for (let i = 0; i < 18; i++) T2.pebble(ctx, hash(i, 9) * 1080, fl + 30 + hash(i, 8) * 300, 6 + 8 * hash(i, 7), 500 + i, '#D8CFB6');
    // a block being freed: a groove that deepens with every strike
    const n = step01(t, S.cutHits), N = S.cutHits.length, bx0 = 700, bx1 = 900, by0 = 1250;
    block(ctx, bx0, by0, bx1 - bx0, fl - by0 + 8, 31, { col: '#ECE3CC' });
    ctx.save(); ctx.globalAlpha = 0.85; const gw = 6 + 12 * (n / N); ln(ctx, [[bx0 - 2, fl], [bx0 - 2, by0 - 4], [bx1 + 2, by0 - 4], [bx1 + 2, fl]], gw, '#4A3E30'); ctx.restore();
    // worker A strikes the groove with a stone pick, worker B levers the block with a pole
    const k = poundY(t, 1, 0);
    T2.longShadow(ctx, 500, G0, 110, 80, 0.3);
    YW(ctx, 500, G0, 1.0, { t, i: 0, look: 0.5, face: t >= S.limestoneT ? 'smile' : 'neutral', hands: () => [[50 + 20 * k, lerp(-262, -420, k)], [80 + 20 * k, lerp(-242, -400, k)]], front: (k2, hl, hr) => stonePick(k2, hr, lerp(0.0, -1.7, k)) });
    const lv = 0.5 + 0.5 * Math.sin(t * 3);
    T2.longShadow(ctx, 990, G0, 110, 80, 0.3);
    YW(ctx, 990, G0, 1.0, { t, i: 3, flip: true, look: 0.5, face: t >= S.groundT ? 'smile' : 'neutral', hands: () => [[50, -330 + 14 * lv], [75, -212 + 14 * lv]], front: (k2, hl, hr) => held(k2, hl, hr, 40, 125, 10, '#8A5A33') });
    for (const h of S.cutHits) chips(ctx, bx0, by0 + 20, t, h, 0.6, Math.round(h * 7), '240,234,214');
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: t >= S.jungleT - 0.3 ? 'point' : 'down' });
    if (t < cu('quarry')) {
      label(ctx, '1,000 YEARS AGO', 540, 330, { t, t0: S.thousandT, size: 54 });
      label(ctx, 'YUCATAN, MEXICO', 540, 440, { t, t0: S.yucT, size: 54 });
    }
    label(ctx, 'LIMESTONE', 760, 560, { t, t0: S.limestoneT, size: 56, red: true });
  };

  SH.chisel = (ctx, t) => {
    light(); ySky(ctx, t, 6);
    flatJungle(ctx, 1060, 13, 0.35);
    stoneGround(ctx, 1110, 13);
    // worker A stands BEHIND the block: obsidian chisel in one hand, hammerstone in the other
    const k = poundY(t, 1, 0), wx = 690, wy = 1500, ws = 0.95;
    YW(ctx, wx, wy, ws, { t, i: 4, look: -0.3, face: t >= S.hammerT ? 'smile' : 'neutral',
      hands: () => [[-58, -182], [lerp(-68, -40, k), lerp(-270, -330, k)]],
      front: (k2, hl, hr) => { chiselStone(k2, [hl[0] + 6, hl[1] - 16], Math.PI / 2 + 0.08, 'obsidian', 44); hammerstone(k2, hr, 26); } });
    // the block in front (hides his legs)
    T2.cast(ctx, 660, G0, 200, 50, 0.3);
    block(ctx, 500, 1362, 320, G0 - 1362, 47, { col: '#ECE3CC' });
    for (const h of S.chiselHits) chips(ctx, wx - 50, 1364, t, h, 0.5, Math.round(h * 5), '240,234,214');
    // a second worker sits and grinds a chisel on a stone
    const g = Math.sin(t * 5);
    YW(ctx, 1010, G0, 0.85, { t, i: 2, flip: true, pose: 'sit', look: 0.4, face: t >= S.struckT ? 'smile' : 'neutral', nod: t >= S.struckT ? 0.6 : 0,
      hands: () => [[44 + 10 * g, -250], [64 + 10 * g, -240]], front: (k2, hl) => { ell(k2, 74, -214, 34, 14, '#9A9488', 4); chiselStone(k2, hl, 0.15, 'jade', 34); } });
    // Karim shows the two kinds of stone chisels
    const up = t >= S.obsT - 0.3 && t < cu('chisel') - 0.1, up2 = t >= S.jadeT - 0.3 && t < cu('chisel') - 0.1;
    const a1 = kL(230, G0, 352, 1080), a2 = kL(230, G0, 108, 1080);
    T2.longShadow(ctx, 230, G0, 140, 90, 0.3);
    K(ctx, { x: 230, y: G0, t, arms: (side) => side === 1 ? (up ? [a1[0], a1[1], -30, 'fist'] : [168, -400, 22, 'fist']) : (up2 ? [a2[0], a2[1], 30, 'fist'] : [-168, -400, -22, 'fist']),
      prop: (k2, hands) => { const big = (h, a, kind) => { k2.save(); k2.translate(h[0], h[1]); k2.scale(2.4, 2.4); chiselStone(k2, [0, 0], a, kind, 60); k2.restore(); }; if (up) big(hands[1], -0.9, 'obsidian'); if (up2) big(hands[-1], -2.25, 'jade'); } });
    if (t < cu('chisel')) {
      label(ctx, 'OBSIDIAN', 540, 360, { t, t0: S.obsT, size: 56 });
      label(ctx, 'JADE', 540, 470, { t, t0: S.jadeT, size: 56 });
    }
    label(ctx, 'HAMMERSTONES', 640, 600, { t, t0: S.hammerT, size: 54, red: true });
  };

  // Karim and workers carry blocks on their backs with a tumpline (strap over the forehead); they walk slowly to the left
  const tumpX = (i, t) => [600, 940][i] - 30 * (t - t0Of('tumpline'));
  SH.tumpline = (ctx, t, lt, d) => {
    light(); ySky(ctx, t, 8);
    flatJungle(ctx, 1080, 17, 0.35);
    plaza(ctx, 1110, 17);
    // a white sacbe road of crushed limestone
    ctx.fillStyle = T2.vGrad(ctx, 1380, 1700, [[0, '#EEE6D2'], [1, '#D6CBB0']]); T2.smooth(ctx, [[-60, 1400], [400, 1380], [800, 1392], [1140, 1380], [1140, 1700], [-60, 1700]]); ctx.fill(); T2.stroke(ctx, 4, '#B8AC8E');
    for (let i = 0; i < 2; i++) {
      const x = tumpX(i, t);
      T2.longShadow(ctx, x, 1500, 100, 70, 0.3);
      YW(ctx, x, 1500, 0.85, { t: t + i * 0.4, i: i + 4, step: 1, pose: 'walk', look: -0.5, face: t >= S.tumpT + 0.3 ? 'smile' : 'neutral',
        hands: (tt) => [[-62, -332 + 4 * Math.sin(tt * 9)], [62, -332 - 4 * Math.sin(tt * 9)]],
        behind: (k2) => backBlock(k2, 0, -420, 160, 150, 60 + i),
        front: (k2) => tumpStrap(k2, 0, -410, 56, -72, 72, -418) });
    }
    // Karim carries one too
    const kx = lerp(360, 290, lt / d), bob = -Math.abs(Math.sin(t * Math.PI * 1.5)) * 14 * KS;
    const hy = G0 - (120 + 940) * KS + bob, hr = 215 * KS;
    backBlock(ctx, kx, hy - 30, 250, 200, 77);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, step: 1, arms: (side) => [side * 132, -640, side * -30, 'fist'] });
    tumpStrap(ctx, kx, hy, hr, kx - 122, kx + 122, hy - 30);
    label(ctx, 'ON THEIR BACKS', 540, 360, { t, t0: S.backT, size: 54 });
    label(ctx, 'TUMPLINE', 540, 480, { t, t0: S.tumpT, size: 58, red: true });
  };

  SH.lime = (ctx, t) => {
    light(); ySky(ctx, t, 9);
    flatJungle(ctx, 1060, 21, 0.35);
    stoneGround(ctx, 1100, 21);
    // the lime kiln: a mound of logs with limestone on top, burning; the stones turn white (quicklime)
    const kx = 420, ky = 1450, burn = rise(t, S.firesT - 0.4, 0.8), white = rise(t, S.limeT, 0.8);
    smoke(ctx, kx, 1120, t, 3, { s: 1.2, rise: 600, col: '210,205,200', a: 0.5 * burn });
    for (let i = 0; i < 9; i++) { const a = -0.4 + 0.8 * hash(i, 3), x = kx - 150 + i * 36, y = ky - 30 - 40 * Math.sin((i / 8) * Math.PI); ctx.save(); ctx.translate(x, y); ctx.rotate(a); rect(ctx, -70, -12, 140, 24, '#7A5232', 4, 10); ell(ctx, 70, 0, 10, 12, '#C9A06A', 3); ctx.restore(); }
    fire(ctx, kx, ky - 50, 2.1, t, 0.3 + 0.9 * burn);
    for (let i = 0; i < 12; i++) { const x = kx - 120 + (i % 6) * 48 + (i > 5 ? 24 : 0), y = ky - 120 - (i > 5 ? 34 : 0) - 26 * Math.sin(((i % 6) / 5) * Math.PI); T2.pebble(ctx, x, y, 24, 700 + i, T2.mix(LS_D, '#FAF8F2', white)); }
    // the mortar pit: lime + water, stirred with a paddle (the paddle enters the mortar)
    const bx = 800, by = 1520;
    ell(ctx, bx, by + 6, 156, 44, '#8E8064', 6);
    const wet = rise(t, S.waterT + 0.2, 0.8);
    ell(ctx, bx, by, 140, 34, T2.mix('#EDEAE2', '#B9B4AA', wet), 0);
    ctx.save(); ctx.globalAlpha = 0.35; for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.ellipse(bx, by, 30 + r * 34, 8 + r * 8, 0, t * 2 + r, t * 2 + r + 2.4); ctx.lineWidth = 4; ctx.strokeStyle = '#7E786E'; ctx.stroke(); } ctx.restore();
    const c = Math.cos(t * 4.4);
    T2.longShadow(ctx, 640, G0, 110, 80, 0.3);
    YW(ctx, 640, G0, 1.0, { t, i: 5, look: 0.4, face: t >= S.mortarT ? 'smile' : 'neutral', hands: () => [[60 + 16 * c, -316], [100 + 16 * c, -236]],
      front: (k2, hl, hr) => { const e = held(k2, hl, hr, 40, 214, 10, '#8A5A33'); rect(k2, e[0] - 12, e[1] - 30, 24, 40, '#9A6A3E', 4, 4); } });
    ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 640 + 100 + 16 * c + 107 * 0.447 * 2, by, 30, 8, null, 3); ctx.restore();
    // the lip of the pit in front
    ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by + 6, 156, 44, 0, 0.1, Math.PI - 0.1); ctx.lineWidth = 16; ctx.strokeStyle = '#A59776'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
    // worker B tips a jar of water into the pit
    const tip = rise(t, S.waterT - 0.35, 0.4) * (1 - rise(t, S.waterT + 1.3, 0.4));
    T2.longShadow(ctx, 990, G0, 110, 80, 0.3);
    YW(ctx, 990, G0, 1.0, { t, i: 6, flip: true, look: 0.4, face: t >= S.mortarT ? 'smile' : 'neutral', hands: () => [[60, -262 + 20 * tip], [110, -240 + 20 * tip]],
      front: (k2, hl, hr) => jar(k2, (hl[0] + hr[0]) / 2 + 12, (hl[1] + hr[1]) / 2 - 10, 1, -1.5 * tip) });
    if (tip > 0.6) { const a = clamp((tip - 0.6) / 0.4); ctx.save(); ctx.globalAlpha = 0.85 * a; ln(ctx, [[880, 1236], [872, 1340], [866, by - 4]], 12, '#6FA8C8'); ln(ctx, [[880, 1236], [872, 1340], [866, by - 4]], 5, '#CDE8F4'); ctx.restore(); }
    T2.longShadow(ctx, 140, G0, 140, 90, 0.3);
    K(ctx, { x: 140, y: G0, t, pose: t >= S.burnedT - 0.2 ? 'point' : 'down' });
    label(ctx, 'LIME', 540, 360, { t, t0: S.limeT, size: 58 });
    label(ctx, 'MORTAR', 760, 600, { t, t0: S.mortarT, size: 58, red: true });
  };

  SH.inner = (ctx, t) => {
    board(ctx, t); const t0 = t0Of('inner');
    chalk(ctx, [[110, 1180], [970, 1180]], clamp((t - t0 - 0.1) / 0.5), { w: 10 });
    // the older, smaller pyramid (yellow chalk), then the new one drawn right over it (white)
    const old = stepOutline(540, 1180, 420, 160, 250, 6, 90, 60), neu = stepOutline(540, 1180, 820, 300, 440, 9, 170, 80);
    const glow = t >= S.olderT ? 0.5 + 0.5 * Math.sin((t - S.olderT) * 8) : 0;
    if (glow) { ctx.save(); ctx.globalAlpha = 0.25 * glow; ctx.beginPath(); ctx.moveTo(...old[0]); old.forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.fillStyle = '#F2D27A'; ctx.fill(); ctx.restore(); }
    chalk(ctx, old, clamp((t - S.surpriseT + 0.1) / 0.9), { w: 11, col: '#F2D27A' });
    chalk(ctx, neu, clamp((t - S.builtT + 0.1) / 1.4), { w: 11 });
    if (t >= S.builtT + 1.3) { ctx.save(); ctx.globalAlpha = 0.18; for (let x = 140; x < 940; x += 30) chalk(ctx, [[x, 1176], [x + 40, 1136]], 1, { w: 4 }); ctx.restore(); }
    arrow(ctx, 820, 700, 650, 980, clamp((t - S.olderT) / 0.4), '#F2D27A', 12);
    chalkText(ctx, 'OLD', 830, 660, 60, clamp((t - S.olderT) / 0.4), '#F2D27A');
    label(ctx, 'SURPRISE!', 540, 360, { t, t0: S.surpriseT, size: 58 });
    label(ctx, 'A PYRAMID INSIDE A PYRAMID', 540, 1430, { t, t0: S.smallerT, size: 44, red: true });
  };

  // inside the old pyramid: a Maya corbel-vaulted chamber lit by Karim's torch
  SH.jaguar = (ctx, t) => {
    setDay({ warm: '#FFC27A', cool: '#2A1E30', haze: '#3A2E2A', dir: [-0.6, -0.8], sun: [300, 900], rim: '#FFB060' });
    ctx.fillStyle = '#1E1814'; ctx.fillRect(0, 0, W, H);
    const vault = (k) => { k.moveTo(60, G0); k.lineTo(60, 900); k.lineTo(120, 860); k.lineTo(170, 780); k.lineTo(230, 700); k.lineTo(290, 620); k.lineTo(350, 540); k.lineTo(410, 470); k.lineTo(670, 470); k.lineTo(730, 540); k.lineTo(790, 620); k.lineTo(850, 700); k.lineTo(910, 780); k.lineTo(960, 860); k.lineTo(1020, 900); k.lineTo(1020, G0); k.closePath(); };
    masonry(ctx, (k) => { k.rect(-20, 0, W + 40, H); vault(k); }, -20, 0, W + 40, H, { col: '#A89878', seed: 5, course: 64 });
    ctx.beginPath(); vault(ctx); ctx.fillStyle = T2.vGrad(ctx, 470, G0, [[0, '#3A2E26'], [1, '#56463A']]); ctx.fill();
    ctx.save(); ctx.beginPath(); vault(ctx); ctx.clip(); masonry(ctx, (k) => k.rect(60, 470, 960, G0 - 470), 60, 470, 960, G0 - 470, { col: '#8E7E62', seed: 9, course: 56 }); ctx.restore();
    ctx.fillStyle = T2.vGrad(ctx, G0, H, [[0, '#6E5E48'], [1, '#3E342A']]); ctx.fillRect(0, G0 - 4, W, H - G0 + 4);
    jaguarThrone(ctx, 720, G0, 1.0, { glint: t >= S.jade2T ? 0.5 + 0.5 * Math.sin((t - S.jade2T) * 10) : 0 });
    // explorer (1930s, hat) reacts
    YW(ctx, 450, G0, 0.95, { t, i: 0, col: '#B8A36E', band: null, look: 0.6, face: t >= S.jaguarT ? 'wow' : 'neutral', front: (k2) => { ell(k2, 0, -452, 92, 18, '#C9B07A', 5); T2.roundPoly(k2, [[-50, -452], [-44, -500], [44, -500], [50, -452]], 8, 3); k2.fillStyle = '#C9B07A'; k2.fill(); T2.stroke(k2, 5); rect(k2, -50, -470, 100, 12, '#6B4526', 0); } });
    // Karim with a torch (flame beside his head, never over a face)
    const th = kL(200, G0, 312, 1090);
    T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
    K(ctx, { x: 200, y: G0, t, arms: (side) => side === 1 ? [th[0], th[1], -30, 'fist'] : [-168, -400, -22, 'fist'],
      prop: (k2, hands) => { const h = hands[1]; ln(k2, [[h[0] - 10, h[1] + 70], [h[0] + 10, h[1] - 120]], 22, '#6B4526'); } });
    const fx = 200 + (th[0] + 10) * KS, fy = G0 + (th[1] - 120 - 120) * KS;
    fire(ctx, fx, fy, 0.38, t, 1);
    // darkness: only the torch lights the room (opens up on "inside")
    const R = lerp(380, 900, rise(t, S.insideT, 1.2)), g = ctx.createRadialGradient(fx, fy, R * 0.2, fx + 200, fy + 200, R);
    g.addColorStop(0, 'rgba(255,170,80,0.10)'); g.addColorStop(0.6, 'rgba(20,12,10,0.25)'); g.addColorStop(1, 'rgba(12,8,6,0.82)'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    label(ctx, 'RED JAGUAR THRONE', 540, 380, { t, t0: S.jaguarT, size: 52 });
    label(ctx, 'GREEN JADE', 720, 1210, { t, t0: S.jade2T, size: 56, red: true });
  };

  SH.terraces = (ctx, t) => {
    light(); ySky(ctx, t, 10);
    flatJungle(ctx, 1130, 25, 0.4);
    plaza(ctx, 1190, 25);
    const b = step01(t, S.terrHits);
    const P = castillo(ctx, 540, 1205, 0.9, { build: b, temple: rise(t, S.templeT - 0.15, 0.5) });
    S.terrHits.forEach((h, i) => { const w = lerp(810, 297, i / 9) / 2; dust(ctx, 540 - w, 1205 - P.th * i, t, h, 0.5, i); dust(ctx, 540 + w, 1205 - P.th * i, t, h, 0.5, i + 9); });
    // dimension line: 24 m to the top platform
    const dl = rise(t, S.stamp24 - 0.2, 0.4);
    if (dl > 0) { const y0 = 1205, y1 = 1205 - P.H; ctx.save(); ctx.globalAlpha = dl; ln(ctx, [[1030, y0], [1030, lerp(y0, y1, dl)]], 6, '#C8372D'); ln(ctx, [[1010, y0], [1050, y0]], 6, '#C8372D'); if (dl >= 1) ln(ctx, [[1010, y1], [1050, y1]], 6, '#C8372D'); ctx.restore(); }
    T2.longShadow(ctx, 930, G0, 120, 80, 0.3);
    YW(ctx, 930, G0, 0.95, { t, i: 3, look: -0.7, face: t >= S.stamp24 ? 'wow' : 'neutral', nod: t >= S.nineT && t < S.stamp24 ? 0.8 : 0 });
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: t >= S.nineT - 0.3 ? 'point' : 'down' });
    label(ctx, '9 TERRACES', 540, 340, { t, t0: S.terrT, size: 56 });
    label(ctx, '24 METERS', 540, 450, { t, t0: S.stamp24, size: 58, red: true });
    label(ctx, '+ TEMPLE ON TOP', 540, 560, { t, t0: S.templeT, size: 48 });
  };

  SH.stairs = (ctx, t) => {
    light(); ySky(ctx, t, 10);
    flatJungle(ctx, 1130, 25, 0.4);
    plaza(ctx, 1190, 25);
    const hi = clamp((t - S.stairsT + 0.1) / (S.stamp91 - S.stairsT + 0.1)) * 91;
    castillo(ctx, 540, 1205, 0.9, { stepHi: hi });
    // plan view card: a square with a staircase on each of its four sides
    const a = rise(t, S.fourT - 0.1, 0.3);
    if (a > 0) { ctx.save(); ctx.translate(900, 470); ctx.scale(a, a); ctx.rotate(0.04); rect(ctx, -100, -100, 200, 200, '#F4E6C4', 6, 14);
      rect(ctx, -50, -50, 100, 100, LS, 5, 4); for (const [dx, dy, w, h] of [[-12, -86, 24, 36], [-12, 50, 24, 36], [-86, -12, 36, 24], [50, -12, 36, 24]]) rect(ctx, dx, dy, w, h, '#FFD23F', 4, 2);
      ctx.restore(); }
    T2.longShadow(ctx, 930, G0, 120, 80, 0.3);
    YW(ctx, 930, G0, 0.95, { t, i: 3, look: -0.7, face: t >= S.stamp91 ? 'smile' : 'neutral', point: t >= S.stairsT ? [-150, -330] : null, pointHand: 'l', nod: t >= S.stamp91 ? 0.6 : 0 });
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: 'point' });
    label(ctx, '4 STAIRCASES', 480, 340, { t, t0: S.fourT, size: 54 });
    const n = Math.max(1, Math.round(hi));
    if (t >= S.stairsT) label(ctx, n >= 91 ? '91 STEPS EACH' : n + ' STEPS', 480, 600, { t, t0: n >= 91 ? S.stamp91 : S.stairsT, size: 56, red: n >= 91 });
  };

  SH.math = (ctx, t) => {
    board(ctx, t); const t0 = t0Of('math');
    // plan view in chalk: square + four staircases, "91" at each
    const sq = [[440, 420], [640, 420], [640, 620], [440, 620], [440, 420]];
    chalk(ctx, sq, clamp((t - t0 - 0.1) / 0.6), { w: 10 });
    const stairsP = [[[515, 420], [515, 360], [565, 360], [565, 420]], [[640, 495], [700, 495], [700, 545], [640, 545]], [[565, 620], [565, 680], [515, 680], [515, 620]], [[440, 545], [380, 545], [380, 495], [440, 495]]];
    stairsP.forEach((p, i) => chalk(ctx, p, clamp((t - t0 - 0.5 - i * 0.12) / 0.3), { w: 9, col: '#F2D27A' }));
    [[540, 320], [770, 520], [540, 730], [310, 520]].forEach(([x, y], i) => chalkText(ctx, '91', x, y, 54, clamp((t - S.timesT - i * 0.15) / 0.25), '#F2D27A'));
    if (t >= S.platT) { ctx.save(); ctx.globalAlpha = clamp((t - S.platT) / 0.2); ell(ctx, 540, 520, 34, 34, '#FFD23F', 5); ctx.restore(); chalkText(ctx, '+1', 540, 522, 38, clamp((t - S.platT) / 0.2), '#3A2A1A'); }
    chalkText(ctx, '4 × 91 = 364', 540, 830, 96, clamp((t - S.timesT) / 0.9));
    chalkText(ctx, '+ 1 TOP', 540, 950, 80, clamp((t - S.plusT) / 0.6), '#F2D27A');
    label(ctx, '= 365', 540, 1090, { t, t0: S.stamp365, size: 100, red: true });
    label(ctx, 'ONE STEP FOR EVERY DAY', 540, 1440, { t, t0: S.dayT, size: 48 });
  };

  SH.equinox = (ctx, t) => {
    dusk();
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#46629A'], [0.38, '#C98A78'], [0.6, '#F2B070'], [1, '#F6D29A']]); ctx.fillRect(0, 0, W, H);
    sun(ctx, 70, 980, 70, '#FFE2A0');
    for (let i = 0; i < 3; i++) T2.cloud(ctx, ((hash(4, i) * 1300 + t * 6) % 1400) - 200, 300 + hash(5, i) * 300, 0.6 + 0.4 * hash(6, i), 70 + i, { top: '#FFD8B0', bottom: '#B97A8A' });
    flatJungle(ctx, 1150, 31, 0.45);
    plaza(ctx, 1210, 31);
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#E88A3A'; ctx.fillRect(0, 1180, W, H); ctx.restore();
    const serp = clamp((t - S.shadowT + 0.2) / (S.crawlT + 1.0 - S.shadowT));
    castillo(ctx, 540, 1222, 1.0, { col: '#E2C49A', west: true, serp });
    // the evening shade on the north face (the sun grazes it from the west)
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#5A3A5A'; ctx.beginPath(); ctx.moveTo(612, 1222); ctx.lineTo(612, 831); ctx.lineTo(705, 831); ctx.lineTo(990, 1222); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const [x, s, i, y] of [[1000, 0.8, 5, 1490], [870, 0.95, 2, G0]]) { T2.longShadow(ctx, x, y, 110, 120, 0.3); YW(ctx, x, y, s, { t, i, look: -0.7, face: t >= S.serpT ? 'wow' : 'neutral', nod: i === 5 && t >= S.serpT ? 0.7 : 0 }); }
    T2.longShadow(ctx, 140, G0, 140, 140, 0.35);
    K(ctx, { x: 140, y: G0, t, pose: t >= S.equinoxT - 0.2 ? 'point' : 'down' });
    if (t < cu('equinox')) label(ctx, 'SPRING + AUTUMN EQUINOX', 540, 360, { t, t0: S.equinoxT, size: 46 });
    label(ctx, 'SHADOW SERPENT', 540, 600, { t, t0: S.serpT, size: 56, red: true });
  };

  SH.serpent = (ctx, t) => {
    dusk();
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#C98A78'], [0.5, '#F2B070'], [1, '#F6D29A']]); ctx.fillRect(0, 0, W, H);
    // the lowest terraces of the pyramid behind, in real size (steps 26 cm = 82 px)
    for (let i = 0; i < 4; i++) { const y0 = 1500 - i * 260, y1 = y0 - 240; poly(ctx, [[-40, y0], [-40 + 20, y1], [560, y1], [560, y0]], T2.litGrad(ctx, -40, y1, 600, 240, '#DDBE94'), 5); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#9A7A5E'; ctx.fillRect(-20, y1 + 50, 580, 36); ctx.restore(); }
    // staircase on the right, the balustrade with its lit west face
    const sx0 = 640, by = 1500;
    ctx.fillStyle = T2.litGrad(ctx, sx0, 0, 460, by, '#E8CDA4'); ctx.fillRect(sx0, -20, 480, by + 20);
    for (let y = by; y > -20; y -= 82) { ctx.fillStyle = 'rgba(120,80,60,0.35)'; ctx.fillRect(sx0, y - 30, 480, 30); ln(ctx, [[sx0, y], [1120, y]], 4, OL); }
    poly(ctx, [[560, by + 20], [560, -20], [640, -20], [640, by + 20]], T2.litGrad(ctx, 560, 0, 80, by, '#DDBE94'), 6);
    poly(ctx, [[500, by + 20], [520, -20], [560, -20], [560, by + 20]], '#6E5E52', 5);
    const n = 6, seg = (by + 40) / n, lit = rise(t, t0Of('serpent') + 0.2, 0.5);
    for (let k = 0; k < n; k++) { const y0 = -20 + seg * k; ctx.save(); ctx.globalAlpha = lit; poly(ctx, [[506 + (1 - y0 / by) * 10, y0 + 6], [556, y0 + seg * 0.5], [502, y0 + seg - 6]], '#FFD994', 0); ctx.restore(); }
    ctx.fillStyle = T2.vGrad(ctx, by, H, [[0, '#D8B88E'], [1, '#A88A66']]); ctx.fillRect(-20, by, W + 40, H - by);
    // the stone head at the foot of the balustrade; the light body "meets" it
    const meet = rise(t, S.meetsT - 0.1, 0.5);
    serpentHead(ctx, 296, G0, 0.95, { col: '#CDB48A' });
    if (meet > 0) { ctx.save(); ctx.globalAlpha = 0.5 * meet * (0.7 + 0.3 * Math.sin(t * 6)); const g = ctx.createRadialGradient(330, 1380, 20, 330, 1380, 330); g.addColorStop(0, 'rgba(255,220,150,0.9)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1050, 700, 600); ctx.restore(); }
    T2.longShadow(ctx, 880, G0, 140, 140, 0.35);
    K(ctx, { x: 880, y: G0, t, flip: true, pose: t >= S.bottomT - 0.2 ? 'point' : 'down' });
    label(ctx, 'KUKULCAN', 540, 380, { t, t0: S.kukT, size: 58 });
    label(ctx, 'FEATHERED SERPENT GOD', 540, 500, { t, t0: S.featherT, size: 48, red: true });
  };

  SH.clap = (ctx, t) => {
    light();
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#6FA6D6'], [1, '#CFE2EE']]); ctx.fillRect(0, 0, W, H);
    // the foot of the north staircase, frontal: terraces left and right, balustrades, steps rising out of the frame
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const y0 = 1500 - i * 260, y1 = y0 - 240, xa = side < 0 ? -40 : 772, xb = side < 0 ? 308 : 1120;
      poly(ctx, [[xa, y0], [xa, y1], [xb, y1], [xb, y0]], T2.litGrad(ctx, xa, y1, xb - xa, 240, side < 0 ? '#D2C6A8' : '#C2B596'), 5); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#8E8064'; ctx.fillRect(xa, y1 + 50, xb - xa, 36); ctx.restore();
      rect(ctx, xa, y1 - 6, xb - xa, 8, T2.hi(LS, 0.3), 0); }
    ctx.fillStyle = T2.litGrad(ctx, 380, 0, 320, 1500, '#EDE3CB'); ctx.fillRect(380, -20, 320, 1520);
    for (let y = 1500; y > -20; y -= 82) { ctx.fillStyle = 'rgba(120,104,80,0.3)'; ctx.fillRect(380, y - 30, 320, 30); ln(ctx, [[380, y], [700, y]], 4, OL); }
    for (const x of [308, 700]) poly(ctx, [[x, 1520], [x, -20], [x + 72, -20], [x + 72, 1520]], T2.litGrad(ctx, x, 0, 72, 1500, '#DCD0B4'), 6);
    for (const x of [344, 736]) { ctx.save(); ctx.translate(x, 1506); ctx.scale(0.5, 0.5); serpentHead(ctx, 0, 0, 1, { face: true }); ctx.restore(); }
    ctx.fillStyle = T2.vGrad(ctx, 1500, H, [[0, '#B9C27E'], [1, '#6E8A48']]); ctx.fillRect(-20, 1500, W + 40, H - 1500); ln(ctx, [[-20, 1500], [1100, 1500]], 5, '#55703A');
    // echo: rings rise up the stairs after the clap, the chirp comes back down
    const e1 = t - S.clapT; if (e1 > 0 && e1 < 1.4) for (let r = 0; r < 3; r++) { const rr = (e1 - r * 0.12) * 700; if (rr <= 0) continue; ctx.save(); ctx.globalAlpha = 0.7 * (1 - e1 / 1.4); ctx.beginPath(); ctx.arc(380, 1000, rr, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 10; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore(); }
    const e2 = t - S.chirpT; if (e2 > 0 && e2 < 1.6) for (let r = 0; r < 3; r++) { const y = lerp(320, 900, clamp(e2 / 1.2)) + r * 60; ctx.save(); ctx.globalAlpha = 0.8 * (1 - e2 / 1.6); ctx.beginPath(); for (let x = 420; x <= 660; x += 12) ctx.lineTo(x, y + Math.sin(x * 0.12 + r) * 12 * (1 - (x - 420) / 300)); ctx.lineWidth = 8; ctx.strokeStyle = '#2FA35C'; ctx.stroke(); ctx.restore(); }
    // the quetzal flies in and lands on a terrace ledge
    const fl = clamp((t - (S.quetzalT - 0.7)) / 0.7);
    if (fl > 0) { const bx = lerp(1240, 900, eo(fl)), byy = lerp(520, 828, eo(fl)) - Math.sin(fl * Math.PI) * 60; quetzal(ctx, bx, byy, 1.7, { flap: fl < 1 ? 0.5 + 0.5 * Math.sin(t * 22) : 0, flip: fl < 1, t }); }
    // Karim claps above his head (hands meet ON the hit; his hand lags its target by 0.1 s)
    const cl = (tt) => { const u = tt + 0.1 - S.clapT; if (u < -0.6 || u > 0.7) return null; const open = u < 0 ? clamp(-u / 0.2) : clamp(u / 0.25); return 12 + 70 * open; };
    T2.longShadow(ctx, 380, G0, 140, 90, 0.3);
    K(ctx, { x: 380, y: G0, t, arms: (side, tt) => { const d = cl(tt); if (d == null) return tt >= S.quetzalT ? (side === 1 ? [250, -930, -20, 'point'] : [-168, -400, -22, 'fist']) : (side === 1 ? [168, -400, 22, 'fist'] : [-168, -400, -22, 'fist']); return [side * d, -1250, side * -20, 'open']; } });
    T2.longShadow(ctx, 160, G0, 110, 80, 0.3);
    YW(ctx, 160, G0, 0.95, { t, i: 2, look: 0.5, face: t >= S.chirpT ? 'laugh' : t >= S.clapT ? 'wow' : 'neutral' });
    if (t < S.endCard) {
      if (t < cu('clap')) { label(ctx, 'CLAP!', 540, 340, { t, t0: S.clapT, size: 58 }); label(ctx, 'ECHO = CHIRP', 540, 450, { t, t0: S.chirpT, size: 54 }); }
      label(ctx, 'QUETZAL BIRD', 540, 580, { t, t0: S.quetzalT, size: 54, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    }
  };

  // camera angles per shot: [from time, zoom, focus x (number or function of t), focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const ANG = {
    hook: [[S.calendarT - 0.05, 2.1, 540, 880]],
    quarry: [[onHit(S.cutHits, S.limestoneT), 1.6, 745, 1250]],
    chisel: [[onHit(S.chiselHits, S.struckT), 2.0, 640, 1250]],
    tumpline: [[S.foreheadT - 0.05, 2.2, (t) => tumpX(1, t), 1150]],
    lime: [[S.mortarT - 0.05, 1.8, 780, 1300]],
    inner: [],
    jaguar: [[S.jade2T - 0.05, 2.4, 760, 1430]],
    terraces: [], stairs: [], math: [],
    equinox: [[S.serpT - 0.05, 2.2, 560, 1000]],
    serpent: [],
    clap: [],
  };
  Studio.film({
    draw(ctx, t) {
      const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1];
      const A = (ANG[s.name] || []).filter((a) => t >= a[0]).pop();
      ctx.save();
      PUNCH.base = ctx.getTransform(); PUNCH.on = !!A && A[1] > 1; PUNCH.used = [];
      if (A) {
        const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (t - ta)), fx0 = typeof fxa === 'function' ? fxa(t) : fxa;
        const fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0));
        ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-fx, -fy);
      }
      SH[s.name](ctx, t, t - s.t0, s.t1 - s.t0);
      ctx.restore(); PUNCH.on = false;
      if (t >= S.endCard) {
        label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
        label(ctx, 'next: Easter Island', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
      }
      title(ctx, t);
      subs(ctx, t);
    },
    post: { paper: 0.15, vignette: 0.25, grain: 0.03 },
  });
})();
