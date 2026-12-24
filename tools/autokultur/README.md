# Auto-Kultur (IT-Kanal litwithin.daily, ab Alis Freigabe)
Ali, 24.12.2026: Kanal für junge Leute, die coole Autos sehen und Auto-Wissen sammeln wollen (Kennungen, Namen, Geschichte, Legenden), Unterhaltung statt Technik. Vorbild-Bogen: `channels/agenten/massstab/autokultur_vorbild.jpg` (nicht kopieren, eigener Look).

## Folge 1 (Pilot): What car names really mean (`folge01_namen/`)
- Autos aus `tools/cars_compare` (eigener Code: golf74, mustang65, supra93, g79 = `gklasse.py alt`, civic73, fj40), Orte aus `cars_compare/orte.js` (de, usa, jp, wueste).
- Stimme: `cars_compare/stimme_gemini.py <folge> /tmp/roh.wav 4` (Schedar), dann `wortzeiten.py`, `atempausen.py`, `wortzeiten.py`. Rauschstoß wird dabei entfernt, `tools/rauschen_pruefen.py` prüfen.
- Bild: Server in `tools/` auf Port 8780, `node render.js /tmp/fr a:b` (4 Prozesse, ~25 min für 61 s). Ton: `python3 ton.py music/lofi/01_chill_lofi.mp3`.
- Fakten: Golf = Golfstrom (VW benannte Modelle nach Winden und Strömungen); Mustang: Designer John Najjar war Fan der P-51 Mustang; Supra lat. „über, darüber hinaus“; G = Geländewagen; Civic = bürgerlich, Auto für alle; Land Cruiser: Name sollte nicht schwächer klingen als der Rivale Land Rover (Hanji Umehara, 1954).
- Offen: in der Seitenansicht sind manche Autos angeschnitten, Kamera weiter weg (Hochformat braucht ~12 m für 4 m Auto).
