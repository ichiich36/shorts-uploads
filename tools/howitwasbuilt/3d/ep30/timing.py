"""Wortzeiten per Zwangsausrichtung (pocketsphinx) statt Silbenschaetzung. voice.wav + script.json -> timing.json
ANZ: Anzeige-Form je Satz, wenn Zahlen anders gezeigt als gesprochen werden (gesprochen -> gezeigt)."""
import json,re,wave,subprocess
from pocketsphinx import Decoder
ANZ={'two thousand':'2,000','fifteen':'15','fourteen':'14','twelve':'12'}
SAG={'1957':'nineteen fifty seven','1959':'nineteen fifty nine','1966':'nineteen sixty six','1973':'nineteen seventy three'}
LEX={'jrn':'Y ER N','utzon':'UH T S AO N','tonnes':'T AH N Z','sydney':'S IH D N IY'}
L=json.load(open('script.json'))['lines'];cl=lambda w:re.sub(r"[^a-z0-9' ]",'',w.lower().replace('í','i').replace('-',' ')).strip()
tok=[]
for s,l in enumerate(L):
    for k,v in ANZ.items():l=l.replace(k,v+'§')
    for w in l.split():
        z=w.replace('§','');inv={v.replace(',',''):k for k,v in ANZ.items()};n=re.sub(r'[^0-9.]','',z).strip('.') if '§' in w else ''
        tok.append((s,z,(cl(inv[n]) if n else SAG.get(cl(z),cl(z))).split()))
subprocess.run('ffmpeg -v error -y -i voice.wav -ar 16000 -ac 1 a16.wav',shell=True,check=True)
d=Decoder(samprate=16000,lm=None,beam=1e-80,wbeam=1e-60,pbeam=1e-80);T=[w for t in tok for w in t[2]]
for w in set(T):
    if d.lookup_word(w) is None:d.add_word(w,LEX[w],True)
d.set_align_text(' '.join(T));d.start_utt();d.process_raw(wave.open('a16.wav').readframes(10**9),full_utt=True);d.end_utt()
SEG=[(q.word) for q in d.seg()]
SW=[x.split('(')[0] for x in SEG if x[0] not in '<[' and x!='(NULL)']
if len(SW)!=len(T):
    import difflib
    print([o for o in difflib.SequenceMatcher(None,T,SW).get_opcodes() if o[0]!='equal'],SW[-12:],T[-12:])
S=[(q.start_frame/100,q.end_frame/100) for q in d.seg() if q.word[0] not in '<[' and q.word!='(NULL)'];assert len(S)==len(T),(len(S),len(T))
W=[];i=0
for j,(s,z,sp) in enumerate(tok):
    a,b=S[i][0],S[i+len(sp)-1][1];i+=len(sp);q=dict(s=s,w=z,a=a,b=b)
    if j==len(tok)-1 or tok[j+1][0]!=s or re.search('[,.?!]$',z):q['end']=1
    W.append(q)
st=[min(q['a'] for q in W if q['s']==k) for k in range(len(L))]
json.dump(dict(words=W,starts=st,dur=round(W[-1]['b']+1.0,2)),open('timing.json','w'));print([round(max(0,x-.15),2) for x in st],W[-1]['b']+1)
