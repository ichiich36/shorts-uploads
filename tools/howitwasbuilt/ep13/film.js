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
  // ---------- the shots ----------
  const t0Of = (n) => S.shots.find((s) => s.name === n).t0;
  const gardenGround = (ctx, y, seed) => groundV2(ctx, y, { seed, rows: 6, c0: '#C9BE8E', c1: '#9AA066', c2: '#5F6A3A' });

  SH.hook = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 3, top: '#6FA6D6', mid: '#BCD8EE', bot: '#F4EAD2', y0: 240 });
    T2.range(ctx, 5, 1120, 80, '#9AA8B0', { depth: 0.6, lw: 2 });
    taj(ctx, 540, 1180, 0.8, { depth: 0.12 });
    gardenGround(ctx, 1170, 7);
    for (const x of [80, 1000]) cypress(ctx, x, 1250, 260);
    // a stream of small workers carrying bricks in the middle distance
    for (let i = 0; i < 5; i++) { const u = ((t * 0.05 + i / 5) % 1), wx = lerp(300, 760, u); MW(ctx, wx, 1236, 0.34, { t: t + i, i: i + 2, step: 1, pose: 'walk', hands: headHands, front: brickLoad(2) }); }
    elephant(ctx, 930, 1320, 180, { t, flip: true, face: t >= S.eleT ? 'wow' : 'neutral' });
    T2.longShadow(ctx, 180, G0, 140, 90, 0.3);
    K(ctx, { x: 180, y: G0, t, pose: t >= S.workersT - 0.2 ? 'point' : 'down' });
    label(ctx, '20,000 WORKERS', 540, 330, { t, t0: S.workersT, size: 54 });
    label(ctx, '1,000 ELEPHANTS', 540, 440, { t, t0: S.eleT, size: 54 });
    label(ctx, '22 YEARS', 540, 550, { t, t0: S.stamp22, size: 60, red: true });
  };

  SH.emperor = (ctx, t, lt, d) => {
    dayT();
    // palace hall in red sandstone with cusped arches, a marble floor
    fortWall(ctx, -20, -20, W + 40, 1360, 11);
    ctx.fillStyle = T2.vGrad(ctx, 1340, H, [[0, '#E8E0D0'], [1, '#B8AE9C']]); ctx.fillRect(0, 1340, W, H - 1340);
    ctx.save(); ctx.globalAlpha = 0.25; for (let x = -40; x < W; x += 140) ln(ctx, [[x, 1340], [x - 120, H]], 3, '#8A7E6A'); ctx.restore();
    // portrait of Mumtaz Mahal in a gilded frame
    { const px = 950, py = 760; ell(ctx, px, py, 100, 130, '#C9A24A', 6); ell(ctx, px, py, 82, 112, '#3E5A6A', 4);
      ell(ctx, px, py - 20, 36, 40, '#F4EEDD', 4); ctx.beginPath(); ctx.moveTo(px - 60, py + 100); ctx.quadraticCurveTo(px - 50, py - 74, px, py - 70); ctx.quadraticCurveTo(px + 50, py - 74, px + 60, py + 100); ctx.closePath(); ctx.fillStyle = 'rgba(220,120,150,0.85)'; ctx.fill(); T2.stroke(ctx, 4);
      ell(ctx, px, py - 20, 36, 40, '#F4EEDD', 4); ln(ctx, [[px - 12, py - 22], [px - 6, py - 22]], 3); ln(ctx, [[px + 6, py - 22], [px + 12, py - 22]], 3); }
    // the emperor on a low throne, a courtier with a fan behind him
    const TY = 1330; T2.cast(ctx, 700, TY + 120, 200, 30, 0.3); rect(ctx, 590, TY, 220, 110, '#C9A24A', 6, 6); rect(ctx, 600, TY - 160, 200, 30, '#8C2A2A', 5, 8);
    const sad = t >= S.lostT - 0.1 && t < S.orderT - 0.2;
    MW(ctx, 700, TY, 1.05, { t, i: 1, col: '#E6D6B0', pose: 'perch', knee: 28, drop: 110 / 1.05, look: sad ? 0.8 : -0.6, face: t >= S.beautT ? 'smile' : 'neutral', point: t >= S.orderT ? [-170, -330] : null, pointHand: 'l' });
    // turban with a jewel
    { const hx = 700 + 8, hy = TY + 186 * 1.05 - 1.05 * 455; ell(ctx, hx, hy, 46, 26, '#F2E6CC', 5); ell(ctx, hx + 8, hy - 6, 9, 11, '#C23B2E', 3); ln(ctx, [[hx + 8, hy - 16], [hx + 22, hy - 48]], 5, '#F4EEDD'); }
    if (sad) { const e = (t - S.lostT) % 1.2; ctx.save(); ctx.globalAlpha = 1 - e / 1.2; ell(ctx, 726, TY + 186 * 1.05 - 1.05 * 414 + 20 + e * 50, 6, 9, '#7FC3E8', 2); ctx.restore(); }
    // Karim presents the plan on a sheet of paper
    const pl = [300, 1120];
    const hk = kL(230, G0, pl[0] + 6, pl[1] + 70), hk2 = kL(230, G0, pl[0] + 150, pl[1] + 70);
    T2.longShadow(ctx, 230, G0, 140, 90, 0.3);
    K(ctx, { x: 230, y: G0, t, arms: (side) => side === 1 ? [hk2[0], hk2[1], -40, 'fist'] : [hk[0], hk[1], -30, 'fist'] });
    rect(ctx, pl[0], pl[1], 170, 130, '#F4EBD2', 4, 3);
    chalk(ctx, [[320, 1230], [450, 1230]], clamp((t - S.orderT) / 0.4), { w: 4, col: '#5E4A2A' });
    chalk(ctx, [[350, 1230], [350, 1190], [365, 1170], [385, 1150], [405, 1170], [420, 1190], [420, 1230]], clamp((t - S.orderT - 0.2) / 0.8), { w: 4, col: '#5E4A2A' });
    chalk(ctx, [[330, 1230], [330, 1150]], clamp((t - S.orderT - 0.8) / 0.3), { w: 3, col: '#5E4A2A' }); chalk(ctx, [[440, 1230], [440, 1150]], clamp((t - S.orderT - 0.8) / 0.3), { w: 3, col: '#5E4A2A' });
    label(ctx, 'AD 1631', 540, 420, { t, t0: S.stamp1631, size: 64 });
    label(ctx, 'FOR MUMTAZ MAHAL', 540, 560, { t, t0: S.mumtazT, size: 52, red: true });
  };

  SH.wells = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 5, y0: 200 });
    const GY = 1150;
    T2.range(ctx, 9, GY - 30, 90, '#9AA8B0', { depth: 0.6, lw: 2 });
    // cut through the ground: soil, a wet layer, the river on the right
    ctx.fillStyle = T2.vGrad(ctx, GY, H, [[0, '#A07A52'], [0.5, '#7E5E40'], [1, '#5E4630']]); ctx.fillRect(0, GY, W, H - GY);
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#4E7E9A'; ctx.fillRect(0, 1560, 800, 360); ctx.restore();
    for (let i = 0; i < 60; i++) T2.pebble(ctx, hash(i, 1) * 1080, GY + 40 + hash(i, 2) * 700, 5 + 6 * hash(i, 3), 300 + i, '#8E6E4A');
    riverBand(ctx, GY + 10, 1450, t, { c0: '#9CC4BE', c1: '#4E7E78', x0: 820, x1: 1280 });
    ln(ctx, [[0, GY], [820, GY]], 6, '#5E4630'); ctx.fillStyle = '#8E9A56'; ctx.fillRect(0, GY - 10, 820, 12);
    // three wells: shafts filled with stones as the hits land
    const n = step01(t, S.digHits), N = S.digHits.length;
    for (const [i, wx] of [[0, 260], [1, 460], [2, 660]].map(([i, x]) => [i, x])) {
      ctx.fillStyle = '#3E2E22'; ctx.fillRect(wx - 55, GY, 110, 640); ln(ctx, [[wx - 55, GY], [wx - 55, GY + 640], [wx + 55, GY + 640], [wx + 55, GY]], 5);
      const f = clamp(n / N * 1.1 - i * 0.12), top = GY + 640 - 620 * f;
      ctx.save(); ctx.beginPath(); ctx.rect(wx - 52, top, 104, GY + 637 - top); ctx.clip();
      for (let r = 0; r < 26; r++) for (let q = 0; q < 4; q++) { const sx = wx - 40 + q * 27 + (r % 2) * 12, sy = GY + 625 - r * 25; if (sy > top - 20) T2.pebble(ctx, sx, sy, 13, i * 200 + r * 4 + q, q % 2 ? '#9A9488' : '#B2AA9A'); }
      ctx.restore();
    }
    // workers at the top drop stones in, Karim tips a basket into the first well
    for (const [wx, i, fl] of [[460, 2, false], [660, 5, true]]) {
      const pk = poundY(t + i * 0.13, 0, 1);
      T2.cast(ctx, wx + (fl ? 80 : -80), GY, 50, 30, 0.3);
      MW(ctx, wx + (fl ? 80 : -80), GY, 0.8, { t, i, flip: fl, look: 0.4, face: t >= S.stoneT ? 'smile' : 'neutral', hands: () => [[70, lerp(-330, -280, pk)], [100, lerp(-320, -270, pk)]], front: (k2, hl, hr) => { ell(k2, hr[0] + 10, hr[1] + 30, 34, 26, '#B08A4A', 4); } });
      for (const h of S.digHits) chips(ctx, wx, GY + 30, t, h + i * 0.13, 0.5, Math.round(h * 7) + i, '170,160,140');
    }
    const kx = 120, KY = GY, tip = rise(t, t0Of('wells') + 0.6, 0.6);
    const hb = [lerp(200, 225, tip), lerp(KY - 230, KY - 200, tip)], a1 = kL(kx, KY, hb[0] - 10, hb[1] + 10), a2 = kL(kx, KY, hb[0] + 20, hb[1] - 20);
    K(ctx, { x: kx, y: KY, t, arms: (side) => side === 1 ? [a2[0], a2[1], -30, 'fist'] : [a1[0], a1[1], 30, 'fist'] });
    ctx.save(); ctx.translate(hb[0] + 20, hb[1]); ctx.rotate(lerp(0, 0.9, tip)); T2.roundPoly(ctx, [[-50, -30], [50, -30], [38, 30], [-38, 30]], 8, 3); ctx.fillStyle = T2.litGrad(ctx, -50, -30, 100, 60, '#B08A4A'); ctx.fill(); T2.stroke(ctx, 4); ctx.restore();
    label(ctx, 'YAMUNA RIVER', 820, 420, { t, t0: S.yamunaT, size: 50 });
    label(ctx, 'WELLS FILLED WITH STONE', 540, 560, { t, t0: S.stoneT, size: 48, red: true });
  };

  SH.platform = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 7, y0: 220 });
    T2.range(ctx, 11, 1080, 90, '#9AA8B0', { depth: 0.6, lw: 2 });
    // the brick plinth with arcade vaults, growing course by course
    const n = step01(t, S.brickHits), top = lerp(1180, 900, clamp(0.25 + 0.75 * n / S.brickHits.length));
    groundV2(ctx, 1380, { seed: 13, rows: 6, c0: '#C8B88C', c1: '#A6A06A', c2: '#6E7046' });
    const P0 = 330, P1 = W + 40;
    masonry(ctx, (k) => { k.rect(P0, top, P1 - P0, 1390 - top); for (let x = P0 + 90; x < P1 - 60; x += 200) { k.moveTo(x, 1390); parch(k, x + 50, 1390, 100, Math.min(220, 1390 - top - 60)); k.closePath(); } }, P0, top, P1 - P0, 1390 - top, { col: BRK, seed: 17, course: 22 });
    // flood marker: water line on a gauge pole, the platform top above it
    if (t >= S.floodT - 0.3) { const a = clamp((t - S.floodT + 0.3) / 0.4); ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(110,170,210,0.45)'; ctx.fillRect(0, 1290, W, 100); ctx.setLineDash([22, 14]); ln(ctx, [[0, 1290], [W, 1290]], 7, '#6FB6E0'); ctx.setLineDash([]);
      arrow(ctx, 700, 1270, 700, top + 30, 1, '#FFD23F', 12); ctx.restore(); }
    // a worker on top lays bricks on the hits; Karim brings a stack
    const pk = poundY(t, 0, 1);
    T2.cast(ctx, 760, top, 60, 30, 0.3);
    MW(ctx, 760, top, 0.75, { t, i: 3, look: -0.2, face: t >= S.floodT ? 'smile' : 'neutral', hands: () => [[90, lerp(-300, -200, pk)], [120, lerp(-290, -190, pk)]], front: (k2, hl, hr) => trowel(k2, hr, lerp(-0.4, 0.6, pk), 1) });
    for (const h of S.brickHits) chips(ctx, 860, top - 4, t, h, 0.5, Math.round(h * 3), '200,120,80');
    T2.longShadow(ctx, 190, G0, 140, 90, 0.3);
    K(ctx, { x: 190, y: G0, t, pose: t >= S.floodT - 0.2 ? 'point' : t >= S.brickT - 0.2 ? 'pointlow' : 'down' });
    T2.cast(ctx, 330, 1560, 80, 16, 0.3); for (let i = 0; i < 5; i++) rect(ctx, 270 + (i % 2) * 10, 1540 - i * 20, 120, 20, BRK, 4, 2);
    label(ctx, 'BRICK PLATFORM', 540, 420, { t, t0: S.brickT, size: 56 });
    label(ctx, 'ABOVE THE FLOODS', 540, 560, { t, t0: S.floodT, size: 54, red: true });
  };

  SH.marble = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 9, top: '#7FB2DE', mid: '#CFE0EC', bot: '#F6E6C8', y0: 260 });
    T2.range(ctx, 13, 1110, 160, '#B89A80', { depth: 0.45, lw: 2 });
    groundV2(ctx, 1150, { seed: 19, rows: 7, c0: '#D8C49A', c1: '#BCA77A', c2: '#8C7A58', grass: '#A4A060' });
    // the road
    ctx.fillStyle = T2.vGrad(ctx, 1330, 1460, [[0, '#C9B48E'], [1, '#B09A72']]); ctx.fillRect(0, 1330, W, 130);
    // far away: an ox cart on the same road
    { const fx = lerp(820, 520, clamp(lt / d)); cart(ctx, fx + 70, 1200, 0.3, t); ox(ctx, fx - 10, 1200, 52, { t, walk: 1, flip: true }); ox(ctx, fx - 30, 1206, 52, { t: t + 0.4, walk: 1, flip: true }); }
    // the elephant hauls the marble cart, a driver walks beside it
    const ex = lerp(860, 600, clamp(lt / d)), EY = 1430;
    cart(ctx, ex + 380, EY, 0.95, t);
    rope(ctx, [[ex + 160, EY - 230], [ex + 160, EY - 150], [ex + 160, EY - 140]], 3); rope(ctx, [[ex + 140, EY - 200], [ex + 160, EY - 70]], 4);
    elephant(ctx, ex, EY, 300, { t, walk: 1, flip: true });
    T2.cast(ctx, ex - 330, EY + 6, 50, 26, 0.3);
    MW(ctx, ex - 330, EY + 6, 0.62, { t, i: 6, step: 1, pose: 'walk', flip: true, look: 0.4, face: t >= S.ele2T ? 'smile' : 'neutral' });
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: t >= S.makranaT - 0.2 ? 'point' : 'down' });
    label(ctx, 'MAKRANA', 540, 420, { t, t0: S.makranaT, size: 58 });
    label(ctx, '300+ km', 540, 560, { t, t0: S.stamp300, size: 62, red: true });
  };

  SH.ramp = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 11, y0: 220 });
    T2.range(ctx, 15, 1060, 90, '#9AA8B0', { depth: 0.6, lw: 2 });
    taj(ctx, 860, 1100, 0.5, { build: 0.42, depth: 0.15, minarets: false });
    groundV2(ctx, 1095, { seed: 21, rows: 7, c0: '#C8B88C', c1: '#A6A06A', c2: '#6E7046' });
    // the ramp of packed earth climbing from the left to the building site
    const rp = [[-40, 1230], [700, 900], [700, 940], [-40, 1330]];
    T2.roundPoly(ctx, rp, 8, 5); ctx.fillStyle = T2.litGrad(ctx, -40, 900, 740, 430, '#A8845A'); ctx.fill(); T2.stroke(ctx, 5);
    ctx.save(); ctx.globalAlpha = 0.3; for (let k = 1; k < 6; k++) { const y0 = lerp(1230, 1330, k / 6), y1 = lerp(900, 940, k / 6); ln(ctx, [[-40, y0], [700, y1]], 3, '#6E5034'); } ctx.restore();
    const rampY = (x) => lerp(1230, 900, (x + 40) / 740) + 4;
    // two oxen drag a block up the ramp
    { const bx = lerp(140, 470, clamp(lt / d)), by = rampY(bx); ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.42); T2.stone(ctx, -60, -60, 120, 60, { col: MARB, seed: 71, lw: 4 }); ctx.restore();
      for (const [ox0, k] of [[110, 0], [150, 0.4]]) { const xx = bx + ox0; ctx.save(); ctx.translate(xx, rampY(xx)); ctx.rotate(-0.42); ox(ctx, 0, 0, 70, { t: t + k, walk: 1 }); ctx.restore(); }
      rope(ctx, [[bx + 30, by - 30], [bx + 90, rampY(bx + 90) - 40]], 3); }
    // Karim pounds the earth with a rammer, a worker carries a basket of earth up
    const pk = poundY(t, 0, 1), kx = 330, rx = kx + 90, ry = lerp(G0 - 300, G0 - 12, pk);
    const hu = kL(kx, G0, rx, ry - 150), hd = kL(kx, G0, rx, ry - 60);
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [hu[0], hu[1], -30, 'fist'] : [hd[0], hd[1], 30, 'fist'] });
    ln(ctx, [[rx, ry - 230], [rx, ry - 20]], 14); ln(ctx, [[rx, ry - 230], [rx, ry - 20]], 8, '#8A5A33'); rect(ctx, rx - 34, ry - 24, 68, 30, '#6E6658', 5, 6);
    for (const h of S.ramHits) chips(ctx, rx, G0 - 4, t, h, 0.8, Math.round(h * 5), '150,110,70');
    T2.cast(ctx, 900, G0, 60, 40, 0.3);
    MW(ctx, 900, G0, 1.0, { t, i: 1, flip: true, look: -0.5, face: t >= S.stamp15 ? 'wow' : 'neutral', hands: headHands, front: (k2) => { ell(k2, 0, -500, 70, 40, '#B08A4A', 4); ell(k2, 0, -520, 60, 16, '#8C6A46', 0); } });
    label(ctx, 'PACKED EARTH RAMP', 540, 420, { t, t0: S.rampT, size: 52 });
    label(ctx, '15 km LONG', 540, 560, { t, t0: S.stamp15, size: 60, red: true });
  };

  SH.dome = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 13, y0: 220 });
    T2.range(ctx, 17, 1250, 80, '#9AA8B0', { depth: 0.6, lw: 2 });
    const brick = t < S.wrapT - 0.1 ? 1 : 1 - eio((t - S.wrapT + 0.1) / 1.0);
    const A = taj(ctx, 540, 1250, 0.8, { brick, depth: 0.05 });
    gardenGround(ctx, 1245, 23);
    if (t >= S.stamp73 - 0.2) { const a = clamp((t - S.stamp73 + 0.2) / 0.4); ctx.save(); ctx.globalAlpha = a; const y0 = 1250, y1 = A.top;
      ln(ctx, [[1052, y0], [1052, y1]], 8, '#FFD23F'); ln(ctx, [[1030, y0], [1070, y0]], 7, '#FFD23F'); ln(ctx, [[1030, y1], [1070, y1]], 7, '#FFD23F'); ctx.restore(); }
    T2.longShadow(ctx, 120, G0, 140, 90, 0.3);
    K(ctx, { x: 120, y: G0, t, pose: t >= S.domeT - 0.2 ? 'point' : 'down' });
    T2.cast(ctx, 970, G0, 60, 40, 0.3);
    MW(ctx, 970, G0, 1.0, { t, i: 2, flip: true, look: -0.6, face: t >= S.stamp73 ? 'wow' : 'neutral', point: t >= S.wrapT && t < S.stamp73 + 0.6 ? [150, -560] : null, pointHand: 'l' });
    label(ctx, 'BRICK INSIDE', 540, 420, { t, t0: S.brickInT, size: 56 });
    label(ctx, '73 m', 540, 560, { t, t0: S.stamp73, size: 66, red: true });
  };

  // a carved marble flower: stem, leaves, five petals; inlay k = number of petals filled with coloured stone
  const STONES = ['#C23B2E', '#3E7A5A', '#2E5A9A', '#D9A441', '#8C4A8A', '#C2563A', '#4F9A7A'];
  function flower(ctx, cx, cy, r, carved, inlay, seed = 1) {
    const C = (pts, w) => chalk(ctx, pts, carved, { w, col: '#8E8676' });
    C([[cx, cy + r * 1.6], [cx, cy + r * 0.3]], Math.max(4, r * 0.06));
    for (const sd of [-1, 1]) { const lf = [[cx, cy + r * 1.2], [cx + sd * r * 0.5, cy + r * 0.95], [cx + sd * r * 0.75, cy + r * 1.1], [cx + sd * r * 0.4, cy + r * 1.25], [cx, cy + r * 1.2]]; C(lf, Math.max(3, r * 0.04)); if (inlay > 5 + (sd > 0 ? 1 : 0)) { ctx.beginPath(); lf.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = STONES[1]; ctx.fill(); T2.stroke(ctx, 3); } }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + [-0.62, 0.62, -0.3, 0.3, 0][i], px = cx + Math.cos(a) * r * 0.5, py = cy + Math.sin(a) * r * 0.5;
      if (inlay > i) { ctx.beginPath(); ctx.ellipse(px, py, r * 0.2, r * 0.46, a + Math.PI / 2, 0, Math.PI * 2); ctx.fillStyle = T2.litGrad(ctx, px - r * 0.3, py - r * 0.4, r * 0.6, r * 0.8, STONES[(i * 2 + seed) % STONES.length]); ctx.fill(); T2.stroke(ctx, 3); }
      else if (carved > 0) { ctx.save(); ctx.globalAlpha = carved; ctx.beginPath(); ctx.ellipse(px, py, r * 0.2, r * 0.46, a + Math.PI / 2, 0, Math.PI * 2); ctx.strokeStyle = '#8E8676'; ctx.lineWidth = Math.max(3, r * 0.04); ctx.stroke(); ctx.restore(); }
    }
    ell(ctx, cx, cy, r * 0.14, r * 0.14, inlay > 0 ? '#D9A441' : 'rgba(0,0,0,0)', carved > 0 ? 3 : 0);
  }

  SH.inlay = (ctx, t, lt, d) => {
    dayT();
    // a marble wall panel in a red sandstone frame; workshop floor
    fortWall(ctx, -20, -20, W + 40, G0 - 30, 29);
    rect(ctx, 400, 560, 620, 720, MARB, 6, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(400, 560, 620, 720); ctx.clip(); ctx.strokeStyle = 'rgba(150,140,120,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(400 + hash(i, 1) * 620, 560); ctx.bezierCurveTo(400 + hash(i, 2) * 620, 800, 400 + hash(i, 3) * 620, 1000, 400 + hash(i, 4) * 620, 1280); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = T2.vGrad(ctx, G0 - 30, H, [[0, '#C9BFAE'], [1, '#8E8676']]); ctx.fillRect(0, G0 - 30, W, H - G0 + 30);
    const carved = clamp((t - t0Of('inlay') - 0.3) / 1.4) * 0.6 + 0.4 * clamp(step01(t, S.chiselHits) / S.chiselHits.length);
    const inl = Math.round(7 * clamp(step01(t, S.inlayHits) / S.inlayHits.length)) + (t >= S.inlayHits[0] ? 0 : 0);
    flower(ctx, 710, 860, 210, carved, inl, 2);
    for (const h of S.inlayHits) { const e = t - h; if (e >= 0 && e < 0.5) { ctx.save(); ctx.globalAlpha = 1 - e / 0.5; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ln(ctx, [[710 + Math.cos(a) * (80 + e * 200), 860 + Math.sin(a) * (80 + e * 200)], [710 + Math.cos(a) * (110 + e * 220), 860 + Math.sin(a) * (110 + e * 220)]], 6, '#FFF1B0'); } ctx.restore(); } }
    // Karim chisels a small flower on a slab at the workbench
    rect(ctx, 90, 1330, 380, 30, '#8A5A33', 5, 3); for (const x of [110, 440]) ln(ctx, [[x, 1360], [x, G0 - 20]], 12, '#6E4A2A');
    rect(ctx, 250, 1296, 180, 34, MARB, 4, 2);
    const pk = poundY(t, 0, 1), cp = [330, 1300], hit = [lerp(290, 304, pk), lerp(1230, 1262, pk)];
    const h1 = kL(200, G0, cp[0] - 10, cp[1] - 6), h2 = kL(200, G0, hit[0] - 14, hit[1] + 4);
    T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
    K(ctx, { x: 200, y: G0, t, arms: (side) => side === 1 ? [h1[0], h1[1], -40, 'fist'] : [h2[0], h2[1], 30, 'fist'] });
    ln(ctx, [[cp[0] - 14, cp[1] - 26], [cp[0] + 4, cp[1] - 2]], 6, '#7C8088');
    mallet(ctx, [hit[0] - 14, hit[1] + 4], lerp(-1.2, -0.3, pk), 50);
    for (const h of S.chiselHits) chips(ctx, cp[0] + 4, cp[1] - 4, t, h, 0.5, Math.round(h * 3));
    // a worker brings a tray of coloured stones
    T2.cast(ctx, 990, G0, 60, 40, 0.3);
    MW(ctx, 990, G0, 1.0, { t, i: 5, flip: true, look: -0.5, face: t >= S.stamp28 ? 'smile' : 'neutral', hands: () => [[70, -300], [20, -300]], front: (k2, hl) => { rect(k2, hl[0] - 10, hl[1] - 26, 110, 20, '#8A5A33', 4, 3); for (let k = 0; k < 5; k++) ell(k2, hl[0] + 6 + k * 20, hl[1] - 34, 9, 7, STONES[k], 2); } });
    label(ctx, 'FLOWERS IN MARBLE', 700, 420, { t, t0: S.flowersT, size: 50 });
    label(ctx, '28 KINDS OF STONES', 700, 1420, { t, t0: S.stamp28, size: 50, red: true });
  };

  SH.letters = (ctx, t, lt, d) => {
    board(ctx, t);
    const p = clamp((t - t0Of('letters')) / 1.0), cx = 600;
    // the gate: rectangle frame with a pointed arch, a band of writing around the arch
    chalk(ctx, [[cx - 260, 1460], [cx - 260, 700], [cx + 260, 700], [cx + 260, 1460]], p, { w: 9 });
    { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; const x = cx - 150 + 300 * u; const y = u < 0.5 ? lerp(1460, 1000, Math.min(1, u * 2.2)) : lerp(1460, 1000, Math.min(1, (1 - u) * 2.2)); pts.push([x, y]); } }
    ctx.save(); ctx.globalAlpha = p; ctx.beginPath(); parch(ctx, cx, 1460, 300, 520); ctx.strokeStyle = '#F2EEE2'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
    // writing band: rows of letters, getting taller towards the top
    const rows = [[1400, 16], [1250, 26], [1090, 40], [920, 56]];
    rows.forEach(([y, h], r) => { const q = clamp(p * 1.6 - r * 0.12); for (const sd of [-1, 1]) { const x0 = cx + sd * 210; for (let k = 0; k < 3; k++) { const yy = y - k * (h + 14); if (yy < 730) continue; chalk(ctx, [[x0 - 18, yy], [x0 - 6, yy - h], [x0 + 4, yy - h * 0.2], [x0 + 18, yy - h]], q, { w: 4 + h * 0.08, col: '#F7E3A0' }); } } });
    for (let k = 0; k < 6; k++) { const x0 = cx - 150 + k * 60; chalk(ctx, [[x0, 780], [x0 + 12, 780 - 70], [x0 + 26, 780 - 14], [x0 + 40, 780 - 70]], clamp(p * 1.6 - 0.6), { w: 9, col: '#F7E3A0' }); }
    // an eye at the bottom left, sight lines up to the band
    const e = clamp((t - S.belowT + 0.2) / 0.4);
    if (e > 0) { ctx.save(); ctx.globalAlpha = e; chalk(ctx, [[110, 1500], [150, 1475], [190, 1500], [150, 1525], [110, 1500]], 1, { w: 6 }); ell(ctx, 150, 1500, 12, 12, '#F2EEE2', 0);
      for (const y of [1380, 1100, 800]) { ctx.setLineDash([14, 12]); ln(ctx, [[190, 1495], [cx - 210, y - 20]], 4, 'rgba(242,238,226,0.7)'); } ctx.setLineDash([]); ctx.restore(); }
    // the size arrow: bigger up high
    if (t >= S.biggerT - 0.1) arrow(ctx, cx + 320, 1400, cx + 320, 820, clamp((t - S.biggerT + 0.1) / 0.5), '#FFD23F', 14);
    if (t >= S.evenT) for (const y of [1380, 1100, 800]) chalk(ctx, [[cx + 360, y - 30], [cx + 400, y - 30]], clamp((t - S.evenT) / 0.3), { w: 8, col: '#9BE07A' });
    label(ctx, 'BIGGER UP HIGH', 540, 400, { t, t0: S.biggerT, size: 54 });
    label(ctx, 'LOOKS EVEN FROM BELOW', 540, 530, { t, t0: S.evenT, size: 48, red: true });
  };

  SH.minarets = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 15, y0: 220 });
    const quake = t >= S.quakeT - 0.1 && t < S.awayT + 0.6, sx = quake ? Math.sin(t * 60) * 6 : 0;
    ctx.save(); ctx.translate(sx, 0);
    T2.range(ctx, 19, 1250, 80, '#9AA8B0', { depth: 0.6, lw: 2 });
    const lean = clamp((t - S.leanT + 0.2) / 0.6);
    taj(ctx, 540, 1250, 0.8, { lean, depth: 0.05 });
    gardenGround(ctx, 1245, 25);
    // dashed plumb lines next to the minarets
    if (lean > 0) { ctx.save(); ctx.globalAlpha = lean; ctx.setLineDash([16, 12]); for (const sd of [-1, 1]) ln(ctx, [[540 + sd * 336, 1197], [540 + sd * 336, 840]], 4, '#3A6FB0'); ctx.restore(); }
    // ghost minarets falling outward, away from the tomb
    const fa = eio((t - S.awayT + 0.3) / 0.8);
    if (fa > 0) for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.45; minaret(ctx, 540 + sd * 336, 1197, 0.8, sd * (0.1 + fa * 0.45), '#F2EEE6', 4, '#5A5048'); ctx.restore(); arrow(ctx, 540 + sd * 320, 880, 540 + sd * 420, 960, fa, '#C23B2E', 12); }
    ctx.restore();
    T2.longShadow(ctx, 110, G0, 140, 90, 0.3);
    K(ctx, { x: 110, y: G0, t, pose: quake ? 'shrug' : t >= S.leanT - 0.2 ? 'point' : 'down' });
    T2.cast(ctx, 985, G0, 60, 40, 0.3);
    MW(ctx, 985, G0, 1.0, { t, i: 4, flip: true, look: -0.6, face: t >= S.quakeT ? 'wow' : 'neutral' });
    label(ctx, 'LEAN OUTWARD', 540, 400, { t, t0: S.leanT, size: 56 });
    label(ctx, 'FALL AWAY FROM THE TOMB', 540, 530, { t, t0: S.awayT, size: 46, red: true });
  };

  SH.scaffold = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 17, y0: 220 });
    T2.range(ctx, 21, 1250, 80, '#9AA8B0', { depth: 0.6, lw: 2 });
    taj(ctx, 540, 1250, 0.8, { scaf: 1, depth: 0.05 });
    gardenGround(ctx, 1245, 27);
    // spare brick stacks on the ground
    for (const [x, n] of [[330, 5], [760, 4]]) { T2.cast(ctx, x, 1300, 80, 16, 0.3); for (let i = 0; i < n; i++) rect(ctx, x - 70 + (i % 2) * 10, 1290 - i * 18, 140, 18, BRK, 3, 2); }
    T2.longShadow(ctx, 120, G0, 140, 90, 0.3);
    K(ctx, { x: 120, y: G0, t, pose: t >= S.yearsT - 0.3 ? 'shrug' : t >= S.scaffT - 0.2 ? 'point' : 'down' });
    T2.cast(ctx, 975, G0, 60, 40, 0.3);
    MW(ctx, 975, G0, 1.0, { t, i: 0, flip: true, look: -0.7, face: t >= S.hugeT ? 'wow' : 'neutral' });
    label(ctx, 'BRICK SCAFFOLDING', 540, 400, { t, t0: S.scaffT, size: 54 });
    label(ctx, 'YEARS TO CLEAR?', 540, 530, { t, t0: S.yearsT, size: 54, red: true });
  };

  SH.legend = (ctx, t, lt, d) => {
    dayT(); daySky(ctx, t, { seed: 19, y0: 220 });
    T2.range(ctx, 23, 1150, 70, '#9AA8B0', { depth: 0.6, lw: 2 });
    taj(ctx, 330, 1150, 0.42, { scaf: 1, depth: 0.35 });
    // fort wall with a balcony (jharokha) on the right; the emperor speaks from it
    fortWall(ctx, 600, 440, 520, 760, 37);
    rect(ctx, 680, 880, 300, 40, '#C9785A', 5, 4); for (let x = 700; x < 970; x += 34) ln(ctx, [[x, 880], [x, 830]], 6, '#8E4A32');
    ctx.beginPath(); parch(ctx, 830, 880, 260, 360); ctx.closePath(); ctx.fillStyle = 'rgba(60,20,10,0.55)'; ctx.fill(); T2.stroke(ctx, 5);
    MW(ctx, 830, 880, 0.8, { t, i: 1, col: '#E6D6B0', look: -0.6, face: t >= S.keepT ? 'smile' : 'neutral', point: t >= S.legendT ? [120, -480] : null, pointHand: 'l', flip: true });
    { const hx = 830 - 8, hy = 880 - 0.8 * 455; ell(ctx, hx, hy, 36, 20, '#F2E6CC', 4); ell(ctx, hx - 6, hy - 4, 7, 8, '#C23B2E', 2); }
    for (let x = 700; x < 970; x += 34) ln(ctx, [[x, 880], [x, 835]], 6, '#8E4A32'); ln(ctx, [[680, 835], [980, 835]], 8, '#8E4A32');
    groundV2(ctx, 1200, { seed: 29, rows: 7 });
    // the crowd: they cheer, then each grabs a brick
    const grab = t >= S.brick2T;
    for (const [x, y, s, i] of [[500, 1400, 0.75, 2], [900, 1400, 0.75, 5], [600, G0, 1.0, 4], [800, G0, 1.0, 6], [1000, G0, 1.0, 0]]) {
      T2.cast(ctx, x, y, 60 * s, 40 * s, 0.3);
      MW(ctx, x, y, s, { t: t + i * 0.3, i, flip: true, look: -0.3, face: t >= S.keepT ? 'laugh' : 'wow', hands: grab ? headHands : null, front: grab ? brickLoad(1 + (i % 2)) : null, nod: t >= S.keepT ? 1 : 0 });
    }
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.carriedT ? 'thumb' : 'down' });
    label(ctx, 'LEGEND SAYS', 380, 400, { t, t0: S.legendT, size: 50 });
    label(ctx, 'KEEP EVERY BRICK!', 380, 530, { t, t0: S.keepT, size: 50, red: true });
  };

  SH.outro = (ctx, t, lt, d) => {
    const t0 = t0Of('outro'), night = t >= S.nightT - 0.1 && t < S.nightT + 0.8, morn = t >= S.nightT + 0.8;
    const scaf = morn ? 0 : night ? 0.4 * (1 - clamp((t - S.nightT + 0.1) / 0.9)) : 1 - 0.6 * clamp((t - t0) / (S.nightT - t0));
    if (!morn) {
      // sunset (then night): light from behind the tomb, long shadows towards us
      setDay({ back: true, sun: [540, 900], warm: '#FFB870', rim: '#FFD9A0', haze: '#D8A88E' });
      ctx.fillStyle = T2.vGrad(ctx, 0, 1250, night ? [[0, '#0E1530'], [1, '#2A3560']] : [[0, '#4E5D8E'], [0.45, '#E48C6A'], [0.8, '#F7C27A'], [1, '#F7D08A']]); ctx.fillRect(0, 0, W, 1250);
      if (night) { for (let i = 0; i < 40; i++) ell(ctx, hash(i, 1) * W, hash(i, 2) * 800, 2.5, 2.5, '#FFF6D8', 0); ell(ctx, 860, 260, 46, 46, '#F4EED8', 0); ell(ctx, 878, 250, 40, 40, '#1A2448', 0); }
      else sun(ctx, 760, 900, 70, '#FFE3A0');
    } else {
      // the next morning: soft dawn light from the left
      setDay({ haze: '#F0D8C8', warm: '#FFD9B0' });
      ctx.fillStyle = T2.vGrad(ctx, 0, 1250, [[0, '#86B4DA'], [0.6, '#F4D6C2'], [1, '#FBE6C4']]); ctx.fillRect(0, 0, W, 1250);
      sun(ctx, 140, 880, 60, '#FFF0C0');
    }
    T2.range(ctx, 27, 1180, 70, night ? '#3A4060' : '#8E8AA0', { depth: 0.5, lw: 2 });
    taj(ctx, 540, 1180, 0.8, { scaf, col: night ? '#8E96B8' : !morn ? '#F0D8C4' : MARB, depth: 0.05 });
    // reflecting pool
    ctx.fillStyle = T2.vGrad(ctx, 1180, 1380, night ? [[0, '#2A3560'], [1, '#141A34']] : [[0, '#E8B08A'], [1, '#7A8AA8']]); ctx.fillRect(0, 1180, W, 200);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 1180, W, 200); ctx.clip(); ctx.globalAlpha = 0.35; ctx.translate(0, 2360); ctx.scale(1, -1); taj(ctx, 540, 1180, 0.8, { scaf, col: night ? '#8E96B8' : MARB, lw: 3, depth: 0.1 }); ctx.restore();
    groundV2(ctx, 1380, { seed: 31, rows: 5, c0: night ? '#4A4A5A' : '#B9A06E', c1: night ? '#3A3A4A' : '#8E8450', c2: night ? '#2A2A36' : '#4E5230' });
    if (night) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#0A0E24'; ctx.fillRect(0, 1380, W, H - 1380); ctx.restore(); }
    // evening: people walk off with bricks
    if (!morn && !night) for (let i = 0; i < 4; i++) { const u = clamp((t - t0) * 0.35 + i * 0.22), x = lerp(620 + i * 40, 1180, u); if (x < 1140) MW(ctx, x, 1470 - i * 10, 0.8, { t: t + i, i: i + 1, step: 1, pose: 'walk', hands: headHands, front: brickLoad(2 + (i % 2)) }); }
    if (morn) for (const [wx, wi] of [[800, 1], [940, 5]]) { T2.cast(ctx, wx, G0, 60, 40, 0.3); MW(ctx, wx, G0, 1.0, { t: t + wi * 0.2, i: wi, flip: true, look: -0.7, face: t >= S.fastestT ? 'laugh' : 'wow', nod: t >= S.fastestT ? 1 : 0 }); }
    T2.longShadow(ctx, 200, G0, 150, morn ? 200 : 380, 0.42);
    K(ctx, { x: 200, y: G0, t, pose: morn ? 'thumb' : t >= S.vanishT - 0.2 ? 'point' : 'down' });
    if (night) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#0A0E24'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (t < S.endCard) {
      label(ctx, 'OVERNIGHT', 540, 420, { t, t0: S.nightT, size: 60 });
      label(ctx, 'FASTEST CLEANUP CREW', 540, 560, { t, t0: S.fastestT, size: 50, red: true });
    }
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Chichen Itza', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    }
  };

  // camera angles per shot: [from time, zoom, focus x, focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const ANG = {
    hook: [[S.stamp22 - 0.05, 2.4, 540, 700]],
    emperor: [[S.orderT - 0.05, 1.4, 470, 1100]],
    wells: [],
    platform: [], marble: [],
    ramp: [[S.ramHits[1], 1.6, 330, 1300], W1(S.stamp15 - 0.15)],
    dome: [[S.brickInT - 0.05, 2.0, 540, 820], W1(S.stamp73 - 0.15)],
    inlay: [[S.inlayHits[0], 2.4, 690, 790]],
    letters: [], minarets: [],
    scaffold: [[S.scaffT - 0.05, 1.8, 540, 850], W1(S.yearsT - 0.4)],
    legend: [], outro: [],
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
