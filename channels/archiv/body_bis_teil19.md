# TinyTales – „How Your Body Works“ (Kanal-Handbuch)

> **Rendern ist das A und O (Ali 23.12.2026 23:03):** „lass dir einfach fürs rendern mehr zeit … schreib da mehr rein und code mehr und rendere länger … rendern, rendern, rendern, und schreiben und coden damit es gut aussieht.“ Mehr Code in Modelle, Material, Licht und Szenen stecken und länger rendern. Ablauf: `channels/agenten/QUALITAET.md` Punkt 9.

> **Maßstab (Ali 23.12.2026):** mehr Renderzeit, mehr Details, Struktur und Textur; Rendern darf auch 2 Stunden dauern. Vor jedem Video `channels/agenten/QUALITAET.md` abarbeiten (Details Punkt 9, Maßstab Punkt 10, **Abwechslung Punkt 11**).

> **NEUER STIL AB TEIL 20 (Ali 23.12.2026, Go 17:46): Stil L „Haut aufgeschnitten“ in 3D, OHNE MENSCHEN.** Ali: „mach es einfach ohne ein Menschen zu zeigen. nur themenbezogene Stellen zeigen. z.b. hand, dann nur hand, oder haut.“ Keine ganzen Menschen, keine Gesichter, keine Figuren, kein Maskottchen mehr im Bild. Nur das Körperteil oder Organ zum Thema, groß, aufgeschnitten wie die Auto-Close-ups (Schichten auf der Schnittfläche, 3D-Teile ragen heraus, das genannte Teil leuchtet orange, Linie vom Schild zum Teil). **Design-Vorlage: `channels/agenten/massstab/body.jpg`** (von Ali freigegeben): Hautblock auf dunklem Studio-Hintergrund, Gänsehaut-Nahaufnahme, Kältesensor, Muskel im Schnitt. Sie gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11): jedes Thema bekommt sein eigenes aufgeschnittenes Organ und eigenes Licht. Baukasten: `tools/body_look/haut.js` (`skinBlock()`: update goose/signal/flow, glow, at), Prüfstand `tools/body_look/muster_l.js`, 3D-Technik aus `tools/cars_look` (Stage, Overlay, render.mjs), Ablauf wie `tools/cars_fogin`. Neue Organe (Herz, Lunge, Auge …) als eigene Datei in `tools/body_look/` bauen, damit die nächste Folge sie hat. Fertig gebaute Videos im alten Stil (Teil 19) laufen noch ganz normal.

> **Baukasten Stil L, neu ab 24.12.2026 (`tools/body_look/`, Beispiel `tools/body_zahn`):** `netz.js` (`netz()` macht aus einer Distanzfunktion ein glattes Organ, `schnitt()` malt die Schnittfläche), `zahn.js` (`jawCut()` Kieferblock, `gumRow()` Zahnreihe), `dentin.js` (Röhrchen, Zellen, Nervenenden, Haar als Maßstab), `mund.js` (Mundraum), `hirn.js`, `magen.js`, `eis.js` (Eisdiele als Ort, Eiskugeln, Waffeln). Prüfstand `pruef.js`. Freie 3D-Modelle nur ansehen und ausmessen, nie eine fremde Datei oder Textur ins Video oder Repo, nie ein einzelnes Modell 1:1 nachbauen.
> **Teil 21 (Eis und Zähne) ist als Beispielvideo gebaut: im Tageslauf NICHT bauen und NICHT posten,** bis Ali OK sagt. Danach folgt Teil 22: Magenknurren.

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tools/story*/, story_queue.txt, body_arzt_analyse.md und `channels/archiv/` NICHT lesen.

## v3 AB 22.12.2026 – NEUER LOOK, gilt für jeden neuen Teil und geht allem vor, was unten zum Aussehen steht
Ali 22.12.: mehr Details, Beleuchtung, Umgebung, Hintergrund und Textur, alles anschaulich. „Inhaltlich so behalten, aber die Animation so verbessern, dass es wirklich besser aussieht“, Design darf sich deutlich ändern, keine Rückfragen.
**Muster:** `videos/HowBodyWorks_Part17_Goosebumps.mp4`, Quellcode `tools/body_explainer/vorlage/` (= Teil 17 v3). Gleich bleiben: 10 Szenen im Wechsel navy (tech) / hell (story), Takt, Kopf mit Uhr-Pille, Wort-Untertitel, Stimme, Musik, Maskottchen, Arzt-Regeln.
- **Keine Strichmännchen, keine leeren Hintergründe, keine reinen Textlisten.** Jede Szene ist ein gemalter Ort über das ganze Bild (y 0–1920) mit Lichtquelle, Schatten, Textur und Luft (Staub, Schnee, Strahlen). Listen werden zu kleinen lebenden Bildern (Teil 17, Szene 5).
- **Gewebe echt zeigen:** Querschnitte mit Schichten, Gefäßen, Fett, Muskelfasern. Von außen nach innen fahren (Person → Kamera taucht in die Haut).
- **Kein Auto-Zoom mehr.** Hauptmotiv von Hand auf y 470–1262 setzen, Untertitel liegen auf y 1290–1470, darunter läuft die Umgebung weiter. Oben nichts Wichtiges hinter Kopf und Badge (y < 460).
- **Kamera und Schnitt:** `L.cam` mit Zoom/Schwenk, in jeder Szene alle 1–2 s ein neues Ereignis. Zeiten in `score.js` auf die gesprochenen Wörter legen (Wortzeiten stehen in `caps.js`), `song.js` greift auf dieselben Namen zu.
- **Bewegung:** Muskeln, Haare usw. mit `twitch()` (Überschwinger + Ausklingen), nichts linear.
- **Bausteine `look3.js`:** `L.solid` (Form mit Volumen: Verlauf, Textur, Schatten- und Lichtkante, Tinte), `L.limb` (runder Arm/Bein), `L.skin` + `L.unit` (Hautschnitt mit Haarwurzel, Muskel, Drüse, Nerv), `L.fur` (Fell aus Kapseln), `L.hair`, `L.layer` (gemalter Hintergrund, einmal gemalt, `blur` = Tiefenschärfe), `L.cam`, `L.glow`, `L.rays`, `L.dust`, `L.snow`, `L.wind`, `L.tag` (Beschriftung mit Zeiger, mind. 32 px). Texturen: grain, cloud, fiber, wood, skin.
- **Bausteine `film.js`:** `bust` (Person von vorn, `inside` = Röntgenfenster mit Organen), `walker` (geht seitlich), `feline` (Katze/Fuchs), `porcupine`, `navyBase`, `stripes`, `windowFrame`, `study`, `evening`, `desk`, `plant`, `street`, `snowland`, `garden`, `pano`, `veil`, `fadeIn` (blendet ein ganzes Bild ein), `mascot` (steht auf etwas, schwebt nicht).
- **Ablauf:** wie unten, aber in Schritt 4 die 10 Szenen im v3-Look neu zeichnen und passende neue Orte/Organe malen statt Teil 17 zu kopieren. Einzelbilder: `node engine/render.js stills 0.4 5.5 …` (unter 1 s pro Bild), jede Szene an 3–4 Zeitpunkten in voller Größe ansehen.
- **Rendern dauert ~7 min** (`node engine/render.js video 4`), im Hintergrund starten. Danach für den Upload auf unter 40 MB bringen: `ffmpeg -i out/video.mp4 -i out/bodyN.mp4 -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart <Ziel>.mp4`.
- Ins Repo: `film.js score.js song.js caps.js look3.js vo/` nach `tools/body_explainer/partN_<topic>/`. Neue allgemeine Bausteine zusätzlich in `vorlage/look3.js` ergänzen.
- Anatomie-Notiz Haut: Haarmuskel und Talgdrüse liegen auf der Seite, zu der das Haar geneigt ist (v2 hatte die Drüse auf der falschen Seite).
- **Aus v2 weiter gültig:** Text in Szenen nie unter 32 px, große Wort-für-Wort-Untertitel (`node engine/tools/caps.js` vor dem Rendern), Maskottchen unten rechts, Musik deutlich unter der Stimme (duck 0.7).

## ARZT-REGELN (ab Teil 11, Pflicht)
1. **Faktencheck:** jede Zahl und jede Aussage „Zelle X macht Y“ vor dem Rendern prüfen (Lehrbuch-Wissen, StatPearls/NCBI, Kenhub). Im Zweifel weglassen oder „about“. Zahlen mit Bezug sagen („per cell“, „per day“).
   Bekannte Fallen: neue rote Blutkörperchen ≈ 2–3 Mio./s (nicht 11 Mio.); Antigen zum Lymphknoten bringen v. a. **dendritische Zellen**; Antikörper ≈ 2.000/s **pro Plasmazelle**; erste Antikörper erst nach 5–7 Tagen.
2. **Echte Anatomie:** mindestens 1 Szene zeigt den echten Aufbau mit Fachnamen (z. B. epidermis / dermis / subcutis).
3. **Fachwort + Alltagswort** zusammen beschriften (`scab = dried clot`, `granulation tissue` + „why a healing wound looks pink“).
4. **„Das siehst/spürst du selbst“:** mindestens 1 Szene erklärt etwas, das der Zuschauer an sich kennt (rot, warm, Schorf, rosa Narbe, Muskelkater).
5. **Beschriftungen mind. 32 px** (Handy).
6. **Quellen** in die YouTube-Beschreibung: 1–2 Zeilen „Sources: …“ (nur Namen, keine Links mit < >).

## Feste Vorgaben (Format, Takt, Farben, Ton, Inhalt; das Aussehen der Szenen regelt v3 oben)

| Was | Fest |
|---|---|
| Format | 9:16, 1080×1920, 30 fps, H.264 + AAC, −14 LUFS. Inhalt nur im sicheren Bereich (`G.SAFE`: oben 11,5 %, unten 22 %, rechts 140 px frei) |
| Länge / Takt | **10 Szenen × 10 Schläge bei 90 BPM = 6,67 s pro Szene, 66,7 s** (über 1 Minute für TikTok Creator Rewards) |
| Zwei Looks im Wechsel | ungerade Szenen **Blueprint** (Diagramm), gerade Szenen **Bilderbuch** (Geschichte mit Figuren) |
| Blueprint | `#0F1640` Hintergrund, Gitter `#1C2A6B`, Linien `#E8ECFF`, Akzent `#E0645A`, saubere Linien (`crisp`, `box`) |
| Bilderbuch | Papier `#F3EBD9`, Pastell-Diagonalstreifen `#C9D6E0` `#F2D9B8` `#D6E8D0`, Holz `#7A5A3A`, Tinte `#3B2A1E`, handgezeichnete Wackel-Linien |
| Figuren | rotes Maskottchen `#E5523F` in den Bilderbuch-Szenen (schaut zu, jubelt, winkt); Zellen/Keime als freundliche Figuren mit Punktaugen (`germ`, `eater`, `tcell` in film.js) |
| Schrift | JetBrains Mono, alles klein geschrieben |
| Kopf | Titel oben links (Mono 38 px, roter Strich), darunter klein `how your body works · part N`; rechts Fortschritts-Badge „n/10“ |
| Bewegung | sanft ease-in-out, langsamer Push-in, Pops mit outBack; Übergänge abwechselnd diagonaler Wipe und harter Schnitt |
| Hook | Szene 1 zeigt ab Bild 0 eine konkrete Handlung + eine große Zahl, die hochzählt (Teil 10: Splitter + Bakterien 2 → 128) |
| Ende | Szene 10 = Teaser auf Teil N+1 + roter Knopf „follow for part N+1“ |
| Musik | Lo-fi 90 BPM (`Genre.play('lofi')`), Fmaj7 – Em7 – Dm7 – Cmaj7, **jedes Ereignis im Bild hat einen Klick/Blip** (Zeit steht in score.js) |
| Stimme | **Gemini TTS, Stimme Zephyr, Key `GEMINI_KEY_BODY_ICHI`** (Ali 14.12.: „nimm den hinterlegten Key für Body“). ElevenLabs Jessica nicht mehr benutzen. Ein Satz pro Szene, startet 0,35 s nach Szenenbeginn, max. 6,1 s, Musik darunter abgesenkt |
| Inhalt | sachlich, nur erklären, wie der Körper funktioniert. **Keine medizinischen Ratschläge, keine Gesundheitstipps.** |
| Zeit-Uhr | jede Szene hat unter dem Titel eine Uhr-Pille mit der echten Dauer des Schritts (`clock` in SCENES, z. B. `'seconds'`, `'hours – day 3'`, `'up to 1 year'`; Szene 10 `null`). Hat das Thema keinen Ablauf (z. B. Ohr), dann Größe/Menge statt Zeit (`'~1 cm'`, `'×3 million'`) |

## Kanal
- Konto ichiichii631@gmail.com. Englisch. Rhythmus täglich 19:31 Berlin, genau 1 Teil pro Tag.
  Liegt in `body_queue.txt` ein fertiges Video, zuerst das posten.
- Datei: `videos/HowBodyWorks_PartN_<Topic>.mp4`.

## Serienplan
1 Heart ✓ · 2 Lungs ✓ · 3 Brain ✓ · 4 Muscles ✓ · 5 Bones ✓ · 6 Stomach ✓ · 7 Eyes ✓ · 8 Sleep ✓ · 9 Blood ✓ · 10 Immune System ✓ (YouTube offen) ·
11 Skin ✓ (16.12.) · 12 Ears ✓ (17.12.) · 13 Liver ✓ (18.12.) · 14 Kidneys ✓ (19.12.) · 15 Nerves & Reflexes ✓ (20.12.) · 16 Taste (eingeplant 21.12.) · 17 Goosebumps (gebaut 21.12., am 22.12. im v3-Look neu gerendert, eingeplant 22.12., Ende sagt „Next: why you get hiccups“) · 18 Hiccups ✓ (gebaut 22.12. im v3-Look, eingeplant 23.12.) · 19 Yawning
Teil N = höchste Nummer in `videos/HowBodyWorks_Part*` + 1. Nach dem Posten hier das ✓ setzen.

## Ablauf (neues Design)
Benötigt: Node 22+, ffmpeg, Chrome/Chromium headless (in der Cloud vorhanden). Keine npm-Pakete. Render ~4–5 min.
0. Log unten: heute schon gepostet → nichts tun, kurz melden.
1. Thema in 10 Schritte zerlegen (Blueprint, Bilderbuch, Blueprint, …). Ursache → Wirkung als Kette; jede Szene ein klares Bild mit 3–8 Ereignissen auf Schlägen.
   Hook = Widerspruch oder Alltagshandlung („How do you push a door open?“) + große Zahl. **Arzt-Regeln 1–6 oben anwenden.** Für jede Szene die echte Dauer als `clock` notieren.
2. Arbeitsordner: `cp -r tools/body_explainer/vorlage /tmp/bodyN && cd /tmp/bodyN`.
3. `score.js`: `SERIES` (`… · part N`), SCENES-Titel, Ereignislisten und `VO`-Texte ersetzen. Uhr, Tempo, Szenenlänge, Akkorde bleiben.
4. `film.js`: nur die 10 Szenen-Funktionen (Abschnitt „1: …“ bis „10: …“) neu zeichnen, Helfer (`germ`, `eater`, `tcell`, `yShape`, `label`, `neutrophil`, `neuStory`, `platelet`, `skinLayers`) wiederverwenden. `clockPill` zeichnet die Zeit-Uhr automatisch aus `SCENES[].clock`.
   Kopf, Übergänge, Schrift und Untertitel NICHT ändern. Hintergründe werden pro Szene neu gemalt (v3).
5. `song.js`: nur den Block „scene sounds“ an die neuen Ereignisse anpassen (gleiche Instrumente: woodTick, pop, ting, blip, thud, noiseSweep).
6. Stimme: 10 Sätze (je 11–17 Wörter) in **einem** Aufruf, Modell `gemini-3.8-flash-tts`, Stimme `Zephyr`, Key `GEMINI_KEY_BODY_ICHI` (nie ausgeben).
   Prompt: `# AUDIO PROFILE: Warm, bright female science narrator…` / `### DIRECTOR'S NOTES` (Style friendly, clear, gently amazed; Pace moderate;
   „Leave a full two-second pause between the ten lines.“ „Read ONLY the transcript.“) / `#### TRANSCRIPT` mit den 10 Sätzen. Antwort ist WAV (mimeType prüfen).
   Mit `ffmpeg -af silencedetect=n=-40dB:d=0.45` die 9 längsten Pausen finden → `vo/l1.wav … l10.wav` schneiden, Stille vorne/hinten entfernen
   (`silenceremove` + `areverse`). Satz > 6,1 s: Pause im Satz kürzen, dann `atempo` (max. 1,1). Max. 2 Aufrufe pro Video (Free Tier ~10/Tag). Achtung: Gemini liest manchmal eine Zeile doppelt → Abschnittslängen mit der Wortzahl vergleichen (≈ 3 Wörter/s) und Doppler weglassen.
   Satz 10 immer: „That was part N of How Your Body Works. Next: <Thema>. Follow for part N+1!“
7. Prüfen: `node engine/render.js sheet 0 66.6 30 6 --draft` → Blatt ansehen (nichts abgeschnitten, nichts überlappt, Text lesbar).
8. Rendern: `node engine/tools/caps.js && node song.js && node engine/render.js video && node engine/render.js mux && node engine/render.js verify`
   → `out/bodyN.mp4` nach `videos/HowBodyWorks_PartN_<Topic>.mp4` kopieren (unter ~40 MB). Ins Repo nur `score.js`, `song.js`, `film.js`, `caps.js`, `look3.js`, `vo/`
   nach `tools/body_explainer/partN_<topic>/` (nicht `engine/`, das liegt in der Vorlage). Committen, pushen.
9. Posten (Ali 09.12.: **alles über Buffer**, Key `BUFFER_KEY_TINY`; kein Make, kein Windsor):
   `post.json` in /tmp: {"niche": "body", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1×, zeigt Status + Links).
   Bei Fehler nicht blind wiederholen. Nie ein schon gepostetes Video erneut posten.
   Captions: Hook-Frage · „Part N of How Your Body Works 🫀“ · Erlebnis-Frage · ~8 Hashtags inkl. #humanbody #science #fyp; IG mit „Follow for part N+1!“ + #reels.
10. Hier: ✓ im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
11. Meldung an den Nutzer (Deutsch, kurz): Thema, Dauer, Status pro Kanal.

## Was funktioniert (aus den alten Teilen, gilt weiter)
- Hook als Widerspruch und Auflösung später im Video; Ursache → Wirkung sichtbar als Kette; Zähler mit großer Zahl.
- Geld-Check 07.12.: Kreisdiagramme in den ersten 3 s halten schlecht → Bild 0 konkret (Organ/Handlung + Zahl).
- Geld-Check 14.12.: Widerspruch + Alltagshandlung (Teil 4 Muskeln) lief am besten (IG 1.660 Aufrufe, TikTok Ø 20,8 s).
- Teaser verbindet das nächste Thema mit dem aktuellen. IG-Erstkommentar nicht versuchen.

## Log (neueste unten, max. 3)
- 2026-12-21 14:10 Teil 17 Goosebumps gebaut (66,7 s, Zephyr, v2, Titel A), eingeplant 22.12.: TikTok 6b29202a4241eed151a098f1 / IG 6b29202aa4e740bf1588650e um 19:31, YouTube 6b29202b4241eed151a09919 um 20:31. Vorlage = tools/body_explainer/part17_goosebumps. Nächster neuer Teil = 18 Hiccups.
- 2026-12-22 Teil 17 im neuen v3-Look neu gerendert (gleicher Text, gleiche Stimme). Datei in videos/ ersetzt, die geplanten Posts von heute (TikTok/IG 19:31, YouTube 20:31) zeigen auf dieselbe URL, in Buffer nichts geändert. Vorlage = tools/body_explainer/vorlage (v3). Nächster neuer Teil = 18 Hiccups, im v3-Look.
- 2026-12-22 15:35 Teil 18 Hiccups gebaut (66,7 s, Zephyr, v3-Look, Titel B), eingeplant 23.12. 19:31: TikTok 6b2a876bea27113b742f4b24 / IG 6b2a876bf3df2518881939f9, YouTube aus (24-h-Regel). Quellcode tools/body_explainer/part18_hiccups. Nächster neuer Teil = 19 Yawning.
