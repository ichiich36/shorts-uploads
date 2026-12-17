from common import *
import pymunk, sys
random.seed(4)
sp=pymunk.Space(); sp.gravity=(0,1200); sp.iterations=30
G=1450
g=pymunk.Segment(sp.static_body,(-500,G),(1600,G),5); g.friction=0.9; sp.add(g)
blocks=[]
mats={'wood':((0.78,0.55,0.32),0.8),'glass':((0.55,0.85,1.0),0.4),'stone':((0.62,0.62,0.66),2.5)}
bw,bh=90,36
cx=620
for row in range(16):
    mat=['wood','glass','stone'][(row//3)%3] if row<15 else 'glass'
    n=4 if row%2==0 else 3
    for k in range(n):
        x=cx+(k-(n-1)/2)*bw
        m=mats[mat][1]
        b=pymunk.Body(m,pymunk.moment_for_box(m,(bw-2,bh))); b.position=(x,G-bh/2-row*bh)
        s=pymunk.Poly.create_box(b,(bw-2,bh),1); s.friction=0.7; s.elasticity=0.05
        sp.add(b,s); blocks.append((b,mat))
# Abrissbirne an Seil (Pendel)
piv=(cx-120,300)
ball=pymunk.Body(40,pymunk.moment_for_circle(40,0,70)); 
L=900; a0=math.radians(-75)
ball.position=(piv[0]+L*math.sin(a0), piv[1]+L*math.cos(a0))
bs=pymunk.Circle(ball,70); bs.friction=0.5; sp.add(ball,bs)
j=pymunk.PinJoint(sp.static_body,ball,piv,(0,0)); sp.add(j)
T=float(sys.argv[1]) if len(sys.argv)>1 else 1.6
for i in range(int(240*T)): sp.step(1/240)
scene,c=surf(); bg(c,(0.16,0.2,0.3),(0.05,0.06,0.09))
c.set_source_rgba(0.12,0.12,0.15,1); c.rectangle(0,G,W,H-G); c.fill()
c.set_source_rgba(1,1,1,0.15); c.rectangle(0,G,W,3); c.fill()
# Seil
c.set_source_rgba(0.75,0.75,0.8,1); c.set_line_width(6); c.move_to(*piv); c.line_to(*ball.position); c.stroke()
for b,mat in blocks:
    col=mats[mat][0]
    c.save(); c.translate(*b.position); c.rotate(b.angle)
    a=0.55 if mat=='glass' else 1
    c.rectangle(-bw/2+1,-bh/2,bw-2,bh); c.set_source_rgba(*col,a); c.fill_preserve()
    c.set_source_rgba(0,0,0,0.35); c.set_line_width(2); c.stroke()
    if mat=='wood':
        c.set_source_rgba(0.5,0.32,0.15,0.5); c.set_line_width(1.5)
        for yy in (-8,2,10): c.move_to(-bw/2+6,yy); c.line_to(bw/2-6,yy+random.uniform(-2,2)); c.stroke()
    if mat=='glass':
        c.set_source_rgba(1,1,1,0.6); c.set_line_width(3); c.move_to(-bw/2+8,-bh/2+6); c.line_to(-bw/2+28,-bh/2+6); c.stroke()
    c.restore()
x,y=ball.position
ball_col=(0.25,0.25,0.28)
ball_fn=ball
from common import ball as drawball
drawball(c,x,y,70,ball_col)
# Splitter/Staub
for k in range(60):
    aa=random.uniform(-1.2,1.2); rr=random.uniform(40,220)
    px,py=x+70+rr*math.cos(aa), y+rr*math.sin(aa)*0.8
    c.set_source_rgba(0.7,0.9,1,random.uniform(0.3,0.9)) if k%2 else c.set_source_rgba(0.85,0.7,0.5,0.6)
    c.move_to(px,py); c.line_to(px+random.uniform(-10,10),py+random.uniform(-10,10)); c.line_to(px+random.uniform(-8,8),py+8); c.close_path(); c.fill()
ov,o=overlay()
header(o,4,"TURM-ABRISS","HOW MANY HITS\nTO FALL?")
pill(o,W/2-110,480,220,70,35,(1,0.85,0.2,1)); text(o,"HIT 1",W/2,532,46,(0.1,0.1,0.1,1),shadow=False)
footer(o,["Turm aus Holz, Glas und Stein – jedes Material bricht anders",
          "Abrissbirne, Kanonenkugel, Meteor … pro Folge neu",
          "Sound: Holz knackt, Glas klirrt, Stein poltert (echte Samples)",
          "Zuschauer schätzen die Treffer – Zähler läuft mit"],y0=1620)
finalize(scene,ov,"out/04_turm.jpg",radius=12,strength=0.5)
