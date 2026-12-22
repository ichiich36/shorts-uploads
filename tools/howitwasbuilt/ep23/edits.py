def r(a,b,n=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,n)
r("to: [75.18, 20.03, 600]","to: [74.35, 19.9, 190]")
r("[1000, '5', 'JAIN']","[950, '5', 'JAIN']")
# Karim carves himself
a=s.index("    IW(ctx, wx, wy, s, { t, i: 1, look: 0.6,"); b=s.index("    for (const h of hits) chips",a)
s=s[:a]+"""    { const kx = 250, ks = 0.4, ha = [tip[0] - 74, tip[1] + 4], hb = [tip[0] - 128 - 30 * sw, tip[1] - 26 - 92 * sw];
      K(ctx, { x: kx, y: wy, t, s: ks, look: 1, rot: 0.04 - 0.05 * sw, tilt: 0.05, arms: (sd) => [...kArm(kx, wy, ks, sd < 0 ? ha : hb), sd < 0 ? 10 : -30, 'fist'] });
      ln(ctx, [[ha[0] - 26, ha[1]], [tip[0], tip[1]]], 17, OL); ln(ctx, [[ha[0] - 26, ha[1]], [tip[0] - 4, tip[1]]], 9, '#c3c8d2'); ctx.save(); ctx.translate(hb[0], hb[1]); ctx.rotate(-0.15 - 0.9 * sw); ln(ctx, [[-20, 0], [54, 0]], 17, OL); ln(ctx, [[-20, 0], [54, 0]], 9, '#b9804c'); rect(ctx, 30, -40, 44, 80, L.vg(ctx, -40, 40, [0, '#e0a868'], [1, '#7a4a32']), 6, 10); ctx.restore(); }
"""+s[b:]
# plateau in rock colours with grain, more people at work, chiselled trench walls
r("[[0, '#A89870'], [1, '#8E7E5A']]), 0);","[[0, '#c4a878'], [0.3, '#a08468'], [1, '#6e5850']]), 0); L.texFloor(ctx, 'stone', 600, H + 60, 1);")
r("[[0, '#3A322C'], [1, '#1E1A16']]), 4); ctx.restore(); };","[[0, '#5a4238'], [1, '#1e1220']]), 7); ptsPath(ctx, pts)(); ctx.clip(); const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]), a0 = Math.min(...xs), b0 = Math.max(...xs), c0 = Math.min(...ys), d0 = Math.min(H + 30, Math.max(...ys)); L.tex(ctx, 'stone', a0, c0, b0 - a0, d0 - c0, 1, 1); for (let i = 0; i < 70; i++) { const x = a0 + hash(i, 95) * (b0 - a0), y = c0 + hash(i, 96) * (d0 - c0); ln(ctx, [[x, y], [x + 8, y + 26]], 4, i % 2 ? 'rgba(255,226,180,0.22)' : 'rgba(20,8,24,0.4)'); } ctx.restore(); };")
r("for (const [x, y, i] of [[300, 760, 1], [760, 760, 2]]) IW(ctx, x, y, 0.3, { t: t + i, i, pose: 'ram' });","for (const [x, y, i, sc] of [[300, 760, 1, 0.3], [760, 760, 2, 0.3], [90, 1010, 3, 0.42], [985, 1090, 4, 0.45], [420, 1090, 0, 0.42], [330, 1640, 2, 0.75], [700, 1760, 3, 0.85]]) if (sc < 0.44 || bk < 1 || i > 2) { const q = pick; IW(ctx, x, y, sc, { t: t + i * 0.37, i, flip: x > 540, pose: 'ram', front: (k, hl, hr) => q(k, hr, 0.9 + 0.3 * Math.sin(t * 5 + i), 150) }); chips(ctx, x + (x > 540 ? -1 : 1) * 90 * sc, y - 6, (t + i * 0.23) % 1.1, 0.3, sc, i, '196,170,140'); }")

r("big: [{ text: 'INDIA', lon: 78.8, lat: 23.6,","big: [{ text: 'INDIA', lon: 77.2, lat: 22.6,")
# cave 10: grain and lamp light on the vault
r("    buddha(ctx, vx, 1420, 1.1, '#A89A88');","    L.tex(ctx, 'stone', 0, 380, W, 1120, 1, 1.3); dim(ctx, vx, 960, 1000, 0.62); L.glow(ctx, vx, 1230, 420, '255,170,80', 0.5 + 0.03 * Math.sin(t * 9), 'screen');\n    buddha(ctx, vx, 1420, 1.1, '#A89A88');")
r("ctx.fillStyle = '#4A4038'; ctx.fillRect(-200, 1500, 1480, H - 1500);","ctx.fillStyle = L.vg(ctx, 1500, H, [0, '#6e5a4c'], [1, '#3a2a34']); ctx.fillRect(-200, 1500, 1480, H - 1440); L.texFloor(ctx, 'stone', 1500, H + 60, 0.9);")
# the carved face at the end: a real stone head with crown, ears and light from the left
a=s.index("    ell(ctx, fx, fy, 230, 280, null, 0); ctx.fillStyle"); b=s.index("    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + sx * 40, fy - 30)",a)
s=s[:a]+"""    ctx.save(); ctx.filter = 'blur(16px)'; ell(ctx, fx + 34, fy + 20, 250, 310, 'rgba(24,8,34,0.55)', 0); ctx.restore();
    const face = () => { ctx.beginPath(); ctx.moveTo(fx - 205, fy - 150); ctx.bezierCurveTo(fx - 240, fy + 60, fx - 150, fy + 270, fx, fy + 285); ctx.bezierCurveTo(fx + 150, fy + 270, fx + 240, fy + 60, fx + 205, fy - 150); ctx.closePath(); }, LG = (x, w) => L.hg(ctx, x, x + w, [0, '#e2cfae'], [0.45, '#b39c84'], [1, '#5e4a52']);
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sx * 226, fy + 20, 34, 100, sx * -0.08, 0, 7); ctx.fillStyle = LG(fx + sx * 226 - 34, 68); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke(); ell(ctx, fx + sx * 232, fy + 130, 26, 30, '#c9a860', 6); }
    face(); ctx.fillStyle = LG(fx - 220, 440); ctx.fill(); ctx.save(); ctx.clip(); L.tex(ctx, 'stone', fx - 240, fy - 170, 480, 470, 1, 1); L.glow(ctx, fx - 90, fy - 20, 220, '255,232,190', 0.3, 'screen'); for (const sx of [-1, 1]) ell(ctx, fx + sx * 96, fy + 90, 70, 60, 'rgba(255,220,180,0.12)', 0); ctx.restore(); face(); ctx.lineWidth = 8; ctx.strokeStyle = OL; ctx.stroke();
    for (const [y, w, h] of [[-250, 440, 104], [-330, 350, 84], [-396, 250, 70]]) { rect(ctx, fx - w / 2, fy + y, w, h, LG(fx - w / 2, w), 7, 14); L.tex(ctx, 'stone', fx - w / 2 + 4, fy + y + 4, w - 8, h - 8, 0.9, 1); const n = Math.round(w / 62); for (let i = 0; i < n; i++) ell(ctx, fx - w / 2 + (i + 0.5) * w / n, fy + y + h * 0.45, 17, 19, '#8a7468', 4); }
"""+s[b:]
r("if (tl > 0) { rect(ctx, 120, 1100, 840, 26, '#F4EEE2', 5, 13); rect(ctx, 120, 1100, 840 * tl, 26, '#C8372D', 0, 13); bigText(ctx, '600 AD', 180, 1170, 40); if (tl >= 1) bigText(ctx, '1000 AD', 890, 1170, 40); }","if (tl > 0) { rect(ctx, 100, 1010, 640, 28, '#F4EEE2', 5, 14); rect(ctx, 100, 1010, 640 * tl, 28, '#C8372D', 0, 14); bigText(ctx, '600 AD', 170, 1076, 40); if (tl >= 1) bigText(ctx, '1000 AD', 670, 1076, 40); }")
# the two visitors stand in front, their faces stay clear of the subtitles
r("for (const [x, i] of [[300, 0], [520, 2]]) { T2.longShadow(ctx, x, G0 - 40, 80, 50, 0.25); IW(ctx, x, G0 - 40, 0.7,","for (const [x, i] of [[300, 0], [520, 2]]) { T2.longShadow(ctx, x, G0 + 170, 80, 50, 0.25); IW(ctx, x, G0 + 170, 0.8,")
