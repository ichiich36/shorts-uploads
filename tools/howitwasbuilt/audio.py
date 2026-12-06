# Audio mix: python3 audio.py <episode dir>  -> <ep>/mix.wav
# voice (vo.wav) + synthesized music ducked under the voice + whoosh on every cut + episode SFX (film.SFX(add,lib)).
import numpy as np, soundfile as sf, sys, os, importlib.util
ep=os.path.abspath(sys.argv[1]); sys.argv=['x','none']
spec=importlib.util.spec_from_file_location("film",os.path.join(ep,'film.py')); F=importlib.util.module_from_spec(spec); sys.modules["film"]=F; spec.loader.exec_module(F)
import engine as E
S,DUR=E.S,E.DUR
sr=48000
vo,vsr=sf.read(os.path.join(ep,'vo.wav')); vo=np.interp(np.arange(int(len(vo)*sr/vsr))/sr,np.arange(len(vo))/vsr,vo)
N=int((DUR+0.5)*sr); out=np.zeros(N); out[:len(vo)]+=vo
rng=np.random.default_rng(1)
def add(sig,t0,vol):
    i=max(0,int(t0*sr)); j=min(N,i+len(sig)); out[i:j]+=vol*sig[:j-i]
def tone(f,d,dec=6,harm=(1,0.5,0.25)):
    t=np.arange(int(d*sr))/sr; return sum(a*np.sin(2*np.pi*f*(k+1)*t) for k,a in enumerate(harm))*np.exp(-t*dec)
def noise(d,dec): t=np.arange(int(d*sr))/sr; return rng.normal(0,1,len(t))*np.exp(-t*dec)
def thud(): t=np.arange(int(0.35*sr))/sr; f=90*np.exp(-t*6)+40; return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*12)+noise(0.35,40)*0.15
def whoosh(d=0.35):
    n=noise(d,0); env=np.sin(np.pi*np.arange(len(n))/len(n))**2; return np.convolve(n,np.ones(25)/25,'same')*env*3
def pop(): return tone(1200,0.12,30,(1,0.4))
def clink(): return tone(2400,0.08,40,(1,0.6))
def chime(): return sum(tone(f,1.2,3,(1,)) for f in (1318,1760,2637))
lib=dict(tone=tone,noise=noise,thud=thud,whoosh=whoosh,pop=pop,clink=clink,chime=chime,sr=sr)
# music: scale per episode (film.SCALE), default D hijaz
music=np.zeros(N); bpm=100; beat=60/bpm
scale=getattr(F,'SCALE',[146.83,155.56,185.0,196.0,220.0,233.08,261.63,293.66])
pat=[0,2,4,5,4,2,1,0, 3,4,5,7,5,4,2,1]; b=0; t=0.0
while t<DUR:
    i=int(t*sr)
    if b%2==0: s=tone(scale[pat[(b//2)%16]]*2,0.5,7,(1,0.3,0.1)); j=min(N,i+len(s)); music[i:j]+=0.22*s[:j-i]
    if b%4==0:
        s=tone(scale[0]/2,0.9,3,(1,0.4)); j=min(N,i+len(s)); music[i:j]+=0.35*s[:j-i]
        k=thud(); j=min(N,i+len(k)); music[i:j]+=0.25*k[:j-i]
    sh=noise(0.06,60); j=min(N,i+len(sh)); music[i:j]+=0.05*sh[:j-i]
    b+=1; t+=beat/2
env=np.abs(out); win=int(0.15*sr); env=np.convolve(env,np.ones(win)/win,'same'); duck=1-0.55*np.clip(env/0.05,0,1)
out+=music*0.32*duck
for s in S[1:-1]: add(whoosh(),s-0.12,0.10)
if hasattr(F,'SFX'): F.SFX(add,lib)
out/=max(1,np.abs(out).max()/0.95); sf.write(os.path.join(ep,'mix.wav'),out,sr); print("mix ok",round(DUR,2))
