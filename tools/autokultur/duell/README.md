# Auto-Duelle (litwithin, Ali 25.12.2026)
**Format:** Zwei Neuwagen verschiedener Marken. Entweder gleiche Klasse und gleiche Voraussetzungen (G-Klasse gegen Land Cruiser/Defender, Golf GTI gegen Civic Type R) oder gleicher Neupreis laut Hersteller (z. B. C-Klasse gegen 3er). Abwechseln. Nur Neuwagen, nur Herstellerpreise (ADAC-Autokatalog = Herstellerangabe), Preise in Euro.
**Ablauf (~55 s, 8 Sätze):** 1 Intro im Studio (Autos stehen sich gespiegelt gegenüber) · 2–3 Daten im Studio (Preis, Leistung, Heldenaufnahmen je Auto) · 4–6 Spezialgebiet (Geländewagen: Canyon/Wald, Sportwagen: Autobahn/Tunnel) mit je einem Wert · 7 Pointe · 8 Frage an die Zuschauer.
**Bild:** `studio.js` (Softbox wie Alis Bild 1: dunkler Raum, Lichtfläche oben, glänzender Lack), `canyon.js` (stilisierter roter Canyon mit Furt). Kopf: VS-Leiste (links schwarz, rechts weiß, gelbes VS), Kategorie darunter, unten zwei Datenkarten, Gewinner gelb umrandet mit Haken. Dummies am Steuer (Iron Man, Batman, Superman, normale), `cars_compare/dummy*.js`.
**Stimme (Ali 25.12.2026: Probe 16):** Supertonic 3, Stimme M5, Tempo 1.1, lokal. `HF_HUB_DISABLE_XET=1 /opt/k/bin/python stimme.py <folge> /tmp/roh.wav`, dann `python3 ../../cars_compare/wortzeiten.py <folge> /tmp/roh.wav` (pip install pocketsphinx), `tools/rauschen_pruefen.py`.
**Autos:** aus `tools/cars_compare` (eigener Code nach Maßblättern und Scans, siehe dort „Vorlagen“). Neue Autos dort bauen.
**Rendern und Ton:** siehe unten, Ton mit `python3 ton.py <folge> music/upbeat/02_upbeat_happy_corporate.mp3`.

## Bildqualitaet, Fassung 2 (25.12.2026, Ali: Studio eleganter mit sichtbarer Lichtquelle, Wueste nicht mehr nach Plastik)
- **Studio** `studio2.js`: matter Raum, Lichtdecke 9.4 x 5.4 m in 4.7 m Hoehe sichtbar im Bild. Das Licht backt Cycles in die Punkte (`cycles/backen.py`), der Browser rechnet nur die Spiegelung der Decke im Lack. Etwa 2 s je Bild.
- **Canyon** `canyon2.js`: Felssaeulen und Sand als echte Geometrie (`cycles/canyon_bau.py`), Umgebungslicht gebacken (`cycles/canyon_backen.py`), Fotostrukturen und Himmel CC0 (`tex/`). Etwa 10 s je Bild.
- **Tunnel** `tunnel2.js` (Alis Bild vom 24.12.): Geometrie `cycles/tunnel_bau.py`, Licht `cycles/tunnel_backen.py tunnel 200` und je Auto `tunnel_backen.py <auto>:<cx>:<grau>:<z> 20`. Lichtbänder spiegeln sich exakt im Lack und auf der Straße und laufen mit der Fahrt mit, fünf Teilbilder je Bild für echte Bewegungsunschärfe. Text auf der Schilderbrücke über `tunnel2(R, { text: [zeile1, zeile2] })`.
- `ansicht_auto.js` zeigt ein Automodell von allen Seiten.
- `grad.js` Farbabstimmung, `staub.js` Staub und Gischt, `d01_g_vs_lc/film2.js`, `d02_mustang_vs_rs3/film2.js` und `render2.js` die aktuelle Fassung (film.js, studio.js, canyon.js sind Fassung 1).
Ablauf neues Duell: Modelle bauen (`mkdir cars_compare/models`), dann mit Blender-Python (bpy)
1. `backen.py raum|<auto1>|<auto2> <auto1>:<cx>:<grau>:-2.35:-48 <auto2>:<cx>:<grau>:2.35:228 24` (Raum 96). Einmal je Paarung, G-Klasse 25 min, Land Cruiser 13 min.
2. `licht_glaetten.py <auto> 90` gegen Schlieren auf dem Lack.
3. Canyon nur, wenn /tmp/cyc/licht/canyon* fehlt: `canyon_bau.py`, dann `canyon_backen.py 32`.
4. Webordner: Ordner mit Verweisen `autokultur`, `cars_compare`, `licht` (-> /tmp/cyc/licht), darin `python3 -m http.server 8780`. Dann `node render2.js <folge> <ordner> <von>:<bis>`, zwei Laeufe nebeneinander.
5. Schnitt: `ffmpeg -framerate 30 -i v/%05d.jpg -i mix.wav -vf "gradfun=1.6:20,noise=alls=5:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -crf 20 -maxrate 14M -bufsize 24M` (feines Korn, sonst Stufen auf der dunklen Studiowand).

## Bergpass im Winter (Duell 3, 25.12.2026)
- **Pass** `pass.js`: Gelände als Höhenfeld (`cycles/pass_bau.py`, 10 s), Umgebungslicht gebacken (`cycles/pass_backen.py 32`, 1 min), echte tiefe Sonne mit Schatten, Fichten mit Schneelast, Leitplanke, Fernring aus Bergen. `pass_probe.html` zeigt nur den Ort. Die Straße biegt vor und hinter den Autos um den Berg (`biege` im Vertex-Shader, gleiche Krümmung in `pass_bau.py`), deshalb ist das Straßenende nie zu sehen. Etwa 5 s je Teilbild.
- Andere Stimmung ohne Neubau der Geometrie: `SONNE`, `SF`, `luft()` in `pass.js` und Sonne/Himmel in `pass_backen.py` gemeinsam ändern.
- `staub(s, { farbe, dichte })`: Staubfarbe je Ort (Schnee weiß).
- Neue Reihenfolge je Auto: bauen, `cars_compare/normalen_glatt.py`, `backen.py <auto> … 24` (6 bis 8 min je Auto), dann `licht_raeumlich.py <auto>` und `licht_raeumlich.py <auto> ao`.

## Direkt in 1440x2560 rendern (seit Duell 3)
`d03_a35_vs_golf_r/film2.js` als Vorlage nehmen: `W`/`H` auf 1440/2560, Beschriftung bleibt auf 1080 gestaltet und wird skaliert, `wackel()` versetzt die Teilbilder um Bruchteile eines Bildpunkts (Studio 4, Straße 3). `render2.js` überspringt fertige Bilder: nach einem Abbruch einfach denselben Bereich noch einmal starten. Bei 4 Kernen vier Bereiche nebeneinander rendern (etwa 15 Bilder je Minute, 1.571 Bilder in gut 2 Stunden). Vorher Anfang und Ende jeder Kamerafahrt als Standbild ansehen, ob ein Heck angeschnitten ist.
