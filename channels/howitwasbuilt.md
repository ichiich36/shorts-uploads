# How It Was Built – Kanal-Handbuch (Bau-Kanal)

> **AB 15.12.2026 NEUES FORMAT: 3D mit TAG-NACHT-VERLAUF** (Ali: „Die 2 Channels müssen ab jetzt in dem Stil bauen“, dann für Bau:
> „Tag-Nacht-Verlauf, dass es nicht konstant schwarz ist“). Gilt für alle neuen Folgen.
> **Vorbild und Vorlage: Folge 09 Notre-Dame** `tools/howitwasbuilt/v3d/ep09/` → `videos/HowItWasBuilt_09_NotreDame.mp4` (82 s, Ali: gut, direkt in Buffer).
> Anleitung: `tools/howitwasbuilt/v3d/ANLEITUNG.md` (Abschnitt „Bau-Kanal ab Folge 09“). Kurz:
> - Low-Poly-3D in three.js, **kein 2D-Cartoon und kein Karim** (Arbeiter = Low-Poly-Figuren mit Fackeln/Werkzeug).
> - **Tag-Nacht-Verlauf mit `daynight.js`**: Außenszenen wechseln über das Video zwischen Abendrot, Tag, Nacht und Morgen
>   (z. B. Aufhänger im Abendrot, Bauzeit als Zeitraffer mit mehreren Tagen, Baustelle am Tag, Fenster/Fackeln bei Nacht, Schluss im Sonnenaufgang). Nie das ganze Video schwarz.
> - Stimme Sadachbia, nur reiner Text: `tts_bau.py` → `trim_tts_tail.py` → **`align_pauses.py`** (Satzgrenzen aus Sprechpausen; Gemini-Zeitstempel lagen bis 3 s daneben).
> - Ton nur echte Aufnahmen: `mix_real.sh` (Musik aus tools/audio/music, Geräusche aus tools/audio/sfx auf die passenden Sätze, −14 LUFS). Kein Sinus-Bett aus build.sh.
> - Weiter gültig: Englisch, 190–215 Wörter, > 62 s, Untertitel unten (y 1745), Titel ohne Kasten, Text synchron (Ereignisse auf `wt(satz, wort)`),
>   echte Maße, „alles steht auf etwas und ergibt Sinn“, erst Standbilder prüfen. Die 2D-Engine (stil-v2, epNN/film.js) ist nur noch Archiv.

Diese Datei reicht für einen kompletten Lauf. Englische Videos, Deutsch mit dem Nutzer (Ali), kurz.

## Kanäle
- **Ab 10.12. alle 3 Netzwerke über das eigene Bau-Buffer-Konto (Ali, 09.12.)**, ein Befehl:
  `python3 tools/upload/buffer_post.py --niche bau --video-url <raw-URL> --title "<Emoji> How X Was Built #shorts" --text "<Emoji> How X Was Built. <Beschreibung> #tags" --thumb-offset 4000`
  (Key-Env BUFFER_KEY_HOWITWASBUILT, nie ausgeben). `--text` ist die Caption für TikTok/Instagram: Titelzeile vorne mit reinschreiben. Ein Versuch pro Netzwerk, nach ~1–2 min `--status <ids>` → alle „sent“ + Links.
  Kanäle: TikTok howitwasbuilt.tv, YouTube howitwasbuilt, Instagram howit_wasbuilt. Metricool, Windsor-Posting und Make für Bau nicht mehr nutzen (altes MCP-Buffer-Konto auch nicht).
- Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/HowItWasBuilt_NN_<Thema>.mp4`.

## Format (vom Nutzer festgelegt – NICHT ändern)
- ~~2D-Cartoon~~ 3D-Nachtstil (ab 15.12., siehe oben), 1080x1920, 30 fps, **190–215 Wörter, Video > 62 s** (TikTok zahlt erst ab 1 Minute).
- Stimme: **AB 08.12.2026 Gemini-TTS, Stimme Sadachbia** (jüngere, lockere Variante, Probe `jung_sadachbia.mp3` in /mnt/project-files/bau-kanal/stimmproben/), nur mit dem Bau-Key (nie den Lit-From-Within-Key, Key nie ausgeben). Aufruf: `cd tools/howitwasbuilt/epNN && python3 ../vo_gemini.py vo/script.json vo` → vo/vo.wav + vo/timing.json (gleiches Format wie vo.py). Key-Env: `Bau_Gemini_API_Key`. Vorher `pip install soundfile` (fehlt im frischen Container). Getestet 09.12.: ~73 s Audio bei ~194 Wörtern, ca. 1 s Pause zwischen Sätzen. Nur reinen Text schicken, keine Regie. Free Tier: 10 Requests/Tag, Reset ~9 Uhr Berlin, eine Folge = 1 Request. Wortzeiten sind aus Pausen geschätzt: vor dem Rendern Standbilder/Lip-Sync prüfen. Danach wie gewohnt vo_clean + timing.js. Kokoro `bm_fable` (vo.py) nur noch als Notfall-Rückfall, falls Gemini ausfällt. Fertige Folgen 07/08 bleiben mit Kokoro.
  (GitHub-Release thewh1teagle/kokoro-onnx „model-files-v1.0“) nach `$KOKORO_DIR` (Standard /tmp/kok).
- Hauptfigur **Karim**: immer gleich (runder weißer Kopf, Seil-Arme/-Beine, einfache Cartoon-Hände in Kopffarbe (seit 09.12., `hand2` in stil-v2/karim.js; keine schwarzen Gabel-Hände mehr), Kopf schattiert, Hals+Ausschnitt ein Teil,
  T-Shirt-Ärmel mit dem Kleid verbunden), **nur die Kleidung wechselt je Epoche** (`stick2.py`: egypt, romeb, china, modern …).
- **Gesicht neutral** (EXPR "neutral"), Mund bewegt sich beim Sprechen. Ausdruck nur wechseln, wenn die Geschichte es wirklich braucht.
- **Karim bewegt sich natürlich:** Er ist ein Objekt der Welt (engine.hero_world): Zoomt/schwenkt die Kamera, geht er mit
  (nie starr stehen bleiben, während der Hintergrund sich bewegt). Nach Cuts woanders stehen (links/rechts/Mitte), zur Szene zeigen.
  Er darf mitlaufen (`walk`), mithelfen (`inscene`: in die Szene treten, skaliert, z. B. Block schieben, Rad drehen), Stein hochwerfen,
  Block tragen (`lift`). Spricht nie mit anderen Figuren.
- Hintergrund-Arbeiter: alle verschieden (Kleidung, Kopfbedeckung) und **reagieren** auf das Geschehen (staunen, nicken, zeigen, lachen; `face`/`nod`/`point` in stil-v2/film.js).
- Schatten an. Text und Bild exakt synchron (Ereignisse auf Wort-Zeiten `wt()`).
- Untertitel: max. 3 Wörter, **eine Zeile auf ca. 2/3 der Höhe (y 1260, seit 09.12.; vorher 1745)**, weiß mit Kontur, Schlüsselwörter gelb; Titel oben **ohne schwarzen Kasten**. Keine Gesichter auf Untertitelhöhe, nichts Wichtiges im unteren Fünftel.
- Lautheit −14 LUFS. Erst **Standbilder** prüfen (8–24), dann rendern.

## Stil v2 + Logik-Check (seit 09.12.2026, Mindeststandard)
**Pflichtlektüre vor jedem Video: `channels/howitwasbuilt_stil.md`** (Licht, Verläufe, Formen, Texturen, Tiefe, Figuren, Logik-Check, Untertitel).
Neue Folge so aufsetzen: Ordner `tools/howitwasbuilt/epNN/` anlegen und `style.js`, `karim.js` und `index.html` aus `tools/howitwasbuilt/stil-v2/`
kopieren (index.html lädt style.js vor karim.js). `engine/` aus dem Animation-Studio-Skill dazu. Bausteine (Helfer, `worker` mit
`perch`/`face`/`nod`/`point`, `wHand2`, `llama2`, `hut2`, `peak2`, `ridgeCity2`, `SUB_Y`, `subs`) aus `stil-v2/film.js` übernehmen.
Pro Szene zuerst `ST.setLight(...)`, dann zeichnen. Vor dem Rendern Standbilder (Totale + Nahaufnahmen) gegen Abschnitt 8–10 der Stil-Datei prüfen.

## Alis Kritik – Pflichtlektüre
**Vor jedem Video `channels/howitwasbuilt_kritik.md` komplett lesen** und vor dem Rendern jeden Punkt an den Standbildern prüfen.
Neue Kritik von Ali sofort dort ergänzen.

## Ablauf
1. Repo pullen, `channels/howitwasbuilt_kritik.md` lesen. Thema wählen (nicht wiederholen, siehe „Serie“ unten). Skript in `tools/howitwasbuilt/epNN/script.json`
   (`title`, `lines` = 12 Sätze ≈ 12 Szenen, `keys` = gelbe Wörter). Fakten kurz prüfen.
2. Ab Ep03 Animation-Studio-Skill: neueste Vorlage `tools/howitwasbuilt/ep06` kopieren. **Zuerst `tools/howitwasbuilt/lib/INDEX.md` lesen**
   (Helfer mit Zeilennummern + Ablauf in Kurzform), nicht die ganze film.js. Stimme: `vo/script.json` → vo_gemini.py (Sadachbia) → vo_clean → timing.js.
3. score.js (Ereignisse aus Wort-Zeiten), song.js, film.js (eine Funktion pro Szene + ANG-Nahaufnahme).
4. Standbilder jeder Szene (Weit + Nah) ansehen, gegen das Kritik-Handbuch prüfen, korrigieren.
5. video → mux → verify → 40er-Raster; Video nach `videos/HowItWasBuilt_NN_<Thema>.mp4`, Quellen nach `tools/howitwasbuilt/epNN`, Warteschlange „bereit“.
6. Committen, pushen, dann auf allen 3 Kanälen posten (siehe oben), `buffer_post.py --status <ids>` → alle „sent“ prüfen.
7. Eine Zeile in IMPROVEMENTS.md: was diesmal besser wurde.

## Serie
01 Pyramids ✓ (gepostet 06.12.) · 02 Colosseum ✓ (gebaut 06.12.) · 03 Great Wall ✓ (gebaut 06.12., Animation-Studio-Skill, tools/howitwasbuilt/ep03) · 04 Stonehenge ✓ (gebaut 06.12., v4: Stimme am Stück erzeugt, wartet auf Alis Feedback, tools/howitwasbuilt/ep04) · 05 Parthenon ✓ (gepostet 07.12.) · 06 Machu Picchu ✓ (gebaut 07.12., tools/howitwasbuilt/ep06) ·
07 Hagia Sophia ✓ (vorproduziert 08.12., tools/howitwasbuilt/ep07) · 08 Petra ✓ (vorproduziert 08.12., tools/howitwasbuilt/ep08) · 09 Notre-Dame ✓ (3D mit Tag-Nacht, 15.12., Buffer 15.12. 16:57 statt 09b, `videos/HowItWasBuilt_09_NotreDame.mp4`) · 10 Eiffel Tower · **11 Roman Aqueducts ✓ (gebaut 15.12., 3D-Nachtstil, bereit, `videos/HowItWasBuilt_11_RomanAqueducts.mp4`)** · 12 Angkor Wat
Posten-Hinweis: Instagram-Posts lassen sich zusätzlich mit Windsor get_data (instagram, media_caption/media_permalink, last_3dT, ohne force_refresh) prüfen. Nie doppelt posten.

## Ton: echte Sounds statt Synth (Ali, 08.12.2026, gilt für alle Kanäle)
Soundeffekte und Musik nur noch aus `tools/audio/` (README dort): echte Aufnahmen, Pixabay-Lizenz, ohne Namensnennung.
Keine Sinus/Rauschen-Effekte und kein selbst gebautes Musikbett mehr. Node/animation-studio (song.js im epNN-Ordner):
`const A = require('../../audio/sfxlib'); const IR = A.realInstruments(I);` Effekte über `IR.*` oder `A.sfx('chisel'|'impact/stone'|'rocks'|'rope'|'boom'|'whoosh'…)`,
Musik `A.music('egypt'|'rome'|'china'|'middle_east'|'ancient'|'documentary'|'epic', DURATION)` in einen Bus, dann wie bisher `MIX.duck`.
Beispiel: `tools/audio/beispiel_song_real_petra.js`. Ab Folge 09; fertige Videos (bis 08) bleiben wie sie sind.
