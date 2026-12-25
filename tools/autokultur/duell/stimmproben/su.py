from neu import *; from supertonic import TTS; s = TTS(auto_download=True)
for v in [a+str(i) for a in 'MF' for i in range(1, 6)]:
    st = s.get_voice_style(voice_name=v); bau('su_'+v, lambda t: (s.synthesize(t, voice_style=st, lang='en')[0], s.sample_rate))
