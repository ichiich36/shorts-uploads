# Tech – neuer Look in 3D (ab 22.12.2026, gilt für JEDE neue Tech-Folge)

Ali 22.12.: Die Animationen gefielen nicht, die Ideen waren nicht richtig umgesetzt. Freigabe: Design komplett neu, Inhalt (Rate-Spiele mit echter Physik) bleibt.
Maßstab: `videos/Short_39_Tiny_Domino_vs_Giant.mp4` und `videos/Short_40_Plinko_Tower.mp4`. Flaches 2D auf schwarzem Grund (alle Generatoren vor dem 22.12.) wird nicht mehr gepostet.

## Der Look
- **Eine feste Welt:** ein sonniger Marktplatz mit bunten Häusern, Bäumen, Laternen, Pfützen. Jedes Spiel steht dort als echtes, großes Ding aus Holz, Metall, Stoff oder Stein.
- **Tageslicht** schräg von vorn links, lange Schatten, Himmel mit Wolken. Nie Neon, nie schwarzer Grund.
- **Echte Größe:** Das Spielgerät ist 2 bis 10 m groß und füllt 60 bis 80 % der Bildhöhe. Kugeln mindestens 4 % der Bildbreite.
- **Kamera bewegt sich immer**, langsam und mit Grund: nah am Start, zurück zur Übersicht, nah zur Auflösung. Hintergrund leicht unscharf.
- **Auflösung passiert in der Szene** (Pfeil fährt herunter, Riese kracht, Bälle fliegen), nicht nur als Schrift.
- **Wenig Schrift:** Hook in 2 Zeilen bis etwa Sekunde 5, danach weg. Unten höchstens ein Zähler. Am Ende 1 Zeile groß, 1 Zeile klein. Schrift zwischen y = 250 und 500, Zähler bei y = 1560 bis 1590. Verdeckt er dort etwas Wichtiges (Fachnummern!), kommt er oben an die Stelle der Hook, sobald die weg ist.
- **Ton:** leise, echt, weich (`post3d.Mix`, -20 LUFS), größere Dinge klingen tiefer. Kein Lied.

## Idee zuerst (das war Alis zweiter Kritikpunkt)
Vor dem Bauen in 3 Sätzen festhalten: Was rät der Zuschauer? Warum ist es nicht offensichtlich? Was ist der Moment, für den man bis zum Ende bleibt?
Fehlt einer der drei, das Format umbauen. Beispiel Domino: Schafft 2 cm es gegen 10 m? / Der letzte Sprung ist größer, der Riese zögert 2 Sekunden. / Er kracht hin und bläst 270 Bälle weg.
Ausgang mit `scan` suchen: klarer Sieger (Vorsprung mindestens 4), nicht der naheliegende. Nichts von Hand animieren, was Physik sein soll.

## Werkzeuge
- `tools/tech/kit3d.py`: Marktplatz, Materialien (`wood_paint`, `plaster`, `bricks`, Gold), `MB` (Quader/Zylinder/Flächen), `bake`, `light`, `camera`, `main`.
- `tools/tech/post3d.py`: Schrift, Mischung der Geräusche, fertiges Video.
- Vorlagen: `formate/plinko3d.py` (Physik in 2D mit pymunk, Bild in 3D; passt für Plinko, Murmelbahn, Formen-Rennen, Turm, Bis es bricht) und `formate/riese/` (Physik in 3D mit MuJoCo).
- Einmal pro Container: `python3 -m venv --system-site-packages /tmp/bv && /tmp/bv/bin/pip install -q bpy mujoco pymunk`. bpy ist Blender als Paket, sonst wird nichts gebraucht. Physik und Bilder mit `/tmp/bv/bin/python`, `film` geht mit beiden.

## Ablauf und Rechenzeit
1. Physik: `… ORDNER scan`, dann `sim SEED`.
2. Probebilder klein: `RS=35 SPP=4 … still 0 150 330 500` (etwa 4 s pro Bild). Ansehen und verbessern, bis Bild 0, Mitte und Ende stimmen. Prüfen: schwarze Flecken = zwei Flächen liegen genau aufeinander.
3. Alle Bilder: `nohup … frames 0 9999`. **15 bis 20 s pro Bild auf 4 Kernen, also 2,5 bis 3 Stunden pro Video.** Der Lauf überspringt fertige Bilder und darf neu gestartet werden. Nie zwei Render gleichzeitig.
   Schneller, wenn es eng wird: `RS=67 SPP=7` braucht etwa ein Drittel weniger Zeit, `post3d` rechnet sauber auf 1080×1920 hoch.
4. `film aus.mp4`, dann Standbilder und Lautheit prüfen.
**Deshalb immer einen Tag im Voraus bauen:** Der Lauf heute rendert die Folgen für morgen. Reicht die Zeit nur für ein neues Video, dann lieber eins im neuen Look als zwei alte.

## Ideen für die übrigen Formate auf dem Marktplatz
- Wasser: Türme aus Kupferrohren, farbiges Wasser in großen Gläsern, ein Ventil klemmt.
- Murmel-Meisterschaft: Holzbahn um den Brunnen, die 6 Farben, Kamera fährt mit.
- Formen-Rennen: lange Holzrampe die Straße hinunter, Formen aus lackiertem Holz.
- Weich-o-Meter: hydraulische Presse aus Stahl, Würfel aus Stein, Holz, Gummi, Schaum, Gelee.
- Laser: Messingspiegel auf Stativen in der Dämmerung (einzige Ausnahme vom Tageslicht).
- Turm-Abriss: Ziegelturm mit Kran und Stahlkugel. Ecken-Schleifer: Steinblock poltert eine Treppe hinunter. Bis es bricht: Glasboden zwischen zwei Podesten.
