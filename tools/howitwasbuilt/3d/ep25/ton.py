"""Mischung: Stimme + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID). -> mix.wav, -14 LUFS, Effekte mind. 13 dB unter der Stimme"""
import json, subprocess, os, sys, numpy as np
from scipy.ndimage import uniform_filter1d as uf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];N=int(D*SR);B=os.environ.get('SFX','/home/user/shorts-uploads/tools/audio/sfx/')
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo=load('voice.wav');vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2)+1e-12);V=rms(vo);fx=np.zeros(N,np.float32)
def put(p,t,db,mx=2.2,fi=.01,fo=.3,st=0):
    x=load(B+p)[int(st*SR):];x=x[:int(mx*SR)];x=x*V*10**(db/20)/rms(x);a=min(len(x),int(fi*SR));x[:a]*=np.linspace(0,1,a);f=min(len(x),int(fo*SR));x[-f:]*=np.linspace(1,0,f);i=int(t*SR);m=min(len(x),N-i)
    if m>0:fx[i:i+m]+=x[:m]
def bed(p,a,b,db,f=.35):
    x=load(B+p);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
w=lambda s,k,n=0:[q for q in T['words'] if q['s']==s and ''.join(c for c in q['w'].lower() if c.isalnum())==k][n]['a']
C=[4.25,9.5,13.95,15.24,18.8,24.6,27.6,31.5,37.8,43.72,50.24,54.9,59.36,65.15]
for i,c in enumerate(C):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
R='ambience/rain/01_gentle_rain_07.mp3';WI='ambience/wind/02_soft_wind.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3'
bed(WI,0,D,-27);bed(R,0,4.4,-18);bed(R,13.8,18.9,-18);bed(R,34,37.9,-20);bed(R,65.1,70.2,-19);bed(BA,9.6,13.9,-20);bed(BB,27.5,31.6,-18);bed(BA,31.5,34.2,-21);bed(BA,37.8,43.8,-19)
put('thunder/01_thunder_clap.mp3',14.0,-15,1.8,fo=.8);put('rocks/01_stones_falling.mp3',13.95,-13.5,1.6,fo=.5);put('rocks/03_tumbling_rocks.mp3',31.9,-16,2,fo=.6);put('boom/02_boom_impact.mp3',28.35,-14,1.2,fo=.7);put('rocks/02_dropping_rocks.mp3',28.6,-17,1,fo=.4)
for t in (1.,51.6):put('water/02_water_splash.mp3',t,-20,1.3,fi=.2,fo=.6)
for t in (36.,47.4,48.3,49.2,66.2,67.6):put('water/03_water_splash_effect.mp3',t,-19,1.2,fi=.15,fo=.5)
P='ui/pop/01_pop.mp3'
for t in (w(1,'kilometers'),w(2,'1881'),w(2,'down')-.1,w(4,'1904'),w(5,'yellow')-.1,w(7,'26')-.1,w(8,'300')-.1,46.6,48.0,w(11,'hundreds'),w(11,'almost'),59.8,60.2,w(12,'13000')-.1,w(13,'crossing')):put(P,t,-17,.4,fo=.1)
put('impact/wood/01_wood_hit.mp3',w(4,'dont')+.05,-15,.5);put('impact/stone/04_heavy_boulder_thud.mp3',23.3,-15,.9);put('gong/02_gong.mp3',w(3,'about'),-20,2.4,fo=1.2)
put('impact/metal/04_deep_metal_clang.mp3',46.65,-16,1.2,fo=.6);put('rope/02_rope_creak.mp3',52.6,-17,1.4,fo=.4);put('impact/metal/02_metal_clang.mp3',57.0,-18,.8,fo=.4);put('riser/03_dreamy_cinematic_riser.mp3',61.6,-19,2.8,fo=.8)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(uf(x.astype(np.float64)**2,k)[::k//4]).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-13
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(uf(fx.astype(np.float64)**2,k))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
