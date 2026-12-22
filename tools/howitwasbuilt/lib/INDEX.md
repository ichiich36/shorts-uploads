# Helfer-Index (How It Was Built, Animation-Studio-Version)
Zum Token-Sparen: nicht die ganze film.js lesen, sondern hier nachschlagen und nur die genannten Zeilen öffnen.
Neueste Vorlage: `tools/howitwasbuilt/ep06/` (Inka/Anden). Griechische Bauteile (column, steps, temple, ox, cart, boom) stehen in ep05/film.js (kopieren nach /home/user/<thema>-epNN, `engine/` aus dem Skill dazu, dann score/song/film anpassen).

## ep05/film.js (Zeilennummern Stand Ep05)
| Helfer | Zeile | Wofür |
|---|---|---|
| poly / rect / ln / ell / shadow | 14 | Grundformen mit Kontur |
| clouds / mountains / sky | 38 | Hintergrund |
| smoke / fire / dust / chips | 96 | Effekte, chips = Steinsplitter bei Treffern |
| label (+ PUNCH) | 122 | Schilder; in Nahaufnahmen bildschirmgroß, unter dem Titel, überlappen nicht |
| worker | 146 | Hintergrundarbeiter (pose, hands, front-Prop, flip, step) |
| held | 191 | Stab/Werkzeug durch beide Handpunkte |
| cam | 199 | Kamera (x, y, z) mit Parallaxe p |
| mouthAt / K | 205 | Lip-Sync aus TIMING.words, K = Karim mit Mund + Blinzeln |
| stone / lying / lintel | 217 | große Steine (Stonehenge) |
| rope / sledge / rails | 256 | Seile, Schlitten |
| kHand / wHand | 366 | Handpunkt von Karim / Arbeiter (für Seile) |
| poundY | 370 | Schlagkurve (langsam heben, halten, schnell runter), Treffer bei ganzen Sekunden+0.6 |
| column / steps / temple | 387 | griechische Säule (Trommeln, lean, bulge), Stufen mit Kurve, Tempel (built, ruin) |
| acropolis / olive / greekSky / block / hammerHead / ox / cart / boom | 443 | Griechenland-Kulisse, Ochsenkarren, Explosion |
| ANG / W1 / onHit | 816 | Nahaufnahmen je Szene: [ab Zeit, Zoom, fx, fy] in Bildschirmkoordinaten, Schnitt auf einen Treffer |

## ep06/film.js (Anden, Stand Ep06)
| Helfer | Zeile | Wofür |
|---|---|---|
| andesSky / peak | 386 | Himmel (warm, storm), Zuckerhut-Berg |
| ashlar / incaWall | 411 | Inka-Steinblock, Mauer aus Reihen (lean, off = Erdbeben-Versatz) |
| hut / ridgeCity | 436 | Steinhaus mit Strohdach, Stadt auf dem Bergrücken mit Terrassen, xr = Röntgenblick nach unten |
| llama | 463 | Lama (step, load, sit, flip) |
| hammerstone | 479 | runder Schlagstein unter einem Handpunkt |
| redX | 481 | rotes Stempel-X über einem Symbol |
| rainStreaks | 485 | Regen (Bildschirmebene) |
| houseFront | 651 | Hausfront mit Trapez-Tür/Fenstern, Hilfslinien, Erdbeben |
Ep05-Zeilennummern oben gelten für ep05/film.js.

## karim.js
Outfit über `out:` (z. B. `stone` Ep04, `greek` Ep05, `inca` Ep06 = rotes Unku mit Schachbrett-Joch und Tocapu-Gürtel). Neues Outfit = Eintrag in der Outfit-Tabelle + Block bei ROBE.

## Ablauf in Kurzform
vo/script.json → `python3 tools/howitwasbuilt/vo.py` → ffmpeg-Filter (vo_clean) → timing.js (UMD) → score.js (Ereignisse über wt(Satz,'Wort'), fq) →
`LUFS=-14 node song.js` → `node engine/render.js stills …` prüfen → `video` (~6 min, Vordergrund, timeout 600000) → `mux` → `verify` (Fehlalarme mit Einzelbildern prüfen) → 40er-Raster.

## ep07/film.js (Byzanz, Hagia Sophia) – Funktionen per `grep -n "function <name>"` finden
| Helfer | Wofür |
|---|---|
| cSky / bosporus | Himmel (warm, dark) und Meeresstreifen mit Ufer |
| arched / domeShape / drum | Rundbogenfenster, Rippenkuppel (rx, ry, glow), Tambour mit 20 sichtbaren der 40 Fenster |
| hagia | ganze Hagia Sophia von Westen (dome 0..1 Baufortschritt, ry 105 alt / 140 neu, fall, light) |
| scaffold | Holzgerüst, steht IMMER auf dem Boden (Ali-Regel) |
| flatBrick / kiln / treadwheel | dünne Ziegel, Brennofen mit Feuer, Tretrad-Kran mit Seil über Mast |
| pendentives | Schnittbild Pfeiler + Bogen + Pendentifs + Ring, Parameter arch/pend/ring/lean/dome; in den Szenen mit 0.8 skaliert, damit Karim links Platz hat |
| crown | Krone für eine Kaiser-Figur (worker front:) |
Karim-Outfits neu: `byz` (Tunika mit Clavi-Streifen), `nabat` (Wüstengewand mit Schärpe + Kopftuch).

## ep08/film.js (Petra)
| Helfer | Wofür |
|---|---|
| dSky / rockFace / sandGround | Wüstenhimmel, Sandstein mit Schichten (beliebiges Polygon), Sandboden |
| treasury | Al-Khazneh-Fassade; carve 0..1 = von oben freigelegt, darunter ungehauener Block mit Sims (Arbeiter stehen auf R.cut); holes = Einschüsse an der Urne; broken = Säule bricht |
| cliff | Felswand mit Aussparung für die Fassade |
| kHammer / kChisel | Hammer und Meißel als Karim-Props (in Karims Einheiten) |

## stil-v2/ (Mindeststandard ab Folge 09, Ali 09./10.12.2026)
Stil-Kit `style.js` (`globalThis.ST`) + Beispielszene. Funktionsliste: `tools/howitwasbuilt/stil-v2/README.md`, Regeln: `channels/howitwasbuilt_stil.md`.
Neue Bausteine in stil-v2/film.js: worker (perch, face, nod, point), wHand2, llama2, hut2, peak2, ridgeCity2, SUB_Y. karim.js: hand2, headShade.

## ep09b/film.js (Notre-Dame, zweite Fassung vom Tageslauf 10.12., Stil v2 + echter Ton, neueste Vorlage)
Kopf (Zeilen 1–300) = stil-v2-Helfer (worker, wHand2, workerFace, held, cam, mouthAt, K, label/PUNCH, chips, rope, poundY, kHand, redX, title, subs SUB_Y 1260).
| Helfer | Zeile | Wofür |
|---|---|---|
| kL(kx,ky,wx,wy) | 303 | Weltpunkt → Karims Arm-Ziel (Reichweite ca. 250 Einheiten ab Schulter 110,−668) |
| setDay(o) | 304 | Tageslicht für T2.setLight (Sonne links oben); für Gegenlicht `{back:true, sun:[…]}` |
| daySky / groundV2 | 305 / 311 | Stil-v2-Himmel mit Wolken, Wiese mit Grasbüscheln und Steinchen |
| house / town | 324 / 338 | Fachwerkhaus, Häuserzeile mit Tiefe (Paris 1163) |
| block | 340 | Kalksteinquader (LIME) |
| lancet / facade | 342 / 344 | Spitzbogen; Notre-Dame-Westfassade, stage 0..1 = Bauhöhe, scaff = Gerüst, glow = Feuerlicht |
| river / barge / pole | 391 / 397 / 409 | Seine mit Wellen, Lastkahn mit Quadern, Stake des Bootsmanns |
| treadwheel | 411 | Tretrad mit Speichen und Trommel, ang dreht (Arbeiter im Rad läuft) |
| board / chalk / arrow / section | 424 / 435 / 441 / 443 | Holztafel, Kreidelinie p 0..1, Kreidepfeil, Mauerquerschnitt (tall/lean/butt/cracks) für Erklärszenen |
| truss / axe / skull | 460 / 469 / 480 | Dachstuhl-Gebinde in Perspektive, Breitbeil (Griff in Hand), Katakomben-Schädel (freundlich) |
| MARK / masonMark | 482 / 483 | Steinmetzzeichen, ein Strich pro Schlag (n = Anzahl fertiger Striche) |
Karim-Outfit neu: `medieval` (Kittel mit Falten, Leinenkragen, Ledergürtel, Tasche, Winkeleisen, Filzkappe).
song.js: komplett aus tools/audio (Musik documentary, Ambience-Fenster Feuer/Menge/Wasser/Baustelle, Effekte chisel/impact/rope/boom). Start mit `SFXLIB=<repo>/tools/audio/sfxlib`.

## ep10/film.js (Eiffelturm, 11.12.2026, neueste Vorlage: Eisen, Paris 1880er, Werkstatt)
Kopf Zeilen 1–358 = ep09b-Kopf (Helfer, setDay, daySky, groundV2, house/town, block, board/chalk/arrow). Karim-Outfit neu: `belle` (blaues Arbeitshemd, Weste, rotes Halstuch, Schiebermütze).
| Helfer | Zeile | Wofür |
|---|---|---|
| TWf / TIf | 364 / 365 | Eiffelturm-Profil: halbe Außenbreite und Bein-Innenkante je Höhe u (0 Boden … 1 Spitze), in Anteilen von h |
| eiffel(ctx,cx,yb,h,o) | 366 | Turm in Frontansicht, Gitterwerk durchsichtig; build 0..1 (Bauhöhe), plat 0/1/2, rails (Aufzugschienen), col; gibt {Y,Xo,Xi} zurück |
| woodTower | 409 | Holz-Stützturm (Fachwerk), steht auf dem Boden |
| creeper | 419 | kleiner Kletterkran mit Ausleger, Seil, Haken |
| girder | 430 | Gitterträger (Gurte, Zickzack, Nieten) in beliebigem Winkel |
| hauss / city / cobbles | 441 / 460 / 462 | Pariser Mietshaus mit Mansarddach, Häuserzeile, Kopfsteinpflaster |
| horse2 / wagon | 469 / 494 | Zugpferd im Stil v2 (Schritt-Animation), Pritschenwagen mit Speichenrädern und Träger |
| __CAP | 505 | Schiebermütze für alle worker() (cap:false = ohne) |
| step01 / sparks / champ | 511 / 513 / 517 | Zähler „wie viele Treffer schon“, Funken (heißes Eisen), Marsfeld = Stadt + Wiese |
| uAtInner | 691 | Höhe u, in der eine senkrechte Stütze bei x die Bein-Innenkante trifft |
Szenen-Muster: Zeichenbüro (Blatt zeichnet sich selbst), Werkstatt mit Säulenbohrmaschine (Hebel + Bohrer auf Treffer), Schnitt-Baugrube, Hydraulikheber + Sandkasten, Nietkolonne (Schmiede, Fangtrichter, Gegenhalter, Zuschläger), Maler am Bootsmannsstuhl, Funkwellen.

## ep14/film.js (Chichen Itza, 14.12.2026, neueste Vorlage: Maya-Pyramide, Steinbruch, Kalkofen, Tagundnachtgleiche, Tafel-Rechnung)
Kopf Zeilen 1–615 = ep13-Kopf (alle Mogul-/Römer-Bausteine bleiben nutzbar). K() trägt Outfit `maya` (weiße Baumwolltunika, türkis-rotes Stufenmuster-Band an Taille und Saum, rote Schärpe, weißes Stirnband mit Jadeperle). Maya-Arbeiter: `YW()` = worker mit hellen Tuniken YT + farbigem Stirnband YB.
| Helfer | Zeile | Wofür |
|---|---|---|
| palm (aus ep12) | 616 | Palme |
| light / dusk | 633 / 634 | Tageslicht Yucatán / Abendlicht von Westen (Sonne tief links) |
| castillo(ctx,cx,yb,s,o) | 638 | El Castillo, Nordseite, echte Proportionen (s 1 = 900 px Basis, 24 m + 6 m Tempel); `build` 0..9 Terrassen, `temple` 0..1, `stepHi` = Stufen von unten gelb, `west` + `serp` 0..1 = Licht-Dreiecke der Schattenschlange auf der Westbrüstung |
| serpentHead | 700 | Kukulcan-Steinkopf im Profil (s 1 = 470 px ≈ 1,5 m), `face:true` = kleine Frontansicht am Treppenfuß |
| jaguarThrone | 730 | roter Jaguar-Thron mit Jadescheiben, `glint` = Funkeln |
| quetzal | 754 | Quetzal mit langen Schwanzfedern, `flap`, `flip` |
| chiselStone / stonePick | 766 / 798 | Obsidian-/Jade-Meißel an einem Handpunkt, Steinhacke |
| jar | 774 | Tonkrug (kippt mit rot) |
| backBlock / tumpStrap | 780 / 781 | Block auf dem Rücken (VOR der Figur zeichnen) + Stirnband-Gurt (NACH der Figur) |
| flatJungle / ySky / plaza / stoneGround | 787–793 | flacher Dschungelrand (Yucatán hat keine Berge), Himmel, Grasplatz, Kalkstein-Boden |
| cu(name) | 797 | Startzeit der ersten Nahaufnahme einer Szene: frühere Labels mit `if (t < cu('szene'))` ausblenden, damit sie sich in der Nahaufnahme nicht stapeln |
| chalkText / stepOutline | 799 / 806 | Kreide-Schrift, die sich von links schreibt; Stufenpyramiden-Umriss für die Tafel |
Szenen-Muster: Steinbruch mit Rille, die pro Schlag tiefer wird (quarry), Arbeiter HINTER dem Block mit Meißel + Schlagstein (chisel), Träger mit Tumpline laufen, Kamera folgt einem mit `fx` als Funktion von t (tumpline), Kalkofen + Mörtelgrube mit Paddel und Wasserkrug (lime), Tafel: Pyramide in der Pyramide (inner), dunkle Kraggewölbe-Kammer mit Fackellicht (jaguar), Terrassen fallen auf Schläge ein (terraces), Stufen zählen hoch (stairs), Tafel-Rechnung 4 × 91 + 1 (math), Licht-Dreiecke kriechen die Brüstung herunter (equinox), Klatschen über dem Kopf + Echo-Ringe + Vogel landet (clap).

## ep13/film.js (Taj Mahal, 13.12.2026, Vorlage: Mogul-Bauten, Marmor, Elefant/Ochse, Nacht → Morgen)
Kopf Zeilen 1–481 = ep12-Kopf (ep11-Bausteine bleiben nutzbar). K() trägt Outfit `mughal` (cremefarbene Jama, safranfarbene Patka-Schärpe, Turban). Mogul-Arbeiter: `MW()` mit Tuniken MT.
| Helfer | Zeile | Wofür |
|---|---|---|
| parch(k,x,yb,w,h) | 488 | Spitzbogen-Pfad (offen unten), für Nischen, Tore, Arkaden |
| minaret / chhatri | 492 / 503 | Minarett mit 3 Balkonen + Kuppelkappe (`tilt` in rad), Pavillon mit Säulen und Kuppel |
| taj(ctx,cx,yb,s,o) | 513 | Taj Mahal von Süden in echten Proportionen (s 1 = 900 px Plinthe), Optionen `build`, `lean` (Minarette kippen), `brick` (Kuppel noch Ziegel), `scaf` (Ziegelgerüst), `col` (Abendlicht/Nacht); gibt {top, dome, roof, plinth} zurück |
| tajScaffold | 550 | Ziegelgerüst (Pfeiler + Bretter) entlang der Gebäudeform, wird von oben abgebaut |
| cypress | 559 | Zypresse (Mogulgarten) |
| elephant / ox / cart | 565 / 585 / 598 | Asiatischer Elefant (Schulterhöhe h px, `walk`, `flip`), Zebu-Ochse, Karren mit Marmorblock und drehendem Rad |
| brickLoad / headHands | 609 / 610 | Ziegelstapel AUF dem Kopf + beide Hände oben (nicht `carry`, das liegt vor dem Gesicht) |
| fortWall | 612 | rote Sandsteinmauer mit Spitzbogen-Nischen (Palast, Fort) |
| flower | 790 | Pietra-dura-Blume: Umriss wird gemeißelt (`carved`), Blätter füllen sich mit Farbsteinen (`inlay`) |
Szenen-Muster: Schnitt durch den Boden mit Brunnen, die sich mit Steinen füllen (wells), Plattform wächst auf Schläge mit Hochwasserlinie (platform), Elefant zieht Karren (marble), Erdrampe mit Ochsen + Karim stampft (ramp), Kuppel erst Ziegel dann Marmor (dome), Tafel mit Sichtlinien (letters), Erdbeben-Wackeln mit Geister-Minaretten (minarets), Abend → Nacht → Morgen in einer Szene (outro).

## ep12/film.js (Angkor Wat, 12.12.2026, neueste Vorlage: Khmer-Tempel, Dschungel, Reliefs, Morgengrauen im Gegenlicht)
Kopf Zeilen 1–484 = ep11-Kopf komplett (masonry, pont, riverBand, pick/mallet usw. bleiben nutzbar). K() trägt Outfit `khmer` (pflaumenfarbene Tunika, Goldschärpe, rot-weiß karierter Krama-Schal). Khmer-Arbeiter: `KW()` = worker mit Tuniken KT.
| Helfer | Zeile | Wofür |
|---|---|---|
| lotusTower(ctx,cx,yb,w,h,o) | 487 | Lotusknospen-Turm (Prasat) mit Stufenringen; `build` 0..1 = wie hoch er schon steht |
| gallery(ctx,x0,x1,yb,h,o) | 502 | Galerie: Wand mit Säulenöffnungen, geschwungenes Dach |
| angkor(ctx,cx,yb,s,o) | 513 | Angkor Wat von Westen: 3 Galerie-Ebenen, Mitteltreppe, 5 Türme; `col` dunkel = Silhouette im Gegenlicht; gibt {top, tb} zurück |
| palm / jungle / crown | 528 / 536 / 540 | Zuckerpalme, Dschungelkante mit Bergen, Königskrone |
| relief(ctx,x0,y0,w,h,prog,o) | 542 | Reliefwand: Apsaras oben, Soldaten unten, `prog` legt von links nach rechts frei, `sketch` = Kreidevorzeichnung für den Rest |
| raft | 558 | Bambusfloß (optional mit Block) |
| carveWall | 794 | gemeinsame Reliefwand mit Gerüstplanke (carve + unfinished) |
Szenen-Muster: Floß mit Stakstange durch beide Handpunkte (canal), Stäbe in Bohrlöchern als Griffe zum Heben (rods), Schnitt-Ansicht Kern/Verkleidung, bei der ein Rest Kern sichtbar bleibt (laterite), Bau wächst auf Schläge (towers), Grundriss mit Kompass (west), Sonne steigt im Gegenlicht über die Turmspitze mit Spiegelung im Becken (outro).

## ep11/film.js (Römische Aquädukte / Pont du Gard, 12.12.2026, neueste Vorlage: Stein-Bögen, Römer, Wasser)
Kopf Zeilen 1–360 = ep10-Kopf ohne Eiffel-Teile (K() trägt jetzt Outfit `roman`: rostrote Tunika mit Clavi-Streifen, Ledergürtel). Römische Arbeiter: `RW()` = worker mit Erdton-Tuniken (RT).
| Helfer | Zeile | Wofür |
|---|---|---|
| masonry(ctx,pathFn,x,y,w,h,o) | 370 | beliebigen Pfad mit Quadermauerwerk füllen (Lagen, versetzte Fugen, Tonflecken, Licht, Kontur), evenodd = Öffnungen bleiben frei |
| tier(...) | 387 | eine Bogenreihe: Wand mit Rundbögen (Laibung schattiert, Keilsteine, Kragsteine am Kämpfer, `knobs` = Gerüst-Haltesteine) |
| pont(ctx,cx,yb,H,o) | 418 | Pont du Gard, 3 Etagen in echten Proportionen (22 + 20 + 7 m bei 48,8 m), gibt {k, y1, y2, y3} zurück |
| riverBand / garrigue | 434 / 441 | Fluss mit Wellen; Hügel + Buschwerk der Provence |
| specus / waterIn | 447 / 460 | Wasserkanal im Querschnitt (Wände, Putz `lining` 0..1, Deckplatte), Wasser mit Wellenlinie |
| pick / mallet / trowel | 466–468 | Spitzhacke, Vorschlaghammer, Kelle an einem Handpunkt |
| treadwheel | 470 | Tretradkran (aus ep09b) |
| chorobates | 528 | 6-m-Nivelliertisch mit Wasserrille und Loten |
| topChannel | 773 | Kanal oben auf der Brücke im Querschnitt, Himmel daneben |
| rhouse / temple | 811 / 819 | römisches Stadthaus mit Ziegeldach, Tempel (Maison Carrée) |
| trevi | 910 | Trevi-Brunnen in der Dämmerung (Fassade, Nische mit Statue, Felsen, Kaskaden, Becken) |
Szenen-Muster: Kamera-Schwenk an einem langen Objekt entlang (level: cam x 540→1790), Schnitt im Erdreich (ground), Steinbruch mit Bank und Keilen (quarry), Kran mit Figuren in Tiefe (crane), Lehrgerüst + Schlussstein fällt (keystone), zwei Phasen in einer Szene per Zeit-Umschaltung (plaster, crust, outro Pont du Gard → Rom).

## ep24/film_scenes.js (Neuschwanstein, 22.12.2026, NEUESTE VORLAGE, Look v3 mit look.js + apply.py)
- `castle(ctx,x,yb,s,{k,xray,glow,scaff})` Neuschwanstein (Torbau aus Ziegel, Viereckturm, Palas, schlanker Treppenturm), k = Baufortschritt mit Gerüst, xray = Stahlgerüst im Palas; `spur(ctx,x,yTop,w,yb,seed,cut)` Felssporn (cut senkt den Grat), `view(ctx,t,o)` Standardblick Alpen + Wald + Sporn + Burg
- `fir`, `forest(ctx,y,seed,{n,h0,h1,depth})` Tannen, `alps(ctx,base,depth)` Schneeberge, `crane(ctx,x,yb,h,t,{reach})` hölzerner Dampfkran mit Kesselhaus, `ibeam` genieteter Stahlträger, `ruin`, `boom` Sprengung
- Theater mit Vorhang, Kulisse und Schwanenboot (`curtains`, `swan`), Porträt Ludwig II. (`portrait`), Technik 1880: `vent` Heizung, `tap` Warmwasser, `loo` Spültoilette, `phone` Wandtelefon; `coins` Münzstapel, Bauplan-Raster (SH.rooms)

## ep23/film_scenes.js (Ellora Caves, 21.12.2026) – film.js = film_head.js + film_scenes.js
- `cliff(ctx,y0,y1,seed,{amp,layers,depth})` Basaltklippe mit Lavaschichten, gibt Kammlinie f(x) zurück; `panorama(ctx,y,h,t,{zone})` lange Klippe mit 34 Höhlen, Zonen einfärbbar
- `facade(ctx,x,yb,w,h,{k,storeys,pillars,chaitya})` Höhlenfront (Stockwerke von oben frei), `buddha(ctx,x,yb,s)`, `court(ctx,y)` Vorhof, `rubble(ctx,x,y,k)`, `basketOnHead`, `IW` indische Arbeiter
- Szenen: Gewölbehalle mit Steinrippen (SH.wood), Tafel Bauen vs. Hauen (SH.carve), Tafel Einsturz (SH.nofall), Plateau mit 3 Gräben (`plateau`), Wasserfall + Regen (SH.monsoon), Relief bemalen (SH.paint)

## ep22/film_scenes.js (Terracotta Army, 20.12.2026) – film.js = film_head.js + film_scenes.js
- `warrior(ctx,x,yb,s,{parts,raw,paint|pk,seed,coils,hollow,det,weapon:'spear',wk,front})` Terrakotta-Krieger auf Sockel (~470 Einheiten)
- `head(ctx,x,y,s,{C,det,seed,bald,forceBeard})` Kriegerkopf, jedes seed ein eigenes Gesicht; `HEADC({raw,paint})` Farbfunktion dazu
- `rammed(ctx,pts,seed,col)` Stampflehm mit Schichtlinien; `pitView(ctx,t,{high})` Grube mit Korridoren in Fluchtperspektive
- `section(ctx,t,{bricks,beams[],mats,earth,fill,broken,spears,paint})` Querschnitt durch die Grube (GS/FL/WALLX)
- `shed(ctx,t,{floor,wx,window,props})` Werkstatt (Fachwerk, Ziegeldach, Fenster mit Rauch); `kiln(ctx,cx,yb,glow,t)` Brennofen im Schnitt; `thermo`, `stopwatch`, `bundle` (Pfeilspitzen), `pot`, `jar`, `claypile`, `rArrow`

## ep21/film.js (Mont-Saint-Michel, 19.12.2026, erste Folge in 2D Stil v3) – per `grep -n "function <name>"` finden
Kopf = ep14 Zeilen 1–486. Karim-Outfit `medieval`. Arbeiter `MW2` (mittelalterliche Farben), `monk` (schwarze Kutte, Kapuze, Strickgürtel).
| Helfer | Wofür |
|---|---|
| bigSky / coast / seaBand / sandBand / shore | Himmel mit Sonnenstrahlen, ferne Küste (2 Dunst-Ebenen), Meer mit Glanzlinien, Watt mit Prielen, Granit-Ufer im Vordergrund |
| rockTop / rock | Granitfelsen (s 1: 1000 px breit, 330 px = 92 m), drei Töne, Felskanten, Wäldchen; `capped` kappt die Spitze |
| mbox / roofTri / windows | Mauerblock im Mont-Maßstab, Dach mit Schieferstrichen + Traufschatten, Rund-/Spitzbogenfenster (glow) |
| mont(ctx,cx,yb,s,o) | ganzer Mont: crypts 0..4, church, choir 'rom'/'goth', spire, merv 0..3, cloister, village, walls, lodgings, glow, depth |
| reflect | Spiegelung eines mont() im Wasser (gestaucht, blass, Glanzstreifen) |
| granite / sledge / boat / islet / basket / ropeCoil / gull(s) | Granitblock, Holzschlitten mit Seilbindungen, Lastkahn mit Rahsegel (o.inside = Figuren im Rumpf), Inselchen, Requisiten, Möwen |
| merv / scaffold | Merveille-Fassade (3 Geschosse, Strebepfeiler mit Schlagschatten, Kreuzgang + Garten), Gerüst mit Seilbindungen |
| wheelRoom | Tretrad-Raum: Rad (≈ 5 m), Seil zum Fenster, draußen Schlitten „2 T“ auf der Rampe; walkers, today |
| plaque / bigText / chalkText | Holzschild mit Jahreszahl, große Konturschrift, Kreideschrift |
Szenen-Muster: Hook-Text ab Bild 0 + Maßlinie, Karte (makeMap in init), Felsspitze mit gestrichelter Wunsch-Kirche, Tafel Querschnitt + Draufsicht + Tisch, Boot mit Distanzpfeil, Flut steigt am Pegel, Schlitten am Hang, Geschosse fallen auf Schläge ein, Jahreszähler, Einsturz + gotischer Neubau mit Gerüst, Abend-Gefängnis, Tretrad mit Gefangenen.
