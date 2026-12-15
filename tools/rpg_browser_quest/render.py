"""Render frames: 360x640 indexed -> RGB -> ffmpeg x3 nearest-neighbour to 1080x1920 @24 fps. Writes sfx events to events.json."""
import json, subprocess, sys
import scenes, px
N = 720
out = sys.argv[1] if len(sys.argv) > 1 else "video_noaudio.mp4"
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "360x640", "-r", "24",
                      "-i", "-", "-vf", "scale=1080:1920:flags=neighbor", "-c:v", "libx264", "-preset", "slow", "-crf", "14",
                      "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=0", out], stdin=subprocess.PIPE)
for i in range(N):
    p.stdin.write(px.to_rgb(scenes.frame(i / 24)).tobytes())
p.stdin.close(); p.wait()
json.dump(sorted(scenes.EV), open("events.json", "w"))
print(len(scenes.EV), "events")
