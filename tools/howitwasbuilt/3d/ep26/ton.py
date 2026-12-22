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
C=[5.71,11.26,15.46,21.32,26.38,31.88,37.64,43.31,49.60,53.22,58.75,65.25,69.24]
for i,c in enumerate(C):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3';FI='ambience/fire/01_fire_crackling_sound.mp3';CH='chisel/02_stone_strikes.mp3';WA='water/01_water_splash_02.mp3'
bed(WI,0,76.0,-27);bed(FI,0,5.8,-20);bed(WA,11.3,15.5,-25);bed(CH,16.5,21.2,-21);bed(BA,21.4,26.4,-21);bed(CH,26.6,31.0,-19);bed(BB,37.7,43.3,-21);bed(FI,38.4,43.3,-24);bed(BA,53.3,58.7,-22)
put('clock/02_clock_ticking_sfx.mp3',3.2,-21,2.4,fo=.6);put('boom/02_boom_impact.mp3',w(3,'blasted'),-14,1.4,fo=.7);put('rocks/01_stones_falling.mp3',w(3,'blasted')+.3,-17,1.4,fo=.5)
put('impact/stone/04_heavy_boulder_thud.mp3',21.7,-16,.9);put('water/03_water_splash_effect.mp3',23.0,-19,1.3,fi=.15,fo=.5);put('water/02_water_splash.mp3',24.3,-21,1.2,fi=.2,fo=.5)
put('rope/02_rope_creak.mp3',w(5,'ropes')-.2,-18,1.3,fo=.4);put('boom/01_cinematic_boom_01.mp3',w(5,'dynamite')+.1,-14,1.6,fo=.8);put('rocks/02_dropping_rocks.mp3',w(5,'dynamite')+.4,-17,1.1,fo=.4)
put('rope/03_rope_pull_stress_creak.mp3',32.2,-18,1.8,fo=.5);put('impact/metal/04_deep_metal_clang.mp3',36.3,-17,1.0,fo=.5);put('rocks/01_stones_falling.mp3',36.45,-20,1.2,fo=.5)
put('water/02_water_splash.mp3',w(8,'carried'),-21,1.2,fi=.2,fo=.5);put('ui/sparkle/01_twinkle_sparkle.mp3',w(8,'icecold')-.1,-20,1.2,fo=.5);put('clock/02_clock_ticking_sfx.mp3',w(9,'around'),-21,1.1,fo=.4)
put('impact/stone/04_heavy_boulder_thud.mp3',w(10,'solid'),-16,.9);put('riser/03_dreamy_cinematic_riser.mp3',58.95,-20,2.6,fo=.8);put('gong/02_gong.mp3',w(11,'1936'),-21,2.2,fo=1.0)
for t in (65.5,66.4,67.4):put('water/03_water_splash_effect.mp3',t,-20,1.2,fi=.15,fo=.5)
put('rope/02_rope_creak.mp3',w(13,'rope')-.1,-18,.9,fo=.3);put('impact/metal/02_metal_clang.mp3',w(13,'bucket'),-18,.8,fo=.4)
P='ui/pop/01_pop.mp3'
for t in (w(0,'piece')-.1,w(1,'black')-.1,9.2,9.6,9.9,w(2,'1931')-.1,w(3,'15')-.1,w(4,'inside')-.3,w(5,'jackhammers')-.1,w(6,'20')-.1,w(7,'blocks')-.2,w(8,'900')-.1,w(9,'around')-.15,w(10,'grout')-.2,w(11,'221')-.2,w(11,'1936')-.1,w(11,'two')-.1,w(12,'largest')-.1,w(13,'rope')-.15,w(13,'bucket')-.15):put(P,t,-17,.4,fo=.1)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(uf(x.astype(np.float64)**2,k)[::k//4]).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(uf(fx.astype(np.float64)**2,k))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
