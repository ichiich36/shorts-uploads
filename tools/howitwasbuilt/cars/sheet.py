import sys, glob
from PIL import Image
fs = sys.argv[2:]; out = sys.argv[1]; cols = 5; w, h = 270, 480
m = Image.new('RGB', (w * cols, h * ((len(fs) + cols - 1) // cols)))
for i, f in enumerate(fs): m.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
m.save(out)
