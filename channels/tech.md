# Tech – COLOR BATTLE (bunte Ball-Spiele im Neon-Ring) – Kanal-Handbuch

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tech_growth_rules.md und
tech_growth_log.csv NICHT lesen (Archiv). Sparsam arbeiten (Claude-Limit).

**Ali 10.12.: Kurswechsel.** Keine Wissens-, Physik- oder What-if-Videos mehr (What if #7 Wasser-Kugel gestrichen).
Nur noch eine Serie: **COLOR BATTLE #N** (durchgehende Nummer, #13 ist die erste). Zuschauer wählen eine Farbe und fiebern mit.

## Kanal
- Konto Technik200x@gmail.com. Englischer Text, **keine Stimme** (ElevenLabs nicht benutzen → 0 Credits).
- Rhythmus: täglich 17:37 Berlin (geplante Aufgabe „Tech“), genau 1 Video pro Lauf.
- Datei: `videos/Short_NN_<Name>.mp4` (NN = höchste Nummer + 1), 1080x1920, 30 fps, 20–30 s, -14 LUFS.

## Ablauf
0. Log unten: heute schon gepostet → nichts tun, kurz melden.
   `git pull`, Abschnitt „Nachrichten“ in `CLAUDE_AUSTAUSCH.md` lesen (zweite Claude im selben Repo).
1. `tech_queue.txt`: erste Zeile = fertiges Video → posten (Schritt 4), Zeile löschen.
   Steht dort „NOCH NICHT POSTEN (Nutzer gibt frei)“ → überspringen, nicht posten.
2. Sonst NEUES Video **COLOR BATTLE #N** (N = letzte Nummer im Log + 1). Spiel aus „Spielideen“, das noch nicht im Log
   steht; kreativ sein, nicht nur „Ball berührt X = raus“. Muster: neuester COLOR-BATTLE-Generator in `tools/tech/`
   (Log nennt ihn). Generator kopieren und umbauen, NICHT von Grund auf neu schreiben. Nur Kopf und geänderte Teile lesen.
   Generatoren haben `scan SEED…`, `info`, `stills t…` und `build out.mp4` (paralleles Rendern + Ton + 2-Pass-Loudnorm).
   **Vor dem Rendern** kurzer Plan im Docstring: Hook, Steigerungen (alle 4–6 s), Finale, Gewinner.
   Seeds per `scan`: Ereignisse gleichmäßig, Ausgang nicht vorhersehbar (mal fliegt der Favorit früh raus, mal Comeback),
   Höhepunkt in den letzten 15 %. Möglichst einen Ball gewinnen lassen, der in der Saison-Tabelle hinten liegt.
3. 4 Standbilder prüfen (Selbstprüfung unten), dann `python3 tools/tech/<name>.py build videos/Short_NN_<Name>.mp4`.
   Sieg in `tech_season.json` eintragen. Committen, pushen (Konflikt: `git pull --rebase`).
4. Posten (Ali 09.12.: **alles über Buffer**, Key aus Env `BUFFER_KEY_TECH`; kein Make, kein Windsor):
   `post.json` in /tmp schreiben: {"niche": "tech", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1× öffentlich, zeigt Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten (auch nicht als Test).
   Titel: „COLOR BATTLE #N: <Spiel> 🔴 Pick your color! #shorts“. Captions: Hook · „Which color did you pick? 👇“ ·
   5 Hashtags inkl. #fyp; IG dieselbe Frage + Hashtags inkl. #reels.
5. Hier 1 Eintrag unter „Log“ (max. 2 Zeilen: #N, Spiel, Generator, Gewinner), nur die letzten 4 behalten. Committen, pushen.
6. Meldung an den Nutzer (Deutsch, kurz): welches Video, Gewinner, Status pro Kanal.

## Regeln für jedes Video (Ali 10.12.)
**Besetzung:** immer dieselben 6 Bälle mit Namen und kleinen Gesichtern (Augen werden bei Gefahr groß, Jubel beim Sieg),
Namen/Farben/Siege in `tech_season.json`. Kein roter Ball: Rot heißt immer nur Gefahr.
**Hook:** Bild 0 schon in Bewegung, Beinahe-Treffer in den ersten 2 s. Groß oben „PICK YOUR COLOR“ (max. 4 Wörter).
Regel ohne Lesen verständlich: Gefahr knallrot, glüht, pulsiert, passiert in den ersten 3 s einmal sichtbar.
**Layout 9:16:** Ring ≈ 90 % der Bildbreite, etwas über der Mitte. Darunter große Leiste mit allen 6 Bällen + Namen,
Ausgeschiedene grau/zerbrochen. Unten 15–20 % frei (TikTok/Shorts-UI), rechter Rand ohne Wichtiges.
**Text:** max. ~5 Wörter gleichzeitig, groß, nie über den Bällen. Ausscheiden: kurzes Label am Ball („SKY OUT“) 1 s oder
oben in der Statuszeile.
**Look:** Ring neutral weiß/silbern leuchtend (oder eine Farbe, die kein Ball hat), nie Regenbogen in Ballfarben.
Viel Glow, Leuchtspuren hinter den Bällen, Partikel beim Abprallen. Satisfying.
**Spannung:** alle 4–6 s Steigerung (schneller, Ring schrumpft, neue Gefahr). Slow-Motion + leichter Zoom bei jedem
Ausscheiden und im Finale, Beinahe-Treffer zeigen.
**Ende:** letzte 2–3 s nur der Gewinner: groß im Ring, Name, „SUNNY WINS!“, Konfetti. Danach ~1 s Saison-Tabelle
(„SEASON 1: Sunny 3 · Pinky 2 …“) + „Which color did you pick? 👇“. KEIN Teaser im Ring, kein Teaser für andere
Formate, kein „Follow for #N“. Letztes Bild geht nahtlos in Bild 0 über (Loop).
**Ton:** Wandtreffer = Ton aus Pentatonik, Pop beim Ausscheiden, Ticken/Herzschlag im Finale, Jubel beim Sieg.

## Selbstprüfung (Standbilder: Hook, Mitte, Finale, Sieg)
- Gefahr knallrot und sofort verständlich? Kein roter Ball, kein roter Ring?
- Liegt Text über der Action? Mehr als ~5 Wörter gleichzeitig?
- Gewinner klar zu sehen, mit Namen? Ring ≈ 90 % breit? Unten 15–20 % frei? Loop sauber?

## Spielideen (Ali 10.12., gleicher Neon-Look)
- Paint War: jeder Ball färbt die Fläche, über die er fliegt, übermalt andere; Live-Prozentbalken; am Ende Mosaik, größte Fläche gewinnt.
- Multiply: jeder Wandtreffer erzeugt einen neuen Ball derselben Farbe; nach 20 s ist der Ring voll; wer hat die meisten?
- Grow & Eat: Wandtreffer macht größer; treffen sich zwei, frisst der größere den kleineren.
- Ring Escape: 4–5 Ringe ineinander mit rotierender Lücke; Ring zerspringt beim Durchfliegen in Splitter; wer zuerst draußen ist.
- Trail Battle: Leuchtspuren bleiben stehen; wer eine fremde Spur berührt, ist raus; am Ende ein schönes Muster.
- Fire vs Water vs Plant: 3 Teams à 20 Icons, Schere-Stein-Papier, Berührung wandelt um, ein Team bleibt.
- Don't Touch Red 2.0: Short_21 mit allen Fixes.

## Was funktioniert
- Ring-Mechaniken („Escape the Rings“, Short_05, 3.688 TikTok-Aufrufe). Jeder Treffer = eigener Ton.
- „Wachsende Lücke mit Reset“ statt fester Lücke; Mindest-Abprallwinkel 25° gegen „Wand-Reiten“.
- Viele Aufrufe, kaum Follower → feste Figuren + Saison-Tabelle + Kommentar-Frage statt Nummern-Teaser.
- Ali (08.12.): Synth-Sounds klingen künstlich → echte Aufnahmen aus `tools/audio/` (`sfxlib.py`), sobald der Ordner auf `main` liegt.

## Log (neueste unten, max. 4)
- 2026-12-09 Short_20 Gold Cube (What if #6) gepostet. Letztes What if.
- 2026-12-09 22:59 Short_21 Don't Touch Red (Simulation #12, spikes.py) über Buffer: YouTube GfAX6a17DCQ, TikTok + IG Reel Dgvm03_oXqS.
- 2026-12-10 Ali: Kurswechsel zu COLOR BATTLE, Besetzung bestätigt. #13 Don't Touch Red 2.0 gebaut (tools/tech/cb_red.py, SEED=20,
  26,8 s, Gewinner GRAPE), Short_22 in tech_queue.txt, von Ali am 10.12. freigegeben (postet die Aufgabe 10.12. 17:37).
  #14 Paint War gebaut (tools/tech/cb_paint.py, SEED=9, 26,1 s, Gewinner SKY in der letzten Zehntelsekunde), Short_23, wartet auf Alis Freigabe. Solange ein COLOR-BATTLE-Video in der Queue wartet: KEIN neues Video bauen, kurz melden.
  Nächstes neues Video danach: **#15** aus den Spielideen (z. B. Ring Escape oder Grow & Eat).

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
