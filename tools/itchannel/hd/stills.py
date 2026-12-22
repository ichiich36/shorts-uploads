"""python3 stills.py episodes/NN out.png 1 5 10 ...  -> contact sheet"""
import importlib.util, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
s = importlib.util.spec_from_file_location("episode", sys.argv[1] + "/episode.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
ts = [float(x) for x in sys.argv[3:]]; c = min(5, len(ts)); r = -(-len(ts) // c)
o = Image.new("RGB", (c * 364, r * 644))
for i, t in enumerate(ts):
    o.paste(Image.fromarray(m.frame(t)), (i % c * 364, i // c * 644))
o.save(sys.argv[2])
