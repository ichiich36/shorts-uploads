# IT-Kanal (früher „Lit From Within“) – Handbuch

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.
> **Design-Vorlage (Ali 23.12.2026, Go):** `channels/agenten/massstab/it.jpg` (Totale, Hauptmotiv, Nahaufnahme, Umgebung aus der Phishing-Poststube, Code `tools/itchannel/hd/episodes/03_phishing/scene.py`). Jede neue IT-Folge mindestens auf diesem Niveau: eigener Raum passend zum Thema, eigene Lichtstimmung, mindestens drei Kleinteile pro Szene, Boden vorne gefüllt, eine echte Nahaufnahme.

**Ali, 22.12.2026: Alle neuen IT-Folgen sehen ab jetzt aus wie „RAM voll“ (HD-Pixel-Look).** „Das sieht wirklich sehr gut aus“, „ich stimme überall zu“.
Der frühere 16-Bit-RPG-Look (`tools/itchannel/rpg/`, IT 04 bis IT 09) und der Blueprint-Stil gelten für neue Videos **nicht mehr**. Konten bleiben gleich
(litwithin.daily, Buffer-Konto „lit“, Key `BUFFER_KEY_LITWITHIN`). Schon gepostete Videos bleiben online.

## DER STIL: HD-Pixel wie IT 10 „RAM voll“
- Vorbild: `videos/IT_10_When_Your_RAM_Is_Full_RPG.mp4` (26 s, 9:16)
- Anleitung, Regeln und Ablauf: **`tools/itchannel/hd/README.md`**. Jedes Video = neuer Ordner `tools/itchannel/hd/episodes/NN_thema/`.

| Was | Fest |
|---|---|
| Format | 9:16, nativ 360×640 ×3 → 1080×1920, 24 fps, H.264 + AAC, −14 LUFS, 25–30 s |
| Bild | Ein durchgehender Raum, große Figur (grüne Tunika, cyan Tasche), Textur und echtes Licht, hell genug zum Lesen |
| Text | Nur Englisch. Eine Überschrift zur Zeit, höchstens 11 Zeichen, bei Schritten mit Nummer. Keine Untertitel |
| Ton | Musik ~24 dB und Effekte ~18 dB unter der Stimme |
| Stimme | Gemini TTS **Charon**, 6 Sätze wie bisher |

## Ablauf pro Video
1. Thema aus der Themenliste oder dem Ideen-Vorrat (nichts wiederholen), 6 Sprechsätze (je 10–16 Wörter), für jeden Satz **eine** sichtbare Handlung.
2. Bauen nach `tools/itchannel/hd/README.md`.
3. Ergebnis `videos/IT_NN_Thema.mp4`, Zeile in `channels/litwithin_queue.md`.

## Posten (täglich 17:07 Berlin, ohne Vorschau, außer Ali schreibt „stopp“)
Wie bisher über Buffer, Lit-Konto (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben):
`python3 tools/upload/buffer_post.py --niche lit --video-url https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/<Datei> (bzw. den Branch, auf dem das Video liegt) --title "<Titel> #shorts" --text "<Caption #hashtags>" --thumb-offset 2000`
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

Hinweis: 01 (URL/Browser) gibt es jetzt zusätzlich als RPG-Folge IT 04. 02 HTTPS ist gepostet (alter Stil). 03 Passwörter wird im RPG-Stil neu gebaut (IT 06).

## Log
- 14.12. Umstellung auf IT (Ali). Motivationsvideo 10 (geplant 15.12. 17:07) hat Ali selbst in Buffer gelöscht (alle 3 Posts). Vorlage IT_Sample_Browser_Rendering_9x16.mp4 in der Queue als 01.
- 14.12. IT 01 auf Alis Wunsch sofort gepostet. IT 02 HTTPS gebaut (tools/itchannel/02_https), ~25 min. Stolperfallen:
  - Stimme: `python3 tools/itchannel/02_https/tts.py vo/prompt.txt vo/all.wav` (Charon, Key DEFAULT_GEMINI_API_KEY). Gemini spricht „Read ONLY the transcript“ mit → letzten Abschnitt nach silencedetect weglassen (mit pocketsphinx prüfen).
  - `tw()` in film.js gibt jetzt bei u ≤ 0 genau 0 zurück (outBack(0) war 1e-16 > 0 → Mini-Reste sichtbar).
  - Kontaktbogen kann täuschen: einzelne Zeitpunkte mit `node engine/render.js stills 8.2 13.4 --format 9:16` prüfen. `verify` ohne --format sucht out/video.mp4 (mux prüft schon selbst).
- 15.12. IT 02: YouTube lehnte ab („daily posting limit reached“) – YouTube-Kanal verträgt offenbar nur 1 Upload pro ~24 h über Buffer; Extra-Posts außerhalb von 17:07 vermeiden. IT 03 Passwörter gebaut (~20 min).
  - TTS: Gemini macht zwischen den Sätzen teils nur ~0,6 s Pause → silencedetect mit d=0.35 statt 0.7, Satz > 6,2 s mit atempo 1.05.
- 15.12. 22:47 Ali: **ganzer Kanal auf 16-Bit-RPG** (Vorbild Browser Quest). Geplante alte Videos sollen weg: IT 03 (3 Buffer-Posts für 16.12. 17:07) gelöscht, im Buffer-Lit-Konto ist nichts mehr geplant.
  IT 04 Browser Quest = erste RPG-Folge (nicht gepostet). IT 05 Wi-Fi + IT 06 Passwörter baut der Thread „Pre-produce videos for handover“.
  Repo-Platz: shorts-uploads ist ~2,2 GB; wenn GitHub Pushes ablehnt, Ali-Vorgabe: **neues Repository anlegen** (nicht nur neuen Branch) und Videos dort ablegen.
- 17.12. IT 05: YouTube wieder „daily posting limit“ – YouTube zählt offenbar volle 24 h ab dem letzten Upload. Wer einen Termin SOFORT nachholt (z. B. 17:11), blockiert den nächsten 17:07-Termin. Nachgeholte Posts also nie später als die Planzeit auf YouTube, oder YouTube dann weglassen.
- 18.12. IT 07 Git (RPG, Agent IT, Titel B). Stolperfallen: Gemini hat beim 1. Versuch 47 s gesprochen, beim 2. (Pace „fast“) AUDIO PROFILE und DIRECTOR'S NOTES MITGELESEN (erste ~18 s) – immer mit pocketsphinx prüfen, wo das Transkript anfängt. Lösung ohne 3. Aufruf: die 6 Sätze einzeln ausschneiden und mit numpy auf die Beat-Starts 0,15/5/10/15/20/25 s legen (dann Designzeit = Videozeit, kein VIDEO/DESIGN-Mapping nötig, atempo 1.0).
- 19.12. IT 08 CPU (RPG, Agent IT, Titel A). Gemini las wieder Profil + Notes mit (~19 s) – gleiche Satz-Platzierung wie IT 07 (atempo 1.1 vorab). Zahlen im ps-Font: max 13 Zeichen pro 312-px-Fenster, „3,000,000,000“ füllt es randlos -> Ziffern ohne Komma, Endwert „3 BILLION“.
- 20.12. IT 09 RAM vs Speicher (RPG, Agent IT, Titel B, Thema aus dem Ideen-Vorrat). Gemini las wieder Profil + Notes (~19 s) mit; gleiche Satz-Platzierung (atempo 1.1, Starts 0,1/4,65/9,35/13,97/18,95/23,03).
- 21.12. IT 10 RAM voll / Swap (RPG, Agent IT, Titel A, Teaser aus IT 09; Ende teasert Boss-Kampf Ransomware aus dem Ideen-Vorrat). Gemini las wieder Profil + Notes (~19 s) mit; Text war 30 s lang, darum atempo 1.2 vor dem Platzieren.
- 22.12. Ali: neuer HD-Pixel-Look für alle Folgen. IT 10 (eingeplant 22.12.) hat unter demselben Dateinamen schon die neue Fassung bekommen, die alte liegt in der Git-Historie (vor diesem Commit) und in /mnt/project-files/it-kanal/video-10-swap/.
- 22.12. IT 11 Ransomware (erste eigene Folge im HD-Pixel-Look, hd/episodes/02_ransomware, auf Bitte des Steuer-Threads vorgezogen). Gleicher Raum wie IT 10: Schrank = OFFLINE-BACKUP mit ausgestecktem Kabel, Boss im Fenster. props.py: Icons lock/disk/key, Kachel-Farbe überschreibbar (rot = verschlüsselt). Gemini las wieder Profil + Notes mit; Sätze mit 0,4 s Pause ohne atempo gelegt.
