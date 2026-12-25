import glob, numpy as np, soundfile as sf, re, difflib, warnings; warnings.filterwarnings('ignore')
from faster_whisper import WhisperModel; from scipy.signal import resample_poly
W = WhisperModel('small.en', compute_type='int8', cpu_threads=4)
Z = "mercedes g class against toyota land cruiser both are built for off road but only one can win first the price the mercedes starts at about 127000 euros the toyota 84000".split()
for f in sorted(glob.glob('*_*.wav')):
    x, sr = sf.read(f); y = resample_poly(x, 16000, sr) if sr != 16000 else x; y = y.astype(np.float32)
    t = ' '.join(s.text for s in W.transcribe(y, beam_size=2)[0]); w = re.sub(r'[^a-z0-9 ]', '', t.lower().replace('-', ' ').replace(',', '').replace('€', '')).split(); q = difflib.SequenceMatcher(None, Z, w).ratio()
    n = 320; F = y[:len(y)//n*n].reshape(-1, n); db = 20*np.log10(np.sqrt((F**2).mean(1))+1e-7); top = np.percentile(db, 90); S = abs(np.fft.rfft(F*np.hanning(n), axis=1))**2+1e-12; flach = np.exp(np.log(S).mean(1))/S.mean(1)
    hauch = ((db < top-18) & (db > top-42) & (flach > .12)); lauf = 0; atem = 0
    for h in hauch:
        lauf = lauf+1 if h else 0; atem += lauf == 8      # mindestens 160 ms Hauchen
    p = []
    for i in range(0, len(y)-640, 320):
        a = y[i:i+640]
        if 20*np.log10(np.sqrt((a**2).mean())+1e-7) < top-12: continue
        c = np.correlate(a, a, 'full')[639:]; k = 40+np.argmax(c[40:260]); 
        if c[k] > .5*c[0]: p.append(16000/k)
    print(f"{f[:-4]:20s} {len(y)/16000:5.1f}s Text {q:.2f} Hauch {atem} Tonhoehe {np.median(p):.0f} Boden {np.percentile(db,5)-top:.0f}dB | {t.strip()[:230]}", flush=True)
