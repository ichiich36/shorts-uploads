# Bau-Kanal in 3D: „Lebendiges Museumsmodell“ (ab Folge 25, Panamakanal, 22.12.2026)

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.

Ali, 22.12.2026: „mache doch bau chanel in 3d, da jetzt opus 5.6 da ist. gib dein bestes. still kannst du frei entscheiden.“
Das alte Low-Poly-3D (`v3d/`) mochte er nicht. Dieser Stil ist anders: ein Modellblock auf einem Tisch, **aufgeschnitten**, damit man sieht, wie es innen funktioniert.

## Die Regeln des Stils
1. **Jede Szene ist ein Modell mit Schnittkante.** Erde zeigt Schichten, geschnittener Beton ist immer ziegelrot (`CUT`), Wasser hat eine gläserne Schnittfläche (`waterCut`). Rot = aufgeschnitten.
2. **Jeder Satz hat ein eigenes Modell oder eine eigene Einstellung**, und es passiert genau das, was gesagt wird (Schieber öffnet auf „valve opens“, Tor schwingt auf „gates swing open“).
3. **Kamera** fährt immer langsam (`fly`, Stützpunkte mit weichem Verlauf), Schärfentiefe macht den Miniatur-Look.
4. **Licht** kommt immer von der Kameraseite (Sonne z negativ, Kamera blickt nach +z), sonst liegen die Schnittflächen im Schatten.
5. **Schrift**: eine Überschrift oben (y 372), höchstens zwei Schilder, Untertitel y 1440. Schilder nie auf Untertitelhöhe (1360 bis 1500).
6. **Karte** ist ein Relief (Land grün, Meer blau, beide Meere beschriftet), der Punkt liegt klar auf Land.
7. Kleine Arbeiter geben den Maßstab. Hände arbeiten (`pose('dig'|'walk'|'point')`).

## Dateien
| Datei | Inhalt |
|---|---|
| `kit.js` | Renderer (Umgebungsschatten, Schärfentiefe, Leuchten, Farbe), `M()` Materialien mit Struktur, `water`, `waterCut`, `terrain` (Geländeblock mit Schichten, lässt sich umformen), `Build` (viele Teile zu einem Netz), `stage` + `MOOD` (Licht: day, gold, rain, studio, dusk, night) |
| `props.js` | Dampfer, Stemmtore, Dampfbagger, Bauzug, Gleise, Arbeiter mit Gelenken, Wald und Palmen, Rauch, Regen, Strömung, Mücke |
| `text.js` | Überschrift, Schilder, Untertitel |
| `render.js`, `st.sh`, `sheet.sh` | Bilder rendern, Standbilder als Bogen |
| `ep25/` | `film.js` (Einstellungen), `worlds.js` + `lock.js` (Modelle), `ton.py`, `timing.py`, `script.json`, `voice.wav` |

## Ablauf für eine neue Folge
```
mkdir /home/user/epNN && cd /home/user/epNN && cp <repo>/tools/howitwasbuilt/3d/*.{js,sh,json} . && cp <repo>/tools/howitwasbuilt/3d/ep25/* . && npm i
# 1. script.json (190 bis 225 Wörter, Fakten geprüft)   2. ../v3d/tts_bau.py -> trim_tts_tail.py
# 3. silencedetect=noise=-38dB:d=0.2 -> Abschnitte in timing.py eintragen -> python3 timing.py
# 4. worlds.js: neue Modelle, film.js: SC (Kamera, set, ui) und C (Schnitte = Satzanfang minus 0,15 s)
python3 -m http.server 8790 &
bash st.sh /tmp/bogen.jpg 5 480 1,5,9,13     # Standbilder, 4 s je Bild
mkdir fr && bash run.sh 4                    # N in run.sh = Dauer * 30; alle Bilder, etwa 40 min. Vorhandene Bilder werden übersprungen
python3 ton.py && ffmpeg -framerate 30 -i fr/%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
```
Kartenausschnitt: `node mkmap.mjs node_modules/world-atlas/land-10m.json map_land.json lonMin lonMax latMin latMax` (vorher `npm i world-atlas topojson-client`).

## Stolperfallen
- **Kamera blickt nach +z: Bildschirm-rechts ist −x.**
- Hochformat ist schmal: sichtbare Breite = 2 · Abstand · tan(fov/2) · 0,5625. Vorher ausrechnen.
- Wasser-Schnittflächen knapp hinter die Vorderkante des Geländes setzen (z +0,3), dann verdeckt die Erde den unteren Teil von selbst.
- `Math.pow` mit Basis knapp über 1 abgezogen von 1 gibt NaN: Argument mit `cl()` begrenzen.
- `absarc` + gerade Kanten in einer Form: `asin` nur mit Werten unter 1, sonst verschwindet das ganze Teil.
- Kamera nicht ins Gelände stellen (schwarzes oder leeres Bild): Höhe mit `H(x, z)` prüfen.
- Alles ist eine reine Funktion von t, weil vier Prozesse gleichzeitig verschiedene Stücke rendern. Zufall nur über `hash`/`seeded`.

## Quellen Folge 25
- Beginn 1881, über 22.000 Tote in der französischen Zeit, Übernahme 1904, Eröffnung 15.08.1914, See 26 m über dem Meer, etwa 200 Mio. Liter Süßwasser je Durchfahrt: en.wikipedia.org/wiki/Panama_Canal
- Kammer 33,5 x 305 m nutzbar (320 m gesamt), Kanäle bis 6,7 m, 14 Querkanäle mit je 5 Öffnungen, Füllung durch Schwerkraft, schwerster Torflügel 662 t, hohl und schwimmfähig: en.wikipedia.org/wiki/Panama_Canal_locks, lindahall.org (The Land Divided, 08 Locks)
- Aushub ging zum Gatún-Damm, Bucyrus-Dampfbagger, Gorgas und das Gelbfieber: pbs.org (American Experience, Creating the Canal)
- 13.000 km: New York nach San Francisco, 7.872 Meilen (12.666 km) kürzer, gerundet: barefootpanama.com, erwin.bernhardt.net.nz (Panama Canal facts)
- Vereinfacht: In der Schleusentreppe sind die Kammern kürzer gezeichnet (150 statt 305 m), der Damm ist steiler als in echt.
- Nachbessern ohne alles neu zu rendern: Bilder in `fr/` löschen, ihre Nummern (eine je Zeile) in `rest.txt` schreiben, `bash rest.sh`.
- Endfassung unter 100 MB halten (GitHub-Grenze): `-b:v 8000k -maxrate 13000k -bufsize 20000k`. Keine weißen Blitze an den Schnitten.

## Mehr Details, mehr Renderzeit (Ali 23.12.2026: „sehr leer und glatt … der Tisch fürs Erklären hat geruckelt“)
Renderzeit kostet keine Tokens. Lieber 90 min rendern als ein leeres Bild. Für jede Szene gilt:
- **Kein Flackern:** Zwei Flächen nie auf dieselbe Höhe legen. Das gilt vor allem für Tisch und `stage(…, { floor })`: Tischplatte oben y 0, Boden tiefer (z. B. `floor: -3.2`), Tisch auf Beinen. Prüfen: 2 aufeinanderfolgende Bilder derselben Szene nebeneinander ansehen. Treppenmuster, die von Bild zu Bild springen, sind z-fighting.
- **Struktur auf jedem großen Teil:** Stahl mit Rippen, Plattenfugen und Nieten (`towerGeo` in ep27), Beton mit Schalungsfugen (`CONC({ a: [.2, .2, .15, .7], sc: 4, bump: .5 })`), Gelände mit grober Körnung (`ground()` mit `sc: 6, bump: 1.0`), Holz in Planken mit Farbwechsel, Litzen mit Drahtrillen (`sc: .3, bump: .8`).
- **Leben und Kleinteile in jedem Bild:** Häuser mit Dächern, Bäume (`forest`), Felsen mit Gischt an jedem Ufer, Boote mit Kielwasser, ein Frachter, Möwen, Verkehr auf fertigen Straßen und Brücken, Laternen, Arbeiter bei der Arbeit, am Meeresboden Steine und Kelp, auf dem Erklär-Tisch Werkzeug, Spule, Lineal, Drahtreste.
- **Vordergrund nie leer:** Ist das untere Drittel nur Wiese oder Wasser, Büsche, Steine oder ein Boot hineinsetzen, aber nichts direkt vor die Kamera (unscharfe Riesenblöcke).
- Vorlage für all das: `ep27/worlds.js` (Abschnitte „Details“ in `bridgeWorld`, `fenderWorld`, `cableWorld`).

## Folge 26 (Hoover Dam) – was neu ist
- `ep26/worlds.js`: `canyonWorld(R, mood, z0)` – eine Schlucht für fast alle Szenen, alles per Parameter: Wasserstände `lv:[unten, Baustelle, oben]` (Flächen folgen dem Bogen des Damms), Tunnel-Querschnitte (nur wenn `z0` im Tunnelbereich, z. B. 150), Fangdamm `cd`, Damm aus Säulen `p` (in 1,5-m-Lagen, versetzt), heiße Kappen `heat`, Fugenmörtel `gr`/`gr2`, glatte Dammhaut `skin` (+ `skinHot` glüht), Krone/Türme/Krafthaus `fin`, Seilbahn `cab`, Arbeiter `men` (mit Seil `rope`, Presslufthammer `jk`), Sprengstaub `blast`.
- `blockWorld`: ein Betonblock aufgeschnitten mit Kühlrohr-Schlange (warm/kalt fließend) und Kälteanlage. `mapWorld` mit Grenzlinien (`BORDERS`) und Fluss (`RIVER`) für Orte im Landesinneren: Meer im weiten Bild beschriften, im Endbild die Länder links und rechts vom Punkt.
- `dbg.js`: Standbild mit freier Kamera (`node dbg.js out.jpg t px,py,pz qx,qy,qz fov`), spart viel Raten. `film.js` nimmt dafür `window.CAMO`.
- Große Bauwerke nie von nah filmen: im Hochformat füllt eine Mauer sonst das ganze Bild. Weit draußen vor der Schnittkante stehen (Abstand 250–330 bei fov 30), dann rahmt die Schlucht den Damm ein.
- Szenen, die eine Höhe aus der Welt brauchen (Kübel landet auf Säule): `pre` setzt die Welt einmal vorab, dann `top` an `set`, `cam` und `ui` weitergeben.
- ton.py braucht scipy (`pip install scipy`). Effekt-Grenze `cap=vl-14.2`, sonst landet der lauteste Effekt nur 12,3 dB unter der Stimme.
- Rendern dauert bei Szenen mit vielen Säulen und Dampf etwa 65 Bilder pro Minute mit 4 Prozessen (77 s ≈ 35 min).

## Quellen Folge 26
- 125 Jahre Abkühlzeit bei einem Guss, Säulen in 5-ft-Lagen, 1-Zoll-Kühlrohre, Kälteanlage auf dem unteren Fangdamm, Kübel 4 und 8 cu yd, Seilbahnen, Verpressen der Fugen: usbr.gov/lc/hooverdam/History/essays/concrete.html
- 4 Tunnel, 56 ft ausgebrochen, 50 ft (15 m) nach Auskleidung, zusammen fast 16.000 ft, Umleitung ab 14.11.1932: usbr.gov/lc/hooverdam/faqs/tunlfaqs.html
- 221,4 m hoch, 200 m Fuß, über 937 km Kühlrohr, Kübel etwa 20 short tons voll, Übergabe 1.3.1936 mehr als zwei Jahre früh, Beton wird laut Kernproben von 1995 weiter langsam fester, Lake Mead größter Stausee der USA (voll): en.wikipedia.org/wiki/Hoover_Dam
- Vereinfacht: Säulen 16 m statt bis 15 m, Kübel doppelt so groß gezeichnet, Seilbahn nur ein Seil, Kälteanlage neben dem Block statt am Fluss.

## Folge 27 (Golden Gate Bridge) – was neu ist
- `ep27/worlds.js`: `bridgeWorld(R, mood)` – Meerenge mit Hängebrücke (1 Einheit = 4 m, Brückenachse = z, Südturm z 0, Nordturm z 320). Parameter: `tw` (Türme wachsen in 10 Abschnitten, Kran oben), `deck` (Fahrbahn wird von den Türmen nach außen gebaut), `hang`, `cab`/`wire` (Kabel per DrawRange), `cw` (Laufsteg), `wheel:[u,u]` (Spinnräder), `net`, `men` (mit `rope` = Bootsmannsstuhl), `paint` (Rostflecken werden orange), `fog`.
- `fenderWorld(R, mood, z0)`: Steg aus Abschnitten (`hit` Frachter, `storm` reißt ihn weg), Fender-Ring (`ring`, Wasser innen `inLv`, Schnitt mit z0 = FZ), Taucher mit Luftschlauch, Sprengstaub, Gezeitenstrom, Regen. `cableWorld(R)`: 61 Stränge, Drahtenden als Canvas-Textur, Presse (`press`), Erdkugel mit drei Drahtschlingen (`loops`).
- Karte für Buchten: 1000 Einheiten pro Grad, Brücke als orange Linie mit beiden Enden auf Land. `lab()` und `dim()` rücken Schilder vom Bildrand ein.
- In film.js darf `w` eine Funktion von t sein (Weltwechsel mitten im Satz, z. B. Sturm).
- Stimme zu langsam (86 s für 224 Wörter): lange Pausen per silencedetect + `aselect` auf 0,42 s gekürzt, statt neu anzufragen → 77,9 s.
- Rendern: etwa 50 Bilder pro Minute mit 4 Prozessen (Nebel und große Wasserflächen), 78 s ≈ 50 min, die ersten Minuten langsamer (jeder Prozess baut alle Welten).
- ton.py: Pegelmesser mit `np.maximum(…, 0)` vor `sqrt`, sonst kommt bei leisen Stellen NaN heraus.

## Quellen Folge 27
- Baubeginn 5.1.1933, Eröffnung Mai 1937, Hauptspannweite 4.200 ft, Türme 746 ft über dem Wasser, 27.572 Drähte je Kabel, Kabel 36 3/8 in: goldengate.org/exhibits/facts-and-figures-about-the-bridge
- Steg 1.100 ft vom Ufer, 1933 von einem Frachter gerammt, ein Sturm riss mehr als die Hälfte weg, Beton unter Wasser, 9,4 Mio. Gallonen abgepumpt („Badewanne“): goldengate.org/exhibits/a-bathtub-for-the-south-tower
- Taucher bis 110 ft tief, Fenster bis 1 h 15 min, Sicherheitsnetz, 19 Gerettete („Halfway to Hell Club“): pbs.org/wgbh/americanexperience/features/goldengate-workers
- Spinnen 6 Monate und 9 Tage, Räder hin und her, hydraulische Presse, 80.000 Meilen Draht (gut dreimal um die Erde): goldengate.org/exhibits/spinning-the-main-cables
- Streichen läuft ständig, 28 Maler, Salz in der Luft: goldengate.org/bridge/bridge-maintenance/painting-the-bridge
- Vereinfacht: Spinnrad größer gezeichnet, Fender-Oval ohne genaue Maße, Presse fährt im Modell auf dem Tisch, Arbeiter in echter Größe.
