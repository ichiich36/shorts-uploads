# Bau-Kanal in 3D: „Lebendiges Museumsmodell“ (ab Folge 25, Panamakanal, 22.12.2026)

> Qualität, Maßstab und Abwechslung: `channels/agenten/QUALITAET.md` Punkt 9 bis 11 (Pflicht).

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

## Teile-Bibliothek: fertige Bausteine (Ali 24.12.2026: „die erstellten Teile gespeichert, dass du sie parat hast“)
**Vor jedem Neubau hier nachsehen.** Importieren oder kopieren, Farben, Ort und Licht ändern. Keine ganze Szene unverändert wiederholen.

| Was | Baustein | Datei |
|---|---|---|
| Kirche Sagrada Família (1925 oder 2026) | `basilica({year,lit})`, `cross` | `ep29/church.js` |
| Stadt mit Häuserblocks, Straßen, Autos, Bäumen | `city({n,lit,skip,clip,ox,oz,cars})` | `ep29/church.js` |
| Turmdrehkran (Katze und Haken beweglich) | `towerCrane({h,L,yaw,col})` | `ep29/church.js` |
| Gerippte Säulen, Türme, Kuppeln | `ribbed({h,R,n,d,col,dark})` | `ep29/church.js` |
| Baum mit echten Blättern für nahe Bilder | `leafy`, `grove(punkte, blätter)` | `ep29/worlds.js` |
| Werkstattraum, Tisch, Dielen, Werkzeug | `room`, `table`, `planks`, `tools` | `ep29/worlds.js` |
| Altstadtstraße mit Läden, Balkonen, Straßenbahn | `tramWorld` | `ep29/worlds.js` |
| Baugrube 1882, Tretradkran, Holzkarren, Truhe, Münzen, Schnecke | `fieldWorld` | `ep29/worlds.js` |
| Hängemodell, das sich umdreht | `chainWorld` | `ep29/worlds.js` |
| Kirchenraum mit Baumsäulen und Buntglas | `naveWorld` | `ep29/worlds.js` |
| Modell zerbricht oder setzt sich zusammen, Feuer | `plasterWorld(R, nacht)` | `ep29/worlds.js` |
| Alter Computer mit Drahtmodell, Steinfräse | `cncWorld` | `ep29/worlds.js` |
| Überlastetes Fundament im Schnitt | `loadWorld` | `ep29/worlds.js` |
| Spannstäbe pressen Steine zusammen | `panelWorld` | `ep29/worlds.js` |
| Turmkrone mit Gerüst, Kran setzt Platte | `topWorld` | `ep29/worlds.js` |
| Balkon mit Mensch, Katze, Kisten, Wäsche | `homeWorld` | `ep29/worlds.js` |
| Opernhaus Sydney (fertig, Podium, Rippen), Dachschalen als echte Kugelausschnitte | `opera({state,lit})`, `hall`, `half`, `patch`, `HALLS` | `ep30/house.js` |
| Schale aus Fertigteilen, die Stück für Stück wächst | `ribSegs`, `ribMat`, `erectionArch` (mitfahrender Stahlbogen) | `ep30/house.js` |
| Hafen mit Ufer, Stadt, Harbour Bridge, Fähren, Segelbooten, Möwen (Tag, Gold, Nacht) | `harbour(R,mood,{state,era,...})`, `bridge`, `ferry`, `yacht` | `ep30/house.js` |
| Zeichentisch, Skizze entsteht live, Zettel schiebt sich darüber | `deskWorld` | `ep30/worlds.js` |
| Keller im Schnitt, Säulen reißen, raus, dicker neu | `colWorld` | `ep30/worlds.js` |
| Regal mit 12 Modellen, verschiedene Holzformen, Münzstapel | `shapesWorld` | `ep30/worlds.js` |
| Riesen-Orange, aus der Stücke geschnitten werden | `baseWorld(R,{ball:1})` | `ep30/worlds.js` |
| Betonwerk mit Stahlformen, Kübel, Portalkran | `castWorld` | `ep30/worlds.js` |
| Betonfuge mit Kleber, Spannseilen, Pressen | `jointWorld` | `ep30/worlds.js` |
| Fliesen fallen ins Muster, Kisten mit Flagge, Frachter | `tileWorld` | `ep30/worlds.js` |
| Mensch geht mit Koffer, Flugzeug fliegt weg | `leaveWorld`, `jet` | `ep30/worlds.js` |
| Feuerwerk über Wasser, Steg mit Zuschauern, Möwe klaut Pommes | `nightWorld` | `ep30/worlds.js` |
| Tunnelbohrmaschine im Schnitt (Bohrkopf mit Zähnen, Pressen, Förderband, Ringe) in jeder Farbe | `tbm`, `cutHead`, `ringGeo`, `segGeo`, `ringMat` | `ep31/tunnel.js` |
| Runde Löcher und Tunnel in Fels schneiden, ohne das Modell umzubauen | `holeMat` (Shader), `clipMat` (Schnittebene für drehende Teile) | `ep31/tunnel.js` |
| Hochgeschwindigkeitszug, Meer mit Fischen und Seegras, Tunnelröhre | `train`, `sea`, `tube` | `ep31/tunnel.js` |
| Meeresboden mit Schichten und zwei Maschinen, trocken oder nass (Risse, Tropfen) | `seaWorld(R,{wet})` | `ep31/worlds.js` |
| Baustelle von oben: Tunnel biegt ab, wird mit Beton gefüllt, Kabel als Erdung | `planWorld`, `pathB(s)` | `ep31/worlds.js` |
| Drei Röhren mit Querstollen, Bohrkopf von vorn, Laser im Tunnel | `triWorld`, `faceWorld`, `laserWorld` | `ep31/worlds.js` |
| Schichtmodell mit welliger Tunnel-Linie und Regen auf dem Fels | `layerWorld`, `FY` | `ep31/worlds.js` |
| Kreideküste: Becken wird verfüllt und zum Park (Schafe, Drachen, Picknick) | `hoeWorld` | `ep31/worlds.js` |
| Wand bricht in Brocken, zwei Arbeiter geben sich die Hand, Flaggen | `breakWorld`, `flagMesh` | `ep31/worlds.js` |
| Zugabteil mit Fenster, Koffern, Tisch | `rideWorld` | `ep31/worlds.js` |
| Karte Ärmelkanal mit beiden Küsten | `mapWorld`, `FOLK`, `CALA` | `ep31/worlds.js` |
| Allgemeine Helfer (Raum, Tisch, Dielen, Werkzeug, Bäume, `crew`, `place`) ohne Folge 29 | alle Exporte | `ep30/teile.js` |
| Arbeiter mit Gelenken (Helm, Weste, Hut), Gaudí | `worker` in `props.js`, `crew`, `place`, `gaudi` | `ep29/worlds.js` |
| Wolkenkratzer mit Stadt, Bohrpfähle, Betonmischer, Kletterschalung, Windkanal, Fassade mit Fensterputzern | `towerWorld`, `pileWorld`, `iceWorld`, `topWorld`, `windWorld`, `facadeWorld` | `ep28/worlds.js` |
| Hängebrücke, Meeresboden mit Taucher, Kabel | `bridgeWorld`, `fenderWorld`, `cableWorld` | `ep27/worlds.js` |
| Schlucht mit Staudamm, Kühlblock | `canyonWorld`, `blockWorld` | `ep26/worlds.js` |
| Schleuse, Erdschnitt, Sumpf, Damm, Weltkugel | `lockWorld`, `cutWorld`, `swampWorld`, `damWorld`, `globeWorld` | `ep25/worlds.js` |
| Dampfer, Bagger, Zug, Gleise, Wald, Palmen, Rauch, Regen, Strömung | siehe `props.js` | `props.js` |
| Landkarte mit Ort | `mapWorld`, `geo` (Europa ab ep29) | `ep25` bis `ep29` |

Neue Teile nach jeder Folge hier eintragen. Ein Teil allein ansehen: `node look.js worlds.js <ordner> '[["name","tramWorld",[],[-3,2,-13],[0,2.6,2],40,{"tram":9}]]'`, Bogen daraus: `python3 bogen.py aus.jpg 4 <ordner>`.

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
- Nachbessern ohne alles neu zu rendern: Bilder in `fr/` löschen, ihre Nummern (eine je Zeile) in `rest.txt` schreiben, `bash rest.sh`.
- Master mit crf 16, danach `tools/upload/hochskalieren.py` (1440×2560, unter 100 MB, QUALITAET.md Punkt 13). Keine weißen Blitze an den Schnitten.
- Quellen und Vereinfachungen je Folge: `QUELLEN.md` (nur beim Schreiben ergänzen, nicht lesen).

## Mehr Details, mehr Renderzeit (Ali 23.12.2026: „sehr leer und glatt … der Tisch fürs Erklären hat geruckelt“)

**Design-Vorlage:** `channels/agenten/massstab/bau.jpg` (Ali 23.12.2026 freigegeben). Jede Folge daneben prüfen, siehe QUALITAET.md Punkt 10. Saubere Standbilder ohne Schrift: `SEITE='film.html?clean' node render.js <ordner> <zeiten>` (ep27/film.js).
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

## Folge 27 (Golden Gate Bridge) – was neu ist
- `ep27/worlds.js`: `bridgeWorld(R, mood)` – Meerenge mit Hängebrücke (1 Einheit = 4 m, Brückenachse = z, Südturm z 0, Nordturm z 320). Parameter: `tw` (Türme wachsen in 10 Abschnitten, Kran oben), `deck` (Fahrbahn wird von den Türmen nach außen gebaut), `hang`, `cab`/`wire` (Kabel per DrawRange), `cw` (Laufsteg), `wheel:[u,u]` (Spinnräder), `net`, `men` (mit `rope` = Bootsmannsstuhl), `paint` (Rostflecken werden orange), `fog`.
- `fenderWorld(R, mood, z0)`: Steg aus Abschnitten (`hit` Frachter, `storm` reißt ihn weg), Fender-Ring (`ring`, Wasser innen `inLv`, Schnitt mit z0 = FZ), Taucher mit Luftschlauch, Sprengstaub, Gezeitenstrom, Regen. `cableWorld(R)`: 61 Stränge, Drahtenden als Canvas-Textur, Presse (`press`), Erdkugel mit drei Drahtschlingen (`loops`).
- Karte für Buchten: 1000 Einheiten pro Grad, Brücke als orange Linie mit beiden Enden auf Land. `lab()` und `dim()` rücken Schilder vom Bildrand ein.
- In film.js darf `w` eine Funktion von t sein (Weltwechsel mitten im Satz, z. B. Sturm).
- Stimme zu langsam (86 s für 224 Wörter): lange Pausen per silencedetect + `aselect` auf 0,42 s gekürzt, statt neu anzufragen → 77,9 s.
- Rendern: etwa 50 Bilder pro Minute mit 4 Prozessen (Nebel und große Wasserflächen), 78 s ≈ 50 min, die ersten Minuten langsamer (jeder Prozess baut alle Welten).
- ton.py: Pegelmesser mit `np.maximum(…, 0)` vor `sqrt`, sonst kommt bei leisen Stellen NaN heraus.

## Folge 28 (Burj Khalifa) – was neu ist
- `ep28/worlds.js`: `towerWorld(R, mood)` (Turm mit Stadt, Parameter `h` Bauhöhe, `clad` Fassade, `spire`, `lights`, `pump`, `fog`, `sway`; Stimmungen Tag, Dämmerung, Nacht), `pileWorld` (Baugrund im Schnitt mit Bohrgeräten), `iceWorld` (Mischer aufgeschnitten), `topWorld` (Kletterschalung), `windWorld(R, 'box'|'burj')` (berechnete Wirbelstraße), `spireWorld`, `facadeWorld`, `mapWorld`.
- `ep28/timing.py`: genaue Wortzeiten per pocketsphinx (`pip install pocketsphinx`), keine Abschnitte mehr von Hand. Gesprochene Zahlen in `ANZ` auf die gezeigte Schreibweise abbilden. `ep28/kuerzen.py` kürzt zu lange Pausen.
- `ep28/pegel.py`: Gemini wird in langen Aufnahmen immer leiser (hier 3 dB ab Satz 6). Das Skript hebt jeden Satz auf den gleichen Pegel, vor dem Mischen laufen lassen. Besser ab Folge 29: die Stimme in 3 bis 4 kurzen Stücken aufnehmen, weil Ali lange Aufnahmen am Ende atemlos fand (Thread Autovergleich, 23.12.).
- `st4.sh`: Standbilder in 4 Prozessen, `bash st4.sh out.jpg <Spalten> <Breite> <Zeiten>`. `props.js`: `worker({ helm: 1, vest: 1 })` für moderne Baustellen (Helm, Warnweste).
- Hohlkörper im Schnitt (Trommel, Rohre): Öffnungswinkel aller Schalen gleich, Inhalt braucht eine eigene Schnittfläche und ein Punktlicht innen, sonst bleibt er unsichtbar oder schwarz.
- Rauch und Strömung: wenige Fäden sind unlesbar. 19 Fäden mit 330 Teilchen in 2 Lagen und steile Kamera zeigen die Wirbel klar.
- Geometrien ohne Eckfarben nicht in ein Material mit `vertexColors` geben, sonst sind sie schwarz.
- Fertige Bauwerke brauchen eine fertige Umgebung (Gärten, Straßen, See), nicht die Baustelle von vorher.

## Folge 29 (Sagrada Família) – was neu ist
- `church.js` trägt Kirche, Stadt und Kran und ist unabhängig von `worlds.js` nutzbar. Alles in echten Metern.
- **Nahaufnahmen:** Die normale `paint()`-Struktur wirkt nah wie Schmirgelpapier. Dort `near()` nehmen (`bump: .010`). `forest()` nur in der Ferne, nah `grove()`.
- Höhen vergleichen (Kreuz 172,5 m gegen Berg 177 m): Kamera genau auf diese Höhe stellen, dann stimmt der Vergleich trotz verschiedener Entfernung.
- `focus: (t, d) => …` in einer Einstellung setzt die Schärfe auf eine Figur statt auf den Blickpunkt.
- Stimme in 4 Stücken aufgenommen (`vo.py`), danach `stimme_verlauf.py`. Ein abweichendes Stück einzeln neu aufnehmen.
- Weltwechsel mitten im Satz: `w` als Funktion von t, der Schnitt hängt am Wort (`w(satz, 'wort')`).

## Folge 30 (Sydney Opera House) – was neu ist
- `ep30/teile.js` enthält die allgemeinen Helfer aus Folge 29. Neue Folgen importieren von dort, nicht mehr aus `ep29/worlds.js`.
- `ep30/st5.sh`: wie `st4.sh`, aber zusammenhängende Zeiten je Prozess. 14 Standbilder brauchen so 25 s. `lk.sh` zeigt einzelne Welten ohne Film.
- `worker({hair: 0x…})` zeigt eine Figur mit Haaren statt Helm oder Hut.
- Karte: Der Zoom ist exponentiell (gleichmäßig von 78.000 auf 1.500 Einheiten). `near`/`far` nicht fest setzen, sonst reicht die Tiefe nicht. Die Schatten-Kamera fährt mit (`D` in `set`). Bump mit großem `sc` macht nah Tarnmuster, deshalb `sc` 1500 und `bump` .09.
- Nachtszenen: Eigenleuchten der Kacheln höchstens .24, Strahler um 3000, sonst wird das Haus eine weiße Fläche.
- Liegen zwei Flächen auf gleicher Höhe, flackern sie erst in Bewegung (Deckplatte vor Schnittfläche). Der Test mit 4 aufeinanderfolgenden Bildern je Szene plus `flick.py` findet es.
- Überschriften über 16 Zeichen werden klein. Hook „NOBODY KNEW HOW“ passt groß.
- Füße von Schalen und Stützen immer bis zum Boden rechnen (`PT`), nicht mit fester Höhe. Zwei Dachfüße schwebten 2 m über dem Podium und fielen erst im Vollrender auf.
- Bewegte Teile, die einem Zähler folgen (Kranhaken, Stahlbogen), nie direkt auf den Zähler setzen. Sie springen sonst jedes zweite Bild. Lösung: eigener Takt mit weicher Fahrt.

## Folge 31 (Channel Tunnel) – was neu ist
- `ep31/tunnel.js` enthält alles rund um Tunnel (Maschine, Ringe, Löcher, Zug). Farben je Land: England orange (`UK`), Frankreich blau (`FR`). So versteht man ohne Text, wer gräbt.
- Kamera blickt nach +z, dadurch ist **rechts im Bild = −x**. England steht deshalb auf +x (links), Frankreich auf −x (rechts), passend zur Karte.
- Löcher per `discard` im Shader: im GLSL nie Ganzzahl mit Kommazahl vergleichen (`.toFixed(2)`). `transparent: true`, sonst zeigt der Tiefen-Durchlauf das Loch nicht. Drehende Bohrköpfe mit Schnittebene brauchen `R.localClippingEnabled = true`.
- Biegt eine lange Maschine ab, mit ihrer **Mitte** auf die Bahn setzen, nicht mit der Spitze. Vorher prüfen, ob sie den anderen Tunnel trifft (Radius 18, Abstand 11,5).
- Bleibt die Seite beim Standbild ohne Meldung hängen, ist es fast immer ein Syntaxfehler in `worlds.js`. `node --check` auf eine Kopie mit Endung `.mjs` zeigt ihn sofort.
- Punktlichter in Maschinen höchstens 45, sonst werden Beton und Kreide weiß. Beim Betonieren die Lichter mit herunterfahren.
- Ton: Aufnahmen haben oft 0,1 bis 0,5 s Stille am Anfang, dadurch kam der Schlag zu spät und kurze Klicks waren stumm. `put` in `ep31/ton.py` schneidet das jetzt weg. `tief()` spielt eine Aufnahme langsamer ab und macht daraus ein Maschinen-Grollen.
- Stimme: Stück 1 war 5 % zu tief. Mit PSOLA (parselmouth) angehoben statt neu aufgenommen. Gemini 429 ist oft nur das Minuten-Limit, nach einer Minute geht es wieder.
