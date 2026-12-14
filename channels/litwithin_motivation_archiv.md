# Lit From Within (Motivations-Kanal) – Handbuch

Englische Motivations-Shorts, 9:16. Handle überall **litwithin.daily**. Ali hat Stil, Stimme und Länge festgelegt.

## Format
- **Länge 20–35 s.** Ali: kurz, solange der Kanal klein ist. 1-Minuten-Versionen erst ab ca. 10k Followern, weil TikTok Creator Rewards nur Videos ab 1 Minute bezahlt.
- 1080×1920, 30 fps, −14 LUFS, H.264 crf 21 (die Datei muss unter ~40 MB bleiben).
- **GRÖSSEN (Ali, 10.12.):** echte Proportionen, Hand ≈ 2/3 Schuh, Wecker passt in eine Hand, Nahaufnahme vergrößert alles gleich; vor dem Rendern jedes Objekt an Hand/Kopf/Körpergröße prüfen (Details litwithin_kritik.md, Abschnitt Größen und Proportionen; Maßstab PX = 21 px/cm in szene09.py).
- **NEUER STANDARD ab Video 05 (Ali, 10.12.): `channels/litwithin_kritik.md` Regeln 1–13 und Referenz-Code `tools/litwithin/lib.py` (`solid()` für Figur mit Volumen und gefüllte, deckende Objekte), `szene09.py`, `szene13.py`.** Nahaufnahmen und wechselnde Kameras, kein Gitterboden, Farbverlauf kaltes Blau → Gold, starker Einstieg in Sekunde 1, Text nie über Figur/Hauptaktion. Die Beschreibung darunter (Strichfigur, Gitterboden) gilt nur noch für 01–04.
- **Alter Look (01–04):** fast schwarz, perspektivisches Bodenraster, leuchtende weiße Strichfigur (Strichstärke 21 px, Kopfradius 46, nicht dünner, Ali fand dünn schlecht), Fenster mit Blitz, Spotlights. Requisiten in mattem Grau. Siehe `tools/litwithin/filmbase.py` (room, void, spotlight, add_figure, POSES).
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

## Posten (täglich 17:07, ohne Vorschau, außer Ali schreibt „stopp“)
**Ab 09.12. alle drei Netzwerke über Buffer (eigenes Lit-Konto, API), Make und Windsor für Lit NICHT mehr nutzen** (Ali, 09.12.):
`python3 tools/upload/buffer_post.py --niche lit --video-url https://raw.githubusercontent.com/ichiich36/shorts-uploads/claude/project-thread-k1qsra/videos/<Datei> --title "<Titel mit Emoji> #shorts" --text "<Caption #hashtags>" --thumb-offset 2000`
- Schlüssel: Env `BUFFER_KEY_LITWITHIN` (nie ausgeben). Kanäle prüfen: `--niche lit --list` (youtube „lit within daily“, tiktok + instagram „litwithin.daily“).
- Original-Datei verwenden, keine _yt-Kopie mehr nötig. Ohne `--due-at` = sofort. Pro Netzwerk genau ein Versuch; nach ~1–2 min mit `--status <ids>` prüfen und IDs/Links in die Queue schreiben.
- Nie doppelt: vorher Queue und `--status`/Buffer prüfen, ob heute schon gepostet wurde (04 wurde am 09.12. abends vorgezogen).

## Titel und Hashtags
- Titel: kurzer Hook aus dem Skript + Emoji, auf YouTube mit #shorts.
- Hashtags (5–7): #motivation #discipline #mindset #selfimprovement #motivationalvideo #grindset #fyp (TikTok).

## Themenliste (abhaken in der Queue)
01 Nobody is coming (10 s, nicht gepostet) · 02 Nobody is coming (30 s) · 03 Discipline beats motivation · 04 The 5 AM version of you · 05 Your comfort zone is a cage · 06 1% better every day · 07 Fall 7 times, stand up 8 · 08 Pain of discipline vs. pain of regret · 09 Stop waiting for Monday · 10 Your future self is watching · 11 Consistency beats talent · 12 It's not too late · 13 Win the morning, win the day · 14 Hard choices, easy life · 15 You don't need permission · 16 Rest, but don't quit · 17 Be the person you needed · 18 Silence the doubt · 19 Small steps still move you · 20 Nobody sees the work at night

## Bausteine und Erfahrungen (Stand 09.12.)
- **Video 04 (`film_04.py`): Metaphern-Ideen weiterverwenden, aber im neuen Stil von `lib.py` neu zeichnen (keine Strichfigur, kein Drahtgitter):** zwei Ichs (graues liegendes Ich + leuchtendes Ich, Pose `lie`), Skyline (`skyline()`), Treppe mit Schritten (`stairs_pts`, Pose `stepA`), Sonne/Mond (`sun()`), Kette am Bett und Kette reißt (`chain_layer(..., broken_at, spread)`), Ausreden-Wörter fliegen weg (`text_layer`), gestrichelter Turm + Ziegel (nie gebaut), Spiegel mit leuchtendem Spiegelbild, graues Ich wird beim Gehen hell (`col` von GREY nach Weiß), Uhr auf 5:00, Gipfel mit Armen hoch (`mountain_pts`). Graue/gedimmte Figur: `add_figure(..., col=GREY, power=.35)`.
- Ablauf 04: Skript + Prompt 5 min, Stimme 1 Versuch, Szenen schreiben ~15 min, Stills an je einem Zeitpunkt pro Szene prüfen (`stills t1 t2 …`), Render 2:10 min (4 Kerne), Ton `ton_real.py` 3 s.
- Stolperfallen: Gipfel/hohe Requisiten nicht über y≈600 (sonst unter den Untertiteln); Sonne nicht hinter die Figur legen (überstrahlt); Wörter-Wand rechts von der Figur starten, sonst überlappen sie vor dem Aufprall.
- `glitch.py` (neu): markiert nur laute Bursts (RMS > 0,35) oder einen kurzen, rauschigen letzten Abschnitt; „s“-Laute mitten im Satz sind kein Fehler. Bei 04 kam wieder ein Burst am Ende (23,86 s), VCUT 23,84.

## Bausteine neuer Standard (Stand 10.12., Video 06)
- `tools/litwithin/fig.py`: Ganzkörper-Figur mit Volumen in echten Maßen (1,79 m), Maßstab `U` = px/cm. Posen `STAND`, `ARMS_UP`, `SIT`, `SLUMP`, `KNEEL` (Winkel in Grad, 0 = unten, 90 = vorne, 180 = oben), `face` ±1, `hface` = Blick zurück. `feet_y()` für Bodenkontakt, `leg_ik(hip, knöchel, U)` stellt Füße exakt auf Stufen/Boden.
- `tools/litwithin/v06/film_06.py`: Ziegel 21 × 6,5 cm (`brick3d`, `brick_rects`, `draw_bricks` = eine Mauer in einem `solid()`-Aufruf), Hand von oben auf dem Ziegel (`hand_top`), Staub (`dust`), Ziegeltreppe 28/15 cm (`stairs_rects`) mit Gehen per IK (`step_pose`), Sonne mit Scheibe.
- `lib.camera()` klemmt jetzt den Ausschnitt an den Bildrand (vorher Spiegelungen unten im Bild, wenn der Mittelpunkt tief lag).
- `lib.caption(..., wt=[...])`: echte Wort-Startzeiten statt gleichmäßiger Verteilung.
- `tools/litwithin/align.py stimme.mp3 "transcript"`: Wortzeiten offline (pip install pocketsphinx), zeigt auch, was NACH dem Transkript noch gesprochen wird. **Achtung:** Am 10.12. hat Gemini die Regieanweisung „Joyful explosion: full power, cheering, triumphant“ am Ende mit vorgelesen; glitch.py merkt das nicht. Immer align.py laufen lassen und VCUT hinter das letzte Transkript-Wort setzen. In den DIRECTOR'S NOTES keine Doppelpunkt-Sätze am Ende, die wie Text klingen.
- Gemini-Textmodelle (für Transkription) waren am 10.12. abends alle 503; align.py braucht kein Netz.
- Renderzeit: ~3 s pro Frame und Kern, 23 s Video ≈ 10 min mit Pool(4).

## Bausteine (Stand 11.12., Video 07)
- `fig.py` neu: `ik2()` (Zwei-Glied-IK), `arm_to()` (Hände exakt auf Boden/Objekt), Posen `ALL4` (Vierfüßler, Hüfte `HIP_ALL4` cm über Boden) und `KNEE_UP` (Kniestand), `walk_pose(dist, U, x0, boden)` für Gehen und Treppen.
- `v07/film_07.py`: Sturm-Bausteine `rain()`, `bolt()` (Blitz), `wet_ground()` (nasser Boden mit Spiegelung), `splash()`, Sturz/Aufstehen als Ablauf `fall_state(t)` / `rise_state(t)`, Faust (`shot_hard`), Handabdrücke in Aufsicht (`handprint`).
- **Gehen:** Bei `camera()` mit Zoom 1 kann die Kamera nicht seitlich folgen (Klemme am Bildrand). Deshalb die Welt verschieben (`x0 = 380 - dist * U`), die Figur bleibt im Bild.
- **Stimme zu kurz:** Gemini spricht kurze Skripte sehr schnell (07 v1: 14 s statt 22 s). In den Notes „take your time, speak slower, one-second pauses“ und lieber 1–2 Sätze mehr. Am Ende der Notes „Read ONLY the transcript“, dann wurde keine Regieanweisung mehr vorgelesen.

## Bausteine (Stand 12.12., Video 08)
- `v08/film_08.py`: Hantel 10 kg (`dumbbell_side` liegend, `dumbbell_end` in der Hand von der Seite), Stein 100 × 80 cm (`stone`), Kette mit 6 × 3,5-cm-Gliedern (`chain`), Fußfessel (`shackle`), Faust um den Griff (`fist_on_bar`), Raum mit Lichtkegel (`room`).
- Objekte, die die Figur in der Hand hält: erst `joints()` berechnen, Objekt zeichnen, dann `figure()` (sonst verdeckt das Objekt die Hand).
- **Stimme zu kurz trotz „slower“:** 08 kam mit 14 s, dann 18 s. `tools/litwithin/pausen.py stimme.mp3 VCUT out.mp3 0.45 t1 t2 …` fügt an den Satzgrenzen Stille ein (Stimme selbst bleibt gleich), danach `align.py` neu laufen lassen. 08: 17,8 s → 21,4 s.
- Zeitplan: vor dem Posten `python3 /tmp/zeitplan.py lit` (Alis PLAN_EINSTELLUNGEN.md), das nächste Video gleich mit `--due-at` für morgen einplanen.

## Bausteine (Stand 13.12., Video 09)
- `v09/film_09.py`: Wandkalender 30 × 42 cm mit Aufdruck (`calendar`, Text als Druck aus dem Blatt ausgespart, `glow_k` für leuchtendes Blatt), abgerissene Blätter (`flying_page`), Wanduhr Ø 30 cm mit Zeigern (`clock`), Sofa im Profil (`couch`, Sitzhöhe 45 cm) mit Sitzfigur (`seated`, Füße per IK), Tür 90 × 200 cm, die aufgeht und Licht hereinlässt (`shot_door`), Rennen (`walk_pose` mit stride 130 und angewinkelten Armen).
- Nahaufnahmen von Einzelobjekten (Kalender, Uhr) mit U ≈ 19–21, damit das Objekt das halbe Bild füllt (Regel 1); bei U 13 wirkte es zu klein.

## Bausteine (Stand 14.12., Video 10)
- `v10/film_10.py` importiert Bausteine direkt aus `v08/film_08.py` (Hantel) und `v09/film_09.py` (Sofa, Sitzfigur): `sys.path` auf die Ordner setzen, `import film_08 as F8`. So nichts neu schreiben.
- Zweite Figur in der Ferne (`future`): gleiche Körpergröße, nur kleineres U und höherer Boden (hinterer Boden `far_ground`), damit sie weiter weg wirkt statt kleiner. Verblassen über `dim` (Farbe Richtung kaltes Grau), nicht nur über `lit`, sonst leuchtet der Rand weiter.
- Faust an Faust (`fist`): bei U 12 wirkten die Fäuste winzig, mit U 19 füllen sie die Bildmitte.
- Gemini-Stimme: Skripte unter ~45 Wörtern werden zu kurz (10: 13 s). Lieber 55–60 Wörter schreiben und danach mit `pausen.py` auf 21–23 s bringen.

