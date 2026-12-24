"""Massblatt ablesen: legt ein 5-cm-Raster in Metern ueber einen Ausschnitt einer technischen Zeichnung (Linien alle 10 cm beschriftet).
  /tmp/bv/bin/python zeichnung.py blatt.png ziel.png --mass 394.1 --null 4868,667 --richtung -1 --u 0.9 -1.6 --v 0 1.55 [--px 760]
--mass = Bildpunkte je Meter (Radstand im Bild messen und durch den echten Radstand teilen), --null = Bildpunkt von u = 0 (Seite: Vorderachse, vorn/hinten: Mitte)
und v = 0 (Boden), --richtung -1 = u waechst im Bild nach links (Auto faehrt nach links). Blaetter gibt es frei bei drawingdatabase.com.
Die Zeichnung ist nur zum Messen da: nie ins Repo, nie in ein Video. Kontrolle danach mit demo/hauptauto.js (Seite, vorn, hinten) und der Zeichnung darueber."""
import argparse, cv2, numpy as np
a = argparse.ArgumentParser(); a.add_argument('blatt'); a.add_argument('ziel'); a.add_argument('--mass', type=float, required=True); a.add_argument('--null', required=True)
a.add_argument('--richtung', type=int, default=1); a.add_argument('--u', type=float, nargs=2, required=True); a.add_argument('--v', type=float, nargs=2, required=True); a.add_argument('--px', type=float, default=760); o = a.parse_args()
img = cv2.imread(o.blatt); ou, ov = map(float, o.null.split(',')); (u0, u1), (v0, v1), k = o.u, o.v, o.px; W, H = int(abs(u1-u0)*k), int((v1-v0)*k); s = (u1-u0)/W
mx = np.tile(ou+o.richtung*o.mass*(u0+s*np.arange(W)), (H, 1)); my = np.tile((ov-o.mass*(v1-np.arange(H)/k))[:, None], (1, W))
out = cv2.remap(img, np.float32(mx), np.float32(my), cv2.INTER_CUBIC, borderValue=(255, 255, 255))
for i in range(-120, 121):
    g = i*.05; c = (255, 190, 120) if i % 2 == 0 else (255, 235, 215); p, q = int((g-u0)/s), int((v1-g)*k)
    if 0 <= p < W: out[:, p] = np.minimum(out[:, p], c)
    if 0 <= q < H: out[q] = np.minimum(out[q], c)
    if i % 2 == 0:
        if 0 <= p < W: cv2.putText(out, f'{g:.1f}', (p+2, 12), 0, .42, (0, 0, 220), 1)
        if 0 <= q < H: cv2.putText(out, f'{g:.1f}', (2, q-2), 0, .42, (0, 0, 220), 1)
cv2.imwrite(o.ziel, out)
