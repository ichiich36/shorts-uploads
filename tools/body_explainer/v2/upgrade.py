#!/usr/bin/env python3
"""Body-Explainer v2 (Ali 18.12.2026: "mach die Videos 100x besser").
Hebt einen Arbeitsordner (Kopie der Vorlage oder eines alten Teils) auf v2:
  - AUTO-FIT: jede Szene wird vermessen und so gezoomt, dass sie die freie Handyfläche füllt (Szenen-Code bleibt gleich)
  - Text in Szenen nie kleiner als 32 px auf dem Handy, Kopf (Titel/Badge/Uhr) größer, Titel passt immer neben das Badge
  - große Wort-für-Wort-Untertitel der Stimme (Zeiten aus vo/*.wav via engine/tools/caps.js -> caps.js)
  - Maskottchen bleibt außerhalb des Zooms unten rechts; stärkerer Push-in
  - Musik stärker unter die Stimme geduckt (depth 0.7), Klicks nicht geduckt
Aufruf: python3 tools/body_explainer/v2/upgrade.py <arbeitsordner>   (idempotent)
Danach: node engine/tools/caps.js && node song.js && node engine/render.js video && node engine/render.js mux <name>
"""
import os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
d = sys.argv[1]
fp = os.path.join(d, 'film.js'); s = open(fp).read()
if 'v2 (Ali 18.12.' in s:
    print('film.js ist schon v2'); 
else:
    def rep(old, new, must=True):
        global s
        if old not in s:
            if must: sys.exit(f'Anker fehlt in film.js: {old[:70]!r}')
            return
        s = s.replace(old, new)
    rep("const mono = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: MONO, weight: 700, boil: 0, ...o });",
        "// v2: inside a zoomed scene no text is smaller than 32 px on the phone screen\n  const minSize = (size) => (FIT.inScene && size ? Math.max(size, 32 / FIT.s) : size);\n  const mono = (ctx, str, x, y, o = {}) => G.text(ctx, str, x, y, { fam: MONO, weight: 700, boil: 0, ...o, ...(o.size ? { size: minSize(o.size) } : {}) });")
    # backgrounds ignore the zoom (both blueprint and storybook end with this drawImage)
    rep("    }, { variants: 1 });\n    ctx.drawImage(c, 0, 0, W, H);\n",
        "    }, { variants: 1 });\n    ctx.save(); if (FIT.base) ctx.setTransform(FIT.base); ctx.drawImage(c, 0, 0, W, H); ctx.restore();\n")
    rep("""    mono(ctx, sc.title, x, y, { size: 38, color: col, weight: 700 });
    const tw0 = G.measure(ctx, sc.title, 38, MONO, 700);""","""    const tsz = Math.min(54, Math.floor(54 * (V ? 680 : 1400) / Math.max(1, G.measure(ctx, sc.title, 54, MONO, 700))));
    mono(ctx, sc.title, x, y, { size: tsz, color: col, weight: 700 });
    const tw0 = G.measure(ctx, sc.title, tsz, MONO, 700);""")
    rep("ctx.fillRect(x, y + 16, Math.min(tw0, 70), 5);","ctx.fillRect(x, y + 18, Math.min(tw0, 70 + 900 * io(clamp((t - sc.t0) / 0.6))), 7);")
    rep("mono(ctx, S.SERIES, x, y + 54, { size: 22,","mono(ctx, S.SERIES, x, y + 62, { size: 27,")
    rep("const bx = V ? W - 200 : W - 116, by = V ? 285 : 92, r = 42;","const bx = V ? W - 205 : W - 116, by = V ? 280 : 92, r = 50;")
    rep("mono(ctx, `${sc.i + 1}/${SCENES.length}`, bx, by + 9, { size: 26,","mono(ctx, `${sc.i + 1}/${SCENES.length}`, bx, by + 11, { size: 31,")
    rep("clockPill(ctx, sc, x, y + 108);","clockPill(ctx, sc, x, y + 124);", must=False)
    rep("""    const w = G.measure(ctx, sc.clock, 26, MONO, 700) + 76;
    box(ctx, x, y - 26, w, 48, 24,""","""    const w = G.measure(ctx, sc.clock, 30, MONO, 700) + 84;
    box(ctx, x, y - 29, w, 54, 27,""", must=False)
    rep("mono(ctx, sc.clock, x + 54, y + 7, { size: 26, color: col });","mono(ctx, sc.clock, x + 58, y + 9, { size: 30, color: col });", must=False)
    rep("const label = (ctx, str, x, y, { size = 26,","const label = (ctx, str, x, y, { size: size0 = 26,")
    i = s.index("const label = (ctx, str, x, y, { size: size0"); j = s.index("if (alpha <= 0.01) return;", i) + len("if (alpha <= 0.01) return;")
    s = s[:j] + "\n    const size = minSize(size0);" + s[j:]
    a = s.index("  function drawScene(ctx, sc, t) {"); b = s.index("  Studio.film({")
    s = s[:a] + open(os.path.join(HERE, 'film_v2_block.js')).read() + s[b:]
    # captions after every drawn frame
    rep("""        drawWipe(ctx, cur, nxt, t, io(clamp((t - (nxt.t0 - WIPE / 2)) / WIPE)));
        return;""","""        drawWipe(ctx, cur, nxt, t, io(clamp((t - (nxt.t0 - WIPE / 2)) / WIPE)));
        captions(ctx, t);
        return;""")
    rep("""        drawWipe(ctx, SCENES[k - 1], cur, t, io(clamp((t - (cur.t0 - WIPE / 2)) / WIPE)));
        return;
      }
      drawScene(ctx, cur, t);""","""        drawWipe(ctx, SCENES[k - 1], cur, t, io(clamp((t - (cur.t0 - WIPE / 2)) / WIPE)));
        captions(ctx, t);
        return;
      }
      drawScene(ctx, cur, t);
      captions(ctx, t);""")
    open(fp, 'w').write(s); print('film.js -> v2')
sp = os.path.join(d, 'song.js')
if os.path.exists(sp):
    t = open(sp).read()
    t2 = t.replace("MIX.duck([drums, bass, pad, keys, sfx], voice, { depth: 0.45 });", "MIX.duck([drums, bass, pad, keys], voice, { depth: 0.7 }); // v2: music ~10 dB under the voice, clicks stay crisp")
    if t2 != t: open(sp, 'w').write(t2); print('song.js -> v2')
ip = os.path.join(d, 'index.html')
if os.path.exists(ip):
    t = open(ip).read()
    if 'caps.js' not in t:
        open(ip, 'w').write(t.replace('<script src="film.js"></script>', '<script src="caps.js" onerror="void 0"></script>\n<script src="film.js"></script>')); print('index.html -> v2')
if os.path.isdir(os.path.join(d, 'engine', 'tools')):
    shutil.copy(os.path.join(HERE, 'caps.js'), os.path.join(d, 'engine', 'tools', 'caps.js'))
