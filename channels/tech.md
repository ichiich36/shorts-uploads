# Tech – Satisfying-Simulationen & „What if“ (Kanal-Handbuch)

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tech_growth_rules.md und
tech_growth_log.csv NICHT lesen (Archiv; der 2-Stunden-Wächter ist abgeschaltet). Sparsam arbeiten (Claude-Limit).

## Kanal
- Konto Technik200x@gmail.com. Englischer Text, **keine Stimme** (ElevenLabs nicht benutzen → 0 Credits).
- Rhythmus: täglich 17:37 Berlin (geplante Aufgabe „Tech“), genau 1 Video pro Lauf.
- Datei: `videos/Short_NN_<Name>.mp4` (NN = höchste Nummer + 1), 1080x1920, 30 fps, 25–40 s, -14 LUFS, Look beibehalten.

## Ablauf
0. Buffer `list_posts` (Kanal 6b080aac8541f09ecbadb10f, status sent, ab heute 00:00 Berlin): heute schon gepostet → nichts tun, kurz melden.
   `git pull`, Abschnitt „Nachrichten“ in `CLAUDE_AUSTAUSCH.md` lesen (zweite Claude im selben Repo).
1. `tech_queue.txt`: erste Zeile = fertiges Video → posten (Schritt 4), Zeile löschen.
   Steht dort „NOCH NICHT POSTEN (Nutzer gibt frei)“ → überspringen, nicht posten.
2. Sonst NEUES Video, abwechselnd (Typ des letzten Videos steht unten im Log):
   - **What if:** Frage, die noch nicht in `whatif_done.md` steht. Muster `tools/tech/goldcube.py` (neuestes) bzw. `jump.py`, `stack.py`.
     Zahlen per Python nachrechnen (`info`-Befehl im Generator), Schätzungen kennzeichnen. Vergleiche immer **bildlich** als
     Neon-Illustration, ~2,4 s Pause pro Vergleich zum Lesen. Danach Eintrag in whatif_done.md.
   - **Simulation:** Muster `tools/tech/colorwar.py` (neuestes) bzw. `lastball.py`, `breaker.py`.
     Neue Mechanik im Look von „Escape the Rings“ (Regenbogen-Neon-Ring). Seeds/Parameter per `scan` suchen, bis die
     Ereignisse gleichmäßig verteilt sind und der Höhepunkt in den letzten 15 % liegt.
   Generator nach `tools/tech/<name>.py` kopieren und umbauen, NICHT von Grund auf neu schreiben. Nur den Kopf
   (Docstring, Parameter) und die Teile lesen, die geändert werden. Diese Muster haben `info`, `stills t…` und `build out.mp4`
   (paralleles Rendern + Ton + 2-Pass-Loudnorm).
3. 3–4 Standbilder prüfen (Checkliste), dann `python3 tools/tech/<name>.py build videos/Short_NN_<Name>.mp4`.
   Committen, pushen (Konflikt: `git pull --rebase`).
4. Posten mit `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/<Datei>` – je genau 1×, bei Fehler 1× wiederholen:
   **YouTube-Datei bis 26.12. auf ~3 MB komprimieren** (danach ~8 MB), nur für Make; TikTok/Instagram bekommen das Original:
   `ffmpeg -i videos/<Datei> -c:v libx264 -preset slow -b:v <kbps>k -maxrate <kbps>k -bufsize <2×kbps>k -c:a aac -b:a 96k videos/yt/<Datei>`
   (kbps = MB × 8000 / Sekunden − 96), committen, pushen, Raw-URL von `videos/yt/<Datei>` an Make geben.
   Scheitert Make wegen Datenvolumen/Limit (Free-Plan 512 MB/Monat, Reset am 26.): nicht wiederholen, nur melden.
   Instagram nach Timeout nicht am selben Tag wiederholen (Post kommt meist trotzdem an).
   - **YouTube techtbe24:** Make `scenarios_run` 8829688, responsive true, data {channel "tech", video_url, title (englisch,
     Neugier + Emoji + #shorts, ≤ 60 Zeichen, ohne < >), description (Frage, Hashtags, ohne < >), privacy "public"}.
   - **TikTok tech.nik4:** Buffer `create_post`, channelId 6b080aac8541f09ecbadb10f, schedulingType automatic, mode shareNow,
     englische Caption: Hook · Mitmach-Frage · 5 Hashtags inkl. #fyp. Video direkt per URL: assets [{video: {url, metadata:
     {thumbnailOffset ms}}}] (`upload_asset` scheitert mit Berechtigungsfehler, nicht benutzen).
   - **Instagram technik96:** Windsor `execute_action`, connector instagram, account 17841466978824968, action create_video_post,
     params {video_url, caption (Frage + Hashtags inkl. #reels), share_to_feed true, thumb_offset ms = Cover}.
5. Hier 1 Eintrag unter „Log“ (max. 2 Zeilen, Typ What if/Simulation angeben), nur die letzten 4 behalten. Committen, pushen.
6. Meldung an den Nutzer (Deutsch, kurz): welches Video, Status pro Kanal.

## Checkliste Standbilder
- Frame 0: Bewegung + Hook-Text + Mitmach-Zeile („Pick a color 👇“, „Guess the time 👇“, „Guess how high it goes 👇“).
- Sichtbarer Fortschritt (Zähler, „RINGS LEFT 3“, HP), alle 3–5 s ein Ereignis, Höhepunkt in den letzten 15 %.
- Zähler/Text im sicheren Bereich (nicht obere 11 % / untere 22 %), dunkel hinterlegt, nichts verdeckt.
- Ende: Ergebnis + 1 s Teaser des nächsten Videos + „Follow for #N+1“, letzte 0,5 s blenden in Bild 0 (Loop).

## Was funktioniert
- Bestes Video mit Abstand: „Escape the Rings“ (Short_05, 3.688 TikTok-Aufrufe) → Ring-Mechaniken bevorzugen.
- Jeder Treffer = eigener Ton (Pentatonik oder gemeinfreie Melodie, z. B. Grieg) → Musik entsteht aus der Simulation.
  Ali (08.12.): Synth-Sounds klingen künstlich → für NEUE Videos echte Aufnahmen aus `tools/audio/` (`sfxlib.py`), sobald der Ordner auf `main` liegt; bis dahin wie bisher.
- „Wachsende Lücke mit Reset“ statt fester Lücke → gleichmäßiges Tempo statt langer Pausen.
- Mindest-Abprallwinkel 25° verhindert „Wand-Reiten“. Regel in den ersten 2 s mit Popups erklären („+2“, „−1“).
- Stimme nur als kurzes Wort-Meme (z. B. „Egg.“ 1× generieren, Rest lokal pitchen) – nur auf Wunsch des Nutzers.
- **Ab 07.12. (Geld-Check):** viele Aufrufe, kaum Follower (0,04 %; Autos-Serie 0,63 %) → Folgen-Format: „What if #N“ bzw.
  „Simulation #N“ in Titel + Bild 0 (nächste: Simulation #12, What if #7 = Wasser-Kugel), Ende mit Teaser + „Follow for #N+1“. Das
  angekündigte Thema im Log als „Nächstes: …“ notieren und im nächsten Lauf so umsetzen. Zweiter Hit: What if Erdloch (3.770).

## Log (neueste unten, max. 4)
- 2026-12-07 Short_18 Jump on Other Worlds (What if #5, jump.py, 32 s): YouTube Make success, TikTok Buffer sending,
  Instagram Reel 18357177676284942. Nächstes neues Video: **Simulation #11**; nächstes What if: **#6 alles Gold als Würfel** (im Video angekündigt).
- 2026-12-08 Short_19 Hot Potato (Simulation #11, hotpotato.py, 27 s) gepostet: YouTube MxG4ULUx2gM (Make success), TikTok Buffer
  sending, Instagram Reel 18086781068397473. Nächstes neues Video: **What if #6 alles Gold als Würfel** (im Video angekündigt).
- 2026-12-09 Geplante Aufgabe „Tech“ liest jetzt nur noch dieses Handbuch (statt README/QUALITY/IMPROVEMENTS). Nächstes neues Video unverändert: **What if #6 Gold-Würfel**.
- 2026-12-09 Short_20 Gold Cube (What if #6, goldcube.py, 32,5 s) gepostet: YouTube yJih6MMq_X4 (Make success, Datei 2,8 MB), TikTok Buffer
  sending, Instagram Reel 17964817386275087. Nächstes neues Video: **Simulation #12**; nächstes What if: **#7 alles Wasser der Erde als eine Kugel** (im Video angekündigt).
