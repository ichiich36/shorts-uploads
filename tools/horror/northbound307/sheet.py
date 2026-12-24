import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.jpg')); n = len(fs); cols = min(n, 8); rows = (n + cols - 1) // cols
s = Image.new('RGB', (cols * 225, rows * 400))
for i, f in enumerate(fs): s.paste(Image.open(f).resize((225, 400)), ((i % cols) * 225, (i // cols) * 400))
s.save(sys.argv[2], quality=82)
