# Kanal-Agenten (Ali 17.12.2026: „pro Kanal 1 Agent, Namen wie die Nische“)

Jeder Kanal hat einen festen Agenten. Die Profile liegen in `.claude/agents/<name>.md` (Claude Code zeigt sie dort mit Farbe an).
Die täglichen geplanten Aufgaben tragen den Agenten-Namen vorne („Agent Bau – …“) und sind die Arbeit des jeweiligen Agenten.

| Agent | Farbe | Kanal | Posting | Handbuch |
|---|---|---|---|---|
| Bau | orange | How It Was Built | täglich 16:57 | channels/howitwasbuilt.md |
| Autos | rot | How Cars Work (FactPulse) | täglich 18:38 | channels/factpulse.md |
| Flugzeug | cyan | AeroPulse – How Planes Work | täglich 18:17 | Repo fly: HANDBUCH.md |
| Tech | lila | Tech (Simulationen, Spiele) | täglich 10:00 + 17:00 | channels/tech.md |
| Body | pink | How Your Body Works (Tiny Tales) | täglich 19:31 | channels/body.md |
| IT | grün | Lit Within (16-Bit-RPG) | täglich 17:07 | channels/litwithin.md |

## Aufgaben (gleich für alle Agenten)
Alle aktiv seit Ali 17.12.2026 („übernimm alle Aufgaben“):
- **Täglich (geplante Aufgabe „Agent <Name> – …“):** bauen und posten, Handbuch verbessern, Thema bevorzugt aus dem Ideen-Vorrat, Titel nach Titel-Test (A/B) – beides im Arbeitsblatt `channels/agenten/<name>.md` (Branch claude/project-thread-dpnauw).
- **Jeden Morgen 08:23 („Agenten – Post-Kontrolle“):** `python3 tools/agenten/post_kontrolle.py` prüft die Posts von gestern auf allen Plattformen, meldet Fehler an Ali.
- **Sonntags 11:17 („Agenten – Wochenrunde“):** Zahlen der Woche (Windsor: Instagram, TikTok, YouTube), Top 3 / Flop 3, Kommentare auswerten, Ideen-Vorrat auf 10 auffüllen, Titel-Test auswerten, Wochenbericht an Ali mit 3 Vorschlägen pro Kanal.

## Regeln für alle
- Größere Stilwechsel (Look, Stimme, Format, Länge, Zeiten) nur nach Alis OK.
- Nie doppelt posten, pro Netzwerk ein Versuch, Keys nie ausgeben.
- Kanäle aus dem Projekt „social02“ werden dort betreut, nicht hier doppelt.

## Arbeiten auf main (Ali 17.12.2026)
„Kannst du nicht direkt in main arbeiten? … kein Lust mehr, dass ich die PR selber annehmen muss.“
Agenten-Dateien (`.claude/agents/`, `channels/agenten/`, `channels/AGENTEN.md`, `tools/agenten/`) werden direkt auf main committet, ohne PR.
Die täglichen Läufe lesen die Arbeitsblätter noch von `claude/project-thread-dpnauw`: nach jedem Push auf main auch `git push origin main:claude/project-thread-dpnauw` ausführen, damit beide gleich sind.
