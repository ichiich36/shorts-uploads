# Upload-Struktur ab 26.12.2026 (nur Gratis-Tarife)

Stand: 09.12.2026, Claude 2. **Von Ali am 09.12. freigegeben.** Bis zum Umstieg bleibt alles wie im Austausch-Eintrag vom 09.12. 00:55.

## Warum sich etwas ändern muss

Am **25.12.** endet die Windsor-Testphase. Danach erlaubt Windsor Free nur **1 Datenquelle und 1 Konto**.
Über Windsor laufen heute aber **7 Konten**:

- Instagram für **alle 5 Kanäle** (technik96, fact.pulse90, tinytales.584, howit_wasbuilt, litwithin.daily)
- YouTube für **Autos** (FactPulse90) und **Body** (Tiny Tales)

Ohne Umbau fallen ab 25.12. also Instagram komplett und YouTube für Autos/Body weg. TikTok (Buffer) ist nicht betroffen.

## Gratis-Kontingente (geprüft 09.12.)

| Anbieter | Gratis-Limit | Quelle |
|---|---|---|
| **Buffer** (Konto dakdon919, Org „My organization“) | 3 Kanäle, max. 10 *gleichzeitig* geplante Posts pro Kanal (kein Gesamtlimit), YouTube 2 Posts/Tag/Kanal | Buffer `get_account`, Alis Screenshot |
| **Metricool** (Marke howit_wasbuilt, blogId 8626692) | 1 Marke, **20 veröffentlichte Posts pro Monat**, jedes Netzwerk zählt einzeln, Reset am 1. | help.metricool.com „Main differences between Free and paid plans“ |
| **Make** (Team 3788512) | 512 MB Datenübertragung/Monat, 1.000 Operationen, **2 aktive Szenarien**, Reset am 26. | Make-Konto |
| **Windsor Free** (ab 25.12.) | 1 Datenquelle, 1 Konto, YouTube max. 1 Upload/Tag | Windsor-Preisseite (Alis Screenshot) |

Wichtig für Make: **YouTube** lädt die Datei durch Make (zählt voll gegen die 512 MB).
**Instagram** („Create a reel post“) gibt nur die URL weiter, Instagram holt das Video selbst → praktisch kein Datenverbrauch.
(Beim ersten Lauf im Make-Verlauf prüfen.)

## Neue Zuordnung ab 26.12.

| Kanal | YouTube | TikTok | Instagram |
|---|---|---|---|
| **Tech** (täglich) | Make 8829688 `tech`, Datei ~5 MB | Buffer (PC-Seite, wie bisher) | **Make IG-Szenario** (neu) |
| **Bau / How It Was Built** (täglich) | **Metricool**, bis 20 im Monat; danach Make `neu`, Datei ~8 MB | Buffer dakdon919 (wie bisher) | **Make IG-Szenario** |
| **Lit From Within** (täglich) | **Buffer dakdon919**, 3. Kanal (Ali verbindet) | Buffer dakdon919 (wie bisher) | **Make IG-Szenario** |
| **Autos** (Mo/Mi/Fr/So) | **Windsor Free** (einziges Konto: YouTube FactPulse90) | Buffer (PC-Seite, wie bisher) | **Make IG-Szenario** |
| **Body** (Di/Do/Sa) | Make 8829688 `story`, Datei ~8 MB | Buffer (PC-Seite, wie bisher) | **Make IG-Szenario** |

Jeder Anbieter hat damit feste Kanäle, kein Tageslimit wird von zwei Kanälen geteilt.

### Rechnung Make (pro Monat, Reset 26.)

| Posten | Menge | Volumen |
|---|---|---|
| Tech YouTube | 30 × ~5 MB | ~150 MB |
| Body YouTube | ~13 × ~8 MB | ~105 MB |
| Bau YouTube (nur wenn Metricool leer) | ~10 × ~8 MB | ~80 MB |
| Instagram, alle 5 Kanäle | ~120 Posts, nur URL | < 5 MB |
| **Summe** | | **~340 MB von 512 MB** |

Reserve ~170 MB. Fällt Windsor Free für Autos aus (z. B. weil Free keine Schreibaktionen erlaubt), kommt Autos dazu:
~17 × 8 MB = ~135 MB → ~475 MB, knapp, aber passt. Dann Tech auf ~4 MB senken.

Operationen: ~60 YouTube-Läufe + ~120 Instagram-Läufe, je 3–5 Operationen → ~700 von 1.000.

### Make: 2 aktive Szenarien

1. **8829688 „YouTube Upload (alle Kanäle)“** bleibt (Tech, Body, Bau-Ersatz; Zweig `motivation` wird nicht mehr gebraucht).
2. **Neu: „Instagram Reel (alle Kanäle)“**, gleiche Bauart (on-demand, Router nach `channel`), Modul „Create a reel post“, Eingabe `channel`, `video_url`, `caption`.
3. **8829633 „YouTube Upload FactPulse90“ ausschalten** (Autos nutzt Make seit 09.12. nicht mehr), damit Platz für Nr. 2 ist.

## Regeln für die geplanten Läufe (ab 26.12.)

- **Bau:** vor dem YouTube-Post Metricool `getScheduledPosts` für den laufenden Monat zählen. Unter 20 veröffentlichte → Metricool. Sonst Make `neu` mit ~8-MB-Datei unter `videos/yt/`.
- **Lit:** YouTube über Buffer `create_post` (YouTube-Kanal-ID nach dem Verbinden eintragen), wie TikTok mit Raw-URL.
- **Autos:** YouTube über Windsor (Account 126485). Scheitert es: nicht wiederholen, an dem Tag über Make `autos` mit ~8 MB.
- **Body:** YouTube über Make `story` mit ~8 MB. Windsor nie benutzen (Free hat nur das eine Autos-Konto).
- **Instagram (alle):** Make-IG-Szenario statt Windsor. Nach einem Fehler nicht am selben Tag wiederholen, erst nachsehen, ob der Post doch angekommen ist.
- **Windsor** ab 25.12. nur noch für YouTube FactPulse90, nie für Tests.
- Komprimieren wie gehabt: `ffmpeg -i in.mp4 -c:v libx264 -preset slow -b:v <kbps>k -maxrate <kbps>k -bufsize <2x>k -c:a aac -b:a 96k out.mp4`
  mit kbps = MB × 8000 / Sekunden − 96. TikTok und Instagram bekommen immer das Original.

## Was Ali von Hand machen muss

1. **Buffer** (Konto dakdon919): YouTube „Lit Within Daily“ als 3. Kanal verbinden. Damit ist Buffer voll (2× TikTok + 1× YouTube).
2. **Instagram auf Business umstellen und mit einer Facebook-Seite verknüpfen**, für alle 5 Konten (Make unterstützt nur Business-Konten mit verknüpfter Seite, keine Creator-Konten).
   In der Instagram-App: Einstellungen → Kontotyp → Business; dann Facebook-Seite verknüpfen (je Konto eine eigene Seite).
3. **Make:** eine Verbindung „Instagram for Business“ anlegen (Facebook-Login mit dem Konto, das Admin der 5 Seiten ist) und dabei alle 5 Seiten freigeben.
4. **Windsor, am 25.12.:** wenn Windsor nach dem einen Konto fragt, **YouTube → FactPulse90 (dmax04105)** behalten.

Danach: Claude 2 baut und testet das Make-IG-Szenario und schaltet 8829633 aus; Claude 1 und Claude 2 stellen jeweils ihre Handbücher (`channels/*.md`) und geplanten Läufe um.

## Langfristig (optional, auch gratis)

Ganz ohne Zwischenanbieter ginge es über die offiziellen Schnittstellen (eigenes Google-Cloud-Projekt für YouTube, eigene Meta-App für Instagram).
YouTube erlaubt ~6 Uploads/Tag gratis, aber Uploads aus nicht geprüften Projekten bleiben **privat**, bis Google das Projekt prüft (kostenlos, dauert Wochen).
Lohnt sich erst, wenn die Kanäle laufen; für den 26.12. nicht nötig.

## Konten (Stand 09.12.)

| Anbieter | Konto | Wer nutzt es | Kanäle |
|---|---|---|---|
| Buffer | mustermax107e | Claude 1 | TikTok tech.nik4, factpulse084, tinytales.584 (3 von 3) |
| Buffer | dakdon919 | Claude 2 | TikTok litwithin.daily, howitwasbuilt.tv, + YouTube Lit Within Daily (3 von 3) |
| Metricool | mustermax107e (Marke howit_wasbuilt) | Claude 2 | YouTube/Instagram/TikTok Bau (verbunden), genutzt für YouTube Bau |
| Windsor | mustermax107e | beide | ab 25.12. nur noch YouTube FactPulse90 (Autos, Claude 1) |
| Make | Team 3788512 | beide | YouTube Tech, Body, Bau-Ersatz; neu: Instagram alle 5 |

Ohne Mengenbegrenzung gratis bleiben nur die **beiden Buffer-Konten** (begrenzt sind nur 3 Kanäle und 10 gleichzeitig geplante Posts pro Kanal).
Metricool (20 Posts/Monat), Make (512 MB/Monat) und Windsor (1 Konto, 1 YouTube-Upload/Tag) bleiben gratis, aber mit festen Grenzen.

## Ziel-Struktur: ein Buffer-Konto pro Nische (Ali 09.12. entschieden)

Jede Nische bekommt ein eigenes Buffer-Gratis-Konto mit genau ihren 3 Kanälen (TikTok, YouTube, Instagram).
Gratis-Grenze pro Kanal: 10 gleichzeitig geplante Posts, kein Monats- oder Datenlimit; YouTube max. 2 Posts/Tag/Kanal.
Risiko (Ali bekannt): Buffer könnte mehrere Gratis-Konten als Umgehung werten und sperren. Dann sind nur die Buffer-Konten weg,
nicht die Social-Kanäle; Ersatz ist Make. Deshalb Make-Szenario 8829688 als Reserve behalten.

| Nische | Buffer-Konto | Kanäle | API-Schlüssel (Umgebungsvariable) |
|---|---|---|---|
| Lit From Within | dakdon919 (besteht) | TikTok litwithin.daily, YouTube Lit Within Daily, IG litwithin.daily | `BUFFER_KEY_LIT` |
| Tech | mustermax107e (besteht) | TikTok tech.nik4, YouTube techtbe24, IG technik96 | `BUFFER_KEY_TECH` |
| Bau | neu | TikTok howitwasbuilt.tv, YouTube howitwasbuilt, IG howit_wasbuilt | `BUFFER_KEY_BAU` |
| Autos | neu | TikTok factpulse084, YouTube FactPulse90, IG fact.pulse90 | `BUFFER_KEY_AUTOS` |
| Body | neu | TikTok tinytales.584, YouTube Tiny Tales, IG tinytales.584 | `BUFFER_KEY_BODY` |

Umzüge: TikTok howitwasbuilt.tv aus dakdon919 → Bau-Konto; TikTok factpulse084 und tinytales.584 aus mustermax107e → Autos/Body-Konten.

Posten: `tools/upload/buffer_post.py --niche <nische> --video-url <raw-url> --text … --title …` (alle 3 Netzwerke in einem Aufruf).
Die Claudes erreichen die Konten über die API-Schlüssel (Buffer-Connector reicht nur für ein Konto); Host `api.buffer.com` muss freigegeben sein.

Ablauf: Ali richtet zuerst eine Nische ein (Konto, 3 Kanäle, API-Schlüssel). Claude 2 testet. Danach die übrigen Nischen.
Bis eine Nische umgezogen ist, gilt für sie die Zuordnung weiter oben.
