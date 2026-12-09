# How It Was Built – Kanal-Handbuch (Bau-Kanal)

Diese Datei reicht für einen kompletten Lauf. Englische Videos, Deutsch mit dem Nutzer (Ali), kurz.

## Kanäle
- TikTok **howitwasbuilt.tv** über Buffer (Org 6b154926b6e912eb835320c3, Kanal 6b159ce65ead0a865d355e76), isAiGenerated true, mode shareNow. Video direkt als `assets:[{video:{url:<raw-URL>,metadata:{thumbnailOffset:2000}}}]` (upload_asset ist ohne Rechte und nicht nötig).
- YouTube **howitwasbuilt** (UCN2tB_pPSYFpRq0TWZciOEA) ab 09.12. über **Metricool** (Ali zugestimmt, siehe CLAUDE_AUSTAUSCH.md auf main): `createScheduledPost`, blogId 8626692, providers [{"network":"youtube"}],
  media = raw-URL, publicationDate wenige Minuten in der Zukunft (Europe/Berlin), youtubeData {title (Emoji + #shorts), type "short", privacy "public", madeForKids false, isAiGeneratedContent false}.
  Danach `getScheduledPosts` → Status PUBLISHED prüfen. Gratis: 20 Posts/Monat. Ist es leer: an dem Tag Make-Szenario 8829688 (`channel: "neu"`), Video vorher auf ~3 MB komprimieren
  (Make hat bis 26.12. nur ~56 MB frei; ffmpeg-Formel in CLAUDE_AUSTAUSCH.md).
- Instagram **howit_wasbuilt** über Windsor (connector instagram, account 17841422625147364, create_video_post, share_to_feed true, thumb_offset ~4000).
- Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/HowItWasBuilt_NN_<Thema>.mp4`.

## Format (vom Nutzer festgelegt – NICHT ändern)
- 2D-Cartoon, 1080x1920, 30 fps, **190–215 Wörter, Video > 62 s** (TikTok zahlt erst ab 1 Minute).
- Stimme: **AB 08.12.2026 Gemini-TTS, Stimme Sadachbia** (jüngere, lockere Variante, Probe `jung_sadachbia.mp3` in /mnt/project-files/bau-kanal/stimmproben/), nur mit dem Bau-Key (nie den Lit-From-Within-Key, Key nie ausgeben). Aufruf: `cd tools/howitwasbuilt/epNN && python3 ../vo_gemini.py vo/script.json vo` → vo/vo.wav + vo/timing.json (gleiches Format wie vo.py). Key-Env: `Bau_Gemini_API_Key`. Vorher `pip install soundfile` (fehlt im frischen Container). Getestet 09.12.: ~73 s Audio bei ~194 Wörtern, ca. 1 s Pause zwischen Sätzen. Nur reinen Text schicken, keine Regie. Free Tier: 10 Requests/Tag, Reset ~9 Uhr Berlin, eine Folge = 1 Request. Wortzeiten sind aus Pausen geschätzt: vor dem Rendern Standbilder/Lip-Sync prüfen. Danach wie gewohnt vo_clean + timing.js. Kokoro `bm_fable` (vo.py) nur noch als Notfall-Rückfall, falls Gemini ausfällt. Fertige Folgen 07/08 bleiben mit Kokoro.
  (GitHub-Release thewh1teagle/kokoro-onnx „model-files-v1.0“) nach `$KOKORO_DIR` (Standard /tmp/kok).
- Hauptfigur **Karim**: immer gleich (runder weißer Kopf, Seil-Arme/-Beine, schwarze Object-Show-Hände, Hals+Ausschnitt ein Teil,
  T-Shirt-Ärmel mit dem Kleid verbunden), **nur die Kleidung wechselt je Epoche** (`stick2.py`: egypt, romeb, china, modern …).
- **Gesicht neutral** (EXPR "neutral"), Mund bewegt sich beim Sprechen. Ausdruck nur wechseln, wenn die Geschichte es wirklich braucht.
- **Karim bewegt sich natürlich:** Er ist ein Objekt der Welt (engine.hero_world): Zoomt/schwenkt die Kamera, geht er mit
  (nie starr stehen bleiben, während der Hintergrund sich bewegt). Nach Cuts woanders stehen (links/rechts/Mitte), zur Szene zeigen.
  Er darf mitlaufen (`walk`), mithelfen (`inscene`: in die Szene treten, skaliert, z. B. Block schieben, Rad drehen), Stein hochwerfen,
  Block tragen (`lift`). Spricht nie mit anderen Figuren.
- Hintergrund-Arbeiter: alle verschieden (workers.py VARS: Kleidung, Gesicht, Kopfbedeckung).
- Schatten an. Text und Bild exakt synchron (Ereignisse auf Wort-Zeiten `wt()`).
- Untertitel: max. 3 Wörter, **eine Zeile, ganz unten** (y 1745), weiß mit Kontur, Schlüsselwörter gelb; Titel oben **ohne schwarzen Kasten**.
- Lautheit −14 LUFS. Erst **Standbilder** prüfen (8–24), dann rendern.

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
6. Committen, pushen, dann auf allen 3 Kanälen posten (siehe oben), Buffer get_post → „sent“ prüfen.
7. Eine Zeile in IMPROVEMENTS.md: was diesmal besser wurde.

## Serie
01 Pyramids ✓ (gepostet 06.12.) · 02 Colosseum ✓ (gebaut 06.12.) · 03 Great Wall ✓ (gebaut 06.12., Animation-Studio-Skill, tools/howitwasbuilt/ep03) · 04 Stonehenge ✓ (gebaut 06.12., v4: Stimme am Stück erzeugt, wartet auf Alis Feedback, tools/howitwasbuilt/ep04) · 05 Parthenon ✓ (gepostet 07.12.) · 06 Machu Picchu ✓ (gebaut 07.12., tools/howitwasbuilt/ep06) ·
07 Hagia Sophia ✓ (vorproduziert 08.12., tools/howitwasbuilt/ep07) · 08 Petra ✓ (vorproduziert 08.12., tools/howitwasbuilt/ep08) · 09 Notre-Dame · 10 Eiffel Tower · 11 Roman Aqueducts · 12 Angkor Wat
Posten-Hinweis: Windsor create_video_post läuft fast immer >60 s in einen Timeout, der Post kommt trotzdem an (Ep04 erst nach >20 min sichtbar). NIE am selben Tag wiederholen, sondern mit Windsor get_data (instagram, media_caption/media_permalink, last_3dT, ohne force_refresh) prüfen.

## Ton: echte Sounds statt Synth (Ali, 08.12.2026, gilt für alle Kanäle)
Soundeffekte und Musik nur noch aus `tools/audio/` (README dort): echte Aufnahmen, Pixabay-Lizenz, ohne Namensnennung.
Keine Sinus/Rauschen-Effekte und kein selbst gebautes Musikbett mehr. Node/animation-studio (song.js im epNN-Ordner):
`const A = require('../../audio/sfxlib'); const IR = A.realInstruments(I);` Effekte über `IR.*` oder `A.sfx('chisel'|'impact/stone'|'rocks'|'rope'|'boom'|'whoosh'…)`,
Musik `A.music('egypt'|'rome'|'china'|'middle_east'|'ancient'|'documentary'|'epic', DURATION)` in einen Bus, dann wie bisher `MIX.duck`.
Beispiel: `tools/audio/beispiel_song_real_petra.js`. Ab Folge 09; fertige Videos (bis 08) bleiben wie sie sind.
