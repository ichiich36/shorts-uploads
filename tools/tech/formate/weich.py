"""Weich-o-Meter '0% TO 100% SOFT' – Format 6 der Tech-Rotation.
Fünf gleiche Würfel als echte Feder-Gitter (pymunk), nur die Steifigkeit unterscheidet sich.
0 % = steif und spröde (Federn reißen → Splitter), 100 % = weich und plastisch (bleibt platt).
Eine Presse fährt langsam herunter, hält, fährt wieder hoch.
  python3 weich.py sim | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=17.0; SUB=16
G=1300                       # Boden
N=8; NY=12; SP=24; CUBE=(NY-1)*SP; WID=(N-1)*SP   # 8x12 Partikel, Block 168x264 px
PR=11                        # Partikel-Radius
CX=[120+210*i for i in range(5)]
COLS=['#ff6b9a','#ffb347','#7cf29c','#5ad1ff','#b388ff']
SOFT=[0,25,50,75,100]
K   =[60000,10000,4500,2200,1300]
DAMP=[60,30,14,8,6]
BREAK=[0.05,0.35,None,None,None]   # relative Dehnung, ab der eine Feder reißt
PLAST=[0,0,0,0.15,1.6]             # wie schnell die Ruhelänge der aktuellen Länge folgt (pro s)
PRESS_TOP=G-CUBE-420; PRESS_LOW=G-CUBE*0.45; PH=70
def press_y(t):
    if t<2.0: return PRESS_TOP
    if t<8.0: return PRESS_TOP+(PRESS_LOW-PRESS_TOP)*((t-2.0)/6.0)
    if t<9.5: return PRESS_LOW
    if t<12.0: u=(t-9.5)/2.5; return PRESS_LOW+(PRESS_TOP-PRESS_LOW)*(u*u*(3-2*u))
    return PRESS_TOP
def simulate():
    random.seed(3)
    sp=pymunk.Space(); sp.gravity=(0,1500); sp.iterations=20
    fl=pymunk.Segment(sp.static_body,(-200,G+PR),(W+200,G+PR),PR); fl.friction=0.9; sp.add(fl)
    for x in (-PR,W+PR):
        s=pymunk.Segment(sp.static_body,(x,0),(x,H),PR); s.friction=0.5; sp.add(s)
    press=pymunk.Body(body_type=pymunk.Body.KINEMATIC); press.position=(W/2,PRESS_TOP-PH/2)
    ps=pymunk.Poly.create_box(press,(W+400,PH)); ps.friction=0.6; sp.add(press,ps)
    cubes=[]
    for c in range(5):
        parts=[]
        for j in range(NY):
            for i in range(N):
                b=pymunk.Body(1,pymunk.moment_for_circle(1,0,PR)); b.position=(CX[c]-WID/2+i*SP,G-CUBE+j*SP)
                s=pymunk.Circle(b,PR); s.friction=0.7; sp.add(b,s); parts.append(b)
        springs={}
        def link(a,b):
            d=pymunk.DampedSpring(parts[a],parts[b],(0,0),(0,0),(parts[a].position-parts[b].position).length,K[c],DAMP[c]); sp.add(d); d.brk=random.uniform(0.6,2.2); springs[(a,b)]=d
        for j in range(NY):
            for i in range(N):
                p=j*N+i
                if i<N-1: link(p,p+1)
                if j<NY-1: link(p,p+N)
                if i<N-1 and j<NY-1: link(p,p+N+1); link(p+1,p+N)
        cubes.append(dict(parts=parts,springs=springs))
    dt=1/(FPS*SUB); frames=[]; events=[]; t=0.0
    steps=int(DUR*FPS*SUB)
    for step in range(steps):
        t=step*dt
        y=press_y(t); press.velocity=(0,(y-PH/2-press.position.y)/dt)
        sp.step(dt)
        if step%4==0:
            for c,cb in enumerate(cubes):
                br=BREAK[c]; pl=PLAST[c]
                if br is None and not pl: continue
                gone=[]
                for key,d in cb['springs'].items():
                    L=(d.a.position-d.b.position).length; e=(L-d.rest_length)/d.rest_length
                    if br is not None and abs(e)>br*d.brk: gone.append(key)
                    elif pl and abs(e)>0.2: d.rest_length+=(L-d.rest_length)*pl*dt*4
                for key in gone:
                    sp.remove(cb['springs'].pop(key)); events.append((t,'crack',c))
        if step%SUB==0:
            fr=[[(b.position.x,b.position.y) for b in cb['parts']] for cb in cubes]
            alive=[set(cb['springs'].keys()) for cb in cubes]
            frames.append((fr,alive,press_y(t)))
    return dict(frames=frames,events=events)
def cells(alive):
    out=[]
    for j in range(NY-1):
        for i in range(N-1):
            p=j*N+i
            if (p,p+1) in alive and (p,p+N) in alive and (p+1,p+N+1) in alive and (p+N,p+N+1) in alive: out.append((p,p+1,p+N+1,p+N))
    return out
def render(D,i,path):
    fr,alive,py=D['frames'][min(i,len(D['frames'])-1)]; t=i/FPS
    scene,c=surf(); bg(c,(0.13,0.11,0.17),(0.05,0.04,0.07))
    c.set_source_rgba(0.2,0.18,0.25,1); c.rectangle(0,G,W,H-G); c.fill()
    c.set_source_rgba(1,1,1,0.12); c.rectangle(0,G,W,3); c.fill()
    # Presse
    c.set_source_rgba(0.35,0.37,0.42,1)
    for x in (W*0.25,W*0.75): c.rectangle(x-26,-10,52,py-PH+10); c.fill()
    c.set_source_rgba(0.6,0.62,0.7,1)
    for x in (W*0.25,W*0.75): c.rectangle(x-16,-10,10,py-PH+10); c.fill()
    g=cairo.LinearGradient(0,py-PH,0,py); g.add_color_stop_rgb(0,0.72,0.75,0.82); g.add_color_stop_rgb(1,0.42,0.44,0.5)
    c.set_source(g); c.rectangle(20,py-PH,W-40,PH); c.fill()
    c.set_source_rgba(0.12,0.12,0.15,1); c.rectangle(20,py-6,W-40,6); c.fill()
    for k in range(5):
        pts=fr[k]; cc=hexc(COLS[k]); cl=cells(alive[k])
        # lose Splitter (Partikel ohne ganze Zelle)
        used=set(q for cell in cl for q in cell)
        c.set_source_rgba(*[v*0.85 for v in cc[:3]],1)
        for q,(x,y) in enumerate(pts):
            if q not in used: c.rectangle(x-9,y-9,18,18); c.fill()
        ys=[p[1] for p in pts]; y0,y1=min(ys),max(ys)
        for cell in cl:
            yy=sum(pts[q][1] for q in cell)/4; sh=0.75+0.35*(1-(yy-y0)/max(1,y1-y0))
            col=(min(1,cc[0]*sh),min(1,cc[1]*sh),min(1,cc[2]*sh),1)
            c.move_to(*pts[cell[0]]); [c.line_to(*pts[q]) for q in cell[1:]]; c.close_path()
            c.set_source_rgba(*col); c.set_line_width(2.5); c.fill_preserve(); c.stroke()
        # Außenkanten
        cnt={}
        for cell in cl:
            for a,b in zip(cell,cell[1:]+cell[:1]): e=(min(a,b),max(a,b)); cnt[e]=cnt.get(e,0)+1
        c.set_source_rgba(1,1,1,0.35); c.set_line_width(3)
        for (a,b),n in cnt.items():
            if n==1: c.move_to(*pts[a]); c.line_to(*pts[b]); c.stroke()
    ov,o=overlay()
    for k in range(5):
        cc=hexc(COLS[k])
        text(o,f"{SOFT[k]}%",CX[k],G+95,56,(*cc[:3],1))
        text(o,"SOFT",CX[k],G+148,28,(1,1,1,0.65),shadow=False)
    text(o,"0% TO 100%",W/2,260,104,(1,1,1,1)); text(o,"SOFT",W/2,380,104,(1,1,1,1))
    if t<2.0:
        a=1-ease((t-1.5)/0.5); text(o,"Same cube. Same press.",W/2,1650,46,(1,1,1,0.8*a),shadow=False)
    if t>12.8:
        a=ease((t-12.8)/0.6); text(o,"Which one surprised you? 👇".replace(" 👇",""),W/2,1650,50,(1,1,1,0.9*a),shadow=False)
    finalize(scene,ov,path,radius=12,strength=0.45)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    rng=np.random.default_rng(2)
    # leises Hydraulik-Brummen, solange die Presse fährt
    hum=lp(rng.normal(0,1,n),0.004); env=np.zeros(n); tt=np.arange(n)/SR
    env+=((tt>2)&(tt<8))*1.0+((tt>9.5)&(tt<12))*0.8
    env=lp(env,0.0005); buf+=hum/np.abs(hum).max()*env*0.05
    cr=[lp(A.sfx('rocks',k=k)[:int(0.25*SR)],0.18) for k in range(3)]
    last=-1
    for te,kind,c in sorted(D['events']):
        if te-last<0.07: continue
        last=te; A.place(buf,cr[int(te*100)%3],te,0.12 if c==0 else 0.07)
    # weiches Platschen, wenn die Presse die weichen Würfel trifft (Kontakt ≈ Oberkante)
    sq=lp(A.sfx('water',k=1)[:int(0.5*SR)],0.05)
    tc=2.0+6.0*((G-CUBE)-PRESS_TOP)/(PRESS_LOW-PRESS_TOP)
    A.place(buf,sq,tc,0.06)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/weich_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='sim':
        D=simulate(); pickle.dump(D,open('/tmp/weich.pkl','wb'))
        print('cracks per cube',[sum(1 for e in D['events'] if e[2]==k) for k in range(5)])
        for tt in (1,7,9,13,16):
            fr=D['frames'][int(tt*FPS)][0]; print(tt,[int(max(p[1] for p in f)-min(p[1] for p in f)) for f in fr])
    elif cmd=='still':
        D=pickle.load(open('/tmp/weich.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/wstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/weich.pkl','rb')); os.makedirs('/tmp/wf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/wf/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/weich.pkl','rb')); audio(D,'/tmp/weich_audio.wav')
