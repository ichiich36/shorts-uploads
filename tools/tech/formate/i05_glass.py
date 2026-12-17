from common import *
random.seed(1)
scene,c=surf(); bg(c,(0.93,0.96,1.0),(0.78,0.86,0.95))
WATER=(0.15,0.55,0.95)
# Gläser: (x,y,w,h,fill, label)
G=[(540,640,150,170,0.75,'1'),(300,900,150,170,0.7,'2'),(780,900,150,170,0.0,'3'),
   (160,1200,150,170,0.55,'4'),(450,1200,150,170,0.0,'5'),(800,1200,150,170,0.0,'6')]
def glass(x,y,w,h,f,lab):
    # Wasser
    if f>0:
        top=y+h*(1-f)
        c.move_to(x-w/2+6,top)
        for k in range(21):
            xx=x-w/2+6+k*(w-12)/20; c.line_to(xx,top+3*math.sin(k*0.9))
        c.line_to(x+w/2-6,y+h-6); c.line_to(x-w/2+6,y+h-6); c.close_path()
        g=cairo.LinearGradient(0,top,0,y+h); g.add_color_stop_rgba(0,0.35,0.72,1,0.95); g.add_color_stop_rgba(1,0.05,0.35,0.8,0.95)
        c.set_source(g); c.fill()
        c.set_source_rgba(1,1,1,0.7)
        for k in range(6):
            c.arc(x-w/2+20+random.random()*(w-40),top+15+random.random()*(h*f-25),random.uniform(2,5),0,6.3); c.fill()
    c.set_line_width(7); c.set_source_rgba(0.2,0.25,0.35,1)
    c.move_to(x-w/2,y); c.line_to(x-w/2,y+h); c.line_to(x+w/2,y+h); c.line_to(x+w/2,y); c.stroke()
    c.set_source_rgba(1,1,1,0.5); c.set_line_width(6); c.move_to(x-w/2+16,y+20); c.line_to(x-w/2+16,y+h-30); c.stroke()
    pill(c,x-28,y+h+16,56,56,28,(0.2,0.25,0.35,1))
    text(c,lab,x,y+h+58,36,(1,1,1,1),shadow=False)
def pipe(pts,full=0.0,blocked=False):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_source_rgba(0.2,0.25,0.35,1); c.set_line_width(26)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
    c.set_source_rgba(0.95,0.97,1,1); c.set_line_width(14)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
    if full>0:
        # Wasserlänge entlang des Pfads
        L=[math.dist(pts[i],pts[i+1]) for i in range(len(pts)-1)]; tot=sum(L)*full
        c.set_source_rgba(*WATER,1); c.set_line_width(14); c.move_to(*pts[0])
        for i in range(len(L)):
            if tot<=0: break
            t=min(1,tot/L[i]); p=(pts[i][0]+(pts[i+1][0]-pts[i][0])*t, pts[i][1]+(pts[i+1][1]-pts[i][1])*t)
            c.line_to(*p); tot-=L[i]
        c.stroke()
    if blocked:
        mx=(pts[1][0]+pts[2][0])/2 if len(pts)>2 else (pts[0][0]+pts[1][0])/2
        my=(pts[1][1]+pts[2][1])/2 if len(pts)>2 else (pts[0][1]+pts[1][1])/2
        c.set_source_rgba(0.9,0.15,0.2,1); c.arc(mx,my,22,0,6.3); c.fill()
        c.set_source_rgba(1,1,1,1); c.set_line_width(6); c.move_to(mx-10,my-10); c.line_to(mx+10,my+10); c.move_to(mx+10,my-10); c.line_to(mx-10,my+10); c.stroke()
# Leitungen (von Glas-Seite knapp unter Rand nach unten zum nächsten Glas)
pipe([(540-75,690),(300,690),(300,880)],full=1.0)
pipe([(540+75,700),(780,700),(780,880)],full=0.0,blocked=True)
pipe([(300-75,960),(160,960),(160,1180)],full=1.0)
pipe([(300+75,920),(450,920),(450,1180)],full=0.0)
pipe([(780+75,960),(930,960),(930,1130),(820,1130),(820,1180)],full=0.0)
pipe([(160+75,1320),(450-75,1320)],full=0.6)
# Wasserhahn + Strahl
c.set_source_rgba(0.55,0.6,0.7,1); pill(c,470,505,160,40,14,(0.55,0.6,0.7,1)); c.rectangle(520,540,40,40); c.fill()
c.set_source_rgba(*WATER,0.9); c.rectangle(527,580,26,110); c.fill()
for g in G: glass(*g)
ov,o=overlay()
text(o,"IDEE 5 · WASSER-RÄTSEL",W/2,150,40,(0.1,0.4,0.85,1),shadow=False)
text(o,"WHICH GLASS",W/2,250,92,(0.08,0.1,0.18,1),shadow=False); text(o,"FILLS FIRST?",W/2,355,92,(0.08,0.1,0.18,1),shadow=False)
footer(o,["Rätsel: verstopfte Rohre, Löcher, Ventile – 3 s zum Raten",
          "Dann füllt echte Flüssigkeits-Simulation die Gläser",
          "Sound: Gluckern, Plätschern, Tropfen (ASMR)",
          "Bringt Kommentare: 'Glas 5!' – 'Nein, 4!'"],y0=1600)
finalize(scene,ov,"out/05_wasser.jpg",glow=False)
