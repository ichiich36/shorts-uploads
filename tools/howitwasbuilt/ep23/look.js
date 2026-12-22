  const LOOK = {
    hook: { mood: 'gold', fg: (c) => corner(c, 2, BAS_L) }, map: {}, basalt: { mood: 'day', fg: (c) => corner(c, 4, BAS_L) }, faiths: { mood: 'gold', fg: (c) => corner(c, 6, BAS_L) }, carve: { mood: 'lamp', cam: false, labelY: 272 }, chisel: { mood: 'day', fg: (c) => stuff(c, 1) }, monastery: { mood: 'fresh', fg: (c) => corner(c, 8, BAS_L) }, wood: { mood: 'lamp', fg: (c, t) => { L.brazier(c, 930, 1700, 1, t); } }, nofall: { mood: 'lamp', cam: false }, trench: { mood: 'day' }, tonnes: { mood: 'gold' }, paint: { mood: 'day', fg: (c) => stuff(c, 2) }, monsoon: { mood: 'storm', fg: (c, t) => puddles(c, t) }, end: { mood: 'dusk', fg: (c) => stuff(c, 3) },
  };
  function stuff(ctx, k) { corner(ctx, 10 + k, BAS_L); basket(ctx, 340, 1830, 1.5); for (let i = 0; i < 4; i++) T2.pebble(ctx, 310 + i * 22, 1742 - (i % 2) * 8, 15, i, BAS_L); ln(ctx, [[560, 1800], [700, 1760]], 20, OL); ln(ctx, [[560, 1800], [700, 1760]], 12, '#a8683a'); rect(ctx, 684, 1712, 60, 84, L.hg(ctx, 684, 744, [0, '#d79a5e'], [1, '#6b4030']), 6, 10); }
  function puddles(ctx, t) { for (const [x, y, w] of [[250, 1800, 170], [760, 1720, 130], [560, 1880, 200]]) { ell(ctx, x, y, w, w * 0.17, 'rgba(120,160,190,0.75)', 0); ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3 + x * 0.01) % 1, X = x + (hash(i, x) - 0.5) * w; ctx.strokeStyle = `rgba(235,246,255,${0.8 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(X, y, 8 + 46 * u, 2 + 8 * u, 0, 0, 7); ctx.stroke(); } } }
  const cliff0 = cliff; cliff = function (ctx, y0, y1, seed = 1, o = {}) {
    const f = cliff0(ctx, y0, y1, seed, o), x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280, h = y1 - y0; if (h < 90) return f;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y1); for (let x = x0; x <= x1; x += 24) ctx.lineTo(x, f(x)); ctx.lineTo(x1, y1); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 17; i++) { const x = x0 + i * 92 + 90 * hash(seed, i, 31), w = 40 + 170 * hash(seed, i, 32), k = 150 * (hash(seed, i, 33) - 0.5); ctx.fillStyle = i % 2 ? 'rgba(255,226,176,0.07)' : 'rgba(40,18,56,0.1)'; ptsPath(ctx, [[x, y0 - 60], [x + w, y0 - 60], [x + w + k, y0 + h * 0.5], [x + w - k, y1], [x + k, y1], [x - k, y0 + h * 0.4]])(); ctx.fill(); }
    L.tex(ctx, 'stone', x0, y0 - 60, x1 - x0, h + 60, 1, 1.8);
    for (let i = 0; i < Math.round(h / 90); i++) { const y = y0 + 70 + i * 92, a = hash(seed, i, 34) * 900 - 60, b = a + 240 + 420 * hash(seed, i, 35), P = []; for (let x = a; x <= b; x += 30) P.push([x, y + (U.noise1(x * 0.02, seed + i) - 0.5) * 30]); ctx.fillStyle = 'rgba(30,12,40,0.3)'; ptsPath(ctx, [...P, [b - 20, y + 40], [a + 30, y + 34]])(); ctx.fill(); ln(ctx, P, 6, 'rgba(255,236,196,0.42)'); for (let q = 0; q < 4; q++) T2.tuft(ctx, lerp(a, b, hash(seed, i, q, 36)), y + 2, 0.7 + 0.5 * hash(q, i), seed + q + i, q % 2 ? '#7f9a4c' : '#a9a452'); }
    for (let i = 0; i < 5; i++) L.crack(ctx, hash(seed, i, 37) * 1080, y0 + 80 + hash(seed, i, 38) * h * 0.7, 230, seed * 5 + i, 'rgba(30,14,34,0.5)', 1.3);
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,214,150,0.24)'); g.addColorStop(0.4, 'rgba(255,214,150,0)'); g.addColorStop(1, 'rgba(36,16,56,0.38)'); ctx.fillStyle = g; ctx.fillRect(x0, y0 - 60, x1 - x0, h + 60); ctx.restore(); return f;
  };
  const court0 = court; court = function (ctx, y, seed = 3) { court0(ctx, y, seed); L.texFloor(ctx, 'dirt', y, H + 60, 1); ctx.fillStyle = L.vg(ctx, y, y + 70, [0, 'rgba(36,14,40,0.5)'], [1, 'rgba(36,14,40,0)']); ctx.fillRect(-200, y + 2, 1480, 70); };
  const facade0 = facade; facade = function (ctx, x, yb, w, h, o = {}) {
    facade0(ctx, x, yb, w, h, o); const k = o.k === undefined ? 1 : clamp(o.k); if (k <= 0) return; const st = o.storeys || 1;
    ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.beginPath(); ctx.rect(x - w / 2 - 16, yb - h - 24, w + 32, h + 24); ctx.clip(); L.tex(ctx, 'stone', x - w / 2 - 16, yb - h - 24, w + 32, h + 24, 0.9, 0.8);
    for (let f = 0; f < st; f++) { const dk = clamp(k * st - (st - 1 - f)); if (dk <= 0) continue; const cy = yb - (f + 0.36) * h / st; ctx.globalAlpha = dk; L.glow(ctx, x - w * 0.18, cy, w * 0.42, '255,150,60', 0.5, 'screen'); L.glow(ctx, x + w * 0.24, cy, w * 0.3, '255,170,80', 0.36, 'screen'); }
    ctx.restore();
  };
  const pano0 = panorama; panorama = function (ctx, y, h, t, o) {
    const f = pano0(ctx, y, h, t, o), Y = y + h; ctx.fillStyle = L.vg(ctx, Y, Y + 640, [0, '#c9b276'], [0.35, '#9aa05a'], [1, '#6f7a44']); ctx.fillRect(-200, Y, 1480, 740); L.texFloor(ctx, 'dirt', Y, Y + 740, 0.9);
    for (let i = 0; i < 9; i++) { const yy = Y + 26 + i * i * 9; ctx.beginPath(); for (let x = -200; x <= 1280; x += 40) ctx.lineTo(x, yy + Math.sin(x * 0.008 + i * 1.9) * (4 + i * 2)); ctx.lineWidth = 2 + i * 0.6; ctx.strokeStyle = i % 2 ? 'rgba(80,60,40,0.28)' : 'rgba(255,240,190,0.35)'; ctx.stroke(); }
    for (let i = 0; i < 46; i++) { const u = hash(i, 81) ** 1.5; T2.tuft(ctx, hash(i, 82) * 1120 - 20, Y + 24 + u * 640, 0.5 + 1.3 * u, i, i % 3 ? '#7f9a4c' : '#b0a852'); } return f;
  };
