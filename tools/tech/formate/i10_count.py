from common import *
import pymunk
random.seed(10)
sp=pymunk.Space(); sp.gravity=(0,1500); sp.iterations=20
# Glasboden-Brücke über Abgrund: Balken aus Segmenten an Gelenken (hängt durch)
cx=540; G=1180
L=[]
n=14; seg_w=50; x0=cx-n*seg_w/2
prev=sp.static_body; prev_anchor=(x0,G)
bodies=[]
for i in range(n):
    b=pymunk.Body(2,pymunk.moment_for_box(2,(seg_w,16))); b.position=(x0+seg_w*(i+0.5),G)
    s=pymunk.Poly.create_box(b,(seg_w,16)); s.friction=0.6; s.filter=pymunk.ShapeFilter(group=2); sp.add(b,s); bodies.append(b)
    j=pymunk.PivotJoint(prev,b,prev_anchor); j.max_force=6e5; sp.add(j)
    prev=b; prev_anchor=(x0+seg_w*(i+1),G)
j=pymunk.PivotJoint(prev,sp.static_body,prev_anchor); sp.add(j)
# Seitenwände (Glasbehälter auf der Brücke): Trichter darüber
def seg(a,b,r=6):
    s=pymunk.Segment(sp.static_body,a,b,r); s.friction=0.4; sp.add(s)
seg((x0-10,G-560),(x0-10,G-10)); seg((x0+n*seg_w+10,G-560),(x0+n*seg_w+10,G-10))
balls=[]
pal=[hexc(h) for h in ['#ffd166','#ef476f','#06d6a0','#4cc9f0','#c77dff','#ff9f1c']]
for step in range(240*7):
    if (step%2==0 and len(balls)<540) or (step>240*6 and step%12==0 and len(balls)<560):
        r=random.uniform(11,15)
        b=pymunk.Body(0.6,pymunk.moment_for_circle(0.6,0,r)); b.position=(cx+random.uniform(-200,200),G-700)
        s=pymunk.Circle(b,r); s.friction=0.4; s.elasticity=0.1; sp.add(b,s); balls.append((b,r,random.choice(pal)))
    sp.step(1/240)
scene,c=surf(); bg(c,(0.07,0.08,0.14),(0.02,0.02,0.04))
# Abgrund-Kanten
c.set_source_rgba(0.22,0.24,0.32,1); c.rectangle(0,G-8,x0-10,H); c.fill(); c.rectangle(x0+n*seg_w+10,G-8,W,H); c.fill()
c.set_source_rgba(0.45,0.5,0.65,1); c.rectangle(0,G-8,x0-10,6); c.fill(); c.rectangle(x0+n*seg_w+10,G-8,W,6); c.fill()
# Glaswände
c.set_source_rgba(0.7,0.9,1,0.5); c.set_line_width(10)
for xx in (x0-10,x0+n*seg_w+10): c.move_to(xx,G-560); c.line_to(xx,G-10); c.stroke()
for b,r,col in balls:
    x,y=b.position
    if y<H: ball(c,x,y,r,col)
# Glasboden-Segmente + Risse
pts=[(x0,G)]+[tuple(bb.local_to_world((seg_w/2,0))) for bb in bodies]
c.set_source_rgba(0.6,0.9,1,0.9); c.set_line_width(16); c.set_line_cap(cairo.LINE_CAP_ROUND)
c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
mid=pts[len(pts)//2]
c.set_source_rgba(1,1,1,0.9); c.set_line_width(3)
for k in range(7):
    a=random.uniform(0,2*math.pi); x,y=mid; c.move_to(x,y)
    for s in range(4):
        x+=math.cos(a)*random.uniform(15,30); y+=math.sin(a)*random.uniform(6,14); a+=random.uniform(-0.6,0.6); c.line_to(x,y)
    c.stroke()
sag=max(p[1] for p in pts)-G
print('balls',len(balls),'sag',sag)
ov,o=overlay()
header(o,10,"BIS ES BRICHT","HOW MANY BALLS\nUNTIL IT BREAKS?")
pill(o,W/2-210,1330,420,100,50,(1,1,1,0.95)); text(o,"BALLS: 562",W/2,1400,58,(0.1,0.1,0.15,1),shadow=False)
footer(o,["Glasboden, Brücke, Waage, Ballon … wird immer voller",
          "Zähler rast hoch, Boden biegt sich, erste Risse",
          "Sound: Prasseln, Knarzen, Knacken – dann der große Bruch",
          "Zuschauer schätzen die Zahl in den Kommentaren"],y0=1600)
finalize(scene,ov,"out/10_bruch.jpg",radius=10,strength=0.5)
