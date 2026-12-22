# IT-Kanal – 16-Bit-RPG-Vorlage (ABGELÖST am 22.12.2026, neu: `../hd/README.md`)

Jedes IT-Video ist ein 30-s-„Quest“ im 16-Bit-RPG-Look. Vorbild: **IT 04 Browser Quest**
(`videos/IT_04_Browser_Quest_RPG.mp4`, Quelle `episodes/04_browser_quest/`). Reines Python (numpy, Pillow) + ffmpeg, kein Browser, kein npm.
Render + Ton ≈ 30 s.

## Aufbau
| Datei | Inhalt | anfassen? |
|---|---|---|
| `engine/px.py` | 360×640-Index-Framebuffer, Palette, 4×4-Bayer-Dither (`drect`, `dover`, `glow`), Mosaik, Pixeltext, RPG-Fenster mit 1-px-Bevel, Finger, Blinkpfeil | nein |
| `engine/sprites.py` | Held (smaragdgrüne Tunika, cyan Tasche: idle, 4 Lauf-Frames, Arme hoch), Ältester, Vertraute (CSS-Magierin, Kurier, Schurke), Icons, Kiefern | Sprites dürfen **ergänzt** werden |
| `engine/kit.py` | SFX-Cue-Log `sfx()`, Schreibmaschine `typed()` (Blips), Sterne, Himmel, HUD-Statusleiste, Steinmauer, Zinnen, `hero()`, Rauchwolke, `mos()` Mosaik-Übergang, `pan_up()` | nein |
| `episodes/NN_name/episode.py` | die 6 Beats + `frame(t)` | **ja, pro Video neu** |
| `episodes/NN_name/vo.txt`, `vo.wav` | Gemini-Prompt + Stimme | ja |
| `render.py`, `audio.py`, `stills.py`, `tts.py` | Werkzeuge | nein |

## Ablauf pro Video
1. `cp -r episodes/04_browser_quest episodes/NN_thema` und dort `episode.py` umschreiben (TITLE, Beats, `frame(t)`).
2. Stimme: in `vo.txt` die 6 Sätze unter `#### TRANSCRIPT` ersetzen (Profil/Notizen stehen lassen), dann
   `python3 tts.py episodes/NN_thema/vo.txt episodes/NN_thema/vo.wav gemini-3.8-flash-tts Charon`
   (Key `GEMINI_KEY`, sonst `GEMINI_KEY_BODY_ICHI` / `GEMINI_KEY_ATUO_DMAX`; 10 Aufrufe/Tag/Modell, bei Limit `gemini-3.1-flash-tts-preview`).
   Länge ansehen: `atempo = Länge / 30` (zwischen 1.0 und 1.15). Satz-Anfänge mit
   `ffmpeg -i vo.wav -af silencedetect=n=-40dB:d=0.25 -f null -` holen, durch atempo teilen → die Beat-Grenzen in `frame(t)` daran ausrichten.
3. Prüfen: `python3 stills.py episodes/NN_thema 1 5 10 16 22 28` → `/tmp/st.png` ansehen (nichts abgeschnitten, Text passt).
4. Rendern: `python3 render.py episodes/NN_thema && python3 audio.py episodes/NN_thema <atempo>` und muxen:
   `ffmpeg -i episodes/NN_thema/video_noaudio.mp4 -i episodes/NN_thema/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart videos/IT_NN_Thema_RPG.mp4`
5. Video + Quelle committen (video_noaudio/mix/events sind in .gitignore), Zeile in `channels/litwithin_queue.md`.

## Feste Stilregeln (Ali 15.12.: „alle Videos sollen so aussehen“)
- Nativ **360×640**, ×3 Nearest-Neighbour auf **1080×1920**, **24 fps**, Sprites **8 fps** (`q8(t)`, `int(t*8)`), Kamera nur ganze Pixel.
- Verläufe, Halos, Licht, Nebel **nur** über 4×4-Bayer (`drect`, `dover`, `glow`), nie Alpha/Blur/Anti-Aliasing.
- Sprites: 1 px schwarze Kontur (`outline` macht das automatisch), 3-stufige Schattierung (hell/mittel/dunkel).
- Palette: Basis #0d1321 navy, #3e5c76 slate, #f0ebd8 cream, #00f0ff cyan, #f4a261 amber, #2d6a4f emerald, #050508 ink (+ Abstufungen und Magenta/Gold/Violett in px.py). Keine neuen Farben ohne Grund.
- Schrift: **Press Start 2P 24 px** (`"ps"`) für Dialogboxen/Überschriften (max. ~13 Zeichen pro Zeile!), **Silkscreen 16 px** (`"ss"`, `"ssb"`) für IPs, Statusleiste, Beschriftungen (nur Großbuchstaben).
- UI-Grammatik: geschichtete Fenster (`window`), Blinkpfeil, Tipp-Blips (`typed`), wippender Finger, oben HUD-Statusleiste mit dem technischen Schritt. Keine Kamera-Zooms, keine 3D-Effekte.
- Übergänge: Mosaik (`mos`) oder ganzzahliger Schwenk (`pan_up`), harte Schnitte.
- Ton: Chiptune-Bett (120 BPM, Am–F–C–G, Schluss auf C) + SFX aus den `sfx()`-Cues, Stimme vorne, Musik geduckt, −14 LUFS.
- Text im Bild nur **Englisch**, keine Untertitel.
