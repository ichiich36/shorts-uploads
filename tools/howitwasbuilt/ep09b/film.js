// THE FILM — Ep 09 "How Notre-Dame was built". One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'medieval', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  function lancet(k, x, yb, w, sh, ah) { k.moveTo(x, yb); k.lineTo(x, yb - sh); k.quadraticCurveTo(x, yb - ah + (ah - sh) * 0.2, x + w / 2, yb - ah); k.quadraticCurveTo(x + w, yb - ah + (ah - sh) * 0.2, x + w, yb - sh); k.lineTo(x + w, yb); k.closePath(); }
  // ---------- the west front of Notre-Dame (41 m wide, towers 69 m): stage 0..1 = built from the bottom up ----------
  function facade(ctx, cx, yb, s, { stage = 1, scaff = 0, seed = 9, t = 0, glow = 0 } = {}) {
    const Wd = 620 * s, Ht = 1040 * s, x0 = cx - Wd / 2, top = yb - Ht * stage;
    ctx.save();
    // clip to the built part; the top course is ragged (blocks still being set)
    ctx.beginPath(); ctx.moveTo(x0 - 20, yb + 10); ctx.lineTo(x0 - 20, top); for (let x = x0; x <= x0 + Wd; x += 28 * s) ctx.lineTo(x, top + (stage < 1 ? (hash(seed, Math.round(x)) > 0.5 ? 0 : 18 * s) : 0)); ctx.lineTo(x0 + Wd + 20, top); ctx.lineTo(x0 + Wd + 20, yb + 10); ctx.closePath(); ctx.clip();
    // silhouette: two square towers + the middle bay (gallery at 0.72)
    const tw = Wd * 0.36, mid = [x0 + tw, x0 + Wd - tw];
    const sil = (k) => { k.moveTo(x0, yb); k.lineTo(x0, yb - Ht); k.lineTo(x0 + tw, yb - Ht); k.lineTo(x0 + tw, yb - Ht * 0.72); k.lineTo(mid[1], yb - Ht * 0.72); k.lineTo(mid[1], yb - Ht); k.lineTo(x0 + Wd, yb - Ht); k.lineTo(x0 + Wd, yb); k.closePath(); };
    ctx.beginPath(); sil(ctx); ctx.fillStyle = T2.litGrad(ctx, x0, yb - Ht, Wd, Ht, LIME, { k1: 0.28, k2: 0.34 }); ctx.fill();
    ctx.save(); ctx.beginPath(); sil(ctx); ctx.clip();
    // stone courses, every block a bit different
    ctx.strokeStyle = T2.css(T2.rgbOf(LIME_D), 0.55); ctx.lineWidth = Math.max(1.5, 2.2 * s);
    for (let r = 0, y = yb; y > yb - Ht; r++, y -= 26 * s) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + Wd, y); ctx.stroke(); for (let x = x0 + (r % 2) * 22 * s; x < x0 + Wd; x += (40 + 30 * hash(seed, r, Math.round(x))) * s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 26 * s); ctx.stroke(); } }
    // buttress strips between the bays
    for (const bx of [x0 + tw * 0.08, x0 + tw - 14 * s, mid[1] - 2 * s, x0 + Wd - tw * 0.08 - 16 * s]) { ctx.fillStyle = T2.litGrad(ctx, bx, yb - Ht, 18 * s, Ht, T2.hi(LIME, 0.12)); ctx.fillRect(bx, yb - Ht * 0.97, 18 * s, Ht); ctx.strokeStyle = T2.ink(LIME); ctx.lineWidth = 2.5 * s; ctx.strokeRect(bx, yb - Ht * 0.97, 18 * s, Ht); }
    const dark = '#3A3046';
    // three portals (the middle one bigger) with stepped arches
    for (const [px, pw, ph] of [[x0 + tw * 0.2, tw * 0.6, Ht * 0.22], [mid[0] + (mid[1] - mid[0]) * 0.14, (mid[1] - mid[0]) * 0.72, Ht * 0.27], [mid[1] + tw * 0.2, tw * 0.6, Ht * 0.22]]) {
      for (let k = 0; k < 3; k++) { const e = k * 9 * s; ctx.beginPath(); lancet(ctx, px - e, yb, pw + 2 * e, ph * 0.55, ph + e * 1.4); ctx.fillStyle = k === 0 ? dark : T2.lo(LIME, 0.12 + k * 0.06); if (k) { ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.fill(); ctx.restore(); } else ctx.fill(); ctx.strokeStyle = T2.ink(LIME); ctx.lineWidth = 2.5 * s; ctx.stroke(); }
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#8A6A42'; ctx.fillRect(px + pw * 0.08, yb - ph * 0.5, pw * 0.84, ph * 0.5); ctx.restore();
      if (glow) { ctx.save(); ctx.globalAlpha = glow * 0.6; ctx.fillStyle = '#FFB45A'; ctx.beginPath(); lancet(ctx, px, yb, pw, ph * 0.55, ph); ctx.fill(); ctx.restore(); }
    }
    // gallery of kings: a band with 28 little niches
    { const y = yb - Ht * 0.34, h = Ht * 0.06; ctx.fillStyle = T2.lo(LIME, 0.1); ctx.fillRect(x0, y - h, Wd, h); for (let i = 0; i < 28; i++) { const nx = x0 + 6 * s + i * (Wd - 12 * s) / 28; ctx.beginPath(); lancet(ctx, nx + 2 * s, y - 4 * s, (Wd / 28) - 7 * s, h * 0.45, h * 0.8); ctx.fillStyle = '#5A4E5C'; ctx.fill(); ctx.fillStyle = T2.hi('#9C907A', 0.1); ell(ctx, nx + Wd / 56, y - h * 0.48, 4 * s, 5 * s, '#B5A88E'); } ctx.strokeStyle = T2.ink(LIME); ctx.lineWidth = 2.5 * s; ctx.strokeRect(x0, y - h, Wd, h); }
    // rose window level: big rose in the middle, two pairs of lancets in the towers
    { const ry = yb - Ht * 0.5, rr = (mid[1] - mid[0]) * 0.36; ell(ctx, cx, ry, rr * 1.12, rr * 1.12, T2.lo(LIME, 0.12), 0); ell(ctx, cx, ry, rr, rr, dark, 3 * s);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, ry, rr, 0, Math.PI * 2); ctx.clip(); const gw = ctx.createRadialGradient(cx, ry, 2, cx, ry, rr); gw.addColorStop(0, glow ? '#FFD27A' : '#6E5E8C'); gw.addColorStop(1, glow ? '#C0502E' : '#2E2A44'); ctx.fillStyle = gw; ctx.fillRect(cx - rr, ry - rr, rr * 2, rr * 2); ctx.restore();
      ctx.strokeStyle = T2.hi(LIME, 0.1); ctx.lineWidth = 3 * s; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr * 0.22, ry + Math.sin(a) * rr * 0.22); ctx.lineTo(cx + Math.cos(a) * rr, ry + Math.sin(a) * rr); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(cx, ry, rr * 0.22, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, ry, rr * 0.62, 0, Math.PI * 2); ctx.stroke();
      for (const tx of [x0 + tw * 0.5, mid[1] + tw * 0.5]) for (const dx of [-0.2, 0.06]) { ctx.beginPath(); lancet(ctx, tx + dx * tw, yb - Ht * 0.4, tw * 0.15, Ht * 0.12, Ht * 0.2); ctx.fillStyle = dark; ctx.fill(); ctx.strokeStyle = T2.ink(LIME); ctx.lineWidth = 2.5 * s; ctx.stroke(); } }
    // open gallery (thin columns) at 0.66..0.72 and the tall tower openings above
    { const y = yb - Ht * 0.66, h = Ht * 0.07; for (let i = 0; i < 18; i++) { const gx = x0 + 8 * s + i * (Wd - 16 * s) / 18; ctx.beginPath(); lancet(ctx, gx + 3 * s, y, (Wd - 16 * s) / 18 - 7 * s, h * 0.6, h); ctx.fillStyle = '#4A4058'; ctx.fill(); } }
    for (const tx of [x0, mid[1]]) for (const dx of [0.14, 0.55]) { ctx.beginPath(); lancet(ctx, tx + dx * tw, yb - Ht * 0.76, tw * 0.3, Ht * 0.13, Ht * 0.2); ctx.fillStyle = dark; ctx.fill(); ctx.strokeStyle = T2.ink(LIME); ctx.lineWidth = 2.5 * s; ctx.stroke(); }
    T2.innerShade(ctx, x0, yb - Ht, Wd, Ht, 0.25);
    T2.backLit(ctx, sil, yb - Ht, yb, { a: 0.42, w: 7 * s });
    ctx.restore();
    ctx.beginPath(); sil(ctx); T2.stroke(ctx, Math.max(3, 6 * s), T2.ink(LIME));
    ctx.restore();
    // scaffolding along the current top: poles stand on the built stone, planks across, never floating
    if (scaff > 0 && stage < 1) {
      const sy = top, ph = 150 * s;
      for (let x = x0 + 20 * s; x <= x0 + Wd - 10 * s; x += 95 * s) { ln(ctx, [[x, sy + 40 * s], [x, sy - ph]], 7 * s, '#7C5A36'); }
      for (const yy of [sy - ph * 0.45, sy - ph * 0.95]) { rect(ctx, x0 + 6 * s, yy, Wd - 12 * s, 12 * s, '#B98A52', 3 * s, 2); }
      ln(ctx, [[x0 + 20 * s, sy + 30 * s], [x0 + 115 * s, sy - ph]], 4 * s, '#7C5A36'); ln(ctx, [[x0 + Wd - 30 * s, sy + 30 * s], [x0 + Wd - 125 * s, sy - ph]], 4 * s, '#7C5A36');
    }
  }
  // ---------- river and boats ----------
  function river(ctx, y0, y1, t, { c0 = '#8DB5CF', c1 = '#4E7A99', seed = 4 } = {}) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, c0], [1, c1]]); ctx.fillRect(-200, y0, 1480, y1 - y0);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const yy = y0 + 10 + hash(seed, i) * (y1 - y0 - 20), d = (yy - y0) / (y1 - y0), x = ((hash(seed, i, 2) * 1400 + t * (20 + 30 * d)) % 1400) - 160, L = 20 + 60 * d; ctx.lineWidth = 1.5 + 3 * d; ctx.globalAlpha = 0.25 + 0.35 * d; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + L / 2, yy - 3 - 3 * d, x + L, yy); ctx.stroke(); }
    ctx.restore();
  }
  function barge(ctx, x, y, s, t, { blocks = 2, seed = 5 } = {}) {
    // flat oak barge, deck at y, hull below in the water; gentle bobbing handled by caller
    const L = 900 * s, hh = 70 * s;
    const hull = (k) => { k.moveTo(x - 30 * s, y); k.lineTo(x + L + 40 * s, y); k.quadraticCurveTo(x + L + 20 * s, y + hh, x + L - 40 * s, y + hh); k.lineTo(x + 30 * s, y + hh); k.quadraticCurveTo(x - 10 * s, y + hh * 0.8, x - 30 * s, y); k.closePath(); };
    ctx.beginPath(); hull(ctx); ctx.fillStyle = T2.litGrad(ctx, x, y, L, hh, OAK); ctx.fill();
    ctx.save(); ctx.beginPath(); hull(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(60,35,20,0.45)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 40 * s, y + k * hh / 4); ctx.lineTo(x + L + 40 * s, y + k * hh / 4); ctx.stroke(); } T2.innerShade(ctx, x - 30 * s, y, L + 70 * s, hh, 0.4); ctx.restore();
    ctx.beginPath(); hull(ctx); T2.stroke(ctx, 5 * s, T2.ink(OAK));
    rect(ctx, x - 20 * s, y - 12 * s, L + 50 * s, 14 * s, T2.hi(OAK, 0.2), 4 * s, 3);
    // water line: the hull sits IN the water
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#6E9CBA'; ctx.beginPath(); ctx.moveTo(x - 60 * s, y + hh * 0.62); for (let xx = x - 60 * s; xx <= x + L + 70 * s; xx += 20 * s) ctx.lineTo(xx, y + hh * 0.62 + Math.sin(xx * 0.05 + t * 3) * 4 * s); ctx.lineTo(x + L + 70 * s, y + hh + 30 * s); ctx.lineTo(x - 60 * s, y + hh + 30 * s); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // a worker hand/arm target helper for poles, axes etc.
  const pole = (ctx, a, b, len, w = 8, col = '#8A6038') => held(ctx, a, b, 30, len, w, col);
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
  // ---------- the Holzbrett-Tafel (wooden board) for explanations: only the board is in the picture ----------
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
  // the cross-section on the board: two tall thin walls, a pointed vault, a roof; lean = outward lean (rad)
  function section(ctx, t, { draw = 1, tall = 1, lean = 0, butt = 0, cracks = 0 } = {}) {
    const gy = 1430, h = lerp(420, 760, tall), wx = [300, 780];
    chalk(ctx, [[110, gy], [970, gy]], draw * 2);
    const top = []; for (const [i, x] of wx.entries()) { const sx = i ? 1 : -1, tx = x + sx * Math.sin(lean) * h; top.push([tx, gy - h]); chalk(ctx, [[x - 22, gy], [tx - 22, gy - h], [tx + 22, gy - h], [x + 22, gy]], clamp(draw * 2 - 0.3)); }
    // vault arch between the wall tops and the roof above
    const [A, B] = top, mx = (A[0] + B[0]) / 2, vy = A[1];
    chalk(ctx, [[A[0] + 22, vy + 40], [A[0] + 70, vy - 60], [mx, vy - 120], [B[0] - 70, vy - 60], [B[0] - 22, vy + 40]], clamp(draw * 2 - 0.8));
    chalk(ctx, [[A[0] - 40, vy - 10], [mx, vy - 260], [B[0] + 40, vy - 10]], clamp(draw * 2 - 1.1), { col: '#E9C48A' });
    if (cracks > 0) for (const [i, x] of wx.entries()) { const sx = i ? 1 : -1; chalk(ctx, [[x - sx * 10, gy - 6], [x - sx * 2, gy - 40], [x - sx * 16, gy - 70], [x - sx * 4, gy - 100]], cracks, { w: 7, col: '#F08070' }); }
    if (butt > 0) for (const [i, x] of wx.entries()) {
      const sx = i ? 1 : -1, px = x + sx * 200, ph = h * 0.55, tp = top[i];
      chalk(ctx, [[px - 28, gy], [px - 28, gy - ph], [px + 28, gy - ph], [px + 28, gy]], clamp(butt * 1.6), { col: '#FFE08A' });
      chalk(ctx, [[px - sx * 28, gy - ph + 10], [lerp(px, tp[0], 0.5), gy - ph - (h - ph) * 0.65], [tp[0] + sx * 24, tp[1] + 60]], clamp(butt * 1.6 - 0.5), { col: '#FFE08A', w: 14 });
    }
    return top;
  }
  // ---------- roof frame "the forest": oak trusses in perspective ----------
  function truss(ctx, cx, yb, w, h, k, depth = 0) {
    const col = T2.haze(OAK, depth), bw = Math.max(5, 26 * k);
    const beam = (a, b, ww = bw) => { ctx.lineCap = 'round'; ln(ctx, [a, b], ww + Math.max(2, 6 * k), T2.ink(col, depth)); ln(ctx, [a, b], ww, col); ctx.save(); ctx.globalAlpha = 0.35 * (1 - depth); ln(ctx, [[a[0], a[1] - ww * 0.2], [b[0], b[1] - ww * 0.2]], ww * 0.25, T2.hi(col, 0.35)); ctx.restore(); };
    const A = [cx - w / 2, yb], B = [cx + w / 2, yb], C = [cx, yb - h];
    beam(A, B); beam(A, C); beam(B, C); beam([cx, yb], C, bw * 0.8);
    beam([cx - w * 0.25, yb], [cx, yb - h * 0.55], bw * 0.6); beam([cx + w * 0.25, yb], [cx, yb - h * 0.55], bw * 0.6);
    beam([cx - w * 0.3, yb - h * 0.4], [cx + w * 0.3, yb - h * 0.4], bw * 0.7);
  }
  // hand axe / broad axe drawn from the hand along angle a (radians, 0 = right), L = handle length
  function axe(ctx, hx, hy, a, L, s = 1) {
    const ex = hx + Math.cos(a) * L, ey = hy + Math.sin(a) * L;
    ln(ctx, [[hx - Math.cos(a) * 20 * s, hy - Math.sin(a) * 20 * s], [ex, ey]], 11 * s + 6, OL); ln(ctx, [[hx - Math.cos(a) * 20 * s, hy - Math.sin(a) * 20 * s], [ex, ey]], 11 * s, '#B07A45');
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(-10 * s, -14 * s); ctx.lineTo(40 * s, -26 * s); ctx.quadraticCurveTo(56 * s, 4 * s, 40 * s, 36 * s); ctx.lineTo(-10 * s, 16 * s); ctx.closePath();
    ctx.fillStyle = T2.litGrad(ctx, -10 * s, -26 * s, 66 * s, 62 * s, '#8E949C'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
    ln(ctx, [[42 * s, -20 * s], [52 * s, 4 * s], [42 * s, 30 * s]], 3, '#E8ECF0');
    ctx.restore();
    return [ex, ey];
  }
  // skull (cartoon, gentle) for the catacomb niche
  function skull(ctx, x, y, r) { ell(ctx, x, y, r, r * 0.9, '#E9E2CF', 3); ell(ctx, x - r * 0.35, y, r * 0.22, r * 0.26, '#3A3046'); ell(ctx, x + r * 0.35, y, r * 0.22, r * 0.26, '#3A3046'); rect(ctx, x - r * 0.4, y + r * 0.55, r * 0.8, r * 0.4, '#E9E2CF', 3, 3); }
  // the mason's mark being scratched in: a cross with a hook (one stroke segment per scratch)
  const MARK = [[[0, -40], [0, 40]], [[-30, -10], [30, -10]], [[0, 40], [24, 26]], [[-30, -10], [-38, 8]], [[30, -10], [36, -28]]];
  function masonMark(ctx, x, y, n, s = 1) { for (let i = 0; i < Math.min(MARK.length, n); i++) { const [a, b] = MARK[i]; const u = clamp(n - i); ln(ctx, [[x + a[0] * s, y + a[1] * s], [x + lerp(a[0], b[0], u) * s, y + lerp(a[1], b[1], u) * s]], 12 * s, '#4A3D2E'); ln(ctx, [[x + a[0] * s + 3, y + a[1] * s + 3], [x + lerp(a[0], b[0], u) * s + 3, y + lerp(a[1], b[1], u) * s + 3]], 3 * s, '#FFF6E2'); } }
  // ---------- the shots ----------
  const SH = {};
  const eo = (u) => ease.outQuad(clamp(u));
  const rise = (t, t0, dur = 0.5) => eio((t - t0) / dur);
  // worker mason with chisel (left hand) + mallet (right hand) striking at the hit times (direct hands: no lag)
  const malletProp = (ctx, hl, hr, top) => {
    ln(ctx, [[hl[0] + 2, top], [hl[0] + 2, hl[1] + 40]], 9, IRONC);
    ln(ctx, [[hr[0], hr[1]], [hr[0] + 46, hr[1] - 14]], 9, '#8A6038');
    T2.roundPoly(ctx, [[hr[0] - 30, hr[1] - 4], [hr[0] + 18, hr[1] - 4], [hr[0] + 18, hr[1] + 28], [hr[0] - 30, hr[1] + 28]], 8, 4); ctx.fillStyle = T2.litGrad(ctx, hr[0] - 30, hr[1] - 4, 48, 32, '#A57A4C'); ctx.fill(); T2.stroke(ctx, 5);
  };

  SH.hook = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 2 });
    const c = { x: 540, y: 960, z: 1 + 0.015 * lt };
    cam(ctx, c, () => {
      town(ctx, -80, 1180, 1372, 21, 0.55, 0.62);
      groundV2(ctx, 1366, { seed: 5, rows: 5 });
      T2.cast(ctx, 600, 1386, 620, 160, 0.3);
      facade(ctx, 600, 1386, 1.0, { stage: lerp(0.4, 0.6, eio(lt / d)), scaff: 1, t });
      // a mason dressing a block at the foot of the front (block 0.9 x 0.5 m at his scale)
      T2.cast(ctx, 762, 1388, 150, 70, 0.32);
      block(ctx, 690, 1306, 144, 80, 31);
      const hit = (tt) => poundY(tt, -330, -233);
      T2.cast(ctx, 880, 1390, 60, 60, 0.3);
      worker(ctx, 880, 1390, 0.55, { t, i: 2, col: '#7D6A55', flip: true, face: t >= S.finT ? 'wow' : 'neutral', hands: (tt) => [[96, -178], [104, hit(tt)]], front: (k, hl, hr) => malletProp(k, hl, hr, -206) });
      T2.cast(ctx, 330, 1392, 60, 60, 0.3);
      worker(ctx, 330, 1392, 0.55, { t, i: 4, col: '#9B7A52', look: 0.8, face: t >= S.stamp200 + 0.4 ? 'wow' : 'neutral', nod: t >= S.finT ? 1 : 0 });
      T2.longShadow(ctx, 210, G0, 140, 90, 0.3);
      K(ctx, { x: 210, y: G0, t, pose: 'point' });
    });
    label(ctx, '200 YEARS', 560, 470, { t, t0: S.stamp200, size: 66 });
    label(ctx, 'FIRST STONE', 760, 1060, { t, t0: S.firstT, size: 54, red: true });
  };

  SH.island = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 3, bot: '#EFE4CC' });
    const c = { x: 540, y: 960, z: lerp(1, 1.05, eio(lt / d)) };
    cam(ctx, c, () => {
      groundV2(ctx, 990, { seed: 7, rows: 0, tufts: false, c0: '#C7C59A', c1: '#AFB383', c2: '#AFB383' });
      town(ctx, -60, 1160, 1000, 33, 0.55, 0.5);
      river(ctx, 1010, 1500, t);
      // the island: muddy banks, a little grass on top, wooden houses and an old small church
      const isl = [[230, 1236], [300, 1172], [480, 1146], [760, 1142], [960, 1166], [1040, 1222], [960, 1262], [640, 1282], [330, 1272]];
      ctx.save(); ctx.globalAlpha = 0.25; T2.smooth(ctx, isl.map(([x, y]) => [x, 2 * 1262 - y + 20])); ctx.fillStyle = '#3E5A6E'; ctx.fill(); ctx.restore();
      T2.smooth(ctx, T2.wobble(isl, 8, 41)); ctx.fillStyle = T2.vGrad(ctx, 1140, 1285, [[0, '#9C8A5E'], [0.35, MUD], [1, '#5A4A36']]); ctx.fill(); T2.stroke(ctx, 4, T2.ink(MUD));
      T2.smooth(ctx, T2.wobble([[310, 1180], [480, 1156], [760, 1152], [950, 1176], [900, 1196], [600, 1200], [360, 1196]], 6, 43)); ctx.fillStyle = T2.vGrad(ctx, 1150, 1200, [[0, '#9DB06C'], [1, '#748A4C']]); ctx.fill();
      for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 330 + i * 75 + hash(5, i) * 30, 1236 + hash(6, i) * 30, 26 + 18 * hash(7, i), 6, '#4A3C2C'); ctx.globalAlpha = 0.4; ell(ctx, 326 + i * 75 + hash(5, i) * 30, 1233 + hash(6, i) * 30, 10, 2.5, '#B9CCD8'); ctx.restore(); }
      for (const [hx, w, h, sd] of [[360, 60, 54, 2], [430, 52, 46, 5], [700, 60, 52, 8], [780, 54, 48, 11], [850, 66, 56, 14]]) house(ctx, hx, 1188, w, h, sd, 0.12);
      // the old church that Notre-Dame replaced: small, Romanesque, with a squat tower
      { const x = 520, yb = 1190; T2.roundPoly(ctx, [[x, yb], [x, yb - 70], [x + 150, yb - 70], [x + 150, yb]], 5, 3); ctx.fillStyle = T2.litGrad(ctx, x, yb - 70, 150, 70, LIME); ctx.fill(); T2.stroke(ctx, 4, T2.ink(LIME));
        T2.roundPoly(ctx, [[x - 8, yb - 68], [x + 75, yb - 108], [x + 158, yb - 68]], 4, 4); ctx.fillStyle = T2.litGrad(ctx, x, yb - 108, 160, 40, '#8E5A40'); ctx.fill(); T2.stroke(ctx, 4);
        T2.roundPoly(ctx, [[x + 100, yb - 70], [x + 100, yb - 150], [x + 140, yb - 150], [x + 140, yb - 70]], 4, 5); ctx.fillStyle = T2.litGrad(ctx, x + 100, yb - 150, 40, 80, LIME); ctx.fill(); T2.stroke(ctx, 4, T2.ink(LIME));
        poly(ctx, [[x + 96, yb - 148], [x + 120, yb - 186], [x + 144, yb - 148]], '#8E5A40', 4); ctx.beginPath(); lancet(ctx, x + 112, yb - 104, 16, 18, 30); ctx.fillStyle = '#3A3046'; ctx.fill(); }
      // a man dragging a handcart through the mud (small: far away), wheel sunk in the mud
      { const wx = 640 + lt * 6, wy = 1252; T2.cast(ctx, wx, wy, 40, 30, 0.3);
        ell(ctx, wx + 64, wy - 26, 24, 24, '#8A6038', 4); rect(ctx, wx + 30, wy - 70, 90, 30, OAK, 4, 4); block(ctx, wx + 42, wy - 98, 54, 30, 77, { lw: 3 });
        worker(ctx, wx, wy, 0.34, { t, i: 1, step: 1, pose: 'walk', col: '#6F5B44', flip: true, hands: () => [[-60, -230], [70, -240]], face: t >= S.mudT ? 'wow' : 'neutral' });
        ctx.save(); ctx.globalAlpha = 0.6; ell(ctx, wx + 64, wy - 2, 34, 7, '#4A3C2C'); ctx.restore(); }
      groundV2(ctx, 1488, { seed: 9, c0: '#9C8A5E', c1: '#7E6C4A', c2: '#4E4030', grass: '#6E7E3E', rows: 4 });
      T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
      K(ctx, { x: 200, y: G0, t, pose: 'point' });
    });
    label(ctx, '1163', 540, 470, { t, t0: S.stamp1163, size: 84 });
    label(ctx, 'PARIS', 760, 640, { t, t0: S.parisT, size: 58, red: true });
  };

  SH.quarry = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 4, n: 2, y0: 200 });
    const ST0 = 562; // street level
    town(ctx, -60, 1180, ST0, 47, 0.05, 1.05);
    // cut-away of the ground: soil, then limestone beds
    ctx.fillStyle = T2.vGrad(ctx, ST0, 1920, [[0, '#8C7354'], [0.05, '#C9B58C'], [0.3, '#D9C9A2'], [1, '#B8A47E']]); ctx.fillRect(-10, ST0, W + 20, 1920 - ST0);
    ctx.save(); ctx.strokeStyle = 'rgba(120,100,70,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = ST0 + 60 + i * 75; ctx.beginPath(); for (let x = -10; x <= 1090; x += 30) ctx.lineTo(x, y + (U.noise1(x * 0.01, i) - 0.5) * 16); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = T2.vGrad(ctx, ST0 - 6, ST0 + 30, [[0, '#A69A86'], [1, '#7D705E']]); ctx.fillRect(-10, ST0 - 6, W + 20, 30);
    for (let x = 0; x < W; x += 46) { ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, x + 20, ST0 + 4, 18, 6, '#C7BCA8', 2); ctx.restore(); }
    T2.setLight({ warm: '#FFD08A', cool: '#2A2236', haze: '#C9B58C', dir: [0.6, -0.8], sun: [650, 1080], back: false, rim: '#FFD89A' });
    // tunnels (galleries), stone pillars left standing between them
    const tun = (x0, x1, y0, y1, lx, ly) => {
      const p = [[x0, y1], [x0, y0 + 30], [x0 + 40, y0], [x1 - 40, y0], [x1, y0 + 30], [x1, y1]];
      T2.roundPoly(ctx, T2.wobble(p, 6, x0 + y0, 40, true), 18, 3); ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, '#3C3140'], [1, '#5A4A44']]); ctx.fill();
      ctx.save(); ctx.clip(); const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, 520); g.addColorStop(0, 'rgba(255,200,120,0.75)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.fillStyle = T2.vGrad(ctx, y1 - 26, y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,20,20,0.5)']]); ctx.fillRect(x0, y1 - 26, x1 - x0, 26); ctx.restore();
      T2.roundPoly(ctx, T2.wobble(p, 6, x0 + y0, 40, true), 18, 3); T2.stroke(ctx, 6, '#4A3A30');
      ln(ctx, [[lx, y0], [lx, ly - 30]], 3, '#2A2020'); rect(ctx, lx - 14, ly - 30, 28, 40, '#E8A848', 4, 5); ell(ctx, lx, ly - 10, 7, 9, '#FFF2C0');
    };
    tun(-40, 1120, 690, 900, 410, 760);
    tun(-40, 1120, 960, 1560, 650, 1060);
    for (const px of [180, 820]) { T2.stone(ctx, px, 690, 90, 210, { col: '#D6C59C', seed: px, lw: 5 }); }
    // the rock face at the end of the lower gallery (left), freshly cut
    { const p = [[-40, 960], [150, 960], [170, 1080], [150, 1200], [176, 1330], [158, 1450], [172, 1560], [-40, 1560]]; T2.smooth(ctx, T2.wobble(p, 7, 5)); ctx.fillStyle = T2.litGrad(ctx, -40, 960, 220, 600, '#D9C9A2'); ctx.fill(); T2.stroke(ctx, 6, '#5A4A3A'); }
    // cut blocks stacked in the gallery (0.8 m at Karim's scale)
    T2.cast(ctx, 1000, 1562, 250, 80, 0.35); block(ctx, 890, 1435, 250, 125, 61, { col: '#E0D2AE' }); block(ctx, 930, 1312, 170, 122, 62, { col: '#E0D2AE' });
    // catacombs: at the word, the bones of old Paris appear in a side niche
    { const a = clamp((t - S.catT) / 0.35); if (a > 0) { ctx.save(); ctx.globalAlpha = a; T2.roundPoly(ctx, [[600, 1440], [600, 1250], [830, 1250], [830, 1440]], 14, 7); ctx.fillStyle = '#2E2632'; ctx.fill(); T2.stroke(ctx, 5, '#4A3A30');
      for (let r = 0; r < 3; r++) { for (let i = 0; i < 6; i++) ln(ctx, [[612 + i * 36, 1430 - r * 62], [640 + i * 36, 1430 - r * 62]], 9, '#D8CFB8'); for (let i = 0; i < 5; i++) skull(ctx, 630 + i * 42, 1400 - r * 62, 15); }
      ctx.restore(); } }
    // two men carry a block on a hand-barrow in the upper gallery (small, far)
    for (const [wx, wi] of [[250, 3], [520, 6]]) { T2.cast(ctx, wx, 900, 40, 40, 0.35); worker(ctx, wx, 900, 0.4, { t, i: wi, step: 1, pose: 'walk', col: TUNICS[wi], hands: () => [[-70, -200], [70, -200]], face: t >= S.catT ? 'wow' : 'neutral', look: 0.6 }); }
    ln(ctx, [[222, 820], [548, 820]], 7, '#8A6038'); block(ctx, 320, 760, 130, 58, 63, { col: '#E0D2AE', lw: 4 });
    // Karim swings a pick at the rock face (he faces left = flipped)
    const kx = 470, top = -1.95, hitA = 0.12;
    const k = poundY(t + 0.1, 0, 1); // 0 at the top of the swing, 1 at the strike
    const a = lerp(top, hitA, k), dir = [Math.cos(a), Math.sin(a)], P = [150, -720];
    const B = [P[0] - dir[0] * 120, P[1] - dir[1] * 120], H2 = [B[0] + dir[0] * 20, B[1] + dir[1] * 20], H1 = [B[0] + dir[0] * 170, B[1] + dir[1] * 170];
    T2.longShadow(ctx, kx, G0, 140, 110, 0.35);
    K(ctx, { x: kx, y: G0, t, flip: true, arms: (side) => side === 1 ? [H1[0], H1[1], -20, 'fist'] : [H2[0], H2[1], 20, 'fist'],
      prop: (k2, hands) => { const h1 = hands[1], h2 = hands[-1]; const dx = h1[0] - h2[0], dy = h1[1] - h2[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L];
        const end = [h1[0] + u[0] * 400, h1[1] + u[1] * 400]; ln(k2, [[h2[0] - u[0] * 40, h2[1] - u[1] * 40], end], 34, OL); ln(k2, [[h2[0] - u[0] * 40, h2[1] - u[1] * 40], end], 20, '#B07A45');
        const n = [-u[1], u[0]]; const pk = [[end[0] - n[0] * 150 + u[0] * 10, end[1] - n[1] * 150 + u[1] * 10], [end[0] + n[0] * 30, end[1] + n[1] * 30], [end[0] + n[0] * 190 + u[0] * 40, end[1] + n[1] * 190 + u[1] * 40]];
        ln(k2, pk, 46, OL); ln(k2, pk, 30, '#8E949C'); } });
    for (const h of S.pickHits) chips(ctx, 172, 1222, t, h, 0.9, Math.round(h * 10), '236,226,200');
    label(ctx, 'UNDER PARIS', 700, 640, { t, t0: S.underT, size: 56 });
    label(ctx, 'CATACOMBS', 715, 1180, { t, t0: S.catT, size: 54, red: true });
  };
  SH.template = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 5 });
    town(ctx, -80, 1180, 1300, 52, 0.6, 0.6);
    facade(ctx, 900, 1302, 0.4, { stage: 0.55, scaff: 1 });
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#DCE3EA'; ctx.fillRect(0, 700, W, 610); ctx.restore();
    groundV2(ctx, 1296, { seed: 11, rows: 5 });
    // the banker (mason's bench): two trestles 0.55 m, the block 0.8 x 0.4 m on top
    const BX0 = 470, BX1 = 720, BT = 1264, BB = 1389;
    T2.cast(ctx, 600, G0, 330, 160, 0.32);
    for (const lx of [490, 690]) { ln(ctx, [[lx - 30, G0], [lx, BB]], 16, OL); ln(ctx, [[lx - 30, G0], [lx, BB]], 9, OAK); ln(ctx, [[lx + 30, G0], [lx, BB]], 16, OL); ln(ctx, [[lx + 30, G0], [lx, BB]], 9, OAK); }
    rect(ctx, BX0 - 20, BB, BX1 - BX0 + 40, 16, T2.hi(OAK, 0.15), 4, 3);
    // the mason behind the bench (only his upper body shows above the block), chisel + mallet on the block's top right
    const hit = (tt) => poundY(tt, -420, -330);
    const carving = t < S.tplT;
    worker(ctx, 770, 1470, 0.9, { t, i: 0, col: '#86704F', face: t >= S.fitT ? 'wow' : 'neutral', nod: t >= S.fitT + 0.4 ? 1 : 0, look: -0.6,
      hands: (tt) => carving ? [[-70, -268], [-64, hit(tt)]] : [[-70, -200], [70, -200]], front: (k, hl, hr) => { if (carving) malletProp(k, hl, hr, -300); } });
    // the block: its top-left edge gets a moulding (a step and a quarter round) cut to the template
    block(ctx, BX0, BT, BX1 - BX0, BB - BT, 71, { cracks: false });
    { const cut = clamp((t - S.chiselHits[0] + 0.6) / 1.6); ctx.save(); ctx.globalAlpha = 0.9 * cut; ctx.fillStyle = '#B5A684';
      ctx.beginPath(); ctx.moveTo(BX0 + 2, BT + 2); ctx.lineTo(BX0 + 2, BT + 34); ctx.quadraticCurveTo(BX0 + 30, BT + 34, BX0 + 34, BT + 18); ctx.lineTo(BX0 + 60, BT + 18); ctx.lineTo(BX0 + 60, BT + 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
    for (const h of S.chiselHits) chips(ctx, BX1 - 70, BT, t, h, 0.6, Math.round(h * 10), '236,226,200');
    // Karim brings the wooden template down onto the block at "template"; it fits exactly
    const down = rise(t, S.tplT - 0.35, 0.45), tx = 480, ty = lerp(BT - 150, BT - 38, down);
    T2.longShadow(ctx, 430, G0, 140, 90, 0.3);
    K(ctx, { x: 430, y: G0, t, arms: (side) => { const p = kL(430, G0, side === 1 ? tx + 92 : tx + 22, ty + 4); return [p[0], p[1], side * 20, 'fist']; } });
    // template board (0.35 x 0.12 m) with the moulding profile cut into its lower edge
    { const tp = [[tx, ty], [tx + 110, ty], [tx + 110, ty + 38], [tx + 60, ty + 38], [tx + 60, ty + 22], [tx + 34, ty + 22], [tx + 30, ty + 6], [tx + 2, ty + 6]];
      T2.roundPoly(ctx, tp, 3, 9); ctx.fillStyle = T2.litGrad(ctx, tx, ty, 110, 38, '#D2A56A'); ctx.fill(); T2.stroke(ctx, 4, '#3A2414');
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#7A5230'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(tx + 4, ty + 6 + i * 9); ctx.lineTo(tx + 106, ty + 8 + i * 9); ctx.stroke(); } ctx.restore();
      if (t >= S.fitT) { ctx.save(); ctx.globalAlpha = clamp((t - S.fitT) / 0.2) * clamp((S.fitT + 0.9 - t) / 0.3); ctx.strokeStyle = '#7CE070'; ctx.lineWidth = 6; T2.roundPoly(ctx, tp, 3, 9); ctx.stroke(); ctx.restore(); } }
    label(ctx, 'TEMPLATE', 600, 880, { t, t0: S.tplT, size: 54 });
    label(ctx, 'PERFECT FIT', 600, 1010, { t, t0: S.fitT, size: 54, red: true });
  };

  SH.barge = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 6 });
    const S0 = S.shot('barge'), u = eio((t - S0.t0) / (S.siteT - S0.t0)), bx = lerp(-340, 31, u), cx = 540 + (bx - 31);
    const c = { x: cx, y: 960, z: 1 };
    cam(ctx, c, () => { groundV2(ctx, 1150, { seed: 13, rows: 0, tufts: false, c0: '#C9C49A', c1: '#B2B283', c2: '#B2B283', x0: -900, x1: 1700 }); town(ctx, -900, 1700, 1158, 61, 0.55, 0.55); facade(ctx, 980, 1160, 0.36, { stage: 0.6, scaff: 1 }); }, 0.35);
    river(ctx, 1170, 1920, t);
    cam(ctx, c, () => {
      // the quay: stone wall face with ashlar, paved top where the site starts
      const qx = 820; ctx.fillStyle = T2.vGrad(ctx, 1300, 1480, [[0, '#CFC1A0'], [1, '#B7A886']]); ctx.beginPath(); ctx.moveTo(qx + 60, 1300); ctx.lineTo(1500, 1300); ctx.lineTo(1500, 1480); ctx.lineTo(qx, 1480); ctx.closePath(); ctx.fill(); T2.stroke(ctx, 4, T2.ink('#B7A886'));
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) block(ctx, qx + (r % 2) * 50 + i * 110, 1480 + r * 50, 104, 48, 200 + r * 10 + i, { col: '#CDBE9C', lw: 4, cracks: false });
      // two men wait on the quay for the blocks
      for (const [wx, wi, f] of [[905, 5, 'smile'], [1005, 2, 'neutral']]) { T2.cast(ctx, wx, 1440, 70, 60, 0.3); worker(ctx, wx, 1440, 0.9, { t, i: wi, col: TUNICS[wi], face: t >= S.siteT ? f : 'neutral', nod: t >= S.siteT ? 1 : 0, look: -0.8 }); }
      const bob = Math.sin(t * 2.1) * 3, dy = 1500 + bob, bump = t > S.siteT ? Math.exp(-(t - S.siteT) * 7) * Math.sin((t - S.siteT) * 40) * 6 : 0, x = bx + bump;
      barge(ctx, x, dy, 0.85, t);
      T2.cast(ctx, x + 305, dy - 12, 230, 50, 0.3); block(ctx, x + 190, dy - 127, 230, 115, 81);
      T2.cast(ctx, x + 690, dy - 12, 120, 40, 0.3); block(ctx, x + 630, dy - 92, 120, 80, 82);
      // the boatman at the stern pushes a long pole down to the river bed, one push per beat
      const ph = (tt) => poundY(tt, 0, 1);
      worker(ctx, x + 110, dy - 4, 1.0, { t, i: 1, col: '#6F5B44', look: 0.4, face: t >= S.siteT ? 'smile' : 'neutral', hands: (tt) => { const k = ph(tt); return [[40, lerp(-360, -300, k)], [-12, lerp(-280, -220, k)]]; },
        front: (k, hl, hr) => { pole(k, hl, hr, 520, 10); } });
      for (const h of S.poleHits) { const a = t - h; if (a > 0 && a < 0.6) { ctx.save(); ctx.globalAlpha = 0.7 * (1 - a / 0.6); ctx.strokeStyle = '#E6F2F8'; ctx.lineWidth = 3; ell(ctx, x - 290, dy + 150, 30 + 120 * a, 8 + 30 * a, null, 0); ctx.beginPath(); ctx.ellipse(x - 290, dy + 150, 30 + 120 * a, 8 + 30 * a, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
      K(ctx, { x: x + 560, y: dy - 6, t, pose: t >= S.seineT - 0.3 ? 'point' : 'down' });
      if (t >= S.siteT) dust(ctx, x + 790, dy - 10, t, S.siteT, 0.8, 4);
    });
    label(ctx, 'SEINE', 540, 820, { t, t0: S.seineT, size: 60 });
  };

  SH.wheel = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 7 });
    town(ctx, -80, 1180, 1460, 71, 0.6, 0.55);
    groundV2(ctx, 1455, { seed: 15, rows: 5 });
    // the wall going up (right), courses of blocks, the top at 760
    const WT = 760, WX0 = 660;
    T2.cast(ctx, 870, 1460, 420, 120, 0.3);
    for (let r = 0, y = 1460; y > WT; r++, y -= 70) for (let x = WX0 + (r % 2) * -40; x < 1140; x += 120 + 20 * hash(r, x)) block(ctx, Math.max(WX0, x), y - 70, Math.min(140, 1140 - Math.max(WX0, x)), 70, 300 + r * 17 + x, { lw: 4, cracks: r % 3 === 0 });
    // jib post on the wall top with a pulley
    ln(ctx, [[720, WT], [720, 600]], 22, OL); ln(ctx, [[720, WT], [720, 600]], 13, '#7C5634'); ln(ctx, [[730, 610], [560, 610]], 20, OL); ln(ctx, [[730, 610], [560, 610]], 11, '#7C5634'); ln(ctx, [[720, 690], [640, 612]], 10, '#7C5634');
    ell(ctx, 580, 622, 18, 18, '#5A4A40', 4);
    // the block: rises on the rope, swings over the wall, is set down at "drum" + a beat
    const S0 = S.shot('wheel'), up = eio((t - S0.t0 - 0.4) / (S.drumT - S0.t0 - 0.4)), over = eio((t - S.drumT) / (S.landT - S.drumT));
    const bw = 140, bh = 70, bx = lerp(510, 700, over), by = lerp(lerp(1384, 668, up), WT - bh, over);
    const ropeX = bx + bw / 2;
    ln(ctx, [[580 + (ropeX - 580) * 0.0, 640], [ropeX, by]], 6, '#C49A5C');
    T2.cast(ctx, bx + bw / 2, Math.min(1460, by + bh + 2), bw, 40, up < 0.05 ? 0.3 : 0.12);
    block(ctx, bx, by, bw, bh, 91);
    ln(ctx, [[ropeX - 40, by], [ropeX, by - 30], [ropeX + 40, by]], 5, '#C49A5C');
    if (t >= S.landT) dust(ctx, bx + bw / 2, WT, t, S.landT, 0.7, 9);
    // the treadwheel (diameter ~4.5 m at the walker's scale): a man walks inside, the axle winds the rope
    const cx = 360, cy = 1035, R = 380, ang = up * 2.6 + (t - S0.t0) * 0.05;
    T2.cast(ctx, cx, 1455, 2 * R * 0.6, 80, 0.32);
    ell(ctx, cx, cy, 44, 44, '#7C5634', 6); ln(ctx, [[cx + 40, cy - 10], [580, 640]], 6, '#C49A5C');
    treadwheel(ctx, cx, cy, R, ang, 1);
    worker(ctx, cx + 4, cy + R - 22, 0.6, { t, i: 3, step: 1, pose: 'walk', col: '#9B7A52', face: t >= S.hamT ? 'laugh' : 'neutral', hands: (tt) => [[-60, -260 + Math.sin(tt * 6) * 8], [60, -260 - Math.sin(tt * 6) * 8]] });
    // two workers at the foot of the wall laugh at "hamsters"
    for (const [wx, wi] of [[880, 6], [1010, 0]]) { T2.cast(ctx, wx, G0, 80, 70, 0.3); worker(ctx, wx, G0, 1.0, { t, i: wi, col: TUNICS[wi], face: t >= S.hamT ? 'laugh' : 'neutral', look: -0.7, point: wi === 6 && t >= S.wheelT && t < S.hamT ? [-110, -420] : null, pointHand: 'l' }); }
    // Karim holds the tag line that keeps the block from spinning
    T2.longShadow(ctx, 150, G0, 140, 90, 0.3);
    K(ctx, { x: 150, y: G0, t, pose: 'hold', prop: (k2, hands) => { const h = hands[1]; const tgt = [(bx + 10 - 150) / KS, (by + bh - G0) / KS + 120]; ln(k2, [h, [lerp(h[0], tgt[0], 0.5), Math.max(h[1], tgt[1]) + 60], tgt], 14, '#C49A5C'); } });
    label(ctx, 'TREADWHEEL', 540, 470, { t, t0: S.wheelT, size: 58 });
  };
  // ---------- Holzbrett-Tafel: the walls get too tall and thin, the weight pushes them out ----------
  SH.push = (ctx, t, lt, d) => {
    board(ctx, t);
    const tall = rise(t, S.tallT - 0.1, 0.6), lean = 0.07 * rise(t, S.pushT - 0.1, S.outT - S.pushT + 0.4);
    const top = section(ctx, t, { draw: lt / 1.1, tall, lean, cracks: rise(t, S.outT, 0.4) });
    const wy = top[0][1];
    // weight: arrows pressing down on the roof, then red arrows pushing the wall tops outward
    const pw = rise(t, S.wt(6, 'weight') - 0.1, 0.4);
    for (const x of [460, 540, 620]) arrow(ctx, x, wy - 330, x, wy - 220, pw, '#FFE08A', 13);
    const pp = rise(t, S.pushT, 0.5);
    arrow(ctx, top[0][0] - 30, wy + 40, top[0][0] - 190, wy + 40, pp, '#FF7A6A', 18);
    arrow(ctx, top[1][0] + 30, wy + 40, top[1][0] + 190, wy + 40, pp, '#FF7A6A', 18);
    label(ctx, 'TALL + THIN', 540, 370, { t, t0: S.tallT, size: 58 });
    label(ctx, 'PUSHES OUT', 540, 1560, { t, t0: S.outT, size: 58, red: true });
  };

  // a real view along the nave from the west: tall middle walls, low side aisles, piers outside, flying buttresses
  function naveView(ctx, t, fly) {
    const gy = 1460, L = [400, 680], TOP = 640;
    T2.cast(ctx, 540, gy, 900, 120, 0.3);
    // side aisles with lean-to roofs
    for (const [ax, sx] of [[250, -1], [830, 1]]) { const inner = sx < 0 ? L[0] : L[1];
      const p = [[Math.min(ax, inner), gy], [Math.min(ax, inner), 1150], [Math.max(ax, inner), 1150], [Math.max(ax, inner), gy]]; T2.roundPoly(ctx, p, 4, 3); ctx.fillStyle = T2.litGrad(ctx, Math.min(ax, inner), 1150, 150, 310, LIME); ctx.fill(); T2.stroke(ctx, 5, T2.ink(LIME));
      const r = [[ax - sx * 12, 1154], [inner, 1040], [inner, 1150]]; T2.roundPoly(ctx, r, 3, 4); ctx.fillStyle = T2.litGrad(ctx, Math.min(ax, inner), 1040, 160, 114, '#6E6A74'); ctx.fill(); T2.stroke(ctx, 5);
      ctx.beginPath(); lancet(ctx, (ax + inner) / 2 - 26, gy - 60, 52, 120, 190); ctx.fillStyle = '#3A3046'; ctx.fill(); }
    // the tall nave walls + roof
    { const p = [[L[0], gy], [L[0], TOP], [L[1], TOP], [L[1], gy]]; T2.roundPoly(ctx, p, 4, 5); ctx.fillStyle = T2.litGrad(ctx, L[0], TOP, 280, gy - TOP, LIME); ctx.fill();
      ctx.save(); T2.roundPoly(ctx, p, 4, 5); ctx.clip(); ctx.strokeStyle = T2.css(T2.rgbOf(LIME_D), 0.5); ctx.lineWidth = 2; for (let y = gy; y > TOP; y -= 30) { ctx.beginPath(); ctx.moveTo(L[0], y); ctx.lineTo(L[1], y); ctx.stroke(); } ctx.restore();
      T2.roundPoly(ctx, p, 4, 5); T2.stroke(ctx, 5, T2.ink(LIME));
      ctx.beginPath(); lancet(ctx, 500, 900, 80, 150, 240); ctx.fillStyle = '#3A3046'; ctx.fill(); ctx.beginPath(); ctx.arc(540, 760, 40, 0, Math.PI * 2); ctx.fillStyle = '#3A3046'; ctx.fill();
      const r = [[L[0] - 16, TOP + 4], [540, TOP - 190], [L[1] + 16, TOP + 4]]; T2.roundPoly(ctx, r, 4, 6); ctx.fillStyle = T2.litGrad(ctx, L[0], TOP - 190, 300, 194, '#5E6A80'); ctx.fill(); T2.stroke(ctx, 5); }
    // piers outside (they stand on the ground) and the flying buttresses growing from them at "flying"
    for (const [px, sx, w] of [[150, -1, 0], [930, 1, 1]]) {
      T2.cast(ctx, px, gy, 90, 60, 0.3); T2.stone(ctx, px - 40, 980, 80, gy - 980, { col: LIME, seed: 501 + w, lw: 5 });
      poly(ctx, [[px - 46, 984], [px, 930], [px + 46, 984]], LIME_D, 4);
      const tgt = sx < 0 ? [L[0], 760] : [L[1], 760], start = [px - sx * 40, 1000], k = fly;
      if (k > 0) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * k, x = lerp(start[0], tgt[0], u), y = lerp(start[1], tgt[1], u) - Math.sin(Math.PI * u) * 70; pts.push([x, y]); }
        ln(ctx, pts, 34, OL); ln(ctx, pts, 24, T2.hi(LIME, 0.1)); ln(ctx, pts.map(([x, y]) => [x, y + 16]), 8, T2.lo(LIME, 0.3)); }
    }
  }
  SH.buttress = (ctx, t, lt, d) => {
    if (t < S.armsT - 0.05) {
      setDay(); daySky(ctx, t, { seed: 8 });
      groundV2(ctx, 1450, { seed: 17, rows: 5 });
      naveView(ctx, t, rise(t, S.flyT - 0.2, 0.9));
      // scaffold poles on the ground next to the piers, a mason up on the aisle roof watching
      T2.longShadow(ctx, 540, G0, 140, 90, 0.3);
      for (const [wx, wi] of [[850, 4], [975, 1]]) { T2.cast(ctx, wx, G0, 80, 70, 0.3); worker(ctx, wx, G0, 1.0, { t, i: wi, col: TUNICS[wi], face: t >= S.flyT + 0.3 ? 'wow' : 'neutral', look: -0.5, point: wi === 4 && t >= S.flyT ? [-120, -440] : null, pointHand: 'l' }); }
      K(ctx, { x: 200, y: G0, t, pose: 'point' });
      label(ctx, 'FLYING BUTTRESSES', 540, 470, { t, t0: S.flyT, size: 54 });
      return;
    }
    board(ctx, t);
    const lean = 0.07 * (1 - rise(t, S.backT - 0.1, 0.5));
    const top = section(ctx, t, { draw: 1, tall: 1, lean, butt: rise(t, S.armsT - 0.05, 0.7) });
    const pp = rise(t, S.backT - 0.15, 0.4), wy = top[0][1];
    arrow(ctx, top[0][0] - 200, wy + 160, top[0][0] - 40, wy + 50, pp, '#8CE07A', 18);
    arrow(ctx, top[1][0] + 200, wy + 160, top[1][0] + 40, wy + 50, pp, '#8CE07A', 18);
    label(ctx, 'STONE ARMS', 540, 370, { t, t0: S.armsT, size: 58 });
    label(ctx, 'PUSH BACK', 540, 1560, { t, t0: S.backT, size: 58, red: true });
  };

  // ---------- inside: the walls turn into windows of stained glass ----------
  const GLASS = ['#2E5DA8', '#C83A32', '#E9B43A', '#3E8E5A', '#7A3E9A', '#2E7AA8', '#D8603A'];
  function glassPane(ctx, path, x, y, w, h, fill, seed, a = 1) {
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip();
    ctx.fillStyle = '#6E6670'; ctx.fillRect(x, y, w, h);
    if (fill > 0) { ctx.beginPath(); ctx.rect(x, y + h * (1 - fill), w, h * fill + 2); ctx.clip();
      const cs = 30; for (let i = 0; i * cs < w + cs; i++) for (let j = 0; j * cs < h + cs; j++) { ctx.globalAlpha = a; ctx.fillStyle = GLASS[Math.floor(hash(seed, i, j) * GLASS.length)]; ctx.fillRect(x + i * cs, y + j * cs, cs, cs);
        ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#FFF6D8'; ctx.fillRect(x + i * cs + 4, y + j * cs + 4, 8, 8); }
      ctx.globalAlpha = 1; ctx.strokeStyle = '#1E1820'; ctx.lineWidth = 3; for (let i = 0; i * cs < w + cs; i++) { ctx.beginPath(); ctx.moveTo(x + i * cs, y); ctx.lineTo(x + i * cs, y + h); ctx.stroke(); } for (let j = 0; j * cs < h + cs; j++) { ctx.beginPath(); ctx.moveTo(x, y + j * cs); ctx.lineTo(x + w, y + j * cs); ctx.stroke(); } }
    ctx.restore(); ctx.beginPath(); path(ctx); ctx.lineWidth = 8; ctx.strokeStyle = '#2A2430'; ctx.stroke();
  }
  SH.glass = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFE2B0', cool: '#2A2440', haze: '#8A7A90', dir: [0, -1], sun: [540, 470], back: true, rim: '#FFE6B8' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#3E3646'], [0.6, '#5A4E58'], [1, '#4A3E44']]); ctx.fillRect(0, 0, W, H);
    // the end wall: rose window above, five lancets below; panes fill with colour from "turn" to "windows"
    const turn = S.wt(8, 'turn'), fillAt = (i) => clamp((t - turn - i * 0.12) / 0.5);
    const RX = 540, RY = 470, RR = 250;
    ell(ctx, RX, RY, RR + 34, RR + 34, '#7A6E72', 6);
    glassPane(ctx, (k) => k.arc(RX, RY, RR, 0, Math.PI * 2), RX - RR, RY - RR, 2 * RR, 2 * RR, fillAt(5), 77);
    ctx.save(); ctx.strokeStyle = '#2A2430'; ctx.lineWidth = 10; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(RX + Math.cos(a) * 60, RY + Math.sin(a) * 60); ctx.lineTo(RX + Math.cos(a) * RR, RY + Math.sin(a) * RR); ctx.stroke(); } ctx.beginPath(); ctx.arc(RX, RY, 60, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(RX, RY, 160, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 5; i++) { const x = 150 + i * 160; glassPane(ctx, (k) => lancet(k, x, 1250, 110, 330, 480), x, 770, 110, 480, fillAt(i), 90 + i); }
    // piers and the pointed arch framing the bay (in front of the windows)
    for (const px of [40, 980]) { const p = [[px - 50, 1500], [px - 50, 0], [px + 50, 0], [px + 50, 1500]]; T2.roundPoly(ctx, p, 4, px); ctx.fillStyle = T2.litGrad(ctx, px - 50, 0, 100, 1500, '#8C8086'); ctx.fill(); T2.stroke(ctx, 6); }
    // floor: stone tiles in perspective, coloured light pools appear with the glass
    ctx.fillStyle = T2.vGrad(ctx, 1380, 1920, [[0, '#6E6470'], [1, '#4A4048']]); ctx.fillRect(-10, 1380, W + 20, 560);
    ctx.save(); ctx.strokeStyle = 'rgba(30,24,30,0.5)'; ctx.lineWidth = 3; for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 40, 1380); ctx.lineTo(540 + i * 260, 1920); ctx.stroke(); } for (let j = 0; j < 7; j++) { const y = 1380 + 540 * Math.pow(j / 6, 1.7); ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(W + 10, y); ctx.stroke(); } ctx.restore();
    ln(ctx, [[-10, 1380], [W + 10, 1380]], 5, '#2A2430');
    { const a = clamp((t - turn) / 0.8); if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.35 * a * fillAt(i); ctx.fillStyle = GLASS[i % GLASS.length]; ctx.beginPath(); ctx.ellipse(205 + i * 160, 1640 + (i % 2) * 40, 90, 40, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); } }
    T2.longShadow(ctx, 540, G0, 140, 200, 0.4);
    for (const [wx, wi] of [[250, 2], [830, 5]]) { T2.longShadow(ctx, wx, G0, 100, 200, 0.4); worker(ctx, wx, G0, 1.0, { t, i: wi, col: TUNICS[wi], face: t >= S.stainT ? 'wow' : 'neutral', look: wx < 540 ? 0.4 : -0.4, point: wi === 5 && t >= S.glassT ? [-90, -500] : null, pointHand: 'l' }); }
    K(ctx, { x: 540, y: G0, t, pose: t >= S.glassT ? 'point' : 'down' });
    label(ctx, 'STAINED GLASS', 540, 1100, { t, t0: S.stainT, size: 56 });
  };
  // ---------- the roof frame: "the forest" of 1,300 oaks ----------
  SH.forest = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFD9A0', cool: '#2E2238', haze: '#6E5240', dir: [-0.7, -0.7], sun: [-200, 200], back: false, rim: '#FFDFA8' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#2E2228'], [0.5, '#4A3428'], [1, '#3A2A22']]); ctx.fillRect(0, 0, W, H);
    const c = { x: 540, y: 960, z: lerp(1, 1.06, eio(lt / d)) };
    cam(ctx, c, () => {
      // light through the gaps in the roof boards, falling from the upper left
      ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFD9A0'; ctx.beginPath(); const x = 80 + i * 190; ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 420, 1500); ctx.lineTo(x + 300, 1500); ctx.closePath(); ctx.fill(); } ctx.restore();
      // the attic floor: the backs of the stone vaults (humps), dusty
      ctx.fillStyle = T2.vGrad(ctx, 1150, 1920, [[0, '#8A7A62'], [1, '#5A4A3A']]); ctx.beginPath(); ctx.moveTo(-20, 1240); for (let x = -20; x <= 1100; x += 20) ctx.lineTo(x, 1200 + Math.abs(Math.sin(x / 1100 * Math.PI * 2)) * 50); ctx.lineTo(1100, 1920); ctx.lineTo(-20, 1920); ctx.closePath(); ctx.fill(); T2.stroke(ctx, 4, '#3A2A20');
      // trusses from far to near (perspective: smaller, paler, higher far away)
      for (let i = 0; i < 9; i++) { const k = 0.28 + i * 0.12; truss(ctx, 540, 820 + 300 * k, 980 * k, 760 * k, k, clamp(0.75 - i * 0.1)); }
      // at "forest" the beams turn into the trees they came from (soft crowns behind the frame)
      { const a = clamp((t - S.forestT) / 0.4) * 0.45; if (a > 0) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 7; i++) T2.clump(ctx, 120 + i * 140, 420 + (i % 2) * 60, 1.4, 900 + i, '#5E8A44', 0.2); ctx.restore(); } }
      // a carpenter sits ON a tie beam (his seat touches the beam, legs hang down) and pegs a joint
      const seatY = 820 + 300 * 1.0, tie = [540 - 490, 540 + 490];
      truss(ctx, 540, seatY, 980, 760, 1.0, 0.0);
      worker(ctx, 720, seatY - 14, 0.7, { t, i: 0, pose: 'perch', knee: 30, drop: 120, col: '#86704F', face: t >= S.forestT ? 'smile' : t >= S.oakT ? 'wow' : 'neutral', look: -0.5, point: t >= S.stamp1300 && t < S.forestT ? [-120, -520] : null, pointHand: 'l' });
      void tie;
      // the beam carrier walks in from the right while the camera is close on the truss (keeps him out of the close-up)
      const wk = rise(t, S.forestT - 0.1, 0.7), cx9 = lerp(1260, 950, wk);
      T2.cast(ctx, cx9 - 20, G0, 80, 90, 0.3);
      worker(ctx, cx9, G0, 1.0, { t, i: 3, col: '#9B7A52', pose: 'carry', step: wk > 0 && wk < 1, face: t >= S.forestT ? 'laugh' : 'neutral', front: (k) => { const p = [[-160, -392], [160, -392]]; ln(k, p, 46, OL); ln(k, p, 34, OAK); } });
      T2.cast(ctx, 250, G0, 140, 90, 0.3);
      K(ctx, { x: 240, y: G0, t, pose: t >= S.oakT ? 'point' : 'down' });
    });
    label(ctx, '1,300 OAK TREES', 540, 380, { t, t0: S.stamp1300, size: 56 });
    label(ctx, '"THE FOREST"', 540, 1000, { t, t0: S.forestT, size: 58, red: true });
  };

  // ---------- 2019: the forest burns, the spire falls ----------
  SH.fire = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFB060', cool: '#1A1630', haze: '#3A2A3A', dir: [0, -1], sun: [540, 640], back: true, rim: '#FFB066' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#121226'], [0.3, '#2A1E36'], [0.52, '#6E3A2E'], [0.7, '#2A2230'], [1, '#1A1620']]); ctx.fillRect(0, 0, W, H);
    { const g = ctx.createRadialGradient(540, 640, 20, 540, 640, 700); g.addColorStop(0, 'rgba(255,150,60,0.6)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    // smoke plume drifting right
    for (let i = 0; i < 4; i++) smoke(ctx, 460 + i * 60, 640, t, 30 + i, { s: 1.6, rise: 700, n: 8, col: '70,60,70', a: 0.5, rate: 0.25 });
    // roof ridge behind the towers, burning; the spire stands in the fire until "fall"
    poly(ctx, [[400, 720], [540, 600], [680, 720]], '#2A2028', 5);
    const fa = clamp((t - S.fallT + 0.15) / 0.7), rot = 1.25 * ease.inQuad(fa), drop = 220 * ease.inQuad(clamp((fa - 0.55) / 0.45));
    if (fa < 1) { ctx.save(); ctx.translate(540, 610 + drop); ctx.rotate(rot); const sp = (k) => { k.moveTo(-26, 0); k.lineTo(-6, -360); k.lineTo(6, -360); k.lineTo(26, 0); k.closePath(); };
      ctx.beginPath(); sp(ctx); ctx.fillStyle = T2.vGrad(ctx, -360, 0, [[0, '#4A3A40'], [1, '#2A2028']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,170,90,0.6)'; ctx.lineWidth = 3; for (let y = -40; y > -340; y -= 40) { ctx.beginPath(); ctx.moveTo(-24 * (1 + y / 360), y); ctx.lineTo(24 * (1 + y / 360), y); ctx.stroke(); }
      ctx.restore(); }
    for (let i = 0; i < 7; i++) fire(ctx, 420 + i * 40, 700 - Math.sin(i / 6 * Math.PI) * 80, 0.9 + 0.3 * hash(9, i), t + i * 0.37, clamp((t - S.shot('fire').t0) / 0.6 + 0.4));
    if (t > S.fallT + 0.4) for (let i = 0; i < 4; i++) fire(ctx, 500 + i * 40, 650, 1.2, t + i, clamp((t - S.fallT - 0.4) / 0.3));
    // sparks
    ctx.save(); for (let i = 0; i < 40; i++) { const ph = (t * 0.6 + hash(11, i)) % 1, x = 420 + hash(12, i) * 260 + ph * 120, y = 680 - ph * 520; ctx.globalAlpha = (1 - ph) * 0.9; ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    facade(ctx, 540, 1300, 0.8, { glow: 0.5 });
    // river with the reflection of the fire
    river(ctx, 1300, 1480, t, { c0: '#3A2A3A', c1: '#1E1A2A', seed: 8 });
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#FF9A4A'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(540 + Math.sin(t * 2 + i) * 20, 1320 + i * 20, 120 - i * 10, 5, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    // the quay in front: people watching, back-lit by the fire
    ctx.fillStyle = T2.vGrad(ctx, 1480, 1920, [[0, '#4A3E44'], [1, '#221C24']]); ctx.fillRect(-10, 1480, W + 20, 440); ln(ctx, [[-10, 1482], [W + 10, 1482]], 6, '#6E5A5A');
    for (const [wx, wi, lk] of [[770, 5, -0.4], [920, 2, -0.6]]) { T2.longShadow(ctx, wx, G0, 100, 160, 0.45); worker(ctx, wx, G0, 1.0, { t, i: wi, col: TUNICS[wi], face: t >= S.fallT ? 'wow' : 'neutral', look: lk, point: wi === 2 && t >= S.burnT && t < S.fallT + 0.4 ? [-110, -470] : null, pointHand: 'l' }); }
    T2.longShadow(ctx, 220, G0, 140, 160, 0.45);
    K(ctx, { x: 220, y: G0, t, pose: 'down' });
    label(ctx, '2019', 820, 430, { t, t0: S.stamp2019, size: 84, red: true });
  };

  // ---------- 2019–2024: carpenters hew the new beams with hand axes ----------
  SH.rebuild = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 10 });
    town(ctx, -80, 1180, 1244, 81, 0.6, 0.55);
    facade(ctx, 860, 1246, 0.5, {});
    // the new oak roof frame going up on top, a timber crane beside it
    for (let i = 0; i < 4; i++) truss(ctx, 860, 1246 - 520 * 0.72 - 4 + i * 2, 150, 120, 0.22, 0.45);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#DCE3EA'; ctx.fillRect(0, 600, W, 650); ctx.restore();
    groundV2(ctx, 1240, { seed: 19, rows: 6 });
    // the beam on two trestles (0.6 m), 0.3 x 0.3 m oak, hewn flat along its front face
    const BT = 1279, BB = 1373;
    T2.cast(ctx, 800, G0, 900, 140, 0.32);
    for (const lx of [520, 1000]) { ln(ctx, [[lx - 34, G0], [lx, BB]], 16, OL); ln(ctx, [[lx - 34, G0], [lx, BB]], 9, OAK); ln(ctx, [[lx + 34, G0], [lx, BB]], 16, OL); ln(ctx, [[lx + 34, G0], [lx, BB]], 9, OAK); }
    // the carpenter behind the beam holds it steady and nods at "axes"
    worker(ctx, 930, 1470, 0.95, { t, i: 6, col: '#7D6A55', face: t >= S.axesT ? 'smile' : 'neutral', nod: t >= S.axesT ? 1 : 0, look: -0.8, hands: () => [[-70, -210], [60, -215]] });
    { const p = [[380, BT], [1180, BT], [1180, BB], [380, BB]]; T2.roundPoly(ctx, p, 8, 5); ctx.fillStyle = T2.litGrad(ctx, 380, BT, 800, BB - BT, OAK); ctx.fill();
      ctx.save(); T2.roundPoly(ctx, p, 8, 5); ctx.clip(); ctx.strokeStyle = 'rgba(70,40,20,0.45)'; ctx.lineWidth = 2.5; for (let i = 0; i < 7; i++) { ctx.beginPath(); for (let x = 380; x <= 1180; x += 40) ctx.lineTo(x, BT + 10 + i * 12 + Math.sin(x * 0.02 + i) * 3); ctx.stroke(); }
      // the hewn part (flat, lighter) grows towards the right with every stroke
      const n = S.axeHits.filter((h) => t >= h).length, hx = 470 + n * 45; ctx.fillStyle = 'rgba(240,200,140,0.45)'; ctx.fillRect(380, BT, hx - 380, BB - BT);
      for (let i = 0; i < n; i++) { ctx.strokeStyle = 'rgba(90,55,25,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(470 + i * 45, BT + 4); ctx.quadraticCurveTo(460 + i * 45, BT + 46, 472 + i * 45, BB - 4); ctx.stroke(); }
      T2.innerShade(ctx, 380, BT, 800, BB - BT, 0.3); ctx.restore(); T2.roundPoly(ctx, p, 8, 5); T2.stroke(ctx, 6, T2.ink(OAK));
      ell(ctx, 384, (BT + BB) / 2, 14, 44, T2.hi(OAK, 0.3), 4); }
    // Karim swings the hand axe down along the beam's face (both hands on the handle)
    const kx = 300, k = poundY(t + 0.1, 0, 1), a = lerp(-1.9, 1.17, k);
    const hand = [lerp(180, 250, k), lerp(-1150, -780, k)], back = [hand[0] - Math.cos(a) * 80, hand[1] - Math.sin(a) * 80];
    T2.longShadow(ctx, kx, G0, 140, 90, 0.3);
    K(ctx, { x: kx, y: G0, t, arms: (side) => side === 1 ? [hand[0], hand[1], -20, 'fist'] : [back[0], back[1], 20, 'fist'], prop: (k2, hands) => { axe(k2, hands[1][0], hands[1][1], a, 300, 2.3); } });
    for (const h of S.axeHits) chips(ctx, 455 + S.axeHits.indexOf(h) * 45, 1300, t, h, 0.7, Math.round(h * 10), '226,180,120');
    label(ctx, '5 YEARS', 540, 470, { t, t0: S.stamp5, size: 70 });
    label(ctx, 'HAND AXES', 540, 600, { t, t0: S.axesT, size: 58, red: true });
  };

  // ---------- sunset: the finished front, the mason's mark, medieval graffiti ----------
  SH.outro = (ctx, t, lt, d) => {
    T2.setLight({ warm: '#FFE2A8', cool: '#4A3460', haze: '#F2C6A8', dir: [0, -1], sun: [540, 690], back: true, rim: '#FFD592' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#9C6C8E'], [0.28, '#E2866E'], [0.5, '#F6B27C'], [0.62, '#FCD9A6'], [1, '#FCE6C0']]); ctx.fillRect(0, 0, W, H);
    { const g = ctx.createRadialGradient(540, 690, 40, 540, 690, 640); g.addColorStop(0, 'rgba(255,244,210,0.95)'); g.addColorStop(0.2, 'rgba(255,226,160,0.5)'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(540, 690, 70, 0, Math.PI * 2); ctx.fillStyle = '#FFF3D2'; ctx.fill(); }
    for (const [x, y, s, sd] of [[140, 380, 0.8, 3], [860, 300, 1.1, 8], [980, 560, 0.6, 13]]) T2.cloud(ctx, x + t * 5 * s, y, s, sd, { top: '#FFE7C4', bottom: '#C48C9A' });
    town(ctx, -80, 1180, 1336, 91, 0.45, 0.6);
    facade(ctx, 540, 1338, 0.8, {});
    // ground, darker towards us
    const gtop = (x) => 1330 + (U.noise1(x * 0.006, 41) - 0.5) * 20; const gp = []; for (let x = -200; x <= 1300; x += 40) gp.push([x, gtop(x)]); gp.push([1300, 2400], [-200, 2400]);
    T2.smooth(ctx, gp); ctx.fillStyle = T2.vGrad(ctx, 1320, 1920, [[0, '#D4BC82'], [0.3, '#A48F58'], [1, '#5E5032']]); ctx.fill(); T2.smooth(ctx, gp.slice(0, -2), false); T2.stroke(ctx, 4, T2.ink('#A8955C'));
    for (let r = 0; r < 6; r++) { const y = 1360 + r * 64 + r * r * 5; T2.grassBand(ctx, -150 + (r % 2) * 40, 1250, () => y + (U.noise1(r * 3.1, 5) - 0.5) * 26, 16 + r * 7, 300 + r, '#7E9446', 0, 0.2 + r * 0.03); }
    // the bench block with two workers sitting ON it (perch), long shadows towards us
    const BX0 = 700, BX1 = 1010;
    T2.longShadow(ctx, (BX0 + BX1) / 2, 1710, BX1 - BX0, 260, 0.42);
    T2.stone(ctx, BX0, 1620, BX1 - BX0, 90, { col: '#CFC5B0', seed: 44, lw: 6, moss: 0.5 });
    { const top = [[BX0 + 4, 1624], [BX1 - 4, 1624], [BX1 + 12, 1578], [BX0 + 22, 1578]]; T2.roundPoly(ctx, top, 14, 45); ctx.fillStyle = T2.vGrad(ctx, 1578, 1624, [[0, '#FBEBC8'], [1, '#D9CDB2']]); ctx.fill(); T2.roundPoly(ctx, top, 14, 45); T2.stroke(ctx, 6, T2.ink('#CFC5B0')); }
    const fL = t >= S.graffT ? 'laugh' : t >= S.marksT ? 'smile' : 'neutral';
    for (const [wx, wi, wc] of [[780, 1, '#8F3E2E'], [930, 4, '#5E6E8C']]) { T2.longShadow(ctx, wx, 1712, 95, 240, 0.38); worker(ctx, wx, 1600, 0.9, { t: t + wi * 0.3, pose: 'perch', knee: 34, drop: 112 / 0.9, i: wi, col: wc, face: fL, nod: t >= S.graffT ? 1 : 0, look: -0.8 }); }
    // the standing block Karim signs with his mason's mark (one stroke per scratch)
    const MX = 392, MY = 1262, SB = [322, 1290, 140, 225];
    T2.longShadow(ctx, SB[0] + SB[2] / 2, SB[1] + SB[3], SB[2], 260, 0.4);
    T2.stone(ctx, SB[0], SB[1], SB[2], SB[3], { col: '#DCCFB0', seed: 57, lw: 6 });
    T2.stone(ctx, SB[0] - 6, MY - 70, SB[2] + 12, 76, { col: '#E4D8BA', seed: 58, lw: 6, cracks: false });
    const nSeg = S.scratchHits.reduce((s, h) => s + clamp((t - (h - 0.25)) / 0.25), 0);
    masonMark(ctx, MX, MY, nSeg, 1.3);
    const seg = Math.min(MARK.length - 1, Math.floor(nSeg)), uu = clamp(nSeg - seg), [ma, mb] = MARK[seg];
    const tip = [MX + lerp(ma[0], mb[0], uu) * 1.3, MY + lerp(ma[1], mb[1], uu) * 1.3];
    const kx = 270, ky = 1515;
    T2.longShadow(ctx, kx, ky, 150, 380, 0.42);
    const ht = kL(kx, ky, tip[0] - 40, tip[1] - 34);
    K(ctx, { x: kx, y: ky, t, arms: (side) => side === 1 ? [ht[0], ht[1], -30, 'fist'] : [-168, -400, -22, 'fist'], prop: (k2, hands) => { const h = hands[1], e = [h[0] + 95, h[1] + 80]; ln(k2, [h, e], 22, OL); ln(k2, [h, e], 12, '#9AA0A8'); } });
    for (const h of S.scratchHits) chips(ctx, tip[0], tip[1], t, h, 0.35, Math.round(h * 10), '246,238,218');
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Eiffel Tower', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else { label(ctx, 'MASON MARK', 540, 420, { t, t0: S.marksT, size: 56 }); label(ctx, 'MEDIEVAL GRAFFITI', 540, 560, { t, t0: S.graffT, size: 56, red: true }); }
  };
  // camera angles per shot: [from time, zoom, focus x, focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[onHit(S.layHits, S.firstT), 1.6, 800, 1250]],
    island: [[S.mudT, 1.6, 720, 1180]],
    quarry: [[onHit(S.pickHits, S.underT + 0.3), 1.45, 380, 1250], W1(S.catT - 0.2)],
    template: [[S.tplT - 0.4, 1.3, 600, 1150]],
    barge: [[S.seineT - 0.3, 1.4, 520, 1350], W1(S.siteT - 0.2)],
    wheel: [[S.hamT, 1.5, 420, 1150], W1(S.drumT)],
    push: [[S.outT - 0.1, 1.25, 540, 1000]],
    glass: [[S.stainT, 2.0, 540, 500]],
    forest: [[S.oakT, 1.5, 680, 1000], W1(S.forestT - 0.1)],
    fire: [[S.burnT, 2.0, 540, 500]],
    rebuild: [[onHit(S.axeHits, S.wt(11, 'beams')), 1.5, 450, 1250], W1(S.axesT - 0.05)],
    outro: [[S.wt(12, 'scratched'), 1.7, 380, 1230], W1(S.graffT - 0.15)],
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
