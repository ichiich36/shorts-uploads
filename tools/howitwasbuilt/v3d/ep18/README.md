# Ep 18 Borobudur – neuer Look (17.12.2026)
Toon-Welt mit Konturen, Nahaufnahmen im Kupplungs-Look (FIG. 18-1/2/3), Alis Farb-Prompt (Navy-Schatten, Nachtpalette, Mond-Randlicht, Höhennebel, Bloom nur Ebene 1).
Rendern: `node render.js ep18/index.html /tmp/v3d_fr a:b` (4 Prozesse), Ton: `. ep18/sfx18.sh; ./mix_real.sh raw.mp4 ep18/voice.wav /tmp/bed18.mp3 out.mp4 "${SFX[@]}"`
(Bett = ambience/wind/02_soft_wind.mp3 mit volume=0.55; Pfade in sfx18.sh sind absolut für diese Sitzung). Stimme: voice.wav ist zu groß fürs Repo nicht nötig – tts_bau.py + trim_tts_tail.py, Timing retime.py.

Karten-Einblendung (17.12., Alis Wunsch): `map.js` + `map_land.json` (aus `../mkmap.mjs`), Fonts Playfair Display 900/700 + EB Garamond 500 italic in fonts/. Szene 2 zeigt 12,7–15,4 s die Papierkarte (Region → Java → roter Kreis BOROBUDUR).
