import sys, glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+"_*.png")); n=len(fs); c=8; r=(n+c-1)//c
S=Image.new("RGB",(c*270,r*480))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((270,480)),((i%c)*270,(i//c)*480))
S.save(sys.argv[2],quality=85)
