"""Genaue Wortzeiten aus der Stimme (Forced Alignment mit pocketsphinx, pip install pocketsphinx).
python3 wortzeiten.py <folge> <roh.wav>  ->  <folge>/voice.wav (Rauschstoss am Ende weg) und <folge>/zeiten.json. Ersetzt zeiten.py ab Folge 5."""
import sys, re, json, wave, subprocess, difflib, numpy as np
from pocketsphinx import Decoder, Config
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); T = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(); SPEC = {'911': 'nine eleven', 'testarossa': 'testa rosa', 'gtb': 'g t b', 'v6': 'v six', 'hellcat': 'hell cat', 'supercharger': 'super charger', 'gr': 'g r', 'g-class': 'g class', 'bmw': 'b m w', 'vw': 'v w', 'v8': 'v eight', 'rs': 'r s'}
def zahl(n): return U[n] if n < 20 else T[n//10]+(' '+U[n % 10] if n % 10 else '') if n < 100 else U[n//100]+' hundred'+(' '+zahl(n % 100) if n % 100 else '') if n < 1000 else zahl(n//1000)+' thousand'+(' '+zahl(n % 1000) if n % 1000 else '')
def sprich(w):
    k = w.lower().strip('.,:?!"').replace(',', '')
    if k in SPEC: return SPEC[k]
    if re.fullmatch(r'(19|20)\d\d', k): return zahl(int(k[:2]))+' '+zahl(int(k[2:]))
    if re.fullmatch(r'\d+\.\d+', k): a, b = k.split('.'); return zahl(int(a))+' point '+' '.join(U[int(c)] for c in b)
    return zahl(int(k)) if k.isdigit() else k
def lade(p, sr): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16)
if __name__ == '__main__':
    e, roh = sys.argv[1:3]; L = json.load(open(e+'/script.json'))['lines']; W = [dict(s=s, w=w) for s, l in enumerate(L) for w in l.split()]
    d = Decoder(Config(samprate=16000, lm=None, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80)); tok = [(i, u) for i, w in enumerate(W) for u in sprich(w['w']).split() if d.lookup_word(u)]
    d.set_align_text(' '.join(u for _, u in tok)); d.start_utt(); d.process_raw(lade(roh, 16000).tobytes(), full_utt=True); d.end_utt()
    seg = [(re.sub(r'\(\d+\)', '', s.word), s.start_frame/100, s.end_frame/100) for s in d.seg() if s.word[0] not in '<[']
    for m in difflib.SequenceMatcher(None, [u for _, u in tok], [s[0] for s in seg], autojunk=False).get_matching_blocks():
        for k in range(m.size): i = tok[m.a+k][0]; W[i].setdefault('a', seg[m.b+k][1]); W[i]['b'] = seg[m.b+k][2]
    for i, w in enumerate(W):
        if 'a' not in w: w['a'] = W[i-1]['b']; w['b'] = next((q['a'] for q in W[i+1:] if 'a' in q), w['a']+.4); print('geschaetzt:', w)
    y = lade(roh, 24000)/32768; n = 240; r = np.array([np.sqrt((y[k:k+n]**2).mean()) for k in range(0, len(y)-n, n)]); laut = np.sqrt(np.mean(y[abs(y) > .02]**2)); k = int(W[-1]['a']*100)+15
    while k < len(r)-6 and r[k:k+6].max() > .05*laut: k += 1
    ende = k/100+.03; W[-1]['b'] = min(W[-1]['b'], ende); y = y[:int(ende*24000)].copy(); y[-480:] *= np.linspace(1, 0, 480)
    for i, w in enumerate(W):
        if re.search(r'[.,:?!]$', w['w']) or i+1 == len(W) or W[i+1]['s'] != w['s']: w['end'] = 1
        w['a'], w['b'] = round(w['a'], 3), round(w['b'], 3)
    dur = np.ceil((ende+1.2)*30)/30; json.dump(dict(words=W, starts=[min(w['a'] for w in W if w['s'] == s) for s in range(len(L))], dur=round(float(dur), 4)), open(e+'/zeiten.json', 'w'))
    f = wave.open(e+'/voice.wav', 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(24000); f.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes()); print('Ende', ende, 'Dauer', dur, 'Bilder', round(dur*30))
