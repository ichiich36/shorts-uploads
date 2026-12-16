"""Plinko-Testvideo: 'WHERE DO MOST LAND?' – echte Physik (pymunk), leise Geräusche."""
import sys, os, math, random, pickle, subprocess
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','audio')); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import pymunk
FPS=30; DUR=20.0; SUB=8; DT=1/(FPS*SUB)
X0,X1=90,990; TOP=600; BOT=1450; ROWS=10; NB=15; N=260
PAL=[hexc(h) for h in ['#ffd166','#ef476f','#06d6a0','#4cc9f0','#c77dff']]
def simulate(seed=5):
    random.seed(seed)
    sp=pymunk.Space(); sp.gravity=(0,1400)
    pegs=[]
    for r in range(ROWS):
        y=TOP+80+r*44; off=(r%2)*33
        for k in range(-1,15):
            x=X0+off+k*66
            if X0+10<x<X1-10:
                s=pymunk.Circle(sp.static_body,7,(x,y)); s.elasticity=0.2; s.friction=0.1; s.collision_type=2; sp.add(s); pegs.append((x,y))
    segs=[]
    def seg(a,b,r=4,ct=3):
        s=pymunk.Segment(sp.static_body,a,b,r); s.elasticity=0.2; s.friction=0.5; s.collision_type=ct; sp.add(s); segs.append((a,b))
    seg((X0,TOP),(X0,BOT)); seg((X1,TOP),(X1,BOT)); seg((X0,BOT),(X1,BOT))
    binY=TOP+80+ROWS*44+10; bins=[]
    for k in range(1,NB):
        x=X0+k*60; seg((x,binY),(x,BOT)); bins.append(x)
    seg((X0,TOP-130),(W/2-30,TOP+10)); seg((X1,TOP-130),(W/2+30,TOP+10))
    events=[]; t=[0.0]
    def post(arb,space,data):
        if arb.is_first_contact:
            imp=arb.total_impulse.length
            if imp>40: events.append((t[0],arb.shapes[1].collision_type,imp,arb.contact_point_set.points[0].point_a.x if arb.contact_point_set.points else W/2))
    sp.on_collision(1,2,post_solve=post); sp.on_collision(1,3,post_solve=post)
    balls=[]; frames=[]
    # Vorlauf 0.6 s, damit Bild 0 schon in Bewegung ist
    pre=int(1.5*FPS*SUB); total=pre+int(DUR*FPS*SUB)
    for step in range(total):
        if len(balls)<N and step%11==0 and step<pre+int(13.0*FPS*SUB):
            b=pymunk.Body(1,pymunk.moment_for_circle(1,0,9)); b.position=(W/2+random.uniform(-14,14),TOP-150)
            s=pymunk.Circle(b,9); s.elasticity=0.1; s.friction=0.1; s.collision_type=1; sp.add(b,s)
            balls.append((b,PAL[(len(balls)//40)%5]))
        for bb,_ in balls:
            vx,vy=bb.velocity; bb.velocity=(vx*0.988,vy)
        t[0]=(step-pre)/(FPS*SUB)
        sp.step(DT)
        if step>=pre and (step-pre)%SUB==0:
            frames.append([(b.position.x,b.position.y,b.velocity.x,b.velocity.y,ci) for (b,ci) in [(b,PAL.index(c)) for b,c in balls]])
    counts=[0]*NB
    for b,_ in balls:
        x,y=b.position
        if y>binY: counts[min(NB-1,max(0,int((x-X0)//60)))]+=1
    events=[e for e in events if e[0]>=0]
    return dict(pegs=pegs,bins=bins,binY=binY,frames=frames,counts=counts,events=events)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def render(D,i,path):
    t=i/FPS; fr=D['frames'][i]; counts=D['counts']; win=counts.index(max(counts))
    scene,c=surf(); bg(c,(0.04,0.06,0.12),(0.01,0.02,0.04))
    pill(c,X0-30,TOP-160,X1-X0+60,BOT-TOP+200,30,(1,1,1,0.04))
    reveal=ease((t-16.6)/0.7)
    if reveal>0:
        c.set_source_rgba(1,0.85,0.25,0.22*reveal); c.rectangle(X0+win*60+3,D['binY'],54,BOT-D['binY']); c.fill()
    c.set_source_rgba(0.8,0.85,1,0.6); c.set_line_width(8)
    for a,b in [((X0,TOP-130),(W/2-30,TOP+10)),((X1,TOP-130),(W/2+30,TOP+10)),((X0,TOP),(X0,BOT)),((X1,TOP),(X1,BOT)),((X0,BOT),(X1,BOT))]:
        c.move_to(*a); c.line_to(*b); c.stroke()
    c.set_line_width(5)
    for x in D['bins']: c.move_to(x,D['binY']); c.line_to(x,BOT); c.stroke()
    # Nägel leuchten kurz auf, wenn sie getroffen werden
    hits={}
    for (te,ct,imp,px) in D['events']:
        if ct==2 and t-0.25<te<=t: pass
    for x,y in D['pegs']:
        c.set_source_rgba(0.85,0.9,1,1); c.arc(x,y,7,0,6.3); c.fill()
    for (x,y,vx,vy,ci) in fr:
        if y<TOP-170 or y>BOT: continue
        col=PAL[ci]; sp=math.hypot(vx,vy)
        if sp>300:
            for k in (1,2):
                c.set_source_rgba(*col[:3],0.12/k); c.arc(x-vx*0.012*k,y-vy*0.012*k,8,0,6.3); c.fill()
        ball(c,x,y,9,col)
    ov,o=overlay()
    # Hook bleibt, ab 16 s Auflösung
    a=1-reveal
    if a>0:
        text(o,"WHERE DO",W/2,260,96,(1,1,1,a)); text(o,"MOST LAND?",W/2,370,96,(1,1,1,a))
    if reveal>0:
        text(o,"MOST LANDED",W/2,260,96,(1,0.85,0.25,reveal)); text(o,f"IN BIN {win+1}!",W/2,370,96,(1,1,1,reveal))
        text(o,"Did you guess right? 👇".replace(" 👇",""),W/2,1560,52,(1,1,1,reveal))
    # Fach-Nummern
    for k in range(NB):
        cx=X0+k*60+30
        hl = reveal>0 and k==win
        text(o,str(k+1),cx,BOT+48,30 if not hl else 38,(1,0.85,0.25,1) if hl else (0.75,0.8,0.95,0.8),shadow=False)
    finalize(scene,ov,path,radius=10,strength=0.55)
def audio(D,out):
    import numpy as np, sfxlib as A
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    clicks=[A.sfx('ui/click',k=k) for k in range(2)]
    woods=[A.sfx('impact/wood',k=k) for k in range(3)]
    def lp(x,a=0.15):
        y=np.zeros_like(x); s=0
        for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
        return y
    soft=[lp(cl[:int(0.08*SR)]) for cl in clicks]
    softw=[lp(w[:int(0.25*SR)],0.08) for w in woods]
    def pitch(x,f):
        idx=np.arange(0,len(x)-1,f); return np.interp(idx,np.arange(len(x)),x)
    rng=random.Random(1); last={}
    for (te,ct,imp,px) in sorted(D['events']):
        if te>=DUR: continue
        bucket=round(te*60)
        if last.get(bucket,0)>=2: continue   # max 2 Klicks pro 1/60 s, sonst wird es laut
        last[bucket]=last.get(bucket,0)+1
        g=min(1,imp/400)*0.05
        src=rng.choice(soft) if ct==2 else rng.choice(softw)
        s=pitch(src,rng.uniform(0.85,1.25))
        A.place(buf,s,te,g)
    # sanfter Abschluss-Klang bei der Auflösung
    ding=lp(A.sfx('ui/ding',k=0),0.3); A.place(buf,ding,16.65,0.12)
    # Fade-out
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    raw='/tmp/plinko_raw.wav'
    import wave
    x=np.clip(buf/ (np.abs(buf).max()+1e-9)*0.5,-1,1)
    with wave.open(raw,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    # leise: -20 LUFS statt -14
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='sim':
        D=simulate(int(sys.argv[2]) if len(sys.argv)>2 else 5); pickle.dump(D,open('/tmp/plinko.pkl','wb'))
        print('frames',len(D['frames']),'counts',D['counts'],'events',len(D['events']))
    elif cmd=='frames':
        D=pickle.load(open('/tmp/plinko.pkl','rb')); a,b=int(sys.argv[2]),int(sys.argv[3]); os.makedirs('/tmp/pf',exist_ok=True)
        for i in range(a,b): render(D,i,f'/tmp/pf/{i:04d}.jpg')
    elif cmd=='still':
        D=pickle.load(open('/tmp/plinko.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/still_{s}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/plinko.pkl','rb')); audio(D,'/tmp/plinko_audio.wav')
