from common import *
import pymunk
random.seed(5)
sp=pymunk.Space(); sp.gravity=(0,1400)
X0,X1=90,990; TOP=560; BOT=1430
rows=13; pegs=[]
for r in range(rows):
    y=TOP+80+r*44; off=(r%2)*33
    for k in range(-1,15):
        x=X0+off+k*66
        if X0+10<x<X1-10:
            s=pymunk.Circle(sp.static_body,7,(x,y)); s.elasticity=0.2; s.friction=0.1; sp.add(s); pegs.append((x,y))
# Wände + Fächer
def seg(a,b,r=4):
    s=pymunk.Segment(sp.static_body,a,b,r); s.elasticity=0.3; s.friction=0.5; sp.add(s)
seg((X0,TOP),(X0,BOT)); seg((X1,TOP),(X1,BOT)); seg((X0,BOT),(X1,BOT))
binY=TOP+80+rows*44+10
bins=[]
for k in range(0,15):
    x=X0+k*60
    if X0<x<X1: seg((x,binY),(x,BOT)); bins.append(x)
# Trichter
seg((X0,TOP-120),(W/2-30,TOP+20)); seg((X1,TOP-120),(W/2+30,TOP+20))
balls=[]
pal=[hexc(h) for h in ['#ffd166','#ef476f','#06d6a0','#118ab2','#c77dff']]
N=360
for i in range(N):
    def spawn(i=i):
        b=pymunk.Body(1,pymunk.moment_for_circle(1,0,9)); b.position=(W/2+random.uniform(-20,20),TOP-60)
        s=pymunk.Circle(b,9); s.elasticity=0.1; s.friction=0.1; sp.add(b,s); balls.append((b,pal[i%5]))
    pass
dt=1/240; t=0; spawned=0
for step in range(240*15):
    if spawned<N and step%5==0:
        b=pymunk.Body(1,pymunk.moment_for_circle(1,0,9)); b.position=(W/2+random.uniform(-14,14),TOP-140)
        s=pymunk.Circle(b,9); s.elasticity=0.1; s.friction=0.1; sp.add(b,s); balls.append((b,pal[(spawned//40)%5])); spawned+=1
    for bb,_ in balls:
        vx,vy=bb.velocity; bb.velocity=(vx*0.993,vy)
    sp.step(dt)
scene,c=surf(); bg(c,(0.04,0.06,0.12),(0.01,0.02,0.04))
# Brett
pill(c,X0-30,TOP-150,X1-X0+60,BOT-TOP+190,30,(1,1,1,0.04))
c.set_source_rgba(0.8,0.85,1,0.6); c.set_line_width(8)
for a,b in [((X0,TOP-120),(W/2-30,TOP+20)),((X1,TOP-120),(W/2+30,TOP+20)),((X0,TOP),(X0,BOT)),((X1,TOP),(X1,BOT)),((X0,BOT),(X1,BOT))]:
    c.move_to(*a); c.line_to(*b); c.stroke()
c.set_line_width(5)
for x in bins:
    c.move_to(x,binY); c.line_to(x,BOT); c.stroke()
for x,y in pegs:
    c.set_source_rgba(0.85,0.9,1,1); c.arc(x,y,7,0,6.3); c.fill()
for b,col in balls:
    x,y=b.position
    if TOP-160<y<BOT: ball(c,x,y,9,col)
ov,o=overlay()
header(o,2,"PLINKO / NAGELBRETT","WHERE DO\nMOST LAND?")
footer(o,["Hunderte Kugeln, echte Physik – Zufall wird zur Glockenkurve",
          "Sound: Prasseln wie Regen auf Metall, Fächer 'klonk'",
          "Varianten: Kugeln malen ein Bild, Rennen der Farben",
          "Kommentar-Frage: Welches Fach gewinnt?"],y0=1600)
finalize(scene,ov,"out/02_plinko.jpg",radius=10,strength=0.6)
