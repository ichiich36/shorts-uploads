"""Bleibt die Stimme bis zum Ende frisch? Misst je Skriptzeile Pegel, Tonhoehe, Tempo, Klangfarbe und Pausen (pip install praat-parselmouth).
python3 stimme_verlauf.py <folge> [voice.wav]   mit <folge>/zeiten.json
python3 stimme_verlauf.py <aufnahme.wav>        fuer jeden Kanal: reine Stimme ohne Musik, in 9 gleich langen Stuecken, ohne Tempo
Vergleich erstes gegen letztes Drittel, Abbruchcode 1 bei Drift."""
import sys, json, re, numpy as np, parselmouth as pm
from parselmouth.praat import call
def silben(w):
    from wortzeiten import sprich
    return sum(max(1, len(re.findall(r'[aeiouy]+', re.sub(r'e$', '', u)))) for u in sprich(w).split())
def zeile(s, W):
    a, b = W[0]['a'], W[-1]['b']; q = s.extract_part(a, b); y = q.values[0]; n = int(.03*q.sampling_frequency)
    r = np.array([np.sqrt((y[k:k+n]**2).mean()) for k in range(0, len(y)-n, n//3)]); db = 20*np.log10(r+1e-7); laut = db > db.max()-30
    f = q.to_pitch_ac(.01, 65, voicing_threshold=.5, pitch_ceiling=320).selected_array['frequency']; f = f[f > 0]
    pp = call(q, 'To PointProcess (periodic, cc)', 65, 320); hnr = call(call(q, 'To Harmonicity (cc)', .01, 65, .1, 1), 'Get mean', 0, 0)
    sh = call([q, pp], 'Get shimmer (local)', 0, 0, .0001, .02, 1.3, 1.6)*100; S = abs(np.fft.rfft(y))**2; fr = np.fft.rfftfreq(len(y), 1/q.sampling_frequency)
    return [10*np.log10((r[laut]**2).mean()), np.median(f), sum(silben(w['w']) for w in W if 'w' in w)/(laut.sum()*.01), hnr, sh, 10*np.log10(S[(fr > 1000) & (fr < 5000)].sum()/S[(fr > 80) & (fr < 1000)].sum())]
if __name__ == '__main__':
    e = sys.argv[1]; roh = e.endswith('.wav'); s = pm.Sound(e if roh else sys.argv[2] if len(sys.argv) > 2 else e+'/voice.wav'); T = []
    if s.n_channels > 1: s = s.convert_to_mono()
    W = [dict(s=i, a=i*s.duration/9, b=(i+1)*s.duration/9) for i in range(9)] if roh else json.load(open(e+'/zeiten.json'))['words']
    print('Zeile Beginn  Pegel  Ton Hz  Silben/s   HNR  Shimmer  Hoehen')
    for i in sorted({w['s'] for w in W}):
        g = [w for w in W if w['s'] == i]; T.append(zeile(s, g)); print('%4d %6.1f %6.1f %7.0f %8.1f %6.1f %7.1f %7.1f' % (i, g[0]['a'], *T[-1]))
    T = np.array(T); k = max(1, len(T)//3); d = T[-k:].mean(0)-T[:k].mean(0); pro = 100*d/np.maximum(T[:k].mean(0), 1e-9)
    print('Ende gegen Anfang: Pegel %+.1f dB, Tonhoehe %+.0f %%, Tempo %+.0f %%, HNR %+.1f, Shimmer %+.1f' % (d[0], pro[1], pro[2], d[3], d[4]))
    schlecht = [n for n, x in (('Pegel', abs(d[0]) > 2), ('Tonhoehe', abs(pro[1]) > 8), ('Tempo', pro[2] > 12)) if x]; print('DRIFT: '+', '.join(schlecht) if schlecht else 'gleichmaessig'); sys.exit(bool(schlecht))
