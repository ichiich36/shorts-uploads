"""Pausen ueber .36 s auf .36 s kuerzen und Tempo leicht heben: python3 kuerzen.py ein.wav aus.wav [atempo]"""
import subprocess,re,sys
a,b=sys.argv[1:3];tp=sys.argv[3] if len(sys.argv)>3 else '1.03';K=.36
o=subprocess.run(['ffmpeg','-hide_banner','-i',a,'-af','silencedetect=noise=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
S=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
P=[]
for s,e in zip(S,E):
    if P and s-P[-1][1]<.1:P[-1][1]=e
    else:P.append([s,e])
cut=[(s+K/2,e-K/2) for s,e in P if e-s>K]
ex='+'.join(f'between(t,{s:.4f},{e:.4f})' for s,e in cut)
subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af',f"asetnsamples=48,aselect='not({ex})',asetpts=N/SR/TB,atempo={tp}",b],check=True)
