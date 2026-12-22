# Bau-Kanal in 3D: „Lebendiges Museumsmodell“ (ab Folge 25, Panamakanal, 22.12.2026)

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
