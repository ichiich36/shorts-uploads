// THE FILM — Ep 10 "How the Eiffel Tower was built". One shot per sentence of the voiceover (score.js), Stil v2 (channels/howitwasbuilt_stil.md).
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
  const K = (ctx, o) => Karim.draw(ctx, Object.assign({ s: KS, out: 'belle', blink: ((o.t || 0) % 3.7) < 0.12, mouth: mouthAt(o.t || 0) }, o));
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
  // ================= Eiffel Tower parts (Ep 10) =================
  const IRON = '#93583C', IRON_D = '#5E3524', STEEL = '#7C8088', BRICK = '#A95A43', COBBLE = '#8E8478';
  // the tower in front view, h = full height (300 m), u = 0 at the ground .. 1 at the tip
  const TWf = (u) => 0.205 * (1 - u) ** 2.4 + 0.013;                                      // outer half width / h
  const TIf = (u) => (u >= 0.39 ? 0 : TWf(u) * 0.6 * (1 - u / 0.39) ** 0.75);           // inner edge of a leg / h
  function eiffel(ctx, cx, yb, h, { build = 1, depth = 0, col = IRON, plat = 1, top = 1, rails = 0, lw = 6 } = {}) {
    const Y = (u) => yb - u * h, Xo = (u, sd) => cx + sd * TWf(u) * h, Xi = (u, sd) => cx + sd * TIf(u) * h;
    const c = T2.haze(col, depth), cd = T2.haze(IRON_D, depth), L = Math.max(1.2, lw * (1 - 0.6 * depth));
    const uB = clamp(build);
    ctx.save(); ctx.beginPath(); ctx.rect(-6000, Y(uB) - 2, 12000, 12000); ctx.clip();
    // see-through lattice: a pale fill, the cross bracing, the strong corner girders (lit side left, shade side right)
    const truss = (outer, inner, u0, u1, step) => {
      const P = []; for (let u = u0; u <= u1 + 1e-6; u += 0.005) P.push(outer(u)); for (let u = u1; u >= u0 - 1e-6; u -= 0.005) P.push(inner(u));
      ctx.save(); ctx.beginPath(); ctx.moveTo(...P[0]); for (const p of P) ctx.lineTo(...p); ctx.closePath();
      ctx.globalAlpha = 0.28; ctx.fillStyle = c; ctx.fill(); ctx.globalAlpha = 1; ctx.clip();
      ctx.strokeStyle = cd; ctx.lineWidth = L * 0.45; ctx.beginPath();
      for (let u = u0; u < u1; u += step) { const a = outer(u), b = inner(u), a2 = outer(Math.min(u1, u + step)), b2 = inner(Math.min(u1, u + step)); ctx.moveTo(...a); ctx.lineTo(...b2); ctx.moveTo(...b); ctx.lineTo(...a2); ctx.moveTo(...a); ctx.lineTo(...b); }
      ctx.stroke(); ctx.restore();
    };
    const edge = (f, u0, u1, w, colr) => { const P = []; for (let u = u0; u <= u1 + 1e-6; u += 0.005) P.push(f(u)); ln(ctx, P, w + L * 0.9, T2.haze(OL, depth * 0.7)); ln(ctx, P, w, colr); };
    for (const sd of [-1, 1]) {
      truss((u) => [Xo(u, sd), Y(u)], (u) => [Xi(u, sd), Y(u)], 0, 0.39, 0.022);
      edge((u) => [Xo(u, sd), Y(u)], 0, 0.39, L * 1.6, sd < 0 ? T2.hi(c, 0.18) : cd);
      edge((u) => [Xi(u, sd), Y(u)], 0, 0.385, L * 1.1, sd < 0 ? c : cd);
      if (rails) edge((u) => [lerp(Xo(u, sd), Xi(u, sd), 0.5), Y(u)], 0.02, 0.385, L * 0.6, T2.haze('#C9CDD3', depth));
      // the masonry foot each leg stands on (real: ~26 m square piers, shown as the visible cap)
      T2.roundPoly(ctx, [[Xo(0, sd) + sd * 0.01 * h, yb + 0.004 * h], [Xi(0, sd) - sd * 0.006 * h, yb + 0.004 * h], [Xi(0, sd) - sd * 0.006 * h, yb - 0.006 * h], [Xo(0, sd) + sd * 0.01 * h, yb - 0.006 * h]], 3, 7);
      ctx.fillStyle = T2.haze(LIME, depth); ctx.fill(); T2.stroke(ctx, L * 0.7, T2.ink(LIME, depth));
    }
    // the shaft above the second platform
    for (const sd of [-1, 1]) {}
    truss((u) => [Xo(u, -1), Y(u)], (u) => [Xo(u, 1), Y(u)], 0.39, 0.9, 0.03);
    edge((u) => [Xo(u, -1), Y(u)], 0.39, 0.9, L * 1.4, T2.hi(c, 0.18)); edge((u) => [Xo(u, 1), Y(u)], 0.39, 0.9, L * 1.4, cd);
    // the decorative arch under the first platform
    { const a = [Xi(0.03, -1), Y(0.03)], b = [Xi(0.03, 1), Y(0.03)], ap = Y(0.175);
      ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo(a[0] + 0.02 * h, ap - 0.02 * h, b[0] - 0.02 * h, ap - 0.02 * h, b[0], b[1]);
      ctx.lineWidth = L * 2.6; ctx.strokeStyle = T2.haze(OL, depth * 0.7); ctx.stroke(); ctx.lineWidth = L * 1.6; ctx.strokeStyle = c; ctx.stroke(); }
    // platforms (u 0.19 and 0.39) and the top cabin
    const deck = (u, th, over) => { const x0 = Xo(u, -1) - over * h, x1 = Xo(u, 1) + over * h; T2.roundPoly(ctx, [[x0, Y(u)], [x1, Y(u)], [x1, Y(u) - th * h], [x0, Y(u) - th * h]], 2, 5);
      ctx.fillStyle = T2.litGrad(ctx, x0, Y(u) - th * h, x1 - x0, th * h, c); ctx.fill(); T2.stroke(ctx, L * 0.8, T2.ink(col, depth));
      ctx.save(); ctx.strokeStyle = cd; ctx.lineWidth = L * 0.4; ctx.beginPath(); for (let x = x0 + 0.012 * h; x < x1; x += 0.012 * h) { ctx.moveTo(x, Y(u) - 2); ctx.lineTo(x, Y(u) - th * h + 2); } ctx.stroke(); ctx.restore(); };
    if (plat >= 1 && uB > 0.19) deck(0.19, 0.022, 0.012);
    if (plat >= 2 && uB > 0.39) deck(0.39, 0.016, 0.008);
    if (top && uB > 0.9) { deck(0.9, 0.025, 0.012); ln(ctx, [[cx, Y(0.925)], [cx, Y(0.985)]], L * 1.1 + 3, OL); ln(ctx, [[cx, Y(0.925)], [cx, Y(0.985)]], L * 1.1, c); }
    ctx.restore();
    return { Y, Xo, Xi };
  }
  // a wooden trestle tower (temporary support), stands on the ground
  function woodTower(ctx, x, yb, w, h, depth = 0) {
    const c = T2.haze(OAK, depth), L = Math.max(2, 7 * (1 - 0.6 * depth)), n = Math.max(2, Math.round(h / (w * 0.9)));
    T2.cast(ctx, x, yb, w * 0.7, 30, 0.25);
    ctx.save(); ctx.lineCap = 'round';
    const post = (xx) => { ln(ctx, [[xx, yb], [xx, yb - h]], L * 1.8 + 4, T2.haze(OL, depth * 0.7)); ln(ctx, [[xx, yb], [xx, yb - h]], L * 1.8, c); };
    for (let i = 0; i < n; i++) { const y0 = yb - (h * i) / n, y1 = yb - (h * (i + 1)) / n; ln(ctx, [[x - w / 2, y0], [x + w / 2, y1]], L, T2.lo(c, 0.15)); ln(ctx, [[x + w / 2, y0], [x - w / 2, y1]], L, T2.lo(c, 0.15)); ln(ctx, [[x - w / 2, y1], [x + w / 2, y1]], L, c); }
    post(x - w / 2); post(x + w / 2); ctx.restore();
    rect(ctx, x - w / 2 - 10, yb - h - 14, w + 20, 16, T2.haze(OAK_D, depth), Math.max(2, 4 * (1 - depth)), 3);
  }
  // a small creeper crane: base on the leg, mast, jib, rope and hook (s = 1 is ~150 px)
  function creeper(ctx, x, y, s, swing = 0, depth = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const c = T2.haze('#6D5A48', depth);
    rect(ctx, -30, -18, 60, 22, T2.haze('#4E4A46', depth), 4, 4);
    ln(ctx, [[0, -18], [0, -130]], 14, OL); ln(ctx, [[0, -18], [0, -130]], 8, c);
    const a = -0.25 + 0.15 * swing, jx = Math.cos(a) * 120, jy = -130 + Math.sin(a) * 120;
    ln(ctx, [[0, -126], [jx, jy]], 12, OL); ln(ctx, [[0, -126], [jx, jy]], 7, c); ln(ctx, [[0, -60], [jx * 0.7, jy * 0.7 - 20]], 5, T2.haze('#3A3430', depth));
    ln(ctx, [[jx, jy], [jx, jy + 90]], 3, '#2A2420'); ln(ctx, [[jx - 8, jy + 90], [jx, jy + 104], [jx + 8, jy + 90]], 4, '#2A2420');
    ctx.restore();
  }
  // a lattice girder piece: two chords, zigzag web, rivet dots (L along angle a)
  function girder(ctx, x, y, L, h, a = 0, col = IRON, lw = 6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const n = Math.max(2, Math.round(L / h));
    ctx.lineCap = 'round';
    const zz = []; for (let i = 0; i <= n; i++) zz.push([(L * i) / n, i % 2 ? h : 0]);
    ln(ctx, zz, lw * 1.1 + 4, OL); ln(ctx, zz, lw * 1.1, T2.lo(col, 0.1));
    for (const yy of [0, h]) { ln(ctx, [[0, yy], [L, yy]], lw * 1.8 + 5, OL); ln(ctx, [[0, yy], [L, yy]], lw * 1.8, yy ? T2.lo(col, 0.15) : T2.hi(col, 0.12)); }
    ctx.fillStyle = 'rgba(40,20,10,0.55)'; for (let i = 0; i <= n * 2; i++) for (const yy of [0, h]) { ctx.beginPath(); ctx.arc((L * i) / (n * 2), yy, lw * 0.35, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // Paris apartment house (1880s): cream stone, rows of tall windows with little balconies, grey zinc mansard roof with dormers
  function hauss(ctx, x, yb, w, h, seed, depth = 0) {
    const col = ['#E8DCC2', '#E2D2B2', '#EDE2CC', '#DCCDAF'][seed % 4], roof = T2.haze('#6F7887', depth), mh = h * 0.18;
    const body = [[x, yb], [x, yb - h], [x + w, yb - h], [x + w, yb]];
    T2.roundPoly(ctx, body, 4, seed); ctx.fillStyle = T2.litGrad(ctx, x, yb - h, w, h, T2.haze(col, depth)); ctx.fill();
    ctx.save(); T2.roundPoly(ctx, body, 4, seed); ctx.clip();
    const cols = Math.max(2, Math.round(w / 46)), rows = Math.max(2, Math.round(h / 70)), cw = w / cols, rh = (h - 10) / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const wx = x + k * cw + cw * 0.28, wy = yb - h + 14 + r * rh + rh * 0.12, ww = cw * 0.44, wh = rh * (r === rows - 1 ? 0.8 : 0.62);
      ctx.fillStyle = T2.haze(r === rows - 1 ? '#5A4A3E' : '#3E4656', depth); ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = T2.haze('#F4EAD6', depth); ctx.fillRect(wx - 2, wy - 4, ww + 4, 3);
      if (r === 1) { ctx.fillStyle = T2.haze('#2E2A2A', depth); ctx.fillRect(wx - 4, wy + wh - 6, ww + 8, 5); }
    }
    T2.innerShade(ctx, x, yb - h, w, h, 0.28); ctx.restore();
    T2.roundPoly(ctx, body, 4, seed); T2.stroke(ctx, Math.max(2, 5 * (1 - depth)), T2.ink(col, depth));
    const rp = [[x - 4, yb - h], [x + w * 0.08, yb - h - mh], [x + w * 0.92, yb - h - mh], [x + w + 4, yb - h]];
    T2.roundPoly(ctx, rp, 4, seed + 1); ctx.fillStyle = T2.litGrad(ctx, x, yb - h - mh, w, mh, roof); ctx.fill(); T2.stroke(ctx, Math.max(2, 4 * (1 - depth)), T2.ink('#6F7887', depth));
    for (let k = 0; k < cols; k += 2) { const dx = x + k * cw + cw * 0.3; rect(ctx, dx, yb - h - mh * 0.75, cw * 0.4, mh * 0.5, T2.haze('#D9D2C4', depth), Math.max(1.5, 3 * (1 - depth)), 3); }
    const chx = x + w * (0.2 + 0.5 * hash(seed, 9)); rect(ctx, chx, yb - h - mh - 26, 22, 30, T2.haze(BRICK, depth), Math.max(1.5, 3 * (1 - depth)), 2);
  }
  function city(ctx, x0, x1, yb, seed, depth = 0.4, s = 1) { let x = x0, i = 0; while (x < x1) { const w = (150 + 80 * hash(seed, i)) * s, h = (230 + 90 * hash(seed, i, 2)) * s; hauss(ctx, x, yb, w, h, seed * 13 + i, depth); x += w - 2; i++; } }
  // cobblestone street band
  function cobbles(ctx, y0, y1, seed = 3) {
    ctx.fillStyle = T2.vGrad(ctx, y0, y1, [[0, '#A39A8B'], [1, '#6E665C']]); ctx.fillRect(-200, y0, 1500, y1 - y0);
    ctx.save(); ctx.strokeStyle = 'rgba(40,34,30,0.35)'; ctx.lineWidth = 3;
    for (let r = 0, y = y0 + 8; y < y1; r++) { const hh = 14 + r * 3.2; for (let x = -200 + (r % 2) * hh; x < 1300; x += hh * 1.9) { ctx.beginPath(); ctx.roundRect(x, y, hh * 1.7, hh * 0.85, hh * 0.3); ctx.stroke(); } y += hh; }
    ctx.restore();
  }
  // a draught horse in Stil v2 (s = 1: ~230 px at the withers), walking right; step = walking
  function horse2(ctx, x, yb, s, t, { step = 0, col = '#8A5A3A', seed = 1, flip = false } = {}) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(flip ? -s : s, s);
    const ph = t * 2 * Math.PI * 1.1 + seed, bob = step ? Math.abs(Math.sin(ph)) * -5 : 0;
    const leg = (hx, hy, k, far) => { const sw = step ? Math.sin(ph + k) * 22 : 0, lift = step ? Math.max(0, Math.sin(ph + k)) * 16 : 0; const kx = hx + sw * 0.4, ky = hy + 70;
      const c2 = far ? T2.lo(col, 0.25) : col; ln(ctx, [[hx, hy], [kx, ky], [hx + sw, -lift]], 30, OL); ln(ctx, [[hx, hy], [kx, ky], [hx + sw, -lift]], 21, c2);
      ell(ctx, hx + sw, -lift - 6, 16, 11, '#3A2A22', 4); ell(ctx, hx + sw, -lift - 22, 14, 8, '#EDE3D0', 0); };
    leg(-118, -150 + bob, 0, true); leg(96, -150 + bob, Math.PI, true);
    ctx.save(); ctx.translate(0, bob);
    const body = T2.wobble([[-160, -150], [-150, -225], [-40, -245], [80, -240], [140, -215], [150, -150], [60, -128], [-80, -128]], 4, seed, 6);
    T2.smooth(ctx, body); ctx.fillStyle = T2.litGrad(ctx, -160, -250, 310, 125, col); ctx.fill(); T2.stroke(ctx, 7);
    // neck + head
    const neck = [[100, -225], [150, -300], [190, -330], [232, -318], [240, -290], [212, -270], [180, -250], [150, -170]];
    T2.smooth(ctx, neck); ctx.fillStyle = T2.litGrad(ctx, 100, -330, 140, 160, col); ctx.fill(); T2.stroke(ctx, 7);
    ell(ctx, 222, -300, 32, 22, col, 6); ell(ctx, 238, -296, 5, 5, OL); ell(ctx, 190, -318, 5, 6, OL);
    ln(ctx, [[176, -336], [170, -356], [184, -340]], 6, OL);
    ln(ctx, [[110, -232], [146, -296], [180, -330]], 14, '#3A2A22');
    // tail
    ln(ctx, [[-156, -210], [-190, -160], [-184, -110]], 16, '#3A2A22');
    // collar harness
    ln(ctx, [[140, -280], [168, -196]], 18, OL); ln(ctx, [[140, -280], [168, -196]], 11, '#5C3B24');
    ctx.restore();
    leg(-90, -148 + bob, Math.PI, false); leg(124, -148 + bob, 0, false);
    ctx.restore();
  }
  // flat wagon with two big spoked wheels, carrying a girder piece
  function wagon(ctx, x, yb, s, t, roll = 0) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    T2.cast(ctx, 0, 0, 380, 26, 0.3);
    rect(ctx, -260, -150, 520, 34, '#7A5232', 6, 4);
    for (const wx of [-170, 170]) { const R = 84; ell(ctx, wx, -R, R, R, null, 0); ctx.beginPath(); ctx.arc(wx, -R, R, 0, 7); ctx.lineWidth = 22; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#8A6038'; ctx.stroke();
      for (let k = 0; k < 8; k++) { const a = roll + (k * Math.PI) / 4; ln(ctx, [[wx, -R], [wx + Math.cos(a) * R, -R + Math.sin(a) * R]], 7, '#6B4526'); } ell(ctx, wx, -R, 14, 14, '#4E3A2A', 5); }
    girder(ctx, -240, -232, 470, 62, 0, IRON, 7);
    ctx.restore();
  }
  // a worker's flat cap for 1880s workers (front of a worker() call)
  // every 1880s worker wears a flat cap (drawn inside worker(), follows the nod); cap:false turns it off
  globalThis.__CAP = (k) => { k.beginPath(); k.moveTo(-57, -432); k.bezierCurveTo(-58, -492, 58, -492, 58, -432); k.bezierCurveTo(20, -446, -20, -446, -57, -432); k.closePath(); k.fillStyle = '#44464E'; k.fill(); k.lineWidth = 5; k.strokeStyle = OL; k.lineJoin = 'round'; k.stroke();
    k.beginPath(); k.moveTo(14, -440); k.quadraticCurveTo(76, -446, 86, -428); k.quadraticCurveTo(50, -424, 14, -432); k.closePath(); k.fillStyle = '#26282D'; k.fill(); k.stroke(); };
  // ---------- the shots ----------
  const SH = {};
  const eo = (u) => ease.outQuad(clamp(u));
  const rise = (t, t0, dur = 0.5) => eio((t - t0) / dur);
  const step01 = (t, hits) => hits.reduce((n, h) => n + clamp((t - h) / 0.12), 0);
  // sparks (hot iron): short bright streaks
  function sparks(ctx, x, y, t, t0, s = 1, seed = 1) { const a = t - t0; if (a < 0 || a > 0.5) return; ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const ang = -Math.PI * (0.05 + 0.9 * hash(seed, i)), sp = (300 + 300 * hash(seed, i, 2)) * s, px = x + Math.cos(ang) * sp * a, py = y + Math.sin(ang) * sp * a + 600 * a * a * s;
      ctx.globalAlpha = 1 - a / 0.5; ln(ctx, [[px, py], [px - Math.cos(ang) * 18 * s, py - Math.sin(ang) * 18 * s]], 4 * s, i % 2 ? '#FFD36B' : '#FF8A3A'); } ctx.restore(); }
  // Paris on the Champ de Mars: city behind, grass in front
  function champ(ctx, t, y = 1380, seed = 5) { city(ctx, -60, 1200, y + 8, seed, 0.6, 0.42); groundV2(ctx, y, { seed, rows: 5 }); }

  SH.hook = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 2 });
    const c = { x: 540, y: 960, z: 1 + 0.012 * lt };
    cam(ctx, c, () => {
      champ(ctx, t, 1380, 5);
      // the tower grows one notch on every snap, like a kit clicking together
      const n = step01(t, S.snapHits), b = lerp(0.42, 1, clamp(n / S.snapHits.length));
      T2.cast(ctx, 540, 1384, 300, 40, 0.25);
      const E = eiffel(ctx, 540, 1384, 1080, { build: b, plat: 2 });
      for (const h of S.snapHits) sparks(ctx, 540 + (hash(h, 1) - 0.5) * 2 * TWf(b) * 1080, E.Y(Math.min(1, lerp(0.42, 1, (S.snapHits.indexOf(h) + 1) / S.snapHits.length))), t, h, 0.6, Math.round(h * 10));
      // a pile of numbered kit pieces behind the workers (pieces 2-3 m long at this distance)
      T2.cast(ctx, 820, 1470, 280, 40, 0.3);
      girder(ctx, 650, 1420, 360, 46, 0, IRON, 6); girder(ctx, 690, 1372, 330, 40, -0.02, IRON, 6); girder(ctx, 740, 1330, 260, 36, 0.03, IRON, 5);
      T2.cast(ctx, 960, 1486, 70, 50, 0.3);
      worker(ctx, 960, 1486, 0.82, { t, i: 1, flip: true, face: t >= S.kitT ? 'smile' : 'wow', look: -0.6, point: t >= S.stamp18k ? [120, -540] : null, pointHand: 'l' });
      T2.longShadow(ctx, 210, G0, 140, 90, 0.3);
      K(ctx, { x: 210, y: G0, t, pose: t >= S.stamp2y - 0.2 ? 'point' : 'down' });
    });
    label(ctx, '2 YEARS', 560, 400, { t, t0: S.stamp2y, size: 66 });
    label(ctx, '18,038 PIECES', 560, 540, { t, t0: S.stamp18k, size: 58, red: true });
  };

  SH.drawings = (ctx, t, lt, d) => {
    // the drawing office: panelled wall, a tall window onto Paris, a slanted drafting table, a growing stack of sheets
    setDay();
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#D9C7A4'], [0.6, '#C9B48E'], [1, '#8E7454']]); ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 180) { ctx.fillStyle = 'rgba(90,60,30,0.12)'; ctx.fillRect(x, 0, 6, 1120); }
    rect(ctx, -20, 1120, W + 40, 30, '#7A5232', 5, 0);
    ctx.fillStyle = T2.vGrad(ctx, 1150, H, [[0, '#8A6844'], [1, '#5E4630']]); ctx.fillRect(0, 1150, W, H - 1150);
    for (let y = 1180; y < H; y += 46) { ctx.fillStyle = 'rgba(40,24,12,0.2)'; ctx.fillRect(0, y, W, 3); }
    // window with the city outside
    { const wx = 640, wy = 300, ww = 330, wh = 560; ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); daySky(ctx, t, { seed: 7, n: 2, y0: 320 }); city(ctx, wx - 40, wx + ww + 40, wy + wh - 40, 11, 0.45, 0.5); ctx.restore();
      rect(ctx, wx, wy, ww, wh, null, 12, 4); ln(ctx, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 10); ln(ctx, [[wx, wy + wh * 0.45], [wx + ww, wy + wh * 0.45]], 10); rect(ctx, wx - 20, wy + wh, ww + 40, 22, '#E8DCC2', 5, 3); }
    // drafting table (0.95 m high, board 1.3 m wide)
    const TX = 300, TY = G0 - 300;
    T2.cast(ctx, TX + 200, G0 + 6, 300, 40, 0.3);
    for (const lx of [TX + 30, TX + 370]) ln(ctx, [[lx, G0], [lx + 10, TY + 40]], 20, OL), ln(ctx, [[lx, G0], [lx + 10, TY + 40]], 11, OAK_D);
    const bd = [[TX - 20, TY + 40], [TX + 420, TY + 40], [TX + 400, TY - 90], [TX + 0, TY - 90]];
    T2.roundPoly(ctx, bd, 6, 3); ctx.fillStyle = T2.litGrad(ctx, TX, TY - 90, 420, 130, '#B98A58'); ctx.fill(); T2.stroke(ctx, 6);
    const sh = [[TX + 20, TY + 30], [TX + 380, TY + 30], [TX + 366, TY - 80], [TX + 34, TY - 80]];
    T2.roundPoly(ctx, sh, 3, 4); ctx.fillStyle = '#F3EEDF'; ctx.fill(); T2.stroke(ctx, 4);
    // the drawing of a leg panel appears line by line while Karim draws
    const pr = clamp((t - S.drewT + 0.2) / 2.6);
    const P = (u, v) => [lerp(lerp(TX + 40, TX + 360, u), lerp(TX + 52, TX + 350, u), v), lerp(TY + 22, TY - 72, v)];
    chalk(ctx, [P(0.1, 0), P(0.42, 1)], pr * 3, { w: 4, col: '#2D4E86' }); chalk(ctx, [P(0.9, 0), P(0.58, 1)], pr * 3 - 0.6, { w: 4, col: '#2D4E86' });
    for (let k = 0; k < 6; k++) { const v0 = k / 6, v1 = (k + 1) / 6, a = P(lerp(0.1, 0.42, v0), v0), b = P(lerp(0.9, 0.58, v1), v1); chalk(ctx, [a, b], pr * 7 - 1 - k * 0.6, { w: 3, col: '#2D4E86' }); }
    // stack of finished drawings on a side table: one sheet lands on every sheet hit
    const SX = 820, ST = G0 - 250;
    T2.cast(ctx, SX + 80, G0 + 6, 160, 30, 0.3); for (const lx of [SX, SX + 170]) ln(ctx, [[lx, G0], [lx, ST]], 18, OL), ln(ctx, [[lx, G0], [lx, ST]], 10, OAK_D);
    rect(ctx, SX - 20, ST - 16, 210, 20, '#8A6038', 5, 3);
    const nS = 6 + Math.floor(step01(t, S.sheetHits) * 5);
    for (let i = 0; i < nS; i++) rect(ctx, SX - 6 + hash(i, 3) * 10, ST - 26 - i * 9, 180, 9, i % 2 ? '#F3EEDF' : '#E8E1CC', 2, 1);
    for (const h of S.sheetHits) { const a = t - (h - 0.35); if (a > 0 && a < 0.35) { const y = lerp(ST - 400, ST - 26 - nS * 9, eio(a / 0.35)); rect(ctx, SX - 6, y, 180, 9, '#F3EEDF', 2, 1); } }
    // an engineer behind the stack reacts
    worker(ctx, 960, G0 - 30, 1.0, { t, i: 2, col: '#3C3A44', flip: true, look: -0.7, face: t >= S.stamp5000 ? 'wow' : 'smile', nod: t >= S.stamp5000 + 0.3 ? 1 : 0, hands: () => [[-60, -250], [60, -250]] });
    // Karim at the table, pencil in his right hand on the sheet
    const tip = P(lerp(0.3, 0.7, 0.5 + 0.5 * Math.sin(t * 3)), lerp(0.2, 0.8, 0.5 + 0.5 * Math.sin(t * 2.3)));
    T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
    const ht = kL(200, G0, tip[0] - 10, tip[1] + 10);
    K(ctx, { x: 200, y: G0, t, arms: (side) => side === 1 ? [ht[0], ht[1], -40, 'fist'] : [-168, -400, -22, 'fist'], prop: (k2, hands) => { const h = hands[1]; ln(k2, [[h[0], h[1]], [h[0] + 40, h[1] + 60]], 14, OL); ln(k2, [[h[0], h[1]], [h[0] + 40, h[1] + 60]], 8, '#D9A441'); } });
    label(ctx, '1887', 300, 420, { t, t0: S.stamp1887, size: 66 });
    label(ctx, '5,300 DRAWINGS', 560, 560, { t, t0: S.stamp5000, size: 58, red: true });
  };

  SH.factory = (ctx, t, lt, d) => {
    // workshop at Levallois-Perret: brick wall, tall arched windows with light shafts, a line shaft with a belt to a column drill
    setDay();
    ctx.fillStyle = T2.vGrad(ctx, 0, 1200, [[0, '#9C5844'], [1, '#B86A50']]); ctx.fillRect(0, 0, W, 1200);
    ctx.save(); ctx.strokeStyle = 'rgba(60,25,18,0.35)'; ctx.lineWidth = 3; for (let y = 20, r = 0; y < 1200; y += 34, r++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (r % 2) * 40; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke(); } } ctx.restore();
    for (const wx of [90, 690]) { ctx.save(); ctx.beginPath(); ctx.moveTo(wx, 900); ctx.lineTo(wx, 380); ctx.arc(wx + 150, 380, 150, Math.PI, 0); ctx.lineTo(wx + 300, 900); ctx.closePath(); ctx.fillStyle = '#DCE8F0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = OL; ctx.stroke(); ctx.clip();
      ctx.strokeStyle = '#4A4A50'; ctx.lineWidth = 6; for (let x = wx + 60; x < wx + 300; x += 60) { ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x, 900); ctx.stroke(); } for (let y = 300; y < 900; y += 70) { ctx.beginPath(); ctx.moveTo(wx, y); ctx.lineTo(wx + 300, y); ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFF4D8'; ctx.beginPath(); ctx.moveTo(wx, 900); ctx.lineTo(wx + 300, 900); ctx.lineTo(wx + 520, 1700); ctx.lineTo(wx + 140, 1700); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = T2.vGrad(ctx, 1200, H, [[0, '#7E766C'], [1, '#4E4842']]); ctx.fillRect(0, 1200, W, H - 1200);
    // line shaft along the ceiling, belt down to the drill pulley
    ln(ctx, [[-20, 210], [W + 20, 210]], 26, OL); ln(ctx, [[-20, 210], [W + 20, 210]], 16, STEEL);
    // column drill (about 2.2 m tall): base on the floor, column, head with pulley + feed lever, spindle; work table at 0.75 m
    const DX = 660, HT = 880, HB = 1010, TY = 1330;
    ell(ctx, DX, 210, 46, 46, '#6A6E76', 7); ln(ctx, [[DX - 40, 214], [DX - 30, HT - 6]], 9, '#3A2A22'); ln(ctx, [[DX + 40, 214], [DX + 30, HT - 6]], 9, '#3A2A22');
    T2.cast(ctx, DX, G0 + 4, 260, 40, 0.32);
    rect(ctx, DX - 150, G0 - 40, 300, 44, '#5A5E66', 6, 6);
    rect(ctx, DX + 60, HT + 40, 44, G0 - 40 - HT - 40, '#6A6E76', 6, 4);
    T2.roundPoly(ctx, [[DX - 60, HT], [DX + 110, HT], [DX + 110, HB], [DX - 60, HB]], 10, 6); ctx.fillStyle = T2.litGrad(ctx, DX - 60, HT, 170, HB - HT, '#6A6E76'); ctx.fill(); T2.stroke(ctx, 6);
    ell(ctx, DX, HT - 4, 40, 12, '#4E5258', 5);
    const dn = S.drillHits.some((h) => t > h - 0.6 && t < h + 0.15) ? poundY(t, 0, 1) : 0;
    const bitY = TY - 60 + dn * 54;
    rect(ctx, DX - 12, HB, 24, bitY - HB, '#9AA0A8', 5, 3); ln(ctx, [[DX, bitY], [DX, bitY + 26]], 7, '#C9CDD3');
    // feed lever on the right of the head, pulled down by the machinist
    const la = lerp(-0.5, 0.35, dn), lv0 = [DX + 110, HB - 50], lv1 = [lv0[0] + Math.cos(la) * 120, lv0[1] + Math.sin(la) * 120];
    ln(ctx, [lv0, lv1], 14, OL); ln(ctx, [lv0, lv1], 8, '#9AA0A8'); ell(ctx, lv1[0], lv1[1], 12, 12, '#2A2A2E', 4);
    // work table + iron plate with the holes drilled so far
    rect(ctx, DX - 170, TY, 340, 24, '#5A5E66', 6, 4); ln(ctx, [[DX + 80, TY + 24], [DX + 80, G0 - 40]], 20, OL); ln(ctx, [[DX + 80, TY + 24], [DX + 80, G0 - 40]], 12, '#6A6E76');
    T2.roundPoly(ctx, [[DX - 150, TY - 26], [DX + 150, TY - 26], [DX + 150, TY], [DX - 150, TY]], 3, 8); ctx.fillStyle = T2.litGrad(ctx, DX - 150, TY - 26, 300, 26, IRON); ctx.fill(); T2.stroke(ctx, 5);
    const nH = Math.floor(step01(t, S.drillHits));
    for (let i = 0; i < 2 + nH; i++) ell(ctx, DX - 120 + i * 60, TY - 13, 9, 4, '#2A1A12');
    for (const h of S.drillHits) sparks(ctx, DX, TY - 26, t, h, 0.45, Math.round(h * 10));
    // the machinist pulls the feed lever
    const MX = 880;
    T2.cast(ctx, MX, G0, 60, 40, 0.3);
    worker(ctx, MX, G0, 1.0, { t, i: 0, col: '#4F6E9A', flip: true, look: -0.6, face: t >= S.tenthT ? 'smile' : 'neutral', nod: t >= S.tenthT + 0.3 ? 1 : 0, hands: () => [[MX - lv1[0], lv1[1] - G0], [60, -230]] });
    // Karim checks the plate with a caliper
    const KX = 400;
    T2.longShadow(ctx, KX, G0, 140, 90, 0.3);
    const cpt = [DX - 150, TY - 14], hk = kL(KX, G0, cpt[0] - 20, cpt[1] + 20);
    K(ctx, { x: KX, y: G0, t, arms: (side) => side === 1 ? [hk[0], hk[1], -60, 'fist'] : [-168, -400, -22, 'fist'], prop: (k2, hands) => { const h = hands[1]; ln(k2, [[h[0] + 10, h[1] - 60], [h[0] + 10, h[1] + 80]], 12, OL); ln(k2, [[h[0] + 10, h[1] - 60], [h[0] + 10, h[1] + 80]], 6, '#C9CDD3'); ln(k2, [[h[0] + 10, h[1] - 50], [h[0] + 70, h[1] - 50]], 10, '#C9CDD3'); ln(k2, [[h[0] + 10, h[1] + 70], [h[0] + 70, h[1] + 70]], 10, '#C9CDD3'); } });
    label(ctx, 'FACTORY', 300, 420, { t, t0: S.factoryT, size: 60 });
    label(ctx, '0.1 MM', 560, 560, { t, t0: S.tenthT, size: 66, red: true });
  };

  SH.horses = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 8, n: 2, y0: 200 });
    city(ctx, -80, 1220, 1300, 23, 0.15, 1.0);
    cobbles(ctx, 1296, H, 7);
    // the wagon and its horse walk to the right along the street (behind Karim)
    const gx = lerp(200, 330, clamp(lt / d)), yb = 1420;
    const roll = (gx - 200) / 84;
    T2.cast(ctx, gx + 250, yb + 4, 180, 30, 0.3);
    wagon(ctx, gx, yb, 0.95, t, roll);
    rope(ctx, [[gx + 250, yb - 140], [gx + 360, yb - 170]], 5);
    horse2(ctx, gx + 420, yb, 0.9, t, { step: 1, seed: 3, col: '#8A5A3A' });
    for (const h of S.hoofHits) dust(ctx, gx + 470, yb, t, h, 0.5, Math.round(h * 10));
    // driver walks beside the horse
    T2.cast(ctx, gx + 620, yb + 4, 50, 40, 0.3);
    worker(ctx, gx + 620, yb + 4, 0.72, { t, i: 3, step: 1, pose: 'walk', col: '#5E7088', look: -0.4, face: t >= S.stamp3t ? 'smile' : 'neutral' });
    T2.longShadow(ctx, 170, G0, 140, 90, 0.3);
    K(ctx, { x: 170, y: G0, t, pose: t >= S.stamp3t ? 'pointlow' : 'down' });
    label(ctx, 'MAX 3 TONS', 600, 520, { t, t0: S.stamp3t, size: 62, red: true });
  };
  SH.found = (ctx, t, lt, d) => {
    // cut-away: the street level up top, the foundation pit below; workers dig, the stone pier grows, the iron leg foot comes down onto it
    setDay(); daySky(ctx, t, { seed: 9, n: 2, y0: 160 });
    const GY = 860;
    city(ctx, -60, 1200, GY + 6, 31, 0.5, 0.5);
    groundV2(ctx, GY, { seed: 6, rows: 2 });
    // soil section with layers
    ctx.fillStyle = T2.vGrad(ctx, GY + 40, H, [[0, '#9A7A52'], [0.5, '#7E6040'], [1, '#5E4630']]); ctx.fillRect(0, GY + 40, W, H - GY - 40);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#B89468' : '#5A4026'; ctx.beginPath(); ctx.moveTo(0, GY + 120 + i * 130); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, GY + 120 + i * 130 + Math.sin(x * 0.01 + i) * 14); ctx.lineTo(W, GY + 160 + i * 130); ctx.lineTo(0, GY + 160 + i * 130); ctx.fill(); } ctx.restore();
    for (let i = 0; i < 18; i++) T2.pebble(ctx, hash(4, i) * W, GY + 80 + hash(5, i) * 1000, 6 + 10 * hash(6, i), 40 + i);
    // the pit (lighter, open air) from x 80 to 1000, floor at G0
    const P0 = 70, P1 = 1010;
    ctx.save(); ctx.beginPath(); ctx.moveTo(P0 + 60, GY + 40); ctx.lineTo(P1 - 60, GY + 40); ctx.lineTo(P1, G0); ctx.lineTo(P0, G0); ctx.closePath();
    ctx.fillStyle = T2.vGrad(ctx, GY, G0, [[0, '#C9AE84'], [1, '#A88A60']]); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = T2.ink('#A88A60'); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#8E714C'; ctx.fillRect(0, G0, W, 30);
    // stone pier: limestone blocks, rows appear while the men dig
    const rows = clamp((t - S.foundT + 0.6) / 2.2) * 4, PX = 600, PW = 330, BH = 70;
    T2.cast(ctx, PX + PW / 2, G0, PW * 0.6, 30, 0.3);
    for (let r = 0; r < Math.ceil(rows); r++) { const a = clamp(rows - r); const y = G0 - (r + 1) * BH - (1 - eo(a)) * 120; ctx.save(); ctx.globalAlpha = clamp(a * 3);
      for (let k = 0; k < 3; k++) block(ctx, PX + k * (PW / 3) + (r % 2 ? 20 : 0) - (r % 2 && k === 2 ? 40 : 0), y, PW / 3 - (r % 2 && k === 2 ? 0 : 0), BH, 70 + r * 3 + k, { cracks: false }); ctx.restore(); }
    const pierTop = G0 - 4 * BH;
    // the iron foot of a leg lowered on a crane rope onto the pier at "legs"
    const down = rise(t, S.legsT - 0.6, 0.9), fy = lerp(GY - 200, pierTop, down);
    if (t > S.legsT - 0.8) {
      rope(ctx, [[PX + PW / 2, -40], [PX + PW / 2, fy - 150]], 5);
      ctx.save(); ctx.translate(PX + PW / 2, fy);
      T2.roundPoly(ctx, [[-150, 0], [150, 0], [150, -30], [-150, -30]], 4, 3); ctx.fillStyle = T2.litGrad(ctx, -150, -30, 300, 30, IRON_D); ctx.fill(); T2.stroke(ctx, 6);
      girder(ctx, -120, -30, 360, 60, -1.25, IRON, 7); ctx.restore();
      if (Math.abs(t - (S.legsT + 0.3)) < 0.4) dust(ctx, PX + PW / 2, pierTop, t, S.legsT + 0.3, 0.8, 5);
    }
    // two diggers at the pit floor (picks strike on the dig hits)
    for (const [wx, wi, fl] of [[380, 0, false], [850, 4, true]]) {
      T2.cast(ctx, wx, G0, 60, 40, 0.3);
      const kk = (tt) => poundY(tt, 0, 1);
      worker(ctx, wx, G0, 1.0, { t, i: wi, col: TUNICS[wi], flip: fl, look: 0.3, face: t >= S.legsT ? 'wow' : 'neutral', hands: (tt) => { const k = kk(tt); return [[lerp(10, 30, k), lerp(-560, -270, k)], [lerp(40, 95, k), lerp(-650, -205, k)]]; },
        front: (k, hl, hr) => { const e = held(k, hl, hr, 20, 130, 9, '#8A5A33'); const dx = hr[0] - hl[0], dy = hr[1] - hl[1], L0 = Math.hypot(dx, dy) || 1, nx = -dy / L0, ny = dx / L0; ln(k, [[e[0] - nx * 46, e[1] - ny * 46], [e[0] + nx * 46, e[1] + ny * 46]], 14, OL); ln(k, [[e[0] - nx * 46, e[1] - ny * 46], [e[0] + nx * 46, e[1] + ny * 46]], 8, STEEL); } });
    }
    for (const h of S.digHits) { chips(ctx, 500, G0 - 10, t, h, 0.6, Math.round(h * 10), '150,115,70'); chips(ctx, 780, G0 - 10, t, h + 0.01, 0.6, Math.round(h * 10) + 3, '150,115,70'); }
    T2.longShadow(ctx, 220, G0, 140, 90, 0.3);
    K(ctx, { x: 220, y: G0, t, pose: t >= S.stoneT ? 'point' : 'down' });
    label(ctx, 'FOUNDATIONS', 540, 420, { t, t0: S.foundT, size: 60 });
    label(ctx, 'STONE', 760, 560, { t, t0: S.stoneT, size: 58, red: true });
  };

  // where a vertical support at x touches the underside (inner edge) of the left/right leg: height u
  const uAtInner = (cx, h, x) => { const dx = Math.abs(x - cx) / h; let lo = 0, hi = 0.39; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (TIf(m) > dx) lo = m; else hi = m; } return (lo + hi) / 2; };

  SH.legs = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 10 });
    const c = { x: 540, y: 960, z: 1 + 0.015 * lt };
    cam(ctx, c, () => {
      champ(ctx, t, 1380, 12);
      const cx = 540, yb = 1384, h = 1900;
      const b = lerp(0.14, 0.205, rise(t, S.metT - 0.8, 0.8));
      T2.cast(ctx, cx, yb + 2, 420, 40, 0.25);
      const E = eiffel(ctx, cx, yb, h, { build: b, plat: t >= S.metT ? 1 : 0 });
      // tall wooden towers under each leg (temporary supports); they appear at "wooden"
      const show = rise(t, S.woodT - 0.3, 0.5);
      if (show > 0) for (const sd of [-1, 1]) { const x = cx + sd * 0.1 * h, u = uAtInner(cx, h, x); ctx.save(); ctx.globalAlpha = show; woodTower(ctx, x, yb, 90, yb - E.Y(u), 0.1); ctx.restore(); }
      if (t >= S.metT) { ctx.save(); ctx.globalAlpha = clamp((t - S.metT) / 0.3) * clamp((S.metT + 1.2 - t) / 0.4); ctx.strokeStyle = '#7CE070'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, E.Y(0.2), 60, 0, 7); ctx.stroke(); ctx.restore(); }
      // two workers in front watch it, one points at the lean
      for (const [wx, wi, fl] of [[760, 2, true], [920, 6, true]]) { T2.cast(ctx, wx, 1490, 50, 40, 0.3); worker(ctx, wx, 1490, 0.78, { t, i: wi, flip: fl, look: -0.5, face: t >= S.metT ? 'laugh' : t >= S.leanT ? 'wow' : 'neutral', point: wi === 2 && t >= S.leanT && t < S.metT ? [150, -560] : null, pointHand: 'l' }); }
      T2.longShadow(ctx, 190, G0, 140, 90, 0.3);
      K(ctx, { x: 190, y: G0, t, pose: t >= S.leanT ? 'point' : 'down' });
    });
    label(ctx, 'LEANING', 540, 400, { t, t0: S.leanT, size: 60 });
    label(ctx, 'WOODEN TOWERS', 540, 540, { t, t0: S.woodT, size: 56, red: true });
  };

  SH.jacks = (ctx, t, lt, d) => {
    // close to one foot: the masonry pier, a sand box under a temporary post and a hydraulic jack; the leg rises a few millimetres per pump
    setDay(); daySky(ctx, t, { seed: 13, n: 2, y0: 200 });
    champ(ctx, t, 1180, 14);
    const lift = step01(t, S.pumpHits) * 6;
    const PX = 470, PT = 1240;
    T2.cast(ctx, PX + 260, G0 + 4, 380, 40, 0.3);
    T2.stone(ctx, PX, PT, 520, G0 - PT, { col: LIME, seed: 91, lw: 6 });
    // leg corner coming down from the upper left onto the pier (shoe plate)
    ctx.save(); ctx.translate(0, -lift);
    girder(ctx, PX + 80, PT - 92, 1100, 150, -2.05, IRON, 9);
    T2.roundPoly(ctx, [[PX + 30, PT - 90], [PX + 330, PT - 90], [PX + 330, PT - 60], [PX + 30, PT - 60]], 4, 4); ctx.fillStyle = T2.litGrad(ctx, PX + 30, PT - 90, 300, 30, IRON_D); ctx.fill(); T2.stroke(ctx, 6);
    ctx.restore();
    // hydraulic jack under the shoe (0.5 m)
    rect(ctx, PX + 70, PT - 62 + lift * 0, 70, 62 - lift * 0.2, '#5A5E66', 6, 6); rect(ctx, PX + 86, PT - 60 - lift, 38, 20 + lift, '#C9CDD3', 4, 3);
    // pump handle worked by a worker standing right of the pier
    const pk = S.pumpHits.some((h) => t > h - 0.7 && t < h + 0.2) ? poundY(t, 0, 1) : 0, ha = lerp(-1.0, -0.2, pk);
    const hb = [PX + 150, PT - 40], he = [hb[0] + Math.cos(ha) * 260, hb[1] + Math.sin(ha) * 260];
    // sand box under a timber post at the other side of the shoe
    rect(ctx, PX + 210, PT - 70, 110, 70, '#9A6A3E', 5, 4); ctx.fillStyle = '#E3C98E'; ctx.fillRect(PX + 216, PT - 64, 98, 16);
    rect(ctx, PX + 248, PT - 90 - lift, 34, 40 + lift, '#B98A58', 4, 2);
    T2.cast(ctx, 960, G0 + 4, 50, 40, 0.3);
    worker(ctx, 960, G0, 1.0, { t, i: 3, flip: true, look: -0.5, face: t >= S.feetT ? 'smile' : 'neutral', hands: () => [[(960 - he[0]) - 10, he[1] - G0], [(960 - he[0]) + 20, he[1] - G0 + 20]] });
    ln(ctx, [hb, he], 16, OL); ln(ctx, [hb, he], 9, '#9AA0A8');
    T2.longShadow(ctx, 190, G0, 140, 90, 0.3);
    K(ctx, { x: 190, y: G0, t, pose: t >= S.jackT ? 'pointlow' : 'down' });
    label(ctx, 'HYDRAULIC JACK', 520, 420, { t, t0: S.jackT, size: 56 });
    label(ctx, 'SAND', 700, 560, { t, t0: S.sandT, size: 60, red: true });
  };

  SH.cranes = (ctx, t, lt, d) => {
    setDay(); daySky(ctx, t, { seed: 15 });
    const cx = 560, yb = 2250, h = 2600;
    const b = lerp(0.5, 0.6, clamp(lt / d));
    groundV2(ctx, 1500, { seed: 16, rows: 3 });
    const E = eiffel(ctx, cx, yb, h, { build: b, plat: 2, rails: t >= S.railsT ? 1 : 0, lw: 8 });
    // a creeper crane on each side of the shaft rides up with the work
    for (const sd of [-1, 1]) { const u = b - 0.012, x = E.Xo(u, sd) - sd * 40; creeper(ctx, x, E.Y(u), 1.1, Math.sin(t * 1.3 + sd), 0); }
    if (t >= S.railsT) { ctx.save(); ctx.globalAlpha = clamp((t - S.railsT) / 0.3) * (0.6 + 0.4 * Math.sin(t * 9)); for (const sd of [-1, 1]) { const P = []; for (let u = 0.05; u <= 0.38; u += 0.01) P.push([lerp(E.Xo(u, sd), E.Xi(u, sd), 0.5), E.Y(u)]); ln(ctx, P, 10, '#7CE070'); } ctx.restore(); }
    T2.longShadow(ctx, 200, G0, 140, 90, 0.3);
    K(ctx, { x: 200, y: G0, t, pose: t >= S.climbT ? 'point' : 'down' });
    T2.cast(ctx, 930, G0, 50, 40, 0.3);
    worker(ctx, 930, G0, 1.0, { t, i: 1, flip: true, look: -0.5, face: t >= S.elevT ? 'smile' : 'wow', nod: t >= S.elevT ? 1 : 0 });
    label(ctx, 'CREEPER CRANES', 560, 400, { t, t0: S.craneT, size: 56 });
    label(ctx, 'ELEVATOR RAILS', 560, 540, { t, t0: S.railsT, size: 56, red: true });
  };
  SH.rivets = (ctx, t, lt, d) => {
    // up on the tower: plank deck, a girder joint lying on it; heater at the forge, Karim catches, holder-on behind, hammer man drives
    setDay(); daySky(ctx, t, { seed: 17, n: 3, y0: 300 });
    city(ctx, -60, 1200, 1520, 41, 0.75, 0.3);
    // tower lattice around (we are inside the first-floor framework)
    girder(ctx, -40, 260, 1200, 70, 0.02, IRON, 8); girder(ctx, 60, 1100, 900, 120, -1.2, IRON, 7);
    ctx.fillStyle = T2.vGrad(ctx, 1450, H, [[0, '#A97E52'], [1, '#6E4E30']]); ctx.fillRect(0, 1470, W, H - 1470);
    for (let x = -40; x < W; x += 120) { ctx.fillStyle = 'rgba(40,24,12,0.3)'; ctx.fillRect(x, 1470, 4, H - 1470); }
    ln(ctx, [[0, 1470], [W, 1470]], 6, OL);
    // forge (coal, glowing)
    T2.cast(ctx, 140, G0, 150, 30, 0.3);
    for (const lx of [80, 200]) ln(ctx, [[lx, G0], [lx, 1300]], 16, OL), ln(ctx, [[lx, G0], [lx, 1300]], 9, '#4E4A46');
    T2.roundPoly(ctx, [[50, 1300], [230, 1300], [210, 1250], [70, 1250]], 8, 2); ctx.fillStyle = '#3A3634'; ctx.fill(); T2.stroke(ctx, 6);
    { const g = ctx.createRadialGradient(140, 1262, 4, 140, 1262, 120); g.addColorStop(0, 'rgba(255,170,60,0.95)'); g.addColorStop(0.4, 'rgba(255,90,30,0.5)'); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.fillRect(20, 1140, 240, 240); }
    smoke(ctx, 140, 1240, t, 3, { s: 0.5, rise: 300, n: 5 });
    // the girder joint on the deck: two plates, rivet row along the top
    const BX = 560, BT = 1418;
    // holder-on behind the girder (drawn first, the girder covers his legs), pressing the dolly from his side
    worker(ctx, 650, 1440, 0.9, { t, i: 2, look: 0.4, face: t >= S.fourT ? 'laugh' : 'neutral', hands: () => [[-30, -60], [40, -60]] });
    T2.cast(ctx, 800, 1478, 300, 26, 0.35);
    T2.roundPoly(ctx, [[BX, BT], [1050, BT], [1050, 1474], [BX, 1474]], 4, 6); ctx.fillStyle = T2.litGrad(ctx, BX, BT, 490, 56, IRON); ctx.fill(); T2.stroke(ctx, 6);
    T2.roundPoly(ctx, [[BX + 120, BT - 14], [BX + 360, BT - 14], [BX + 360, BT + 4], [BX + 120, BT + 4]], 3, 7); ctx.fillStyle = T2.litGrad(ctx, BX + 120, BT - 14, 240, 18, T2.lo(IRON, 0.1)); ctx.fill(); T2.stroke(ctx, 4);
    const RX = (i) => BX + 150 + i * 60, RY = BT - 16;
    S.rivetHits.forEach((h, i) => {
      if (t < h - 0.3) { ell(ctx, RX(i), RY + 6, 8, 4, '#2A1A12'); return; }
      const cool = clamp((t - h) / 2.5), hot = t < h ? 1 : 1 - cool, flat = t < h ? 0 : 1;
      const col = `rgb(${Math.round(lerp(120, 255, hot))},${Math.round(lerp(80, 110, hot))},${Math.round(lerp(60, 40, hot))})`;
      ell(ctx, RX(i), RY + 2 - (1 - flat) * 8, lerp(13, 17, flat), lerp(13, 9, flat), col, 4);
      if (hot > 0.3) { ctx.save(); ctx.globalAlpha = hot * 0.6; const g = ctx.createRadialGradient(RX(i), RY, 2, RX(i), RY, 50); g.addColorStop(0, 'rgba(255,160,60,0.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(RX(i) - 50, RY - 50, 100, 100); ctx.restore(); }
      sparks(ctx, RX(i), RY - 6, t, h, 0.5, i + 7);
    });
    // red-hot rivet tossed from the forge tongs to Karim's catching cone before each strike
    const CONE = [390, 1300];
    for (const h of S.rivetHits) { const a = (t - (h - 0.95)) / 0.4; if (a > 0 && a < 1) { const x = lerp(220, CONE[0], a), y = lerp(1250, CONE[1] - 20, a) - Math.sin(a * Math.PI) * 160; ell(ctx, x, y, 9, 9, '#FF7A2A', 3); ctx.save(); ctx.globalAlpha = 0.4; ln(ctx, [[x, y], [lerp(220, CONE[0], a - 0.12), lerp(1250, CONE[1] - 20, a - 0.12) - Math.sin((a - 0.12) * Math.PI) * 160]], 8, '#FFB36A'); ctx.restore(); } }
    // heater at the forge with tongs
    worker(ctx, 150, G0 - 40, 1.0, { t, i: 1, look: 0.6, face: t >= S.fourT ? 'smile' : 'neutral', hands: (tt) => [[60, -250], [100 + 30 * Math.sin(tt * 6), -300]], front: (k, hl, hr) => { ln(k, [hr, [hr[0] + 70, hr[1] + 40]], 9, '#2A2A2E'); } });
    // hammer man: sledge from raised to the rivet
    const tgt = (tt) => { const k = S.rivetHits.findIndex((h) => tt < h + 0.5); return k < 0 ? S.rivetHits.length - 1 : k; };
    const HX = 920;
    const hm = (tt) => { const i = tgt(tt), k = poundY(tt, 0, 1); const T0 = [RX(i), RY - 14]; const raised = [HX + 20, G0 - 560], down = [T0[0] + 110, T0[1] - 90]; return { h: [lerp(raised[0], down[0], k), lerp(raised[1], down[1], k)], head: [lerp(raised[0] - 120, T0[0], k), lerp(raised[1] - 150, T0[1], k)] }; };
    T2.cast(ctx, HX, G0, 60, 40, 0.3);
    worker(ctx, HX, G0, 1.0, { t, i: 4, flip: true, look: -0.6, face: t >= S.fourT ? 'smile' : 'neutral', hands: (tt) => { const m = hm(tt).h; return [[HX - m[0] - 18, m[1] - G0 + 10], [HX - m[0] + 18, m[1] - G0 - 10]]; },
      front: () => {} });
    { const m = hm(t); ln(ctx, [m.h, m.head], 18, OL); ln(ctx, [m.h, m.head], 10, '#8A5A33'); ctx.save(); ctx.translate(m.head[0], m.head[1]); ctx.rotate(Math.atan2(m.head[1] - m.h[1], m.head[0] - m.h[0]) + Math.PI / 2); rect(ctx, -34, -16, 68, 32, '#4E5258', 5, 6); ctx.restore(); }
    // Karim catches the hot rivets in a cone
    T2.longShadow(ctx, 330, G0, 140, 90, 0.3);
    const hc = kL(330, G0, CONE[0], CONE[1] + 30);
    K(ctx, { x: 330, y: G0, t, arms: (side) => side === 1 ? [hc[0], hc[1], -30, 'fist'] : [hc[0] - 60, hc[1] + 20, 30, 'fist'], prop: (k2, hands) => { const h = hands[1]; ctx0(k2, () => { k2.beginPath(); k2.moveTo(h[0] - 60, h[1] - 120); k2.lineTo(h[0] + 60, h[1] - 120); k2.lineTo(h[0] + 8, h[1]); k2.lineTo(h[0] - 8, h[1]); k2.closePath(); k2.fillStyle = '#5A5E66'; k2.fill(); k2.lineWidth = 9; k2.strokeStyle = OL; k2.stroke(); }); } });
    label(ctx, '2,500,000 RIVETS', 540, 420, { t, t0: S.stamp25m, size: 56 });
    label(ctx, 'RED HOT', 330, 560, { t, t0: S.redT, size: 58, red: true });
    label(ctx, 'TEAM OF 4', 780, 560, { t, t0: S.fourT, size: 58 });
  };

  SH.shrink = (ctx, t, lt, d) => {
    board(ctx, t);
    const dr = clamp(lt / 1.2);
    const cool = rise(t, S.coolT, 1.0), sq = rise(t, S.shrankT, 0.8);
    // two iron plates (cross-section), a gap between them before the rivet shrinks
    const gap = lerp(40, 0, sq), cx = 540, top = 760;
    const p1 = [[220, top], [860, top], [860, top + 170], [220, top + 170]], p2 = [[220, top + 170 + gap], [860, top + 170 + gap], [860, top + 340 + gap], [220, top + 340 + gap]];
    chalk(ctx, [...p1, p1[0]], dr, { w: 12 }); chalk(ctx, [...p2, p2[0]], dr, { w: 12 });
    ctx.save(); ctx.globalAlpha = 0.18 * dr; ctx.fillStyle = '#F2EEE2'; ctx.fillRect(220, top, 640, 170); ctx.fillRect(220, top + 170 + gap, 640, 170); ctx.restore();
    // the rivet: shank through both plates, two heads; red while hot, white when cool
    const col = cool < 1 ? `rgb(255,${Math.round(lerp(110, 238, cool))},${Math.round(lerp(70, 226, cool))})` : '#F2EEE2';
    const yT = top - 10, yB = top + 350 + gap;
    chalk(ctx, [[cx - 34, yT], [cx - 34, yB]], dr * 1.4 - 0.3, { w: 12, col }); chalk(ctx, [[cx + 34, yT], [cx + 34, yB]], dr * 1.4 - 0.3, { w: 12, col });
    chalk(ctx, [[cx - 90, yT], [cx - 60, yT - 60], [cx + 60, yT - 60], [cx + 90, yT]], dr * 1.4 - 0.4, { w: 12, col }); chalk(ctx, [[cx - 90, yB], [cx - 60, yB + 60], [cx + 60, yB + 60], [cx + 90, yB]], dr * 1.4 - 0.4, { w: 12, col });
    if (t >= S.pullT) { const p = rise(t, S.pullT, 0.6); arrow(ctx, 980, yT - 120, 980, top + 120, p, '#F2D06B', 16); arrow(ctx, 980, yB + 120, 980, top + 230, p, '#F2D06B', 16); arrow(ctx, 100, yT - 120, 100, top + 120, p, '#F2D06B', 16); arrow(ctx, 100, yB + 120, 100, top + 230, p, '#F2D06B', 16); }
    if (t >= S.coolT && t < S.shrankT + 0.6) { ctx.save(); ctx.globalAlpha = 0.6; ctx.font = '700 64px sans-serif'; ctx.fillStyle = '#9FD3F2'; ctx.fillText('~', cx + 120, top + 200); ctx.restore(); }
    label(ctx, t < S.coolT ? 'HOT' : 'COOLS = SHRINKS', 540, 420, { t, t0: t < S.coolT ? 48.6 : S.coolT, size: 60, red: t < S.coolT });
    label(ctx, 'TIGHTER THAN A BOLT', 540, 1480, { t, t0: S.tightT, size: 54, red: true });
  };

  SH.paint = (ctx, t, lt, d) => {
    // close to a leg: a big lattice girder runs up through the frame; a painter sits in a bosun's chair hung from above, Karim paints the low end
    setDay(); daySky(ctx, t, { seed: 19, n: 3, y0: 250 });
    champ(ctx, t, 1400, 20);
    const A = -0.95, X0 = 120, Y0 = 1500, L = 1500, HH = 170;
    const prog = clamp((t - S.shots.find((s) => s.name === 'paint').t0) / d);
    // old paint (faded) then the fresh coat clipped to the painted length
    girder(ctx, X0, Y0, L, HH, A, '#9C7C64', 9);
    ctx.save(); ctx.translate(X0, Y0); ctx.rotate(A); ctx.beginPath(); ctx.rect(-40, -40, L * lerp(0.18, 0.62, prog) + 40, HH + 80); ctx.restore(); ctx.save(); ctx.clip(); girder(ctx, X0, Y0, L, HH, A, '#6E4A34', 9); ctx.restore();
    // painter on a plank seat hung by two ropes from the girder above
    const seat = [700, 760 + Math.sin(t * 1.2) * 6];
    rope(ctx, [[seat[0] - 70, seat[1]], [seat[0] - 20, -40]], 5); rope(ctx, [[seat[0] + 70, seat[1]], [seat[0] + 20, -40]], 5);
    rect(ctx, seat[0] - 90, seat[1] - 6, 180, 18, '#9A6A3E', 5, 3);
    const brushTip = [seat[0] - 180 + 20 * Math.sin(t * 6), seat[1] - 120 + 30 * Math.cos(t * 6)];
    worker(ctx, seat[0], seat[1] - 2, 0.85, { t, i: 0, pose: 'perch', knee: 30, drop: 110, col: '#E2DCCF', look: -0.8, face: t >= S.stamp60 ? 'smile' : 'neutral',
      hands: () => [[(brushTip[0] - seat[0]) / 0.85, (brushTip[1] - seat[1]) / 0.85], [40, -200]] });
    ln(ctx, [brushTip, [brushTip[0] - 30, brushTip[1] - 20]], 14, OL); ln(ctx, [brushTip, [brushTip[0] - 30, brushTip[1] - 20]], 8, '#C9A86A');
    // paint pot hanging from the seat
    ln(ctx, [[seat[0] + 60, seat[1] + 10], [seat[0] + 70, seat[1] + 70]], 4); rect(ctx, seat[0] + 46, seat[1] + 70, 50, 54, '#6E4A34', 5, 6);
    // Karim paints the low end of the girder, a bucket at his feet
    const kx = 230, ky = G0, tip = [lerp(330, 380, 0.5 + 0.5 * Math.sin(t * 5)), lerp(1300, 1250, 0.5 + 0.5 * Math.sin(t * 5))];
    T2.longShadow(ctx, kx, ky, 140, 90, 0.3);
    T2.cast(ctx, 420, G0, 50, 20, 0.3); rect(ctx, 390, G0 - 70, 64, 70, '#5A5E66', 5, 6); ctx.fillStyle = '#6E4A34'; ctx.fillRect(396, G0 - 64, 52, 12);
    const hk = kL(kx, ky, tip[0] - 20, tip[1] + 20);
    K(ctx, { x: kx, y: ky, t, arms: (side) => side === 1 ? [hk[0], hk[1], -40, 'fist'] : [-168, -400, -22, 'fist'], prop: (k2, hands) => { const h = hands[1]; ln(k2, [h, [h[0] + 50, h[1] - 50]], 20, OL); ln(k2, [h, [h[0] + 50, h[1] - 50]], 12, '#C9A86A'); } });
    label(ctx, 'BY HAND', 300, 420, { t, t0: S.brushT, size: 58 });
    label(ctx, 'EVERY 7 YEARS', 640, 530, { t, t0: S.stamp7, size: 56 });
    label(ctx, '60 TONS OF PAINT', 560, 660, { t, t0: S.stamp60, size: 56, red: true });
  };

  SH.summer = (ctx, t, lt, d) => {
    setDay({ warm: '#FFE2A0' }); daySky(ctx, t, { seed: 21, top: '#5FA6E0', mid: '#A9D4F2', bot: '#F7E6C2', n: 1 });
    sun(ctx, 140, 200, 70, '#FFE58A');
    champ(ctx, t, 1380, 22);
    const g = rise(t, S.growT - 0.2, 1.0);
    const h = 1080 * (1 + 0.012 * g);
    T2.cast(ctx, 600, 1384, 300, 40, 0.25);
    const E = eiffel(ctx, 600, 1384, h, { build: 1, plat: 2 });
    // heat shimmer over the iron
    if (t >= S.expandT) { ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 5; i++) { const y = E.Y(0.3 + i * 0.12), x = 600 + Math.sin(t * 4 + i) * 20; ln(ctx, [[x - 40, y], [x - 20, y - 14], [x, y], [x + 20, y - 14], [x + 40, y]], 5, '#FFF2C8'); } ctx.restore(); }
    // ruler mark at the tip
    if (t >= S.stamp6in) { const y0 = 1384 - 1080, y1 = E.Y(1); ctx.save(); ctx.globalAlpha = clamp((t - S.stamp6in) / 0.2); ln(ctx, [[700, y0], [760, y0]], 6, '#F2D06B'); ln(ctx, [[700, y1 - 4], [760, y1 - 4]], 6, '#F2D06B'); ln(ctx, [[730, y0], [730, y1 - 4]], 4, '#F2D06B'); ctx.restore(); }
    // two side figures cooling off, react
    for (const [wx, wi] of [[790, 5], [930, 2]]) { T2.cast(ctx, wx, 1490, 50, 40, 0.3); worker(ctx, wx, 1490, 0.78, { t, i: wi, flip: true, look: -0.4, face: t >= S.growT ? 'wow' : 'smile', hands: (tt) => wi === 5 ? [[-60, -260], [70 + 20 * Math.sin(tt * 12), -420]] : [[-60, -240], [60, -240]] }); }
    T2.longShadow(ctx, 210, G0, 140, 90, 0.3);
    K(ctx, { x: 210, y: G0, t, arms: (side) => side === 1 ? (t >= S.growT ? [250, -930, -20, 'point'] : [120 + 20 * Math.sin(t * 10), -1000, -40, 'open']) : [-168, -400, -22, 'fist'] });
    label(ctx, 'HOT = IRON EXPANDS', 540, 420, { t, t0: S.expandT, size: 54 });
    label(ctx, '+15 CM (6 INCHES)', 540, 560, { t, t0: S.stamp6in, size: 56, red: true });
  };

  SH.outro = (ctx, t, lt, d) => {
    // sunset behind the tower: long shadows towards us, dark fronts, rim light
    setDay({ back: true, sun: [560, 620], warm: '#FFB870', rim: '#FFD9A0' });
    ctx.fillStyle = T2.vGrad(ctx, 0, H, [[0, '#4E5D8E'], [0.35, '#E48C6A'], [0.6, '#F7C27A'], [1, '#F7C27A']]); ctx.fillRect(0, 0, W, H);
    sun(ctx, 560, 900, 90, '#FFE3A0');
    city(ctx, -60, 1200, 1388, 51, 0.55, 0.42);
    groundV2(ctx, 1380, { seed: 24, rows: 5, c0: '#B9A06E', c1: '#8E8450', c2: '#4E5230' });
    const E = eiffel(ctx, 560, 1384, 1080, { build: 1, plat: 2, col: '#6A4A3A' });
    // radio antenna wire + waves from the top at "radio"
    const top = [560, E.Y(1)];
    if (t >= S.radioT) for (let k = 0; k < 4; k++) { const a = ((t - S.radioT) * 0.9 + k * 0.25) % 1; ctx.save(); ctx.globalAlpha = (1 - a) * 0.9; ctx.strokeStyle = '#FFF2C8'; ctx.lineWidth = 8; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(top[0], top[1], 40 + a * 260, sd < 0 ? Math.PI * 0.75 : -Math.PI * 0.25, sd < 0 ? Math.PI * 1.25 : Math.PI * 0.25); ctx.stroke(); } ctx.restore(); }
    // workers relax on a stack of girders (perch), Karim stands left
    T2.longShadow(ctx, 860, 1640, 300, 200, 0.4);
    girder(ctx, 690, 1500, 340, 50, 0, '#5E3A28', 7); girder(ctx, 700, 1450, 320, 46, 0, '#5E3A28', 7);
    const fL = t >= S.wifiT ? 'laugh' : t >= S.radioT ? 'smile' : 'neutral';
    for (const [wx, wi, wc] of [[780, 1, '#4F6E9A'], [930, 4, '#8C6B47']]) worker(ctx, wx, 1450, 0.9, { t: t + wi * 0.3, pose: 'perch', knee: 34, drop: 112 / 0.9, i: wi, col: wc, face: fL, nod: t >= S.wifiT ? 1 : 0, look: -0.8 });
    T2.longShadow(ctx, 220, G0, 150, 380, 0.42);
    K(ctx, { x: 220, y: G0, t, pose: t >= S.radioT && t < S.wifiT ? 'point' : t >= S.wifiT ? 'shrug' : 'down' });
    if (t >= S.tornT && t < S.radioT) redX(ctx, 560, E.Y(0.5), 160, t, S.tornT + 0.4);
    const e = t - S.endCard;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = clamp(e / 0.3) * 0.55; ctx.fillStyle = '#1A1210'; ctx.fillRect(0, 0, W, H); ctx.restore();
      label(ctx, 'HOW IT WAS BUILT', 540, 820, { size: 84, t, t0: S.endCard, red: true, rot: -0.03 });
      label(ctx, 'next: Roman Aqueducts', 540, 960, { size: 50, t, t0: S.endCard + 0.45, rot: 0.02 });
    } else {
      label(ctx, 'TEMPORARY: 20 YEARS', 540, 400, { t, t0: S.stamp20, size: 52 });
      label(ctx, 'RADIO ANTENNA', 540, 520, { t, t0: S.radioT, size: 56 });
      label(ctx, 'THE WI-FI OF 1909', 540, 640, { t, t0: S.wifiT, size: 56, red: true });
    }
  };
  // camera angles per shot: [from time, zoom, focus x, focus y] (z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.kitT - 0.1, 1.5, 760, 1250]],
    drawings: [[onHit(S.sheetHits, S.drewT + 0.6), 1.4, 420, 1150], W1(S.stamp5000 - 0.1)],
    factory: [[onHit(S.drillHits, S.tenthT - 0.6), 1.5, 620, 1250]],
    horses: [[S.streetT, 1.4, 820, 1250]],
    found: [[onHit(S.digHits, S.foundT), 1.4, 540, 1250], W1(S.legsT - 0.7)],
    legs: [],
    jacks: [],
    cranes: [[S.climbT, 2.2, 560, 640], W1(S.railsT - 0.1)],
    rivets: [[onHit(S.rivetHits, S.redT + 0.5), 2.0, 800, 1300], W1(S.fourT - 0.1)],
    shrink: [],
    paint: [[S.stamp7 - 0.1, 1.5, 620, 900], W1(S.stamp60 - 0.1)],
    summer: [[S.stamp6in - 0.1, 2.0, 640, 500]],
    outro: [[S.radioT, 2.0, 560, 560], W1(S.wifiT - 0.1)],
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
