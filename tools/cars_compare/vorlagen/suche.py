"""Freie 3D-Modelle und Zeichnungen als Formvorlage suchen. Dateien landen nur in /tmp/vorlagen, nie im Repo.
python3 -I vorlagen/suche.py modelle "testarossa"      Treffer aus Objaverse (Kopie freier Sketchfab-Modelle): uid, Ordner, Name, Lizenz, Flaechen, Urheber
python3 -I vorlagen/suche.py hole <Ordner> <uid>       laedt das Modell als GLB
python3 -I vorlagen/suche.py zeichnung "supra"         Zeichnungen auf drawingdatabase.com suchen
Beim ersten Aufruf werden die Verzeichnisse (580 MB) gelesen und auf Name, Lizenz und Urheber gekuerzt (etwa eine Minute)."""
import sys, os, gzip, json, re, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
Z = '/tmp/vorlagen'; HF = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main'; os.makedirs(Z, exist_ok=True)
def hol(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=120).read()
def teil(i):
    p = f'000-{i:03d}'
    for _ in range(3):
        try: d = json.loads(gzip.decompress(hol(f'{HF}/metadata/{p}.json.gz'))); break
        except OSError: d = {}
    return [[u, p, m['name'], m.get('license'), m.get('faceCount'), m['user']['username'], m.get('viewCount') or 0] for u, m in d.items()]
def verzeichnis():
    f = Z+'/objaverse.json'
    if not os.path.exists(f):
        with ThreadPoolExecutor(6) as e: r = [x for t in e.map(teil, range(160)) for x in t]
        json.dump(r, open(f, 'w'))
    return json.load(open(f))
art, *a = sys.argv[1:]
if art == 'modelle':
    r = [x for x in verzeichnis() if re.search(a[0], x[2], re.I)]; r.sort(key=lambda x: -x[6])
    for x in r[:40]: print(*x[:2], x[2][:60], '|', x[3], x[4], x[5], 'NUR NICHT KOMMERZIELL' if 'nc' in (x[3] or '') else '')
elif art == 'hole': open(f'{Z}/{a[1][:8]}.glb', 'wb').write(hol(f'{HF}/glbs/{a[0]}/{a[1]}.glb')); print(f'{Z}/{a[1][:8]}.glb')
elif art == 'zeichnung':
    s = hol('https://drawingdatabase.com/?s='+urllib.parse.quote(a[0])).decode('utf8', 'ignore')
    for l in sorted(set(re.findall(r'https://drawingdatabase\.com/[a-z0-9-]+/', s)))[:30]:
        if not re.search('category|tag|page|contact|about|feed', l): print(l)
