# 3D-Look für „How Cars Work“ (Pflicht ab 22.12.2026, Freigabe Ali)

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.

Alles im Bild ist echtes 3D mit Textur, Licht, Schatten, Umgebung und Tiefenunschärfe. Nichts wird mehr flach auf Dunkelblau gezeichnet.
**Immer Vollbild (Ali, 22.12.2026):** Die Szene füllt 1080 × 1920, kein eckiger Rahmen. Kopfzeile, Badge und Untertitel liegen direkt auf dem Bild. Vorlage für jede neue Folge: `tools/cars_tpms_neu/`.

| Datei | Inhalt |
|---|---|
| `stage.js` | Renderer (Umgebungsverdeckung, Unschärfe, Leuchten, Farblook), Himmel, Studio-Licht, Materialien, `snowOn`, Geometrie-Helfer |
| `wheel.js` | `wheel({cut, sensor, brake, rim})`: Profil, Flankenschrift, Felge, Bremse; `cut` schneidet den Reifen auf, `deform()` macht ihn weich |
| `dummy.js` | **Crashtest-Dummy (Pflicht ab Teil 27, Ali 22.12.)**, eigene Figur, beweglich, siehe Abschnitt „Crashtest-Dummy“ |
| `dummy_kostueme.js` | Kostüme für den Dummy (Ali 23.12.): `armour`, `giant`, `flyer`, `nightowl`, siehe Abschnitt „Kostüme“ |
| `limo.js` | **Beispielauto seit 23.12.2026: Mittelklasse-Limousine ohne Marke.** `await loadLimo()`, dann `limo({paint, glass, snow, frost})`; gleiche Bedienung wie `suv.js`, dazu `blink(k)`, `steer(a)` |
| `suv.js` | altes Beispielauto, höchstens noch als anderes Auto im Hintergrund. `await loadSuv()`, dann `suv({paint, snow, frost})`; `roll()`, `lights()`, `brake()`, `xray(0..1)`, `parts[...]`, `body` zum Nicken |
| `motor.js` | **Aufgeschnittene Motoren für Close-ups** (aus dem Land-Cruiser-Film): `await loadMotor('neu')`, dann `motor('neu', {scale})`; `update()`, `glow()`, `orbit()` |
| `modell/` | `limo.py`, `suv.py`, `motoren.py` erzeugen die Modelle (`sdf.py`, `teile.py` = Baukasten, Kopie aus `tools/cars_compare`) |
| `car.js` | altes rotes Auto, nicht mehr verwenden |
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
uv venv -p 3.13 /opt/b && uv pip install -p /opt/b/bin/python bpy==5.3.1 pillow scikit-image scipy fast-simplification
(cd tools/cars_look/modell && /opt/b/bin/python limo.py && /opt/b/bin/python motoren.py neu && /opt/b/bin/python motoren.py alt)      # rund 3 min, nicht im Repo; suv.py nur, wenn das SUV gebraucht wird
```

## Neue Folge
1. `cp -r tools/cars_tpms_neu tools/cars_<thema>`, darin Skript, Stimme und `align.py` wie im Handbuch. In `shots.js` den Pfad zu `timeline.json` anpassen.
2. `shots.js`: pro Sprechabschnitt ein Shot `{ build(), draw(q, t) }`, unten in `CUTS` mit Startzeit. Alles hängt an Wortzeiten `w('B', 'cold')`.
3. Fehlt ein Bauteil (Kolben, Lager, Pumpe …): in `props.js` oder eigener Datei hier bauen, damit es die nächste Folge auch hat.
4. Standbilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js /tmp/s 1,5,9.5` und ansehen, mindestens 2 pro Shot.
5. Alle Bilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js tools/cars_<thema>/frames 0:1912 4` im Hintergrund starten (4 Kerne: rund 20 bis 30 Minuten).
   Die Bildzahl ist `N_FRAMES` aus `render.py`, nicht einfach übernehmen. Erst bauen, wenn der Renderer „frames“ meldet.
6. `render.py`: Titel, Badges, Follow-Text. `sfx.py`: Effekte auf die Wortzeiten. Dann `python3 tools/build.py tools/cars_<thema> videos/<Datei>.mp4`.

## Auto und Close-ups (Ali, 22.12.2026: „Die Close-ups müssen da vorkommen, und die Autos sollen auch so aufgebaut sein“)
- **Im Straßenverkehr immer die Limousine ohne Marke** (`limo.js`, Ali 23.12.: „nimm da ein besseres Auto, der SUV sieht nicht gut aus“), mehrere Autos in anderen Farben (`paint: [30, 92, 178]`). Nie Logo oder Markenname.
  Maße und Proportionen stammen von einem echten Mittelklasse-Auto. Kühlergrill, Lampen und Heck sind eigene Entwürfe, denn auch die Form eines Autogesichts kann geschützt sein, nicht nur das Logo. Nicht näher an ein echtes Modell heranbauen. Längs eingebauter Motor, Kardanwelle, Hinterradantrieb, Batterie im Kofferraum: in `xray()` und im Text beachten.
- **Straße:** `street({ snow: 0, lit: 0 })` hat seit 23.12. Gras, Laub, Büsche, Dachschindeln, Fensterläden, Markierung, Risse, Gullydeckel. Kamera so setzen, dass man davon etwas sieht. Prüfstand: `demo/limo_szenen.js`.
- **Jede Folge hat mindestens 2 Close-ups** in der Machart des Land-Cruiser-Films: Bauteil groß und aufgeschnitten, rote Schnittflächen, alles bewegt sich richtig, das gerade genannte Teil leuchtet orange (`glow`), Linie vom Schild zum Teil. Geht es nicht um den Motor, das passende Bauteil genauso bauen (Reifen: `wheel({cut})`).
- **Übergang vom Auto zum Bauteil:** `c.xray(k)` blendet Lack und Innenraum weg, Motor, Federbeine und Antrieb bleiben stehen. Danach in den Close-up schneiden.
- Motor: `e.update(winkel, { t, gas, turbo, spray, carb })`, Kurbelwinkel rund 7 rad pro Sekunde, Einspritzung in Zeitlupe mit 1,5. `glow`-Namen: crank rod piston ring cam camA camB push rocker vin vex spring gear chain vvt inj. `e.at(x, y, z)` gibt den Weltpunkt für Schild und Schärfe.
- Kamera: `look(...orbit(e, x, y, z, azimut, höhe, abstand))`, alles in Motor-Metern, die Werte gelten also bei jedem `scale`. Gute Werte (Prüfstand `demo/motor.js`): ganzer Motor `0, .15, 0, 72, 12, 1.05`; Nockenwellen `.05, .31, 0, 62, 20, .50`; Ventile `.096, .25, .01, 80, 12, .34`; Turbo `0, .19, .20, 80, 10, .42`; Brennraum `.048, .205, 0, 84, 5, .28`. Alter Motor: Stoßstangen `.16, .30, .02, 60, 12, .62`; Vergaser `.012, .51, -.165, 90, 9, .40`.

## Crashtest-Dummy (Ali, 22.12.2026: „Füge für beide Auto-Channels so Dummies ein, die zum Beispiel für Unfalltests benutzt werden“)
In **jeder Folge** spielt der Dummy mit: Fährt das Auto oder sieht man in den Innenraum, sitzt einer am Steuer. Dazu mindestens eine Szene, in der einer neben dem Auto oder Bauteil etwas tut (zeigt, kniet am Reifen, beugt sich über den Motor, geht ins Bild). Er macht vor, worum es im Satz geht, und verdeckt das Bauteil nicht. Reine Bauteil-Close-ups bleiben ohne Figur. Eigene Figur, keine fremde nachbauen.
```js
import { dummy } from '/tools/cars_look/dummy.js'; import { loadLimo, limo, LIMO } from '/tools/cars_look/limo.js';
await loadLimo(); const c = limo({ glass: 0.22 });                       // hellere Scheiben, sonst sieht man ihn kaum
const d = dummy({ label: '01', scale: 0.82 }); c.body.add(d.group);     // in der Limousine immer 0.82 und an c.body (SUV: 0.9)
c.steer(a); d.drive(t, { ...LIMO.SEAT.driver, steer: a });               // Lenkrad und Hände drehen gemeinsam, a > 0 = links
p.sit(t, { ...LIMO.SEAT.passenger, look: [x, y, z] });                   // Beifahrer, Kopf schaut zu einem Punkt
w.point(t, { at: [2.75, 0, 1.35], yaw: 3.35, target: [1.4, .62, .95], arm: 'L', k });   // k 0..1 hebt den Arm
w.kneel(t, { at: [1.35, 0, 1.72], yaw: Math.PI / 2, target: [1.35, .42, .98] });        // am Vorderrad
w.bend(t, { at, yaw, target, k });  w.stand(t, { at, yaw, look });  w.walk(meter, { at, yaw });  // gehen: at wandert mit meter mit
w.pose({ hip, yaw, lean, bend, twist, look, hands: { R, L }, feet: { R, L } });          // alles frei
w.hold('R', werkzeug);                                // Gegenstand in die Hand, y-Achse läuft durch die Faust, dazu curl 0.8
```
Die Figur schaut nach +x, rechts ist +z, `yaw` dreht um y. Nur von den Argumenten abhängig, kein Zufall, also in jeder Reihenfolge renderbar. Punkte gelten im Raum des Elternobjekts. Prüfstände: `demo/dummy.js` (alle Posen), `demo/dummy_auto.js` (SUV, Straße, Werkstatt), `demo/dummy_clip.js` (Bewegung).

### Kostüme (Ali, 23.12.2026: „die sehen super aus, kannst die einbauen“)
```js
import { armour, giant, flyer, nightowl } from '/tools/cars_look/dummy_kostueme.js';   // gleiche Bedienung wie dummy()
const h = flyer({ scale: 0.82 }); h.time = t; h.wind = 0.6; h.fly(t, { at: [0, 2.2, 0], yaw: 0, pitch: 0.2 });   // Umhang: time und wind vor jeder Pose setzen
h.capeOn(false);                                       // im Auto den Umhang abnehmen
```
- **Normaler gelber Dummy** (`dummy`) = Fahrer und Helfer, er kommt in jeder Folge vor und trägt die Erklärung.
- **Dazu pro Folge höchstens ein Kostüm**, abwechselnd: `armour` (rot-goldene Rüstung), `flyer` (blauer Anzug, roter Umhang), `nightowl` (Eule, bernsteinfarbene Augen, gut für Licht- und Nachtthemen). Er macht etwas, das zum Satz passt.
- `giant` (grün, 2,55 m) ist der Gag: passt in kein Auto, also immer draußen, zum Beispiel hebt er das Auto an oder drückt es in die Federn. Höchstens jede dritte Folge.
- Eigene Entwürfe. Keine Namen, Zeichen oder Farbmuster geschützter Figuren einbauen, auch nicht in Titel, Text oder Hashtags.
- Die Kostüme sind auch für Flugzeuge und Vergleiche gedacht. Prüfstände: `demo/dummy_muster.js`, `demo/dummy_muster2.js`.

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
