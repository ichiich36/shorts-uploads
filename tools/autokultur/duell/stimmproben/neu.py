import soundfile as sf, numpy as np
T = ["Mercedes G-Class against Toyota Land Cruiser. Both are built for off-road. But only one can win.", "First, the price. The Mercedes starts at about one hundred twenty-seven thousand euros. The Toyota? Eighty-four thousand."]
def schnitt(x, sr):
    n = sr//100; r = np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n)]); on = np.where(r > .02*np.percentile(r, 95))[0]; x = x[max(0, on[0]-2)*n:min(len(r), on[-1]+6)*n].copy(); x[:sr//200] *= np.linspace(0, 1, sr//200); x[-sr//50:] *= np.linspace(1, 0, sr//50); return x
def bau(name, f):
    out = []
    for t in T: x, sr = f(t); out += [schnitt(np.asarray(x, np.float32).squeeze(), sr), np.zeros(int(.4*sr), np.float32)]
    sf.write(name+'.wav', np.concatenate(out), sr); print(name, round(sum(map(len, out))/sr, 1), flush=True)
if __name__ == '__main__':
    from kokoro_onnx import Kokoro; k = Kokoro('/root/.kokoro/kokoro-v1.0.onnx', '/root/.kokoro/voices-v1.0.bin')
    for v in ('af_sarah', 'af_aoede', 'af_kore', 'af_nova', 'af_nicole', 'bf_emma', 'bf_isabella', 'am_echo'): bau('ko_'+v, lambda t: k.create(t, voice=v, speed=1.05, lang='en-gb' if v[0] == 'b' else 'en-us'))
    from supertonic import TTS; s = TTS(auto_download=True); 
    for v in [a+str(i) for a in 'MF' for i in range(1, 6)]:
        st = s.get_voice_style(voice_name=v); bau('su_'+v, lambda t: (s.synthesize(t, voice_style=st, lang='en')[0], s.sample_rate))
