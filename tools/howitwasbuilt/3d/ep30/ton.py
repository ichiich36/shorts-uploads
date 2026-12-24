"""Mischung: Stimme + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID). -> mix.wav, -14 LUFS, Effekte mind. 13 dB unter der Stimme"""
import json, subprocess, os, sys, numpy as np
from scipy.ndimage import uniform_filter1d as uf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];N=int(D*SR);B=os.environ.get('SFX','/home/user/shorts-uploads/tools/audio/sfx/')
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo=load('voice_p.wav');vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2)+1e-12);V=rms(vo);fx=np.zeros(N,np.float32)
def put(p,t,db,mx=2.2,fi=.01,fo=.3,st=0):
    x=load(B+p)[int(st*SR):];x=x[:int(mx*SR)];x=x*V*10**(db/20)/rms(x);a=min(len(x),int(fi*SR));x[:a]*=np.linspace(0,1,a);f=min(len(x),int(fo*SR));x[-f:]*=np.linspace(1,0,f);i=int(t*SR);m=min(len(x),N-i)
    if m>0:fx[i:i+m]+=x[:m]
def bed(p,a,b,db,f=.35):
    x=load(B+p);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
w=lambda s,k,n=0:[q for q in T['words'] if q['s']==s and ''.join(c for c in q['w'].lower() if c.isalnum())==k][n]['a']
st=T['starts'];C=[0]+[x-.15 for x in st[1:]]+[D];NO=w(0,'nobody')-.1;MA=w(2,'but')-.1;PLN=w(3,'with')-.1;FIN=w(4,'finished')-.15;BUT=w(5,'but')-.15;CUT=w(6,'cut')-.1;PE=w(6,'like')-.1;SO7=w(7,'so')-.12;TI=w(10,'more')-.3;UT=w(11,'utzon')-.15;FL=w(11,'flew')-.15;TEN=w(12,'ten')-.1;MO=w(12,'and')-.05;E=D-.2
for i,c in enumerate(sorted(C[1:-1]+[BUT,SO7,TI,UT,FL])):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3';CH='chisel/01_sculpture_work_ambience_chiseling_stone.mp3';CW='ambience/crowd/01_crowd_ambience.mp3';RA='ambience/rain/01_gentle_rain_07.mp3';CL='ambience/crowd/02_large_crowd_ambience.mp3'
bed(WI,0,C[2],-26);bed(CW,C[2],C[3],-30);bed(BA,C[3],C[4],-22);bed(RA,C[4],C[5],-24);bed(BB,C[4],C[5],-26);bed(CW,C[5],C[6],-28);bed(WI,C[6],SO7,-24);bed(BB,SO7,C[8],-21);bed(BA,C[8],C[9],-22);bed(WI,C[9],TI,-24);bed(BA,TI,C[11],-25);bed(WI,C[11],C[12],-22);bed(CL,C[12],E,-24)
put('boom/02_boom_impact.mp3',.03,-19,1.3,fo=.7);put('rocks/01_stones_falling.mp3',NO,-20,1.0,fo=.4);put('whoosh/03_whoosh_cinematic.mp3',NO+.15,-16,1.8,fi=.1,fo=.6)
put('ui/ding/02_ding.mp3',C[1]+2.95,-19,1.1,fo=.5)
for t in (8.4,9.5,10.6,11.7):put('paper/02_page_turn.mp3',t,-25,.6,fi=.05,fo=.3)
put('paper/01_turn_a_page.mp3',MA,-18,.8,fo=.2);put('cartoon/boing/02_funny_boing_flexatone_wobble.mp3',w(2,'math'),-22,.8,fo=.4)
put('ui/sparkle/02_magic_spell_02.mp3',PLN,-21,1.4,fi=.1,fo=.6)
put('impact/stone/04_heavy_boulder_thud.mp3',w(4,'the')+.62,-15,1.0,fo=.5);put('rope/03_rope_pull_stress_creak.mp3',w(4,'real'),-20,.9,fo=.3);put('impact/stone/03_punch_a_rock.mp3',w(4,'too')-.08,-16,.7,fo=.3);put('rocks/03_tumbling_rocks.mp3',w(4,'too'),-19,1.0,fo=.5)
put('rocks/02_dropping_rocks.mp3',FIN+.1,-19,1.3,fo=.5);put('impact/stone/02_impact_stone.mp3',w(4,'and')+1.1,-17,.7,fo=.3)
for i in range(12):put('ui/pop/01_pop.mp3',C[5]+.05+i*.19,-22,.2,fo=.08)
put('cartoon/fail/01_fail_trombone.mp3',w(5,'12')+.3,-22,1.2,fo=.4)
for i in range(6):put('ui/ding/01_ding.mp3',w(5,'far')-.6+i*.24,-22,.4,fo=.2)
put('boom/03_cinematic_boom.mp3',C[6]+.15,-18,1.2,fo=.6);put('sword/01_sword_clash.mp3',CUT+.2,-22,.8,fi=.03,fo=.4);put('paper/02_page_turn.mp3',PE+.1,-18,.9,fo=.3)
for i in range(6):put('impact/wood/01_wood_hit.mp3',PE+1.15+i*.28,-20,.4,fo=.15)
for i in range(4):put('impact/stone/04_heavy_boulder_thud.mp3',SO7+.6+i*.8,-19,.6,fo=.3)
for t in (.5,1.7,2.9,4.1):put('impact/metal/02_metal_clang.mp3',C[8]+t,-21,.7,fo=.35)
put('impact/metal/04_deep_metal_clang.mp3',w(8,'steel'),-18,1.3,fo=.6)
put('cartoon/slide_down/02_whistle_slide_down_04.mp3',w(9,'just')-.05,-25,.6,fo=.2);put('water/01_water_splash_02.mp3',w(9,'glue')-.05,-21,.7,fi=.03,fo=.3)
put('rope/01_rope_creak_01.mp3',w(9,'steel')-.1,-19,1.0,fo=.3);put('rope/03_rope_pull_stress_creak.mp3',w(9,'squeeze')-.05,-17,1.0,fo=.4);put('impact/metal/04_deep_metal_clang.mp3',w(9,'tight')+.02,-18,.7,fo=.4)
for i in range(4):put('impact/stone/02_impact_stone.mp3',C[10]+.15+i*.33,-21,.35,fo=.12)
for i in range(16):put('ui/click/02_mouse_click.mp3',TI+.15+i*.135,-20,.13,fo=.04)
put('impact/wood/03_hitting_wood.mp3',w(10,'sweden')-.1,-18,.6,fo=.2)
for i in range(9):put('clock/02_clock_ticking_sfx.mp3',C[11]+.2+i*.15,-21,.14,fo=.04)
put('subdrop/01_sub_bass_boom_1.mp3',w(11,'exploded')+.05,-15,1.1,fo=.6);put('footsteps/02_footsteps_on_gravel_1.mp3',UT+.1,-17,FL-UT-.1,fo=.3);put('ambience/wind/01_wind_blowing.mp3',FL,-17,2.3,fi=.4,fo=.7)
for i in range(16):
    t=69.55+i*.36-(1.75 if i<4 else 0)
    if t>C[12]:put(['boom/02_boom_impact.mp3','boom/03_cinematic_boom.mp3','subdrop/01_sub_bass_boom_1.mp3'][i%3],t,-20-(i%2)*2,.9,fo=.6)
put('crowd/cheer/02_crowd_cheer.mp3',C[12]+.2,-20,3.2,fi=.3,fo=1.2);put('cartoon/fail/02_wah_wah_sad_trombone.mp3',MO+.8,-23,1.5,fo=.5)
put('household/eating/01_eating_chips.mp3',C[13]+.75,-18,.8,fo=.3);put('ui/pop/02_pop.mp3',C[13]+.95,-17,.4,fo=.1)
P='ui/pop/01_pop.mp3'
for t in (w(2,'danish')-.1,w(3,'no')-.05,w(9,'glue')-.05,w(9,'steel')-.05,MO+.35):put(P,t,-17,.4,fo=.1)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(np.maximum(uf(x.astype(np.float64)**2,k)[::k//4],0)).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(np.maximum(uf(fx.astype(np.float64)**2,k),0))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
