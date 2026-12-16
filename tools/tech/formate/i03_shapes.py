from common import *
import pymunk
random.seed(2)
sp=pymunk.Space(); sp.gravity=(0,900)
ramps=[((70,500),(900,690)),((1010,770),(180,960)),((70,1040),(900,1230)),((1010,1250),(180,1420))]
def seg(a,b,r=6):
    s=pymunk.Segment(sp.static_body,a,b,r); s.friction=0.9; s.elasticity=0.2; sp.add(s)
for a,b in ramps: seg(a,b)
seg((60,450),(60,1450)); seg((1020,450),(1020,1450)); seg((60,1450),(1020,1450))
# Hubbel auf den Rampen
bumps=[(480,592),(600,868),(420,1124),(700,1312)]
for x,y in bumps:
    s=pymunk.Circle(sp.static_body,7,(x,y-12)); s.friction=0.9; sp.add(s)
def poly(n,r,rot=0,sx=1,sy=1):
    return [(sx*r*math.cos(rot+2*math.pi*k/n),sy*r*math.sin(rot+2*math.pi*k/n)) for k in range(n)]
shapes=[('CIRCLE',None,'#ffd166'),('SQUARE',poly(4,40,math.pi/4),'#ef476f'),('TRIANGLE',poly(3,46,-math.pi/2),'#06d6a0'),
        ('HEXAGON',poly(6,40),'#4cc9f0'),('EGG',poly(16,36,0,1.25,0.9),'#c77dff'),('PENTAGON',poly(5,40,-math.pi/2),'#ff9f1c')]
bodies=[]
for i,(nm,pts,col) in enumerate(shapes):
    if pts is None:
        b=pymunk.Body(1,pymunk.moment_for_circle(1,0,36)); s=pymunk.Circle(b,36)
    else:
        b=pymunk.Body(1,pymunk.moment_for_poly(1,pts)); s=pymunk.Poly(b,pts)
    b.position=(120+i*20,440+i*2); s.friction=0.8; s.elasticity=0.25; s.filter=pymunk.ShapeFilter(group=1); sp.add(b,s); bodies.append((nm,b,s,col,pts))
import sys
T=float(sys.argv[1]) if len(sys.argv)>1 else 3.0
for step in range(int(240*T)): sp.step(1/240)
scene,c=surf(); bg(c,(0.98,0.95,0.88),(0.93,0.86,0.75))
# Rampen als Holzbalken
for a,b in ramps:
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(0.45,0.3,0.18,1); c.set_line_width(22); c.move_to(*a); c.line_to(*b); c.stroke()
    c.set_source_rgba(0.65,0.47,0.3,1); c.set_line_width(12); c.move_to(*a); c.line_to(*b); c.stroke()
for x,y in bumps:
    c.set_source_rgba(0.4,0.27,0.16,1); c.arc(x,y-12,7,0,6.3); c.fill()
# Ziel
c.set_source_rgba(0.1,0.1,0.1,1)
for k in range(12):
    for j in range(2):
        if (k+j)%2==0: c.rectangle(80+k*30,1410+j*20,30,20); c.fill()
for nm,b,s,col,pts in bodies:
    x,y=b.position; a=b.angle; cc=hexc(col)
    # Bewegungsspur
    vx,vy=b.velocity
    for k in range(1,6):
        c.set_source_rgba(*cc[:3],0.12)
        c.arc(x-vx*0.012*k,y-vy*0.012*k,30,0,6.3); c.fill()
    c.save(); c.translate(x,y); c.rotate(a)
    if pts is None: c.arc(0,0,36,0,6.3)
    else:
        c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path()
    c.set_source_rgba(*cc); c.fill_preserve(); c.set_source_rgba(0.1,0.1,0.15,1); c.set_line_width(5); c.stroke()
    # Gesicht
    c.set_source_rgba(0.1,0.1,0.15,1); c.arc(-11,-6,5,0,6.3); c.fill(); c.arc(11,-6,5,0,6.3); c.fill()
    c.set_line_width(4); c.arc(0,4,10,0.3,math.pi-0.3); c.stroke()
    c.restore()
ov,o=overlay()
text(o,"IDEE 3 · FORMEN-RENNEN",W/2,150,40,(0.85,0.25,0.2,1),shadow=False)
text(o,"WHICH SHAPE",W/2,250,92,(0.12,0.1,0.1,1),shadow=False); text(o,"WINS?",W/2,355,92,(0.12,0.1,0.1,1),shadow=False)
footer(o,["Kreis, Quadrat, Dreieck, Ei … rollen die gleiche Bahn",
          "Echte Physik: Ecken bremsen, Ei eiert, Dreieck kippt",
          "Sound: Holz-Poltern, jede Form klingt anders",
          "Zuschauer tippen vorher – Überraschungssieger!"],y0=1600)
finalize(scene,ov,"out/03_formen.jpg",glow=False)
