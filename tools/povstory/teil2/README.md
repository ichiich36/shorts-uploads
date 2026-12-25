# Northbound 307, Teil 2 („Take her hand“)
Baut auf Teil 1 auf (`../README.md`), eigene Dateien nur fuer das Neue.
- `station.js` Bahnhof mit Uhr, Vermisst-Plakaten, Telefonzelle, schaltbaren Laternen, Zug von aussen. `portrait.js` Foto von Sam fuer die Plakate. `film.js` alle 23 Szenen, Zeiten haengen an den Zeilen in `ton/plan.json`.
- Ton: `aufnahme.py` (con, ivy, sam), `schnitt.py`, `ton.py`. Rohaufnahmen in `/mnt/project-files/povstory/teil2/ton/`.
- Bild: Ordner als `teil2` neben die Dateien aus Teil 1 in den Webserver (Port 8781) haengen, dann `node dreh.js <ordner> 0:2130 1440 1.3` (30 Bilder je Sekunde, etwa 4,5 s je Bild). Entwurf: Breite 360, ss 1.
- Ende: „RUN WITH IVY“ oder „ANSWER THE PHONE“. Merken fuer Teil 3: Sam ist der Vermisste, Ivy sucht ihn seit drei Jahren, das Telefon ruft er selbst an, der Schaffner steht im letzten Bild neben der Zelle.
