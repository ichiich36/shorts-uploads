"""Render an episode: python3 render.py episodes/NN_name
360x640 indexed frames -> RGB -> ffmpeg x3 nearest-neighbour to 1080x1920 @24 fps (720 frames = 30 s).
Writes <episode>/video_noaudio.mp4 and <episode>/events.json (SFX cues for audio.py)."""
import importlib.util, json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "engine"))
import px


def load(ep):
    spec = importlib.util.spec_from_file_location("episode", os.path.join(ep, "episode.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


if __name__ == "__main__":
    ep = sys.argv[1]
    m = load(ep)
    n = int(getattr(m, "DURATION", 30.0) * 24)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "360x640", "-r", "24",
                          "-i", "-", "-vf", "scale=1080:1920:flags=neighbor", "-c:v", "libx264", "-preset", "slow", "-crf", "14",
                          "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=0", os.path.join(ep, "video_noaudio.mp4")], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(px.to_rgb(m.frame(i / 24)).tobytes())
    p.stdin.close(); p.wait()
    import kit
    json.dump(sorted(kit.EV), open(os.path.join(ep, "events.json"), "w"))
    print(len(kit.EV), "sfx cues")
