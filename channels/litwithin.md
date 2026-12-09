# Lit From Within (Motivations-Kanal) – Handbuch

Englische Motivations-Shorts, 9:16. Handle überall **litwithin.daily**. Ali hat Stil, Stimme und Länge festgelegt.

## Format
- **Länge 20–35 s.** Ali: kurz, solange der Kanal klein ist. 1-Minuten-Versionen erst ab ca. 10k Followern, weil TikTok Creator Rewards nur Videos ab 1 Minute bezahlt.
- 1080×1920, 30 fps, −14 LUFS, H.264 crf 21 (die Datei muss unter ~40 MB bleiben).
- **Look:** fast schwarz, perspektivisches Bodenraster, leuchtende weiße Strichfigur (Strichstärke 21 px, Kopfradius 46, nicht dünner, Ali fand dünn schlecht), Fenster mit Blitz, Spotlights. Requisiten in mattem Grau. Siehe `tools/litwithin/filmbase.py` (room, void, spotlight, add_figure, POSES).
- **Untertitel** oben (y≈250), InterDisplay Black, weiß leuchtend, **ein rotes Schlüsselwort pro Satz**, Wörter poppen im Takt der Sprache auf. Stile: pop (normal), slam (ein Wort, riesig), soft (leise Stellen).
- Pro Satz eine eigene Szene, harter Schnitt auf jeden Satz, Blitz und Wackler auf den Höhepunkten.
- Ende: „…get up / go“-Moment mit großem Blitz, dann eine Ausblende (loopt gut).
- **Ton ab Video 04 (Ali, 08.12.): nur echte Musik und echte Soundeffekte aus `tools/audio` (sfxlib.py, Pixabay-Lizenz), keine Synth-Sounds mehr.** Vorlage `tools/litwithin/ton_real.py`: Musikbett `A.music('motivation'|'piano'|'dark'|'epic'|'tension', DUR)` + `A.duck`, Whoosh auf Schnitten, Donner am Anfang, Riser → Boom auf den letzten Satz. Extra-Effekte pro Satz in timing.json unter "sfx" (z.B. clock, heartbeat, alarm, footsteps, ambience/rain). `ton_lang.py` (Synth) nur noch für 02/03.

## Stimme (fest)
- Gemini **gemini-3.8-flash-tts**, Stimme **Aoede**, Regie „fröhlich-energisch, große Dynamik, laut ↔ leise“. Vorlage: `tools/litwithin/prompt_02_nobody.txt` (nur DIRECTOR'S NOTES und TRANSCRIPT anpassen).
- `python3 tools/litwithin/tts.py prompt.txt stimme.mp3`. Key `DEFAULT_GEMINI_API_KEY`, nie ausgeben.
- Free Tier: ca. 10 Anfragen/Tag/Modell, Reset gegen 9:00 Berlin. **Max. 2 Versuche pro Video.** Bei 429: Video vom Vortag (Queue) posten und Ali Bescheid geben.
- **Stolperfalle:** Gemini hängt manchmal ein lautes Rauschen ans Ende. Immer `python3 tools/litwithin/glitch.py stimme.mp3` laufen lassen. Es listet die Sprech-Abschnitte und gibt `VCUT` aus, wo geschnitten werden muss.

## Ablauf pro Video
1. Thema aus der Themenliste unten nehmen (nichts wiederholen), Skript mit 60–85 Wörtern schreiben: Hook im ersten Satz, kurze Sätze, ein leiser Moment, ein Höhepunkt am Ende.
2. Prompt schreiben, Stimme erzeugen, `glitch.py` laufen lassen → Abschnitte + VCUT.
3. `timing.json` schreiben (Format wie `timing_est.json`: key, text, v0, v1 in Stimm-Sekunden, red, style, size). Die Abschnitte aus glitch.py den Sätzen zuordnen. Wenn zwei Sätze in einem Abschnitt liegen, an der leisesten Stelle teilen.
4. Szenen: `film_lang.py` kopieren und die Szenen-Zweige (`if k == ...`) für das neue Skript anpassen. Bausteine wiederverwenden (Uhr, Kiste, Sofa, Wecker, Tür, Blitz aus der Hand, Liegestütze, Gehen, Rennen, Knien, Aufstehen, Arme hoch).
5. `python3 film.py timing.json sheet raster.jpg` → 18 Standbilder prüfen (nichts abgeschnitten, Figur steht auf dem Boden, Untertitel lesbar), dann `python3 film.py timing.json video stumm.mp4`.
6. `python3 tools/litwithin/ton_real.py stimme.mp3 timing.json VCUT ton.wav [stimmung]` (Extra-Effekte per "sfx" in timing.json), dann `ffmpeg -i stumm.mp4 -i ton.wav -c:v libx264 -crf 21 -c:a aac -b:a 192k -shortest -movflags +faststart videos/LitWithin_NN_Thema.mp4`.
7. Eintrag in `channels/litwithin_queue.md` mit Status „bereit“, Titel, Beschreibung und Hashtags.
Benötigt: `pip install opencv-python-headless`.

## Posten (täglich 17:00, ohne Vorschau, außer Ali schreibt „stopp“)
Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/claude/project-thread-k1qsra/videos/<Datei>`
- **TikTok** litwithin.daily über Buffer (Video per URL direkt in create_post: assets [{video:{url, metadata:{thumbnailOffset:2000}}}], mode shareNow; upload_asset ist nicht freigegeben): Org `6b154926b6e912eb835320c3`, Kanal `6b170c215ead0a865d4a9da1`, isAiGenerated true. Danach mit get_post prüfen, ob der Status „sent“ ist.
- **Instagram** litwithin.daily über Windsor: connector `instagram`, account `17841451477223342`, create_video_post, share_to_feed true.
- **YouTube (Ali, 09.12.):** Sobald Buffer `list_channels` einen YouTube-Kanal „Lit Within Daily“ zeigt, YouTube **über Buffer** posten: create_post mit Video per URL, metadata.youtube {type "short", title (Emoji + #shorts), categoryId "22", privacy "public", isAiGenerated true}, mode shareNow (Buffer Free: max. 2 YouTube-Posts/Tag) – dann Make für Lit **nicht mehr** nutzen. **Bis dahin** über Make-Szenario 8829688, Route „motivation“ (channel="motivation", video_url, title, privacy "public", description; Ausgabe video_id; landet bei „lit within daily“, geprüft 08.12.), aber das Video **vorher auf ~3 MB komprimieren** (Make hat bis 26.12. nur ~56 MB frei): `ffmpeg -i X.mp4 -c:v libx264 -b:v <3*8000/Sekunden-96>k -maxrate <dasselbe>k -bufsize <2x>k -preset slow -c:a aac -b:a 96k -movflags +faststart videos/<Name>_yt.mp4`, committen, pushen und diese Datei-URL an Make geben. TikTok/Instagram bekommen die volle Datei.
- Der Bau-Kanal postet um 16:57 über dasselbe Make-Szenario. Dieser Lauf startet erst um 17:07, damit sich die beiden nicht in die Quere kommen.

## Titel und Hashtags
- Titel: kurzer Hook aus dem Skript + Emoji, auf YouTube mit #shorts.
- Hashtags (5–7): #motivation #discipline #mindset #selfimprovement #motivationalvideo #grindset #fyp (TikTok).

## Themenliste (abhaken in der Queue)
01 Nobody is coming (10 s, nicht gepostet) · 02 Nobody is coming (30 s) · 03 Discipline beats motivation · 04 The 5 AM version of you · 05 Your comfort zone is a cage · 06 1% better every day · 07 Fall 7 times, stand up 8 · 08 Pain of discipline vs. pain of regret · 09 Stop waiting for Monday · 10 Your future self is watching · 11 Consistency beats talent · 12 It's not too late · 13 Win the morning, win the day · 14 Hard choices, easy life · 15 You don't need permission · 16 Rest, but don't quit · 17 Be the person you needed · 18 Silence the doubt · 19 Small steps still move you · 20 Nobody sees the work at night

## Bausteine und Erfahrungen (Stand 09.12.)
- **Video 04 (`film_04.py`) ist die neueste Vorlage mit Metaphern-Szenen:** zwei Ichs (graues liegendes Ich + leuchtendes Ich, Pose `lie`), Skyline (`skyline()`), Treppe mit Schritten (`stairs_pts`, Pose `stepA`), Sonne/Mond (`sun()`), Kette am Bett und Kette reißt (`chain_layer(..., broken_at, spread)`), Ausreden-Wörter fliegen weg (`text_layer`), gestrichelter Turm + Ziegel (nie gebaut), Spiegel mit leuchtendem Spiegelbild, graues Ich wird beim Gehen hell (`col` von GREY nach Weiß), Uhr auf 5:00, Gipfel mit Armen hoch (`mountain_pts`). Graue/gedimmte Figur: `add_figure(..., col=GREY, power=.35)`.
- Ablauf 04: Skript + Prompt 5 min, Stimme 1 Versuch, Szenen schreiben ~15 min, Stills an je einem Zeitpunkt pro Szene prüfen (`stills t1 t2 …`), Render 2:10 min (4 Kerne), Ton `ton_real.py` 3 s.
- Stolperfallen: Gipfel/hohe Requisiten nicht über y≈600 (sonst unter den Untertiteln); Sonne nicht hinter die Figur legen (überstrahlt); Wörter-Wand rechts von der Figur starten, sonst überlappen sie vor dem Aufprall.
- `glitch.py` (neu): markiert nur laute Bursts (RMS > 0,35) oder einen kurzen, rauschigen letzten Abschnitt; „s“-Laute mitten im Satz sind kein Fehler. Bei 04 kam wieder ein Burst am Ende (23,86 s), VCUT 23,84.
