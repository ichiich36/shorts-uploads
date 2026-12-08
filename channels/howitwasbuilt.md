# How It Was Built – Kanal-Handbuch (Bau-Kanal)

Diese Datei reicht für einen kompletten Lauf. Englische Videos, Deutsch mit dem Nutzer (Ali), kurz.

## Kanäle
- TikTok **howitwasbuilt.tv** über Buffer (Org 6b154926b6e912eb835320c3, Kanal 6b159ce65ead0a865d355e76), isAiGenerated true.
- YouTube **howitwasbuilt** (UCN2tB_pPSYFpRq0TWZciOEA) über Make-Szenario 8829688, Input `channel: "neu"`, privacy public, Titel mit Emoji + #shorts.
- Instagram **howit_wasbuilt** über Windsor (connector instagram, account 17841422625147364, create_video_post, share_to_feed true, thumb_offset ~4000).
- Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/HowItWasBuilt_NN_<Thema>.mp4`.

## Format (vom Nutzer festgelegt – NICHT ändern)
- 2D-Cartoon, 1080x1920, 30 fps, **190–215 Wörter, Video > 62 s** (TikTok zahlt erst ab 1 Minute).
- Stimme: **Kokoro `bm_fable`**, speed 1.1, en-gb (kostenlos, lokal). Modell: kokoro-onnx 0.6.1 + `kokoro-v1.0.onnx`/`voices-v1.0.bin`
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
2. `cd tools/howitwasbuilt/epNN && python3 ../vo.py script.json` → vo.wav + timing.json (Länge prüfen, > 62 s).
3. `epNN/film.py` nach Vorlage `ep02/film.py`: EV (Wort-Zeiten), CAMS, HERO (Position/Pose/walk/inscene je Szene), BG, Szenen sc0..sc11, SFX, SCALE.
4. `python3 film.py test <Zeiten>` → Standbilder ansehen, korrigieren (keine Überlappungen, Aktion sichtbar auf dem Wort).
5. `python3 ../build.py epNN ../../../videos/HowItWasBuilt_NN_<Thema>.mp4` (Untertitel, Mix, 4 Teile parallel, −14 LUFS, Längencheck).
6. Committen, pushen, dann auf allen 3 Kanälen posten (siehe oben), Buffer get_post → „sent“ prüfen.
7. Eine Zeile in IMPROVEMENTS.md: was diesmal besser wurde.

## Serie
01 Pyramids ✓ (gepostet 06.12.) · 02 Colosseum ✓ (gebaut 06.12.) · 03 Great Wall ✓ (gebaut 06.12., Animation-Studio-Skill, tools/howitwasbuilt/ep03) · 04 Stonehenge · 05 Parthenon · 06 Machu Picchu ·
07 Hagia Sophia · 08 Petra · 09 Notre-Dame · 10 Eiffel Tower · 11 Roman Aqueducts · 12 Angkor Wat

## Ton: echte Sounds statt Synth (Ali, 08.12.2026, gilt für alle Kanäle)
Soundeffekte und Musik nur noch aus `tools/audio/` (README dort): echte Aufnahmen, Pixabay-Lizenz, ohne Namensnennung.
Keine Sinus/Rauschen-Effekte und kein selbst gebautes Musikbett mehr. Python: `import sfxlib as A` → `A.sfx(kategorie)`,
`A.music(stimmung, dauer)`, `A.duck(...)`; Schnellumstieg alter Skripte: `globals().update(A.compat(SR))` nach den eigenen defs.
Node/animation-studio: `require('../../audio/sfxlib')`, `A.realInstruments(I)`. Fertige Videos bleiben wie sie sind.
