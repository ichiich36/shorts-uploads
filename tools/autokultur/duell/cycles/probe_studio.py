import sys, time, math; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from basis import *; from studio import studio
s = leer(); t = time.time(); studio(); A, _, _ = auto('g25', lacke(0x08090b, 0x08090b), 1.42); B, _, _ = auto('lc250', lacke(0xe6e5e0, 0x101113), 1.575); print('laden', time.time()-t)
w = math.radians(48); A.location = (-2.35, 0, 0); A.rotation_euler.z = -w; B.location = (2.35, 0, 0); B.rotation_euler.z = math.pi+w
einstellung(s, spp=int(sys.argv[2]), prozent=int(sys.argv[1]))
V = {'a': ((0, -13.5, 1.45), (0, 0, 1.75), 54), 'c': ((.9, -8.6, 1.2), (2.15, 0, 1.55), 54), 'd': ((-4.6, -9.5, 1.3), (-.4, 0, 1.5), 54)}
for k in sys.argv[3:]: t = time.time(); kamera(s, *V[k]); bild(s, f'/tmp/cyc/st_{k}.jpg'); print(k, 'Zeit', time.time()-t)
