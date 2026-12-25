import sys,glob
from PIL import Image
f=[p for d in sys.argv[3:] for p in sorted(glob.glob(d+'/*.jpg'))];c=int(sys.argv[2]);w=1900//c-4;h=w*16//9;S=Image.new('RGB',((w+4)*c,(h+4)*(-(-len(f)//c))))
for i,p in enumerate(f):S.paste(Image.open(p).resize((w,h),1),(i%c*(w+4),i//c*(h+4)))
S.save(sys.argv[1],quality=88)
