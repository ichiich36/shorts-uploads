from common import *
scene,c=surf(); bg(c,(0.12,0.1,0.16),(0.04,0.03,0.06))
G=1200
c.set_source_rgba(0.2,0.18,0.25,1); c.rectangle(0,G,W,H-G); c.fill()
c.set_source_rgba(1,1,1,0.12); c.rectangle(0,G,W,3); c.fill()
cols=['#ff6b9a','#ffb347','#7cf29c','#5ad1ff','#b388ff']
soft=[0,0.25,0.5,0.75,1.0]
presses=[1.0,0.95,0.75,0.55,0.3]  # Höhe relativ
S=190
for i,(col,sf,hr) in enumerate(zip(cols,soft,presses)):
    cx=120+i*210; h=S*hr; w=S*(1/hr)**0.5 if hr<1 else S
    w=min(w,206)
    x0=cx-w/2; y0=G-h
    cc=hexc(col)
    # bauchige Form
    bul=(1-hr)*25
    c.move_to(x0+8,y0); c.line_to(x0+w-8,y0)
    c.curve_to(x0+w+bul,y0+h*0.3,x0+w+bul,y0+h*0.7,x0+w-4,G)
    c.line_to(x0+4,G); c.curve_to(x0-bul,y0+h*0.7,x0-bul,y0+h*0.3,x0+8,y0); c.close_path()
    g=cairo.LinearGradient(x0,y0,x0+w,G); g.add_color_stop_rgba(0,min(1,cc[0]+0.25),min(1,cc[1]+0.25),min(1,cc[2]+0.25),0.95); g.add_color_stop_rgba(1,cc[0]*0.6,cc[1]*0.6,cc[2]*0.6,0.95)
    c.set_source(g); c.fill_preserve(); c.set_source_rgba(1,1,1,0.25); c.set_line_width(3); c.stroke()
    c.set_source_rgba(1,1,1,0.55); pill(c,x0+18,y0+12,w*0.35,10,5,(1,1,1,0.55))
    # Riss beim harten Würfel
    if sf==0:
        c.set_source_rgba(0.1,0.05,0.1,0.9); c.set_line_width(3); c.move_to(cx-10,y0); c.line_to(cx+5,y0+40); c.line_to(cx-8,y0+80); c.line_to(cx+12,y0+130); c.stroke()
        for k in range(10):
            c.set_source_rgba(*cc[:3],1); xx=cx+random.uniform(-90,90); yy=y0+random.uniform(-30,10)
            c.rectangle(xx,yy,random.uniform(5,12),random.uniform(5,12)); c.fill()
    # Pressplatte
    c.set_source_rgba(0.55,0.58,0.65,1); c.rectangle(cx-100,y0-40,200,40); c.fill()
    c.set_source_rgba(0.75,0.78,0.85,1); c.rectangle(cx-100,y0-40,200,8); c.fill()
    c.set_source_rgba(0.35,0.37,0.42,1); c.rectangle(cx-22,500,44,y0-540); c.fill()
    c.set_source_rgba(0.6,0.62,0.7,1); c.rectangle(cx-14,500,8,y0-540); c.fill()
    text(c,f"{int(sf*100)}%",cx,G+90,52,(*cc[:3],1))
    text(c,"SOFT",cx,G+140,28,(1,1,1,0.7),shadow=False)
c.set_source_rgba(0.3,0.32,0.38,1); c.rectangle(0,470,W,40); c.fill(); c.set_source_rgba(0.5,0.52,0.6,1); c.rectangle(0,470,W,6); c.fill()
# Spritzer beim 100%-Würfel
cc=hexc(cols[4])
for k in range(14):
    a=random.uniform(math.pi*1.05,math.pi*1.95); r=random.uniform(110,170)
    c.set_source_rgba(*cc[:3],0.9); c.arc(960+r*math.cos(a)*0.9,G-15+r*math.sin(a)*0.35,random.uniform(5,11),0,6.3); c.fill()
ov,o=overlay()
header(o,6,"WEICH-O-METER","0% TO 100%\nSOFT")
footer(o,["Gleicher Würfel, 5 Härtegrade – Presse, Fall oder Kugel",
          "Hart zerspringt, mittel wackelt, 100% wird Pudding",
          "Sound: Knirschen, Glibber-Squish, Platschen",
          "Format von Sim-Kanälen mit ~100k Aufrufen pro Video"],y0=1560)
finalize(scene,ov,"out/06_weich.jpg",radius=14,strength=0.6)
