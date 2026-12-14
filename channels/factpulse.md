# FactPulse – „How Cars Work“ (Kanal-Handbuch)

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md und
render_part*_reference.py NICHT lesen (Archiv). Sparsam arbeiten (Claude-Limit). tools/cars/ ist Archiv (alter Stil).

## NEUES DESIGN AB TEIL 15 (Ali, 14.12.2026: „In dem Stil jetzt auch noch für Auto. Stimme wieder aus Key holen. Nicht ElevenLabs.“)
Der alte Stil (Python `tools/cars/render.py`, Todd/ElevenLabs) gilt **nicht mehr**. Ab Teil 16 wird jedes Video **genau wie Teil 15** gebaut:
Vorlage `videos/HowCarsWork_Part15_Hybrid.mp4`, Quellcode `tools/cars_explainer/vorlage/`. Derselbe Stil wie IT-Kanal und Body
(Ali: „10/10“). **Nicht verbessern, nicht neu erfinden, 1 zu 1 übernehmen:**

| Was | Fest |
|---|---|
| Format | 9:16, 1080×1920, 30 fps, H.264 + AAC, −14 LUFS. Inhalt nur im sicheren Bereich (`G.SAFE`: oben 11,5 %, unten 22 %, rechts 140 px frei) |
| Länge / Takt | **10 Szenen × 10 Schläge bei 90 BPM = 6,67 s pro Szene, 66,7 s** (über 1 Minute für TikTok) |
| Zwei Looks im Wechsel | ungerade Szenen **Blueprint** (technische Zeichnung), gerade Szenen **Bilderbuch** (Auto/Teile als Figuren) |
| Blueprint | `#0F1640` Hintergrund, Gitter `#1C2A6B`, Linien `#E8ECFF`, Akzent `#E0645A`, saubere Linien |
| Bilderbuch | Papier `#F3EBD9`, Pastell-Diagonalstreifen `#C9D6E0` `#F2D9B8` `#D6E8D0`, Holz `#7A5A3A`, Tinte `#3B2A1E`, Wackel-Linien |
| Figuren | rotes Maskottchen `#E5523F` in Bilderbuch-Szenen; Auto + Teile mit Punktaugen (`carTech`, `carStory`, `engineChar`, `motorChar`, `batteryChar`, `spark`, `flow`, `road`, `gear` in film.js) |
| Schrift | JetBrains Mono, alles klein geschrieben |
| Kopf | Titel oben links, darunter klein `how cars work · part N`; rechts Fortschritts-Badge „n/10“ |
| Bewegung | sanft ease-in-out, langsamer Push-in, Pops mit outBack; Übergänge abwechselnd diagonaler Wipe und harter Schnitt |
| Hook | Szene 1 ab Bild 0 konkrete Handlung + großer Live-Zähler (RPM, MPH, PSI …; Teil 15: Drehzahl 2.400 → 0 an der Ampel) |
| Ende | Szene 10 = Teaser auf Teil N+1 (bildlich) + roter Knopf „follow for part N+1“ |
| Musik | Lo-fi 90 BPM (`Genre.play('lofi')`), Fmaj7 – Em7 – Dm7 – Cmaj7, **jedes Ereignis im Bild hat einen Klick/Blip** (Zeit steht in score.js) |
| Stimme | **Gemini TTS, Stimme Puck, Key `GEMINI_KEY_ATUO_DMAX`** (Ali 13.12. Puck gewählt, 14.12. „nicht ElevenLabs“). Ein Satz pro Szene, startet 0,35 s nach Szenenbeginn, max. 6,1 s, Musik darunter abgesenkt |
| Inhalt | Englisch, sachlich, professionell, keine Gags. Titel/Hook als Alltagsfrage „Why does your car …?“ |

## Kanal
- Konto dmax04105@gmail.com. Englisch. Serie, jede Folge alleine verständlich.
- Rhythmus: **täglich** 18:38 Berlin (geplante Aufgabe „Autos“). Genau 1 Teil pro Tag.
  Liegt in `cars_queue.txt` ein fertiges Video, zuerst das posten (Zeile danach löschen).
- Datei: `videos/HowCarsWork_PartN_<Topic>.mp4`.

## Serienplan
1 Engine ✓ · 2 Manual gearbox ✓ · 3 Automatic ✓ · 4 Differential ✓ · 5 Brakes ✓ · 6 Steering ✓ · 7 Suspension ✓ ·
8 Turbocharger ✓ · 9 Electric motor ✓ · 10 EV battery ✓ · 11 ABS ✓ · 12 Airbags ✓ · 13 Cooling system ✓ · 14 Fuel injection ✓ · 15 Hybrid (neues Design, in Queue)
**Ab Teil 16 (Vorschlag Geld-Check 13.12., Ali kann ändern):** 16 Why do brakes squeal? · 17 Why does your engine need oil? ·
18 Why does a manual car stall? (clutch) · 19 Why do your windows fog up? · 20 Why does your car pull to one side?
Teil N = höchste Nummer in `videos/HowCarsWork_Part*` + 1. Nach dem Posten hier das ✓ setzen.

## Ablauf (neues Design)
Benötigt: Node 22+, ffmpeg, Chrome/Chromium headless (in der Cloud vorhanden). Keine npm-Pakete. Render ~4–5 min.
0. Log unten: heute schon gepostet → nichts tun, kurz melden. Steht etwas in `cars_queue.txt` → direkt Schritt 9 mit diesem Video.
1. Thema in 10 Schritte zerlegen (Blueprint, Bilderbuch, Blueprint, …). Ursache → Wirkung als Kette; jede Szene ein klares Bild mit 3–8 Ereignissen auf Schlägen.
   Hook = Alltagsfrage + großer Zähler. Fakten kurz prüfen.
2. Arbeitsordner: `cp -r tools/cars_explainer/vorlage /tmp/carsN && cd /tmp/carsN`.
3. `score.js`: `SERIES` (`… · part N`), SCENES-Titel, Ereignislisten und `VO`-Texte ersetzen. Uhr, Tempo, Szenenlänge, Akkorde bleiben.
4. `film.js`: nur die 10 Szenen-Funktionen neu zeichnen, Helfer (`carTech`, `carStory`, `engineChar`, `motorChar`, `batteryChar`, `spark`, `flow`, `road`, `gear`)
   wiederverwenden, bei Bedarf neue Teile im selben Stil dazu. Kopf, Hintergründe, Übergänge, Farben, Schrift NICHT ändern.
5. `song.js`: nur den Block „scene sounds“ an die neuen Ereignisse anpassen (gleiche Instrumente: woodTick, pop, ting, blip, thud, noiseSweep).
6. Stimme: 10 Sätze (je 11–17 Wörter) in `prompt.txt` (Kopf mit AUDIO PROFILE / DIRECTOR'S NOTES bleibt, nur TRANSCRIPT ersetzen), dann
   `python3 tts.py prompt.txt voice.wav gemini-3.8-flash-tts Puck` (Key `GEMINI_KEY_ATUO_DMAX` aus Env, nie ausgeben).
   Ist das Kontingent von 3.8 aufgebraucht: `gemini-3.1-flash-tts-preview` (gleiche Stimme Puck). Max. 2 Aufrufe pro Video (Free Tier ~10/Tag).
   Mit `ffmpeg -af silencedetect=n=-40dB:d=0.45` die 9 längsten Pausen finden → `vo/l1.wav … l10.wav` schneiden, Stille vorne/hinten entfernen
   (`silenceremove` + `areverse`). Satz > 6,1 s: `atempo` (max. 1,1).
   Satz 10 immer: „That was part N of How Cars Work. Next: <Thema>? Follow for part N+1!“
7. Prüfen: `node engine/render.js sheet 0 66.6 30 6 --draft` → Blatt ansehen (nichts abgeschnitten, nichts überlappt, Text lesbar).
8. Rendern: `node song.js && node engine/render.js video && node engine/render.js mux && node engine/render.js verify`
   → `out/carsN.mp4` nach `videos/HowCarsWork_PartN_<Topic>.mp4` (unter ~40 MB). Ins Repo nur `score.js`, `song.js`, `film.js`, `vo/`
   nach `tools/cars_explainer/partN_<topic>/` (nicht `engine/`). Committen, pushen (Konflikt: `git pull --rebase`).
9. Posten (**alles über Buffer**, Key aus Env `BUFFER_KEY_FACTPULSE`; kein Make, kein Windsor):
   `post.json` in /tmp: {"niche": "cars", "file": "<nur Dateiname, ohne videos/>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1×, zeigt Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten.
   Captions: Hook-Frage · „Part N of How Cars Work 🚗“ · Erlebnis-Frage · ~9 Hashtags inkl. #howcarswork #cars #fyp; IG mit „Follow for part N+1!“ + #reels.
10. Hier: ✓ im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
11. Meldung an den Nutzer (Deutsch, kurz): Thema, Dauer, Status pro Kanal.

## Was funktioniert (aus den Zahlen, Teil 1–7)
- Jede Folge wächst; Ø-Wiedergabe steigt mit stärkerem Frame-0-Hook + Live-Zählern (RPM, MPH, LB).
- Fortschrittszeile, die eine Geschichte erzählt (Werte poppen auf dem Wort), + ein Aha-Moment (Gleichung/Vergleich).
- Kommentar-Frage als 2 Karten im Outro (z. B. ONE HAND / BOTH HANDS) – Caption-Frage = Erlebnis-, keine Wissensfrage.
- Loop-Ende (letzte 0,6 s blenden in Bild 0). Teaser zeigt das nächste Thema schon bildlich.
- IG-Erstkommentar wird blockiert → nicht versuchen, Frage steht im Video.
- **Ab 14.12. (Geld-Check):** Titel + Hook als Alltagsfrage „Why does your car …?“. Vorderräder/Turbo/Federung brachten
  6,6–10,3 YouTube-Abos je 1.000 Aufrufe, die EV-Folgen bisher 2–3.

## Log (neueste unten, max. 3)
- 2026-12-12 20:20 Teil 12 Airbags, 63,5 s, 480 Credits, über Buffer, echte Sounds: Hook Crash gegen Wand (30 MPH), Körper fliegt weiter,
  Sensor-Kurve + Computer-Schwelle, Zünder + Treibstoff, N2-Gas 30 ms vs. Blinzeln, Entlüftung, 0,1 s + Gurt, 10 Zoll Abstand.
  YouTube 5RF7JyhvbWQ, IG Dg3Iw0lt6MA, TikTok sending. ~8.700 Credits übrig.
- 2026-12-13 18:45 Teil 13 Kühlsystem, 63,5 s, 488 Credits, über Buffer, echte Sounds: Hook Motor-Temperaturzähler bis 2000 °F, Pumpe + Kühlmittel,
  Kühler mit Lamellen, Lüfter (Stand) / Fahrtwind, Thermostat-Ventil öffnet bei 195, Kreislauf, ideal ~200 / Kochen, Tipps (Anzeige, heißer Deckel).
  YouTube y8xZ7LsRM8I, TikTok + IG sending. ~8.290 Credits übrig. ACHTUNG: in post.json "file" nur der Dateiname (ohne videos/).
- 2026-12-14 18:50 Teil 14 Fuel injection, 68,6 s, 498 Credits, über Buffer, echte Sounds: Hook Injektor sprüht in Zylinder, Gemisch-Balken, Vergaser vs. Einspritzung,
  Pumpe + Rail (PSI), Spulenventil + Nebel, Computer 2 MS vs. Blinzeln, Sensoren, Pedal = längere Pulse. YouTube 4Cs2V1Kf5MU, TikTok + IG sending. ~7.320 Credits übrig.
- 2026-12-14 23:30 Teil 15 Hybrid im NEUEN Design gebaut (66,7 s, Gemini Puck), liegt in cars_queue.txt → postet der Lauf am 15.12.
