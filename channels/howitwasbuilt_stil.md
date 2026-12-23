> **ARCHIV, nicht im täglichen Lauf lesen.** Zeichenregeln für 2D-Folgen (bis Folge 24). Was auch in 3D gilt (Logik, Proportionen, Abwechslung in Formen), steht in `channels/howitwasbuilt_kritik.md`.

# How It Was Built – Stilvorgaben v2 (Pflicht für jedes Video ab Folge 09)

Stand 10.12.2026, alle Regeln kommen von Ali. Diese Datei reicht allein, um eine Szene im richtigen Stil zu bauen.
Stil v2 ist der **Mindeststandard**. Kein Video darf in den alten, flachen Stil zurückfallen, also keine einfarbigen Flächen,
keine nackten Grundformen und keine schwebenden Dinge. Alis Urteil zu v2: „genau so habe ich mir das vorgestellt“.

- **Referenz-Code:** `tools/howitwasbuilt/stil-v2/` (README dort = Funktionsliste). `style.js` ist das Stil-Kit (`globalThis.ST`).
  `film.js` enthält die Beispielszene `SH.outro` (Machu Picchu, Szene 12) und neue Bausteine: `peak2`, `hut2`, `ridgeCity2`,
  `llama2`, Arbeiter mit `perch`/`face`/`nod`/`point`, `wHand2`. `karim.js` enthält schattierten Kopf und Hände (`hand2`).
- **Referenz-Bilder:** Projektordner `bau-kanal/animation-feedback/`, und zwar `vorher_nachher_szene12_v3.jpg` und `vorher_nachher_totale_v3.jpg`
  (aktueller Stand) sowie `szenen_raster_v1.jpg` (der alte Stil, so NICHT mehr).

---

## Stil v3 (ab 18.12.2026, Pflicht ab Ep21): zurück zu 2D, aber besser
Ali 18.12.: wieder der 2D-Stil von vor dem 3D-Wechsel (Basis `tools/howitwasbuilt/ep14/`, Look wie Ep11 Aquädukte),
„nicht zu alt, sondern wo alles nochmal verbessert wurde, Schattierung, mehr Details“. Alles aus v2 (Abschnitte 1–10) gilt weiter, dazu:

**Schattierung (sichtbar stärker als in ep14)**
- Jede Fläche hat **drei Töne**: Lichtseite (warm), Mittelton, Schattenseite (kühl lila/blau), nicht nur einen weichen Verlauf.
- **Schlagschatten des Bauwerks** auf Boden, Wasser und auf sich selbst: Bögen werfen Schatten in die Laibung,
  vorstehende Gesimse und Steine werfen eine dunkle Kante darunter, Pfeiler einen Schatten auf den Boden (Richtung aus `LIGHT.sun`).
- **Umgebungsschatten (AO)** überall, wo sich Dinge berühren: Fuß von Mauern und Pfeilern, Ecken, Fugen, unter Figuren und Werkzeug.
- **Reflexlicht**: Unterseiten von Bögen und Gesimsen bekommen einen schwachen warmen Aufhellstreifen vom Boden (nicht schwarz).

**Details**
- Steine/Ziegel: jeder Block leicht andere Farbe und Größe, Fugen mit Tiefe (dunkle Linie + helle Lippe darunter), abgerundete,
  abgestoßene Kanten, Witterungsstreifen unter Vorsprüngen, Moos/Flechten unten. Bögen mit sichtbaren Keilsteinen und Schlussstein.
- Holz (Gerüste, Lehrbögen, Kräne): Maserung, Seil-Bindungen an jedem Knoten, Seile mit leichtem Durchhang.
- Vordergrund pro Szene mindestens 2–3 Requisiten passend zur Epoche (Werkzeugkorb, Seilrolle, Steinsplitter, Eimer, Holzkeile).
- Mittel-/Hintergrund lebt: Arbeiter bei verschiedenen Tätigkeiten, Vögel, Rauch, Staubwolken bei Schlägen, ziehende Wolken.
- Wasser: Verlauf, Spiegelung des Bauwerks (gestaucht, blasser), bewegte Glanzlinien. Gras/Büsche wie v2, im Vordergrund größer und dichter.
- Atmosphäre: Dunst in 3+ Tiefenebenen, weiche Lichtstrahlen bei tiefer Sonne, leichte Staubpartikel im Licht.
- Kamera: in jeder Szene leichte Bewegung mit Parallaxe (Vordergrund schneller als Hintergrund), nie ein starres Bild.

**Nicht ändern:** Karims Design (runder weißer Kopf, Seil-Arme, neutrales Gesicht, nur Kleidung je Epoche), Figuren-Stil der Arbeiter,
Untertitel-Stil und -Höhe, Farbwelt von Ep11/ep14 (warmer Sandstein, Himmelblau, sattes Grün). Nicht in Richtung 3D/Realismus kippen.

**Prüfen vor dem Rendern:** Standbild jeder Szene neben das entsprechende ep14-Standbild legen. Die neue Fassung muss auf den
ersten Blick mehr Schatten-Tiefe und mehr Details zeigen, ohne unruhig zu wirken. Erste v3-Folge: Vorher/Nachher-Bild an Ali.

## 1. Licht (eine Sonne pro Szene, alles passt dazu)
- Pro Szene **eine feste Lichtquelle** festlegen, bevor gezeichnet wird: `ST.setLight({ dir, sun, back, warm, cool, haze, rim })`.
  - `dir` = Richtung **zur** Sonne als Einheitsvektor (z. B. `[-0.75, -0.66]` = Sonne links oben).
  - `sun` = Sonnenposition im Bild (für die Schattenrichtung), `back: true`, wenn die Sonne **hinter** der Szene steht.
- **Jede Fläche hat eine helle Seite zum Licht und eine dunkle abgewandte Seite** (`ST.litGrad` statt einfarbiger Füllung).
  Schatten sind **kühl (lila/blau)**, nie reines Schwarz. Licht ist warm.
- **Schatten und helle Seiten müssen IMMER zur Sonnenposition passen.** Vor dem Rendern prüfen: Wo steht die Sonne? Fallen alle
  Schatten von ihr weg? Sind die Seiten, die zur Sonne zeigen, hell?
- **Sonne seitlich/oben (Tag):** Schatten fallen zur Seite weg von der Sonne (`ST.cast`), die sonnenzugewandte Seite ist hell.
- **Tiefe Sonne hinter der Szene (Sonnenuntergang, Gegenlicht), `back: true`:**
  - **Lange Schatten, die nach vorne zum Betrachter fallen** (`ST.longShadow(ctx, fussX, fussY, breite, länge)`, Länge
    etwa 1–2 × Objekthöhe). Die Richtung wird automatisch aus `sun` berechnet: weg von der Sonne.
  - **Vorderseiten dunkler** (Häuser, Figuren, Steine, Kleidung): `ST.backLit(ctx, pfad, y0, y1)`.
  - **Heller Lichtrand an den Kanten zur Sonne** (Rim-Light): `ST.rim`, für Köpfe `ST.headShade`.
  - Waagerechte Oberseiten (Sitzfläche, Terrassen, Boden in der Ferne) fangen das Licht und sind heller, der Boden vorn wird dunkler.
- **Alles, was auf dem Boden steht, hat direkt darunter einen Kontaktschatten** (ist in `longShadow`/`cast` enthalten).

## 2. Farbverläufe und Schattierung
- **Keine einfarbige Fläche.** Himmel, Boden, Dächer, Wände, Gras, Steine, Kleidung, Köpfe und Tiere haben alle einen Verlauf.
- Himmel: mehrstufiger Verlauf + weicher Sonnenschein (radialer Verlauf). Boden: hinten heller und dunstig, vorn satter und dunkler.
- In Formen zusätzlich: Umgebungsschatten an Kanten und unten (`ST.innerShade`), helle Oberkante, dunkle Unterseite.

## 3. Formen: zeichnen statt Grundformen
- **Keine nackten Rechtecke, Kreise, Ellipsen oder geraden Strichketten.** Linien sind geschwungen und leicht unregelmäßig:
  `ST.wobble(punkte, amplitude, seed)` + `ST.smooth` (Catmull-Rom). Kleine Unregelmäßigkeiten sind ausdrücklich erwünscht.
- Berge: organische Silhouette mit Buckeln (siehe `peak2`, `ST.range`), nie aus geraden Linien „gehackt“.
- **Ecken leicht abgerundet und unregelmäßig** (`ST.roundPoly`: jede Ecke mit eigenem Radius). Steine sehen abgenutzt aus:
  Abplatzer, Risse und Kanten (`ST.stone`).
- **Wolken bauschig**: mehrere Wölbungen verschiedener Größe, flache Unterseite, oben hell, unten dunkler, jede Wolke anders (`ST.cloud`).

## 4. Texturen
- Stein: Risse mit heller Lippe, Poren und Flecken, Abplatzer, eventuell Moos (`ST.stone`).
- Holz: Maserung (Längslinien, Astlöcher). Stroh: einzelne Halme, ausgefranste Traufe (`hut2`).
- Gras: **Büschel aus einzelnen Halmen** in verschiedenen Größen, nie eine glatte grüne Fläche (`ST.grassBand`, `ST.tuft`).
  Nach vorn hin größer. Dazu Kiesel (`ST.pebble`) und Erdflecken.
- Wolle/Fell bei Tieren: Fellbögen, flauschiger Umriss (`llama2`).

## 5. Keine Wiederholung
- Nichts 1:1 kopieren. Ziegel und Steine haben verschiedene Breiten und sind pro Reihe versetzt. Häuser unterscheiden sich in
  Größe, Dachhöhe und Strohfarbe, nur manche haben ein Fenster. Wolken haben verschiedene Formen. Säulen und Fenster sind leicht variiert.
- **Büsche und Bäume:** sehr unterschiedliche Größen und Formen, mit Licht- und Schattenseite, **teilweise zusammenwachsend**
  zu Gruppen und Bändern (`ST.clump`). Unten am Hang dichter und größer. Nie gleich große Punkte wie ein Muster.
  Technik: Den Lichtrand pro Klumpen zeichnen, nie über einen Pfad aus überlappenden Kreisen, sonst entstehen Ringe („Blasen“).

## 6. Tiefe (Luftperspektive)
- Je weiter hinten, desto **heller, blasser, leicht bläulich/lila**, mit dünneren und helleren Konturen (`ST.haze`, `ST.ink(farbe, tiefe)`,
  `ST.range(..., { depth })`). Mehrere Bergketten hintereinander. Der Vordergrund ist am kräftigsten.

## 7. Figuren
- **Köpfe nie reinweiß und flach:** leichte Schattenseite passend zum Licht und Lichtrand zur Sonne (`ST.headShade`, in Karim und den Arbeitern eingebaut).
- **Hände:** richtige, einfache Cartoon-Hände (Handfläche + Finger + Daumen, Hautfarbe wie der Kopf, eine Außenkontur, schattiert).
  **Keine schwarzen „Gabel“-Hände mehr.** Karim: `hand2` (fist / open / point / thumb). Arbeiter: `wHand2` (Faust, Zeigefinger).
- Kleidung schattiert (Verlauf + `backLit` bei Gegenlicht).
- **Karims Gesicht bleibt neutral** (Mund bewegt sich mit der Stimme).
- **Nebenfiguren reagieren auf das, was passiert:** staunen (`face: 'wow'`), lächeln (`'smile'`), lachen (`'laugh'`),
  nicken (`nod: 1`), zeigen (`point: [x, y], pointHand: 'l'`), Blick (`look`). Reaktionen auf Wort-Zeiten legen (`S.wt(...)`).
  Nie alle gleich neutral. Pro Szene mindestens eine sichtbare Reaktion.
- Natürliche Posen: Hände greifen wirklich (siehe Logik), Sitzen mit `perch` (siehe unten).
- **Tiere** im gleichen Stil: echte Beine (hintere dunkler), Fell-Struktur, Schattierung, Lichtrand, Schatten am Boden (`llama2`).

## 8. Logik und Physik: vor JEDEM Rendern pro Szene prüfen (Pflicht)
1. **Worauf steht oder liegt jedes Objekt?** Nichts schwebt, außer es soll fliegen. Auch Dinge ganz hinten (ferne Mauer, Häuser,
   Tiere) stehen sichtbar auf Boden oder Gelände (Beispiel: Lama steht auf der Grasfläche der untersten Terrasse).
2. **Berühren Figuren das, worauf sie stehen, sitzen oder sich lehnen?** Sitzen heißt: Der Hintern liegt auf der Sitzfläche, die Beine
   hängen davon herunter oder stehen auf dem Boden. Sitzflächen als Block mit sichtbarer Oberseite zeichnen. Arbeiter-Pose
   `perch`: Ursprung = Sitzhöhe, Knie an der Vorderkante (`knee`), Füße am Boden (`drop` = Sitzhöhe bis Boden ÷ Skalierung),
   Hände auf den Knien.
3. **Was ist vorne, was hinten?** Werkzeug in der Hand, der Löffel steckt IM Topf (Stiel vor dem hinteren Rand, das untere Ende
   verschwindet im Inhalt), Seile laufen um Gegenstände herum. Alles in der richtigen Ebene.
4. **Passt die Größe zur Entfernung?** Was weiter weg ist, ist kleiner, steht aber trotzdem auf dem Boden. Faustregel: Größe ∝ (FußY − Horizont-Y).
5. **Hat jedes Objekt, das auf dem Boden steht, einen Schatten direkt darunter?**
- Frühere Fehler, die nie wieder vorkommen dürfen: eine ferne Mauer schwebt in der Luft (Ep03), Figuren sitzen in der Luft über dem Steinblock
  (Ep06 Szene 12), ein Löffel ist hinter dem Kessel gezeichnet, ein liegendes Lama schwebt über dem Boden.

## 9. Bildaufbau und Untertitel
- **Untertitel auf ca. 2/3 der Bildhöhe: y = 1260** (Mitte der Zeile, bei 1080×1920; `SUB_Y` in film.js, `\pos(540,1260)` in subs.py).
  Grund: Auf TikTok und Shorts verdecken Beschreibung und Buttons das **untere Fünftel (y > 1536)**. Max. 3 Wörter, eine Zeile,
  weiß mit Kontur, Schlüsselwörter gelb, ohne Kasten.
- **Keine Gesichter auf Untertitelhöhe** (Bildschirm-y ca. 1210–1310), weder in der Totale noch in der Nahaufnahme. Figuren so stellen,
  dass Köpfe darüber oder darunter liegen (siehe Beispielszene: Karim steht weiter hinten, die Bank steht weiter vorn).
- Wichtiges (Gesichter, Aktion) nicht ins untere Fünftel legen.
- **Nichts am Bildrand abschneiden:** Jede Figur und jedes Tier ist in jeder Kameraeinstellung (Totale UND Nahaufnahme) ganz im Bild
  oder ganz draußen. Bei Nahaufnahmen den sichtbaren Ausschnitt nachrechnen: x von fx − 540/z bis fx + 540/z.

## 10. Prüfablauf vor dem Rendern
1. Licht festlegen (`setLight`), dann zeichnen.
2. Standbilder der Szene rendern (Totale und jede Nahaufnahme), in voller Größe ansehen.
3. Abschnitte 1–9 Punkt für Punkt prüfen, besonders den Logik-Check (Abschnitt 8) und die Untertitel-Kollision (Abschnitt 9).
4. Erst dann das Video rendern. Ali bekommt bei Stiländerungen zuerst ein Vorher/Nachher-Bild.
