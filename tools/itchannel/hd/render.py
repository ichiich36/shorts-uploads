"""python3 render.py episodes/NN  -> <episode>/video_noaudio.mp4 (1080x1920, 24 fps)"""
import importlib.util, os, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ep = sys.argv[1]
s = importlib.util.spec_from_file_location("episode", ep + "/episode.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)


def one(i):
    return m.frame(i / 24).tobytes()


if __name__ == "__main__":
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "360x640", "-r", "24", "-i", "-",
                          "-vf", "scale=1080:1920:flags=neighbor", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                          ep + "/video_noaudio.mp4"], stdin=subprocess.PIPE)
    with Pool() as pool:
        for b in pool.imap(one, range(int(m.DURATION * 24)), 4):
            p.stdin.write(b)
    p.stdin.close(); sys.exit(p.wait())
