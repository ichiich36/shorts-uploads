# IT-Kanal Format B: „Platine“ (macro PCB motion graphic) – Beispiel „How tap water works“

Ali, 15.12.2026: „Dieses Prompt ist richtig gut für kurze Einschnitte für den Lit-Kanal.“ Beispielvideo:
`videos/IT_Beispiel_Platine_TapWater_9x16.mp4` (31,5 s, 9:16, Stimme Gemini Charon). Original-Prompt: `PROMPT.md`.
Noch NICHT gepostet und noch nicht als Tagesformat freigegeben (Ali entscheidet).

Ein Thema = ein System, das als flache Leiterplatte von oben erzählt wird (Kamera nur Pan + Zoom, nie kippen, keine 3D-Gebäude).
Fester Look (in film.js): Laminat #05190F mit Glasgewebe, Lötstopp-Flächen #1C6A44 mit Kupferkante #4AA977, Gold-Pads #D9B25B,
Siebdruck #F2EEE1 (zeichnet sich Strich für Strich, nie einblenden), Wasser/Signal = Silber-Cyan #AAE0EB mit weißem Kern als
mehrere Stromlinien mit Geschwindigkeitsprofil + additivem Glow, Akzent Amber #FFBE54. Schrift Share Tech Mono (assets/),
Untertitel Inter (nur Englisch!). Unschärfe-Bänder oben/unten, Lichtpunkte, Stitching-Vias, Keep-outs, Fiducials.

```
node song.js                                     # Bett + Effekte + Stimme (vo/l1..l5.wav) -> out/music.wav
node engine/render.js stills 0.5 7.5 16 27.8     # einzelne Zeitpunkte prüfen
node engine/render.js video 4                    # ~2,2 min (4 Kerne)
node engine/render.js mux tapwater               # -> out/tapwater.mp4
```
Stimme: `GEMINI_KEY=$GEMINI_KEY_BODY_ICHI python3 tts.py vo/prompt.txt vo/all.wav` (bei 429: anderer Key oder
`TTS_MODEL=gemini-3.1-flash-tts-preview`), dann mit `ffmpeg silencedetect` in vo/l1..l5.wav schneiden, Längen in score.js `VO_LEN`.
Neues Thema: Ordner kopieren, in score.js Ereignisse/VO, in film.js Geometrie (POURS, TR, Bauteile, Siebdruck in buildSilk, Kamera CAM) ändern.
Anpassungen ggü. Prompt: Schriftgrößen ×1,33 für 1080 px Breite, Untertitel über der TikTok/YouTube-Buttonzone statt in den unteren 80 px.
