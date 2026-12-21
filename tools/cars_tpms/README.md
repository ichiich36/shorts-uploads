# How Cars Work – Teil 25 Why your tire light comes on in winter (21.12.)

Kopie der Kälte-Batterie-Vorlage (`tools/cars_cold`), Szenen und Wortzeiten getauscht. Stimme Gemini Puck (1 Aufruf; die mitgelesene Regieanweisung, erste 9,7 s, abgeschnitten, dann `atempo=0.94`), keine Musik.
Hinweis: Gemini liest die Stil-Anweisung im Prompt oft mit vor. Immer den Anfang per Transkription (gemini-3.8-flash) prüfen und abschneiden.

| Zeit | Stil | Inhalt |
|---|---|---|
| 0–5,2 s | Tilt-Shift 3D | Auto im Frost, Reifendruck-Warnlampe ab Bild 0 |
| 5–14 s | Zeichnung | Thermometer 70 → 30 °F, Reifen + Luft, Manometer 35 → 31 psi, „≈ −1 psi pro −10 °F“ |
| 14–20 s | Cel-Schnitt 3D | Rad mit aufgeschnittenem Reifen, TPMS-Sensor am Ventil, Batterie, Funk zum Auto |
| 20–27 s | Zeichnung | Nachmittag 35 psi / nächster Morgen 31 psi |
| 27–34 s | Zeichnung | indirektes TPMS: ABS-Sensoren, weicher Reifen dreht schneller |
| 34–45 s | Zeichnung | 25-%-Regel (26 psi bei 35 empfohlen), kalte Nächte, Lampe an |
| 45–51 s | Tilt-Shift 3D | Fahrt, Reifen warm, Lampe aus, trotzdem ~7 psi zu wenig |
| 51–63,7 s | Zeichnung | Türaufkleber statt Max-Wert, Frage, Follow für Teil 26 |

Bauen: 3D-Bilder mit `node tiltshift/render.js` (Server `python3 -m http.server 8767` in `tiltshift/`, Bereiche aus `python3 render.py ranges`), dann `python3 tools/build.py tools/cars_tpms videos/HowCarsWork_Part25_TireLight.mp4`.
