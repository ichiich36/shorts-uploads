<<<<<<< HEAD
# IT-Kanal (früher „Lit From Within“, Motivation) – Handbuch

**Ali, 14.12.2026: Der Motivations-Kanal wird zum IT-Kanal. Schwerpunkt: IT-Themen.**
Die Konten bleiben dieselben (Handle litwithin.daily, Buffer-Konto „lit“). Das alte Motivations-Handbuch liegt archiviert in
`channels/litwithin_motivation_archiv.md` (+ `litwithin_motivation_kritik_archiv.md`) und gilt **nicht mehr**:
keine Motivation, keine Strichfigur, kein Glow-Look, keine Stimme Aoede.

## DER STIL IST FEST: 1 zu 1 wie das Beispielvideo (Ali: „mir gefällt der Stil sehr“)
Ali will genau diesen Look in jedem Video, ohne Abweichung. **Nicht „verbessern“, nicht neu erfinden.**

- Vorlage (hochkant, so wird gepostet): `videos/IT_Sample_Browser_Rendering_9x16.mp4`
- Gleiches Video quer (Alis Original-Beispiel): `videos/IT_Sample_Browser_Rendering_16x9.mp4`
- Quellcode der Vorlage: `tools/itchannel/browser_explainer/` (score.js, song.js, film.js, index.html, assets/, vo/, engine/)

**Jedes neue Video = Kopie dieses Ordners.** Nur der Inhalt der Szenen (was gezeichnet wird) und die Sprechtexte ändern sich.
Alles Folgende bleibt exakt gleich (Code dafür nicht anfassen):

| Was | Fest |
|---|---|
| Format | **9:16, 1080×1920, 30 fps** (Ali 14.12.), H.264 + AAC, −14 LUFS. Alles im `G.SAFE`-Bereich (oben 11,5 %, unten 22 %, rechts 140 px frei) |
| Länge / Takt | **6 Szenen × 10 Schläge bei 90 BPM = 6,67 s pro Szene, 40 s gesamt** |
| Zwei Looks im Wechsel | Szene 1, 3, 5 **Technik/Blueprint**, Szene 2, 4, 6 **Story/Bilderbuch** |
| Blueprint | Hintergrund `#0F1640`, Gitter `#1C2A6B` (40 px, jede 5. Linie dicker), Linien `#E8ECFF`, Akzent `#E0645A`, gedimmt `rgba(232,236,255,0.45)`. Scharfe, saubere Linien (Funktion `crisp`/`box`), keine Wackel-Linien |
| Bilderbuch | Papier `#F3EBD9`, pastellige Diagonalstreifen `#C9D6E0`, `#F2D9B8`, `#D6E8D0`, Holz `#7A5A3A`, Tinte `#3B2A1E`, handgezeichnete Wackel-Linien (`G.rrect`, `G.ellipse`, `G.poly`), Papier-Textur |
| Maskottchen | das rote Maskottchen `#E5523F` (`Ch.claude` mit `G.C.claude = '#E5523F'`), in jeder Story-Szene dabei, reagiert (schaut, hüpft, jubelt, winkt) |
| Schrift | **JetBrains Mono** (assets/), alles klein geschrieben |
| Titel | oben links, klein, kleingeschrieben, Mono 38 px, kurzer roter Strich darunter (70 px) |
| Fortschritts-Badge | oben rechts, Kreis r = 42, Ring 8 px füllt sich während der Szene, innen „n/6“ |
| Bewegung | sanft, immer ease-in-out (`ease.inOutCubic`), langsamer Push-in 2,5 % pro Szene, Pops mit `outBack` |
| Übergänge | abwechselnd: **diagonaler Wipe** (0,55 s, drei farbige Streifen an der Kante) und **harter Schnitt**, auf dem Takt |
| Musik | weicher Lo-fi, **90 BPM**, `Genre.play('lofi')`, Akkorde Fmaj7 – Em7 – Dm7 – Cmaj7, Vinyl/Tape (`Genre.fx('lofi')`) |
| Klicks und Blips | **jedes Ereignis im Bild hat seinen Ton** (Tippen = woodTick, Teil fällt = Sinus-Blip in C-Pentatonik, Paket = pop, Ergebnis = ting, Wipe = leiser Whoosh). Zeit steht in score.js, Bild und Ton lesen dieselbe Zeit |
| Stimme | **männlich, Gemini TTS Charon, von Ali am 14.12. abgenommen („Stimme passt so“), nicht wechseln**. Ruhiger, freundlicher Erklärer. Ein Satz pro Szene, startet 0,35 s nach Szenenbeginn, max. 6,2 s, Musik wird darunter abgesenkt (`MIX.duck`, depth 0.45, Stimme Gain 1.6) |
| Untertitel | keine. Titel + Beschriftungen im Bild tragen das Video (wie in der Vorlage) |

## Ablauf pro Video
Benötigt: Node 22+, ffmpeg, Chrome/Chromium (headless). Keine npm-Pakete. Render ~2,5 min (4 Kerne).
1. Thema aus der Themenliste nehmen (nichts wiederholen). In 6 Schritte zerlegen: Technik, Story, Technik, Story, Technik, Story.
   Jede Szene hat **ein** klares Bild mit 3–8 Ereignissen auf Schlägen/Achteln (z. B. Teile fallen in Fächer, Pakete springen, Kästen wachsen).
2. `cp -r tools/itchannel/browser_explainer tools/itchannel/NN_thema` und dort arbeiten.
3. `score.js`: SCENES-Titel und die Ereignislisten der Szenen anpassen. Uhr, Tempo, Szenenlänge, Akkorde, PENTA bleiben.
4. `film.js`: nur die sechs Szenen-Funktionen neu zeichnen (Hintergründe, `chrome()`, Übergänge, Push-in, Farben, Schrift unverändert lassen).
   Jede Szene hat 16:9- und 9:16-Positionen (`V = H > W`); gepostet wird 9:16.
5. `song.js`: nur den Block mit den Szenen-Sounds an die neuen Ereignisse anpassen (gleiche Instrumente). Bett, Mix, Ducking bleiben.
6. Stimme: 6 Sätze (je 10–16 Wörter, max. ~6 s gesprochen) in **einem** Gemini-Aufruf erzeugen
   (Modell gemini-3.8-flash-tts, Stimme Charon, strukturierter Prompt: `# AUDIO PROFILE … ### DIRECTOR'S NOTES … #### TRANSCRIPT`, zwischen den Sätzen 2 s Pause, am Ende „Read ONLY the transcript.“).
   Mit `ffmpeg silencedetect` an den langen Pausen in `vo/l1.wav … l6.wav` schneiden, Stille vorne/hinten weg. Satz länger als 6,2 s → `atempo` bis 1,08 oder Pause im Satz kürzen. Max. 2 Versuche pro Video. Texte in score.js `VO` eintragen.
7. Prüfen: `node engine/render.js sheet 0 40 24 6 --format 9:16` (nichts abgeschnitten, nichts überlappt, alles im sicheren Bereich).
8. Rendern: `node song.js && node engine/render.js video --format 9:16 && node engine/render.js mux --format 9:16 && node engine/render.js verify`
   → als `videos/IT_NN_Thema.mp4` ablegen (unter ~40 MB), Zeile in `channels/litwithin_queue.md`.

## Posten (täglich 17:07 Berlin, ohne Vorschau, außer Ali schreibt „stopp“)
Wie bisher über Buffer, Lit-Konto (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben):
`python3 tools/upload/buffer_post.py --niche lit --video-url https://raw.githubusercontent.com/ichiich36/shorts-uploads/claude/project-thread-k1qsra/videos/<Datei> --title "<Titel> #shorts" --text "<Caption #hashtags>" --thumb-offset 2000`
=======
# IT-Kanal (früher „Lit From Within“) – Handbuch

**Ali, 15.12.2026 22:47: Alle IT-Videos sehen ab jetzt so aus wie „Browser Quest“ (16-Bit-RPG).**
Der Blueprint/Bilderbuch-Stil (JetBrains Mono, rotes Maskottchen, Lo-fi 90 BPM, 40 s) und die Beispielformate Platine/Isometrischer Schnitt
gelten für neue IT-Videos **nicht mehr**. Konten bleiben gleich (litwithin.daily, Buffer-Konto „lit“, Key `BUFFER_KEY_LITWITHIN`).
Schon gepostete Videos bleiben online. Geplante, noch nicht hochgeladene alte Videos wurden entfernt (IT 03 Passwörter, 15.12.).

## DER STIL IST FEST: 16-Bit-RPG wie IT 04 Browser Quest
- Vorbild: `videos/IT_04_Browser_Quest_RPG.mp4` (30 s, 9:16)
- Vorlage + Anleitung: **`tools/itchannel/rpg/README.md`** (Engine, Ablauf, Stilregeln). Jedes Video = neuer Ordner `tools/itchannel/rpg/episodes/NN_thema/`.

| Was | Fest |
|---|---|
| Format | 9:16, nativ 360×640 ×3 Nearest-Neighbour → 1080×1920, 24 fps, Sprites 8 fps, H.264 + AAC, −14 LUFS |
| Länge | **30 s, 6 Beats** (~4–6 s je Beat), ein Sprechsatz pro Beat |
| Geschichte | Die Technik ist ein **Quest**: der Held (smaragdgrüne Tunika, leuchtende cyan Tasche) reist durch Stationen; jede Station = ein technischer Schritt als RPG-Ort/NPC/Gegenstand (DNS = Orakel-Schrein, Server = Zitadelle, Handshake = Banner SYN/SYN-ACK/ACK, Dateien = Vertraute …). Start: Speicherstand-Menü „QUEST: …“, Ende: Erfolgsbanner + Echo der Quest-Leiste („CLEAR“) |
| Look | nur Bayer-4×4-Dither für Verläufe/Licht/Nebel, 1-px-Tintenkontur, 3-Ton-Schattierung, Palette navy/slate/cream/cyan/amber/emerald/ink |
| Schrift | Press Start 2P 24 px (Dialoge, Überschriften), Silkscreen 16 px (IPs, Statusleiste) |
| UI | RPG-Fenster mit 1-px-Bevel, Tipp-Blips, Blinkpfeil, wippender Finger, HUD-Statusleiste oben mit dem echten technischen Schritt |
| Übergänge | Mosaik-Auflösung, ganzzahlige Schwenks, harte Schnitte. Keine Zooms, keine 3D-/Linseneffekte |
| Ton | Chiptune-Bett + SFX auf jedem Ereignis, Musik unter der Stimme geduckt |
| Stimme | **Gemini TTS Charon** (männlich, von Ali abgenommen), alle 6 Sätze in **einem** Aufruf, per atempo (1.0–1.15) auf 30 s |
| Text | nur Englisch, keine Untertitel |

## Ablauf pro Video
1. Thema aus der Themenliste (nichts wiederholen), in 6 Beats als Quest zerlegen, 6 Sprechsätze (je 10–16 Wörter).
2. Bauen nach `tools/itchannel/rpg/README.md` (Ordner kopieren, `episode.py` umschreiben, Stimme, stills prüfen, rendern).
3. Ergebnis `videos/IT_NN_Thema_RPG.mp4`, Zeile in `channels/litwithin_queue.md`.

## Posten (täglich 17:07 Berlin, ohne Vorschau, außer Ali schreibt „stopp“)
Wie bisher über Buffer, Lit-Konto (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben):
`python3 tools/upload/buffer_post.py --niche lit --video-url https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/<Datei> (bzw. den Branch, auf dem das Video liegt) --title "<Titel> #shorts" --text "<Caption #hashtags>" --thumb-offset 2000`
>>>>>>> origin/main
Pro Netzwerk genau ein Versuch, nach 1–2 min `--status <ids>`, IDs in die Queue. Nie doppelt posten.
- Titel: Frage oder Hook + Emoji, z. B. „What happens when you type a URL? 🌐“.
- Hashtags (5–7): #tech #coding #programming #computerscience #webdev #learnontiktok #fyp (je nach Thema #cybersecurity, #git, #linux …).

## Themenliste (abhaken in der Queue)
01 What happens when you type a URL (Vorlage, 9:16) · 02 How HTTPS keeps you safe (TLS handshake) · 03 How passwords are stored (hashing + salt) ·
04 How Git saves your work (commits, branches) · 05 How a CPU runs your code (fetch, decode, execute) · 06 Why cache makes computers fast ·
07 How the JavaScript event loop works · 08 How email travels (SMTP) · 09 How Wi-Fi sends data · 10 How a database index finds rows ·
11 How ZIP compression works · 12 How JPEG shrinks photos · 13 Public-key crypto in 40 seconds · 14 How a compiler works ·
15 How Docker containers work · 16 How a load balancer works · 17 How video streaming adapts (ABR) · 18 How a CDN works ·
19 How "Log in with Google" works (OAuth) · 20 How an SSD stores bits

<<<<<<< HEAD
=======
Hinweis: 01 (URL/Browser) gibt es jetzt zusätzlich als RPG-Folge IT 04. 02 HTTPS ist gepostet (alter Stil). 03 Passwörter wird im RPG-Stil neu gebaut (IT 06).

>>>>>>> origin/main
## Log
- 14.12. Umstellung auf IT (Ali). Motivationsvideo 10 (geplant 15.12. 17:07) hat Ali selbst in Buffer gelöscht (alle 3 Posts). Vorlage IT_Sample_Browser_Rendering_9x16.mp4 in der Queue als 01.
- 14.12. IT 01 auf Alis Wunsch sofort gepostet. IT 02 HTTPS gebaut (tools/itchannel/02_https), ~25 min. Stolperfallen:
  - Stimme: `python3 tools/itchannel/02_https/tts.py vo/prompt.txt vo/all.wav` (Charon, Key DEFAULT_GEMINI_API_KEY). Gemini spricht „Read ONLY the transcript“ mit → letzten Abschnitt nach silencedetect weglassen (mit pocketsphinx prüfen).
  - `tw()` in film.js gibt jetzt bei u ≤ 0 genau 0 zurück (outBack(0) war 1e-16 > 0 → Mini-Reste sichtbar).
  - Kontaktbogen kann täuschen: einzelne Zeitpunkte mit `node engine/render.js stills 8.2 13.4 --format 9:16` prüfen. `verify` ohne --format sucht out/video.mp4 (mux prüft schon selbst).
- 15.12. IT 02: YouTube lehnte ab („daily posting limit reached“) – YouTube-Kanal verträgt offenbar nur 1 Upload pro ~24 h über Buffer; Extra-Posts außerhalb von 17:07 vermeiden. IT 03 Passwörter gebaut (~20 min).
  - TTS: Gemini macht zwischen den Sätzen teils nur ~0,6 s Pause → silencedetect mit d=0.35 statt 0.7, Satz > 6,2 s mit atempo 1.05.
<<<<<<< HEAD
=======
- 15.12. 22:47 Ali: **ganzer Kanal auf 16-Bit-RPG** (Vorbild Browser Quest). Geplante alte Videos sollen weg: IT 03 (3 Buffer-Posts für 16.12. 17:07) gelöscht, im Buffer-Lit-Konto ist nichts mehr geplant.
  IT 04 Browser Quest = erste RPG-Folge (nicht gepostet). IT 05 Wi-Fi + IT 06 Passwörter baut der Thread „Pre-produce videos for handover“.
  Repo-Platz: shorts-uploads ist ~2,2 GB; wenn GitHub Pushes ablehnt, Ali-Vorgabe: **neues Repository anlegen** (nicht nur neuen Branch) und Videos dort ablegen.
>>>>>>> origin/main
