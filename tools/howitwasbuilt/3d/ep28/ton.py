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
st=T['starts'];C=[x-.15 for x in st[1:]];J=w(0,'and')-.1;HOT=w(6,'so')-.12;SPI=w(10,'wind')-.2;E=D-.2
for i,c in enumerate(sorted(C+[J,HOT,SPI])):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';WH='ambience/wind/03_harsh_wind.mp3';WA='water/01_water_splash_02.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3'
bed(WI,0,E,-27);bed(WH,0,J,-24);bed(BB,J,5.2,-22);bed(WA,5.3,7.7,-28);bed(BA,C[1],C[3],-22);bed(BB,C[5],HOT,-23);bed(BB,HOT,C[6],-22);bed(WI,C[6],C[7],-23);bed(BA,C[7],C[8],-22);bed(WH,C[8],C[9],-19);bed(WH,SPI,C[10],-20);bed(WI,C[10],C[11],-22);bed(WH,w(12,'and')-.1,C[12],-21);bed(WI,C[12],E,-22)
RK='rocks/03_tumbling_rocks.mp3'
for t in (J+.15,w(0,'mixed'),w(0,'ice')-.05,HOT+.3,w(6,'swapped'),w(6,'ice')-.05):put('ui/sparkle/01_twinkle_sparkle.mp3',t,-22,.9,fo=.4);put(RK,t,-21,.8,fi=.03,fo=.3)
put(RK,w(2,'weak')-.1,-18,1.5,fo=.6);put(RK,12.7,-20,1.8,fo=.6)
for t in (13.6,14.4,15.2,16.0,16.8):put('impact/stone/04_heavy_boulder_thud.mp3',t,-20,.6,fo=.3)
put('subdrop/02_deep_sub_drop.mp3',w(4,'solid'),-17,1.4,fo=.7);put('rope/03_rope_pull_stress_creak.mp3',w(4,'holds'),-19,1.8,fo=.5)
put('water/02_water_splash.mp3',C[4]+.1,-19,1.5,fi=.2,fo=.6)
for t in (24.2,24.8,25.3):put('ui/pop/03_bubble_pop_06.mp3',t,-23,.4,fo=.1)
put('ui/ding/02_ding.mp3',w(5,'electric')-.05,-20,1.2,fo=.6);put('ui/sparkle/01_twinkle_sparkle.mp3',w(5,'titanium')-.1,-20,1.4,fo=.6)
put('clock/01_slow_cinematic_clock_ticking.mp3',w(6,'fresh')-.2,-20,1.9,fo=.4)
put('water/03_water_splash_effect.mp3',37.8,-20,1.4,fi=.2,fo=.6);put('gong/02_gong.mp3',w(7,'world')-.08,-20,1.6,fo=.8)
for u0 in (42.7,44.6):put('rope/02_rope_creak.mp3',u0+1.0,-19,.9,fo=.3);put('impact/metal/04_deep_metal_clang.mp3',u0+1.8,-18,.9,fo=.5)
for t in (49.9,50.6,51.3,52.0):put('whoosh/06_swoosh_015.mp3',t-.1,-18,.8,fo=.3)
put('impact/wood/03_hitting_wood.mp3',w(9,'shake')-.03,-18,.7,fo=.3)
for i in range(9):put('ui/pop/01_pop.mp3',w(10,'steps')+i*(w(10,'times')-w(10,'steps'))/9,-23,.2,fo=.08)
put('rope/03_rope_pull_stress_creak.mp3',w(11,'then'),-18,2.4,fo=.6);put('impact/metal/04_deep_metal_clang.mp3',63.75,-18,1.0,fo=.6)
put('crowd/cheer/02_crowd_cheer.mp3',w(12,'opened')-.1,-21,2.4,fi=.3,fo=1.0);put('rope/02_rope_creak.mp3',w(12,'sways'),-19,1.2,fo=.4)
for t in (70.8,72.7):put('water/01_water_splash_02.mp3',t,-22,.8,fi=.05,fo=.3)
P='ui/pop/01_pop.mp3'
for t in (w(0,'stands'),6.7,w(2,'weak')-.15,w(3,'43')-.2,w(3,'concrete')-.1,w(4,'never'),27.3,w(7,'world')-.1,w(8,'finishing')-.1,w(9,'swirls')-.1,w(11,'over')-.1,w(12,'828')-.2,w(12,'by')-.1,w(13,'three')-.1):put(P,t,-17,.4,fo=.1)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(np.maximum(uf(x.astype(np.float64)**2,k)[::k//4],0)).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(np.maximum(uf(fx.astype(np.float64)**2,k),0))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
