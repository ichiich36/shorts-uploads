# varied background workers: own clothes, headwear and faces (never the hero's gold band)
import math, cairo
VARS=[
 dict(shirt="#D9B88A",belt="#8C3B2E",hat="cloth",cloth="#E8E0C8",stripe="#4C7DB8",sx=1.00,sy=1.00,skin=(1.00,0.93,0.84),eyes="dot",brows="thick",extra="mustache",mouth="smile"),
 dict(shirt="#BFD3DD",belt="#3D5A80",hat="none",sx=1.10,sy=1.00,skin=(0.98,0.97,0.95),eyes="round",brows="thin",extra="none",mouth="grin"),
 dict(shirt="#C9785A",belt="#5B3A1E",hat="hair",hair="#2A1C14",sx=0.92,sy=1.06,skin=(0.93,0.80,0.66),eyes="sleepy",brows="uni",extra="stubble",mouth="flat"),
 dict(shirt="#A9A36A",belt="#6E4A2A",hat="band",band="#C8372D",sx=1.00,sy=1.00,skin=(0.85,0.68,0.52),eyes="dot",brows="angry",extra="beard",mouth="flat"),
 dict(shirt="#EFE6D2",belt="#2E7D6E",hat="straw",sx=1.05,sy=0.98,skin=(1.00,0.90,0.78),eyes="round",brows="raised",extra="none",mouth="o"),
 dict(shirt="#8FA7C9",belt="#B5832E",hat="hair",hair="#5A3A22",sx=0.98,sy=1.02,skin=(0.78,0.60,0.45),eyes="dot",brows="thin",extra="mustache",mouth="smile"),
]
def make(S2):
    OL=S2.OL; HY=S2.HY; HR=S2.HR; hx=S2.hx; line=S2.line; shape=S2.shape
    def head(cr,v):
        rx,ry=HR*v["sx"],HR*v["sy"]
        cr.new_path(); cr.save(); cr.translate(0,HY); cr.scale(rx/HR,ry/HR); cr.arc(0,0,HR,0,2*math.pi); cr.restore()
        r,g_,b=v["skin"]; g=cairo.RadialGradient(-70,HY-80,10,10,HY+10,HR*1.12)
        g.add_color_stop_rgb(0,min(1,r+0.05),min(1,g_+0.05),min(1,b+0.05)); g.add_color_stop_rgb(0.6,r,g_,b); g.add_color_stop_rgb(1,r*0.8,g_*0.8,b*0.82)
        cr.set_source(g); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(S2.LW+2); cr.stroke()
    def face(cr,v,mood):
        ey=HY+5; mouth=v["mouth"]
        if mood=="happy": mouth="grin"
        if mood=="effort": mouth="flat"
        for s in (-1,1):
            ex=s*70*v["sx"]
            if v["eyes"]=="dot": cr.new_path(); cr.arc(ex,ey,17,0,2*math.pi); cr.set_source_rgb(*OL); cr.fill()
            elif v["eyes"]=="round":
                cr.new_path(); cr.arc(ex,ey,36,0,2*math.pi); cr.set_source_rgb(1,1,1); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(10); cr.stroke()
                cr.new_path(); cr.arc(ex+6,ey+4,15,0,2*math.pi); cr.fill()
            else:  # sleepy half-closed
                cr.save(); cr.new_path(); cr.rectangle(ex-50,ey,100,60); cr.clip(); cr.new_path(); cr.arc(ex,ey,26,0,2*math.pi); cr.set_source_rgb(*OL); cr.fill(); cr.restore()
                line(cr,[(ex-32,ey),(ex+32,ey)],11)
            by=ey-68; b=v["brows"]
            if mood=="effort" and b in("thin","raised"): b="angry"
            if b=="thick": line(cr,[(ex-40,by+4),(ex+40,by-4)],22)
            elif b=="thin": line(cr,[(ex-32,by),(ex+32,by-6)],9)
            elif b=="angry": line(cr,[(ex-s*38,by-14),(ex+s*34,by+12)],16)
            elif b=="raised": line(cr,[(ex-34,by-4),(ex,by-22),(ex+34,by-6)],10)
        if v["brows"]=="uni": line(cr,[(-110*v["sx"],ey-66),(0,ey-56),(110*v["sx"],ey-66)],18)
        my=HY+100
        if v["extra"]=="mustache":
            for s in (-1,1): cr.new_path(); cr.save(); cr.translate(s*34,my-22); cr.scale(42,16); cr.arc(0,0,1,0,2*math.pi); cr.restore(); cr.set_source_rgb(*hx("#3A2418")); cr.fill()
        if v["extra"]=="beard":
            shape(cr,lambda c:(c.move_to(-46,my+44),c.curve_to(-40,my+130,40,my+130,46,my+44),c.close_path()),"#2A1C14",sh=(6,6),lw=10)
        if v["extra"]=="stubble":
            for i in range(28): a=math.pi*(0.15+0.7*i/27); cr.new_path(); cr.arc(math.cos(a)*120*v["sx"],HY+math.sin(a)*150,4,0,2*math.pi); cr.set_source_rgba(0.2,0.15,0.12,0.5); cr.fill()
        col=None
        if mouth=="smile": line(cr,[(-40,my+6),(0,my+24),(40,my+6)],12,col)
        elif mouth=="flat": line(cr,[(-30,my+12),(30,my+12)],12,col)
        elif mouth=="o": cr.new_path(); cr.save(); cr.translate(0,my+14); cr.scale(18,24); cr.arc(0,0,1,0,2*math.pi); cr.restore(); cr.set_source_rgb(*hx("#6E1423")); cr.fill()
        else:
            cr.new_path(); cr.move_to(-60,my-4); cr.curve_to(-40,my+70,40,my+70,60,my-4); cr.close_path(); cr.set_source_rgb(*hx("#6E1423")); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(10); cr.stroke()
    def hat(cr,v):
        h=v["hat"]; top=HY-HR*v["sy"]
        if h=="cloth":   # headcloth: cap above brows + flaps hanging beside the head
            rx=HR*v["sx"]
            for k in (-1,1):
                shape(cr,S2.rr_p(k*rx-28 if k>0 else -rx-30,HY-130,58,250,24),v["cloth"],sh=(12,10))
                for yy in (HY-40,HY+30,HY+95): line(cr,[(k*rx-22 if k>0 else -rx-24,yy),(k*rx+24 if k>0 else -rx+22,yy)],10,v["stripe"])
            cr.save(); cr.new_path(); cr.rectangle(-rx-40,top-40,2*rx+80,(HY-112)-(top-40)); cr.clip()
            shape(cr,S2.ell_p(0,HY,rx+8,HR*v["sy"]+8),v["cloth"],sh=(20,10)); cr.restore()
            line(cr,[(-rx+6,HY-112),(rx-6,HY-112)],14)
            line(cr,[(-rx+30,HY-140),(rx-30,HY-140)],10,v["stripe"])
        elif h=="hair":
            p=lambda c:(c.move_to(-HR*v["sx"]+4,HY-95),c.curve_to(-HR*v["sx"],top-40,HR*v["sx"],top-40,HR*v["sx"]-4,HY-95),c.curve_to(HR*0.4,HY-150,-HR*0.3,HY-120,-HR*v["sx"]+4,HY-95),c.close_path())
            shape(cr,p,v["hair"],sh=(10,8))
        elif h=="band":
            cr.save(); cr.new_path(); cr.arc(0,HY,HR+2,0,2*math.pi); cr.clip(); shape(cr,S2.rr_p(-HR-10,HY-160,2*HR+20,50,10),v["band"],lw=12); cr.restore()
            shape(cr,S2.poly_p([(HR-30,HY-140),(HR+60,HY-110),(HR+40,HY-70),(HR-20,HY-110)]),v["band"],lw=10)
        elif h=="straw":
            shape(cr,S2.ell_p(0,HY-150,HR+110,46),"#E2C06A",sh=(30,10)); shape(cr,lambda c:(c.move_to(-120,HY-160),c.curve_to(-110,HY-300,110,HY-300,120,HY-160),c.close_path()),"#E2C06A",sh=(20,10))
            line(cr,[(-118,HY-178),(118,HY-178)],14,"#A0522D")
    return head,face,hat
