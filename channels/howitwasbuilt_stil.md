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

## 11. Bewegung (Ali 10.12.2026, Pflicht für jedes Video)
Code: `tools/howitwasbuilt/stil-v2/bewegung/` (`rig.js` = Skelett, IK, Laufzyklus, Hände, Easing; `clips.js` = Muster). Testclips und
Kontaktbögen: Projektordner `bau-kanal/bewegung-test/`.

**Laufen**
1. Echter Laufzyklus mit 4 Hauptposen pro Schritt: **Kontakt** (Ferse setzt auf, Zehen hoch), **Tiefpunkt** (Knie gebeugt, Gewicht drauf,
   Körper am tiefsten), **Durchgang** (das freie Bein schwingt vorbei), **Hochpunkt** (Körper am höchsten, hinterer Fuß rollt über die Zehen ab).
2. Der Körper geht bei jedem Schritt leicht auf und ab (`RIG.walk`: ca. ±7 px, am tiefsten kurz nach dem Kontakt).
3. Arme schwingen gegengleich: rechtes Bein vorn = linker Arm vorn. Unterarm etwas mehr gebeugt beim Vorschwingen, leicht verzögert.
4. **Keine rutschenden Füße:** Solange ein Fuß den Boden berührt, bleibt er exakt an derselben Stelle (Ferse beim Aufsetzen,
   Zehen beim Abrollen als Drehpunkt). Die Figur bewegt sich genau so weit, wie die Schritte lang sind (Tempo = Schrittlänge ÷ Schrittdauer).
   Prüfen: Fußposition über die Standphase darf sich um 0 px ändern (siehe Prüfskript unten).
5. Ein Schritt dauert etwa **0,5 s** (Doppelschritt 1 s), außer die Figur rennt oder schleicht. Standphase 60 %, Schwungphase 40 %.

**Bewegung allgemein**
6. Nichts bewegt sich linear: jede Bewegung beschleunigt langsam und bremst langsam ab (`E.inOut`). Schläge beschleunigen bis zum
   Treffer (`E.in`), Rückprall und Ausklingen bremsen ab (`E.out`).
7. **Ausholen** vor großen Bewegungen: vor einem Hammerschlag geht der Arm erst zurück und hoch (Körper lehnt nach hinten), vor einem Sprung
   geht die Figur erst in die Knie, vor dem Aufheben beugt sie die Knie.
8. **Nachschwingen:** Kleidung (Saum), Kopf, Haare und Werkzeuge folgen leicht verzögert (Saum = Differenz aus Neigung jetzt und vor 0,1 s).
9. Bewegungen laufen in **Bögen**: Handwege als Winkel + Radius um die Schulter interpolieren (nicht x/y linear). Winkel so wählen, dass der
   Weg über die richtige Seite geht (Unterschied < 180°, sonst läuft der Arm hinten herum).
10. Stehende und sitzende Figuren sind nie eingefroren: Atmen (Brustkorb ±1 %), alle ~3 s blinzeln, langsame Gewichtsverlagerung (`RIG.idle`).

**Hände und Arme**
11. EINE feste Handform für alle Figuren: Cartoon-Hand mit 3 Fingern + Daumen (4 Finger), weiß wie der Kopf, eine Außenkontur, in jedem
    Frame gleich groß (`RIG.hand`).
12. Fester Satz Handposen: `relaxed` (locker), `fist` (Faust), `point` (zeigen), `grip` (greifen), `open` (offene Hand), `wave` (winken).
    Keine Zwischenformen. Gewechselt wird nur zwischen diesen Posen.
13. **Greifen heißt greifen:** Die Finger schließen sich um den Griff (Handfläche hinter, Finger vor dem Griff). Der Gegenstand hängt
    fest im Hand-Rahmen (`held` + `GRIP` + fester Winkel `BETA`) und bewegt sich exakt mit. Vor dem Greifen liegt er sichtbar auf etwas
    (z. B. Hammer lehnt am Stein), und die Hand fährt genau zu seinem Griffpunkt. Hand und Gegenstand lösen sich nie und gehen nie
    durcheinander hindurch. Der Gegenstand wird an die TATSÄCHLICHE Handposition aus der IK gehängt, nicht an das Ziel.
14. Arme und Beine haben immer dieselbe Länge (feste Knochen `RIG.B`), werden nie gestreckt oder gestaucht. Ellbogen knicken nur nach hinten,
    Knie nur nach vorn.
15. Figuren bestehen aus einem einfachen **Skelett mit festen Knochenlängen**. Hände und Füße werden an ihr Ziel gesetzt (Griff, Boden),
    Ellbogen und Knie folgen automatisch per 2-Knochen-IK (`RIG.ik`). Ziel außer Reichweite → Pose anpassen, bis die IK es erreicht.

**Prüfen vor dem Rendern (Bewegung)**
- Für jede Bewegung einen **Kontaktbogen** anschauen: jedes 2. Frame nebeneinander, mit Frame-Nummer und Zeit (bei Laufszenen rote
  Hilfslinien am Boden, um rutschende Füße zu sehen).
- Treffer (Hammer auf Stein) liegen genau auf einem Frame, und in diesem Frame berührt das Werkzeug die Oberfläche sichtbar.
- Rechnerisch prüfen: Fußrutschen = 0 px, IK-Fehlstand = 0 px (Beispiel in `bewegung/README.md`).
