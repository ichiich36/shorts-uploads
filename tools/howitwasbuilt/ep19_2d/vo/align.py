import json,re,soundfile as sf,numpy as np
from pocketsphinx import Decoder
a,_=sf.read('vo/v16.wav',dtype='int16')
L=json.load(open('vo/script.json'))['lines']
SP={'1406,':['fourteen','oh','six'],'1557,':['fifteen','fifty','seven'],'hundred-':[]}
d=Decoder(samprate=16000,bestpath=False,beam=1e-80,wbeam=1e-60,pbeam=1e-80)
ADD={'yongle':'Y AO NG L ER','nanmu':'N AA N M UW','dougong':'D UW G AO NG','kilometre':'K AH L AA M AH T ER','kilometres':'K AH L AA M AH T ER Z','beijing':'B EY JH IH NG','lightning':'L AY T N IH NG'}
for w,p in ADD.items():
    if d.lookup_word(w) is None: d.add_word(w,p,True)
toks=[];own=[]
for s,l in enumerate(L):
    for i,w in enumerate(l.split()):
        ws=SP.get(w) or [x for x in re.sub(r"[^a-z' -]",'',w.lower()).split('-') if x]
        for x in ws:
            if d.lookup_word(x) is None: print('OOV',x)
            toks.append(x);own.append((s,i,w))
d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(a.tobytes(),full_utt=True); d.end_utt()
seg=[(re.sub(r'\(\d+\)','',x.word),x.start_frame/100,(x.end_frame+1)/100) for x in d.seg() if not x.word.startswith(('<','['))]
print(len(seg),len(toks)); assert [x[0] for x in seg]==toks
W=[]
for (w,s0,e0),o in zip(seg,own):
    if W and W[-1]['o']==o: W[-1]['b']=e0
    else: W.append(dict(s=o[0],w=o[2],a=s0,b=e0,o=o))
for w in W: del w['o']
S=[]
for s,l in enumerate(L):
    ws=[w for w in W if w['s']==s]; S.append((ws[0]['a'],ws[-1]['b'],l)); print(s,ws[0]['a'],ws[-1]['b'],round(len(ws)/(ws[-1]['b']-ws[0]['a']),1))
json.dump(dict(words=W,sents=S),open('vo/timing.json','w'))
open('timing.js','w').write('(function(){const D='+json.dumps(dict(words=W,sents=S))+';if(typeof module!=="undefined")module.exports=D;else globalThis.TIMING=D;})();')
