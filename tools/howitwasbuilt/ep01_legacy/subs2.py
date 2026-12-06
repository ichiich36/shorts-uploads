import json
d=json.load(open('/home/user/f2/timing.json')); WD=d['words']; SE=d['sents']
def ts(t): m=int(t//60); return f"0:{m:02d}:{t-60*m:05.2f}"
hdr=open('/home/user/f1/subs.py').read().split('hdr="""')[1].split('"""')[0]
hdr=hdr.replace('WrapStyle: 0','WrapStyle: 2').replace('WrapStyle: 1','WrapStyle: 2').replace('Inter Display Black,108','Inter Display Black,96')
hdr=hdr.replace("&H00000000,&H00000000,-1,0,0,0,100,100,2,0,3,16,0,8","&H00000000,&H64000000,-1,0,0,0,100,100,2,0,1,7,3,8")  # title: no black box, just outline
ev=f"Dialogue: 0,0:00:00.00,{ts(SE[-1][1]+1.2)},Top,,0,0,0,,{{\\fad(250,0)}}HOW THE PYRAMIDS WERE BUILT\n"
KEY=("machine","khufu","2560","north","copper","tons","car","sleds","water","nile","layer","slaves","paid","beef","twenty","million","146","3,800","follow")
chunks=[]; cur=[]
for i,w in enumerate(WD):
    cur.append(w); nxt=WD[i+1] if i+1<len(WD) else None
    if len(cur)==3 or w['w'].endswith((',','.','?','!')) or nxt is None or nxt['s']!=w['s']: chunks.append(cur); cur=[]
for k,c in enumerate(chunks):
    a=c[0]['a']-0.04; b=c[-1]['b']+0.12
    if k+1<len(chunks): n=chunks[k+1][0]['a']-0.04; b=n if n-c[-1]['b']<0.5 else b
    txt=' '.join(w['w'] for w in c)
    col="\\c&H3FD2FF&" if any(x in txt.lower() for x in KEY) else ""
    ev+=f"Dialogue: 0,{ts(a)},{ts(b)},Big,,0,0,0,,{{\\q2\\pos(540,1745){col}\\fscx70\\fscy70\\t(0,80,\\fscx108\\fscy108)\\t(80,150,\\fscx100\\fscy100)}}{txt}\n"
open('/home/user/f2/subs.ass','w').write(hdr+ev); print(len(chunks))
