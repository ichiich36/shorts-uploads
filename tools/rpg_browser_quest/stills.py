import sys, numpy as np
from PIL import Image
import scenes, px
ts=[float(x) for x in sys.argv[1:]]
ims=[Image.fromarray(px.to_rgb(scenes.frame(t))) for t in ts]
cols=len(ims); sheet=Image.new('RGB',(360*cols+8*(cols-1),640),(255,0,255))
for i,im in enumerate(ims): sheet.paste(im,(i*368,0))
sheet.save('/tmp/st.png')
