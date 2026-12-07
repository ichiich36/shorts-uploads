# Helfer-Index (How It Was Built, Animation-Studio-Version)
Zum Token-Sparen: nicht die ganze film.js lesen, sondern hier nachschlagen und nur die genannten Zeilen öffnen.
Neueste Vorlage: `tools/howitwasbuilt/ep05/` (kopieren nach /home/user/<thema>-epNN, `engine/` aus dem Skill dazu, dann score/song/film anpassen).

## ep05/film.js (Zeilennummern Stand Ep05)
| Helfer | Zeile | Wofür |
|---|---|---|
| poly / rect / ln / ell / shadow | 14 | Grundformen mit Kontur |
| clouds / mountains / sky | 38 | Hintergrund |
| smoke / fire / dust / chips | 96 | Effekte, chips = Steinsplitter bei Treffern |
| label (+ PUNCH) | 122 | Schilder; in Nahaufnahmen bildschirmgroß, unter dem Titel, überlappen nicht |
| worker | 146 | Hintergrundarbeiter (pose, hands, front-Prop, flip, step) |
| held | 191 | Stab/Werkzeug durch beide Handpunkte |
| cam | 199 | Kamera (x, y, z) mit Parallaxe p |
| mouthAt / K | 205 | Lip-Sync aus TIMING.words, K = Karim mit Mund + Blinzeln |
| stone / lying / lintel | 217 | große Steine (Stonehenge) |
| rope / sledge / rails | 256 | Seile, Schlitten |
| kHand / wHand | 366 | Handpunkt von Karim / Arbeiter (für Seile) |
| poundY | 370 | Schlagkurve (langsam heben, halten, schnell runter), Treffer bei ganzen Sekunden+0.6 |
| column / steps / temple | 387 | griechische Säule (Trommeln, lean, bulge), Stufen mit Kurve, Tempel (built, ruin) |
| acropolis / olive / greekSky / block / hammerHead / ox / cart / boom | 443 | Griechenland-Kulisse, Ochsenkarren, Explosion |
| ANG / W1 / onHit | 816 | Nahaufnahmen je Szene: [ab Zeit, Zoom, fx, fy] in Bildschirmkoordinaten, Schnitt auf einen Treffer |

## karim.js
Outfit über `out:` (z. B. `stone` Ep04, `greek` Ep05 = Chiton mit Mäander-Saum und Himation). Neues Outfit = Eintrag in der Outfit-Tabelle + Block bei ROBE.

## Ablauf in Kurzform
vo/script.json → `python3 tools/howitwasbuilt/vo.py` → ffmpeg-Filter (vo_clean) → timing.js (UMD) → score.js (Ereignisse über wt(Satz,'Wort'), fq) →
`LUFS=-14 node song.js` → `node engine/render.js stills …` prüfen → `video` (~6 min, Vordergrund, timeout 600000) → `mux` → `verify` (Fehlalarme mit Einzelbildern prüfen) → 40er-Raster.
