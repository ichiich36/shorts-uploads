# How Cars Work – Teil 23 Why brakes squeal (Stil-Mix, 17.12.)

Kopie der Hydroplaning-Vorlage (`tools/cars_aqua`), Szenen und Wortzeiten getauscht. Stimme Gemini Puck (1 Aufruf), keine Musik.

| Zeit | Stil | Inhalt |
|---|---|---|
| 0–5,7 | Tilt-Shift im Rahmen | Hook: Stadtstraße, rote Ampel, Auto bremst von 50 km/h, Quietsch-Ringe am Vorderrad, „SQUEEEAL!“, „BRAKES MAY BE FINE“ |
| 5,7–24,6 | alt | Bremsscheibe + Sattel (800 RPM, 60 MPH, 2 Beläge), Stick-Slip: Belag auf laufender Scheibe, Reibkraft-Sägezahn, Geigenbogen |
| 24,6–39 | Tilt-Shift im Rahmen | Zweiter Halt an der Ampel: Leitungsdruck 0→400 PSI, Ringe, 2–12 kHz, Ohr am empfindlichsten 2–5 kHz |
| 38,7–53,9 | Cel im Rahmen | Sattel aufgeschnitten: Kolben, Bremsflüssigkeit, Belag vibriert, Shim + Fett dämpfen; Belag 11→3 mm, Stahl-Verschleißzunge berührt die Scheibe |
| 53,4–69,9 | alt | Feuchter Morgen = Flugrost (harmlos) vs. Schleifen = Metall auf Metall, Fan-Frage Keramik vs. Semi-Metallic, Follow |

Kinematik (Bremsen mit linear fallender Geschwindigkeit) steht gleich in `tiltshift/scene.js` (`PH`, `carZ`) und `render.py` (`phase`, `car_v`).
Bauen wie in `tools/cars_esp/README.md`. Stolperfalle: das Panel zeigt nur y 455–1395 des 3D-Bilds, Kamera-Ziel also nah am Auto halten.
