# lk.sh <aus.jpg> <spalten> <datei mit einem JSON-Eintrag je Zeile>: Einstellungen in 3 Prozessen
export NODE_PATH=$(npm root -g); X=${4:-/tmp/lk}; rm -rf $X; for k in 0 1 2; do L=$(grep -v '^ *$' $3 | awk -v k=$k '(NR-1)%3==k' | paste -sd,); [ -n "$L" ] && timeout 280 node look.js worlds.js $X/$k "[$L]" & done; wait
python3 - $1 $2 $X <<'P'
import sys,glob
from PIL import Image
f=[];d=[sorted(glob.glob(f'{sys.argv[3]}/{k}/*.jpg')) for k in range(3)]
for i in range(max(map(len,d))):
    for k in d:
        if i<len(k):f.append(k[i])
c=int(sys.argv[2]);w=1900//c-4;h=w*16//9;S=Image.new('RGB',((w+4)*c,(h+4)*(-(-len(f)//c))))
for i,p in enumerate(f):S.paste(Image.open(p).resize((w,h),1),(i%c*(w+4),i//c*(h+4)))
S.save(sys.argv[1],quality=88)
P
