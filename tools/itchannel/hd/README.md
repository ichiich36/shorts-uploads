# IT-Kanal – HD-Pixel-Vorlage (Pflichtstil seit 22.12.2026)

> Qualität, Maßstab und Abwechslung: `channels/agenten/QUALITAET.md` Punkt 9 bis 11 (Pflicht).

Antwort auf Alis Kritik vom 22.12.2026: „Animation zu sehr durcheinander und zu aufgeladen, Geräusche sehr laut, Stimme passt“.
Ali hat den Look am 22.12. für alle Folgen freigegeben.

## Regeln für Übersicht
- **Ein Raum für das ganze Video**, passend zum Thema neu eingerichtet, 2 bis 3 Stationen nebeneinander. Beispiel RAM: links RAM (Werkbank), Mitte Fenster, rechts SSD (Schrank). Die Kamera fährt nur seitlich.
- **Eine Überschrift**, immer an derselben Stelle, höchstens 11 Zeichen, bei Schritten mit Nummer. Keine Statusleiste, keine Tippschrift, kein Mosaik.
- **Feste Farben**, jede Farbe hat im Video genau eine Bedeutung. Beispiel RAM: Türkis = in Benutzung, Grau mit Staub = alte Seite, Gold = neue App, Magenta = Swap.
- **Immer nur eine Bewegung**, sie zeigt genau das, was die Stimme gerade sagt. Figur und Kacheln sind groß (Figur ~120 px von 640).
- **Licht** kommt aus Lampen, Fenster und Gegenständen und lenkt den Blick (Suchlicht, Gold leuchtet beim Einrasten).

## Ton
Musik ~24 dB und Effekte ~18 dB unter der Stimme (`audio.py` misst und stellt das ein). Effekte nur bei sichtbaren Aktionen.

## Dateien
`hd.py` Engine (Farbe + Normalen pro Pixel, Lampen, Bayer-Licht) · `props.py` Held, Kacheln, Raum, Schilder, Überschrift · `episodes/NN/episode.py` Ablauf.

    python3 stills.py episodes/NN /tmp/s.png 1 5 10        # Standbilder ansehen
    python3 render.py episodes/NN && python3 audio.py episodes/NN
    ffmpeg -i episodes/NN/video_noaudio.mp4 -i episodes/NN/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4

## Ablauf pro Folge
1. `episodes/01_ram_full` kopieren. `vo.txt`: nur die 6 Sätze unter `#### TRANSCRIPT` ersetzen.
2. Stimme: `python3 ../rpg/tts.py episodes/NN/vo.txt episodes/NN/vo.wav gemini-3.8-flash-tts Charon`. Gemini liest oft Profil und Notizen mit: diesen Anfang abschneiden, Sätze mit etwa 0,4 s Pause (höchstens atempo 1.2) hintereinander legen, Satzanfänge mit `silencedetect` holen.
3. `episode.py`: `DURATION` (Stimmende + ~1 s), `CAPS`, `SFX`, `STEPS` und die Kamerapunkte in `camera()` auf die Satzanfänge legen. `build()` = feste Möbel (einmal gezeichnet), `world(t)` = wo Figur und Dinge sind, `frame(t)` = Zeichnen, Lampen, Luft.
4. Dinge dürfen nie springen: Am Übergang zweier Abschnitte müssen Position von Figur, Hand und Gegenstand übereinstimmen (Standbilder kurz vor und nach jedem Satzanfang vergleichen).
5. Prüfen: Gesicht sichtbar, Schrift nicht abgeschnitten, Figur hebt sich vom Hintergrund ab. Neue Figuren und Möbel in `props.py` ergänzen, damit spätere Folgen sie nutzen können.

## Bausteine zum Wiederverwenden (seit IT 13, `episodes/04_qrcode/`)
- `scene.py`: `phone()` + `thumb()` = Handy groß in beiden Händen mit frei drehbarem Kamerabild, `pill()` = Link-Vorschau, `big_tile()` = große glasierte Kachel, `slab()` = Schieferplatte, `jar()`, `crate()`, `bucket()`, `fern()`, `beams()` = Sonnenstrahlen mit Staub, `wall()` = Lehmputz mit Ziegelstellen, Wandfliesen und Terrakottaboden. Nur Bausteine übernehmen, nicht den ganzen Raum.
- `vo_cut.py`: schneidet die 6 Sätze aus der Rohaufnahme (`CUT` anpassen), gleicht die Pegel an und druckt die Satzanfänge.
- Helle Räume: Wandfarbe höchstens etwa (214, 182, 142) und Sonnenlampe höchstens etwa 1.1, sonst brennt die Wand weiß aus.
- `audio.py` landet bei etwa −15,5 LUFS. Beim Zusammenfügen `-af "volume=1.7dB,alimiter=limit=0.84:level=false"` ergab −14,5; gemessen wird am fertigen Video.
