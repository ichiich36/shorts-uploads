# 3D-Look für „How Cars Work“ (Pflicht ab 22.12.2026, Freigabe Ali)

> Qualität, Maßstab und Abwechslung: `channels/agenten/QUALITAET.md` Punkt 9 bis 11 (Pflicht).

Alles im Bild ist echtes 3D mit Textur, Licht, Schatten, Umgebung und Tiefenunschärfe. Nichts wird mehr flach auf Dunkelblau gezeichnet.
**Immer Vollbild (Ali, 22.12.2026):** Die Szene füllt 1080 × 1920, kein eckiger Rahmen. Kopfzeile, Badge und Untertitel liegen direkt auf dem Bild. Vorlage für jede neue Folge: `tools/cars_wintertires/` (lädt seit 23.12. die Limousine).

| Datei | Inhalt |
|---|---|
| `stage.js` | Renderer (Umgebungsverdeckung, Unschärfe, Leuchten, Farblook), Himmel, Studio-Licht, Materialien, `snowOn`, Geometrie-Helfer |
| `wheel.js` | `wheel({cut, sensor, brake, rim})`: Profil, Flankenschrift, Felge, Bremse; `cut` schneidet den Reifen auf, `deform()` macht ihn weich |
| `dummy.js` | **Crashtest-Dummy (Pflicht ab Teil 27, Ali 22.12.)**, eigene Figur, beweglich, siehe Abschnitt „Crashtest-Dummy“ |
| `dummy_kostueme.js` | Kostüme für den Dummy (Ali 23.12.): `armour`, `giant`, `flyer`, `nightowl`, siehe Abschnitt „Kostüme“ |
| `sportlimo.js` | **Beispielauto ab Teil 28: sportliche Limousine, Seitenlinie und Proportionen nach Alis Bild einer E-Klasse (Ali 23.12.: „nimm einfach die E-Klasse und kopiere es so gut wie möglich“), ohne Stern, Namen und Logo; Front und Heck eigene Entwürfe.** `await loadSport()`, dann `sport({paint, glass, snow, frost})`; Bedienung, Sitze und Technik wie `limo.js`, also nur Import und Namen tauschen (`SPORT.SEAT`). `c.screen(cockpitScreen)` füllt das Display. Farben: Standard ist Schwarz matt (`BLACK`, `satin: 1`), Dunkelblau mit `{ paint: BLUE, satin: 0, flake: 1 }`, Candy-Rot mit `{ paint: CANDY, satin: 0, flake: 1 }`, sonst `paint: [r,g,b]`; in dunklen Szenen Rot oder eine helle Farbe nehmen. `flake: 0..1` = Metallic, `seats` und `lining` = Leder und Himmel (Standard Creme) |
| `x5m.js` | **Hauptauto ab der Folge nach Teil 28 (Ali 24.12.: „ändere es leicht“, damit es kein 1-zu-1-Nachbau ist): sandfarbenes SUV in den Maßen eines X5 M von 2015, aber mit eigenem Grill ohne Nieren, eigener Lichtform vorn und hinten, Flaps, Diffusor, breiteren Radläufen und Y-Felgen, ohne Emblem, Namen und Schriftzug. Nieren, runde Lichtringe und L-Rücklichter nicht wieder einbauen.** `await loadX5M()`, `x5m({glass: 0.32})`, Sitze `XM.SEAT` (15,5 cm höher als `limo.js`), Bedienung wie `limo.js`, Cockpit mit `c.screen(cockpitScreen)`. Farbe Standard Sand (Ali 24.12.; Schwarz glanz geht mit `{paint: [9, 10, 12], gloss: 1}`). **Rücklicht nach Alis Screenshot (seine Wahl 24.12.), Scheinwerfer flach und kantig mit liegendem Y als Tagfahrlicht (sein Wunsch), Blinker außen klar, leuchtet mit `c.blink(k)`**, Felgen Standard `ypaar`/`glanz`, dazu schwarze Vielspeiche `{style: 'turbine', finish: 'schwarz'}`. Einmal pro Container bauen: `(cd tools/cars_look/modell && /opt/b/bin/python x5m.py)`, rund 3 min. Prüfstände `demo/x5m.js` (Studio), `demo/x5m_kueste.js`. Nie „BMW“ oder „X5“ in Video, Titel oder Text |
| `x5m({ ev: true })` | **Elektro-Ausführung vom Hauptauto (Ali 24.12.: „Falls es um Thema Elektro Auto geht, einfach die auspuffe und grill anpassen“), für alle E-Auto-Folgen.** Geschlossene Blende statt Grilllamellen, Diffusor ohne Endrohre, kein Tank und kein Motor; mit `c.xray(1)` sieht man Akku (`_evakku`), zwei Motoren (`_evmotorv`, `_evmotorh`) und Hochvoltkabel (`_evkabel`). Prüfstand `demo/x5m.js` Bild 20 bis 23. |
| `xc.js` | **Zweites Auto (Ali 24.12.: „du brauchst manchmal ein 2tes Auto um Sachen besser darzustellen“), dunkelblau, damit man es sofort vom sandfarbenen Hauptauto unterscheidet.** Großes SUV mit drei Fensterreihen, Form nach seinen Bildern, Grill (versetzte Querstege), Scheinwerfer (zwei Lichtlinien, drei Linsen) und Rücklicht (Lichtband über die ganze Breite) eigene Entwürfe, weil ein 1-zu-1-Nachbau rechtlich riskant ist (Ali: „Ja“, danach freigegeben: „Es passt alles“). Nicht zum Vorbild zurückbauen, kein Emblem, kein Name. `await loadXC()`, `xc({glass: 0.32})`, Sitze `XC.SEAT`, Bedienung wie `limo.js`, Felge `doppel7`. Bauen: `modell/xc.py` (rund 2,5 min). Prüfstände `demo/xc.js` (Studio), `demo/xc_kueste.js` (Straße, 5 beide Autos zusammen). Eigenes Kennzeichen HCW 052 (`kennzeichen` in `XC`). Bekannt: Rand der Heckscheibe unten außen in extremer Nahaufnahme leicht ausgefranst. |
| `eklasse.js`, `x5.js` | **Weitere Autos nach Maßblatt: E-Klasse bleibt als zweites Auto gespeichert, der X5 von 2018 ist durch `x5m.js` ersetzt (Ali fand Nieren, Scheinwerfer und Rücklicht nicht gut).** Mercedes E-Klasse 2020 und BMW X5 2018, nach den Maßblättern in Seite, vorn, hinten und oben gebaut, ohne Stern, Emblem, Namen und Schriftzug. `await loadE()`, `eklasse({glass: 0.22})`, Sitze `E.SEAT`; `await loadX5()`, `x5({glass: 0.22})`, Sitze `X5.SEAT` (17,5 cm höher). Gleiche Bedienung wie `limo.js`, Cockpit mit `c.screen(cockpitScreen)` aus `sportlimo.js`. Prüfstände `demo/hauptauto.js` (Studio, 0 bis 9 E-Klasse, 10 bis 19 X5), `demo/hauptauto_kueste.js` |
| `felgen.js`, `loadET/eTuning`, `loadXT/xTuning` | **Tuning-Ausführung beider Autos (Ali 24.12.: „bisschen tunen, Carbonteile, höchste Modelle, kleiner Ducktail, Kotflügelverbreiterung fließend und nicht viel, Räder sehr wichtig“).** Vorbilder E 63 und X5 M (Maßblatt X5 M 2019, Fotos), ohne Embleme und Namen. `eTuning({glass: 0.32, style: 'kreuz', finish: 'cut', caliper: 0xd9a514})`, `xTuning({...})`, Sitze `ET.SEAT`, `XT.SEAT`. Felgen (`style`): `y`, `kreuz`, `klinge`, `mono`, `doppel`, `turbine`; Farben (`finish`): `cut` (schwarz, Front poliert), `schwarz`, `silber`, `grau`, `bronze`. Bauen: `eklasse.py --tuning`, `x5.py --tuning` (zusammen rund 2,5 min). Material `carbon` in `suv.js` (Köpergewebe aus der Position, braucht keine uv). Prüfstände `demo/felgen.js`, `demo/tuning.js`, `demo/tuning_kueste.js` |
| `kueste.js` | **Strandpromenade im Abendlicht:** `coastLight(S, s)`, `s.add(coast())`; Palmen (`palm(h, seed)`), Mauer, Strand, Meer, Skyline. Kamera auf der Seite z > 0. Ein Ort von vielen, nicht jede Folge |
| `limo.js` | Limousine der Teile 25 bis 27, ab Teil 28 nur noch als anderes Auto im Verkehr. `await loadLimo()`, dann `limo({paint, glass, snow, frost})`; gleiche Bedienung wie `suv.js`, dazu `blink(k)`, `steer(a)` |
| `suv.js` | altes Beispielauto, höchstens noch als anderes Auto im Hintergrund. `await loadSuv()`, dann `suv({paint, snow, frost})`; `roll()`, `lights()`, `brake()`, `xray(0..1)`, `parts[...]`, `body` zum Nicken |
| `nacht.js` | **Nacht und Schneefahrbahn:** `night()`, `roadSnow()`, `headlights()`, `beam()`, `exhaust()`, siehe „Nacht, Schnee, Panne“ |
| `klima.js` | **Klima und Beschlag (Teil 27):** `fogGlass(c).set({fog, clear, wipe, smile})` beschlagene Scheiben, Freiblasen, Wischspur, Finger-Smiley; `hvac()` Klimakasten aufgeschnitten (Gebläse, Verdampfer, Wärmetauscher, Ablauf) mit `update(t,{fan,cold,hot,drip})` und `glow('coil'|'core')`; `breath()` Atemwolken |
| `scheinwerfer.js` | **Scheinwerfer (Teil 28):** `agedLens(c).set({age, clean, edge, lit, back})` vergilbte Lampen am Auto, `lensCut()` Streuscheibe aufgeschnitten (Schutzlack, UV-Strahlen, Molekülketten), `lampCut()` Projektor-Scheinwerfer aufgeschnitten, `glassLamp()` mit `smash()`, `polisher()`, `hammer()`, `sprayBottle()`, `crate()`, `bucket()`, `newLampBox()`; für `kueste.js`: `noon()`, `nightCoast()`, `landSide()` (Häuser und Hügel gegenüber), `nightLights(c).set(power, yellow)` |
| `berghuette.js` | **Berghütte am Frostmorgen und Passstraße (Teil 29):** `alpenLight(S, s, {dir, half, target, k})`, `peaks()` Berge, `hut({walks, z, stop, bare, trees})` Hof mit Hütte, Tannen, Spuren (`userData.update(t)` für Rauch), `passRoad()`, `snowman(scale)` mit `userData.grow(0..1)`, `scraper()`, `keyFob()`, `plume()` Rauch oder Abgas. Prüfstand `demo/huette.js` |
| `zylinder.js` | **Zylinder von innen (Teil 29):** `cylinderCut()` mit `update(t, {piston, spray, wash, heat})`: Ölfilm (gold), Benzintropfen (türkis), Kolbenringe; `oilWays(motor)` mit `update(t, pump, bearings, cams)`: Öl läuft durch `motor('neu')` |
| `herbst.js` | **Nasse Herbststraße (Teil 30):** `autumnLight(S, s, {half, target, k, env})`, `herbst({light, standAt})` Straße mit Pfützen, Ahornbäumen, Mauer, Kürbisstand, Zebrastreifen und Ampel (`userData.signal('red'/'amber'/'green')`), `pumpkin(R, seed, mark)`, `leafFall()`, `spray()` Gischt am Rad, `contact()` weicher Schatten unter dem Auto. Prüfstand `demo/herbst.js` |
| `bremse.js` | **Bremsen-Bauteile (Teil 30):** `absBlock()` mit `update(t, {cycle})`, `discRig()` Scheibe mit aufgeschnittenem Sattel (`update({ang, dtv, heat, tilt, nut, nutGlow})`), `dialGauge()` Messuhr, `wheelWrench()`, `footwell()` mit Pedalen (`update` gibt den Punkt für die Sohle zurück, `userData.console` ausblenden, wenn die Kamera von der Mitte kommt), `hairScene()`, `garage(workshop())` geschlossene Werkstatt im Abendrot. Prüfstand `demo/bremse.js` |
| `parkhaus.js` | **Parkhaus-Deck im Morgenregen (Teil 27):** `parkhaus()` + `parkLight(S, s)`, offene Seite mit Brüstung bei x = 3,4, Regen, Stadt; nicht in der nächsten Folge wieder als Kulisse nehmen |
| `panne.js` | **Pannen-Werkzeug:** Wagenheber, Radkreuz, Kiste, Warndreieck, Laterne, Taschenlampe, Radmutter, Schraube im Reifen, Warnung im Cockpit |
| `motor.js` | **Aufgeschnittene Motoren für Close-ups** (aus dem Land-Cruiser-Film): `await loadMotor('neu')`, dann `motor('neu', {scale})`; `update()`, `glow()`, `orbit()` |
| `modell/` | `sportlimo.py`, `limo.py`, `suv.py`, `motoren.py` erzeugen die Modelle (`sdf.py`, `teile.py` = Baukasten, Kopie aus `tools/cars_compare`) |
| `modell/karosse.py`, `modell/zeichnung.py` | Baukasten für **Autos nach Zeichnung**: `zeichnung.py` legt ein Meterraster über ein Maßblatt, die abgelesenen Linien gehen in `Karosse(...)` (`eklasse.py`, `x5m.py` als Vorlage). Danach Seite, vorn und hinten mit der Zeichnung überlagern. Zeichnungen und fremde 3D-Modelle sind nur zum Messen und Ansehen da, nie im Repo oder Video. Bauen: `(cd tools/cars_look/modell && /opt/b/bin/python eklasse.py && /opt/b/bin/python x5.py)`, je rund 3 min |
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
(cd tools/cars_look/modell && /opt/b/bin/python sportlimo.py && /opt/b/bin/python limo.py && /opt/b/bin/python motoren.py neu && /opt/b/bin/python motoren.py alt)      # rund 5 min, nicht im Repo; suv.py nur, wenn das SUV gebraucht wird
```

## Neue Folge
1. `cp -r tools/cars_wintertires tools/cars_<thema>`, darin Skript, Stimme und `align.py` wie im Handbuch. In `shots.js` den Pfad zu `timeline.json` anpassen.
2. `shots.js`: pro Sprechabschnitt ein Shot `{ build(), draw(q, t) }`, unten in `CUTS` mit Startzeit. Alles hängt an Wortzeiten `w('B', 'cold')`.
3. Fehlt ein Bauteil (Kolben, Lager, Pumpe …): in `props.js` oder eigener Datei hier bauen, damit es die nächste Folge auch hat.
4. Standbilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js /tmp/s 1,5,9.5` und ansehen, mindestens 2 pro Shot.
5. Alle Bilder: `node tools/cars_look/render.mjs tools/cars_<thema>/shots.js tools/cars_<thema>/frames 0:1912 4` im Hintergrund starten (4 Kerne: rund 20 bis 30 Minuten).
   Die Bildzahl ist `N_FRAMES` aus `render.py`, nicht einfach übernehmen. Erst bauen, wenn der Renderer „frames“ meldet.
6. `render.py`: Titel, Badges, Follow-Text. `sfx.py`: Effekte auf die Wortzeiten. Dann `python3 tools/build.py tools/cars_<thema> videos/<Datei>.mp4`.

## Auto und Close-ups (Ali, 22.12.2026: „Die Close-ups müssen da vorkommen, und die Autos sollen auch so aufgebaut sein“)
- **Im Straßenverkehr immer die sportliche Limousine ohne Marke** (`sportlimo.js`, ab Teil 28), mehrere Autos in anderen Farben (`paint: [30, 92, 178]`). Nie Logo oder Markenname.
  Maße und Proportionen stammen von einem echten Mittelklasse-Auto. Die Seitenlinie folgt seit 23.12. auf Alis Wunsch einer E-Klasse (breite schwarze B-Säule, Steg in der hinteren Scheibe, breite C-Säule, kurzer, nach hinten abfallender Kofferraum mit runder Kante). Kühlergrill, Lampen und Heck bleiben eigene Entwürfe, denn auch die Form eines Autogesichts kann geschützt sein, nicht nur das Logo; das Heck gefällt Ali, nicht ändern. Alis Datei vom 23.12. (Originalmodell aus dem Spiel, von Fremden auf Sketchfab hochgeladen) war nur Ansichtsmaterial und kommt nie ins Repo oder in ein Video. „Schafter“ und „GTA“ nie im Video, Titel oder Text nennen. Prüfstand: `demo/sportlimo.js` (Studio), `demo/sportlimo_kueste.js`. Für Farbe: `rim`, `paint` und `style` gehen an Lack und Felgen. Längs eingebauter Motor, Kardanwelle, Hinterradantrieb, Batterie im Kofferraum: in `xray()` und im Text beachten.
- **Straße:** `street({ snow: 0, lit: 0 })` hat seit 23.12. Gras, Laub, Büsche, Dachschindeln, Fensterläden, Markierung, Risse, Gullydeckel. Kamera so setzen, dass man davon etwas sieht. Prüfstand: `demo/limo_szenen.js`.
- **Jede Folge hat mindestens 2 Close-ups** in der Machart des Land-Cruiser-Films: Bauteil groß und aufgeschnitten, rote Schnittflächen, alles bewegt sich richtig, das gerade genannte Teil leuchtet orange (`glow`), Linie vom Schild zum Teil. Geht es nicht um den Motor, das passende Bauteil genauso bauen (Reifen: `wheel({cut})`).
- **Übergang vom Auto zum Bauteil:** `c.xray(k)` blendet Lack und Innenraum weg, Motor, Federbeine und Antrieb bleiben stehen. Danach in den Close-up schneiden.
- Motor: `e.update(winkel, { t, gas, turbo, spray, carb })`, Kurbelwinkel rund 7 rad pro Sekunde, Einspritzung in Zeitlupe mit 1,5. `glow`-Namen: crank rod piston ring cam camA camB push rocker vin vex spring gear chain vvt inj. `e.at(x, y, z)` gibt den Weltpunkt für Schild und Schärfe.
- Kamera: `look(...orbit(e, x, y, z, azimut, höhe, abstand))`, alles in Motor-Metern, die Werte gelten also bei jedem `scale`. Gute Werte (Prüfstand `demo/motor.js`): ganzer Motor `0, .15, 0, 72, 12, 1.05`; Nockenwellen `.05, .31, 0, 62, 20, .50`; Ventile `.096, .25, .01, 80, 12, .34`; Turbo `0, .19, .20, 80, 10, .42`; Brennraum `.048, .205, 0, 84, 5, .28`. Alter Motor: Stoßstangen `.16, .30, .02, 60, 12, .62`; Vergaser `.012, .51, -.165, 90, 9, .40`.

## Nacht, Schnee, Panne (aus dem Handbuch-Test vom 23.12.2026, Prüfstand `demo/nacht.js`)
```js
import { night, roadSnow, headlights, exhaust, beam } from '/tools/cars_look/nacht.js'; import { jack, wrench, lantern, flatScreen, screwIn } from '/tools/cars_look/panne.js';
night(S, s); s.add(forestRoad());                      // Mond, Sterne, Dunst, Mondlicht. render(): exposure 1.25, bloom 0.45, threshold 1.3, vignette 0.32
const road = roadSnow({ z: 1.9, walks: [[-2.6, 3.1, -11, 3.3]], bare: [1.45, 2.88, 0.62, 0.46] }); s.add(road.group);   // Spurrinnen, Fußspuren, zertretene Stelle; road.h(x, z) = Schneehöhe
const l = headlights(c); l.on(1); l.blink(1); exhaust(c);   // echtes Licht auf der Straße; c.lights() allein lässt nur die Lampen glühen
c.flat(0, 1, 0.012); screwIn(c, 0);                     // platter Reifen: 0 vorn rechts, 1 vorn links, 2 hinten rechts, 3 hinten links; Karosserie neigt sich mit. Danach kein c.roll()
c.screen(flatScreen);                                   // Bildschirm im Auto, eigene Anzeige: c.screen((g, w, h) => …)
const fl = snowfall(1500, [18, 7, 14], 0.026, 0.55, 0xa9bddc);   // nachts dunklere Flocken, sie nehmen kein Licht an
```
- Nachts immer 2 bis 3 warme Lichtquellen in der Szene (Laterne, Taschenlampe, Scheinwerfer), sonst wird das Auto schwarz. Leselampe im Auto: `PointLight` an `c.body`, Stärke 0.9.
- Kamera im Innenraum: Dachschnee ausblenden, `c.body.children.forEach(m => { if (m.name === 'snow') m.visible = false; })`.
- Platter Reifen nicht mit `sipes: 1` zusammen, und die Stelle davor mit `bare` freitreten, sonst verdeckt der Schnee ihn.
- `kneel()` nimmt `hands: { R: { p }, L: { p } }`, wenn beide Hände ein Werkzeug halten sollen.
- Steht die Kamera im Wald (z über 5), `forestRoad({ open: true })`, sonst hängen Äste vor dem Bild.
- Vorschaubild statt Video: Prüfstand kopieren, `render.mjs … 0,1,2,3 4`, dann `ffmpeg -pattern_type glob -i 'ordner/*.jpg' -vf "tile=2x2:padding=16:color=white" -frames:v 1 bild.jpg`. Die Pflicht zu aufgeschnittenen Close-ups gilt nur für Folgen.

## Crashtest-Dummy (Ali, 22.12.2026: „Füge für beide Auto-Channels so Dummies ein, die zum Beispiel für Unfalltests benutzt werden“)
In **jeder Folge** spielt der Dummy mit: Fährt das Auto oder sieht man in den Innenraum, sitzt einer am Steuer. Dazu mindestens eine Szene, in der einer neben dem Auto oder Bauteil etwas tut (zeigt, kniet am Reifen, beugt sich über den Motor, geht ins Bild). Er macht vor, worum es im Satz geht, und verdeckt das Bauteil nicht. Reine Bauteil-Close-ups bleiben ohne Figur. Eigene Figur, keine fremde nachbauen.
```js
import { dummy } from '/tools/cars_look/dummy.js'; import { loadSport, sport, SPORT } from '/tools/cars_look/sportlimo.js';
await loadSport(); const c = sport({ glass: 0.22 });                       // hellere Scheiben, sonst sieht man ihn kaum
const d = dummy({ label: '01', scale: 0.82 }); c.body.add(d.group);     // in der Limousine immer 0.82 und an c.body (SUV: 0.9)
c.steer(a); d.drive(t, { ...SPORT.SEAT.driver, steer: a });               // Lenkrad und Hände drehen gemeinsam, a > 0 = links
p.sit(t, { ...SPORT.SEAT.passenger, look: [x, y, z] });                   // Beifahrer, Kopf schaut zu einem Punkt
w.point(t, { at: [2.75, 0, 1.35], yaw: 3.35, target: [1.4, .62, .95], arm: 'L', k });   // k 0..1 hebt den Arm
w.kneel(t, { at: [1.35, 0, 1.72], yaw: Math.PI / 2, target: [1.35, .42, .98] });        // am Vorderrad
w.bend(t, { at, yaw, target, k });  w.stand(t, { at, yaw, look });  w.walk(meter, { at, yaw });  // gehen: at wandert mit meter mit
w.pose({ hip, yaw, lean, bend, twist, look, hands: { R, L }, feet: { R, L } });          // alles frei
w.hold('R', werkzeug);                                // Gegenstand in die Hand, y-Achse läuft durch die Faust, dazu curl 0.8
```
Die Figur schaut nach +x, rechts ist +z, `yaw` dreht um y. Nur von den Argumenten abhängig, kein Zufall, also in jeder Reihenfolge renderbar. Punkte gelten im Raum des Elternobjekts. Prüfstände: `demo/dummy.js` (alle Posen), `demo/limo_szenen.js` (Limousine, Straße), `demo/dummy_clip.js` (Bewegung).

### Kostüme (Ali, 23.12.2026: „die sehen super aus, kannst die einbauen“)
```js
import { armour, giant, flyer, nightowl } from '/tools/cars_look/dummy_kostueme.js';   // gleiche Bedienung wie dummy()
const h = flyer({ scale: 0.82 }); h.time = t; h.wind = 0.6; h.fly(t, { at: [0, 2.2, 0], yaw: 0, pitch: 0.2 });   // Umhang: time und wind vor jeder Pose setzen
h.capeOn(false);                                       // im Auto den Umhang abnehmen
```
- **Normaler gelber Dummy** (`dummy`) = Fahrer und Helfer, er kommt in jeder Folge vor und trägt die Erklärung.
- **Kostüme sind eine Möglichkeit, keine Pflicht.** Höchstens eines pro Folge und nicht in jeder: `armour` (rot-goldene Rüstung), `flyer` (blauer Anzug, roter Umhang), `nightowl` (Eule, bernsteinfarbene Augen), `giant`. Es passt zum Satz oder es bleibt weg.
- **Humor (Ali 23.12.2026 zur Nachteule mit der Taschenlampe: „richtig cool … das ist auch die Kreativität, die ich von dir erwarte“):** Gelobt ist die eigene Idee, nicht dieser eine Witz. Wenn ein Kostüm vorkommt, hat es am besten eine nützliche, überraschende Aufgabe. Den gleichen Gag nicht wiederholen, jedes Mal etwas Neues erfinden, auch ganz ohne Kostüm. Der Sprecher erwähnt es nicht.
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

## Lehren aus Teil 29
- `xray(k)` lässt die Rückleuchten deckend: `fadeLamps(c)` aus `tools/cars_warmup/shots.js` übernehmen, sonst schwebt ein roter Klotz im Bild.
- `xray` im Schnee nicht über 0.80, sonst verschwindet das Auto vor dem hellen Boden.
- Morgensonne im Schnee: Nebel und Himmel blau halten, sonst wirkt alles lila. Berge brauchen große ruhige Felsflächen, keine kleinen Flecken.
- Fuß am Pedal: Zielpunkt aus dem Pedal holen (`localToWorld`), dann folgt der Fuß dem Zittern.

## Lehren aus Teil 30
- **Direkt in 1440 × 2560 rendern:** `&q=1.3334` an den Modulpfad hängen (in Anführungszeichen), `Q` steht oben in `cars_pedal/shots.js`. Für schnelle Bewegungsprüfung `&q=0.36` und 3 Bilder pro Sekunde über das ganze Video: 2 Minuten, zeigt falsche Abstände und Zeiten, die man auf Standbildern nicht sieht.
- Fuß am Pedal: Hüfte höchstens 0,70 m vom Pedal weg, sonst reicht das Bein nicht und der Fuß schwebt davor (`sit`, scale 0.82).
- Messuhr: Taster senkrecht auf die Scheibe, Zifferblatt seitlich zur Kamera, Kamera von der Seite.
- Werkstatt: ohne zwei Lampen unter der Decke werden Wände und Dach schwarz.
- `walk()` nimmt jetzt `hands`, damit die Figur beim Gehen etwas tragen kann.
- Bremsweg nachrechnen, bevor etwas vor dem Auto liegt: v² / (2a), sonst fährt es darüber.
