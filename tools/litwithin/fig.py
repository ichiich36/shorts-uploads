# Ganzkörper-Figur mit Volumen im Lit-Stil (Seitenansicht), Maßstab U = Pixel pro cm (echte Proportionen, 1,79 m).
# Winkel in Grad, für eine nach rechts schauende Figur: 0 = nach unten, 90 = nach vorne, 180 = nach oben.
# face = +1 schaut nach rechts, -1 nach links (Winkel werden gespiegelt).
# Beispiel: figure(img, hip=(540, 1200), U=4.5, pose=STAND, col=lerp(COLD, GOLD, .3), lit=.6)
import math
import numpy as np
from lib import *

# Körpermaße in cm (Erwachsener ~179 cm): Bein 44+43+8, Rumpf 50, Hals 9, Kopf 23
L_TH, L_SH, L_ANK, L_TOR, L_NECK = 44, 43, 8, 50, 9
L_UA, L_FA = 29, 25
STAND = dict(torso=180, head=180, uaN=8, faN=4, haN=0, uaF=-8, faF=-4, haF=0, thN=4, shN=0, ftN=90, thF=-4, shF=0, ftF=90)
ARMS_UP = dict(STAND, uaN=165, faN=172, haN=180, uaF=150, faF=160, haF=170)
KNEEL = dict(STAND, thN=90, shN=0, ftN=90, thF=10, shF=-95, ftF=180)          # nahes Knie oben, hinteres Knie am Boden
SIT = dict(STAND, torso=170, head=160, uaN=40, faN=80, haN=90, uaF=30, faF=75, haF=90, thN=85, shN=8, ftN=90, thF=82, shF=4, ftF=90)
SLUMP = dict(SIT, torso=150, head=120, uaN=25, faN=70, uaF=20, faF=65)


def _dir(a): r = math.radians(a); return (math.sin(r), math.cos(r))
def _add(p, a, L): d = _dir(a); return (p[0] + d[0] * L, p[1] + d[1] * L)
def _sc(p, s): return [(x * s, y * s) for x, y in p]


def taper(d, s, a, b, ra, rb):
    ang = math.atan2(b[1] - a[1], b[0] - a[0]); px, py = -math.sin(ang), math.cos(ang)
    d.polygon(_sc([(a[0] + px * ra, a[1] + py * ra), (b[0] + px * rb, b[1] + py * rb), (b[0] - px * rb, b[1] - py * rb), (a[0] - px * ra, a[1] - py * ra)], s), fill=255)
    for p, r in ((a, ra), (b, rb)): d.ellipse([(p[0] - r) * s, (p[1] - r) * s, (p[0] + r) * s, (p[1] + r) * s], fill=255)


def ell(d, s, c, rx, ry, a_deg, n=36):
    a = math.radians(a_deg); ca, sa = math.cos(a), math.sin(a)
    pts = [(c[0] + rx * math.cos(t) * ca - ry * math.sin(t) * sa, c[1] + rx * math.cos(t) * sa + ry * math.sin(t) * ca) for t in np.linspace(0, 2 * math.pi, n)]
    d.polygon(_sc(pts, s), fill=255)


def joints(hip, U, P, face=1):
    f = face; A = lambda k: P[k] * f
    J = {"hip": hip}
    J["sh"] = _add(hip, A("torso"), L_TOR * U)
    J["neck"] = _add(J["sh"], A("head"), L_NECK * U * .6)
    J["head"] = _add(J["neck"], A("head"), 10 * U)
    arm0 = _add(J["sh"], A("torso") + 180, 4 * U)
    for s in "NF":
        J["el" + s] = _add(arm0, A("ua" + s), L_UA * U)
        J["wr" + s] = _add(J["el" + s], A("fa" + s), L_FA * U)
        J["kn" + s] = _add(hip, A("th" + s), L_TH * U)
        J["an" + s] = _add(J["kn" + s], A("sh" + s), L_SH * U)
    J["arm0"] = arm0
    return J


def feet_y(hip, U, P):
    """tiefster Punkt der Schuhsohle (für Bodenkontakt: hip so wählen, dass feet_y == Boden)"""
    J = joints(hip, U, P)
    return max(J["anN"][1], J["anF"][1]) + (L_ANK - .5) * U


def leg_ik(hip, ankle, U, face=1):
    """Oberschenkel-/Schienbeinwinkel (für pose) so, dass der Knöchel genau auf 'ankle' steht; Knie zeigt nach vorne."""
    dx, dy = (ankle[0] - hip[0]) * face, ankle[1] - hip[1]
    D = min(math.hypot(dx, dy), (L_TH + L_SH) * U * .999); a1, a2 = L_TH * U, L_SH * U
    base = math.degrees(math.atan2(dx, dy))
    k = math.degrees(math.acos(max(-1, min(1, (a1 * a1 + D * D - a2 * a2) / (2 * a1 * D)))))
    th = base + k
    kn = (math.sin(math.radians(th)) * a1, math.cos(math.radians(th)) * a1)
    sh = math.degrees(math.atan2(dx - kn[0], dy - kn[1]))
    return th, sh


def figure(img, hip, U, pose, col, lit, face=1, light=(1, -.6), skin=None, hface=None):
    """hface: Blickrichtung des Kopfes (z. B. -face = Blick über die Schulter zurück)"""
    P = dict(STAND); P.update(pose); f = face
    J = joints(hip, U, P, face)
    A = lambda k: P[k] * f
    cloth = col; dark = (col * .8).astype(np.float32)
    skin = skin if skin is not None else lerp(col, GOLD, .55).astype(np.float32)
    lt = (light[0] * f, light[1])
    def arm_m(s):
        return mask(lambda d, ss: (taper(d, ss, J["arm0"], J["el" + s], 5.6 * U, 4.7 * U), taper(d, ss, J["el" + s], J["wr" + s], 4.6 * U, 3.4 * U)))
    def hand_m(s):
        a = A("ha" + s); w = J["wr" + s]; c = _add(w, a, 8 * U)
        def fn(d, ss):
            ell(d, ss, c, 9 * U, 4.6 * U, 90 - a)                      # Hand ~19 cm mit Fingern
            th = _add(w, a + 35 * f, 5 * U); taper(d, ss, w, th, 2.2 * U, 1.8 * U)
        return mask(fn)
    def leg_m(s):
        return mask(lambda d, ss: (taper(d, ss, hip, J["kn" + s], 8.6 * U, 6.8 * U), taper(d, ss, J["kn" + s], J["an" + s], 6.3 * U, 4.5 * U)))
    def shoe_m(s):
        a = A("ft" + s); an = J["an" + s]; sd = _dir(A("sh" + s))
        heel = (an[0] + sd[0] * 3.5 * U - _dir(a)[0] * 3 * U, an[1] + sd[1] * 3.5 * U - _dir(a)[1] * 3 * U)
        toe = _add(heel, a, 21 * U)                                     # Schuh ~28 cm
        return mask(lambda d, ss: taper(d, ss, heel, toe, 4.6 * U, 3.6 * U))
    # hinten -> vorne
    solid(img, arm_m("F"), dark, lit * .55, light=lt, base=.04)
    solid(img, hand_m("F"), skin, lit * .7 + .15, light=lt, base=.07)
    solid(img, leg_m("F"), dark, lit * .55, light=lt, base=.04)
    solid(img, shoe_m("F"), WHITE, lit * .5, light=lt, base=.05)
    solid(img, mask(lambda d, ss: taper(d, ss, hip, J["sh"], 13.5 * U, 14.5 * U)), cloth, lit, light=lt, base=.05)
    solid(img, leg_m("N"), cloth, lit * .9, light=lt, base=.05)
    solid(img, shoe_m("N"), WHITE, lit * .7, light=lt, base=.06)
    def head_m(d, ss):
        taper(d, ss, J["sh"], J["neck"], 5.5 * U, 5 * U)
        ell(d, ss, J["head"], 10 * U, 11.5 * U, 180 - A("head"))
        hf = hface if hface is not None else f
        nose = _add(J["head"], A("head") - 90 * hf, 9.5 * U); nose = _add(nose, A("head") + 180, 1.5 * U)
        taper(d, ss, J["head"], nose, 3 * U, 1.6 * U)
    solid(img, mask(head_m), skin, lit * .8 + .25, light=lt, base=.12)
    solid(img, arm_m("N"), cloth, lit, light=lt, base=.05)
    solid(img, hand_m("N"), skin, lit * .8 + .2, light=lt, base=.08)
    return J
