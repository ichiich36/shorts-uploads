# How Cars Work – Teil 21 ESP (Stil-Mix, Beispiel 15.12.)

Ali 15.12.: Erklärungen bleiben im **alten Auto-Design** (`tools/cars/render.py`), aber
- Szenen **auf der Straße / in 3D** wechseln in den **Tilt-Shift-Miniatur-Look** (Spielzeug-Diorama, harte Sonne,
  navy Schatten `#1B2432`, schmales Schärfeband in Bildmitte, 50°-Schräg- und 90°-Draufsicht, grüne Overpass-Schilder,
  Markierungen nur als leuchtende Linsen im Asphalt, nie Straßenperspektive),
- **komplexe Mechanik** wechselt in den **Cel-Shading-Cutaway-Look** (Grund `#F4F1EA`, zweistufiges Toon-Shading,
  eigenfarbige Konturen, keine Glanzlichter, schraffierte Schnittflächen, Farbe nach Baugruppe:
  Rahmen `#DCD7CE`, Ink `#24272C`, Antrieb/Hydraulik `#E6B94E`, Nabe/Räder `#74AA9A`, Mechanik `#8391CE`,
  Akzent `#E54828`; Inter 600 + IBM Plex Mono in Großbuchstaben; „Farbstoff“ fließt sichtbar durch Leitungen).
- **Ali 15.12. 06:50:** Hauptteil bleibt alter Stil. Tilt-Shift und Cel laufen **in einem Rahmen** (x 50–1030, y 455–1395)
  auf dem alten Hintergrund; Kopfzeile, Badge und Untertitel bleiben. Der Rahmen blendet auf/zu (`base_frame()` in render.py).
- Übergänge: Draufsicht in allen Stilen auf **gleichem Maßstab (48 px/m, Auto bei Bildschirm-y 960)**, dann Überblendung.
  Tilt-Shift wird im Vollformat gerendert und auf den Rahmen zugeschnitten; Cel wird direkt in Rahmengröße (980×940) gerendert.

## Ablauf ESP-Folge (63,5 s)
| Zeit | Stil | Inhalt |
|---|---|---|
| 0–5,4 | Tilt-Shift im Rahmen | Hook (Ali 15.12.: kurz 3D am Anfang): Ausweichen ohne ESP, Heck kommt rum, Rahmen schließt bei „Part 21“ |
| 5,4–18,7 | alt | Sensoren, Rechner 25×/s |
| 18,7–37,5 | Tilt-Shift im Rahmen | Autobahn: Lkw zieht rüber, Ausweichen, Heck bricht aus (×0,25 Zeitlupe), ESP bremst vorne links |
| 37,0–44,1 | Cel im Rahmen | Schnitt durchs Auto: Bremsdruck nur vorne links → Giermoment um den Schwerpunkt, Paddel/Kanu |
| 43,6–63,5 | alt | Elchtest 1997, ESP Serie, EU-Pflicht 2014, Fan-Frage ESP an/aus, Follow |

## Bauen
```
cd tools/cars_esp
python3 align.py voice.mp3                       # timeline.json
cd tiltshift && python3 params.py                # Wortzeiten für die 3D-Seiten
npm i three@0.187 --prefix /tmp/tsnpm && ln -sfn /tmp/tsnpm/node_modules node_modules
python3 -m http.server 8767 &                    # im Ordner tiltshift
cd .. && python3 render.py ranges                # z. B. "hook 0:163  ts 553:1130  cel 1106:1330" (hook + ts beide nach frames_ts/)
cd tiltshift && node render.js ../frames_ts 553:745 & ...   # 3 Teile parallel (~1,2 s/Bild)
node render.js ../frames_cel 1106:1330 cel.html  # ~0,1 s/Bild
cd ../../.. && python3 tools/build.py tools/cars_esp videos/HowCarsWork_Part21_ESP.mp4
```
`frames_ts/`, `frames_cel/` und `node_modules` nicht committen. Schriften (OFL) liegen in `tiltshift/fonts/`.
