# PLAN_EINSTELLUNGEN – hier änderst du selbst, wie oft und wann gepostet wird

Nur die Werte rechts vom `=` ändern, speichern, fertig. Gilt für den nächsten Lauf der jeweiligen geplanten Aufgabe.
Zeiten in Europe/Berlin, Format HH:MM.

## Tech (techtbe24 / tech.nik4 / technik96)
TECH_AKTIV=ja
TECH_VIDEOS_PRO_TAG=1
TECH_ZEN_VIDEOS_PRO_TAG=1
TECH_UHR=17:37 (Spiel), TECH_ZEN_UHR=11:51 (Zen)
# Insgesamt 2 Videos/Tag = 1 COLOR BATTLE (TECH_VIDEOS_PRO_TAG, zählt nur COLOR-BATTLE-Videos) + 1 Zen. „Tech Zen“ 11:51 baut 1 Zen-Video (channels/tech_zen.md), „Tech Spiel“ 17:37 baut 1 COLOR-BATTLE-Video (channels/tech.md). Jede prüft nur ihr eigenes Format im Log.

## Autos – How Cars Work (FactPulse)
AUTOS_AKTIV=ja
AUTOS_VIDEOS_PRO_TAG=1
AUTOS_UHR=18:38

## Body – How Your Body Works (TinyTales)
BODY_AKTIV=ja
BODY_VIDEOS_PRO_TAG=1
BODY_UHR=19:31

## Regeln für die geplanten Aufgaben
- AKTIV=nein → an dem Tag nichts tun.
- Pro Lauf genau 1 Video. Stehen im Log des Handbuchs heute (Europe/Berlin) schon VIDEOS_PRO_TAG Videos → nichts tun, kurz melden. Sonst posten.
- Die Uhrzeit liegt im Zeitplan der geplanten Aufgabe (nicht im Repo lesbar): Wer UHR ändert, sagt es Claude im Projekt-Chat, der Zeitplan wird angepasst. Mehr als 1 Video pro Tag = zusätzliche Zeitpunkte, ebenfalls Claude sagen (z. B. „Tech 2 pro Tag, 12:00 und 17:37“); dann hier die Zahl und die Uhrzeiten (`TECH_UHR=12:00, 17:37`) eintragen.
- Fehlt diese Datei oder ein Wert: Standard 1 Video pro Tag zur bisherigen Uhrzeit.

## Verlauf (gilt für jeden Lauf, ganz am Ende)
- Eine Zeile in `VERLAUF.md` anhängen: `Datum Uhrzeit | Kanal | Video | Status je Kanal (TikTok/YouTube/Instagram) | Link`. Auch bei „nichts getan“ oder Fehler (mit Grund). Committen und pushen.
- Den Thread des Laufs NICHT als erledigt markieren (nicht resolven), damit er im Projekt sichtbar bleibt.
