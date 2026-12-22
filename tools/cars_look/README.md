# 3D-Look für „How Cars Work“ (Pflicht ab 22.12.2026, Freigabe Ali)

Alles im Bild ist echtes 3D mit Textur, Licht, Schatten, Umgebung und Tiefenunschärfe. Nichts wird mehr flach auf Dunkelblau gezeichnet.
**Immer Vollbild (Ali, 22.12.2026):** Die Szene füllt 1080 × 1920, kein eckiger Rahmen. Kopfzeile, Badge und Untertitel liegen direkt auf dem Bild. Vorlage für jede neue Folge: `tools/cars_tpms_neu/`.

| Datei | Inhalt |
|---|---|
| `stage.js` | Renderer (Umgebungsverdeckung, Unschärfe, Leuchten, Farblook), Himmel, Studio-Licht, Materialien, `snowOn`, Geometrie-Helfer |
| `wheel.js` | `wheel({cut, sensor, brake, rim})`: Profil, Flankenschrift, Felge, Bremse; `cut` schneidet den Reifen auf, `deform()` macht ihn weich |
| `car.js` | `car({paint, snow, frost})`: Auto der Serie; `roll()`, `lights()`, `body` zum Nicken |
| `env.js` | `street({snow})`, `forestRoad()`, `workshop()`, `house`, `firs`, `bareTree`, `fence`, `snowfall` |
| `props.js` | `gauge`, `thermometer`, `lampBox`, `cockpit`, `doorSticker`, `roller`, `absRing`, `hose` |
| `overlay.js` | Beschriftung im Bild: `chip` (mit Linie zum Bauteil), `panel`, `lamp`, `ring`, `frame`; `raw()` zeichnet in echten Pixeln (geteiltes Bild) |
| `textures.py` | erzeugt `tex/` (selbst gerechnet, keine Lizenzen) |
| `render.mjs` | rendert Bilder; vorhandene Bilder werden übersprungen, ein Abbruch kostet also nichts |
| `demo/` | Prüfstände für jedes Bauteil |

## Einmal pro Container
```
pip install opencv-python-headless scipy numpy pillow
(cd tools/cars_look && npm install && python3 textures.py)
```

## Neue Folge
1. `cp -r tools/cars_tpms_neu tools/cars_<thema>`, darin Skript, Stimme und `align.py` wie im Handbuch. In `shots.js` den Pfad zu `timeline.json` anpassen.
2. `shots.js`: pro Sprechabschnitt ein Shot `{ build(), draw(q, t) }`, unten in `CUTS` mit Startzeit. Alles hängt an Wortzeiten `w('B', 'cold')`.
3. Fehlt ein Bauteil (Kolben, Lager, Pumpe …): in `props.js` oder eigener Datei hier bauen, damit es die nächste Folge auch hat.
4. Standbilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js /tmp/s 1,5,9.5` und ansehen, mindestens 2 pro Shot.
5. Alle Bilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js tools/cars_<thema>/frames 0:1912 4` im Hintergrund starten (4 Kerne: rund 20 bis 30 Minuten).
   Die Bildzahl ist `N_FRAMES` aus `render.py`, nicht einfach übernehmen. Erst bauen, wenn der Renderer „frames“ meldet.
6. `render.py`: Titel, Badges, Follow-Text. `sfx.py`: Effekte auf die Wortzeiten. Dann `python3 tools/build.py tools/cars_<thema> videos/<Datei>.mp4`.

## Vollbild
- `new Stage(1080, 1920)`, `new Overlay(1080, 1920)`, Kamera über `look()` mit `tallFov(fov, W, H)`: `fov` gilt für das Quadrat in der Bildmitte, oben und unten kommt Umgebung dazu.
- Beschriftungen liegen in einem Raster von 980 × 940 in der Bildmitte (y 442 bis 1478 im fertigen Bild). Dort verdecken weder Kopfzeile noch Untertitel (y 1520) noch die Knöpfe der Apps etwas. Das Bauteil, um das es geht, gehört ebenfalls dorthin.
- Oben und unten muss etwas zu sehen sein (Himmel, Bäume, Regal, Schränke, Boden). Auf jedem Standbild die Ränder prüfen: keine Lücken, keine leeren weißen Flächen, kein Durchblick hinter Kulissen.

## Regeln
- Jede Szene hat einen Ort (Straße, Werkstatt, Wald, Studio), Hauptlicht mit Schatten und einen Hintergrund. Kalt = blaues Licht, warm = oranges Licht.
- Höchstens 3 Beschriftungen gleichzeitig, nie auf dem Bauteil, um das es geht. Zeiger, Zahl und Text zeigen immer denselben Wert.
- Nahaufnahme, wenn ein Bauteil erklärt wird: nah heran, `blur` 5 bis 11, Linie vom Text zum Teil.
- `still: true`, wenn sich im Shot nichts bewegt, das Schatten wirft (spart ein Drittel der Zeit).
- Große helle Flächen in der Sonne (Manometer) mit `bloom: 0.22, threshold: 1.6`, sonst überstrahlen sie.
