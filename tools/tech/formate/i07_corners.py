from common import *
random.seed(7)
scene,c=surf(); bg(c,(0.03,0.07,0.08),(0.01,0.02,0.03))
BX0,BY0,BX1,BY1=80,500,1000,1450
c.set_source_rgba(0.3,1,0.85,1); c.set_line_width(8); c.rectangle(BX0,BY0,BX1-BX0,BY1-BY0); c.stroke()
def cutpoly(n_cuts,R):
    # Quadrat, n mal Ecken gekappt (Chaikin-ähnlich)
    pts=[(-R,-R),(R,-R),(R,R),(-R,R)]
    for k in range(n_cuts):
        new=[]
        for i in range(len(pts)):
            a=pts[i]; b=pts[(i+1)%len(pts)]
            new.append((a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25)); new.append((a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75))
        pts=new
    return pts
# Bahn: Zickzack-Abpraller
path=[(300,640),(BX1-112,820),(BX0+112,1040),(BX1-112,1230),(520,BY1-150)]
stages=[0,1,2,3,5]
# Bahnlinie
c.set_source_rgba(0.3,1,0.85,0.25); c.set_line_width(3); c.set_dash([10,14]); c.move_to(*path[0]); [c.line_to(*p) for p in path[1:]]; c.stroke(); c.set_dash([])
for i,(p,st) in enumerate(zip(path,stages)):
    n=[4,8,16,32,96][i]; pts=[(105*math.cos(math.pi/n+2*math.pi*k/n)*(1.414 if n==4 else 1.0/math.cos(math.pi/n)), 105*math.sin(math.pi/n+2*math.pi*k/n)*(1.414 if n==4 else 1.0/math.cos(math.pi/n))) for k in range(n)]
    rot=i*0.5
    last=i==len(path)-1
    c.save(); c.translate(*p); c.rotate(0)
    c.move_to(*pts[0]); [c.line_to(*q) for q in pts[1:]]; c.close_path()
    a=1.0 if last else 0.18+0.12*i
    c.set_source_rgba(0.2,0.9,1,a*0.8) if not last else c.set_source_rgba(0.85,1,1,1); c.fill_preserve(); c.set_source_rgba(1,1,1,a); c.set_line_width(4); c.stroke()
    c.restore()
    # Abgeschlagene Splitter an den Wandtreffern
    if i<len(path)-1:
        hx=BX1 if p[0]<path[i+1][0] else BX0
        q=path[i+1]
        wx=BX1-6 if q[0]>W/2 else BX0+6
        for k in range(9):
            sx=wx+(random.uniform(-90,-10) if wx>W/2 else random.uniform(10,90)); sy=q[1]+random.uniform(-80,80)
            c.set_source_rgba(1,0.85,0.3,random.uniform(0.6,1)); c.move_to(sx,sy); c.line_to(sx+random.uniform(8,20),sy+random.uniform(-6,6)); c.line_to(sx+random.uniform(-4,8),sy+random.uniform(8,18)); c.close_path(); c.fill()
# Zähler
ov,o=overlay()
header(o,7,"ECKEN-SCHLEIFER","EVERY HIT CUTS\nA CORNER")
text(o,"SQUARE → 8 → 16 → 32 → ●",W/2,1530,40,(0.3,1,0.85,1),shadow=False)
footer(o,["Quadrat prallt herum, jeder Wandtreffer kappt eine Ecke",
          "Wann wird es eine perfekte Kugel? Zähler läuft mit",
          "Sound: Klirren + Schleifen; Splitter fliegen echt",
          "Vorbild: Sim-Kanal mit 114.000 Aufrufen dafür"],y0=1660)
finalize(scene,ov,"out/07_ecken.jpg",radius=14,strength=0.7)
