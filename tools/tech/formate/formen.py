"""Formen-Rennen 'WHICH SHAPE WINS?' – Format 3 der Tech-Rotation.
Kreis, Quadrat, Dreieck, Sechseck, Ei, Fünfeck rollen dieselbe Zickzack-Bahn hinunter (pymunk, Formen stoßen sich nicht
gegenseitig, damit jede ihre eigene Physik zeigt). Wer zuerst die Ziellinie unten erreicht, gewinnt.
  python3 formen.py scan 1 40 | sim SEED | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=16.0; PRE=2.0; VDUR=17.0; SUB=8; GRAV=1100; DAMP=1.0
def _pt(a,b,x): return (x, a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))
Y0=480; DY=560; DROP=430; NR=5; HOLES=(2,)
def _ramp(i):
    y=Y0+i*DY
    return ((70,y),(880,y+DROP)) if i%2==0 else ((1010,y),(200,y+DROP))
RAMPS=[]
for _i in range(NR):
    _a,_b=_ramp(_i)
    if _i in HOLES: RAMPS+= [(_a,_pt(_a,_b,300)),(_pt(_a,_b,410),_b)]
    else: RAMPS.append((_a,_b))
_last=_ramp(NR-1)
FINISH_X=_last[1][0]; FINISH_Y=_last[1][1]; FIN_R=(NR-1)%2==0; WORLD_H=FINISH_Y+180
def _on(i,x):
    (x1,y1),(x2,y2)=_ramp(i); return (x, y1+(y2-y1)*(x-x1)/(x2-x1)-8)
BUMPS=[_on(1,600),_on(3,500)]
def poly(n,r,rot=0,sx=1,sy=1):
    return [(sx*r*math.cos(rot+2*math.pi*k/n),sy*r*math.sin(rot+2*math.pi*k/n)) for k in range(n)]
SHAPES=[('CIRCLE',None,'#ffd166'),('SQUARE',poly(4,42,math.pi/4),'#ef476f'),('TRIANGLE',poly(3,48,-math.pi/2),'#06d6a0'),
        ('HEXAGON',poly(6,40),'#4cc9f0'),('EGG',poly(18,36,0,1.25,0.88),'#c77dff'),('PENTAGON',poly(5,41,-math.pi/2),'#ff9f1c')]
def simulate(seed):
    random.seed(seed)
    sp=pymunk.Space(); sp.gravity=(0,GRAV); sp.iterations=25; sp.damping=DAMP
    def seg(a,b,r=7):
        s=pymunk.Segment(sp.static_body,a,b,r); s.friction=0.9; s.elasticity=0.25; s.collision_type=2; sp.add(s)
    for a,b in RAMPS: seg(a,b)
    seg((60,-400),(60,FINISH_Y+60)); seg((1020,-400),(1020,FINISH_Y+60)); seg((60,FINISH_Y+40),(1020,FINISH_Y+40))
    for x,y in BUMPS:
        s=pymunk.Circle(sp.static_body,7,(x,y)); s.friction=0.9; s.elasticity=0.3; s.collision_type=2; sp.add(s)
    bodies=[]
    for i,(nm,pts,col) in enumerate(SHAPES):
        if pts is None: b=pymunk.Body(1,pymunk.moment_for_circle(1,0,36)); s=pymunk.Circle(b,36)
        else: b=pymunk.Body(1,pymunk.moment_for_poly(1,pts)); s=pymunk.Poly(b,pts)
        b.position=(115+random.uniform(0,20),420); b.angle=random.uniform(0,2*math.pi); b.velocity=(random.uniform(450,650),0); b.angular_velocity=random.uniform(4,8)
        s.friction=0.8; s.elasticity=0.25; s.collision_type=1; s.filter=pymunk.ShapeFilter(group=1); sp.add(b,s); bodies.append(b)
    events=[]; t=[0.0]
    def post(arb,space,data):
        if arb.is_first_contact:
            imp=arb.total_impulse.length
            if imp>120: events.append((t[0],imp))
    sp.on_collision(1,2,post_solve=post)
    frames=[]; done={}
    for step in range(int(DUR*FPS*SUB)):
        t[0]=step/(FPS*SUB); sp.step(1/(FPS*SUB))
        for k,b in enumerate(bodies):
            if k not in done and ((b.position.x>FINISH_X-30) if FIN_R else (b.position.x<FINISH_X+30)) and b.position.y>FINISH_Y-140: done[k]=t[0]
        if step%SUB==0: frames.append([(b.position.x,b.position.y,b.angle,b.velocity.x,b.velocity.y) for b in bodies])
    cam=[]; c=0.0
    for i,fr in enumerate(frames):
        live=[f[1] for k,f in enumerate(fr) if k not in done or done[k]>i/FPS] or [f[1] for f in fr]
        tgt=max(0,min(WORLD_H-H,max(live)-1050))
        c=tgt if i==0 else c+(tgt-c)*0.08; cam.append(c)
    return dict(frames=frames,done=done,events=events,seed=seed,cam=cam)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def draw_shape(c,k,x,y,a,alpha=1.0,scale=1.0,mood='n'):
    nm,pts,col=SHAPES[k]; cc=hexc(col)
    c.new_path(); c.save(); c.translate(x,y); c.rotate(a); c.scale(scale,scale)
    if pts is None: c.arc(0,0,36,0,6.3)
    else: c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path()
    c.set_source_rgba(*cc[:3],alpha); c.fill_preserve(); c.set_source_rgba(0.1,0.1,0.15,alpha); c.set_line_width(5); c.stroke()
    c.restore()
    # Gesicht bleibt aufrecht (lesbar)
    c.save(); c.translate(x,y); c.scale(scale,scale)
    c.set_source_rgba(0.1,0.1,0.15,alpha); er=5 if mood!='wow' else 7
    c.arc(-11,-6,er,0,6.3); c.fill(); c.arc(11,-6,er,0,6.3); c.fill()
    c.set_line_width(4)
    if mood=='win' or mood=='n': c.arc(0,4,10,0.3,math.pi-0.3); c.stroke()
    else: c.arc(0,10,5,0,6.3); c.fill()
    c.restore()
def render(D,i,path):
    si=min(len(D['frames'])-1,max(0,i-int(PRE*FPS))); fr=D['frames'][si]; t=si/FPS; tv=i/FPS; done=D['done']; cy=D['cam'][si]
    win=min(done,key=done.get) if done else None; wt=done.get(win,99)
    rv=ease((t-wt-0.6)/0.6) if tv>PRE else 0
    scene,c=surf(); bg(c,(0.98,0.95,0.88),(0.93,0.86,0.75))
    c.save(); c.translate(0,-cy)
    c.set_source_rgba(0.45,0.3,0.18,0.5); c.rectangle(50,-400,14,WORLD_H+800); c.fill(); c.rectangle(1016,-400,14,WORLD_H+800); c.fill()
    for a,b in RAMPS:
        c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(0.45,0.3,0.18,1); c.set_line_width(22); c.move_to(*a); c.line_to(*b); c.stroke()
        c.set_source_rgba(0.65,0.47,0.3,1); c.set_line_width(12); c.move_to(*a); c.line_to(*b); c.stroke()
    for x,y in BUMPS: c.set_source_rgba(0.4,0.27,0.16,1); c.arc(x,y,7,0,6.3); c.fill()
    for k in range(6):
        for j in range(3):
            if (k+j)%2==0: c.set_source_rgba(0.1,0.1,0.1,1); c.rectangle(FINISH_X+(-20 if FIN_R else -70)+j*24,FINISH_Y-200+k*24,24,24); c.fill()
    order=sorted(range(6),key=lambda k:(0 if k==win else 1))
    for k in order[::-1]:
        x,y,a,vx,vy=fr[k]
        sp=math.hypot(vx,vy)
        if sp>250:
            cc=hexc(SHAPES[k][2])
            for s_ in (1,2,3): c.set_source_rgba(*cc[:3],0.1); c.arc(x-vx*0.015*s_,y-vy*0.015*s_,30,0,6.3); c.fill()
        mood='win' if (rv>0 and k==win) else ('n' if (sp>60 or tv<PRE) else 'wow')
        draw_shape(c,k,x,y,a,mood=mood)
        if k in done and t>=done[k]:
            place=sorted(done,key=done.get).index(k)+1
            text(c,f"#{place}",x,y-70,44,(0.12,0.1,0.1,1),shadow=False)
    c.restore()
    # Fortschritts-Leiste rechts
    c.set_source_rgba(0.45,0.3,0.18,0.35); c.rectangle(1046,520,10,1200); c.fill()
    for k in range(6):
        p=max(0,min(1,(fr[k][1]-400)/(FINISH_Y-400))); cc=hexc(SHAPES[k][2])
        c.set_source_rgba(*cc[:3],1); c.arc(1051,520+1200*p,13,0,6.3); c.fill_preserve(); c.set_source_rgba(0.1,0.1,0.15,1); c.set_line_width(3); c.stroke()
    ov,o=overlay()
    al=(1-rv)*(1-0.75*ease((tv-PRE-3)/0.8))
    if tv<PRE+0.6:
        la=1-ease((tv-PRE)/0.6)
        o.set_source_rgba(0.98,0.95,0.88,0.85*la); o.rectangle(0,1180,W,330); o.fill()
        text(o,"PICK ONE:",W/2,1240,56,(0.12,0.1,0.1,la),shadow=False)
        for k in range(6):
            x=W/2+(k-2.5)*165; draw_shape(o,k,x,1350,0,alpha=la,scale=1.2)
            text(o,SHAPES[k][0],x,1450,30,(*hexc(SHAPES[k][2])[:3],la),shadow=False)
    if al>0:
        text(o,"WHICH SHAPE",W/2,230,96,(0.12,0.1,0.1,al),shadow=False); text(o,"WINS?",W/2,340,96,(0.12,0.1,0.1,al),shadow=False)
    if rv>0:
        nm=SHAPES[win][0]; cc=hexc(SHAPES[win][2])
        o.set_source_rgba(0.98,0.95,0.88,0.7*rv); o.rectangle(0,0,W,H); o.fill()
        draw_shape(o,win,W/2,820,0,alpha=rv,scale=3.2,mood='win')
        text(o,f"{nm} WINS!",W/2,1110,104,(*cc[:3],rv))
        text(o,"Did you guess right?",W/2,1220,50,(0.12,0.1,0.1,rv),shadow=False)
    if tv<PRE+0.6:
        n=3-int(tv/(PRE/3)) if tv<PRE else 0; lab=str(n) if n>0 else "GO!"
        ph=(tv/(PRE/3))%1 if tv<PRE else (tv-PRE)/0.6
        text(o,lab,W/2,960,200,(0.12,0.1,0.1,max(0,1-ph*0.8)),shadow=False)
    finalize(scene,ov,path,glow=False)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(VDUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    woods=[lp(A.sfx('impact/wood',k=k)[:int(0.3*SR)],0.1) for k in range(3)]
    def pitch(x,f):
        idx=np.arange(0,len(x)-1,f); return np.interp(idx,np.arange(len(x)),x)
    rng=random.Random(4); last={}
    for te,imp in sorted(D['events']):
        te+=PRE
        if te>=VDUR: continue
        b=round(te*30)
        if last.get(b,0)>=2: continue
        last[b]=last.get(b,0)+1
        A.place(buf,pitch(rng.choice(woods),rng.uniform(0.8,1.25)),te,min(1,imp/1500)*0.07)
    if D['done']:
        w=min(D['done'],key=D['done'].get); A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),D['done'][w]+PRE,0.15)
    for q in range(3): A.place(buf,pitch(woods[0],1.0),q*PRE/3,0.05)
    A.place(buf,pitch(woods[1],0.75),PRE,0.07)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/formen_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='scan':
        for s in range(int(sys.argv[2]),int(sys.argv[3])):
            D=simulate(s); d=D['done']; o=sorted(d,key=d.get)
            print(s,[ (SHAPES[k][0],round(d[k],1)) for k in o])
    elif cmd=='sim':
        D=simulate(int(sys.argv[2])); pickle.dump(D,open('/tmp/formen.pkl','wb')); d=D['done']; print([(SHAPES[k][0],round(d[k],2)) for k in sorted(d,key=d.get)])
    elif cmd=='still':
        D=pickle.load(open('/tmp/formen.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/fstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/formen.pkl','rb')); os.makedirs('/tmp/ff',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(VDUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/ff/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/formen.pkl','rb')); audio(D,'/tmp/formen_audio.wav')
