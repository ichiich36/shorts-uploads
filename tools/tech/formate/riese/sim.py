"""Domino-Riese, Physik: 20 Dominos, jeder größer als der davor (2 cm bis 10 m), mit MuJoCo gerechnet.
Eine Glasmurmel stößt den kleinsten an, danach greift niemand mehr ein.
Der letzte Sprung (GL) ist größer als alle davor, deshalb zögert der Riese, bevor er kippt.
  python3 sim.py scan            Kombinationen für den letzten Sprung testen
  python3 sim.py run sim.npz     Kette rechnen und speichern
  python3 sim.py balls sim.npz balls.npz   bunte Bälle, die der Luftstoß des Riesen wegbläst
"""
import sys, math
from multiprocessing import Pool
import numpy as np, mujoco
N = 20; H0 = 0.02; HN = 10.0
WID, THK, RHO = 0.5, 0.10, 650.0       # Breite und Dicke relativ zur Höhe, Holzdichte kg/m³
GAP = 0.60                             # lichter Abstand relativ zur Höhe des Vorgängers
GL, GAPL = 1.75, 0.60                  # letzter Sprung: Größenfaktor und Abstand
FR = 0.20                              # Reibung lackiertes Holz

def layout(gl=GL, gapl=GAPL):
    g = (HN / gl / H0) ** (1 / (N - 2))
    h = np.array([H0 * g ** i for i in range(N - 1)] + [HN])
    x = [0.0]                          # Mitte der Standfläche
    for i in range(1, N):
        gap = (gapl if i == N - 1 else GAP) * h[i - 1]
        x.append(x[-1] + THK * h[i - 1] / 2 + gap + THK * h[i] / 2)
    return h, np.array(x)

def model(h, x, dt):
    b = ''
    for i, (hi, xi) in enumerate(zip(h, x)):
        b += (f'<body name="d{i}" pos="{xi} 0 {hi/2}"><freejoint/><geom type="box" density="{RHO}" '
              f'size="{THK*hi/2} {WID*hi/2} {hi/2}" friction="{FR} 0 0"/></body>')
    r = 0.006
    b += (f'<body name="m" pos="{-0.05} 0 {r}"><freejoint/><geom type="sphere" size="{r}" density="2500" '
          f'friction="0.3 0 0"/></body>')
    return mujoco.MjModel.from_xml_string(f'''<mujoco><option timestep="{dt}" gravity="0 0 -9.81" integrator="implicitfast"
      cone="elliptic" iterations="60" tolerance="1e-14"/><size memory="50M"/>
      <default><geom solref="{2.5*dt} 1" solimp="0.95 0.999 1e-5" condim="3" margin="0"/></default>
      <worldbody><geom type="plane" size="100 100 1" friction="0.7 0 0"/>{b}</worldbody></mujoco>''')

def run(gl=GL, gapl=GAPL, tmax=16.0, dt=2e-4, every=5):
    h, x = layout(gl, gapl); m = model(h, x, dt); d = mujoco.MjData(m)
    j = 7 * N; d.qvel[6 * N] = 0.22; d.qvel[6 * N + 4] = 0.22 / 0.006
    T, Q = [], []
    for k in range(int(tmax / dt)):
        mujoco.mj_step(m, d)
        if k % every == 0: T.append(d.time); Q.append(d.qpos.copy().reshape(N + 1, 7))
    return h, x, np.array(T), np.array(Q)

def tilt(Q):
    """Kippwinkel je Stein in Grad (Drehung um y)."""
    return np.degrees(2 * np.arctan2(Q[:, :N, 5], Q[:, :N, 3]))

def one(a):
    h, x, T, Q = run(*a); th = tilt(Q)
    c = [T[np.argmax(th[:, i] > 1)] if (th[:, i] > 1).any() else -1 for i in range(N)]
    f = T[np.argmax(th[:, -1] > 85)] if th[-1, -1] > 85 else -1
    return a, c, f, th[-1, -1], np.abs(Q[-1, :N, 1]).max()

def balls(src, dst, n=270, dt=1e-3, every=4, seed=5):
    """Der Riese läuft als vorgegebener Körper mit; die Luft, die er unter sich verdrängt, bläst die Bälle weg."""
    S = np.load(src); T, Q = S['T'], S['Q'][:, N - 1]; h = S['h'][-1]; x0 = S['x'][-1]
    th = np.radians(tilt(S['Q'])[:, -1]); tip = np.interp(np.arange(0, T[-1], dt), T, th); om = np.gradient(tip, dt)
    rng = np.random.default_rng(seed); X0, X1, W = x0 + 1.0, x0 + h + 0.7, WID * h / 2 + 0.35
    P, R = [], []
    while len(P) < n:
        px, py, r = rng.uniform(X0, X1 + 3.2), rng.uniform(-W - 2.6, W + 2.6), rng.choice([.14, .19, .25])
        ax, ay = max(px - X1, 0), max(abs(py) - W, 0)      # Abstand zur Landefläche
        if not (r < math.hypot(ax, ay) < 2.8) or rng.random() < math.hypot(ax, ay) / 4: continue
        if all((px - a) ** 2 + (py - b) ** 2 > (r + c) ** 2 for (a, b), c in zip(P, R)): P.append((px, py)); R.append(r)
    b = ''.join(f'<body pos="{p[0]} {p[1]} {r}"><freejoint/><geom type="sphere" size="{r}" density="{0.12/(4.19*r**3)}"/></body>' for p, r in zip(P, R))
    m = mujoco.MjModel.from_xml_string(f'''<mujoco><option timestep="{dt}" integrator="implicitfast"/><size memory="200M"/>
      <default><geom solref="-9000 -6" friction="0.5 0.01 0.002" condim="4"/></default><worldbody><geom type="plane" size="99 99 1"/>
      <body name="g" mocap="true" pos="{x0} 0 {h/2}"><geom type="box" size="{THK*h/2} {WID*h/2} {h/2}"/></body>{b}</worldbody></mujoco>''')
    d = mujoco.MjData(m); R = np.array(R); mass = 0.12; OT, OP = [], []
    for k in range(len(tip) - 1):
        i = min(np.searchsorted(T, d.time), len(T) - 1)
        d.mocap_pos[0] = Q[i, :3]; d.mocap_quat[0] = Q[i, 3:]
        q = d.qpos.reshape(n, 7); v = d.qvel.reshape(n, 6)
        d.qfrc_applied[:] = 0; f = d.qfrc_applied.reshape(n, 6)
        air = np.zeros((n, 3))
        if om[k] > 0.05 and tip[k] > 0.6:                  # Luftspalt wird enger, Luft strömt am Rand schnell aus
            cx = np.clip(q[:, 0], x0, X1); cy = np.clip(q[:, 1], -W, W)
            o = np.stack([q[:, 0] - cx, q[:, 1] - cy], 1); dist = np.linalg.norm(o, axis=1) + 1e-6
            gap = np.maximum((cx - x0) / max(math.tan(tip[k]), 1e-3), 0.35)
            sp = np.minimum(om[k] * (cx - x0) * WID * h / 2 / gap, 26) * np.exp(-dist / 2.0) * (q[:, 2] < 2.2)
            air[:, :2] = o / dist[:, None] * sp[:, None]; air[:, 2] = sp * 0.55
        rel = air - v[:, :3]
        f[:, :3] = 0.5 * 1.2 * 0.47 * math.pi * R[:, None] ** 2 * np.linalg.norm(rel, axis=1)[:, None] * rel
        mujoco.mj_step(m, d)
        if k % every == 0: OT.append(d.time); OP.append(d.qpos.reshape(n, 7).astype(np.float32).copy())
    np.savez_compressed(dst, T=np.array(OT), Q=np.array(OP), R=R)
    v = np.array(OP)[-1, :, :3] - np.array(OP)[0, :, :3]
    print('Bälle fertig, weiteste Strecke', round(float(np.linalg.norm(v, axis=1).max()), 1), 'höchster', round(float(np.array(OP)[:, :, 2].max()), 1))

if __name__ == '__main__':
    if sys.argv[1] == 'scan':
        with Pool(4) as p:
            for a, c, f, e, y in p.imap(one, [(g, s) for g in (1.5, 1.75, 2.0, 2.2) for s in (0.45, 0.6)]):
                print(a, 'Start', np.round(c[1], 3), np.round(c[-3:], 2), 'liegt', round(f, 2), 'Endwinkel', round(e, 1), 'seitlich', round(y, 3), flush=True)
    elif sys.argv[1] == 'balls': balls(*sys.argv[2:4])
    else:
        h, x, T, Q = run()
        np.savez_compressed(sys.argv[2], h=h, x=x, T=T, Q=Q)
        th = tilt(Q)
        for i in range(N): print(i, round(h[i], 3), 'x', round(x[i], 2), 'kippt bei', round(T[np.argmax(th[:, i] > 1)], 3), 'Ende', round(th[-1, i], 1))
