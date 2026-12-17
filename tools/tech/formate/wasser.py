"""Wasser-Rätsel 'WHICH GLASS FILLS FIRST?' – Format 5 der Tech-Rotation.
Hydraulik als Zeitschritt-Simulation: Glas füllt sich, ab Höhe eines Abflusses fließt Wasser (max. Rohrkapazität)
durch das Rohr (Laufzeit = Länge / Geschwindigkeit) ins nächste Glas. Verstopfte Rohre (rotes X) lassen nichts durch.
  python3 wasser.py sim | still t… | frames a b | audio      (Dateien in /tmp/wasser*)
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
FPS=30; DUR=18.5; START=0.25; RATE=0.17; PIPE_CAP=0.6; SPEED=700.0
GW,GH=150,170
# Gläser: id -> (x_mitte, y_oben)
G={1:(540,640),2:(300,920),3:(780,920),4:(170,1220),5:(540,1220),6:(910,1220)}
# Abflüsse: (von, Höhe 0..1, Seite, nach, Rohrpunkte, verstopft)
def side(g,h,s): x,y=G[g]; return (x+s*GW/2, y+GH*(1-h))
PIPES=[
 (1,0.55,-1,2,[side(1,0.55,-1),(300,side(1,0.55,-1)[1]),(300,900)],True),
 (1,0.72,+1,3,[side(1,0.72,+1),(780,side(1,0.72,+1)[1]),(780,900)],False),
 (3,0.30,-1,5,[side(3,0.30,-1),(560,side(3,0.30,-1)[1]),(560,1200)],False),
 (3,0.80,+1,6,[side(3,0.80,+1),(930,side(3,0.80,+1)[1]),(930,1200)],False),
 (2,0.40,-1,4,[side(2,0.40,-1),(170,side(2,0.40,-1)[1]),(170,1200)],False),
]
def plen(pts): return sum(math.dist(pts[i],pts[i+1]) for i in range(len(pts)-1))
def simulate():
    dt=1/(FPS*4); lv={g:0.0 for g in G}; front=[0.0]*len(PIPES); inq=[[] for _ in PIPES]
    frames=[]; full_t=None; winner=None; t=-1.0
    flowing_hist=[]
    steps=int((DUR+1.0)*FPS*4)
    for k in range(steps):
        t=k*dt-1.0
        inflow={g:0.0 for g in G}
        if t>=START: inflow[1]+=RATE
        out=[0.0]*len(PIPES)
        for i,(a,h,s,b,pts,blk) in enumerate(PIPES):
            if blk: continue
            if lv[a]>=h-1e-6: out[i]=PIPE_CAP
        # Abfluss nicht größer als das, was ankommt + über der Kante steht
        for g in G:
            idx=[i for i,p in enumerate(PIPES) if p[0]==g and out[i]>0]
            if idx:
                lowest=min(PIPES[i][1] for i in idx); idx=[i for i in idx if PIPES[i][1]<=lowest+1e-9]
                for i,p in enumerate(PIPES):
                    if p[0]==g and i not in idx: out[i]=0
                avail=inflow[g]+max(0,(lv[g]-lowest))/dt
                tot=min(PIPE_CAP*len(idx),avail)
                for i in idx: out[i]=tot/len(idx)
        L=[plen(p[4]) for p in PIPES]
        for i,(a,h,s,b,pts,blk) in enumerate(PIPES):
            if out[i]>0: front[i]=min(1.0,front[i]+SPEED*dt/L[i])
            # Wasser kommt nach Laufzeit an
            inq[i].append(out[i])
            delay=int((L[i]/SPEED)/dt)
            arr=inq[i][-delay-1] if len(inq[i])>delay else 0.0
            inflow[b]+=arr
        for g in G:
            o=sum(out[i] for i,p in enumerate(PIPES) if p[0]==g)
            lv[g]=min(1.0,max(0.0,lv[g]+(inflow[g]-o)*dt))
            if lv[g]>=1.0 and full_t is None: full_t=t; winner=g
        if t>=0 and k%4==0:
            arriving={b for i,(a,h,s,b,pts,blk) in enumerate(PIPES) if (inq[i][-int((L[i]/SPEED)/dt)-1] if len(inq[i])>int((L[i]/SPEED)/dt) else 0)>0}
            frames.append(dict(t=t,lv=dict(lv),front=list(front),out=list(out),arriving=sorted(arriving),tap=t>=START))
    return dict(frames=frames[:int(DUR*FPS)],full_t=full_t,winner=winner)
WATER=(0.15,0.55,0.95)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def draw_glass(c,g,lev,t,hl=0):
    x,y=G[g]; w,h=GW,GH
    if hl>0:
        c.set_source_rgba(1,0.85,0.25,0.35*hl); pill(c,x-w/2-22,y-22,w+44,h+44,26,(1,0.85,0.25,0.25*hl))
    if lev>0.003:
        top=y+h*(1-lev)
        c.move_to(x-w/2+6,top)
        for k in range(25):
            xx=x-w/2+6+k*(w-12)/24; c.line_to(xx,top+2.5*math.sin(k*0.8+t*7+g))
        c.line_to(x+w/2-6,y+h-6); c.line_to(x-w/2+6,y+h-6); c.close_path()
        gr=cairo.LinearGradient(0,top,0,y+h); gr.add_color_stop_rgba(0,0.35,0.72,1,0.95); gr.add_color_stop_rgba(1,0.05,0.35,0.8,0.95)
        c.set_source(gr); c.fill()
        rnd=random.Random(g)
        for k in range(7):
            bx=x-w/2+18+rnd.random()*(w-36); speed=20+rnd.random()*30
            span=max(1,h*lev-14); by=y+h-10-((t*speed+rnd.random()*200)%span)
            c.set_source_rgba(1,1,1,0.55); c.arc(bx,by,rnd.uniform(2,4.5),0,6.3); c.fill()
    c.set_line_width(7); c.set_source_rgba(0.2,0.25,0.35,1)
    c.move_to(x-w/2,y); c.line_to(x-w/2,y+h); c.line_to(x+w/2,y+h); c.line_to(x+w/2,y); c.stroke()
    c.set_source_rgba(1,1,1,0.5); c.set_line_width(6); c.move_to(x-w/2+16,y+20); c.line_to(x-w/2+16,y+h-30); c.stroke()
    col=(1,0.8,0.2,1) if hl>0.5 else (0.2,0.25,0.35,1)
    pill(c,x-28,y+h+16,56,56,28,col)
    text(c,str(g),x,y+h+58,36,(1,1,1,1) if hl<=0.5 else (0.1,0.1,0.1,1),shadow=False)
def path_until(pts,frac):
    L=[math.dist(pts[i],pts[i+1]) for i in range(len(pts)-1)]; tot=sum(L)*frac; out=[pts[0]]
    for i in range(len(L)):
        if tot<=0: break
        f=min(1,tot/L[i]); out.append((pts[i][0]+(pts[i+1][0]-pts[i][0])*f, pts[i][1]+(pts[i+1][1]-pts[i][1])*f)); tot-=L[i]
    return out
def draw_pipe(c,pts,front,blocked,flow,t):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_source_rgba(0.2,0.25,0.35,1); c.set_line_width(26); c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
    c.set_source_rgba(0.95,0.97,1,1); c.set_line_width(14); c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
    if front>0:
        q=path_until(pts,front); c.set_source_rgba(*WATER,1); c.set_line_width(14); c.move_to(*q[0]); [c.line_to(*p) for p in q[1:]]; c.stroke()
        if flow>0:   # fließende Lichtpunkte zeigen die Richtung
            c.set_dash([6,22],-t*120); c.set_source_rgba(0.75,0.9,1,0.9); c.set_line_width(5)
            c.move_to(*q[0]); [c.line_to(*p) for p in q[1:]]; c.stroke(); c.set_dash([])
    if blocked:
        mx=(pts[1][0]+pts[2][0])/2; my=(pts[1][1]+pts[2][1])/2
        c.set_source_rgba(0.9,0.15,0.2,1); c.arc(mx,my,22,0,6.3); c.fill()
        c.set_source_rgba(1,1,1,1); c.set_line_width(6); c.move_to(mx-10,my-10); c.line_to(mx+10,my+10); c.move_to(mx+10,my-10); c.line_to(mx-10,my+10); c.stroke()
def render(D,i,path):
    fr=D['frames'][i]; t=fr['t']; wt=D['full_t']; win=D['winner']
    rv=ease((t-wt-0.2)/0.6) if wt is not None else 0
    scene,c=surf(); bg(c,(0.93,0.96,1.0),(0.78,0.86,0.95))
    for k,(a,h,s,b,pts,blk) in enumerate(PIPES): draw_pipe(c,pts,fr['front'][k],blk,fr['out'][k],t)
    # Strahl vom Hahn
    pill(c,470,505,160,40,14,(0.55,0.6,0.7,1)); c.set_source_rgba(0.55,0.6,0.7,1); c.rectangle(520,540,40,40); c.fill()
    if fr['tap']:
        ytop=G[1][1]+GH*(1-fr['lv'][1])
        c.set_source_rgba(*WATER,0.9); c.rectangle(530+1.5*math.sin(t*20),580,20,ytop-580); c.fill()
    for g in G: draw_glass(c,g,fr['lv'][g],t,hl=rv if g==win else 0)
    ov,o=overlay()
    a=1-rv
    if a>0:
        text(o,"WHICH GLASS",W/2,250,96,(0.08,0.1,0.18,a),shadow=False); text(o,"FILLS FIRST?",W/2,360,96,(0.08,0.1,0.18,a),shadow=False)
    if rv>0:
        text(o,f"GLASS {win}",W/2,250,110,(0.1,0.4,0.85,rv),shadow=False); text(o,"WINS!",W/2,370,110,(0.08,0.1,0.18,rv),shadow=False)
        text(o,"Did you guess right?",W/2,1540,52,(0.08,0.1,0.18,rv),shadow=False)
    finalize(scene,ov,path,glow=False)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    rain=A.sfx('ambience/rain',k=0)
    def lp(x,a):   # einfacher Tiefpass (1. Ordnung), zweimal = weicher
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    bed=lp(rain[:int(4*SR)],0.06)
    bed=np.tile(bed,int(n/len(bed))+2)[:n]
    # Lautstärke folgt der Zahl der aktiven Wasserstrahlen
    env=np.zeros(n)
    for fr in D['frames']:
        s=int(fr['t']*SR); e=min(n,s+int(SR/FPS))
        k=(1 if fr['tap'] else 0)+sum(1 for x in fr['out'] if x>0)
        env[s:e]=min(1,0.35+0.2*k) if k else 0
    env=np.convolve(env,np.ones(int(0.25*SR))/int(0.25*SR),'same')
    buf+=bed/ (np.abs(bed).max()+1e-9)*env*0.25
    pops=[A.sfx('ui/pop',k=k) for k in range(2)]
    # weicher Plopp, wenn Wasser zum ersten Mal in einem Glas ankommt
    seen=set()
    for fr in D['frames']:
        for g in fr['arriving']:
            if g not in seen: seen.add(g); A.place(buf,lp(pops[g%2],0.2),fr['t'],0.15)
    if D['full_t'] is not None:
        A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),D['full_t']+0.2,0.2)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/wasser_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='sim':
        D=simulate(); pickle.dump(D,open('/tmp/wasser.pkl','wb')); print('winner',D['winner'],'at',round(D['full_t'],2) if D['full_t'] else None,'frames',len(D['frames']))
        print({g:round(v,2) for g,v in D['frames'][-1]['lv'].items()})
    elif cmd=='still':
        D=pickle.load(open('/tmp/wasser.pkl','rb'))
        for s in sys.argv[2:]: render(D,min(len(D['frames'])-1,int(float(s)*FPS)),f'/tmp/wstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/wasser.pkl','rb')); os.makedirs('/tmp/wf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(len(D['frames']),int(sys.argv[3]))): render(D,i,f'/tmp/wf/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/wasser.pkl','rb')); audio(D,'/tmp/wasser_audio.wav')
