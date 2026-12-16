"""Contact sheet: python3 stills.py episodes/NN_name 1.0 5.5 12.2  -> /tmp/st.png (native 360x640 frames side by side)."""
import os, sys
from PIL import Image
from render import load
import px
m = load(sys.argv[1])
ims = [Image.fromarray(px.to_rgb(m.frame(float(t)))) for t in sys.argv[2:]]
sheet = Image.new("RGB", (368 * len(ims) - 8, 640), (255, 0, 255))
for i, im in enumerate(ims):
    sheet.paste(im, (i * 368, 0))
sheet.save("/tmp/st.png")
