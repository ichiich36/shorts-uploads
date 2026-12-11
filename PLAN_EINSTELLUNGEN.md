# ⚙️ PLAN-EINSTELLUNGEN – hier stellst du selbst ein, wie oft und wann gepostet wird

**So änderst du etwas:** nur die Werte rechts vom `=` ändern, speichern (auf GitHub: Stift-Symbol → ändern → „Commit changes“). Fertig.
Die geplanten Aufgaben lesen diese Datei bei jedem Lauf und richten sich danach.

- `AKTIV = ja` oder `nein` → `nein` = der Kanal postet nicht, bis du wieder `ja` schreibst.
- `POSTS_PRO_TAG = 1` → wie viele Videos pro Tag (1 oder 2; YouTube erlaubt über Buffer höchstens 2 pro Tag).
- `UHR = 17:07` → wann gepostet wird (Uhrzeit Berlin, Format SS:MM). Bei 2 Posts zwei Zeiten mit Komma: `UHR = 12:07, 17:07`.

## Bau – How It Was Built
BAU_AKTIV = ja
BAU_POSTS_PRO_TAG = 1
BAU_UHR = 16:57

## Lit From Within (Motivation)
LIT_AKTIV = ja
LIT_POSTS_PRO_TAG = 1
LIT_UHR = 17:07

## Flugzeug – AeroPulse „How Planes Work“
FLUG_AKTIV = ja
FLUG_POSTS_PRO_TAG = 1
FLUG_UHR = 18:17

## Tech – COLOR BATTLE
TECH_AKTIV = ja
TECH_POSTS_PRO_TAG = 1
TECH_UHR = 17:37

## Autos – How Cars Work (FactPulse)
AUTOS_AKTIV = ja
AUTOS_POSTS_PRO_TAG = 1
AUTOS_UHR = 18:38

## Body – How Your Body Works (TinyTales)
BODY_AKTIV = ja
BODY_POSTS_PRO_TAG = 1
BODY_UHR = 19:31

---

## Für Claude (Ali muss hier nichts lesen)

Jeder Lauf beginnt mit `python3 tools/zeitplan.py <bau|lit|flug|tech|autos|body>` (liest diese Datei von `origin/main`,
fragt Buffer, was heute/morgen schon gepostet oder eingeplant ist, und nennt die freien Termine):

- `AKTIV=nein` → nichts posten, nichts bauen, Ali kurz melden.
- Für jeden freien Termin **von heute** ein „bereit“-Video nehmen (fehlt eins: zuerst bauen). Zeigt das Skript `SOFORT`,
  ohne Zeitangabe posten; zeigt es `--due-at <Zeit>`, genau damit einplanen (Buffer postet dann pünktlich zur Uhrzeit).
- Danach so viele Videos bauen, dass morgen `POSTS_PRO_TAG` bereit sind, und sie gleich für die freien Termine **von morgen**
  mit `--due-at` einplanen (Status „eingeplant <Datum Uhr> + IDs“). So stimmt die Uhrzeit, egal wann der Lauf startet.
- Meldet das Skript `ABWEICHUNG` (Ali hat die Uhrzeit geändert, ein eingeplanter Post steht noch auf der alten Zeit):
  `python3 tools/zeitplan.py <kanal> --anpassen` verschiebt ihn auf die neue Uhrzeit.
- Nie mehr als `POSTS_PRO_TAG` Posts pro Tag und Kanal. Fehlt der Buffer-Key, zählt der Log/die Warteschlange des Handbuchs.
- Fehlt diese Datei oder ein Wert: 1 Post pro Tag zur bisherigen Uhrzeit (Werte oben = Stand 11.12.2026).
