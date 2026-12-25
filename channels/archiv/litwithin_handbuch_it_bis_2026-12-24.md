> **NEU (Ali 24.12.2026 19:01): Der Kanal wird ein Auto-Unterhaltungskanal** für junge Leute, die coole Autos sehen und Auto-Wissen sammeln wollen (Kennungen, Geschichte, Legenden), Unterhaltung statt Technik. Abgrenzung: Erklären = Autos/FactPulse, Vergleichen = Tech. Vorbild: `channels/agenten/massstab/autokultur_vorbild.jpg`. Pilotfolge in Arbeit, bis zur Freigabe gilt der Stand in `channels/agenten/lauf/it.md`.

# IT-Kanal (früher „Lit From Within“) – Handbuch

> **Rendern ist das A und O (Ali 23.12.2026 23:03):** „lass dir einfach fürs rendern mehr zeit … schreib da mehr rein und code mehr und rendere länger … rendern, rendern, rendern, und schreiben und coden damit es gut aussieht.“ Mehr Code in Modelle, Material, Licht und Szenen stecken und länger rendern. Ablauf: `channels/agenten/QUALITAET.md` Punkt 9.

> **Maßstab (Ali 23.12.2026):** mehr Renderzeit, mehr Details, Struktur und Textur; Rendern darf auch 2 Stunden dauern. Vor jedem Video `channels/agenten/QUALITAET.md` abarbeiten (Details Punkt 9, Maßstab Punkt 10, **Abwechslung Punkt 11**).
> **Design-Vorlage (Ali 23.12.2026, Go):** `channels/agenten/massstab/it.jpg` (Totale, Hauptmotiv, Nahaufnahme, Umgebung aus der Phishing-Poststube, Code `tools/itchannel/hd/episodes/03_phishing/scene.py`). Jede neue IT-Folge mindestens auf diesem Niveau: eigener Raum passend zum Thema, eigene Lichtstimmung, mindestens drei Kleinteile pro Szene, Boden vorne gefüllt, eine echte Nahaufnahme.

**Ali, 22.12.2026: Alle neuen IT-Folgen sehen ab jetzt aus wie „RAM voll“ (HD-Pixel-Look).** „Das sieht wirklich sehr gut aus“, „ich stimme überall zu“.
Ältere Stile (16-Bit-RPG, Blueprint) gelten **nicht mehr**. Konten bleiben gleich
(litwithin.daily, Buffer-Konto „lit“, Key `BUFFER_KEY_LITWITHIN`). Schon gepostete Videos bleiben online.

## DER STIL: HD-Pixel wie IT 10 „RAM voll“
- Vorbild: `videos/IT_10_When_Your_RAM_Is_Full_RPG.mp4` (26 s, 9:16)
- Anleitung, Regeln und Ablauf: **`tools/itchannel/hd/README.md`**. Jedes Video = neuer Ordner `tools/itchannel/hd/episodes/NN_thema/`.

| Was | Fest |
|---|---|
| Format | 9:16, nativ 360×640 ×3 → 1080×1920, 24 fps, H.264 + AAC, −14 LUFS, 25–30 s |
| Bild | Ein durchgehender Raum, große Figur (grüne Tunika, cyan Tasche), Textur und echtes Licht, hell genug zum Lesen |
| Text | Nur Englisch. Eine Überschrift zur Zeit, höchstens 11 Zeichen, bei Schritten mit Nummer. Keine Untertitel |
| Ton | Musik ~24 dB und Effekte ~18 dB unter der Stimme |
| Stimme | Gemini TTS **Charon**, 6 Sätze wie bisher |

## Ablauf pro Video
1. Thema aus der Themenliste oder dem Ideen-Vorrat (nichts wiederholen), 6 Sprechsätze (je 10–16 Wörter), für jeden Satz **eine** sichtbare Handlung.
2. Bauen nach `tools/itchannel/hd/README.md`.
3. Ergebnis `videos/IT_NN_Thema.mp4`, Zeile in `channels/litwithin_queue.md`.

## Posten (täglich 17:07 Berlin, ohne Vorschau, außer Ali schreibt „stopp“)
Wie bisher über Buffer, Lit-Konto (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben):
`python3 tools/upload/buffer_post.py --niche lit --video-url https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/<Datei> (bzw. den Branch, auf dem das Video liegt) --title "<Titel> #shorts" --text "<Caption #hashtags>" --thumb-offset 2000`
Pro Netzwerk genau ein Versuch, nach 1–2 min `--status <ids>`, IDs in die Queue. Nie doppelt posten.
- Titel: Frage oder Hook + Emoji, z. B. „What happens when you type a URL? 🌐“.
- Hashtags (5–7): #tech #coding #programming #computerscience #webdev #learnontiktok #fyp (je nach Thema #cybersecurity, #git, #linux …).

## Themenliste (abhaken in der Queue)
01 What happens when you type a URL (Vorlage, 9:16) · 02 How HTTPS keeps you safe (TLS handshake) · 03 How passwords are stored (hashing + salt) ·
04 How Git saves your work (commits, branches) · 05 How a CPU runs your code (fetch, decode, execute) · 06 Why cache makes computers fast ·
07 How the JavaScript event loop works · 08 How email travels (SMTP) · 09 How Wi-Fi sends data · 10 How a database index finds rows ·
11 How ZIP compression works · 12 How JPEG shrinks photos · 13 Public-key crypto in 40 seconds · 14 How a compiler works ·
15 How Docker containers work · 16 How a load balancer works · 17 How video streaming adapts (ABR) · 18 How a CDN works ·
19 How "Log in with Google" works (OAuth) · 20 How an SSD stores bits

Fertig: 01, 02, 03, 04, 05 und 09, dazu außerhalb der Liste RAM vs. Storage (IT 09), RAM voll (IT 10) , Ransomware (IT 11), gefälschte Mails (IT 12) und QR-Codes (IT 13). Maßgeblich ist `channels/litwithin_queue.md`, dort vor der Themenwahl nachsehen.

## Gelernt
- Gemini liest fast immer Profil und Notizen mit (die ersten etwa 18 s): Anfang abschneiden, mit `tools/stimme_pruefen.py` prüfen. Kein dritter Aufruf, lieber die 6 Sätze einzeln ausschneiden und mit etwa 0,4 s Pause legen. Pausen findet `silencedetect` mit d=0.35. Höchstens atempo 1.2.
- YouTube nimmt 1 Upload in 24 h (QUALITAET.md Punkt 7). Verpasste Termine auf YouTube nie später nachholen, das blockiert den nächsten Tag.
- Große Zahlen ohne Kommas oder als Wort („3 BILLION“), sonst passt die Schrift nicht.
- Bausteine in `props.py`: Icons lock/disk/key, Kachel-Farbe überschreibbar (rot = verschlüsselt).
- Jede Folge bekommt einen eigenen Raum (IT 10 und 11 teilten sich einen, das nicht wiederholen).
