# Ep 20 Hadrian's Wall – neuer Look mit Karte (18.12.2026)
Vorlage ep19 (Kopf, Panels, Runtime), aber nur EINE Welt: Northumberland mit Whin-Sill-Kamm (Osten, x > 250) und sanftem Land mit Graben (Westen).
- Gelände `hm(x, z)`: Mauerlinie `zw(x)`, Kamm mit Steilkante nach Norden, Graben (d = +10 m) und Vallum-Graben (d = −50 m) direkt im Gelände.
- Mauer = `ribbon(x0, x1, höhe, dicke, versatz)`: Band entlang der Linie, Abschnitte à 20 m, Ursprung am tiefsten Fuß → `scale.y` lässt die Mauer aus dem Boden wachsen (Szene 4, Ruine in Szene 12). Dieselbe Funktion für Vallum-Wälle, Grabensohle und Straße.
- Grabensohle als dunkler Streifen (Gelände-Raster 10 m ist für einen 8 m breiten Graben zu grob).
- Milecastle (`milecastle(x)`), Türme (`turret(x)`, alle 493 m), Kastell (Spielkarten-Form, Kasernenreihen), Steinbruch, Ochsenkarren, Legion mit Feldzeichen (`soldier(i, shield)`), Werkzeuge (`tool(p, 'spade'|'hammer')`).
- FIG. 20-1 Mauerquerschnitt (Schalen Lage für Lage, Bruchstein fällt in den Kern), FIG. 20-2 Zenturienstein (Inschrift wird per Canvas-Textur Buchstabe für Buchstabe gemeißelt).
- Karte: `node ../mkmap.mjs ../node_modules/world-atlas/land-10m.json map_land.json -25 15 44 66`, Zoom [-3.2, 54.6, 90] → [-2.45, 55.0, 520]. NEU in map.js: `route: { at, dur, pts: [[lon, lat], …] }` zeichnet eine rote Linie (Mauer von Küste zu Küste).
- Keine Schwarzblenden mehr (CHAP leer, kein Fade am Anfang/Ende): QUALITAET.md verlangt keine schwarzen Frames.
- Ton: `. sfx20.sh` (Pfade relativ zu v3d/), Bett = soft_wind × 0,55 × 0,8 (wie ep19); Übergänge mit leisem Whoosh/Seitenblättern; lautestes Effekt-Fenster −32,8 dB bei Stimme −19,1 dB, −14,1 LUFS.
- Render: 2238 Bilder, 4 Prozesse ~9 min.
