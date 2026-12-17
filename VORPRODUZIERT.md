# Vorproduzierte Videos (Stand 16.12.2026, Übergabe an den anderen Claude)

Gebaut vom Claude aus Projekt social02, der ab 16.12. weg ist. Nichts davon ist gepostet oder in Buffer eingeplant.
Alle Dateien liegen in `videos/` auf Branch `claude/project-thread-eba9l8` (PR an main offen).
Raw-URL bis zum Merge: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/claude/project-thread-eba9l8/videos/<Datei>`
(in post.json von `tools/buffer_post.py`: `"branch": "claude/project-thread-eba9l8"`; nach dem Merge weglassen).

Regeln: jedes Video genau einmal posten. YouTube nimmt pro Kanal nur 1 Post pro Tag: keine Extra-YouTube-Posts an Tagen, an denen der Tageslauf den Platz braucht.
Keys nur als Umgebungsvariablen (BUFFER_KEY_*, GEMINI_KEY_*), nie ins Repo.

## Vorschlag Postreihenfolge (1 pro Kanal und Tag)

| Kanal | 16.12. | 17.12. | 18.12. | 19.12. |
|---|---|---|---|---|
| Tech Zen (10:00) | Zen 12 Ode to Joy | Zen 13 Jingle Bells | Zen 14 Twinkle | neu bauen |
| Tech Spiel (17:00) | CB #18 Last One Inside | CB #19 Pass The Bomb | neu bauen | |
| Autos (18:38) | Teil 16 (Lauf baut) | Teil 17 Öl | Teil 18 Abwürgen | Teil 19 Scheiben |
| Body (19:31) | Teil 11 Haut (Queue) | Teil 12 Ohren (Queue) | Teil 13 Leber bauen | |
| IT (RPG) | IT 04 Browser Quest (PR 26) | IT 05 WLAN | IT 06 Passwörter | |
| fly | Teil 7 (schon geplant 18:17) | Teil 8 Turbulenz | Teil 9 Kondensstreifen | |
| How It Was Built | 14 Chichén Itzá | 15 Osterinsel-Moai | 16 Pisa | |

Autos danach: 20.12. Teil 20 Pull, 21.12. Teil 21 ESP, dann neu ab 22 im Stil-Mix (steht auch in channels/factpulse.md).
Body: Teil 10 fehlt noch auf YouTube (`"only": ["youtube"]`, nur an einem Tag ohne anderen Body-YouTube-Post).

## Videos und Texte

### Tech (`"niche": "tech"`)
| Datei | Länge | Titel (YouTube) | Caption |
|---|---|---|---|
| Short_Zen_12_Guess_The_Song_Ode_To_Joy.mp4 | 20 s | Guess the song from the bouncing balls 🎵 #shorts | Every landing plays one note. Can you name the song before the end? #guessthesong #satisfying #physics #asmr |
| Short_Zen_13_Guess_The_Song_Jingle_Bells.mp4 | 18 s | Guess this Christmas song from the balls 🎄 #shorts | Every bounce plays one note. Name it before the title shows! #guessthesong #christmas #satisfying #physics |
| Short_Zen_14_Guess_The_Song_Twinkle.mp4 | 21 s | You know this song. Guess it from the balls ✨ #shorts | Every landing plays one note. Comment the song before it shows! #guessthesong #satisfying #physics #asmr |
| Short_27_Color_Battle_18_Last_One_Inside.mp4 | 19 s | COLOR BATTLE #18: Last One Inside wins 🔴 #shorts | The exit opens. Fall out or touch red and you're OUT. Pick your color! Winner: SKY #colorbattle #marblerace #satisfying |
| Short_28_Color_Battle_19_Pass_The_Bomb.mp4 | 22 s | COLOR BATTLE #19: Pass The Bomb 💣 #shorts | Touch someone and the bomb is theirs. Who gets blown up? Pick your color! Winner: TANGY #colorbattle #marblerace #satisfying |
Quellen: tools/tech/melody_drop_ode.py (`SONG=ode|jingle|twinkle`), tools/tech/cb_inside.py (SEED=15), tools/tech/cb_bomb.py (SEED=7).
COLOR BATTLE ins tech_season.json / Handbuch-Log erst beim Posten eintragen.

### Autos (`"niche": "cars"`, ohne Musik)
| Datei | Länge | Titel | Caption |
|---|---|---|---|
| HowCarsWork_Part20_PullsToOneSide.mp4 | 63,5 s | Why does your car pull to one side? 🚗 #shorts | Let go of the wheel for a second. If the car drifts, one of these is the reason. Part 20 of How Cars Work. #cars #carmaintenance #howcarswork #mechanic |
| HowCarsWork_Part21_ESP.mp4 | 63,5 s | How ESP stops your car from spinning #shorts | One sensor notices the skid before you do, then brakes a single wheel. Part 21 of How Cars Work. #cars #esp #carsafety #howcarswork |
| HowCarsWork_Part18_WhyCarsStall.mp4 | 63,5 s | Why your manual car stalls 🚦 #shorts | Green light, lift the clutch, and the engine dies. Here is what happens inside the clutch. Part 18 of How Cars Work. #cars #manual #clutch #howcarswork #learntodrive |
| HowCarsWork_Part19_FoggedWindows.mp4 | 63,5 s | Why your car windows fog up (and the 1-minute fix) #shorts | Four people, one cold morning, a white windshield. Here's the physics and the fastest fix. Part 19 of How Cars Work. #cars #winterdriving #carhacks #howcarswork |
Teile 18, 19, 21 sind im Stil-Mix (alter Stil + Tilt-Shift-/Cel-3D im Panel), Quellcode tools/cars_stall, tools/cars_fog, tools/cars_esp.

### Body (`"niche": "body"`)
| Datei | Länge | Titel | Caption |
|---|---|---|---|
| HowBodyWorks_Part12_Ears.mp4 | 66,7 s | How your ears turn sound into signals 👂 #shorts | Part 12 of How Your Body Works: eardrum, three tiny bones and the snail-shaped cochlea. #body #anatomy #ears #science #howyourbodyworks |
Quellen in body_queue.txt eingetragen. Quellcode tools/body_explainer/part12_ears/ (Engine = tools/body_explainer/vorlage). YouTube-Beschreibung: Quellen nach Arzt-Regeln anhängen.

### IT / ex Lit From Within (`tools/upload/buffer_post.py --niche lit`, nur noch RPG-Stil)
| Datei | Länge | Titel | Caption |
|---|---|---|---|
| IT_05_How_WiFi_Carries_Your_Data_RPG.mp4 | 30 s | How Wi-Fi carries your photo ⚔️ #shorts | No wire, just radio waves and numbered packets. Quest complete. #tech #wifi #howitworks #pixelart #retrogaming |
| IT_06_How_Your_Password_Is_Stored_RPG.mp4 | 30 s | Websites never store your password 🔐 #shorts | Salt, hash, compare. That's how a good site checks you without knowing your secret. #cybersecurity #passwords #tech #pixelart |
Quellen: tools/itchannel/rpg/episodes/05_wifi, 06_passwords (Engine kommt mit PR 26). Stimme Charon.

### fly (Flugzeuge, `"niche": "fly"` nach PR 25)
| Datei | Länge | Titel | Caption |
|---|---|---|---|
| HowPlanesWork_Part8_Turbulence_3D_Holo.mp4 | 74,7 s | What turbulence really is ✈️ #shorts | It feels like a huge fall, but the plane moved only a few meters. Part 8 of How Planes Work. #aviation #turbulence #planes #pilot |
| HowPlanesWork_Part9_Contrails_3D_Holo.mp4 | 62,4 s | Why planes leave white lines in the sky #shorts | It's not smoke. Part 9 of How Planes Work. #aviation #contrails #planes #science |
fly Teil 8 hat jetzt Holo-Einblendungen (Hook + Flügelbiegung als Holo-CAD im Panel). Quellen: fly-Repo Branch `claude/project-thread-eba9l8` (v3d/part08) und `claude/project-thread-uxsvjo` (v3d/part09). Stimme Puck.

### How It Was Built (`tools/upload/buffer_post.py --niche bau`)
| Datei | Länge | Titel | Caption |
|---|---|---|---|
| HowItWasBuilt_15_EasterIslandMoai_3D.mp4 | 72,5 s | 🗿 How the Moai of Easter Island Were Built #shorts | 12 tonnes, no wheels, no cranes. In 2012, 18 people and 3 ropes made one "walk". #easterisland #moai #history #howitwasbuilt #engineering |
| HowItWasBuilt_16_LeaningTowerOfPisa.mp4 | 73 s | 🏗️ Why the Leaning Tower of Pisa Didn't Fall #shorts | It started leaning after 3 floors, and a 100-year pause saved it. #pisa #italy #history #howitwasbuilt #engineering |
Quellen: tools/howitwasbuilt/v3d/ep15 (Moai), ep16 (Pisa, Branch uxsvjo). Stimme Sadachbia, keine Bibliotheksmusik (Content-ID).

## Nicht mehr verwenden
- StVO-Kanal: Ali macht ihn nicht (16.12.).
- IT im Blueprint/PCB-Stil (u. a. Kanal-Stand „IT 05 CPU“): ungültig, IT nur noch RPG.
- Kanal-Stand „CB #17 Ring Escape“: schon gepostet (Short_26).

## Nachtrag 16.12. (Thread „Neues Autos-Video“, Auftrag Ali: neu produzieren, ganz hinten einplanen)
| Termin (Berlin) | Nische | Datei | Buffer-IDs |
|---|---|---|---|
| 20.12. 18:38 | autos | HowCarsWork_Part22_Hydroplaning.mp4 (Stil-Mix, 63,5 s, Quellcode tools/cars_aqua) | tiktok 6b2238b3ad98db79675b3b31 · youtube 6b2238b4db649da37ed9863b · instagram 6b2238b439263067904b44db |
| 21.12. 18:38 | autos | HowCarsWork_Part17_EngineOil.mp4 (main) | tiktok 6b22c81ca76f756d91e8ed3e · youtube 6b22c81cf904783f6676f98f · instagram 6b22c81da76f756d91e8ed41 |
| 22.12. 18:38 | autos | HowCarsWork_Part21_ESP.mp4 (main) | tiktok 6b22c81ea76f756d91e8ef1c · youtube 6b22c81ff904783f6676f9ea · instagram 6b22c820a76f756d91e8ef1f |
Teil 22 Video-URL zeigt auf Branch `claude/project-thread-wjreoj` (Raw). Teil 17 + 21 eingeplant auf Alis „Ja“ (16.12. 18:18). Letzter Autos-Termin jetzt 22.12.
