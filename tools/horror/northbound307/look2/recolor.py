import numpy as np
from PIL import Image
SRC = '/tmp/ext/low-poly-characters-rigged-animated/textures/'
JOBS = {
 'conductor': ('rival_team_owner_augusto', [((191, 171, 142), (66, 72, 88), 48), ((107, 91, 73), (40, 43, 52), 30)]),
 'marta': ('crowd_spectator_old_woman_navy_blazer', [((40, 70, 100), (52, 96, 60), 38)]),
 'ivy': ('co_driver_fiona', [((43, 112, 53), (246, 196, 28), 45)]),
}
lum = lambda c: (0.3 * c[..., 0] + 0.59 * c[..., 1] + 0.11 * c[..., 2])
for out, (src, rules) in JOBS.items():
    a = np.asarray(Image.open(SRC + src + '.png').convert('RGBA')).astype(np.float32); rgb = a[..., :3].copy()
    top = np.zeros(rgb.shape[:2], bool); top[:236] = True
    for ref, tgt, tol in rules:
        ref = np.array(ref, np.float32); m = top & (np.linalg.norm(rgb - ref, axis=-1) < tol)
        k = (lum(rgb) / lum(ref))[..., None]; rgb[m] = np.clip(np.array(tgt, np.float32) * k, 0, 255)[m]
    a[..., :3] = rgb
    im = Image.fromarray(a.astype(np.uint8), 'RGBA').resize((1024, 2048), Image.BICUBIC)
    im.save(f'tex/{out}.png'); print(out)
