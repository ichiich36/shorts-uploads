# Ep 19 Forbidden City – neuer Look mit Karte (17.12.2026)
Vorlage ep18 (Toon, Konstruktionszeichnungen, Papierkarte). Drei Welten: Palast (`world`, Süden = -z, Kamera im Süden = Sonnenseite), Dschungel mit Fluss (`jungle`), Winter mit Steinbruch und Eisstraße (`winter`).
Neue Bausteine: `hipRoofGeo` (Walmdach), `skirtGeo` (untere Traufe), `hall(w, d, h, {double})`, `terrace()`, `worker()` mit Hut, `PINE`/`BARE`, Nanmu-Stamm, Brunnen, Schlitten mit Zugmannschaft, Blitz + Feuer-Sprites, FIG. 19-1 Ziegelofen, FIG. 19-2 Dougong (Stücke fallen in Lagen `k`).
Karte: `node ../mkmap.mjs ../node_modules/world-atlas/land-10m.json map_land.json 60 175 -10 75`, Beijing-Zoom von k 22 auf 150. Große Labels haben jetzt `zmax` (map.js), damit „CHINA“ beim Zoomen nicht halb abgeschnitten stehen bleibt.
Ton: `. sfx19.sh` (Pfade relativ zu v3d/), Bett = soft_wind × 0,55 × 0,8; lautestes Effekt-Fenster −32,6 dB bei Stimme −19,4 dB, −14,0 LUFS.
Render: 2446 Bilder, 4 Prozesse ~11 min (Palast-Luftbilder ~0,8 s/Bild).
