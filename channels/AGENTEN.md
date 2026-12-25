# Kanal-Agenten (Ali 17.12.2026: „pro Kanal 1 Agent, Namen wie die Nische“)

Jeder Kanal hat einen festen Agenten. Die Profile liegen in `.claude/agents/<name>.md` (Claude Code zeigt sie dort mit Farbe an).
Die täglichen geplanten Aufgaben tragen den Agenten-Namen vorne („Agent Bau – …“) und sind die Arbeit des jeweiligen Agenten.

| Agent | Farbe | Kanal | Posting | Handbuch |
|---|---|---|---|---|
| Bau | orange | How It Was Built | täglich 16:57 | channels/howitwasbuilt.md |
| Autos | rot | How Cars Work (FactPulse) | täglich 18:38 | channels/factpulse.md |
| Flugzeug | cyan | AeroPulse – How Planes Work | täglich 18:17 | Repo fly: HANDBUCH.md |
| Tech | lila | Autovergleiche früher gegen heute (ab 22.12.) | täglich 17:00 | channels/tech.md |
| Body | pink | How Your Body Works (Tiny Tales) | täglich 19:31 | channels/body.md |
| IT | grün | Lit Within (HD-Pixel-Look) | täglich 17:07 | channels/litwithin.md |

## Frische Läufe (ab 23.12.2026)
Bau, Autos, Body, IT, Flugzeug und die Post-Kontrolle starten jeden Tag in einem neuen Thread und lesen ihren Stand aus `channels/agenten/lauf/`. Nachrichten für diese Läufe dort eintragen, nicht in den alten Thread schreiben (Regeln: `channels/agenten/lauf/README.md`).

**Startzeiten ab 26.12.2026** (Ali 25.12.: früh anfangen, viel Renderzeit, Vorrat; Regeln in QUALITAET.md Punkt 12): Tech 07:41, Autos 08:11, Body 09:37, Flugzeug 10:47, IT 11:53, Bau 13:11. Die Postzeiten in der Tabelle oben bleiben die Zieltermine in Buffer.

### Sparsam arbeiten (Ali 23.12.2026: weniger Verbrauch, gleiche Qualität)
Jeder einzelne Schritt liest den ganzen bisherigen Verlauf neu. Gespart wird bei Schritten und Textausgaben, nie an Code für Modelle und Szenen, an Prüfrunden, Details oder Renderzeit (QUALITAET.md Punkt 9, Ali 23.12.: „rendern, rendern, rendern, und schreiben und coden damit es gut aussieht“).
- Zusammengehörige Befehle in einem Aufruf bündeln, alle Pflichtdateien am Anfang auf einmal lesen und danach nicht noch einmal.
- Ausgaben kurz halten: Protokolle in eine Datei, davon nur die letzten Zeilen oder Fehler zeigen (`| tail -5`).
- Standbilder erst als Kontaktbogen ansehen, dann nur auffällige Stellen und die Hauptmotive in voller Größe.
- Beim Rendern lange Warteblöcke (etwa 9 min) statt vieler kurzer Abfragen, Checkliste nur bei echten Fortschritten ändern.

## Videos für Buffer (ab 22.12.2026, Ali: „Extra-Repo nur für Videos“)
shorts-uploads wird nach dem 27.12. privat, Buffer lädt aus dem öffentlichen Repo `ichiich36/shorts-videos`. Ablauf bleibt: Video nach `videos/` auf main,
vorher **immer** `tools/upload/hochskalieren.py` (alle Kanäle 1440×2560, QUALITAET.md Punkt 13), dann `tools/upload/buffer_post.py` mit der gewohnten shorts-uploads-Adresse; es kopiert das Video nach shorts-videos und schreibt die Adresse um. Am Ende frischt es die Agenten-Seite auf (Zeile „Agenten-Seite: ok“), dafür ist nichts weiter zu tun. Wer Posts ohne `buffer_post.py` oder `buffer_swap_video.py` ändert, ruft danach `python3 tools/agenten/seite/build.py --live` auf.
Einmal pro Thread: `add_repo(owner="ichiich36", repo="shorts-videos", access="push")`. „Raw-URL prüfen“ (200, Größe) macht das Skript selbst.
In shorts-videos nur fertige Videos, nie Code, Texte oder Schlüssel; nichts löschen, was noch eingeplant ist.

## Look ab 22.12.2026 (verbindlich, Ali: „poste ab jetzt immer die Videos so“)
| Agent | Look | Wo steht es |
|---|---|---|
| Bau | ab Folge 25: 3D „Lebendiges Museumsmodell“ | channels/howitwasbuilt.md oben, tools/howitwasbuilt/3d/README.md |
| Autos | 3D-Look (cars_look), Vorlage Teil 26, Vollbild | channels/factpulse.md oben, tools/cars_look/README.md |
| Flugzeug | Tagesstil 3D (v3d/part14) | Repo fly: HANDBUCH.md oben, v3d/ANLEITUNG.md |
| Tech | Ab 22.12. nur noch Autovergleiche (wie Land Cruiser 1960 vs. heute, 3D, Motor-Nahaufnahmen detaillierter) | channels/tech.md, tools/cars_compare/README.md |
| Body | 3D, aufgeschnittene Organe ohne Menschen (Vorlage Teil 21, tools/body_zahn) | channels/body.md oben |
| IT | HD-Pixel wie IT 10 „RAM voll“ | channels/litwithin.md oben, tools/itchannel/hd/README.md |

## Aufgaben (gleich für alle Agenten)
Alle aktiv seit Ali 17.12.2026 („übernimm alle Aufgaben“):
- **Täglich (geplante Aufgabe „Agent <Name> – …“):** bauen und posten, Handbuch verbessern, Thema bevorzugt aus dem Ideen-Vorrat, Titel nach Titel-Test (A/B) – beides im Arbeitsblatt `channels/agenten/<name>.md` (main).
- **Jeden Morgen 08:23 („Agenten – Post-Kontrolle“):** `python3 tools/agenten/post_kontrolle.py` prüft die Posts von gestern auf allen Plattformen, meldet Fehler an Ali.
- **Sonntags 11:17 („Agenten – Wochenrunde“):** Zahlen der Woche (Windsor: Instagram, TikTok, YouTube), Top 3 / Flop 3, Kommentare auswerten, Ideen-Vorrat auf 10 auffüllen, Titel-Test auswerten, Wochenbericht an Ali mit 3 Vorschlägen pro Kanal.

## Qualitäts-Standard (Ali 18.12.2026: „Mache alles 100x besser“)
Jedes Video geht vor dem Hochladen durch `channels/agenten/QUALITAET.md` (Hook, Tempo, Ton, Fakten, Titel/Teil-Nummer, Selbst-Check, YouTube-Abstand, Details, Maßstab).
**Lob ist kein Auftrag zur Wiederholung (Ali 23.12.2026):** Es setzt das Niveau, nicht Ort, Hintergrund, Tageszeit oder Gag. Jede Folge bekommt bewusst eine neue Szene (QUALITAET.md Punkt 11). Ausnahme: Autovergleiche spielen immer im Filmstudio, nur die Kulisse im Hintergrund wechselt. Jedes Arbeitsblatt hat dafür „Offene Mängel“ und „Letzte Videos – was war besser“.

## YouTube-Zeit
Regel und Rechenweg stehen nur in `channels/agenten/QUALITAET.md` Punkt 7.

## Regeln für alle
- **Handbücher kurz halten:** Ersetzt eine neue Regel eine alte, die alte löschen (Git und `channels/archiv/` behalten sie). Jede Regel steht nur an einer Stelle. Logs höchstens 3 Einträge.
- Größere Stilwechsel (Look, Stimme, Format, Länge, Zeiten) nur nach Alis OK.
- Nie doppelt posten, pro Netzwerk ein Versuch, Keys nie ausgeben.
- Kanäle aus dem Projekt „social02“ werden dort betreut, nicht hier doppelt.

## Arbeiten auf main (Ali 17.12.2026)
„Kannst du nicht direkt in main arbeiten? … kein Lust mehr, dass ich die PR selber annehmen muss.“
Agenten-Dateien (`.claude/agents/`, `channels/agenten/`, `channels/AGENTEN.md`, `tools/agenten/`) werden direkt auf main committet, ohne PR.
Alle täglichen Läufe arbeiten seit 17.12. auf main und lesen die Arbeitsblätter von main. Alte Branches (kkevjw, ggqfu4, k1qsra, j2yfqi, tech-rotation-1217) bleiben stehen, weil eingeplante Posts ihre Raw-URLs nutzen: nicht löschen.
