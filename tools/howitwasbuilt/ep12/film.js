// THE FILM — Ep 12 "How Angkor Wat was built". One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'khmer', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // ================= Angkor Wat parts (Ep 12, Khmer empire, 12th century) =================
  const SAND = '#B9A88E', LAT = '#A4553A', JUNG = '#3F6A34';
  const KT = ['#6E4A82', '#3E6A8A', '#C08A3A', '#8C4A3A', '#4F7A5A', '#A86A3A', '#5A5A8A'];
  const KW = (ctx, x, y, s, o = {}) => worker(ctx, x, y, s, Object.assign({ col: KT[(o.i || 0) % KT.length] }, o));
  // a lotus-bud tower (prasat): bulging profile, stacked tiers with little finials; build 0..1 = how much stands
  function lotusTower(ctx, cx, yb, w, h, { build = 1, depth = 0, col = SAND, lw = 5, seed = 1 } = {}) {
    const c = T2.haze(col, depth), L = Math.max(1.5, lw * (1 - 0.6 * depth));
    const hw = (u) => (w / 2) * Math.pow(1 - u, 0.6) * (1 + 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.15)));
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([cx - hw(u), yb - u * h]); } for (let i = 24; i >= 0; i--) { const u = i / 24; pts.push([cx + hw(u), yb - u * h]); }
    ctx.save(); ctx.beginPath(); ctx.rect(cx - w, yb - h * clamp(build) - 2, w * 2, h * clamp(build) + 4); ctx.clip();
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = T2.litGrad(ctx, cx - w / 2, yb - h, w, h, c); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = T2.ink(c, depth + 0.3); ctx.lineWidth = L * 0.7;
    for (let k = 1; k < 8; k++) { const u = k / 8 * 0.92, y = yb - u * h; ctx.beginPath(); ctx.moveTo(cx - hw(u) - 4, y); ctx.lineTo(cx + hw(u) + 4, y); ctx.stroke();
      for (let j = -2; j <= 2; j++) { const fx = cx + j * hw(u) * 0.42; ctx.beginPath(); ctx.moveTo(fx - 6, y); ctx.quadraticCurveTo(fx, y - h * 0.035, fx + 6, y); ctx.stroke(); } }
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#4E6A3A'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(cx + (hash(seed, i) - 0.5) * w * 0.7, yb - hash(seed, i, 2) * h * 0.8, 10 + 14 * hash(seed, i, 3), 6, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); T2.stroke(ctx, L, T2.ink(c, depth));
    ctx.restore();
  }
  // a long gallery: wall with a colonnade of dark openings and a curved tiled roof on top
  function gallery(ctx, x0, x1, yb, h, { depth = 0, col = SAND, lw = 5, seed = 3 } = {}) {
    const c = T2.haze(col, depth), L = Math.max(1.5, lw * (1 - 0.6 * depth)), wh = h * 0.6, rh = h - wh;
    ctx.fillStyle = T2.litGrad(ctx, x0, yb - wh, x1 - x0, wh, c); ctx.fillRect(x0, yb - wh, x1 - x0, wh);
    const n = Math.max(3, Math.round((x1 - x0) / (h * 0.5))), pw = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { ctx.fillStyle = T2.haze('#3E3438', depth); ctx.fillRect(x0 + i * pw + pw * 0.28, yb - wh * 0.85, pw * 0.44, wh * 0.85); }
    ctx.beginPath(); ctx.rect(x0, yb - wh, x1 - x0, wh); T2.stroke(ctx, L, T2.ink(c, depth));
    const rp = [[x0 - 8, yb - wh + 2], [x0 + rh * 0.4, yb - h], [x1 - rh * 0.4, yb - h], [x1 + 8, yb - wh + 2]];
    T2.roundPoly(ctx, rp, 6, seed); ctx.fillStyle = T2.litGrad(ctx, x0, yb - h, x1 - x0, rh, T2.haze('#8E8270', depth)); ctx.fill(); T2.stroke(ctx, L, T2.ink(c, depth));
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = T2.ink(c, depth); ctx.lineWidth = L * 0.5; for (let k = 1; k < 3; k++) { const y = yb - wh - rh * k / 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); } ctx.restore();
  }
  // Angkor Wat from the west: three galleried levels and five lotus towers. s = scale (1 = about 900 px wide)
  function angkor(ctx, cx, yb, s, { build = 1, depth = 0, col = SAND, lw = 5 } = {}) {
    const o = { depth, col, lw };
    gallery(ctx, cx - 470 * s, cx + 470 * s, yb, 110 * s, Object.assign({ seed: 1 }, o));
    const y2 = yb - 110 * s; ctx.fillStyle = T2.litGrad(ctx, cx - 330 * s, y2 - 40 * s, 660 * s, 40 * s, T2.haze(col, depth)); ctx.fillRect(cx - 330 * s, y2 - 40 * s, 660 * s, 40 * s);
    gallery(ctx, cx - 320 * s, cx + 320 * s, y2 - 30 * s, 120 * s, Object.assign({ seed: 2 }, o));
    const y3 = y2 - 150 * s; ctx.fillStyle = T2.litGrad(ctx, cx - 240 * s, y3 - 70 * s, 480 * s, 70 * s, T2.haze(col, depth)); ctx.fillRect(cx - 240 * s, y3 - 70 * s, 480 * s, 70 * s);
    gallery(ctx, cx - 230 * s, cx + 230 * s, y3 - 60 * s, 150 * s, Object.assign({ seed: 3 }, o));
    // steep central stairs
    ctx.fillStyle = T2.haze('#5A4E46', depth); ctx.beginPath(); ctx.moveTo(cx - 34 * s, y3 - 60 * s); ctx.lineTo(cx + 34 * s, y3 - 60 * s); ctx.lineTo(cx + 46 * s, yb); ctx.lineTo(cx - 46 * s, yb); ctx.closePath(); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
    const tb = y3 - 210 * s, b = clamp(build);
    for (const sd of [-1, 1]) lotusTower(ctx, cx + sd * 135 * s, tb - 20 * s, 96 * s, 300 * s, { build: b, depth: depth + 0.08, col, lw, seed: 5 + sd });
    for (const sd of [-1, 1]) lotusTower(ctx, cx + sd * 205 * s, tb + 6 * s, 92 * s, 280 * s, { build: b, depth, col, lw, seed: 8 + sd });
    lotusTower(ctx, cx, tb - 40 * s, 130 * s, 440 * s, { build: b, depth, col, lw, seed: 11 });
    return { top: tb - 40 * s - 440 * s * b, tb };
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
  function crown(ctx, x, y, s) { poly(ctx, [[x - 40 * s, y], [x, y - 120 * s], [x + 40 * s, y]], '#D9A441', 5 * s); for (let k = 1; k < 4; k++) ln(ctx, [[x - 40 * s * (1 - k / 4), y - 120 * s * k / 4], [x + 40 * s * (1 - k / 4), y - 120 * s * k / 4]], 4 * s, '#8A5A1A'); }
  // carved wall: apsaras, a line of soldiers, a seated god; prog 0..1 reveals the carving from left to right, sketch = chalk outline of the rest
  function relief(ctx, x0, y0, w, h, prog, { sketch = false, seed = 5 } = {}) {
    masonry(ctx, (k) => k.rect(x0, y0, w, h), x0, y0, w, h, { col: SAND, seed, course: 60 });
    const figs = [];
    for (let i = 0; i < 4; i++) figs.push(['aps', x0 + 90 + i * 150, y0 + h * 0.48]);
    for (let i = 0; i < 6; i++) figs.push(['sol', x0 + 60 + i * 110, y0 + h * 0.9]);
    figs.forEach(([k, fx, fy], i) => {
      const u = (fx - x0) / w, done = prog > u, sk = !done && sketch;
      if (!done && !sk) return;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const L = (pts, wd) => { if (sk) { ctx.setLineDash([10, 10]); ln(ctx, pts, 4, 'rgba(250,245,230,0.75)'); ctx.setLineDash([]); } else { ln(ctx, pts.map((p) => [p[0] + 3, p[1] + 3]), wd, 'rgba(255,240,210,0.6)'); ln(ctx, pts, wd, '#5E5040'); } };
      if (k === 'aps') { const s = 1; L([[fx, fy - 150], [fx, fy - 175]], 6); ctx.beginPath(); ctx.arc(fx, fy - 130, 18, 0, Math.PI * 2); if (sk) { ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(250,245,230,0.75)'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = T2.lo(SAND, 0.3); ctx.fill(); ctx.strokeStyle = '#5E5040'; ctx.lineWidth = 6; ctx.stroke(); }
        L([[fx, fy - 110], [fx - 8, fy - 40], [fx + 12, fy + 10]], 7); L([[fx - 8, fy - 40], [fx - 40, fy + 10]], 7); L([[fx, fy - 95], [fx - 40, fy - 110], [fx - 50, fy - 140]], 6); L([[fx, fy - 95], [fx + 40, fy - 80], [fx + 44, fy - 110]], 6); L([[fx - 30, fy - 55], [fx + 26, fy - 55]], 5); void s; }
      else { L([[fx, fy - 95], [fx, fy - 40], [fx - 14, fy], [fx, fy - 40], [fx + 14, fy]], 6); ctx.beginPath(); ctx.arc(fx, fy - 108, 13, 0, Math.PI * 2); ctx.strokeStyle = sk ? 'rgba(250,245,230,0.75)' : '#5E5040'; ctx.lineWidth = sk ? 4 : 6; ctx.stroke(); L([[fx + 22, fy - 140], [fx + 22, fy + 4]], 5); L([[fx, fy - 80], [fx + 22, fy - 90]], 5); }
      ctx.restore();
    });
  }
  function raft(ctx, x, y, s, t, blk = true) {
    for (let i = 0; i < 6; i++) { const yy = y + i * 10 * s; ln(ctx, [[x - 300 * s, yy], [x + 300 * s, yy]], 18 * s, OL); ln(ctx, [[x - 300 * s, yy], [x + 300 * s, yy]], 12 * s, i % 2 ? '#C9B26A' : '#B49A52'); }
    if (blk) T2.stone(ctx, x - 140 * s, y - 180 * s, 280 * s, 180 * s, { col: SAND, seed: 31, lw: 5 * s });
  }
  // ---------- the shots ----------
  const dayK = () => setDay({ haze: '#DCE2DA', warm: '#FFE9B8' });
  const t0Of = (n) => S.shots.find((s) => s.name === n).t0;

  SH.hook = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 4, top: '#6FA6D6', mid: '#B8D6EC', bot: '#F2E8CE', y0: 230 });
    cam(ctx, { x: 540, y: 960, z: 1 + 0.012 * lt }, () => {
      jungle(ctx, 1150, 3);
      angkor(ctx, 540, 1235, 1.0);
      riverBand(ctx, 1240, 1400, t, { c0: '#9CC4BE', c1: '#4E7E78' });
      groundV2(ctx, 1395, { seed: 7, rows: 5 });
      palm(ctx, 1000, 1440, 560, 3); palm(ctx, 60, 1420, 420, 6);
      T2.cast(ctx, 860, G0, 70, 50, 0.3);
      KW(ctx, 860, G0, 1.0, { t, i: 1, flip: true, look: -0.5, face: t >= S.largestT + 0.2 ? 'wow' : 'neutral', point: t >= S.largestT + 0.3 && t < S.stamp10m - 0.05 ? [140, -560] : null, pointHand: 'l' });
      T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
      K(ctx, { x: 200, y: G0, t, pose: t >= S.largestT - 0.2 ? 'point' : 'down' });
    });
    label(ctx, 'LARGEST TEMPLE ON EARTH', 540, 400, { t, t0: S.largestT, size: 50 });
    label(ctx, '10,000,000 BLOCKS', 540, 530, { t, t0: S.stamp10m, size: 56, red: true });
  };

  SH.king = (ctx, t, lt, d) => {
    dayK();
    // palace hall: carved sandstone wall, wooden pillars, a dais for the king, Vishnu's statue
    masonry(ctx, (k) => k.rect(-20, -20, W + 40, 1360), -20, -20, W + 40, 1360, { col: '#C9AD84', seed: 41, course: 70 });
    ctx.save(); ctx.globalAlpha = 0.5; for (let x = 60; x < W; x += 240) { ctx.fillStyle = '#7A3E2A'; ctx.fillRect(x, 300, 26, 1040); } ctx.restore();
    ctx.fillStyle = T2.vGrad(ctx, 1340, H, [[0, '#9A7A5A'], [1, '#5E4A36']]); ctx.fillRect(0, 1340, W, H - 1340);
    // Vishnu: four arms, tall crown, on a pedestal
    { const vx = 1000, vb = 1250; rect(ctx, vx - 70, vb, 140, 120, '#8E8676', 5, 4); ctx.save(); ctx.translate(vx, vb);
      for (const sd of [-1, 1]) { ln(ctx, [[sd * 30, -300], [sd * 80, -360], [sd * 92, -420]], 14, '#7E786C'); ln(ctx, [[sd * 30, -280], [sd * 76, -230], [sd * 70, -180]], 14, '#7E786C'); }
      poly(ctx, [[-40, -330], [40, -330], [52, 0], [-52, 0]], '#8E887C', 5); ell(ctx, 0, -370, 36, 40, '#8E887C', 5); poly(ctx, [[-28, -400], [0, -480], [28, -400]], '#9A9282', 5); ctx.restore(); }
    // the dais with the king under his parasol
    const DT = 1420; T2.cast(ctx, 700, DT + 100, 300, 40, 0.3); rect(ctx, 480, DT, 420, 120, '#B08A5A', 6, 6);
    KW(ctx, 790, DT, 0.95, { t, i: 3, look: -0.3, hands: () => [[-40, -330], [-20, -360]] });
    ln(ctx, [[770, DT - 345], [690, 820]], 10, OL); ln(ctx, [[770, DT - 345], [690, 820]], 6, '#8A5A33');
    poly(ctx, [[560, 860], [690, 790], [820, 860]], '#C23B2E', 6); ln(ctx, [[560, 860], [820, 860]], 6, '#D9A441');
    KW(ctx, 640, DT, 1.05, { t, i: 2, col: '#C9A24A', look: -0.6, face: t >= S.vishnuT ? 'smile' : 'neutral', point: t >= S.orderT ? [-150, -520] : null, pointHand: 'l', cap: false, front: () => {} });
    crown(ctx, 640, DT - 1.05 * 455, 0.9);
    // Karim presents the plan on a palm leaf
    const pl = [[300, 1190], [470, 1170]];
    const hk = kL(200, G0, pl[0][0], pl[0][1] + 10);
    T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
    K(ctx, { x: 200, y: G0, t, arms: (side) => side === 1 ? [hk[0], hk[1], -40, 'fist'] : [-168, -400, -22, 'fist'] });
    T2.roundPoly(ctx, [[pl[0][0], pl[0][1] - 30], [pl[1][0], pl[1][1] - 30], [pl[1][0], pl[1][1] + 30], [pl[0][0], pl[0][1] + 30]], 6, 2); ctx.fillStyle = '#E6D29A'; ctx.fill(); T2.stroke(ctx, 4);
    chalk(ctx, [[330, 1205], [330, 1170], [360, 1150], [385, 1110], [410, 1150], [440, 1170], [440, 1195]], clamp((t - t0Of('king')) / 1.5), { w: 4, col: '#5E4A2A' });
    label(ctx, 'AD 1122', 560, 420, { t, t0: S.stamp1122, size: 64 });
    label(ctx, 'FOR VISHNU', 560, 560, { t, t0: S.vishnuT, size: 56, red: true });
  };

  SH.moat = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 6, y0: 260 });
    jungle(ctx, 930, 8);
    // the moat: a long band, the left part already full, workers dig the right part; earth goes out in baskets
    const MY0 = 1000, MY1 = 1200, fill = lerp(560, 760, clamp(lt / d));
    ctx.fillStyle = T2.vGrad(ctx, MY0, MY1, [[0, '#8C6A46'], [1, '#6E5034']]); ctx.fillRect(-20, MY0, 1120, MY1 - MY0);
    riverBand(ctx, MY0 + 30, MY1, t, { c0: '#9CC4BE', c1: '#4E7E78', x0: -20, x1: fill });
    for (let i = 0; i < 4; i++) { const wx = 820 + i * 70; KW(ctx, wx, MY1 - 10, 0.42, { t: t + i * 0.3, i: i + 2, hands: (tt) => { const p = poundY(tt + i * 0.25, 0, 1); return [[50, lerp(-420, -250, p)], [90, lerp(-400, -240, p)]]; } }); }
    for (let i = 0; i < 3; i++) { const u = ((t * 0.08 + i / 3) % 1), wx = lerp(1100, 560, u); KW(ctx, wx, MY0 - 4, 0.36, { t, i: i + 4, step: 1, pose: 'walk', flip: true, front: (k2) => { ln(k2, [[-120, -360], [120, -360]], 10, '#8A5A33'); for (const sx of [-110, 110]) { ln(k2, [[sx, -360], [sx, -250]], 3, '#5E3E26'); ell(k2, sx, -230, 34, 26, '#B08A4A', 4); } } }); }
    groundV2(ctx, MY1, { seed: 9, rows: 6, c0: '#B8A272', c1: '#9AA066', c2: '#5F6A3A' });
    if (t >= S.stamp190) { const a = clamp((t - S.stamp190) / 0.3); ctx.save(); ctx.globalAlpha = a; ln(ctx, [[60, MY0 + 6], [60, MY1 - 6]], 8, '#FFD23F'); ln(ctx, [[40, MY0 + 6], [80, MY0 + 6]], 6, '#FFD23F'); ln(ctx, [[40, MY1 - 6], [80, MY1 - 6]], 6, '#FFD23F'); ctx.restore(); }
    // Karim hoes, a worker carries two baskets of earth on a shoulder pole
    const pk = poundY(t + 0.1, 0, 1), kx = 210, hand = [lerp(kx + 80, kx + 110, pk), lerp(1250, 1360, pk)], tip = [kx + 190, G0 - 6];
    const hk = kL(kx, G0, hand[0], hand[1]);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [hk[0], hk[1], -30, 'fist'] : [-168, -400, -22, 'fist'] });
    pick(ctx, hand, lerp(-1.4, Math.atan2(tip[1] - hand[1], tip[0] - hand[0]), pk), Math.min(160, Math.hypot(tip[0] - hand[0], tip[1] - hand[1])));
    for (const h of S.hoeHits) chips(ctx, tip[0], tip[1], t, h, 0.7, Math.round(h * 9), '140,100,60');
    T2.cast(ctx, 880, G0, 70, 50, 0.3);
    KW(ctx, 880, G0, 0.95, { t, i: 1, step: 1, pose: 'walk', flip: true, look: -0.4, face: t >= S.stamp5k ? 'wow' : 'neutral', hands: () => [[-60, -360], [60, -360]], front: (k2) => { ln(k2, [[-150, -362], [150, -362]], 12, '#8A5A33'); for (const sx of [-140, 140]) { ln(k2, [[sx, -362], [sx, -230]], 4, '#5E3E26'); T2.roundPoly(k2, [[sx - 46, -230], [sx + 46, -230], [sx + 34, -160], [sx - 34, -160]], 8, 3); k2.fillStyle = T2.litGrad(k2, sx - 46, -230, 92, 70, '#B08A4A'); k2.fill(); T2.stroke(k2, 4); ell(k2, sx, -232, 40, 12, '#7A5A36', 3); } } });
    label(ctx, '190 m WIDE', 560, 420, { t, t0: S.stamp190, size: 60 });
    label(ctx, '5 km AROUND', 560, 560, { t, t0: S.stamp5k, size: 58, red: true });
  };

  SH.ground = (ctx, t, lt, d) => {
    board(ctx, t);
    const p = clamp((t - t0Of('ground')) / 1.2);
    // sand layer, the temple on it, the moat on both sides, groundwater line under it all
    ctx.save(); ctx.globalAlpha = p; for (let i = 0; i < 160; i++) { ctx.fillStyle = 'rgba(242,220,150,0.55)'; ctx.beginPath(); ctx.arc(100 + hash(i, 1) * 880, 860 + hash(i, 2) * 260, 3, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    chalk(ctx, [[80, 860], [1000, 860]], p, { w: 8 });
    chalk(ctx, [[340, 860], [360, 780], [720, 780], [740, 860]], p * 1.5 - 0.2, { w: 9 }); chalk(ctx, [[400, 780], [420, 700], [660, 700], [680, 780]], p * 1.5 - 0.4, { w: 9 });
    for (const [x, h] of [[460, 120], [540, 180], [620, 120]]) chalk(ctx, [[x - 30, 700], [x, 700 - h], [x + 30, 700]], p * 1.5 - 0.5, { w: 8 });
    for (const [x0, x1] of [[100, 260], [820, 980]]) { ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = 'rgba(120,190,230,0.7)'; ctx.fillRect(x0, 860, x1 - x0, 110); ctx.restore(); }
    if (t >= S.groundwT - 0.2) { const a = clamp((t - S.groundwT + 0.2) / 0.4); ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([22, 14]); ln(ctx, [[100, 960], [980, 960]], 8, '#9FD3F0'); ctx.restore(); }
    if (t >= S.steadyT) { const a = clamp((t - S.steadyT) / 0.3); ctx.save(); ctx.globalAlpha = a; for (const x of [200, 900]) { arrow(ctx, x, 1060, x, 980, 1, '#9FD3F0', 8); arrow(ctx, x, 880, x, 950, 1, '#9FD3F0', 8); } ctx.restore(); }
    if (t >= S.firmT) chalk(ctx, [[470, 1480], [520, 1530], [620, 1420]], clamp((t - S.firmT) / 0.3), { w: 16, col: '#9BE07A' });
    label(ctx, 'GROUNDWATER STEADY', 540, 420, { t, t0: S.steadyT, size: 52 });
    label(ctx, 'SAND STAYS FIRM', 540, 1600, { t, t0: S.firmT, size: 52, red: true });
  };
  SH.kulen = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 9, y0: 160, n: 2 });
    const BY = 1200;
    // the quarry face: pale limestone in benches with pick marks
    const face = (k) => { k.moveTo(-40, 380); for (let x = -40; x <= 1120; x += 60) k.lineTo(x, 360 + (U.noise1(x * 0.01, 3) - 0.5) * 120); k.lineTo(1120, BY); k.lineTo(-40, BY); k.closePath(); };
    ctx.beginPath(); face(ctx); ctx.fillStyle = T2.litGrad(ctx, -40, 300, 1160, 900, '#C9B08C'); ctx.fill();
    ctx.save(); ctx.beginPath(); face(ctx); ctx.clip();
    for (const [y0, sh] of [[620, 30], [880, 50]]) { ctx.fillStyle = 'rgba(80,50,30,0.25)'; ctx.fillRect(-40, y0, 1160, sh); ln(ctx, [[-40, y0], [1120, y0]], 4, 'rgba(60,40,20,0.6)'); }
    ctx.strokeStyle = 'rgba(90,60,30,0.28)'; ctx.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = hash(i, 1) * 1100, y = 380 + hash(i, 2) * 800; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 22); ctx.stroke(); }
    T2.innerShade(ctx, -40, 300, 1160, 900, 0.2); ctx.restore(); ctx.beginPath(); face(ctx); T2.stroke(ctx, 5);
    for (let i = 0; i < 9; i++) T2.clump(ctx, -20 + i * 135, 360 + (U.noise1((-20 + i * 135) * 0.01, 3) - 0.5) * 120, 40 + 20 * hash(i, 77), 90 + i, JUNG, 0.15);
    // the bench Karim stands on + the block being split off it (2.0 x 1.1 m, about 6 tonnes)
    const n = step01(t, S.wedgeHits), split = n >= S.wedgeHits.length - 0.01 ? rise(t, S.wedgeHits[S.wedgeHits.length - 1], 0.3) : 0;
    const bx0 = 120, bx1 = 745, sl = -14 * split;
    ctx.save(); ctx.translate(0, 0);
    const bench = (k) => { k.moveTo(bx1 + 26, BY); k.lineTo(1120, BY); k.lineTo(1120, 1700); k.lineTo(bx1 + 26, 1700); k.closePath(); };
    masonry(ctx, bench, bx1 + 26, BY, 400, 500, { col: '#C2A984', seed: 31, course: 90 });
    ctx.restore();
    const blk = (k) => { k.moveTo(bx0 + sl, BY + 4); k.lineTo(bx1 + sl, BY); k.lineTo(bx1 + sl + 4, 1548); k.lineTo(bx0 + sl, 1548); k.closePath(); };
    T2.cast(ctx, bx0 + 300, 1552, 600, 60, 0.3);
    ctx.beginPath(); blk(ctx); ctx.fillStyle = T2.litGrad(ctx, bx0, BY, bx1 - bx0, 348, '#CDB590'); ctx.fill();
    ctx.save(); ctx.beginPath(); blk(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(90,60,30,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = bx0 + hash(i, 5) * 620, y = BY + 20 + hash(i, 6) * 320; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 18); ctx.stroke(); } T2.innerShade(ctx, bx0, BY, 625, 348, 0.3); ctx.restore();
    ctx.beginPath(); blk(ctx); T2.stroke(ctx, 6);
    // the gap behind the block (cut with picks) and the crack the wedges open
    rect(ctx, bx1 + 2, BY, 24, 120, '#4A3A30', 3, 2);
    const cl = clamp(n / S.wedgeHits.length); if (cl > 0) { const pts = [[bx1 + 14, BY + 120]]; for (let i = 1; i <= 8; i++) pts.push([bx1 + 14 + (hash(i, 9) - 0.5) * 14, BY + 120 + (1548 - BY - 120) * cl * i / 8]); ln(ctx, pts, 5, '#3A2A20'); }
    // floor in front
    groundV2(ctx, 1548, { seed: 33, rows: 3, c0: '#D8C49A', c1: '#BCA77A', c2: '#8C7A58', grass: '#8E9A56' });
    for (let i = 0; i < 10; i++) T2.pebble(ctx, 80 + i * 100 + hash(i, 7) * 40, 1590 + hash(i, 8) * 60, 8 + 10 * hash(i, 9), 500 + i, '#C9B699');
    // wedges in the top of the gap
    const wi = [bx1 + 6, bx1 + 30]; for (const wx of wi) { const dn = 8 * n; poly(ctx, [[wx - 8, BY - 34 + dn], [wx + 8, BY - 34 + dn], [wx + 3, BY + 10 + dn], [wx - 3, BY + 10 + dn]], '#7C8088', 4); }
    // worker on top of the block cuts a groove with a pick, in step with Karim's blows
    const pk = poundY(t, 0, 1);
    T2.cast(ctx, 220, BY, 70, 50, 0.3);
    KW(ctx, 220, BY, 1.0, { t, i: 5, flip: true, look: -0.4, face: split > 0.5 ? 'wow' : 'neutral', hands: () => [[60, lerp(-420, -250, pk)], [100, lerp(-400, -240, pk)]], front: (k2, hl, hr) => pick(k2, hr, lerp(-1.2, 0.9, pk), 150) });
    for (const h of S.wedgeHits) { chips(ctx, 60, BY - 4, t, h, 0.5, Math.round(h * 7)); chips(ctx, bx1 + 18, BY - 30, t, h, 0.8, Math.round(h * 9)); }
    // Karim on the bench swings a long sledge onto the wedges
    const kx = 920, sh0 = [kx - 46 * 0 + 46, BY - 280];
    const sw = poundY(t, 0, 1), hand = [lerp(860, 830, sw), lerp(960, 1040, sw)], hd = [lerp(860, wi[1] + 8, sw), lerp(780, BY - 54, sw)];
    const ang = Math.atan2(hd[1] - hand[1], hd[0] - hand[0]), hk = kL(kx, BY, hand[0], hand[1]);
    T2.longShadow(ctx, kx, BY, 140, 90, 0.3); void sh0;
    K(ctx, { x: kx, y: BY, t, arms: (side) => side === -1 ? [hk[0] - 20, hk[1] - 10, 30, 'fist'] : [hk[0], hk[1], -20, 'fist'] });
    mallet(ctx, hand, ang, Math.hypot(hd[0] - hand[0], hd[1] - hand[1]));
    label(ctx, 'KULEN HILLS', 640, 420, { t, t0: S.kulenT, size: 58 });
    label(ctx, '35 km AWAY', 640, 560, { t, t0: S.stamp35, size: 56, red: true });
  };

  SH.canal = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 13, y0: 240 });
    jungle(ctx, 1080, 5);
    // far bank, the canal, near bank
    groundV2(ctx, 1110, { seed: 51, rows: 3, c0: '#B9A879', c1: '#8E9A5A', c2: '#5F6A3A', tufts: false });
    riverBand(ctx, 1200, 1470, t, { c0: '#8FBDB4', c1: '#3E6E6A' });
    groundV2(ctx, 1460, { seed: 53, rows: 5, c0: '#B9A879', c1: '#8E9A5A', c2: '#5F6A3A' });
    // a second raft far away on the canal network
    { const fx = 120 + ((t * 18) % 300); ctx.save(); ctx.globalAlpha = 0.75; raft(ctx, fx, 1212, 0.28, t); ctx.restore(); }
    // the raft: Karim poles it, the block rides in the middle; a worker on the far bank tows it
    const rx = lerp(300, 500, clamp(lt / d)), RY = 1320;
    const tw = rx + 520;
    rope(ctx, [[rx + 290, RY - 10], [tw - 30, 1060]], 4);
    KW(ctx, tw, 1190, 0.5, { t, i: 2, step: 1, pose: 'walk', look: 0.2, hands: () => [[-70, -300], [-40, -320]] });
    raft(ctx, rx, RY, 1.0, t, false);
    T2.stone(ctx, rx - 250, RY - 170, 250, 170, { col: SAND, seed: 31, lw: 5 });
    // water over the raft's lower logs
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#3E6E6A'; ctx.fillRect(rx - 320, RY + 38, 640, 30); ctx.restore();
    for (let k = 0; k < 3; k++) { const u = ((t * 0.6 + k / 3) % 1); ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = '#E8F4F0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(rx - 320 - u * 120, RY + 50, 30 + u * 60, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    // Karim pushes the pole into the canal bed behind him
    const kx = rx + 160, ph = 0.5 + 0.5 * Math.sin(t * 2.2), top = [kx + 120 - 30 * ph, RY - 420], bot = [kx - 190 + 40 * ph, RY + 120];
    const hu = [lerp(top[0], bot[0], 0.22), lerp(top[1], bot[1], 0.22)], hd = [lerp(top[0], bot[0], 0.45), lerp(top[1], bot[1], 0.45)];
    const a1 = kL(kx, RY, hu[0], hu[1]), a2 = kL(kx, RY, hd[0], hd[1]);
    K(ctx, { x: kx, y: RY, t, arms: (side) => side === 1 ? [a1[0], a1[1], -30, 'fist'] : [a2[0], a2[1], 30, 'fist'] });
    ln(ctx, [top, bot], 14, OL); ln(ctx, [top, bot], 8, '#C9A66A');
    label(ctx, 'UP TO 1.5 TONNES', 540, 420, { t, t0: S.stamp15t, size: 56 });
    label(ctx, 'CANALS', 540, 560, { t, t0: S.canalT, size: 58, red: true });
  };

  SH.rods = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 15, y0: 230 });
    jungle(ctx, 1060, 9);
    // the temple wall rising behind (depth)
    masonry(ctx, (k) => k.rect(-20, 760, 1120, 420), -20, 760, 1120, 420, { col: '#C2B293', seed: 61, course: 60, depth: 0.25 });
    groundV2(ctx, 1180, { seed: 63, rows: 6, c0: '#C8B88C', c1: '#A6A06A', c2: '#6E7046' });
    // the block, with a hole drilled into each end near the top; wooden rods go in, then it is lifted
    const BX0 = 373, BX1 = 747, BH = 250, hy = (y) => y + 40;
    const up = 90 * rise(t, S.liftT - 0.3, 0.7), by = G0 - up;
    const nd = step01(t, S.drillHits);
    T2.cast(ctx, (BX0 + BX1) / 2, G0 + 2, 200 - up * 0.5, 40, 0.3 * (1 - up / 200));
    T2.stone(ctx, BX0, by - BH, BX1 - BX0, BH, { col: SAND, seed: 71, lw: 6 });
    const HY = hy(by - BH);
    if (nd > 0) ell(ctx, BX0 + 34, HY, 14 * Math.min(1, nd), 20 * Math.min(1, nd), '#3A2A20', 3);
    if (nd > 1) ell(ctx, BX1 - 34, HY, 14 * Math.min(1, nd - 1), 20 * Math.min(1, nd - 1), '#3A2A20', 3);
    for (const [i, h] of S.drillHits.entries()) chips(ctx, i ? BX1 - 4 : BX0 + 4, HY, t, h, 0.6, 30 + i, '200,180,140');
    const rin = rise(t, S.rodsT - 0.2, 0.5), RL = 150;
    if (t >= S.rodsT - 0.2) for (const sd of [-1, 1]) { const ex = sd < 0 ? BX0 + 34 : BX1 - 34, out = (1 - rin) * 160, x0 = ex + sd * out, x1 = ex + sd * (out + RL + 34); ln(ctx, [[x0, HY], [x1, HY]], 22, OL); ln(ctx, [[x0, HY], [x1, HY]], 14, '#A8784A'); }
    // the worker drills the right hole first (hit 1 = left by Karim, hit 2 = right by the worker), then both lift on the rods
    const lifting = t >= S.rodsT + 0.3, pk = poundY(t, 0, 1);
    const wx = 900, rodR = [BX1 + RL - 10, HY];
    T2.cast(ctx, wx, G0, 70, 50, 0.3);
    KW(ctx, wx, G0, 1.0, { t, i: 3, flip: true, look: -0.3, face: up > 40 ? 'smile' : 'neutral',
      hands: () => lifting ? [[wx - rodR[0] - 14, rodR[1] - G0 - 4], [wx - rodR[0] + 14, rodR[1] - G0 + 4]] : [[wx - BX1 - 60, -300], [wx - BX1 - 10 + 30 * (1 - pk), lerp(-380, -300, pk)]],
      front: (k2, hl, hr) => { if (!lifting) { ln(k2, [[hl[0], hl[1]], [wx - BX1 - 8, HY - G0]], 7, '#7C8088'); mallet(k2, hr, lerp(-2.4, -3.0, pk), 70); } } });
    const kx = 200, rodL = [BX0 - RL + 10, HY];
    const hk = lifting ? kL(kx, G0, rodL[0], rodL[1]) : kL(kx, G0, lerp(330, 352, pk), HY - 30);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [hk[0], hk[1], -30, 'fist'] : lifting ? [hk[0] - 30, hk[1] + 10, 30, 'fist'] : [-168, -400, -22, 'fist'] });
    if (!lifting && t < S.rodsT - 0.2) { const hw = [lerp(330, 352, pk), HY - 30]; ln(ctx, [[hw[0] + 6, hw[1] + 10], [BX0 + 6, HY]], 7, '#7C8088'); }
    label(ctx, 'HOLES', 540, 420, { t, t0: S.holesT, size: 58 });
    label(ctx, 'WOODEN RODS = HANDLES', 540, 560, { t, t0: S.rodsT, size: 50, red: true });
  };

  SH.laterite = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 17, y0: 220 });
    // the wall: rough red laterite core; smooth sandstone skin slides over it from the right
    const WX0 = 380, WT = 760;
    const wall = (k) => k.rect(WX0, WT, W + 40 - WX0, G0 - WT);
    masonry(ctx, wall, WX0, WT, W + 40 - WX0, G0 - WT, { col: LAT, seed: 81, course: 90 });
    ctx.save(); ctx.beginPath(); wall(ctx); ctx.clip(); ctx.fillStyle = 'rgba(60,20,10,0.45)';
    for (let i = 0; i < 260; i++) { ctx.beginPath(); ctx.ellipse(WX0 + hash(i, 1) * 720, WT + hash(i, 2) * 800, 4 + 6 * hash(i, 3), 3 + 4 * hash(i, 4), 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    const cov = lerp(W + 40, WX0 + 200, eio((t - S.coveredT + 0.1) / 1.0));
    if (cov < W + 40) {
      ctx.save(); ctx.beginPath(); ctx.rect(cov, WT - 10, W + 60 - cov, G0 - WT + 20); ctx.clip();
      masonry(ctx, wall, WX0, WT, W + 40 - WX0, G0 - WT, { col: '#D2C2A0', seed: 83, course: 120 });
      ctx.restore();
      ln(ctx, [[cov, WT], [cov, G0]], 8, OL);
      if (cov > WX0) { const sx = cov + 14; ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#2A1A10'; ctx.fillRect(sx - 14, WT, 14, G0 - WT); ctx.restore(); }
    }
    // a carved line appears on the smooth stone: easy to carve
    if (t >= S.sandsT + 0.4) chalk(ctx, [[600, 980], [640, 900], [690, 880], [740, 900], [780, 980]], clamp((t - S.sandsT - 0.4) / 0.6), { w: 7, col: '#6E5A40' });
    // cornice on top
    rect(ctx, WX0 - 20, WT - 40, W + 80 - WX0, 44, '#B8A88A', 5, 4);
    groundV2(ctx, G0 - 10, { seed: 85, rows: 4, c0: '#C8B88C', c1: '#A6A06A', c2: '#6E7046' });
    // Karim points at the core, then nods at the skin; a worker smooths the new face with a rubbing stone
    const kx = 200;
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, pose: t >= S.lateriteT - 0.2 && t < S.coveredT + 1.2 ? 'pointlow' : t >= S.sandsT ? 'thumb' : 'down' });
    T2.cast(ctx, 1000, G0, 70, 50, 0.3);
    KW(ctx, 1000, G0, 1.0, { t, i: 4, flip: true, look: -0.3, face: t >= S.sandsT ? 'smile' : 'neutral', hands: () => { const s2 = Math.sin(t * 6) * 20; return [[30, -300], [70 + s2, -330 + s2 * 0.5]]; }, front: (k2, hl, hr) => rect(k2, hr[0] - 10, hr[1] - 20, 50, 36, '#9A8E7A', 4, 4) });
    label(ctx, 'LATERITE CORE', 540, 420, { t, t0: S.lateriteT, size: 56 });
    label(ctx, 'SANDSTONE SKIN', 540, 560, { t, t0: S.sandsT, size: 56, red: true });
  };

  // shared carving wall (carve + unfinished)
  const RX0 = 160, RY0 = 640, RW_ = 760, RH = 640;
  function carveWall(ctx, t, prog, sketch) {
    dayK();
    masonry(ctx, (k) => k.rect(-20, -20, W + 40, G0 + 20), -20, -20, W + 40, G0 + 20, { col: '#CDBE9C', seed: 91, course: 80 });
    relief(ctx, RX0, RY0, RW_, RH, prog, { sketch, seed: 93 });
    ctx.beginPath(); ctx.rect(RX0, RY0, RW_, RH); T2.stroke(ctx, 6);
    ctx.fillStyle = T2.vGrad(ctx, G0 - 20, H, [[0, '#9A8A6A'], [1, '#6A5E48']]); ctx.fillRect(0, G0 - 20, W, H - G0 + 20);
    // scaffold plank for the upper row
    for (const x of [760, 1040]) { ln(ctx, [[x, 600], [x, G0]], 16, OL); ln(ctx, [[x, 600], [x, G0]], 9, '#B89A5A'); }
    ln(ctx, [[730, 1150], [1070, 1150]], 26, OL); ln(ctx, [[730, 1150], [1070, 1150]], 18, '#A8844E');
  }

  SH.carve = (ctx, t, lt, d) => {
    const n = step01(t, S.carveHits), prog = 0.22 + 0.78 * clamp(n / S.carveHits.length);
    carveWall(ctx, t, prog, false);
    const fr = RX0 + prog * RW_;
    for (const h of S.carveHits) chips(ctx, Math.min(fr, 900), 980, t, h, 0.6, Math.round(h * 5), '230,215,180');
    // worker on the plank chisels the dancers row
    const pk = poundY(t, 0, 1), wx = 900;
    KW(ctx, wx, 1140, 0.9, { t, i: 6, flip: true, look: -0.2, face: t >= S.dancersT ? 'smile' : 'neutral',
      hands: () => [[110, -300], [80 + 20 * (1 - pk), lerp(-400, -330, pk)]],
      front: (k2, hl, hr) => { ln(k2, [[hl[0], hl[1]], [hl[0] + 40, hl[1] - 10]], 7, '#7C8088'); mallet(k2, hr, lerp(-0.5, 0.2, pk), 60); } });
    // Karim chisels the soldiers row below
    const kx = 260, cp = [380, 1240], hit = [lerp(cp[0] - 70, cp[0] - 50, pk), lerp(1250, 1240, pk)];
    const h1 = kL(kx, G0, cp[0] - 20, cp[1] + 6), h2 = kL(kx, G0, hit[0] - 30, hit[1] + 30);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [h1[0], h1[1], -40, 'fist'] : [h2[0], h2[1], 30, 'fist'] });
    ln(ctx, [[cp[0] - 26, cp[1] + 2], [cp[0] + 10, cp[1] - 4]], 7, '#7C8088');
    mallet(ctx, [hit[0] - 30, hit[1] + 30], lerp(-1.2, -0.5, pk), 60);
    for (const h of S.carveHits) chips(ctx, cp[0] + 10, cp[1] - 4, t, h, 0.5, Math.round(h * 3));
    label(ctx, '1,000 m² OF CARVINGS', 680, 580, { t, t0: S.stamp1000, size: 46 });
    label(ctx, 'BATTLES', 635, 665, { t, t0: S.battlesT, size: 42, red: true, rot: -0.05 });
    label(ctx, 'GODS', 760, 665, { t, t0: S.godsT, size: 42, red: true, rot: 0.03 });
    label(ctx, 'DANCERS', 885, 665, { t, t0: S.dancersT, size: 42, red: true, rot: -0.03 });
  };

  SH.towers = (ctx, t, lt, d) => {
    dayK(); daySky(ctx, t, { seed: 19, y0: 260 });
    jungle(ctx, 1240, 11);
    const n = step01(t, S.towerHits), b = 0.3 + 0.7 * clamp(n / S.towerHits.length);
    const AX = 560, AY = 1350, s = 0.8;
    const A = angkor(ctx, AX, AY, s, { build: b });
    // bamboo scaffold around the central tower, up to the building height
    const tb = A.tb - 40 * s, top = A.top;
    ctx.save(); ctx.globalAlpha = 0.9;
    for (const sx of [-1, 1]) for (const k of [0.55, 0.85]) ln(ctx, [[AX + sx * 70 * k * 1.2, tb + 20], [AX + sx * 50 * k, top - 10]], 6, '#8A6A3A');
    for (let y = tb; y > top; y -= 60) ln(ctx, [[AX - 72, y], [AX + 72, y]], 5, '#8A6A3A');
    ctx.restore();
    for (const h of S.towerHits) chips(ctx, AX, top + 10, t, h, 0.5, Math.round(h * 4), '220,205,170');
    KW(ctx, AX + 40, Math.min(tb - 60, top + 140), 0.28, { t, i: 1, look: -0.4, hands: () => [[-60, -360], [-20, -380]] });
    groundV2(ctx, AY - 4, { seed: 95, rows: 6 });
    // 65 m dimension line
    if (t >= S.stamp65 - 0.2) { const a = clamp((t - S.stamp65 + 0.2) / 0.4); ctx.save(); ctx.globalAlpha = a; const y0 = AY, y1 = A.top;
      ln(ctx, [[990, y0], [990, y1]], 8, '#FFD23F'); ln(ctx, [[960, y0], [1020, y0]], 7, '#FFD23F'); ln(ctx, [[960, y1], [1020, y1]], 7, '#FFD23F'); ctx.restore(); }
    // a lotus bud next to the towers
    if (t >= S.lotusT - 0.1) { const a = clamp((t - S.lotusT + 0.1) / 0.3); ctx.save(); ctx.globalAlpha = a; const lx = 840, ly = 640;
      ln(ctx, [[lx, ly + 60], [lx, ly + 180]], 8, '#4F7A3A');
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(lx, ly + 70); ctx.quadraticCurveTo(lx + sd * 60, ly + 10, lx, ly - 60); ctx.closePath(); ctx.fillStyle = '#E79AB0'; ctx.fill(); T2.stroke(ctx, 5); }
      ctx.restore(); }
    const kx = 120;
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, pose: t >= S.lotusT - 0.3 ? 'point' : 'down' });
    label(ctx, 'LOTUS BUDS', 540, 380, { t, t0: S.lotusT, size: 56 });
    label(ctx, '65 m', 540, 500, { t, t0: S.stamp65, size: 64, red: true });
  };

  SH.unfinished = (ctx, t, lt, d) => {
    carveWall(ctx, t, 0.55, true);
    // 30 years as tally marks scratched on the wall
    if (t >= S.stamp30 - 0.2) { const p = clamp((t - S.stamp30 + 0.2) / 1.0); for (let i = 0; i < 6; i++) { const q = clamp(p * 6 - i), x = 220 + i * 110; for (let j = 0; j < 4; j++) chalk(ctx, [[x + j * 16, 1330], [x + j * 16, 1410]], clamp(q * 5 - j), { w: 6, col: '#5E4A30' }); chalk(ctx, [[x - 10, 1400], [x + 60, 1340]], clamp(q * 5 - 4), { w: 6, col: '#5E4A30' }); } }
    // tools left behind on the plank, the worker sits idle on it
    rect(ctx, 790, 1110, 60, 30, '#9A8E7A', 4, 4);
    KW(ctx, 940, 1140, 0.9, { t, i: 6, pose: 'perch', knee: 26, drop: 120, flip: true, look: -0.5, face: t >= S.diedT ? 'wow' : 'neutral' });
    const kx = 260;
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, pose: t >= S.diedT - 0.2 ? 'shrug' : t >= S.neverT - 0.2 ? 'pointlow' : 'down' });
    label(ctx, '~30 YEARS', 540, 400, { t, t0: S.stamp30, size: 60 });
    label(ctx, 'NEVER FINISHED', 540, 540, { t, t0: S.neverT, size: 56, red: true });
  };

  SH.west = (ctx, t, lt, d) => {
    board(ctx, t);
    const t0 = t0Of('west'), p = clamp((t - t0) / 1.2), C = [560, 1000];
    // moat ring, the temple in the middle, the causeway out to the west
    ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = 'rgba(120,190,230,0.55)'; ctx.beginPath(); ctx.rect(C[0] - 320, C[1] - 320, 640, 640); ctx.rect(C[0] - 250, C[1] - 250, 500, 500); ctx.fill('evenodd'); ctx.restore();
    for (const r of [320, 250]) chalk(ctx, [[C[0] - r, C[1] - r], [C[0] + r, C[1] - r], [C[0] + r, C[1] + r], [C[0] - r, C[1] + r], [C[0] - r, C[1] - r]], p, { w: 7 });
    for (const r of [140, 95, 50]) chalk(ctx, [[C[0] - r, C[1] - r], [C[0] + r, C[1] - r], [C[0] + r, C[1] + r], [C[0] - r, C[1] + r], [C[0] - r, C[1] - r]], p * 1.4 - 0.3, { w: 8 });
    chalk(ctx, [[C[0] - 140, C[1] - 24], [C[0] - 360, C[1] - 24]], p * 1.5 - 0.4, { w: 7 }); chalk(ctx, [[C[0] - 140, C[1] + 24], [C[0] - 360, C[1] + 24]], p * 1.5 - 0.4, { w: 7 });
    // compass
    chalk(ctx, [[960, 640], [960, 520]], p, { w: 6 }); chalk(ctx, [[900, 580], [1020, 580]], p, { w: 6 });
    if (p > 0.6) { ctx.save(); ctx.fillStyle = '#F2EEE2'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', 960, 505); ctx.fillText('W', 868, 594); ctx.restore(); }
    // most temples face east (grey), Angkor Wat faces west (yellow)
    if (t < S.westT) { const a = clamp((t - t0 - 0.6) / 0.4); ctx.save(); ctx.globalAlpha = a * 0.6; arrow(ctx, C[0] + 330, C[1], C[0] + 470, C[1], 1, '#B8B2A6', 12); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha = Math.max(0, 0.6 - (t - S.westT) * 1.5); arrow(ctx, C[0] + 330, C[1], C[0] + 470, C[1], 1, '#B8B2A6', 12); ctx.restore(); redX(ctx, C[0] + 410, C[1], 50, t, S.westT); arrow(ctx, C[0] - 370, C[1], C[0] - 520, C[1], clamp((t - S.westT) / 0.35), '#FFD23F', 16); }
    label(ctx, 'FACES WEST', 540, 380, { t, t0: S.westT, size: 58 });
    label(ctx, 'VISHNU', 540, 500, { t, t0: S.vishnu2T, size: 56, red: true });
  };

  SH.outro = (ctx, t, lt, d) => {
    // equinox dawn behind the temple: back light, dark fronts, the sun climbs to the tip of the central tower
    const t0 = t0Of('outro'), su = eio((t - t0) / (S.towerT - t0)), sy = lerp(1120, 345, su);
    setDay({ back: true, sun: [540, sy], warm: '#FFB870', rim: '#FFD9A0', haze: '#C89A9A' });
    ctx.fillStyle = T2.vGrad(ctx, 0, 1200, [[0, '#3E4A7A'], [0.45, '#C77A7A'], [0.75, '#F2B074'], [1, '#F7D08A']]); ctx.fillRect(0, 0, W, 1200);
    sun(ctx, 540, sy, 70, '#FFE7A8');
    T2.range(ctx, 23, 1130, 90, '#6A5A7A', { depth: 0.3, lw: 2 });
    const DK = '#5E4E62';
    angkor(ctx, 540, 1180, 0.8, { col: DK });
    // reflection pool
    ctx.fillStyle = T2.vGrad(ctx, 1180, 1400, [[0, '#E8A07A'], [1, '#6A5A7A']]); ctx.fillRect(0, 1180, W, 220);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 1180, W, 220); ctx.clip(); ctx.globalAlpha = 0.45; ctx.translate(0, 2360); ctx.scale(1, -1); angkor(ctx, 540, 1180, 0.8, { col: DK, lw: 3 }); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 540, 2360 - sy, 60, 24, '#FFE7A8'); ctx.restore();
    for (let k = 0; k < 6; k++) ln(ctx, [[80 + k * 170 + Math.sin(t + k) * 20, 1230 + k * 26], [170 + k * 170 + Math.sin(t + k) * 20, 1230 + k * 26]], 3, 'rgba(255,235,200,0.5)');
    groundV2(ctx, 1400, { seed: 26, rows: 5, c0: '#9A8A6E', c1: '#6E6A4A', c2: '#3E3A2A' });
    palm(ctx, 1010, 1430, 520, 8); palm(ctx, 40, 1420, 380, 4);
    for (const [wx, wi] of [[790, 1], [930, 5]]) { T2.cast(ctx, wx, G0, 60, 40, 0.3); KW(ctx, wx, G0, 1.0, { t: t + wi * 0.2, i: wi, flip: true, look: -0.7, face: t >= S.nineT ? 'laugh' : t >= S.sunT ? 'wow' : 'neutral', point: wi === 1 && t >= S.sunT && t < S.towerT - 0.1 ? [80, -560] : null, pointHand: 'l' }); }
    T2.longShadow(ctx, 200, G0, 150, 380, 0.42);
    K(ctx, { x: 200, y: G0, t, pose: t >= S.photoT - 0.2 ? 'thumb' : t >= S.sunT - 0.2 ? 'point' : 'down' });
    if (t < S.endCard) {
      if (t < S.towerT - 0.05 || t >= S.photoT - 0.4) label(ctx, 'SPRING EQUINOX', 540, 440, { t, t0: S.equinoxT, size: 54 });
      label(ctx, 'BEST SUNRISE SPOT', 540, 580, { t, t0: S.photoT, size: 52, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Taj Mahal', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    }
  };

  // camera angles per shot: [from time, zoom, focus x, focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.stamp10m - 0.05, 2.0, 540, 580]],
    king: [], moat: [], ground: [],
    kulen: [[onHit(S.wedgeHits, S.kulenT), 1.4, 700, 1150]],
    canal: [[S.stamp15t - 0.05, 1.6, 450, 1150], W1(S.canalT - 0.15)],
    rods: [],
    laterite: [[S.lateriteT - 0.6, 2.2, 610, 1350], W1(S.sandsT - 0.15)],
    carve: [[onHit(S.carveHits, S.battlesT), 2.0, 760, 900]],
    towers: [[S.lotusT - 0.05, 1.8, 600, 600], W1(S.stamp65 - 0.15)],
    unfinished: [], west: [],
    outro: [[S.towerT - 0.05, 2.0, 540, 560], W1(S.photoT - 0.4)],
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
