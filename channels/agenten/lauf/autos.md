# Autos: Stand für den nächsten Lauf
Stand: 25.12.2026 13:59 Berlin (Buffer geprüft)

## Eingeplant (nicht neu posten, verschieben oder ändern; IDs in channels/factpulse.md)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 28 Vergilbte Scheinwerfer | gepostet (24.12. 22:00) | aus |
| 29 Warmlaufen im Winter | 25.12. 18:38 | aus |

## Als Nächstes bauen
- **Teil 30 „Why does your brake pedal shake?“ für TikTok/IG 26.12. 18:38** (gerader Tag, Titel A = Frage). In Teil 29 angekündigt. YouTube nach zeitplan.py.
- Titelideen: A „Why does your brake pedal shake? 🛑 #shorts“, B „Your brake pedal pulses 15 times a second 🛑 #shorts“ (B nur, wenn eine Quelle die Zahl belegt).
- Zwei Ursachen trennen: Rattern beim harten Bremsen = ABS arbeitet (normal). Zittern bei jedem sanften Bremsen = Bremsscheibe mit ungleicher Dicke oder Belagresten (Werkstatt). Fakten frisch prüfen. Teil 11 erklärte ABS schon im alten Stil, nicht wiederholen.
- Close-up-Ideen: ABS-Block aufgeschnitten mit klickenden Ventilen, Bremsscheibe mit Messuhr und welliger Oberfläche in Zeitlupe.
- **Hauptauto `x5m.js`** (gilt vor dem Aufgabentext, der noch `sportlimo.js` nennt), Sandfarbe, Felgen `ypaar`, einmal `modell/x5m.py` (3 min). Zweites Auto nur bei Bedarf: `xc.js`.
- Schon benutzte Orte: Berghütte und Passstraße im Schnee (29), Strandpromenade Tag und Nacht (28), Parkhaus im Regen (27), Winterstraße (26). Für Teil 30 kein Schnee, zum Beispiel Bergstraße im Herbst mit Kurven oder Werkstatt am Abend.
- Schon benutzte Gags: Schneemann-Dummy (29), Eule mit leuchtenden Augen und Hammer auf Glas (28), Finger-Smiley (27).

## Von Ali (gilt weiter)
- 22.12.: „komplett Fullscreen … ab jetzt alle Videos für Autokanal immer so“, „ich stimme überall zu … frag mich nicht mehr“.
- 23.12.: Teil 25, 26 und 27 bleiben, wie sie sind. Schon gepostete Folgen nie neu bauen.
- 23.12.: „baue jetzt nicht alle Videos darauf auf …“: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).

## Nachrichten an den nächsten Lauf
- Kopiervorlage ist jetzt `tools/cars_warmup` (Stimme in 2 Blöcken, `vo.py` mit verbessertem `strip_tail`, `pausen.py` für 0,3 s Luft an Abschnittsgrenzen). In `render.py` Titel, Follow-Nummer und BADGES, in `sfx.py` alle Wortzeiten anpassen, sonst bricht es ab.
- Stimme: 2 Blöcke je höchstens 35 s, mindestens alle 5 s eine Pause ab 0,25 s, `stimme_verlauf.py` muss „gleichmaessig“ melden. Meldet es DRIFT, nur den zweiten Block neu aufnehmen. `stimme_pruefen.py` mit den ersten 4 bis 5 Sätzen aufrufen, ein Satz allein ergibt falschen Alarm.
- Gemini hängt oft Rauschen oder einen kurzen Knacks ans Blockende: `strip_tail`, danach `rauschen_pruefen.py`.
- Rendern mit 3 Workern, 1.905 Bilder dauern 45 bis 75 min. Schon währenddessen fertige Shots mit Untertiteln ansehen (`python3 render.py stills <Sekunden>`). Schilder nur bis y = 900 im Raster setzen.
- Einzelne Shots nachrendern: in einen eigenen Ordner, dann über die alten Bilder kopieren.
- Dateigröße: nicht mehr selbst kleinrechnen, Vor dem Einplanen immer `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).
- Wörter, die mehrfach vorkommen, in shots.js mit Nummer ansprechen: `w('E','and',2)`.
- Neue Fallen (Röntgenblick, Schnee, Pedal): „Lehren aus Teil 29“ in `tools/cars_look/README.md`.
