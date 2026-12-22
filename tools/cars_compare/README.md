# Autovergleich mit erkennbaren Autos (Beispiel vom 22.12.2026, noch nicht freigegeben, nichts gepostet)

Ali, 22.12.2026: Idee „Autovergleich“ (Toyota) wieder aufnehmen. Der erste Versuch scheiterte, weil man die Autos nicht erkannte.
Beispiel: **Toyota Land Cruiser, 1960 (FJ40) gegen heute (Land Cruiser 250)**, 72 s, 12 Szenen, Stimme Gemini Charon (1 Anfrage).

## Warum man die Autos jetzt erkennt
Früher waren es grobe Low-Poly-Formen. Jetzt entsteht jedes Auto aus Seiten-, Drauf- und Frontprofil mit Herstellermaßen
(`sdf.py`), dazu die Merkmale, an denen man das Modell erkennt (Gesicht, Schriftzug, Fensterform, Radkästen, Felgen).
Fertige 3D-Modelle aus dem Netz sind nicht nutzbar: die Seiten sind gesperrt oder die Lizenz ist unklar.
Kantige Autos gelingen am besten (Geländewagen, 80er/90er). Sehr runde Sportwagen brauchen mehr Profilpunkte.

| Datei | Inhalt |
|---|---|
| `sdf.py`, `teile.py` | Baukasten: Formen, Netz, Schattierung in Fugen; Reifen, Fugenlinien, Federn |
| `fj40.py`, `lc250.py` | die zwei Autos samt Rahmen, Federung und Motor |
| `auto.js`, `welt.js` | Lack und Glas, Laden der Modelle; Wüste (endlos, 120 m Kachel) und Studio |
| `film.js` | 12 Szenen, eine pro Satz; Überschrift, Vergleichsbalken, Schilder, Untertitel |
| `timing.py`, `ton.py`, `vo.py` | Wortzeiten, Mischung (Stimme, Wind, echte Effekte, keine Musik), Stimme |

## Bauen
```
uv venv -p 3.13 /opt/b && uv pip install -p /opt/b/bin/python bpy==5.3.1 pillow scikit-image scipy fast-simplification
npm i ; /opt/b/bin/python fj40.py ; /opt/b/bin/python lc250.py      # je ~40 s, schreibt models/
python3 -m http.server 8770 &                                       # in diesem Ordner
export NODE_PATH=$(npm root -g)
node look.js neu /tmp/neu.jpg "35,8,8;90,4,9.5;4,4,6"               # nur das Auto ansehen (Winkel, Hoehe, Abstand)
node render.js /tmp/st 1,7,13,20 && ./sheet.sh /tmp/st /tmp/bogen.jpg   # Standbilder
for i in 0 1 2 3; do node render.js /tmp/fr $((i*543)):$(((i+1)*543)) & done; wait   # alle Bilder, ~20 min
python3 ton.py && ffmpeg -framerate 30 -i /tmp/fr/%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
```

## Gelernt
- Farbe = Bedeutung: Blau immer 1960, Orange immer heute. Vergleichsbalken immer an derselben Stelle.
- Hochformat ist schmal: zwei Autos nebeneinander brauchen 15 bis 20 m Kameraabstand bei 32 bis 36 Grad.
- Profile mit `abs(y)` müssen über y=0 hinaus gehen (Punkt bei y=-0.6), sonst entsteht ein Strich in der Fahrzeugmitte.
- Stimme: erst Kontingent prüfen, 1 Anfrage pro Video, danach mit `trim_tts_tail.py` das Rauschen am Ende abschneiden.

## Quellen der Zahlen
- FJ40: 3840 x 1665 x 1950 mm, Radstand 2285, 1480 kg, 3878 ccm, 125 PS: toyota-global.com „75 Years of Toyota“. 3-Gang, meistverkaufter Toyota in den USA bis 1965: pressroom.toyota.com (57730).
- Land Cruiser 2024: 326 hp, 2.4 l Turbo + E-Motor, abkoppelbarer Stabilisator, runde Scheinwerfer (Versionen 1958 und First Edition): pressroom.toyota.com (91892). 193.8 x 78 x 76.1 in, 5038 lb: cars.com. 0–60 in 7,7 s: Test auf autos.yahoo.com.
- Fahrwerk: FJ40 mit Blattfedern vorn und hinten (Ersatzteilkataloge), Land Cruiser 250 mit Schraubenfedern vorn und hinten (Car and Driver, autos.yahoo.com). Der abkoppelbare Stabilisator fehlt in der Grundversion 1958.
