# Tech-Takt: Wann kommt das nächste Tech-Video? (TikTok tech.nik4)

Ziel Nr. 1: Geld verdienen → Reichweite, Zuschauerbindung, Abos. **Seit 01.12.2026 (Wunsch des Nutzers): schneller
posten mit kürzeren Abständen.** Ein neues Tech-Video kommt, sobald das letzte TikTok-Video von tech.nik4 nicht mehr
deutlich wächst – spätestens nach 6 Stunden. (Bis 01.12.: erst posten, wenn es langsam aufhört zu wachsen, Notbremse
24 h, ein laufender Schub hatte immer Vorrang – siehe Änderungen unten.)
Jedes NEUE Tech-Video geht auf alle 3 Kanäle: YouTube techtbe24, TikTok tech.nik4, Instagram technik96.

## Ablauf alle 2 Stunden (8:37–22:37 Uhr Berlin)
1. Windsor get_data: connector tiktok_organic, **accounts ["_000O2MjrBlBL3ioBnyTn44UQykVqxO0TFdj"]** (= „Tech Nik“ =
   tech.nik4), fields [video_id, video_create_datetime, video_caption, video_views_count, video_likes, video_shares,
   video_average_time_watched, video_full_watched_rate, video_new_followers, data_fetched_at], date_preset last_7dT,
   KEIN force_refresh. Seit 27.11. ~20 Uhr UTC hat Windsor 3 TikTok-Konten (Tech Nik, FactPulse = Autos, Tiny Tales =
   Storys) → ohne accounts-Filter kämen Auto- und Story-Videos ins Log und würden als „letztes Video“ gelten.
   Feldliste sonst unverändert lassen (andere Felder = eigener Windsor-Cache mit eigenem data_fetched_at).
   growth_check.py überspringt zur Sicherheit Videos anderer Konten (account_name ≠ „Tech Nik“, falls das Feld
   mitkommt, sonst Captions mit #howcarswork/#truestory/#storytime) und meldet das als Hinweis.
   **Ersatz-Abruf (seit 28.11.):** Liefert der gefilterte Abruf dasselbe data_fetched_at wie die letzte Log-Zeile
   (Cache), denselben Abruf einmal OHNE accounts-Filter wiederholen (sonst alles gleich, auch KEIN force_refresh).
   Das ist ein eigener Windsor-Cache mit eigenem Takt (28.11. 02:38 UTC: gefiltert noch 20:38:30, ungefiltert frisch
   02:37:49). Nur das Ergebnis mit dem neueren data_fetched_at loggen; growth_check.py überspringt die Auto-/Story-
   Videos und loggt nie Daten, die älter sind als die letzte Zeile desselben Videos.
2. Ergebnis-JSON als Datei speichern (Scratchpad) und ausführen:
   `python3 tools/tech/growth_check.py --append <datei.json>`
   → hängt für jedes Video der letzten 3 Tage eine Zeile an tech_growth_log.csv an und schreibt als letzte Zeile
   `ENTSCHEIDUNG: POSTEN|WARTEN - Grund`. Zahlen kurz auf Plausibilität prüfen.
3. Log committen und pushen (bei Konflikt `git pull --rebase`). Bei POSTEN: genau ein Video, danach unten im
   Post-Protokoll eintragen (Zeit in UTC, Video, Kanäle, Grund mit Aufrufen/Kurve des vorherigen Videos).
4. Buffer-Entwurf veröffentlichen (Nachholen): `edit_post` mit postId, mode `shareNow` UND `saveToDraft: false`.
   Nur mode shareNow lässt den Post als Entwurf liegen (getestet 2026-11-27). Danach mit `get_post` prüfen:
   scheduled → sending → sent (dauert ~2 min), externalLink = TikTok-Link.

## Regeln (aktuell, seit 01.12.2026)
Letztes Video = neuestes nach video_create_datetime (bzw. der letzte Eintrag im Post-Protokoll, solange das gerade
gepostete Video noch nicht in den Windsor-Daten ist). Alter = Stunden seit Veröffentlichung.
1. **Mindestalter:** Nicht posten, solange das letzte Video jünger als 2 h ist.
2. **Nachtruhe:** Nicht posten zwischen 00:00 und 07:59 Uhr Europe/Berlin.
3. **Stillstand → posten:** Alter ≥ 2 h UND Zuwachs seit dem vorigen Snapshot < max(5, 5 % der aktuellen Aufrufe).
4. **Starkes Wachstum → warten, aber höchstens bis Alter 6 h:** Zuwachs größer als im Intervall davor UND > 10 % der
   Aufrufe (Status WAECHST_STARK). Verglichen wird der Zuwachs pro Stunde, weil Windsor nur unregelmäßig (alle ~3–6 h)
   frische Zahlen liefert; bei gleich langen Intervallen ist das dasselbe wie „Zuwachs größer als im Snapshot davor“.
   Wächst das Video normal (Zuwachs ≥ Schwelle aus Regel 3), wird ebenfalls gewartet (WAECHST).
5. **Cache:** Gleiches data_fetched_at wie in der letzten Zeile desselben Videos = veralteter Cache (Zeile trotzdem
   loggen). Steht der Cache, gilt ab Alter ≥ 4 h Zuwachs 0 als Stillstand (→ posten), vorher „unbekannt“ (warten).
   Ein gerade gepostetes Video, das noch gar nicht in den Windsor-Daten ist, zählt genauso (keine Zahlen = Cache steht).
6. **Notbremse:** Alter ≥ 6 h → posten (zur nächsten erlaubten Uhrzeit), auch bei starkem Wachstum.
7. **Abstand:** Mindestens 2 h zwischen zwei Tech-Posts, auch bei TikTok-only Nachhol-Posts. Zählt der neuere
   Zeitpunkt aus „neuestes TikTok-Video“ und „letzter Eintrag im Post-Protokoll“.

## So rechnet growth_check.py
- Zeiten: video_create_datetime und data_fetched_at sind UTC (geprüft am 2026-11-26: Short 06 um 16:59:11 UTC
  committet, TikTok-Erstellzeit 16:59:58).
- Kurve = (Veröffentlichung, 0 Aufrufe) + alle eindeutigen Snapshots (gleiches data_fetched_at = ein Snapshot).
  Seit 01.12.: Zuwachs = neuester Snapshot minus vorheriger Snapshot (beim ersten Snapshot: seit Veröffentlichung),
  „Intervall davor“ = Zuwachs zwischen den beiden Snapshots davor; Vergleich für Regel 4 pro Stunde.
- Die Parameter stehen oben im Skript. Regeländerung = Skript UND diese Datei anpassen und unten eintragen.
- Vor einer Regeländerung prüfen, was sie früher entschieden hätte: `python3 tools/tech/growth_replay.py` (jeder Post
  im Protokoll) oder mit Zeitpunkten; alte Version zum Vergleich mit `--script` (z. B. aus `git show`).

## Kurven früherer Videos (Beobachtungen)
- Short 01 Red vs Blue (TikTok 2026-11-25 12:26 UTC): 74 Aufrufe nach ~35 h, nach ~41 h immer noch 74 (steht);
  Ø 9,2 s gesehen, 1,2 % bis zum Ende, 1 Follower.
- Short 06 Perfect Sync (TikTok 2026-11-26 16:59 UTC): 150 Aufrufe nach ~6,5 h, 155 nach ~12,6 h, 158 nach ~18,6 h →
  nach ~6 h fast flach; Ø 8,2 s gesehen, 16,8 % bis zum Ende.
- Short 03 Ball Grows (TikTok 2026-11-26 23:23 UTC): 11 Aufrufe nach 3 min, 200 nach ~6,2 h (Snapshot 27.11. 05:38 UTC;
  dazwischen nur Cache, Verlauf unbekannt); Ø 8,3 s gesehen, 2,7 % bis zum Ende. Danach bis 08:38 UTC nur Cache →
  bei Alter 9,3 h nach Regel 5 als Stillstand gewertet (Ball Shrinks nachgeholt). Nächster frischer Snapshot
  (27.11. 11:38 UTC, Alter 12,3 h): 203 → zwischen 6,2 h und 12,3 h nur +3, der Post bei 9,3 h war nicht zu früh.
- Short 04 Ball Shrinks (TikTok 2026-11-27 08:39 UTC, Nachholen): 198 Aufrufe nach 3,0 h (Snapshot 11:38 UTC; Ball Grows
  hatte 200 erst nach 6,2 h); Ø 8,9 s gesehen, 7,4 % bis zum Ende. Nächster frischer Snapshot (17:38 UTC, Alter 9,0 h):
  204 → zwischen 3 h und 9 h nur +6 → schon nach ~3 h flach. Bei 9,0 h nach Regel 3 (frische Daten) als Stillstand
  gewertet, Escape the Rings nachgeholt.
- Stand 27.11. 17:38 UTC (frisch): Ball Grows 204 nach 18,3 h (+1 seit 12,3 h), Perfect Sync 163 nach 24,6 h (+5 seit
  18,6 h), Red vs Blue 74 (steht). Kein Video hat bisher einen späten Schub bekommen.
- Windsor (Trial) liefert TikTok-Daten nur etwa alle 6 h frisch (Snapshots 26.11. 23:26, 27.11. 05:38 und 11:38 UTC);
  die Stundenwerte dazwischen sind linear interpoliert. Bisher flachen alle Videos nach ~6 h ab (Perfect Sync,
  Ball Grows) → Regel 5 (Cache-Stillstand ab 8 h) greift nicht zu früh.
- Beantwortet (27.11.): Legt ein Video mit schnellem Start (Ball Shrinks) nach 6 h noch zu? Nein (198 → 204 zwischen
  3 h und 9 h). Muster bisher: alle Simulationen landen nach 3–6,5 h bei ~150–200 Aufrufen und bleiben dort.
  Keine Regeländerung: die Regeln passen zu den Kurven, und Windsor liefert ohnehin nur alle ~6 h frische Zahlen
  (dazwischen ist die Kurve linear, „letzte Stunde vs. Stunde davor“ ist dann immer gleich). Weiter beobachten, ob ein
  „What if“-Video (Short 07) anders verläuft.
- Short 05 Escape the Rings (TikTok 2026-11-27 17:38 UTC, Nachholen): 267 Aufrufe nach 3,0 h (frischer Snapshot
  20:38 UTC) → bester Start aller Simulationen (Ball Shrinks 198 nach 3,0 h); Ø 10,5 s gesehen (bisher höchster Wert
  der Simulationen), 4,1 % bis zum Ende, 7 Likes. Gleicher Snapshot: Ball Shrinks 204 nach 12,0 h (+0 seit 9,0 h),
  Ball Grows 204 nach 21,3 h, Perfect Sync 163, Red vs Blue 74 → alle älteren flach, kein später Schub.
  Dieser frische Snapshot kam schon 3 h nach dem letzten (17:38 → 20:38 UTC), vorher ~6 h – evtl. weil Windsor beim
  Verbinden der neuen Konten neu geladen hat; nicht als neuen Takt voraussetzen.
- **Erster später Schub (28.11.):** Escape the Rings 267 Aufrufe nach 3,0 h → **617 nach 9,0 h** (frischer Snapshot
  28.11. 02:37 UTC über den Abruf ohne accounts-Filter; gefiltert stand der Cache noch auf 20:38 UTC) = +350 in 6 h,
  mehr als in den ersten 3 h. Wann genau der Schub kam, ist unbekannt (dazwischen keine Daten). Bestes Tech-Video
  bisher; Ø 10,0 s gesehen, 2,9 % bis zum Ende, 9 Likes, 0 Shares, 0 Follower. Gleicher Snapshot: Ball Shrinks 206
  (+2 in 6 h), Ball Grows 205, Perfect Sync 164, Red vs Blue 74 → die anderen bleiben flach. Die Annahme „alle Videos
  flachen nach ~6 h ab“ gilt also nicht immer → Regel 5 geändert (siehe unten). Offene Frage: Wächst Escape the Rings
  beim nächsten frischen Snapshot weiter, und bekommt Short 07 (What if) auch einen späten Schub?
- **Schub läuft weiter (28.11. 08:38 UTC, frisch, diesmal schon über den gefilterten Abruf):** Escape the Rings
  267 nach 3 h → 617 nach 9 h → **1114 nach 15,0 h** = +497 in 6 h, also sogar schneller als zwischen 3 h und 9 h
  (+350). Likes aber unverändert 9, 0 Shares, 0 Follower, Ø 9,6 s gesehen, 2,9 % bis zum Ende → viele neue
  Zuschauer, kaum Interaktion. Gleicher Snapshot: Ball Shrinks 206 (+0 in 6 h), Ball Grows 206 (+1), Perfect Sync 166
  (+2), Red vs Blue 75 (+1) → alle anderen flach. Erste Frage beantwortet: ja, wächst weiter. Windsor erneuert den
  Cache offenbar genau ~6 h nach dem letzten Abruf (02:37:49 → 08:38:50) beim nächsten Abruf → nächster frischer
  Stand frühestens ~14:38 UTC. Hält das Tempo an, wäre Escape the Rings um 17:38 UTC (24 h) noch im Schub → Regel 6
  angepasst (siehe unten). Offene Frage: Wie lange hält so ein später Schub, und bekommt Short 07 (What if) auch einen?
- **Schub hält auch nach 24 h an (28.11. 17:39 UTC, frisch):** Escape the Rings 267 (3 h) → 617 (9 h) → 1114 (15 h) →
  **3532 nach 24,0 h** = +2418 in 9 h (Ø ~270/h; Verlauf dazwischen unbekannt). Likes 9 → 22, 0 Shares, 0 Follower,
  Ø 9,1 s gesehen, 2,4 % bis zum Ende → riesige Reichweite, aber kaum Bindung/Abos. Gleicher Snapshot: Ball Shrinks 211
  (+5 in 9 h), Ball Grows 210 (+4), Perfect Sync 170 (+4), Red vs Blue 76 (+1) → die anderen bleiben flach (minimales
  Plus evtl. durch Profilbesuche). Notbremse (24 h) wurde durch Regel 6 wie vorgesehen aufgehalten (frisch, +806 in 3 h
  ≥ Schwelle 177). Lücke: zwischen 11:38 und 17:38 UTC gibt es keine Tech-Takt-Commits (Läufe 12:38–16:38 fehlen;
  vermutlich auch kein Windsor-Abruf, sonst wäre der Cache schon ~14:38 erneuert worden) → die 9 h zwischen den
  Snapshots sind linear interpoliert. Nächster frischer Stand voraussichtlich nachts (~6 h nach 17:39 UTC, Nachtruhe).
- **Schub vorbei (01.12. 13:03 UTC, frisch):** Escape the Rings 3532 nach 24,0 h → **3688 nach 91,4 h** = +156 in 67 h
  (Ø ~2/h) → der späte Schub endete um ~24 h herum (genauer Zeitpunkt unbekannt). Endstand bestes Tech-Video:
  3688 Aufrufe, 23 Likes, 0 Shares, 0 Follower, Ø 9,4 s gesehen, 2,4 % bis zum Ende. Gleicher Snapshot: Ball Shrinks 215,
  Ball Grows 215, Perfect Sync 176, Red vs Blue 80 → nur minimales Plus. **Lücke:** zwischen 28.11. 17:39 und 01.12.
  13:03 UTC kein einziger Tech-Takt-Lauf (2,8 Tage; andere Aufgaben zeigen am 30.11./01.12. „Nutzungslimit erreicht“,
  vermutlich derselbe Grund) → die Notbremse kam ~2,8 Tage zu spät, der Kanal war so lange ohne neues Video.
  Antwort auf die offene Frage „wie lange hält ein später Schub“: hier ~3 h bis ~24 h nach Veröffentlichung.

## Änderungen an den Regeln (Datum – was – warum)
- 2026-11-26: Datei mit den Startregeln angelegt. Festgelegt: Notbremse gegen laufenden Schub (Regel 6) und Abstand
  über das Post-Protokoll (Regel 7), damit nie zwei Posts kurz hintereinander rausgehen, wenn Windsor alte Daten liefert.
- 2026-11-27 (20:38 UTC): Keine Regeländerung, aber Datenabruf abgesichert: Windsor liefert jetzt 3 TikTok-Konten.
  Abruf mit accounts-Filter auf Tech Nik (Schritt 1) und Schutz in growth_check.py (fremde Videos werden übersprungen).
  Grund: Sonst wäre die Eiffelturm-Story (Tiny Tales, 19:34 UTC) als „letztes Tech-Video“ gewertet worden und Auto-/
  Story-Zahlen hätten die Kurven verfälscht.
- 2026-11-28 (02:40 UTC): **Regel 5 entschärft + Ersatz-Abruf.** (1) Cache-Stillstand ab 8 h nur noch, wenn das Video
  beim letzten frischen Snapshot schon flach war; wuchs es da noch, wird auf frische Daten gewartet (Status
  WAECHST_ZULETZT; Notbremse 24 h bleibt). Grund: Escape the Rings legte zwischen 3 h und 9 h von 267 auf 617 Aufrufe
  zu, während die gefilterten Daten seit 20:38 UTC standen. Mit der alten Regel wäre heute um 07:38 UTC (08:38 Berlin)
  gepostet worden, egal was der nächste frische Snapshot zeigt – also womöglich mitten in einen Schub. Rückblick-Test
  (growth_replay.py): einzige Änderung früherer Entscheidungen = Ball Shrinks wäre am 27.11. 3 h später nachgeholt
  worden (11:38 statt 08:41 UTC, beim frischen Snapshot 203 Aufrufe); Escape the Rings (Regel 3, frische Daten) gleich.
  Passt zu „lieber etwas zu spät als zu früh“. (2) Ersatz-Abruf ohne accounts-Filter, wenn der gefilterte nur Cache
  liefert (eigener Windsor-Cache, war hier 6 h frischer); growth_check.py loggt keine Daten, die älter sind als die
  letzte Zeile desselben Videos (sonst würde Cache als frisch gewertet).
- 2026-11-28 (08:45 UTC): **Regel 6 – Schub hält die Notbremse auch bei Cache-Daten auf** (Parameter PUSH_HOLD_H = 7 h
  in growth_check.py). Grund: Escape the Rings wächst nach 15 h schneller als je zuvor (+497 in 6 h). Windsor liefert
  nur alle ~6 h frische Zahlen; „frisch“ (< 3 h) ist also nur die Hälfte der Zeit. Mit der alten Regel hätte die
  Notbremse um 18:38 oder 19:38 UTC gepostet, sobald der Snapshot von ~14:38/15:38 UTC 3–4 h alt ist – auch wenn
  dieser Snapshot noch +190 Aufrufe in 3 h zeigt (simuliert; das Skript schrieb dabei selbst „Schub hat Vorrang, auf
  frische Daten warten“ und postete trotzdem). Das widerspricht „ein laufender Schub hat immer Vorrang“ und hinge nur
  vom Cache-Takt ab, nicht vom Video. Jetzt wird bis zum nächsten frischen Snapshot gewartet, höchstens 7 h nach dem
  letzten; kommt keiner, greift die Notbremse wie bisher (simuliert: ohne neuen Snapshot Post um 18:38 UTC wie vorher).
  Rückblick-Test (growth_replay.py, alle Posts im Protokoll und jede Stunde 26.11. 23:38 bis 28.11. 08:38 UTC): keine
  einzige frühere Entscheidung ändert sich.
- 2026-12-01 (13:05 UTC): **Zwei Fehlerkorrekturen in growth_check.py, keine Regeländerung.** (1) Das neueste Tech-Video
  wird immer geloggt, auch wenn es älter als 3 Tage ist. Grund: nach 2,8 Tagen ohne Läufe war Escape the Rings 3,8 Tage
  alt → 0 neue Zeilen, und die Entscheidung lief auf 67 h alten Log-Daten (Status WAECHST_ZULETZT statt frisch
  gemessenem Stillstand). (2) „Letzte Stunde > Stunde davor“ mit Toleranz EPS = 1e-6. Grund: zwischen zwei Snapshots ist
  die Kurve linear, beide Werte sind gleich; Rundungsfehler machten daraus „+2 > +2“ = SCHUB_BEGINNT, was ohne Notbremse
  einen Stillstand-Post blockiert hätte. Rückblick-Test (alle Posts im Protokoll + jede Stunde 26.11. 23:38 bis
  28.11. 17:39 UTC): keine frühere Entscheidung ändert sich.
- Hinweis 2026-12-01: Die geplante Aufgabe wurde um 13:03:39 UTC geändert (schneller posten: alle 2 h, Notbremse 6 h,
  Abstand 2 h). Der Lauf von 13:03 UTC lief noch mit dem alten Auftrag und den alten Regeln; die Entscheidung (posten)
  wäre unter beiden gleich gewesen.
- 2026-12-01 (13:20 UTC): **Neue, schnellere Regeln (Wunsch des Nutzers, Auftrag vom 01.12.).** Mindestalter und Abstand
  4 h → 2 h; Stillstand = Zuwachs seit dem vorigen Snapshot < max(5, 5 %) statt 3-h-Fenster + Stundenvergleich;
  Cache-Stillstand ab 4 h statt 8 h und ohne die WAECHST_ZULETZT-Ausnahme; Notbremse 24 h → 6 h, ohne Schub-Ausnahme
  (starkes Wachstum wartet höchstens bis 6 h); Lauf alle 2 h statt stündlich. Ein gerade gepostetes Video, das noch
  nicht in Windsor ist, wird nach Post-Protokoll-Alter bewertet (vorher: warten bis 24 h). Umgesetzt in growth_check.py,
  mit 11 Testfällen geprüft (u. a. 0,1/3/4,5/6,5 h ohne Windsor-Daten, starkes Wachstum vor/nach 6 h, Nachtruhe).
  Rückblick-Test (2-h-Raster 26.–28.11.): Mit den neuen Regeln wäre am 27.11. nach Ball Grows um 07:37 UTC und nach
  Ball Shrinks schon um 13:37 UTC gepostet worden (statt 08:41 / 17:40), und nach Escape the Rings am 28.11. um
  07:37 UTC (08:37 Berlin, Notbremse nach Nachtruhe) – also mitten in dessen späten Schub (617 → 3532 Aufrufe zwischen
  9 h und 24 h). **Offene Frage:** Bremst ein neues Video den laufenden Schub des vorherigen? Beim nächsten Schub
  beobachten (Aufrufe des älteren Videos in den Snapshots nach dem neuen Post).

## Post-Protokoll (neueste unten)
Format: `- JJJJ-MM-TTTHH:MM:SSZ | Video | Kanäle | Grund (Aufrufe/Kurve des vorherigen Videos)`
- 2026-11-25T12:26:35Z | Short 01 Red vs Blue | TikTok | vor Einführung des Takts (Zeit laut Windsor)
- 2026-11-26T16:59:58Z | Short 06 Perfect Sync | TikTok | vor Einführung des Takts (Zeit laut Windsor)
- 2026-11-26T23:23:15Z | Short 03 Ball Grows | TikTok | vor Einführung des Takts (Zeit laut Windsor)
- 2026-11-27T08:41:36Z | Short 04 Ball Shrinks (Nachholen, Buffer-Entwurf) | TikTok | Ball Grows: 200 Aufrufe beim letzten frischen Snapshot (05:38 UTC, 6,2 h alt; davor 11 nach 3 min), seitdem 3,0 h nur Cache, Alter 9,3 h → Regel 5 (Cache-Stillstand ab 8 h). TikTok https://tiktok.com/@tech.nik4/video/7712768294368840999
- 2026-11-27T17:40:39Z | Short 05 Escape the Rings (Nachholen, letzter Buffer-Entwurf) | TikTok (YouTube/Instagram schon online) | Ball Shrinks: 198 Aufrufe nach 3,0 h (11:38 UTC), 204 nach 9,0 h (frischer Snapshot 17:38 UTC) → +6 in 6 h; Zuwachs 3 h +3 < Schwelle 10, letzte Stunde +1 = davor +1 → Regel 3 (Stillstand). TikTok https://tiktok.com/@tech.nik4/video/7712907204097035559
- 2026-12-01T13:07:08Z | Short 07 Rice Chessboard (What if, aus tech_queue.txt) | YouTube + TikTok + Instagram | Escape the Rings: 3532 Aufrufe nach 24,0 h (28.11. 17:39 UTC), 3688 nach 91,4 h (frischer Snapshot 01.12. 13:03 UTC) → +156 in 67 h; Zuwachs 3 h +7 < Schwelle 184 = Stillstand, Alter ≥ 24 h → Regel 6 (Notbremse, seit ~2,8 Tagen fällig, dazwischen keine Läufe). YouTube Make-Exec 13e66eee09b64eb5bf227a07395bef6b (SUCCESS); TikTok https://tiktok.com/@tech.nik4/video/7714321626506054951 (Buffer 6b0ec67cccf97bc066de2a8d, sent 13:09 UTC); Instagram Media 17932350444429848 (Erstkommentar 18150712549598418)
- 2026-12-04T21:15:12Z | Short 13 Egg Chaos (Wunsch des Nutzers, sofort) | YouTube + TikTok + Instagram | auf ausdrücklichen Wunsch sofort gepostet, Takt-Regeln übergangen. Stimme: ElevenLabs "Egg." (Nick, eleven_v4, 4 Credits), lokal gepitcht. TikTok Buffer 6b132d60eeb274c85c0db757 (sending); Instagram Media 18123227707984123; YouTube Make 8829688 (tech)
- 2026-12-05T16:58:15Z | Short 16 Trillion Dollar Stack (What if, neu, täglicher Auftrag) | YouTube + TikTok + Instagram | täglicher Auftrag ohne Statistik-Prüfung; Short 14/15 in tech_queue.txt warten auf Freigabe. YouTube Make-Exec 9be421d42a8448a8b50833a7fe11571d (SUCCESS); TikTok Buffer 6b1442a7d6128a66acc35af5 (sending); Instagram Media 17916358083572239
