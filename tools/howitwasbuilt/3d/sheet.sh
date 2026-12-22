# sheet.sh <ordner> <aus.jpg> <spalten> <breite>
montage $(ls $1/*.jpg | sort -V) -tile ${3:-4}x -geometry ${4:-480}x+4+4 $2 2>/dev/null || python3 - "$@" <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));c=int(sys.argv[3]);w=int(sys.argv[4]);h=w*16//9;r=-(-len(f)//c)
im=Image.new('RGB',(c*(w+4),r*(h+4)))
for i,p in enumerate(f):im.paste(Image.open(p).resize((w,h),1),((i%c)*(w+4),(i//c)*(h+4)))
im.save(sys.argv[2],quality=90)
P
