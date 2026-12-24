"""The real QR code of this episode: says "LIT WITHIN", version 2, level H (44 codewords: 16 data, 28 spare; up to 14 broken ones can be repaired).
M = dark modules, CW = codeword number per module (-1 = fixed pattern), SPARE = modules of the spare math blocks, HOLE = tiles that fall off."""
import numpy as np
ROWS = """#######..#..##.#..#######
#.....#..#.#....#.#.....#
#.###.#.#.##..#...#.###.#
#.###.#.#..######.#.###.#
#.###.#..#.###.##.#.###.#
#.....#...##....#.#.....#
#######.#.#.#.#.#.#######
............#...#........
...##.##...###.#.....##..
##..##...#..###.#.#######
#######.#...#..#...###..#
.#.#.....###.##..#..#.#.#
#...#####.......######.#.
#..##...#.#.##..#.#.#...#
##..###.#.##.##.#.##.####
#.#..#.###..#.##..#..##.#
#..##.###.#...#.#####....
........#.##...##...#####
#######.#.....###.#.#...#
#.....#..#..###.#...##...
#.###.#.##.#.##########..
#.###.#.######.##.#.#...#
#.###.#..#.##..#.####..##
#.....#...#..##.#....####
#######..##..#...#..#.#.#""".split()
N = 25
M = np.array([[c == "#" for c in r] for r in ROWS])
FIX = np.zeros((N, N), bool)
FIX[:9, :9] = FIX[:9, -8:] = FIX[-8:, :9] = FIX[16:21, 16:21] = True; FIX[6] = FIX[:, 6] = True
CW = np.full((N, N), -1); k = 0
c, up = N - 1, True
while c > 0:
    if c == 6:
        c -= 1
    for i in range(N):
        r = N - 1 - i if up else i
        for d in (0, 1):
            if not FIX[r, c - d]:
                CW[r, c - d] = k // 8 if k < 352 else -1; k += 1
    c -= 2; up = not up
SPARE = CW >= 16
FINDER = np.zeros((N, N), bool); FINDER[:7, :7] = FINDER[:7, -7:] = FINDER[-7:, :7] = True


def hole():
    """Break 14 whole codewords (the most this code can repair) in one ragged patch around the lower right."""
    cand = []
    for w in range(44):
        yy, xx = np.nonzero(CW == w); cand.append((np.hypot(yy.mean() - 17.0, xx.mean() - 19.5), w))
    lost = [w for _, w in sorted(cand)[:14]]
    h = np.isin(CW, lost); h[16:21, 16:21] = True      # the small helper square inside falls off as well
    return h, lost


HOLE, LOST = hole()
