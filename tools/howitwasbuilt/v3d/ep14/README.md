# Folge 14 Chichen Itza im 3D-Stil (v3d, Tag-Nacht-Verlauf)

Braucht `core.js`/`daynight.js` aus `tools/howitwasbuilt/v3d/` (liegt auf main). Ton = fertiger Mix der 2D-Fassung
(`tools/howitwasbuilt/ep14/`, `out/music.wav` aus `LUFS=-14 node song.js`), gleiche Stimme und gleiche Zeiten.
`events.json` = alle Ereignis-Zeiten aus der 2D-`score.js` (Meißelschläge auf n+0,6 s, Terrassen-Treffer, Klatschen usw.),
damit Bild und fertiger Ton zusammenpassen. Schnitte liegen auf den 2D-Schnittzeiten (`at:` je Szene).

Rendern (im v3d-Ordner, Server auf 8766): 2276 Bilder (75,86 s) mit 4 Prozessen `node render.js ep14/index.html /tmp/v3d_fr a:b`,
dann `ffmpeg -framerate 30 -i /tmp/v3d_fr/%05d.jpg -i <2D>/out/music.wav ... videos/HowItWasBuilt_14_ChichenItza_3D.mp4`.
