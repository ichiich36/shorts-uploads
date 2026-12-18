"""Murmel-Meisterschaft 'WHO WINS THE CUP?' – Format 9 der Tech-Rotation.
Die 6 Bälle (tech_season.json) rollen eine Zickzack-Bahn hinunter (pymunk): Rampen, drehende Paddel, Nagelfeld, Wippe.
Kamera folgt dem Führenden. Wer zuerst über die Ziellinie rollt, gewinnt.
  python3 murmel.py scan 1 40 | sim SEED | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess, json
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=17.5; SUB=8; R=30
SEASON=json.load(open(os.path.join(HERE,'..','..','..','tech_season.json')))
CAST=[(c['name'],tuple(v/255 for v in c['color'])) for c in SEASON['cast']]
RAMP_DY=340; NR=6; Y0=700
def layout():
    ramps=[]
    for i in range(NR):
        y=Y0+i*RAMP_DY
        if i%2==0: ramps.append(((40,y),(890,y+225)))
        else: ramps.append(((1040,y),(190,y+225)))
    finish=Y0+NR*RAMP_DY+40
    return ramps,finish
def simulate(seed):
    random.seed(seed)
    sp=pymunk.Space(); sp.gravity=(0,2600); sp.iterations=20
    ramps,finish=layout(); statics=[]
    def seg(a,b,r=8,ct=2,e=0.3):
        s=pymunk.Segment(sp.static_body,a,b,r); s.friction=0.6; s.elasticity=e; s.collision_type=ct; sp.add(s); statics.append((a,b,r))
    for a,b in ramps: seg(a,b)
    seg((20,200),(20,finish+300)); seg((1060,200),(1060,finish+300))
    seg((20,finish+260),(1060,finish+260))
    # kleine Fänger am Rampenende, damit die Bälle nach unten fallen statt über die Wand zu springen
    pegs=[]
    for k in range(0):        # (Nagelfeld entfernt: blockierte die Rampe) zwischen Rampe 4 und 5
        for j in range(4):
            x=260+k*130+(j%2)*65; y=Y0+4*RAMP_DY-150+j*55+ (0)
            if 120<x<960:
                s=pymunk.Circle(sp.static_body,9,(x,y+190)); s.elasticity=0.4; s.friction=0.3; s.collision_type=3; sp.add(s); pegs.append((x,y+190))
    bumps=[]
    for i,fx in [(1,0.5),(3,0.45),(4,0.6)]:
        (x1,y1),(x2,y2)=ramps[i]; x=x1+(x2-x1)*fx; y=y1+(y2-y1)*fx
        s=pymunk.Circle(sp.static_body,9,(x,y-8)); s.friction=0.5; s.elasticity=0.5; s.collision_type=3; sp.add(s); bumps.append((x,y-8))
    # drehende Paddel (kinematisch)
    paddles=[]
    for i,fx,w in [(2,0.55,-4.0),(5,0.45,4.5)]:
        (x1,y1),(x2,y2)=ramps[i]; x=x1+(x2-x1)*fx; y=y1+(y2-y1)*fx-140
        b=pymunk.Body(body_type=pymunk.Body.KINEMATIC); b.position=(x,y); b.angular_velocity=w
        s=pymunk.Segment(b,(-85,0),(85,0),10); s.elasticity=0.6; s.friction=0.4; s.collision_type=4; sp.add(b,s); paddles.append(b)
    balls=[None]*6
    order=list(range(6)); random.shuffle(order)
    for slot,k in enumerate(order):
        b=pymunk.Body(1,pymunk.moment_for_circle(1,0,R)); b.position=(80+slot*68+random.uniform(-4,4),Y0-60-slot*10)
        b.velocity=(random.uniform(0,40),0)
        s=pymunk.Circle(b,R); s.friction=0.6; s.elasticity=0.35; s.collision_type=1; sp.add(b,s); balls[k]=b
    events=[]; t=[0.0]
    def post(arb,space,data):
        if arb.is_first_contact:
            imp=arb.total_impulse.length
            if imp>80: events.append((t[0],arb.shapes[1].collision_type,imp))
    for ct in (1,2,3,4): sp.on_collision(1,ct,post_solve=post)
    frames=[]; done={}; total=int(DUR*FPS*SUB)
    for step in range(total):
        t[0]=step/(FPS*SUB)
        sp.step(1/(FPS*SUB))
        for k,b in enumerate(balls):
            if k not in done and b.position.y>finish: done[k]=t[0]
        if step%SUB==0:
            frames.append(dict(b=[(b.position.x,b.position.y,b.angle) for b in balls],p=[(p.position.x,p.position.y,p.angle) for p in paddles]))
    return dict(frames=frames,done=done,events=events,pegs=pegs,bumps=bumps,ramps=ramps,finish=finish,seed=seed)
def score(D):
    d=D['done']
    if len(d)<3: return None
    o=sorted(d,key=d.get); t1,t2=d[o[0]],d[o[1]]
    return o,t1,t2
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def cam_y(D,i):
    # weich dem Führenden folgen (größtes y), Führender bei 45 % der Höhe
    ys=[]
    for j in range(max(0,i-12),i+1):
        ys.append(max([y for x,y,a in D['frames'][j]['b'] if y<D['finish']+200] or [D['finish']+200]))
    target=sum(ys)/len(ys)-H*0.42
    return max(0,min(D['finish']+260-H*0.70,target))
def face(c,x,y,r,mood):
    c.set_source_rgba(0.08,0.08,0.12,1)
    ey=-r*0.12; ex=r*0.32; er=r*(0.16 if mood!='wow' else 0.22)
    for sx in (-1,1): c.arc(x+sx*ex,y+ey,er,0,6.3); c.fill()
    c.set_line_width(r*0.1)
    if mood=='win': c.arc(x,y+r*0.15,r*0.35,0.2,math.pi-0.2); c.stroke()
    else: c.arc(x,y+r*0.32,r*0.14,0,6.3); c.fill()
def render(D,i,path):
    fr=D['frames'][i]; t=i/FPS; cy=cam_y(D,i); done=D['done']
    order=sorted(done,key=done.get); win=order[0] if order else None; wt=done.get(win,99)
    rv=ease((t-wt-0.3)/0.6)
    scene,c=surf(); bg(c,(0.07,0.09,0.16),(0.02,0.03,0.06))
    c.save(); c.translate(0,-cy)
    # Bahn
    for a,b in D['ramps']:
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.set_source_rgba(0.55,0.4,0.25,1); c.set_line_width(22); c.move_to(*a); c.line_to(*b); c.stroke()
        c.set_source_rgba(0.82,0.63,0.4,1); c.set_line_width(10); c.move_to(a[0],a[1]-4); c.line_to(b[0],b[1]-4); c.stroke()
    c.set_source_rgba(0.6,0.65,0.8,0.5); c.set_line_width(10)
    for x in (20,1060): c.move_to(x,0); c.line_to(x,D['finish']+300); c.stroke()
    for x,y in D['pegs']: c.set_source_rgba(0.85,0.9,1,1); c.arc(x,y,9,0,6.3); c.fill()
    for x,y in D['bumps']: c.set_source_rgba(1,0.85,0.4,1); c.arc(x,y,9,0,6.3); c.fill()
    for (x,y,a) in fr['p']:
        c.save(); c.translate(x,y); c.rotate(a); c.set_source_rgba(0.75,0.8,0.95,1); c.set_line_width(20); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(-85,0); c.line_to(85,0); c.stroke(); c.restore()
        c.set_source_rgba(0.3,0.33,0.45,1); c.arc(x,y,10,0,6.3); c.fill()
    # Ziel
    fy=D['finish']
    for k in range(36):
        for j in range(2):
            if (k+j)%2==0: c.set_source_rgba(1,1,1,0.9); c.rectangle(20+k*30,fy+j*24,30,24); c.fill()
    # Bälle
    for k,(x,y,a) in enumerate(fr['b']):
        nm,col=CAST[k]
        if i>2:
            px,py,_=D['frames'][i-2]['b'][k]
            for s in (1,2,3):
                c.set_source_rgba(*col,0.12); c.arc(x+(px-x)*s*0.4,y+(py-y)*s*0.4,R*0.9,0,6.3); c.fill()
        ball(c,x,y,R,col)
        mood='win' if (rv>0 and k==win) else ('wow' if k in done else 'n')
        face(c,x,y,R,mood)
    c.restore()
    ov,o=overlay()
    a=1-rv
    if a>0:
        text(o,"WHO WINS",W/2,230,96,(1,1,1,a)); text(o,"THE CUP?",W/2,340,96,(1,1,1,a))
    # Stand-Leiste unten (Platz = Fortschritt)
    prog=[]
    for k,(x,y,_) in enumerate(fr['b']):
        prog.append((-(done[k]) if k in done else -100-(1e4-y),k))
    prog=sorted(range(6),key=lambda k:(done[k] if k in done else 1e3- fr['b'][k][1]/1e3))
    pill(o,40,1395,1000,80,40,(0,0,0,0.55))
    xx=70
    for pos,k in enumerate(prog):
        nm,col=CAST[k]; s=f"{pos+1}.{nm}"
        text(o,s,xx,1448,30,(*col,1),anchor='l',shadow=False)
        o.select_font_face(FONT,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); o.set_font_size(30); xx+=o.text_extents(s).x_advance+24
    if rv>0:
        nm,col=CAST[win]
        o.set_source_rgba(0,0,0,0.55*rv); o.rectangle(0,0,W,H); o.fill()
        ball(o,W/2,800,150*rv+1,col); face(o,W/2,800,150*rv+1,'win')
        text(o,f"{nm} WINS!",W/2,1100,110,(*col,rv))
        text(o,"Who was your pick? 👇".replace(' 👇',''),W/2,1220,50,(1,1,1,rv))
        rnd=random.Random(3)
        for q in range(80):
            cx=rnd.uniform(0,W); cyy=(rnd.uniform(-200,H)+(t-wt)*rnd.uniform(200,500))%H
            pc=CAST[rnd.randrange(6)][1]; o.set_source_rgba(*pc,0.9*rv); o.rectangle(cx,cyy,10,16); o.fill()
    finalize(scene,ov,path,radius=10,strength=0.45)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    woods=[lp(A.sfx('impact/wood',k=k)[:int(0.3*SR)],0.12) for k in range(3)]
    clicks=[lp(A.sfx('ui/click',k=k)[:int(0.08*SR)],0.2) for k in range(2)]
    def pitch(x,f):
        idx=np.arange(0,len(x)-1,f); return np.interp(idx,np.arange(len(x)),x)
    rng=random.Random(2); last={}
    for (te,ct,imp) in sorted(D['events']):
        if te>=DUR: continue
        b=round(te*40)
        if last.get(b,0)>=2: continue
        last[b]=last.get(b,0)+1
        src=rng.choice(clicks) if ct in (1,3) else rng.choice(woods)
        A.place(buf,pitch(src,rng.uniform(0.8,1.2)),te,min(1,imp/1500)*0.06)
    d=D['done']
    if d:
        w=min(d,key=d.get); A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),d[w],0.15)
        cheer=lp(A.sfx('crowd/cheer',k=0)[:int(3*SR)],0.08); env=np.linspace(1,0,len(cheer)); A.place(buf,cheer*env,d[w]+0.2,0.05)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/murmel_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='scan':
        for s in range(int(sys.argv[2]),int(sys.argv[3])):
            D=simulate(s); r=score(D)
            if r: o,t1,t2=r; print(s,'winner',CAST[o[0]][0],'t1',round(t1,2),'gap',round(t2-t1,2),'finished',len(D['done']))
            else: print(s,'finished',len(D['done']))
    elif cmd=='sim':
        D=simulate(int(sys.argv[2])); pickle.dump(D,open('/tmp/murmel.pkl','wb')); print(score(D), {CAST[k][0]:round(v,2) for k,v in D['done'].items()})
    elif cmd=='still':
        D=pickle.load(open('/tmp/murmel.pkl','rb'))
        for s in sys.argv[2:]: render(D,min(len(D['frames'])-1,int(float(s)*FPS)),f'/tmp/mstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/murmel.pkl','rb')); os.makedirs('/tmp/mf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(len(D['frames']),int(sys.argv[3]))): render(D,i,f'/tmp/mf/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/murmel.pkl','rb')); audio(D,'/tmp/murmel_audio.wav')
