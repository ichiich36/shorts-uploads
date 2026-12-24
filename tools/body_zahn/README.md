# How Your Body Works – Teil 21 „Why ice cream hurts your teeth“ (Stil L, 3D-Vollbild, 24.12.2026)

**Vorlage für jede neue Folge** (Ali 24.12.2026: „das ist gold … ab jetzt immer in dem still halten“). Keine Menschen, keine Gesichter. Orte: Mundraum, Eisdiele am Abend (Marmortheke, Fliesen, Lampen), Dentin unter dem Mikroskop.
Alle Modelle sind selbst mit Code gebaut (eigene Distanzfunktionen, echte Maße, mehrere Vorlagen nur angeschaut und ausgemessen). Keine fremde Datei in Video oder Repo.

| Zeit | Shot | Ort |
|---|---|---|
| 0–9,2 s | Eiskugel landet auf dem Backenzahn, Blitz, danach blitzblanker Zahn | Mundraum |
| 9,2–18,1 s | Kieferblock wird aufgeschnitten, Hammer auf dem Schmelz, Schmelz fühlt nichts | Eisdiele |
| 18,1–26,8 s | Dentin leuchtet, Fahrt ins Material, Löcher von oben, Haar im gleichen Maßstab | Eisdiele, Mikroskop |
| 26,8–33,1 s | Durch die Röhrchen nach unten, dann Zahnmark mit Gefäßen und Nerven | Mikroskop, Eisdiele |
| 33,1–40,6 s | Zahnfleisch zieht sich zurück, Röhrchen liegen offen | Eisdiele, Mikroskop |
| 40,6–49,5 s | Eis landet, Kälte dringt ein, Flüssigkeit verschiebt sich, Nervenenden feuern | Eisdiele, Mikroskop |
| 49,5–58,2 s | Zellen (Odontoblasten) mit Kältesensor TRPC5 | Mikroskop |
| 58,2–67,6 s | Signal läuft am Nerv ins Gehirn, Schmerz, Zahn wird warm, Flüssigkeit beruhigt sich | Eisdiele, Mikroskop |
| 67,6–75,9 s | Frage beißen oder lecken, Teaser Magen, Follow | Eisdiele |

Fakten: Flüssigkeit in den Röhrchen verschiebt sich bei Kälte nach außen, Freilegung durch Schmelzverlust oder Zahnfleischrückgang (PMC7409672); TRPC5 in Odontoblasten als Kältesensor, Mäuse und menschliche Zähne, Science Advances 2021 (PMC7997515); 59.000 bis 76.000 Röhrchen pro mm² nahe am Zahnmark (Wikipedia Dentin). Quellen in die YouTube-Beschreibung.
Stimme: Zephyr, 2 Aufrufe, Pausen 0,34 s, atempo 1.07. Nur reinen Text an die Stimme schicken, eine Stil-Anweisung wird sonst mitgelesen.
Bauen: in `tools/cars_look` einmal `npm i`, dann im Repo-Hauptordner `node tools/cars_look/render.mjs tools/body_zahn/shots.js tools/body_zahn/frames 0:2278 4` (etwa 90 Minuten mit 4 Kernen), dann `python3 tools/build.py tools/body_zahn <ziel.mp4>`.
