# IT-Kanal – HD-Pixel-Vorlage (Beispiel vom 22.12.2026, wartet auf Alis OK)

Antwort auf Alis Kritik vom 22.12.2026: „Animation zu sehr durcheinander und zu aufgeladen, Geräusche sehr laut, Stimme passt“.
Bis Ali zustimmt, baut der Tageslauf weiter mit `../rpg/`.

## Regeln für Übersicht
- **Ein Raum für das ganze Video.** Links RAM (Werkbank), Mitte Fenster, rechts SSD (Schrank). Die Kamera fährt nur seitlich.
- **Eine Überschrift**, immer an derselben Stelle, höchstens 11 Zeichen, bei Schritten mit Nummer. Keine Statusleiste, keine Tippschrift, kein Mosaik.
- **Feste Farben:** Türkis = in Benutzung, Grau mit Staub = alte Seite, Gold = neue App, Magenta = Swap.
- **Immer nur eine Bewegung**, sie zeigt genau das, was die Stimme gerade sagt. Figur und Kacheln sind groß (Figur ~120 px von 640).
- **Licht** kommt aus Lampen, Fenster und Gegenständen und lenkt den Blick (Suchlicht, Gold leuchtet beim Einrasten).

## Ton
Musik ~24 dB und Effekte ~18 dB unter der Stimme (`audio.py` misst und stellt das ein). Effekte nur bei sichtbaren Aktionen.

## Dateien
`hd.py` Engine (Farbe + Normalen pro Pixel, Lampen, Bayer-Licht) · `props.py` Held, Kacheln, Raum, Schilder, Überschrift · `episodes/NN/episode.py` Ablauf.

    python3 stills.py episodes/NN /tmp/s.png 1 5 10        # Standbilder ansehen
    python3 render.py episodes/NN && python3 audio.py episodes/NN
    ffmpeg -i episodes/NN/video_noaudio.mp4 -i episodes/NN/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
