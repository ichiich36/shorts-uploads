def r(a,b,n=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,n)
# the rock of the Mont and the north cliff get real stone grain
r("    // weed and wet dark rock at the waterline","    L.tex(ctx, 'stone', -560, -PH - 10, 1120, PH + 40, 1, 0.8 / L0(L));\n    // weed and wet dark rock at the waterline")
s=s.replace("  function rock(ctx, o, L) {","  const L0 = (k) => Math.max(0.6, k || 1);\n  function rock(ctx, o, L1) {",1)
i=s.index("  function rock(ctx, o, L1) {"); j=s.index("  // masonry box in mont-local units",i); b=s[i:j].replace("/ L,","/ L1,").replace("/ L)","/ L1)").replace("L0(L)","L0(L1)").replace("L.tex","globalThis.L.tex"); s=s[:i]+b+s[j:]
r("ctx.globalAlpha = 0.3; ctx.fillStyle = '#3E3A5E'; ctx.fillRect(980, 380, 200, 1100); ctx.restore();","ctx.globalAlpha = 1; L.tex(ctx, 'stone', 600, 370, 560, 1110, 1, 1.5); for (let i = 0; i < 16; i++) T2.tuft(ctx, 720 + hash(57, i) * 400, 560 + hash(58, i) * 880, 0.9, 40 + i, '#7f9a4c'); ctx.globalAlpha = 0.3; ctx.fillStyle = '#3E3A5E'; ctx.fillRect(980, 380, 200, 1100); ctx.restore();")
# ramp: wall down to the ground, stone slabs, torches
r("masonry(ctx, (k) => k.rect(-40, 180, 1200, 1100), -40, 180, 1200, 1100, { col: ABB, seed: 41, course: 52 });","masonry(ctx, (k) => k.rect(-60, 180, 1240, 1560), -60, 180, 1240, 1560, { col: ABB, seed: 41, course: 52 });")
r("ctx.fill(); T2.stroke(ctx, 4, '#4A4440');\n    for (let i = 0; i < 9; i++) granite","ctx.fill(); T2.stroke(ctx, 4, '#4A4440'); ctx.save(); ptsPath(ctx, [[-60, rampY(-60)], [1140, rampY(1140)], [1140, H + 20], [-60, H + 20]])(); ctx.clip(); L.tex(ctx, 'stone', -60, 1000, 1240, 960, 1, 1.4); const gr = ctx.createLinearGradient(0, 1100, 300, 1900); gr.addColorStop(0, 'rgba(255,226,170,0.2)'); gr.addColorStop(1, 'rgba(40,24,64,0.35)'); ctx.fillStyle = gr; ctx.fillRect(-60, 900, 1240, 1060); ctx.restore(); torch(ctx, 640, 700, 0.9, t);\n    for (let i = 0; i < 9; i++) granite")
# cloister: real sky, lawn with grain
r("ctx.fillStyle = T2.vGrad(ctx, 0, 700, [[0, '#7AB0DC'], [1, '#CFE3EF']]); ctx.fillRect(0, 0, W, 760);\n    T2.cloud(ctx, ((t * 10) % 1400) - 200, 300, 0.9, 3, { top: '#FFFDF6', bottom: '#B8C3D8' });","daySky(ctx, t);")
r("[[0, '#8DBF5E'], [1, '#4E7E36']]); ctx.fillRect(-40, yb, 1160, H - yb);","[[0, '#a9c46a'], [0.4, '#6f9c48'], [1, '#3a6434']]); ctx.fillRect(-40, yb, 1160, H - yb); L.texFloor(ctx, 'dirt', yb, H + 60, 0.75);")
r("ctx.fillStyle = '#4A4250'; ctx.fillRect(-40, yt, 1160, yb - yt);","ctx.fillStyle = L.vg(ctx, yt, yb, [0, '#241c34'], [1, '#5a4a58']); ctx.fillRect(-40, yt, 1160, yb - yt); for (const x of [130, 530, 930]) L.glow(ctx, x, 960, 210, '255,170,80', 0.55 + 0.05 * Math.sin(t * 9 + x), 'screen');")
# gothic: paving
r("for (let r = 0; r < 6; r++) { const y = pf + 280 + r * r * 14 + r * 30; ln(ctx, [[-40, y], [1120, y]], 3, 'rgba(70,60,50,0.35)'); }","L.paving(ctx, pf + 260, { c0: '#b9ad9c', c1: '#6f6468' });")
# prison: moonlit sky with clouds
r("ell(ctx, 860, 330, 54, 54, '#F4EBC8');","for (let i = 0; i < 4; i++) L.bank(ctx, 200 + i * 260 + t * 6, 480 + 90 * (i % 2), 420, 70, 40 + i, '#b985a4', '#4a3a78', 0.7); L.glow(ctx, 860, 330, 420, '255,240,200', 0.5, 'screen'); ell(ctx, 860, 330, 54, 54, '#F4EBC8');")
# wheel room: dark cellar, sun shaft through the window, torches, plank floor
r("ctx.beginPath(); ctx.moveTo(wx0, wy1); ctx.lineTo(wx0, wy0 + 100); ctx.arc((wx0 + wx1) / 2, wy0 + 100, 100, Math.PI, 0); ctx.lineTo(wx1, wy1); ctx.lineWidth = 14;","{ ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, 1240, 2100); ctx.moveTo(wx0, wy1); ctx.lineTo(wx0, wy0 + 100); ctx.arc((wx0 + wx1) / 2, wy0 + 100, 100, Math.PI, 0); ctx.lineTo(wx1, wy1); ctx.closePath(); ctx.clip('evenodd'); dim(ctx, 620, 860, 1100, 0.78); ctx.restore(); L.glow(ctx, 960, 680, 420, '255,226,160', 0.35, 'screen'); torch(ctx, 90, 640, 1, t); }\n    ctx.beginPath(); ctx.moveTo(wx0, wy1); ctx.lineTo(wx0, wy0 + 100); ctx.arc((wx0 + wx1) / 2, wy0 + 100, 100, Math.PI, 0); ctx.lineTo(wx1, wy1); ctx.lineWidth = 14;")
r("[[0, '#8E8270'], [1, '#5E5446']]); ctx.fillRect(-40, 1350, 1160, H - 1350);","[[0, '#8a5f44'], [1, '#3a2434']]); ctx.fillRect(-40, 1350, 1160, H - 1350); L.texFloor(ctx, 'wood', 1350, H + 60, 0.8); shaft(ctx, [[860, 520], [1060, 520], [620, 1720], [230, 1720]], 0.34);")
