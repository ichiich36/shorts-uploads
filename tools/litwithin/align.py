# Wort-Zeitmarken offline per Forced Alignment (pocketsphinx, pip install pocketsphinx): python3 align.py stimme.mp3 "transcript ..." [VCUT]
# Zeigt ausserdem, was nach dem Transkript noch gesprochen wird (Gemini liest manchmal Regieanweisungen vor: am 10.12. "joyful explosion ...").
import sys, subprocess, re
from pocketsphinx import Decoder
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout
txt = re.sub(r"[^a-z' ]", " ", sys.argv[2].lower().replace("%", " percent"))
d = Decoder(samprate=16000, bestpath=False); d.set_align_text(" ".join(txt.split()))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
last = 0
for s in d.seg():
    w = re.sub(r"\(\d\)", "", s.word)
    if w not in ("<sil>", "(NULL)", "<s>", "</s>"): print(f"{w:12s} {s.start_frame/100:6.2f} {s.end_frame/100:6.2f}"); last = s.end_frame/100
d2 = Decoder(samprate=16000); d2.start_utt(); d2.process_raw(raw[int((last - 1.5) * 32000) // 2 * 2:], full_utt=True); d2.end_utt()
print("REST ab", round(last - 1.5, 2), ":", d2.hyp().hypstr if d2.hyp() else "")
