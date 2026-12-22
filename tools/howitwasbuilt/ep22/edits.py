def r(a,b,n=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,n)
r("to: [109.15, 34.32, 700]","to: [112.6, 34.2, 62]"); r("from: [111.0, 34.6, 55]","from: [110.0, 34.8, 26]")
r("{ text: \"XI'AN\", lon: 108.85, lat: 34.2,","{ text: \"XI'AN\", lon: 107.1, lat: 35.6,")
r("light: [{ text: 'Yellow River', lon: 110.6, lat: 35.2, at: s.t0 + 0.3, size: 34, spacing: 1, zmin: 160, zmax: 420 }]","light: [{ text: 'Yellow Sea', lon: 122.2, lat: 34.6, at: s.t0 + 0.3, size: 34, spacing: 1 }]")
r("ctx.save(); ctx.globalAlpha = 0.18; for (let c = -2000;","L.texFloor(ctx, 'stone', fy(0.1), H + 60, 0.9); ctx.save(); ctx.globalAlpha = 0.18; for (let c = -2000;")
# Karim himself builds the legs and rolls the clay
a=s.index("    PW(ctx, 380, G0, 0.95, { t, i: 1, look: 0.5, face: t >= S.heavyT"); b=s.index("\n",a)
s=s[:a]+"""{ const kx = 362, ks = 0.37, yT = STY - (40 + 148 * lg) * STS, k = Math.sin(t * 6) * 6; K(ctx, { x: kx, y: G0, t, s: ks, look: 1, tilt: 0.05, rot: 0.03 + 0.02 * Math.sin(t * 6), arms: (sd) => [...kArm(kx, G0, ks, sd < 0 ? [496, yT - 4 + k] : [532, yT - 12 - k]), sd < 0 ? 30 : -20, 'open'] }); }"""+s[b:]
a=s.index("    PW(ctx, 360, G0, 0.95, { t, i: 2, look: 0.4,"); b=s.index("\n",a)
s=s[:a]+"""{ const kx = 358, ks = 0.37; K(ctx, { x: kx, y: G0, t, s: ks, look: 1, tilt: 0.06, arms: (sd) => [...kArm(kx, G0, ks, sd < 0 ? [330 + rk, G0 - 205] : [452 - rk, G0 - 205]), sd < 0 ? 20 : -20, 'open'], noCast: true });
      ln(ctx, [[300, G0 - 192], [492, G0 - 192]], 34, OL); ln(ctx, [[300, G0 - 192], [492, G0 - 192]], 25, CLAY_RAW); ln(ctx, [[304, G0 - 198], [488, G0 - 198]], 6, 'rgba(255,226,180,0.4)'); }"""+s[b:]
r("    // the big head on the right: details","    L.tex(ctx, 'wood', 40, 1182, 1000, 42, 0.9, 1);\n    // the big head on the right: details")
r("rect(ctx, 40, 1180, 1000, 46, OAK, 6, 6);","rect(ctx, 40, 1180, 1000, 46, L.vg(ctx, 1180, 1226, [0, '#d79a5e'], [1, '#7a4a32']), 6, 6);")
