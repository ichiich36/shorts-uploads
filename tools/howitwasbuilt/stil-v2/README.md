# Stil v2: Stil-Kit + Beispielszene (Ali 09./10.12.2026, Mindeststandard ab Folge 09)
Regeln: `channels/howitwasbuilt_stil.md`. Hier steht, wie man sie im Code umsetzt.
Beispiel: Ep06 Machu Picchu, Szene 12 (`SH.outro` in film.js), Sonnenuntergang mit Gegenlicht.

## Starten / Rendern
- Dateien in `epNN/` kopieren, `engine/` aus dem Animation-Studio-Skill dazu (`node <skill>/scripts/new-project.js` oder kopieren).
- `index.html` lädt `style.js` **vor** `karim.js` und `film.js` (karim.js und film.js nutzen `globalThis.ST`, wenn vorhanden).
- Standbilder: `node engine/render.js stills 58 61.33` → `out/stills/`. Diese Beispielszene braucht dazu score.js, timing.js und vo/ aus diesem Ordner.

## style.js (`globalThis.ST`)
| Funktion | Wofür |
|---|---|
| `setLight({dir, sun, back, warm, cool, haze, rim})` | eine Lichtquelle pro Szene. dir = Richtung zur Sonne, sun = [x,y] im Bild, back = Sonne hinter der Szene |
| `litGrad(ctx,x,y,w,h,farbe,{k1,k2})` | Füllverlauf hell zum Licht, kühl dunkel weg davon (Gegenlicht: Vorderseite dunkel, Kante hell) |
| `vGrad(ctx,y0,y1,[[o,farbe],…])` | senkrechter Verlauf (Himmel, Boden) |
| `hi / lo / haze / mix / ink(farbe, tiefe)` | Licht- und Schattenfarbe, Dunst, Konturfarbe (blasser mit Tiefe) |
| `wobble(pts, amp, seed)` + `smooth(ctx, pts)` | aus geraden Kanten werden handgezeichnete, organische Linien |
| `roundPoly(ctx, pts, r, seed, begin)` | Polygon mit ungleich abgerundeten Ecken |
| `stone(ctx,x,y,w,h,{col,seed,lw,depth,cracks,moss})` | abgenutzter Steinblock: Verlauf, Oberkante, Risse, Abplatzer, Poren, Lichtrand |
| `tuft / grassBand(ctx,x0,x1,yAt,größe,seed,farbe,tiefe,dichte)` | Grasbüschel, Gras entlang einer Kante |
| `pebble` | Kiesel mit Kontaktschatten |
| `cloud(ctx,x,y,s,seed,{top,bottom})` | bauschige Wolke, oben hell, unten dunkel |
| `range(ctx,seed,basis,amp,farbe,{depth,lw,snow})` | Bergkette mit Sonnen- und Schattenhängen, Dunst je Tiefe |
| `bush` / `clump` | Busch aus verschieden großen Klumpen / Gruppe zusammenwachsender Büsche |
| `cast(ctx,x,y,w,len,a)` | Schlagschatten zur Seite (Sonne seitlich) |
| `longShadow(ctx,fussX,fussY,breite,länge,a)` | langer Schatten weg von `LIGHT.sun` (Gegenlicht → zum Betrachter) + Kontaktschatten |
| `rim(ctx, pfadFn, breite)` | heller Lichtrand an den Kanten zur Sonne (pfadFn zeichnet die Form ohne beginPath) |
| `backLit(ctx, pfadFn, y0, y1)` | bei `back:true`: Fläche abdunkeln + Lichtrand |
| `headShade(ctx,x,y,r)` | Kopf-Schattierung + Lichtrand passend zum Licht |
| `innerShade` | Umgebungsschatten unten und rechts in einer Form |

## film.js: Bausteine
- `worker(ctx, x, y, s, o)`: Arbeiter (Seilarme, weißer Kopf). Neu:
  - `pose: 'perch'`: sitzt AUF einer Fläche. Ursprung (x, y) = Sitzhöhe, `knee` = Knie-y an der Vorderkante, `drop` = Abstand Sitz bis Boden in lokalen Einheiten (px / s). Hände auf den Knien.
  - `face: 'neutral'|'smile'|'wow'|'laugh'`, `nod: 0..1` (nicken), `look: -1..1` (Blick), `point: [x, y]` + `pointHand: 'l'` (zeigt mit Zeigefinger).
  - Tunika mit Verlauf + `backLit`, Kopf mit `headShade`, Hände `wHand2` (Faust/Zeigefinger statt schwarzer Punkte).
- `llama2(ctx, x, y, höhe, t, {flip})`: Lama im Stil v2, vier Beine, Fell, Schattierung, Lichtrand, Kauen und Ohrzucken. Füße bei (x, y).
- `hut2(ctx, x, yb, w, h, s, seed, {thatch, win})`: Inka-Haus in Schrägansicht (Giebel aus Steinen, Seitenwand im Schatten, Strohdach mit Halmen), Schatten passend zum Licht.
- `peak2(ctx, x, basis, w, h, seed, tiefe)`: organischer Berg mit Fels, Schattenseite, Busch-Gruppen.
- `ridgeCity2(ctx, cx, topY, s)`: Hügel + Terrassen aus Einzelsteinen + Grasbüschel + verschiedene Häuser.
- `SUB_Y = 1260`: Untertitel auf ca. 2/3 der Höhe (`subs`).
- Beispiel für Reaktionen auf Wort-Zeiten: in `SH.outro` (`tW = S.wt(12,'waterproofed')`).

## karim.js
- `hand2(ctx, kind)`: einfache Hände (fist/open/point/thumb) in Kopffarbe mit Kontur, ersetzt die schwarzen Gabel-Hände, sobald `ST` geladen ist.
- Kopf mit `ST.headShade`, Kleidung mit stärkerem Verlauf + `ST.backLit`.
