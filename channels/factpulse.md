# FactPulse – „How Cars Work“ (Kanal-Handbuch)

> **Rendern ist das A und O (Ali 23.12.2026 23:03):** „lass dir einfach fürs rendern mehr zeit … schreib da mehr rein und code mehr und rendere länger … rendern, rendern, rendern, und schreiben und coden damit es gut aussieht.“ Mehr Code in Modelle, Material, Licht und Szenen stecken und länger rendern. Ablauf: `channels/agenten/QUALITAET.md` Punkt 9.

> **Maßstab (Ali 23.12.2026):** mehr Renderzeit, mehr Details, Struktur und Textur; Rendern darf 3 bis 5 Stunden dauern (QUALITAET.md Punkt 12). Vor jedem Video `channels/agenten/QUALITAET.md` abarbeiten (Details Punkt 9, Maßstab Punkt 10, **Abwechslung Punkt 11**).

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei und `tools/cars_look/README.md` reichen für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, `channels/archiv/` NICHT lesen.

> ## Gültige Regeln für jede neue Folge ab Teil 27 (Stand 23.12.2026, geht vor allem weiter unten)
> 1. **Design-Vorlage:** `channels/agenten/massstab/autos.jpg` (von Ali freigegeben). Sie gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11). Vor dem Bauen ansehen, vor dem Vollrender die eigenen Standbilder daneben legen. Arbeitsweise: `channels/agenten/QUALITAET.md` Punkt 9 und 10.
> 2. **Anleitung:** `tools/cars_look/README.md`, **Kopiervorlage:** `tools/cars_pedal/`. Alles ist echtes 3D mit Ort, Licht, Schatten, Textur und Hintergrund, keine flachen Zeichnungen.
> 3. **Immer Vollbild** 1080 × 1920, kein Rahmen, kein dunkelblauer Hintergrund (Ali 22.12.).
> 4. **Auto (ab Teil 28):** **Ab der Folge nach Teil 28: SUV `x5m.js` (Entscheidung Ali 24.12.: „ich nehme x5“; Bedienung in `tools/cars_look/README.md`), Sandfarbe (Standard), Felgen `ypaar` (Ali: „top“, nicht ändern), eigener Grill statt der Nieren (Ali: „ändere es leicht“). Einmal pro Container `modell/x5m.py` laufen lassen (3 min). Bei Elektro-Themen `x5m({ ev: true })` (kein Auspuff, geschlossener Grill, Akku im Röntgenblick). Braucht eine Szene zwei Autos (Vergleich, Abstand, Unfall, Spiegel), ist das zweite `xc.js` (dunkelblau, `modell/xc.py` bauen). Kein Emblem, kein Name, auch nicht in Text, Titel oder Hashtags.** *Teil 28 noch mit:* sportliche Limousine `sportlimo.js` (Ali 23.12. 18:10: „nimm einfach die E-Klasse und kopiere es so gut wie möglich“; ersetzt den Schafter-Wunsch). Seitenlinie nach der E-Klasse, Front und Heck eigene Entwürfe: keine Spieldaten, kein Stern, kein Logo, kein Name, auch nicht in Text, Titel oder Hashtags. Standard Schwarz matt, dazu Dunkelblau (`BLUE`), Candy-Rot als zweite Farbe für dunkle Szenen. Einmal pro Container `modell/sportlimo.py` laufen lassen. Farbe, Licht und Ort wechseln weiter von Folge zu Folge. **Teil 25, 26 und 27 bleiben, wie sie sind** (alte Limousine `limo.js`), und eine schon gepostete Folge wird nie neu gebaut (Ali 23.12.).
> 5. **Close-ups:** mindestens 2 aufgeschnittene Bauteile mit bewegten Teilen pro Folge (Ali 22.12.).
> 6. **Dummies:** Der gelbe Crashtest-Dummy ist die Person der Reihe und hilft oder fährt, wo es passt. Kostüme (`dummy_kostueme.js`) sind eine Möglichkeit, keine Pflicht und kein fester Gag, der grüne Riese bleibt selten. Der Sprechertext bleibt sachlich.
> 6a. **Abwechslung (Ali 23.12.2026):** Ein Lob ist keine Vorlage. „Baue jetzt nicht alle Videos darauf auf … kannst weiterhin so kreativ sein, die Freiheit hast du.“ Ort, Tageszeit, Wetter, Licht und Ideen wechseln von Folge zu Folge. Die Schneenacht mit Mond, die Werkstatt und die Winterstraße sind Beispiele und nicht der Standard-Hintergrund. Vor dem Bauen die letzten 3 Folgen ansehen und bewusst etwas anderes wählen. Fest sind nur Auto, Grad an Details, Vollbild und Lesbarkeit.
> 7. **Nacht, Schnee, Panne:** fertige Bausteine `nacht.js` und `panne.js`, wenn das Thema passt. Kein Standard: Ort, Wetter und Tageszeit wechseln von Folge zu Folge.
> 8. Stimme, Länge, Serienplan, Fakten und Posten bleiben wie unten beschrieben. Der frühere Stil-Mix (Rahmen, dunkelblauer Hintergrund) ist Archiv.

> **14.12. Ali:** Der Blueprint/Bilderbuch-Stil passt bei Autos NICHT. **ElevenLabs** wird nicht mehr benutzt.

## Kanal
- Konto dmax04105@gmail.com. Englisch, professionell, keine Gags im Sprechertext. Serie, jede Folge alleine verständlich.
- Rhythmus: **täglich** 18:38 Berlin (geplante Aufgabe „Autos“, Ali 11.12.: jeder Kanal postet jeden Tag). Genau 1 Teil pro Tag.
- Stimme: **Gemini TTS, Stimme Puck**, Modell `gemini-3.8-flash-tts` (Kontingent leer → `gemini-3.1-flash-tts-preview`), Key `GEMINI_KEY_ATUO_DMAX` (nie ausgeben). **Ab Teil 28 in 2 Blöcken aufnehmen** (je höchstens 35 s, Schnitt am Satzende, Pegel angleichen, 0,6 s Pause; Funktionen `teile` und `putzen` aus `tools/cars_compare/stimme_gemini.py`), sonst klingt die Stimme zum Schluss atemlos (Ali 23.12.). Danach muss `tools/cars_compare/stimme_verlauf.py <voice.wav>` „gleichmaessig“ melden, und mindestens alle 5 s braucht es eine Satzpause ab 0,25 s. Max. 2 Aufrufe pro Video. ElevenLabs/Todd nicht mehr benutzen.
- Datei: `videos/HowCarsWork_PartN_<Topic>.mp4`, gestaltet auf 1080x1920, gepostet in 1440x2560, 30 fps, 65–70 s (TikTok zahlt nur > 1 min). **Vor dem Einplanen immer `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).**

## Serienplan
Teile 1 bis 30 sind gebaut und gepostet oder eingeplant, nichts davon nochmal bauen: 1 Engine · 2 Manual gearbox · 3 Automatic · 4 Differential · 5 Brakes · 6 Steering · 7 Suspension · 8 Turbocharger · 9 Electric motor · 10 EV battery · 11 ABS · 12 Airbags · 13 Cooling system · 14 Fuel injection · 15 Hybrid · 16 entfällt (Thema = 23) · 17 Engine oil · 18 Why cars stall · 19 Fogged windows · 20 Pulls to one side · 21 ESP · 22 Hydroplaning · 23 Brake squeal · 24 Won't start in the cold · 25 Tire light in winter · 26 Winter tires · 27 Windshield fog · 28 Yellow headlights · 29 Warm up in winter · 30 Brake pedal shakes
Neuer Teil = höchste gebaute Nummer + 1, der Reihe nach. Nach dem Bauen hier eine Zeile, ältere Zeilen in die Liste oben kürzen.

**Teil 30 Why does your brake pedal shake?** gebaut 26.12. (`tools/cars_pedal/`, 70,0 s, erste Folge direkt in 1440 × 2560 gerendert; Orte **nasse Herbststraße mit Kürbisstand und Ampel** (`tools/cars_look/herbst.js`) und **Werkstatt im Abendrot**; Close-ups: ABS-Block mit Ventilen, Bremsscheibe mit aufgeschnittenem Sattel, Messuhr, Haar unter dem Mikroskop (`tools/cars_look/bremse.js`); Gag: Kürbis mit Dummy-Zeichen rollt auf die Straße und wird später über den Zebrastreifen getragen), Titel A, eingeplant **26.12.** 18:38 (TikTok 6b2f83ee73b72b98a40a3309 / Instagram 6b2f83eeb240e18b87dd6bf4 / YouTube 18:38 (6b2f83ef6a8dfd2bf7254054)). Nächster neuer Teil = 31 (Should you shift to neutral at a red light?, im Video angekündigt). Herbststraße und Abendwerkstatt in Teil 31 nicht wiederholen. Kopiervorlage ist jetzt `tools/cars_pedal`.

**Teil 29 Should you warm up your engine in winter?** gebaut 25.12. (`tools/cars_warmup/`, 63,5 s, erste Folge mit `x5m.js` in Sand; Ort **Berghütte am Frostmorgen und Passstraße** (`tools/cars_look/berghuette.js`); Close-ups: aufgeschnittener Zylinder mit Ölfilm und Benzintropfen, offener Motor mit Ölwegen (`zylinder.js`), Vergaser; Gag: Schneemann mit Dummy-Zeichen, fährt später mit), Titel B, eingeplant **25.12.** TT/IG 18:38 (TikTok 6b2e68822b0a871074d015f7 / Instagram 6b2e68823b7750b7ea8cd408), **YouTube ausgesetzt** (laut zeitplan.py frühestens 25.12. 20:08). Nächster neuer Teil = 30 (Why does your brake pedal shake?, im Video angekündigt; Teil 11 erklärte ABS im alten Stil, also neuer Blickwinkel: ABS-Rattern oder verzogene Scheibe, woran man es unterscheidet). Berghütte und Schnee in Teil 30 nicht wiederholen.

**Teil 28 Why old headlights turn yellow** gebaut 24.12. (`tools/cars_headlight/`, 63,5 s, einzige Folge mit `sportlimo.js`; Ort **Strandpromenade am hellen Mittag und in der Nacht**; Close-ups: Streuscheibe aufgeschnitten mit Schutzlack, UV-Strahlen und Molekülketten, Scheinwerfer aufgeschnitten mit gestreutem Licht (`tools/cars_look/scheinwerfer.js`); Gags: Hammer auf Glas und Kunststoff, Eule mit leuchtenden Augen im Dunkeln), Titel B, auf Alis Wunsch vorgezogen auf **24.12. 22:00** TT/IG (zuerst 25.12. 18:38; erste IDs TikTok 6b2d0dea19ced2050ab385b0 / Instagram 6b2d0deaa67e7d5caa8fffb5), **YouTube ausgesetzt** (laut zeitplan.py frühestens 25.12. 20:08). Nächster neuer Teil = 29 (Should you warm up your engine in winter?, im Video angekündigt), ab da Hauptauto `x5m.js`. Strandpromenade und Nachtküste in Teil 29 nicht wiederholen.

**Teil 27 Why your windshield fogs up from the inside** gebaut 23.12. (`tools/cars_fogin/`, erste Folge mit Limousine und Dummies von Anfang an; neuer Ort **Parkhaus im Morgenregen** (`tools/cars_look/parkhaus.js`), Close-ups: Frontscheibe aufgeschnitten mit Wassermolekülen und Tropfen, Klimakasten aufgeschnitten (`klima.js`: Gebläse, Verdampfer, Wärmetauscher, Ablauf); Gag: Finger-Smiley in der beschlagenen Scheibe; Stimme mit `stimme_pruefen.py` geprüft: OK; **23.12. v2:** Ali hörte bei Sekunde 59 lautes Rauschen: Gemini-TTS hatte 0,2 s Störgeräusch (-4 dB) ans Ende gehängt, abgeschnitten, Video in beiden Posts getauscht (`HowCarsWork_Part27_WindshieldFog_v2.mp4`); `tools/cars_fogin/vo.py` schneidet das jetzt selbst ab (`strip_tail`)), Titel A, eingeplant **24.12.** TT/IG 18:38 (TikTok 6b2bd108ff3a78fdea500bd8 / Instagram 6b2bd1092753ca5a68070ccb), **YouTube ausgesetzt** (24.12. 19:58 YT ist Teil 25, QUALITAET.md Punkt 7). Nächster neuer Teil = 28 (Why old headlights turn yellow, im Video angekündigt). Parkhaus und Morgenregen in Teil 28 nicht wiederholen.

**Teil 26 Why winter tires stop so much shorter** gebaut 22.12. (`tools/cars_wintertires/`, am 23.12. mit Limousine, Dummies und reparierter Stimme neu gebaut und im Post getauscht, Datei nur in shorts-videos: `HowCarsWork_Part26_WinterTires_v2.mp4`; zuerst im 3D-Vollbild mit SUV ohne Marke, Reifen-Close-ups, neu `wheel({ sipes: 1 })`), Titel B, eingeplant **23.12.** TT/IG 18:38 (TikTok 6b2a6ada8c14d634a863b795 / Instagram 6b2a6ada3471993f9bff5074), **YouTube ausgesetzt** (YT-Slots bis 24.12. belegt, QUALITAET.md Punkt 7). Nächster neuer Teil = 27 (Why your windshield fogs up from the inside, im Video angekündigt; Teil 19 behandelte beschlagene Scheiben im alten Stil, also neuer Blickwinkel: Taupunkt, Lüftung, Klimaanlage), Vorlage tools/cars_wintertires. **Neu gebaut 23.12.:** Die Stimme hatte 18 s Regieanweisung mitgelesen (deshalb die 85 s), jetzt abgeschnitten, dazu Limousine und Dummies. Seitdem Pflicht: `tools/stimme_pruefen.py`.

## Musik: KEINE (15.12.)
Teil 14 wurde auf YouTube **weltweit gesperrt**: Content-ID-Anspruch „Ancient Monuments – LowMile“ (We Are Era Music AB) auf das Musikbett
`tools/audio/music/documentary/01_history_documentary.mp3` (Pixabay, lief seit Teil 11 unter jeder Folge). Darum:
- Autos hat **kein Musikbett** mehr: nur Stimme + echte Effekte + Motorgeräusch (`tools/cars/sfx.py` setzt `MU` auf 0, nicht ändern).
- Keine Bibliotheks-Musik und keine Buffer-/TikTok-/Instagram-Musik zufügen. Der gesperrte Track ist in `sfxlib` blockiert (`BLOCKED_MUSIC`).
- Teil 15 und 17 in `videos/` sind schon ohne Musik neu gemischt (Bild unverändert).

## Stil für Auto-Fans (Ali 15.12., gilt ab Teil 16)
Zuschauer = Auto-Enthusiast, der weiß, wie ein Motor aussieht. Inhaltliches Vorbild: Teil 17. Aussehen: 3D-Look oben.
- **Echte Bauteile statt Symbolkästen.** Motor = Schnitt mit Kolben + Ringen, Pleuel, Kurbelwelle + Gegengewicht, Nocken, Ventilen + Federn, Ölwanne. Bremse = Scheibe, Sattel, Beläge, Kolben; Kupplung = Schwungrad, Scheibe, Druckplatte usw.
  Bewegung physikalisch richtig (Kurbeltrieb, Übersetzungen); Zeitlupe/Übertreibung ehrlich beschriften („SLOW MOTION“, „NOT TO SCALE“).
- **Bild füllen:** Das Hauptbauteil ist groß im Bild, die Kamera geht auf das Detail, über das gerade gesprochen wird.
- **Fachzahlen pro Folge (mind. 4)**, auf dem Wort: RPM, PSI/bar, °F, MPH, mm, ms; live gerechnet wo möglich. Fakten prüfen, Fans merken Fehler.
- **Hook = Problem/Schaden** (Motor frisst sich fest, Bremse glüht, Motor würgt ab) mit Ton, nicht nur eine Frage.
- Fachbegriffe benutzen und kurz erklären (TDC, Wastegate, Lambda …), keine Kinder-Bilder („two hearts“).
- **Kommentar-Frage = Fan-Streitfrage** (0W-20 vs 5W-30, Handschalter vs Automatik, Keramik vs Stahl), nicht „Ever …?“.
- Stimme: im AUDIO PROFILE „Confident male car enthusiast and mechanic talking to fellow gearheads“, Style „energetic, precise, genuinely fascinated by engines“.

## Ablauf
0. Log unten: heute schon gepostet → nichts tun, kurz melden.
1. Liegt in `cars_queue.txt` ein Video: nur das posten (Schritt 7), Zeile danach löschen.
2. `script.py` im Ordner der neuen Folge: nur SEGMENTS ersetzen (+ NUM_SYL für Zahlen, SYL_OVERRIDE für Abkürzungen).
   A Hook-Frage + „Part N of our car series.“ … K Teaser Teil N+1 + „Follow for part N+1!“.
   **~1.000 Zeichen** (≈ 165–180 Wörter). Zahlen als Ziffern. `python3 script.py x` zeigt Zeichen + Text. Fakten kurz prüfen.
3. Stimme: `python3 tools/cars_explainer/vorlage/tts.py /tmp/prompt.txt /tmp/voice.wav gemini-3.8-flash-tts Puck`.
   prompt.txt = Kopf aus `tools/cars_explainer/vorlage/prompt.txt` (AUDIO PROFILE / DIRECTOR'S NOTES), aber statt „two-second pause“:
   „Natural short pauses between sentences, no long breaks.“, dann `#### TRANSCRIPT` + alle Segmente als ein Absatz.
   → `ffmpeg -i /tmp/voice.wav -c:a libmp3lame -q:a 2 tools/cars_<thema>/voice.mp3`. Puck ≈ 15,4 Zeichen/s → ~900 Zeichen = 58 s Stimme (OUTRO füllt auf 63,5 s).
   **Pflicht:** `python3 tools/stimme_pruefen.py` (QUALITAET.md Punkt 3), er darf nur den Text lesen.
4. **Bild nach `tools/cars_look/README.md`** (Abschnitt „Neue Folge“): neueste Folge im 3D-Look kopieren (zurzeit `tools/cars_wintertires/`), Shots, Wortzeiten, Titel, Badges und `sfx.py` anpassen.
5. `align.py voice.mp3`, dann Standbilder prüfen (Checkliste unten, QUALITAET.md Punkt 10), dann voll rendern.
6. `python3 tools/build.py tools/cars_<thema> videos/HowCarsWork_PartN_<Topic>.mp4` (rendert parallel, Ton, -14 LUFS, prüft > 62 s;
   zu kurz → OUTRO in render.py erhöhen, nicht mehr Text). Committen, pushen (Konflikt: `git pull --rebase`).
7. Posten (Ali 09.12.: **alles über Buffer**, ein Buffer-Konto pro Nische, Key aus Env `BUFFER_KEY_FACTPULSE`; kein Make, kein Windsor mehr):
   `post.json` in /tmp schreiben: {"niche": "cars", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1× öffentlich, zeigt danach Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten (auch nicht als Test).
   Captions: Hook-Frage · „Part N of How Cars Work 🚗“ · Fan-Streitfrage · ~9 Hashtags inkl. #howcarswork #cars #fyp; IG mit „Follow for part N+1!“ + #reels.
8. Hier: eine Zeile im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
9. Meldung an den Nutzer (Deutsch, kurz): Thema, Dauer, Status pro Kanal.

## Checkliste Standbilder
- Frame 0: sofort Bewegung + Hook-Badge + laufender Zähler (kein leerer Start, kein Logo).
- Jede Aktion im Text ist im Bild sichtbar, genau auf dem Wort (Sound-Effekt auch).
- Kein Text in den oberen 11 % / unteren 22 % oder am Rand; nichts überlappt.
- Keine Szene > 3 s statisch. Stimme klar über den Effekten.

## Was funktioniert (aus den Zahlen, Teil 1–7)
- Jede Folge wächst; Ø-Wiedergabe steigt mit stärkerem Frame-0-Hook + Live-Zählern (RPM, MPH, LB).
- Fortschrittszeile, die eine Geschichte erzählt (Werte poppen auf dem Wort), + ein Aha-Moment (Gleichung/Vergleich).
- Kommentar-Frage als 2 Karten im Outro (ab 15.12. als Fan-Streitfrage, z. B. 0W-20 / 5W-30).
- Loop-Ende (letzte 0,6 s blenden in Bild 0). Teaser zeigt das nächste Thema schon bildlich.
- IG-Erstkommentar wird blockiert → nicht versuchen, Frage steht im Video.
- **Ab 14.12. (Geld-Check):** Titel + Hook als Alltagsfrage „Why does your car …?“. Vorderräder/Turbo/Federung brachten
  6,6–10,3 YouTube-Abos je 1.000 Aufrufe, die EV-Folgen bisher 2–3.

## Log (neueste unten, max. 3)
- 2026-12-24 13:20 Teil 28 Vergilbte Scheinwerfer (63,5 s, Gemini Puck 2 Blöcke, ohne Musik, 3D-Vollbild, Titel B) für 25.12. 18:38 eingeplant: TikTok 6b2d0dea19ced2050ab385b0, IG 6b2d0deaa67e7d5caa8fffb5, YouTube ausgesetzt.
- 2026-12-25 13:59 Teil 29 Warmlaufen im Winter (63,5 s, Gemini Puck 2 Blöcke, ohne Musik, 3D-Vollbild, Titel B) für 25.12. 18:38 eingeplant: TikTok 6b2e68822b0a871074d015f7, IG 6b2e68823b7750b7ea8cd408, YouTube ausgesetzt.
- 2026-12-26 10:08 Teil 30 Bremspedal zittert (70,0 s, Gemini Puck 2 Blöcke, ohne Musik, 3D-Vollbild in 1440 × 2560, Titel A) für 26.12. 18:38 eingeplant: TikTok 6b2f83ee73b72b98a40a3309, IG 6b2f83eeb240e18b87dd6bf4, YouTube 6b2f83ef6a8dfd2bf7254054.
