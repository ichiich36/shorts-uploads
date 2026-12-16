# Subtitles: python3 subs.py <episode dir>  -> <ep>/subs.ass
# Word-synced, max 3 words per chunk, ONE line, at the very bottom (Ali's choice); title on top with outline, no black box.
import json, sys, os
ep=sys.argv[1]; d=json.load(open(os.path.join(ep,'timing.json'))); WD=d['words']; SE=d['sents']
sc=json.load(open(os.path.join(ep,'script.json'))); KEY=[k.lower() for k in sc.get('keys',[])]
def ts(t): m=int(t//60); return f"0:{m:02d}:{t-60*m:05.2f}"
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Big,Inter Display Black,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,11,6,5,60,60,0,1
Style: Top,Inter Display Black,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,2,0,1,7,3,8,60,60,140,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev="Dialogue: 0,0:00:00.00,%s,Top,,0,0,0,,{\\fad(250,0)}%s\n"%(ts(SE[-1][1]+1.2),sc['title'])
chunks=[]; cur=[]
for i,w in enumerate(WD):
    cur.append(w); nxt=WD[i+1] if i+1<len(WD) else None
    if len(cur)==3 or w['w'].endswith((',','.','?','!')) or nxt is None or nxt['s']!=w['s']: chunks.append(cur); cur=[]
for k,c in enumerate(chunks):
    a=c[0]['a']-0.04; b=c[-1]['b']+0.12
    if k+1<len(chunks): n=chunks[k+1][0]['a']-0.04; b=n if n-c[-1]['b']<0.5 else b
    txt=' '.join(w['w'] for w in c)
    col="\\c&H3FD2FF&" if any(x in txt.lower() for x in KEY) else ""
    ev+="Dialogue: 0,%s,%s,Big,,0,0,0,,{\\q2\\pos(540,1260)%s\\fscx70\\fscy70\\t(0,80,\\fscx108\\fscy108)\\t(80,150,\\fscx100\\fscy100)}%s\n"%(ts(a),ts(b),col,txt)
open(os.path.join(ep,'subs.ass'),'w').write(hdr+ev); print(len(chunks),'chunks')
