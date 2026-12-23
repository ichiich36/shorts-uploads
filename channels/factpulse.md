# FactPulse – „How Cars Work“ (Kanal-Handbuch)

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md und
render_part*_reference.py NICHT lesen (Archiv). Sparsam arbeiten (Claude-Limit).

> **22.12. Ali: NEUER 3D-LOOK, Pflicht für jede neue Folge ab Teil 26** („Animation deutlich verbessern, Inhalt behalten“). Anleitung: **`tools/cars_look/README.md`**, Vorlage: **`tools/cars_tpms_neu/`** (Teil 25).
> Jede Szene ist echtes 3D mit Ort, Licht, Schatten, Textur und Hintergrund. Keine flachen Zeichnungen auf Dunkelblau mehr, auch nicht für Zahlen und Karten.
> Der Abschnitt „Stil-Mix“ und die Hinweise auf `tools/cars/render.py`, `cars_esp`, `cars_cold` und `cars_tpms` unten gelten nur noch als Archiv. Stimme, Länge, Serienplan, Fakten und Posten bleiben wie beschrieben. Das Rendern dauert rund 30 Minuten.
> **22.12. Ali: IMMER VOLLBILD.** „Nicht mehr in so eckigen Box, sondern komplett Fullscreen. Ab jetzt alle Videos für Autokanal immer so.“ Die 3D-Szene füllt 1080 × 1920, kein Rahmen, kein dunkelblauer Hintergrund. Die Vorlage `tools/cars_tpms_neu/` ist fertig darauf umgebaut.
> **22.12. Ali: Close-ups und Autos wie im Land-Cruiser-Video** („die Close-ups brauche ich für den Auto-Kanal, es muss da vorkommen, und die Autos sollen auch so aufgebaut sein“). In **jeder Folge** mindestens 2 aufgeschnittene Close-ups mit bewegten Teilen (`motor.js`, `wheel({cut})` oder neu gebautes Bauteil). Beispielauto im Verkehr ist das **Mittelklasse-SUV ohne Marke** (`suv.js`). Details: `tools/cars_look/README.md`, Abschnitt „Auto und Close-ups“.
> **22.12. Ali: CRASHTEST-DUMMIES in jeder Folge ab Teil 27** („Füge für beide Auto-Channels so Dummies ein, die zum Beispiel für Unfalltests benutzt werden“). Gelber Dummy am Steuer, sobald das Auto fährt oder der Innenraum zu sehen ist, dazu mindestens eine Szene, in der einer am Auto oder Bauteil etwas tut. Baustein `tools/cars_look/dummy.js`, Anleitung im Abschnitt „Crashtest-Dummy“ in `tools/cars_look/README.md`.
> **23.12. Ali: NEUES AUTO, das SUV ist abgelöst** („der SUV sieht nicht gut aus, zu wenige Details“). Beispielauto ab Teil 27 ist die **Mittelklasse-Limousine ohne Marke** (`tools/cars_look/limo.js`). Wo oben oder unten SUV steht, gilt die Limousine. Vorher einmal pro Container `modell/limo.py` laufen lassen.
> **23.12. Ali: DESIGN-VORLAGE freigegeben:** `channels/agenten/massstab/autos.jpg`. Jede neue Folge ab Teil 27 richtet sich nach diesem Bild (Auto, Dummies, Straße, Licht, Detailgrad). Vor dem Bauen ansehen, vor dem Vollrender die eigenen Standbilder daneben legen.
> **23.12. Ali: DUMMY-KOSTÜME eingebaut** (`tools/cars_look/dummy_kostueme.js`). Der normale gelbe Dummy fährt und hilft in jeder Folge, dazu höchstens ein Kostüm pro Folge, der grüne Riese nur als seltener Gag draußen. Regeln: README dort, Abschnitt „Kostüme“.

> **14.12. Ali:** Der neue Blueprint/Bilderbuch-Stil passt bei Autos NICHT („scheint nicht so gut zu sein“). Autos bleibt im **alten Design** (`tools/cars/render.py`).
> Stimme aber **Gemini TTS Puck** mit Key `GEMINI_KEY_ATUO_DMAX`, **kein ElevenLabs mehr**. `tools/cars_explainer/` ist nur Archiv (Probe).

## Kanal
- Konto dmax04105@gmail.com. Englisch, professionell, keine Gags. Serie, jede Folge alleine verständlich.
- Rhythmus: **täglich** 18:38 Berlin (geplante Aufgabe „Autos“, Ali 11.12.: jeder Kanal postet jeden Tag). Genau 1 Teil pro Tag.
- Stimme: **Gemini TTS, Stimme Puck**, Modell `gemini-3.8-flash-tts` (Kontingent leer → `gemini-3.1-flash-tts-preview`), Key `GEMINI_KEY_ATUO_DMAX` (nie ausgeben). Max. 2 Aufrufe pro Video. ElevenLabs/Todd nicht mehr benutzen.
- Datei: `videos/HowCarsWork_PartN_<Topic>.mp4`, 1080x1920, 30 fps, 65–70 s (TikTok zahlt nur > 1 min).

## Serienplan
1 Engine ✓ · 2 Manual gearbox ✓ · 3 Automatic ✓ · 4 Differential ✓ · 5 Brakes ✓ · 6 Steering ✓ · 7 Suspension ✓ ·
8 Turbocharger ✓ · 9 Electric motor ✓ · 10 EV battery ✓ · 11 ABS ✓ · 12 Airbags ✓ · 13 Cooling system ✓ · 14 Fuel injection ✓ · 15 Hybrid ✓ (YouTube fehlt)
**17 Engine oil ist schon FERTIG** (`videos/HowCarsWork_Part17_EngineOil.mp4`, Vorlage für den neuen Enthusiasten-Stil, Ali 15.12. abgenommen).
**Ab Teil 16 (Vorschlag Geld-Check 13.12., Ali kann ändern):** 16 Why do brakes squeal? · 17 Why does your engine need oil? ·
18 Why does a manual car stall? (clutch) · 19 Why do your windows fog up? · 20 Why does your car pull to one side?
Teil N = höchste Nummer **mit ✓ im Serienplan** + 1 (nicht nach Dateien in videos/ zählen, Teil 17 liegt dort schon).
Nach dem Posten hier das ✓ setzen. **Nach dem Posten von Teil 16:** Zeile `HowCarsWork_Part17_EngineOil.mp4` in `cars_queue.txt` eintragen (postet der nächste Lauf), Teil 17 dann ✓.
**Vorproduziert 16.12. (Übergabe):** Teil 18 Abwürgen (`videos/HowCarsWork_Part18_WhyCarsStall.mp4`, Stil-Mix, Quellcode tools/cars_stall/), Teil 19 Beschlagene Scheiben (`videos/HowCarsWork_Part19_FoggedWindows.mp4`, Stil-Mix, tools/cars_fog/), Teil 20 Pull (`videos/HowCarsWork_Part20_PullsToOneSide.mp4`) und Teil 21 ESP (`videos/HowCarsWork_Part21_ESP.mp4`, Stil-Mix) sind fertig.
Reihenfolge: 16 (Lauf baut) → 17 → 18 → 19 → 20 → 21 (je aus `cars_queue.txt`, ein Teil pro Tag, nach dem Posten die nächste Datei eintragen). Danach neu bauen ab 22 (immer im Stil-Mix, siehe unten).
**Teil 22 Hydroplaning ist FERTIG** (16.12., `videos/HowCarsWork_Part22_Hydroplaning.mp4`, Stil-Mix, Quellcode tools/cars_aqua/) und in Buffer für **20.12. 18:38** eingeplant, dazu Teil 17 Öl am **21.12.** und Teil 21 ESP am **22.12.** (je 18:38, IDs in VORPRODUZIERT.md). Nicht nochmal posten.
Die Regel „höchste ✓ + 1“ gilt wieder ab 23. Teil 18 lief am 16.12. (TikTok/IG, YouTube Tageslimit) vorgezogen.
**Teil 23 Why brakes squeal** gebaut 17.12. (`tools/cars_squeal/`, Stil-Mix: Ampel-Szene + Sattel-Schnitt), eingeplant **17.12. 18:38**. Nächster neuer Teil = 24 (Vorschlag: Why do tires lose pressure in winter?). Teil 16 entfällt (Thema = Teil 23).

**Teil 24 Why cars won't start in the cold** gebaut 20.12. (`tools/cars_cold/`, Stil-Mix: verschneites Tilt-Shift-Auto + Batterie-Schnitt), Titel B, eingeplant **23.12.** TT/IG 18:38, YT 19:48. Nächster neuer Teil = 25 (Why your tire light comes on in winter, im Video angekündigt), Vorlage tools/cars_cold.

**Teil 25 Why your tire light comes on in winter** gebaut 21.12. (`tools/cars_tpms/`, Stil-Mix: Frost-Auto + Rad-Schnitt mit TPMS-Sensor), Titel A, eingeplant **24.12.** TT/IG 18:38, YT 19:58. Nächster neuer Teil = 26 (Why winter tires stop so much shorter, im Video angekündigt), Vorlage tools/cars_tpms_neu (3D-Look).

**Teil 26 Why winter tires stop so much shorter** gebaut 22.12. (`tools/cars_wintertires/`, erste Folge im 3D-Vollbild mit SUV ohne Marke, Reifen-Close-ups, neu `wheel({ sipes: 1 })`), Titel B, eingeplant **23.12.** TT/IG 18:38 (TikTok 6b2a6ada8c14d634a863b795 / Instagram 6b2a6ada3471993f9bff5074), **YouTube ausgesetzt** (YT-Slots bis 24.12. belegt, QUALITAET.md Punkt 7). Nächster neuer Teil = 27 (Why your windshield fogs up from the inside, im Video angekündigt; Teil 19 behandelte beschlagene Scheiben im alten Stil, also neuer Blickwinkel: Taupunkt, Lüftung, Klimaanlage), Vorlage tools/cars_wintertires. Stimme: Puck las diesmal keine Anweisung mit, war aber mit 85 s zu lang → Pausen auf 0,22 s gekürzt, atempo 1.1.

## Musik: KEINE (15.12.)
Teil 14 wurde auf YouTube **weltweit gesperrt**: Content-ID-Anspruch „Ancient Monuments – LowMile“ (We Are Era Music AB) auf das Musikbett
`tools/audio/music/documentary/01_history_documentary.mp3` (Pixabay, lief seit Teil 11 unter jeder Folge). Darum:
- Autos hat **kein Musikbett** mehr: nur Stimme + echte Effekte + Motorgeräusch (`tools/cars/sfx.py` setzt `MU` auf 0, nicht ändern).
- Keine Bibliotheks-Musik und keine Buffer-/TikTok-/Instagram-Musik zufügen. Der gesperrte Track ist in `sfxlib` blockiert (`BLOCKED_MUSIC`).
- Teil 15 und 17 in `videos/` sind schon ohne Musik neu gemischt (Bild unverändert).

## Stil für Auto-Fans (Ali 15.12., gilt ab Teil 16)
Zuschauer = Auto-Enthusiast, der weiß, wie ein Motor aussieht. Vorlage: Teil 17 (`tools/cars/render.py`).
- **Echte Bauteile statt Symbolkästen.** Motor = Schnitt mit Kolben + Ringen, Pleuel, Kurbelwelle + Gegengewicht, Nocken, Ventilen + Federn, Ölwanne
  (`engine()` + Kamera `V`/`cam()` in render.py wiederverwenden). Bremse = Scheibe, Sattel, Beläge, Kolben; Kupplung = Schwungrad, Scheibe, Druckplatte usw.
  Bewegung physikalisch richtig (Kurbeltrieb, Übersetzungen); Zeitlupe/Übertreibung ehrlich beschriften („SLOW MOTION“, „NOT TO SCALE“).
- **Bild füllen:** Hauptbauteil ~80 % der Breite, Kamera zoomt per `CAM_KEYS` auf das Detail, über das gerade gesprochen wird (`clip_top()` hält die Titelzone frei).
- **Fachzahlen pro Folge (mind. 4)**, auf dem Wort: RPM, PSI/bar, °F, MPH, mm, ms; live gerechnet wo möglich. Fakten prüfen, Fans merken Fehler.
- **Hook = Problem/Schaden** (Motor frisst sich fest, Bremse glüht, Motor würgt ab) mit Ton, nicht nur eine Frage.
- Fachbegriffe benutzen und kurz erklären (TDC, Wastegate, Lambda …), keine Kinder-Bilder („two hearts“).
- **Kommentar-Frage = Fan-Streitfrage** (0W-20 vs 5W-30, Handschalter vs Automatik, Keramik vs Stahl), nicht „Ever …?“.
- Ein-/Ausblenden immer mit echter Transparenz: `fade_draw()` bzw. `chip/counter/readout` mit k (machen das jetzt selbst). Nie Farbe×k auf dunkle Füllung (ergab schwarze Kästen).
- Stimme: im AUDIO PROFILE „Confident male car enthusiast and mechanic talking to fellow gearheads“, Style „energetic, precise, genuinely fascinated by engines“.

## ARCHIV (ersetzt durch den 3D-Look vom 22.12.) – Stil-Mix: Straße + Technik in 3D (Ali 15.12., PFLICHT in jeder Folge, ohne dass Ali es extra sagt)
- **Hauptteil bleibt immer der alte Stil** (`tools/cars/render.py`). Einzelne Szenen wechseln den Look:
  - **Auf der Straße** (Fahrmanöver, Verkehr, Autobahn): Tilt-Shift-Miniatur (Spielzeug-Diorama, Sonne, navy Schatten,
    schmales Schärfeband, Drauf- und Schrägsicht, Markierungen als Leuchtlinsen im Asphalt, nie Straßenperspektive).
  - **Komplexe Mechanik** (was im Bauteil passiert): Cel-Shading-Cutaway (heller Grund, Toon-Shading, Konturen,
    Farbe nach Baugruppe, Flüssigkeit/Kraft fließt sichtbar, ehrliche Zeitlupe).
- **Nie im Vollbild**, sondern in einem **abgerundeten Rahmen** (x 50–1030, y 455–1395) auf dem **alten Hintergrund**.
  Kopfzeile, Badge und Untertitel bleiben. Rahmen blendet auf und zu, Draufsicht innen und außen im gleichen Maßstab (48 px/m).
- **Jede Folge:** Hook = die ersten ~5 s 3D-Szene im Rahmen (Rahmen schließt bei „Part N“) **plus 1–2 Stil-Mix-Szenen**
  bei der wichtigsten Erklärung. Fehlt das, ist die Folge nicht fertig.
- Vorlagen + Anleitung: `tools/cars_esp/README.md` (Teil 21 ESP: Tilt-Shift + Cel), `tools/cars_pull/` (Teil 20 Pull).
  Für eine neue Folge den Ordner kopieren (statt `tools/cars`), Szenen/Wortzeiten tauschen. 3D-Rendern ~10 Min.

## Ablauf
0. Log unten: heute schon gepostet → nichts tun, kurz melden.
1. Liegt in `cars_queue.txt` ein Video: nur das posten (Schritt 7), Zeile danach löschen.
2. `tools/cars/script.py`: nur SEGMENTS ersetzen (+ NUM_SYL für Zahlen, SYL_OVERRIDE für Abkürzungen).
   A Hook-Frage + „Part N of our car series.“ … K Teaser Teil N+1 + „Follow for part N+1!“.
   **~1.000 Zeichen** (≈ 165–180 Wörter). Zahlen als Ziffern. `python3 script.py x` zeigt Zeichen + Text. Fakten kurz prüfen.
3. Stimme: `python3 tools/cars_explainer/vorlage/tts.py /tmp/prompt.txt /tmp/voice.wav gemini-3.8-flash-tts Puck`.
   prompt.txt = Kopf aus `tools/cars_explainer/vorlage/prompt.txt` (AUDIO PROFILE / DIRECTOR'S NOTES), aber statt „two-second pause“:
   „Natural short pauses between sentences, no long breaks.“, dann `#### TRANSCRIPT` + alle Segmente als ein Absatz.
   → `ffmpeg -i /tmp/voice.wav -c:a libmp3lame -q:a 2 tools/cars/voice.mp3`. Puck ≈ 15,4 Zeichen/s → ~900 Zeichen = 58 s Stimme (OUTRO füllt auf 63,5 s).
   Prüfen, dass er nur den Text liest (Anfang + Ende anhören/transkribieren).
4. **Ab 22.12.: `tools/cars_tpms_neu` kopieren und nach `tools/cars_look/README.md` bauen.** Früher: **Stil-Mix-Vorlage** (`tools/cars_esp` oder `tools/cars_pull`, siehe oben) in einen neuen Ordner kopieren und dort `render.py` umbauen (gleicher Aufbau wie `tools/cars/render.py`). NICHT komplett lesen: nur Zeilen 1–130 (Setup, Wortzeiten `ws(seg, key)`, BADGES,
   Titel, Follow) und ab `# ---- engine cutaway` bis Ende (Motor-Schnitt, Kamera, Szenen, render_core, Loop, main). Helfer per `grep -n '^def ' render.py common.py _parts.py`.
   Nur Wortzeiten, Szenen-Funktionen, SCENES, BADGES, LABELS, Titel/Teaser-Texte ersetzen. **Design bleibt.**
   `sfx.py` auf die neuen Wortzeiten anpassen (Struktur bleibt).
5. `cd tools/cars && python3 align.py voice.mp3 && python3 render.py stills <6–8 Zeitpunkte>` → Standbilder prüfen (Checkliste).
6. `python3 tools/build.py tools/cars_<thema> videos/HowCarsWork_PartN_<Topic>.mp4` (rendert parallel, Ton, -14 LUFS, prüft > 62 s;
   zu kurz → OUTRO in render.py erhöhen, nicht mehr Text). Committen, pushen (Konflikt: `git pull --rebase`).
7. Posten (Ali 09.12.: **alles über Buffer**, ein Buffer-Konto pro Nische, Key aus Env `BUFFER_KEY_FACTPULSE`; kein Make, kein Windsor mehr):
   `post.json` in /tmp schreiben: {"niche": "cars", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1× öffentlich, zeigt danach Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten (auch nicht als Test).
   Captions: Hook-Frage · „Part N of How Cars Work 🚗“ · Fan-Streitfrage · ~9 Hashtags inkl. #howcarswork #cars #fyp; IG mit „Follow for part N+1!“ + #reels.
8. Hier: ✓ im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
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
- 2026-12-14 22:50 Teil 15 Hybrid im ALTEN Design neu gebaut (63,5 s, erstmals Gemini Puck statt Todd), liegt in cars_queue.txt → postet der Lauf am 15.12.
- 2026-12-15 18:45 Teil 15 Hybrid aus Warteschlange gepostet (63,5 s, Gemini Puck, ohne Musik). TikTok 7719586884275539239 ✓, IG Dg-lfbJOk7y ✓,
- 2026-12-17 12:35 Teil 23 Why brakes squeal (69,9 s, Gemini Puck 1 Aufruf, ohne Musik, Stil-Mix nach cars_aqua) gebaut und für 17.12. 18:38 eingeplant: TikTok 6b23c8234e080d02477840a9, YouTube 6b23c823ef9a4ad72be3711e, IG 6b23c8244e080d02477840aa.
- 2026-12-20 12:50 Teil 24 Kalte Batterie (63,5 s, Gemini Puck, ohne Musik, Stil-Mix nach cars_squeal, Titel B) für 23.12. eingeplant: TikTok 6b27bbc2cdca2b4c2a7d62e8, IG 6b27bbc2425e7504c49e9e03 (18:38), YouTube 6b27bbc3c7a6e541bd2f2b50 (19:48).
- 2026-12-21 13:40 Teil 25 Reifenlampe (63,7 s, Gemini Puck, ohne Musik, Stil-Mix nach cars_cold, Titel A) für 24.12. eingeplant: TikTok 6b290d427730a6ffb0e163a1, IG 6b290d437730a6ffb0e163c6 (18:38), YouTube 6b290d445697d6cc92118ba8 (19:58).
