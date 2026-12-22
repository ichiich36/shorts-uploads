"""Domino-Riese, Schrift und Ton:  python3 film.py ORDNER aus.mp4   (ORDNER = sim.npz + Bilder in f/)
Zeiten kommen aus der Physik: jeder Stein klackt, wenn sein Nachbar kippt, je größer desto tiefer."""
import sys, os, glob
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
import post3d as P
DIR, OUT = sys.argv[1:3]; FPS = 30
S = np.load(f'{DIR}/sim.npz'); H, T, Q = S['h'], S['T'], S['Q']; N = len(H); TL = np.load(f'{DIR}/tl.npy'); NF = len(TL)
TH = np.degrees(2 * np.arctan2(Q[:, :N, 5], Q[:, :N, 3]))
vt = lambda t: float(np.interp(t, TL, np.arange(NF) / FPS))
START = [vt(T[np.argmax(TH[:, i] > 1)]) for i in range(N)]; SLAM = vt(T[np.argmax(TH[:, -1] > 89)])
size = lambda h: f'{h * 100:.0f} cm' if h < 1 else f'{h:.1f} m'.replace('.0', '')
GOLD = (255, 209, 64)
def draw(L, i):
    t = i / FPS; a = 1 - P.ease((t - 4.4) / .5)
    L.text('CAN 2 CM TOPPLE', 540, 300, 96, a=a); L.text('A 10 M GIANT?', 540, 410, 104, GOLD, a=a)
    k = max([j for j in range(N) if t >= START[j] - .05], default=0)
    if t > START[0] and t < SLAM: j = min(k, N - 1); u = min(1, (t - START[j]) / .16); L.pill(f'#{j + 1}   {size(H[j])}', 540, 1590, 58, a=P.ease((t - START[0]) / .3))
    b = P.ease((t - START[-1] - .5) / .3) * (1 - P.ease((t - SLAM + 1.2) / .3)); L.text('WILL IT FALL?', 540, 330, 112, a=b)
    e = P.ease((t - SLAM - .35) / .22); L.text('IT FELL!', 540, 350, 150, GOLD, a=e, pop=.7 + .3 * e); L.text('20 dominoes. One tiny push.', 540, 480, 54, a=e)
def sound():
    m = P.Mix(NF / FPS); m.bed('ambience/wind', .035, k=1, lp=700); m.add('impact/wood', START[0] - .03, .07, k=0, speed=2.6, lp=3500, dur=.08)
    for i in range(1, N):                                     # Klack von Stein i-1 an Stein i, tiefer und lauter mit der Größe
        u = i / (N - 1); m.add('impact/wood', START[i], .15 + .27 * u ** 1.6, k=0, speed=round(2.5 * (1 - u) ** 1.2 + .42, 2), lp=3200 - 2500 * u, dur=.10 + .6 * u)
    m.add('household/door', START[-1] + .5, .05, k=0, speed=.6, lp=700, dur=2.0, fade=.6)                        # Knarzen, während der Riese zögert
    m.add('whoosh', SLAM - .55, .12, k=1, speed=.6, lp=900, dur=.8, fade=.3)
    m.add('impact/stone', SLAM, .55, k=3, speed=.55, lp=700, dur=1.6, fade=.9); m.add('subdrop', SLAM, .30, k=0, lp=160, dur=1.2, fade=.7)
    rng = np.random.default_rng(1)
    for q in range(16): m.add('ui/pop', SLAM + .12 + rng.exponential(.45), .05 * rng.uniform(.4, 1), k=int(rng.integers(0, 4)), speed=round(rng.uniform(.6, 1.1), 1), lp=1500)
    m.add('ui/ding', SLAM + .55, .14, lp=2500); m.save(f'{DIR}/ton.wav')
if __name__ == '__main__':
    fs = sorted(glob.glob(f'{DIR}/f/[0-9]*.png'))
    if len(sys.argv) > 3:                                     # Probebilder mit Schrift
        for i in map(int, sys.argv[3:]): P.compose(f'{DIR}/{"st" if os.path.exists(f"{DIR}/st/{i:04d}.png") else "f"}/{i:04d}.png', draw, i).save(f'{DIR}/txt_{i:04d}.jpg', quality=90)
    else: assert len(fs) == NF, f'{len(fs)} von {NF} Bildern fertig'; sound(); P.video(fs, draw, f'{DIR}/ton.wav', OUT)
