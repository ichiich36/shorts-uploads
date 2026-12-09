# FactPulse – „How Cars Work“ (Kanal-Handbuch)

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md und
render_part*_reference.py NICHT lesen (Archiv). Sparsam arbeiten: Claude-Wochenlimit und ElevenLabs-Credits sind knapp.

## Kanal
- Konto dmax04105@gmail.com. Englisch, professionell, keine Gags. Serie, jede Folge alleine verständlich.
- Rhythmus: Mo/Mi/Fr/So 18:38 Berlin (geplante Aufgabe „Autos“). Pro Tag höchstens 1 Teil.
- Stimme Todd `g14YnDYCsy3k7XLlcKlO`, `eleven_v4`, generations_count 1, Flow `xot9linTH2GumUUt2pV3`. Nie ein zweiter Take.
- Datei: `videos/HowCarsWork_PartN_<Topic>.mp4`, 1080x1920, 30 fps, 65–70 s (TikTok zahlt nur > 1 min).

## Serienplan
1 Engine ✓ · 2 Manual gearbox ✓ · 3 Automatic ✓ · 4 Differential ✓ · 5 Brakes ✓ · 6 Steering ✓ · 7 Suspension ✓ ·
8 Turbocharger ✓ · 9 Electric motor ✓ · 10 EV battery · 11 ABS · 12 Airbags · 13 Cooling system · 14 Fuel injection · 15 Hybrid
Teil N = höchste Nummer in `videos/HowCarsWork_Part*` + 1. Nach dem Posten hier das ✓ setzen.

## Ablauf
0. Buffer `list_posts` (Kanal 6b0812458541f09ecbadfdb0, status sent, ab heute 00:00 Berlin): heute schon gepostet → nichts tun, melden.
1. Credits: ElevenLabs `account_get_usage`. Nicht mehr sparen (Ali 09.12.): nur wenn < 1.000 übrig → nicht bauen, Ali melden (dann Gemini-Stimme).
2. `tools/cars/script.py`: nur SEGMENTS ersetzen (+ NUM_SYL für Zahlen, SYL_OVERRIDE für Abkürzungen).
   A Hook-Frage + „Part N of our car series.“ … K Teaser Teil N+1 + „Follow for part N+1!“.
   **~1.000 Zeichen** (≈ 165–180 Wörter). Zahlen als Ziffern. `python3 script.py x` zeigt Zeichen + Text. Fakten kurz prüfen.
3. ElevenLabs `creative_generate_speech` (Werte oben, prompt = Text aus Schritt 2) → `creative_get_generations`
   → full_res_url mit curl nach `tools/cars/voice.mp3`.
4. `tools/cars/render.py` umbauen. NICHT komplett lesen: nur Zeilen 1–160 (Setup, Wortzeiten `ws(seg, key)`, BADGES,
   Titel, Follow) und ab `SCENES = ` bis Ende (render_core, Labels, Loop, main). Helfer per `grep -n '^def ' render.py common.py _parts.py`.
   Nur Wortzeiten, Szenen-Funktionen, SCENES, BADGES, LABELS, Titel/Teaser-Texte ersetzen. **Design bleibt.**
   `sfx.py` auf die neuen Wortzeiten anpassen (Struktur bleibt).
5. `cd tools/cars && python3 align.py voice.mp3 && python3 render.py stills <6–8 Zeitpunkte>` → Standbilder prüfen (Checkliste).
6. `python3 tools/build.py tools/cars videos/HowCarsWork_PartN_<Topic>.mp4` (rendert parallel, Ton, -14 LUFS, prüft > 62 s;
   zu kurz → OUTRO in render.py erhöhen, nicht mehr Text). Committen, pushen (Konflikt: `git pull --rebase`).
7. Posten mit `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/<Datei>` – je genau 1×, bei Fehler 1× wiederholen:
   - **TikTok factpulse084:** Buffer `create_post`, channelId 6b0812458541f09ecbadfdb0, schedulingType automatic, mode shareNow,
     metadata.tiktok {title, isAiGenerated true}, assets [{video: {url: Raw-URL, metadata: {thumbnailOffset}}}] (upload_asset hat keine Rechte). Caption: Hook-Frage · „Part N of How Cars Work 🚗“ · Erlebnis-Frage · ~9 Hashtags inkl. #howcarswork #cars #fyp.
   - **YouTube FactPulse90:** Windsor `execute_action`, connector youtube, account 126485 (dmax04105, FactPulse90), action upload_video, params {video_url, title (Hook + Emoji + #shorts,
     ≤ 60 Zeichen, ohne < >), description (Part N, Teaser, Frage, Hashtags, ohne < >), made_for_kids false, privacy_status "public", category_id "27"}.
     Windsor erlaubt nur 1 YouTube-Upload pro Tag fürs ganze Konto (Reset 9:00 Berlin), deshalb nie Autos und Body am selben Tag und nie für Tests.
     Scheitert es am Tageslimit: nicht wiederholen, nicht auf Make ausweichen, nur melden. (Make ist bis 26.12. fast voll; Make bleibt Tech.)
   - **Instagram fact.pulse90:** Windsor `execute_action`, connector instagram, account 17841438794736046, action create_video_post,
     share_to_feed true, thumb_offset ≈ 14000–15500 (stärkstes Bild). Caption mit Hook, „Part N of How Cars Work 🚗“, „Follow for part N+1!“, #reels.
     Danach Zeile „N <Datum>“ an `posted_instagram_cars.txt`.
8. Hier: ✓ im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
9. Meldung an den Nutzer (Deutsch, kurz): Thema, Dauer, Status pro Kanal, Credits.

## Checkliste Standbilder
- Frame 0: sofort Bewegung + Hook-Badge + laufender Zähler (kein leerer Start, kein Logo).
- Jede Aktion im Text ist im Bild sichtbar, genau auf dem Wort (Sound-Effekt auch).
- Kein Text in den oberen 11 % / unteren 22 % oder am Rand; nichts überlappt.
- Keine Szene > 3 s statisch. Stimme klar über den Effekten.

## Was funktioniert (aus den Zahlen, Teil 1–7)
- Jede Folge wächst; Ø-Wiedergabe steigt mit stärkerem Frame-0-Hook + Live-Zählern (RPM, MPH, LB).
- Fortschrittszeile, die eine Geschichte erzählt (Werte poppen auf dem Wort), + ein Aha-Moment (Gleichung/Vergleich).
- Kommentar-Frage als 2 Karten im Outro (z. B. ONE HAND / BOTH HANDS) – Caption-Frage = Erlebnis-, keine Wissensfrage.
- Loop-Ende (letzte 0,6 s blenden in Bild 0). Teaser zeigt das nächste Thema schon bildlich.
- Todd ≈ 15,7–16,9 Zeichen/s → ~1.000 Zeichen = 62–64 s Stimme + 2 s Outro.
- IG-Erstkommentar wird blockiert → nicht versuchen, Frage steht im Video.

## Log (neueste unten, max. 3)
- 2026-12-05 Handbuch + tools/build.py eingeführt (ein Befehl statt Einzelschritte).
- 2026-12-07 Teil 8 Turbolader, 68,5 s, 1.005 Credits: wachsendes System-Schaubild (Turbo, Ladeluftkühler, Wastegate),
  Lag-Graph, Auflösung 1,0 L + Turbo = 1,6 L. Cover 16,5 s (Turbo + Label). Danach 15.144 Credits übrig.
- 2026-12-09 Teil 9 Elektromotor, 66,9 s, 986 Credits: Hook EV vs. Benziner (MPH), Elektromagnet mit Nägeln, Drehfeld
  (N/S wandern, Rotor jagt, RPM bis 20.000), Drehmoment-Graph (voll ab 0 RPM), Rekuperation (Pfeile drehen sich um).
  Cover 23,3 s (Stator/Rotor). Danach ~13.185 Credits übrig.
