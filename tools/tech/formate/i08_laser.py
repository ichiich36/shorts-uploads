from common import *
import numpy as np
random.seed(8)
scene,c=surf(); bg(c,(0.05,0.02,0.08),(0.01,0.0,0.02))
BX0,BY0,BX1,BY1=70,500,1010,1460
# Gitterpunkte
for x in range(BX0,BX1+1,60):
    for y in range(BY0,BY1+1,60):
        c.set_source_rgba(1,1,1,0.07); c.arc(x,y,2,0,6.3); c.fill()
corners=[(300,560),(300,980),(720,980),(720,1330),(900,1330)]
route=[(110,560)]+corners+[(900,1130)]
mirrors=[]
for i,cn in enumerate(corners):
    a=np.array(route[i],float); b=np.array(cn,float); n2=np.array(route[i+2],float)
    din=(b-a)/np.linalg.norm(b-a); dout=(n2-b)/np.linalg.norm(n2-b)
    nrm=dout-din; nrm/=np.linalg.norm(nrm); ang=math.atan2(nrm[1],nrm[0])+math.pi/2
    mirrors.append((cn,55,ang))
mirrors+= [((520,700),55,math.radians(-30)),((180,1250),55,math.radians(10)),((520,1180),55,math.radians(60))]
gems=[((900,600),'#ff4d6d','A'),((520,840),'#ffd166','B'),((900,1130),'#06d6a0','C'),((240,1400),'#4cc9f0','D')]
def seg_of(m):
    (x,y),L,a=m; return np.array([x-L*math.cos(a),y-L*math.sin(a)]),np.array([x+L*math.cos(a),y+L*math.sin(a)])
def trace(p,d,maxb=12):
    pts=[p.copy()]; hitgem=None
    for _ in range(maxb):
        best=(1e9,None,None)
        for m in mirrors:
            a,b=seg_of(m); e=b-a
            M=np.array([d,-e]).T
            if abs(np.linalg.det(M))<1e-9: continue
            t,u=np.linalg.solve(M,a-p)
            if t>1e-3 and 0<=u<=1 and t<best[0]: best=(t,'m',(a,b))
        for g in gems:
            q=np.array(g[0]); f=p-q; B=np.dot(f,d); C=np.dot(f,f)-38**2; disc=B*B-C
            if disc>0:
                t=-B-math.sqrt(disc)
                if t>1e-3 and t<best[0]: best=(t,'g',g)
        # Wände
        for t in [(BX0-p[0])/d[0] if d[0] else -1,(BX1-p[0])/d[0] if d[0] else -1,(BY0-p[1])/d[1] if d[1] else -1,(BY1-p[1])/d[1] if d[1] else -1]:
            if t>1e-3 and t<best[0]: best=(t,'w',None)
        t,kind,obj=best; p=p+d*t; pts.append(p.copy())
        if kind=='m':
            a,b=obj; e=(b-a)/np.linalg.norm(b-a); n=np.array([-e[1],e[0]]); d=d-2*np.dot(d,n)*n
        else:
            if kind=='g': hitgem=obj
            break
    return pts,hitgem
start=np.array([BX0+10.0,560.0]); d=np.array([1.0,0.0])
pts,hit=trace(start,d)
# Strahl
for w,a in [(22,0.15),(12,0.35),(5,1)]:
    c.set_source_rgba(1,0.2,0.35,a) if w>5 else c.set_source_rgba(1,0.85,0.9,1)
    c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(*pts[0]); [c.line_to(*q) for q in pts[1:]]; c.stroke()
# Spiegel
for m in mirrors:
    a,b=seg_of(m)
    c.set_source_rgba(0.75,0.8,1,1); c.set_line_width(10); c.move_to(*a); c.line_to(*b); c.stroke()
    c.set_source_rgba(0.3,0.3,0.45,1); c.arc(*m[0],9,0,6.3); c.fill()
    # Dreh-Pfeil
    c.set_source_rgba(1,1,1,0.35); c.set_line_width(3); c.arc(*m[0],80,-0.6,0.6); c.stroke()
# Laser-Quelle
pill(c,BX0-40,530,90,60,14,(0.35,0.35,0.5,1)); c.set_source_rgba(1,0.3,0.4,1); c.arc(BX0+45,560,9,0,6.3); c.fill()
for (x,y),col,lab in gems:
    cc=hexc(col); lit = hit is not None and hit[2]==lab
    c.move_to(x,y-42); c.line_to(x+36,y-10); c.line_to(x+22,y+38); c.line_to(x-22,y+38); c.line_to(x-36,y-10); c.close_path()
    c.set_source_rgba(*cc[:3],1 if lit else 0.35); c.fill_preserve(); c.set_source_rgba(1,1,1,0.8 if lit else 0.3); c.set_line_width(3); c.stroke()
    text(c,lab,x-80 if lab=='C' else x,y+92 if lab!='C' else y+14,40,(*cc[:3],1),shadow=False)
c.set_source_rgba(0.6,0.4,1,0.6); c.set_line_width(4); c.rectangle(BX0,BY0,BX1-BX0,BY1-BY0); c.stroke()
print('hit',hit and hit[2])
ov,o=overlay()
header(o,8,"LASER-LABYRINTH","WHICH GEM\nLIGHTS UP?")
footer(o,["Laser wird von drehenden Spiegeln gelenkt (echte Reflexion)",
          "Zuschauer raten A, B, C oder D, dann dreht sich alles",
          "Sound: Summen, Ping am Spiegel, Glas-Klang am Ziel",
          "Spannung: Strahl streift knapp am falschen Edelstein vorbei"],y0=1620)
finalize(scene,ov,"out/08_laser.jpg",radius=14,strength=0.8)
