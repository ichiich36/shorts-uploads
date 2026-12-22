# Look v3 für den Bau-Kanal (22.12.2026)

Baukasten für alle 2D-Folgen: gleicher Inhalt, gleiche Stimme, deutlich reicheres Bild.

- `lib.js` (gebaut aus `lib_a, lib_c, lib_d, fig.txt, lib_b` mit `build.sh`): globales `L`. Im `index.html` nach `score.js`, `style.js`, `karim.js` laden.
  - `L.finish(ctx, {relief, bloom})` als letzter Schritt vor Titel und Untertitel: jede Kante fängt Licht von oben links, Lampen und Feuer strahlen in die Luft. Bei der Karte `{relief: 0.25, bloom: 0}`.
  - `L.moveCut(ctx, u, 'left|right|up|down|zoom', alt, neu)`: Übergang in 0,3 s mit Bewegungsunschärfe statt hartem Schnitt.
  - `L.tex`, `L.texFloor`, `L.wash`, `L.glow`, `L.rays`, `L.bank`, `L.motes`, Requisiten (`crate, barrel, logPile, brazier, banner, ding`), Arbeiter `L.worker`, Karim mit Gesten `L.K`, Schild `L.pill`.
- Alte Folge umrüsten: `python3 apply.py <Folgenordner>`. Nimmt `film_v1.js` (alter Film) und baut `film.js` neu aus `upgrade.js` + `driver.js` + `look.js` (Stimmung und Vordergrund je Szene) + `edits.py` (gezielte Änderungen). Beispiele: ep21, ep22, ep23.
- `shot.sh <Folgenordner> <bild.jpg> <Spalten> <Zeiten...>`: Standbilder als Übersicht. Die Folge braucht `engine/` und `out/`.

Regeln:
1. Jede Szene hat eine Lichtstimmung (`MOODS`: day, gold, dusk, fresh, storm, lamp). Nachbarszenen wechseln.
2. Innenräume: Wand und Boden mit `dim()` abdunkeln, Licht nur dort, wo Lampe, Feuer oder Fenster ist. Figuren erst danach zeichnen.
3. Immer nur ein Schild, oben an fester Stelle (y 335).
4. Unteres Drittel nie leer: Vordergrund mit Kisten, Steinen, Krügen, Gras.
5. Karim packt mit an (schiebt, formt, meißelt), wo die Szene es hergibt.
6. Keine flache Fläche ohne Material.
7. Karte: Küste sichtbar, Meer blaugrau, Ort an Land, auch am Ende der Kamerafahrt.
8. Keine Gesichter bei y 1210 bis 1310 (Untertitel).
