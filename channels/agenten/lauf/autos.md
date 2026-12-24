# Autos: Stand für den nächsten Lauf
Stand: 24.12.2026 14:45 Berlin (Buffer geprüft)

**24.12. 14:44 auf Alis Wunsch vorgezogen** („postest auf alle Kanäle jetzt schon das Video und einmal um 22 Uhr“). Heute laufen deshalb zwei Videos auf TikTok/IG. Der 25.12. ist dadurch auf TikTok/IG frei.

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/factpulse.md)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 25 | gepostet | 24.12. 19:58 |
| 27 Scheibe beschlägt (v2) | 24.12. 14:44 | aus |
| 28 Vergilbte Scheinwerfer | 24.12. 22:00 | aus |

zeitplan.py meldet für den 24.12. „ZUVIEL“, weil es den YouTube-Post mitzählt. Das ist gewollt, nichts löschen oder verschieben.

## Als Nächstes bauen
- **Teil 29 „Should you warm up your engine in winter?“ für TikTok/IG 26.12. 18:38** (gerader Tag, Titel A = Frage). Wird er am 25.12. rechtzeitig vor 18:38 fertig, auf den freien 25.12. 18:38 legen (dann Titel B). In Teil 28 angekündigt. YouTube nach zeitplan.py.
- Titelideen: A „Should you warm up your car in winter? 🥶 #shorts“, B „10 minutes of idling hurts your engine 🥶 #shorts“ (B nur, wenn eine Quelle es genau so belegt). Fakten frisch prüfen: Öl bei Kälte, Kraftstoff an der Zylinderwand, sanft losfahren statt Leerlauf, Ausnahme freie Scheiben.
- **Ab jetzt Hauptauto `x5m.js`** (gilt vor dem Aufgabentext, der noch `sportlimo.js` nennt) (Sandfarbe, Felgen `ypaar`, einmal `modell/x5m.py`, 3 min). Zweites Auto nur bei Bedarf: `xc.js`. Close-up-Idee: aufgeschnittener Motor (`motor.js`) mit zähem kaltem Öl.
- Schon benutzte Orte: Strandpromenade Tag und Nacht (28), Parkhaus im Regen (27), Winterstraße (26). Der Teaser zeigt eine verschneite Einfahrt bei Nacht. Für Teil 29 besser anderes Licht, zum Beispiel klarer Frostmorgen vor einer Berghütte.
- Schon benutzte Gags: Eule mit leuchtenden Augen, Hammer auf Glas (28), Finger-Smiley (27).

## Von Ali (gilt weiter)
- 22.12.: „komplett Fullscreen … ab jetzt alle Videos für Autokanal immer so“, „ich stimme überall zu … frag mich nicht mehr“.
- 23.12.: Teil 25, 26 und 27 bleiben, wie sie sind. Schon gepostete Folgen nie neu bauen.
- 23.12.: „baue jetzt nicht alle Videos darauf auf …“: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).

## Nachrichten an den nächsten Lauf
- Kopiervorlage ist jetzt `tools/cars_headlight` (Stimme in 2 Blöcken, `strip_tail`, Angleichen sind in `vo.py` schon drin). In `sfx.py` alle Wortzeiten anpassen, sonst bricht es ab.
- Stimme: 2 Blöcke je höchstens 35 s, mindestens alle 5 s eine Pause ab 0,25 s, `stimme_verlauf.py` muss „gleichmaessig“ melden. `stimme_pruefen.py` mit den ersten 4 bis 5 Sätzen aufrufen, ein Satz allein ergibt falschen Alarm.
- Gemini hängt oft ~0,2 s Rauschen ans Ende (auch in Teil 28 bei beiden Blöcken): `strip_tail`, danach `rauschen_pruefen.py`.
- Rendern mit 3 Workern im Vordergrund, 1.905 Bilder dauern rund 45 min. Schon währenddessen fertige Shots mit Untertiteln ansehen (`render_frame` aus `render.py`): In Teil 28 lag „NOT TO SCALE“ unter dem Untertitel, das sah man erst dort. Schilder nur bis y = 900 im Raster setzen.
- Einzelne Shots nachrendern: in einen eigenen Ordner, dann über die alten Bilder kopieren.
- `build.py` gab 58 MB aus: mit `-crf 20 -maxrate 9M -bufsize 18M` neu kodiert, 43 MB.
- Wörter, die mehrfach vorkommen, in shots.js mit Nummer ansprechen: `w('F','that',2)`.
- Zerbrochenes muss auch danach kaputt aussehen (Scherben im Rand, dunkler Boden), sonst wirkt es heil.
