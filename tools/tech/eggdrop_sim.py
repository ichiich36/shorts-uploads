import math

NB = 12
TOP = 360
GAP = 125
BAR_Y = [TOP + i * GAP for i in range(NB)]
G = 2600.0
DMAX = 58.0
ZETA = 0.12
EGG_HH = 40  # half height
K0, KF = 900.0, 1.55
K = [K0 * KF ** i for i in range(NB)]
MASSES = [1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 100]


def run_round(m, dt=1 / 480, tmax=7.0, on_event=None, on_frame=None, fps=30):
    """Simulate one drop. Returns duration and number of broken bars."""
    ey, vy = TOP - 230.0, 0.0
    broken = [False] * NB
    break_t = [None] * NB
    in_contact = [False] * NB
    last_snd = -1.0
    settled_since = None
    t = 0.0
    sub = int(round(1 / (dt * fps)))
    step = 0
    end_t = None
    while t < tmax:
        a = G
        bot = ey + EGG_HH
        defl = [0.0] * NB
        for i in range(NB):
            if broken[i]:
                continue
            d = bot - BAR_Y[i]
            # contact only with the first intact bar the egg reaches
            if d > 0 and (i == 0 or all(broken[:i]) or True):
                # ignore bars far below (egg not there yet)
                if d > DMAX + 40 and not in_contact[i]:
                    continue
                if not in_contact[i]:
                    in_contact[i] = True
                    if t - last_snd > 0.07 and on_event:
                        on_event(t, i)
                    last_snd = t
                if d > DMAX:
                    broken[i] = True
                    break_t[i] = t
                    in_contact[i] = False
                    continue
                k = K[i]
                c = 2 * ZETA * math.sqrt(k * m)
                a -= (k * d + c * vy) / m
                defl[i] = d
                break
            else:
                in_contact[i] = False
        vy += a * dt
        ey += vy * dt
        if any(defl) and abs(vy) < 25:
            settled_since = settled_since if settled_since is not None else t
        else:
            settled_since = None
        if on_frame and step % sub == 0:
            on_frame(t, ey, defl, broken, break_t)
        step += 1
        t += dt
        if end_t is None and settled_since is not None and t - settled_since > 0.3:
            end_t = t + 1.0
        if end_t is None and ey > BAR_Y[-1] + 250:
            end_t = t + 1.4
        if end_t is not None and t >= end_t:
            break
    return t, sum(broken)


if __name__ == '__main__':
    tot = 0
    for m in MASSES:
        ev = []
        d, nb = run_round(m, on_event=lambda t, i: ev.append(i))
        tot += d
        print(m, 'kg broken', nb, 'dur %.1f' % d, 'sounds', len(ev))
    print('total', tot)
