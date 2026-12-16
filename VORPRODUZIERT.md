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


## Eingeplant in Buffer (16.12.2026 ~07:30, Thread „Vorproduzierte Videos“, Auftrag Ali)
Alle 15 Videos von main (Raw-URL), Status „scheduled“. Läufe: diese Termine sind belegt, NICHT nochmal posten; nach der Zeit nur --status prüfen und Links eintragen.

| Termin (Berlin) | Nische | Datei | Buffer-IDs |
|---|---|---|---|
| 17.12. 10:00 | tech | Short_Zen_12_Guess_The_Song_Ode_To_Joy.mp4 | tiktok 6b222d9f3926306790472176 · youtube 6b222d9f1052e0dcc41fdea6 · instagram 6b222da07015302f3321b9d5 |
| 17.12. 17:00 | tech | Short_27_Color_Battle_18_Last_One_Inside.mp4 | tiktok 6b222da1ff6a692064737076 · youtube ABGELEHNT (YouTube 1/Tag) · instagram 6b222da21052e0dcc41fdeaa |
| 17.12. 16:57 | bau | HowItWasBuilt_15_EasterIslandMoai_3D.mp4 | tiktok 6b222da3392630679047218c · youtube 6b222da33bd148c2c9b24d7b · instagram 6b222da415fab30c3c5e1aa8 |
| 17.12. 17:07 | lit | IT_05_How_WiFi_Carries_Your_Data_RPG.mp4 | tiktok 6b222da5ff6a69206473717c · youtube 6b222da67015302f3321bb2f · instagram 6b222da7ff6a6920647375c7 |
| 17.12. 18:17 | fly | HowPlanesWork_Part8_Turbulence_3D_Holo.mp4 | tiktok 6b222da81052e0dcc41fe089 · youtube 6b222da8ff6a6920647375cb · instagram 6b222da915fab30c3c5e1ba0 |
| 17.12. 18:38 | autos | HowCarsWork_Part18_WhyCarsStall.mp4 | tiktok 6b222daa15fab30c3c5e1ba1 · youtube 6b222dabff6a6920647376a2 · instagram 6b222dab15fab30c3c5e1ba4 |
| 17.12. 19:31 | body | HowBodyWorks_Part12_Ears.mp4 | tiktok 6b222dad3bd148c2c9b251b0 · youtube 6b222dadff6a692064737721 · instagram 6b222dae3bd148c2c9b258fc |
| 18.12. 10:00 | tech | Short_Zen_13_Guess_The_Song_Jingle_Bells.mp4 | tiktok 6b222daf15fab30c3c5e202d · youtube 6b222db07015302f3321bdda · instagram 6b222db03bd148c2c9b25a32 |
| 18.12. 17:00 | tech | Short_28_Color_Battle_19_Pass_The_Bomb.mp4 | tiktok 6b222db13bd148c2c9b25a6c · youtube ABGELEHNT (YouTube 1/Tag) · instagram 6b222db27015302f3321bf46 |
| 18.12. 16:57 | bau | HowItWasBuilt_16_LeaningTowerOfPisa.mp4 | tiktok 6b222db33926306790472c7c · youtube 6b222db37015302f3321c254 · instagram 6b222db47015302f3321c255 |
| 18.12. 17:07 | lit | IT_06_How_Your_Password_Is_Stored_RPG.mp4 | tiktok 6b222db51052e0dcc41fe6ae · youtube 6b222db61052e0dcc41fe6b0 · instagram 6b222db6ff6a69206473792c |
| 18.12. 18:17 | fly | HowPlanesWork_Part9_Contrails_3D_Holo.mp4 | tiktok 6b222db73926306790472d56 · youtube 6b222db83926306790472d58 · instagram 6b222db815fab30c3c5e2291 |
| 18.12. 18:38 | autos | HowCarsWork_Part19_FoggedWindows.mp4 | tiktok 6b222dba3bd148c2c9b25e50 · youtube 6b222dba1052e0dcc41fe81b · instagram 6b222dbbff6a692064737945 |
| 19.12. 10:00 | tech | Short_Zen_14_Guess_The_Song_Twinkle.mp4 | tiktok 6b222dbb1052e0dcc41fe81c · youtube 6b222dbc7015302f3321c305 · instagram 6b222dbc15fab30c3c5e2379 |
| 19.12. 18:38 | autos | HowCarsWork_Part20_PullsToOneSide.mp4 | tiktok 6b222dbd3bd148c2c9b25e53 · youtube 6b222dbe7015302f3321c308 · instagram 6b222dbe3926306790472dc6 |

COLOR BATTLE #18/#19: YouTube von Buffer abgelehnt (am selben Tag schon Zen auf YouTube eingeplant, Buffer erlaubt 1 YouTube-Post pro Tag). TikTok + Instagram sind eingeplant.
Autos 16 (nicht gebaut), Autos 17 Öl und Body 11 Haut (beide fertig auf main, nicht gepostet) sind NICHT eingeplant.
Nachtrag (Ali 16.12., Karte): COLOR BATTLE YouTube nachgeholt: #18 am 20.12. 17:00 (youtube 6b222e083926306790474240), #19 am 21.12. 17:00 (youtube 6b222e091052e0dcc41ff1a2). Diese Tage haben damit auf techtbe24 schon ihren YouTube-Post.
