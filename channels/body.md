# TinyTales – „How Your Body Works“ (Kanal-Handbuch)

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tools/story*/ und
story_queue.txt NICHT lesen (Archiv; die Storys sind seit 01.12.2026 beendet). Sparsam arbeiten (Claude-Limit + Credits).

## Kanal
- Konto ichiichii631@gmail.com (früherer Story-Kanal). Englisch, sachlich, **nur erklären, wie der Körper funktioniert –
  keine medizinischen Ratschläge, keine Gesundheitstipps.**
- Rhythmus: Di/Do/Sa 19:31 Berlin (geplante Aufgabe „Body“). Pro Tag höchstens 1 Teil.
- Stimme Jessica `cgSgspJ2msm6clMCkdW9`, `eleven_v4`, generations_count 1, vorher `creative_create_flow`. Nie ein zweiter Take.
- Datei: `videos/HowBodyWorks_PartN_<Topic>.mp4`, 1080x1920, 30 fps, 65–70 s.
- Design = Auto-Serie, Akzent Rosa ROSE (251,113,133): Header „HOW YOUR BODY WORKS“ + „PART N: THE …“ (gelb),
  rosa Fortschrittsbalken, Badges y 395, Captions y 1460, Follow-Button y 1300, Teaser y 1180.

## Serienplan
1 Heart ✓ · 2 Lungs ✓ · 3 Brain ✓ · 4 Muscles ✓ · 5 Bones ✓ · 6 Stomach · 7 Eyes · 8 Sleep · 9 Blood · 10 Immune System ·
11 Skin · 12 Kidneys · 13 Ears · 14 Liver · 15 Nerves & Reflexes
Teil N = höchste Nummer in `videos/HowBodyWorks_Part*` + 1. Nach dem Posten hier das ✓ setzen.

## Ablauf
0. Log unten: heute schon gepostet → nichts tun, kurz melden.
1. Credits: ElevenLabs `account_get_usage`. Nicht mehr sparen (Ali 09.12.): nur wenn < 1.000 übrig → nicht bauen, Ali melden (dann Gemini-Stimme).
2. `tools/body/script.py`: nur SEGMENTS ersetzen (+ NUM_SYL). A Hook-Frage + „Part N of How Your Body Works.“ …
   K Teaser Teil N+1 + „Follow for part N+1!“. **~1.000 Zeichen**, Zahlen als Ziffern. `python3 script.py x` prüft. Fakten kurz prüfen.
3. ElevenLabs: erst `creative_list_flows` prüfen – gibt es schon einen Flow „…Part N…“ (abgebrochener Lauf), dessen Stimme nehmen
   (Text = `creative_get_flow_node` prompt, 0 Credits). Sonst `creative_create_flow` → `creative_generate_speech` (Werte oben) →
   `creative_get_generations` → full_res_url mit curl nach `tools/body/voice.mp3`.
4. `tools/body/render.py` umbauen. NICHT komplett lesen: nur Zeilen 1–160 und ab `SCENES = ` bis Ende.
   Organe aus `organs.py` wiederverwenden – Liste: `grep -n '^def \|^[A-Z_]* = ' organs.py` (Herz, Lungen + Luftröhre
   `draw_chest`, Bronchialbaum `draw_airtree`, Alveolen `draw_sacs`, Gehirn `draw_brain` mit NEURONS/SYN, Körper-Silhouette,
   Manometer `draw_gauge`, Balken `draw_meter`, EKG, Stoppuhr). Neue Organe als flache Diagramme in organs.py ergänzen.
   Farben: sauerstoffarm blau, sauerstoffreich rot. Gespiegelte Diagramme → Hinweis „YOUR RIGHT / YOUR LEFT“. **Design bleibt.**
   `sfx.py` auf die neuen Wortzeiten anpassen.
5. `cd tools/body && python3 align.py voice.mp3 && python3 render.py stills <6–8 Zeitpunkte>` → Standbilder prüfen.
6. `python3 tools/build.py tools/body videos/HowBodyWorks_PartN_<Topic>.mp4` (parallel, Ton, -14 LUFS, prüft > 62 s;
   zu kurz → OUTRO erhöhen). Committen, pushen (Konflikt: `git pull --rebase`).
7. Posten (Ali 09.12.: **alles über Buffer**, ein Buffer-Konto pro Nische, Key aus Env `BUFFER_KEY_TINY`; kein Make, kein Windsor mehr):
   `post.json` in /tmp schreiben: {"niche": "body", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1× öffentlich, zeigt danach Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten (auch nicht als Test).
   Captions: Hook-Frage · „Part N of How Your Body Works 🫀“ · Erlebnis-Frage · ~8 Hashtags inkl. #humanbody #science #fyp; IG mit „Follow for part N+1!“ + #reels.
8. Hier: ✓ im Serienplan + 1 Eintrag unter „Log“ (max. 3 Zeilen), nur die letzten 3 Einträge behalten. Committen, pushen.
9. Meldung an den Nutzer (Deutsch, kurz): Thema, Dauer, Status pro Kanal, Credits.

## Checkliste Standbilder
- Frame 0: sofort Bewegung + Hook + laufender Zähler (z. B. Herzschlag → 100,000, Atemzüge → 20,000).
- Jede Aktion im Text ist im Bild sichtbar, genau auf dem Wort (Sound auch), z. B. Klappen schließen auf „lub“/„dub“.
- Kein Text in den oberen 11 % / unteren 22 % oder am Rand; Beschriftungen überlappen keine Organe.
- Keine Szene > 3 s statisch (Blutteilchen fließen, Organ pulsiert). Stimme klar über den Effekten.

## Was funktioniert (Teil 1–2)
- Hook als Widerspruch („LUNGS CAN'T PULL AIR IN“ → „HOW?“) und Auflösung später im Video.
- Ursache → Wirkung sichtbar als Kette (Zwerchfell flacht ab → Druck fällt → Luft strömt ein); Zoom ins Detail mit Zähler.
- Teaser verbindet das nächste Organ mit den bisherigen Teilen. Loop-Ende (0,6 s in Bild 0).
- Jessica ≈ 15–16 Zeichen/s → ~1.000 Zeichen = 63–66 s. IG-Erstkommentar nicht versuchen.
- **Ab 07.12. (Geld-Check):** Gehirn-Hook mit Kreisdiagrammen hielt auf TikTok nur Ø 7,8 s / 1 % bis zum Ende (Herz/Lunge
  Ø 16 s / 4,5–6 %) → Bild 0 wieder konkret: Organ in Aktion + eine große Zahl, keine Diagramme in den ersten 3 s.

## Offen
- Alte Story-Videos auf YouTube (f3l-KyAoiiA, -urotO-zV-c, v5IOrJmSbeU) sollen privat werden: Make-Szenario 8920980 ist fertig,
  aber inaktiv (Free-Plan: max. 2 aktive Szenarien) → nur auf Wunsch des Nutzers ausführen.

## Log (neueste unten, max. 3)
- 2026-12-05 Handbuch + tools/build.py eingeführt (ein Befehl statt Einzelschritte).
- 2026-12-08 Teil 4 Muskeln, 70,1 s, 0 neue Credits (Stimme aus Flow uUN7MBd4TxxWVSKQ7oKs vom Vormittag wiederverwendet), Cover 10,6 s
  (Titel). TikTok 6b1853cf7c0d254cb124b78a, YouTube K156MP1xa1w, IG 18168678814540800. Danach 14.171 Credits = knapp 14 Voice-Videos
  bis Reset 25.12. Framework Teil 3 in tools/body/part3/.
- 2026-12-09 23:20 Teil 5 Knochen, 73,1 s, 1.051 Credits, über Buffer: Skelett „lebt“ (10-Jahres-Zähler), 300 → 206,
  Schale + Wabe, Kollagen + Kalzium, Abbau-/Aufbauzellen, Mark = Blutfabrik, Bruchheilung, Kalzium-Bank, Steigbügel vs.
  Oberschenkel. YouTube -UmA0BnHRcQ, TikTok sent, IG sending. ~10.120 Credits übrig.

## Größen und Proportionen – gilt für ALLE Kanäle (Ali, 10.12.2026)
Alles muss physikalisch und realistisch bleiben, auch bei den Größen.
1. **Echte Proportionen als Maßstab.** Eine Hand ist etwa 2/3 so lang wie ein Schuh. Der Schuhschaft ist nur so weit wie das
   Fußgelenk. Ein Wecker passt in eine Hand. Ein Bett ist etwas länger als die Figur. Ein Fenster ist ungefähr so hoch wie die
   Figur im Sitzen. Tür ≈ 1,1 × Körpergröße, Tisch ≈ Hüfthöhe, Stuhlsitz ≈ Kniehöhe, Kopf ≈ 1/7 bis 1/8 der Körpergröße.
2. **Nahaufnahme heißt nicht, dass ein Objekt größer wird.** Bei einer Nahaufnahme wird alles im Bild gleich stark vergrößert
   (Kamera-Zoom, nicht ein einzelnes Objekt hochskalieren). Sind Hand und Schuh im selben Bild, passen sie zueinander wie in echt.
3. **Prüfschritt vor dem Rendern.** Pro Szene einen Maßstab festlegen (z. B. `PX = Pixel pro cm`) und alle Maße daraus ableiten.
   An den Standbildern jedes Objekt mit dem Körper der Figur vergleichen (Hand, Kopf, Körpergröße): Wäre das in echt so groß?
   Wenn nicht, anpassen, bevor gerendert wird.
