"""One-command build for the voice series (tools/cars, tools/body).

    python3 tools/build.py tools/cars videos/HowCarsWork_Part8_Turbo.mp4

Runs inside the engine folder: align.py (if timeline.json is missing or older than voice.mp3),
render.py in N parallel ranges, sfx.py -> mix.wav, concat + 2-pass loudnorm -14 LUFS.
Prints duration and fails if the video is not > 62 s (TikTok pays only for > 1 min).
Stills stay manual: `python3 render.py stills 0 5 12 ...` in the engine folder.
"""
import json
import os
import subprocess
import sys

MIN_DUR = 62.0
LN = "loudnorm=I=-14:TP=-1.0:LRA=11"


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    eng, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    parts = int(sys.argv[3]) if len(sys.argv) > 3 else max(2, min(4, os.cpu_count() or 2))
    os.chdir(eng)
    if not os.path.exists('timeline.json') or os.path.getmtime('timeline.json') < os.path.getmtime('voice.mp3'):
        run([sys.executable, 'align.py', 'voice.mp3'])
    n, dur = json.loads(subprocess.check_output(
        [sys.executable, '-c', 'import json, render as R; print(json.dumps([R.N_FRAMES, R.DUR]))']).decode().strip().splitlines()[-1])
    step = -(-n // parts)
    procs = [subprocess.Popen([sys.executable, 'render.py', 'range', str(a), str(min(n, a + step)), f'part{i}.mp4'],
                              stdout=open(f'render_{i}.log', 'w'), stderr=subprocess.STDOUT)
             for i, a in enumerate(range(0, n, step))]
    run([sys.executable, 'sfx.py', 'voice.mp3'])
    if any(p.wait() for p in procs):
        sys.exit('render failed, see render_*.log')
    with open('parts.txt', 'w') as f:
        f.writelines(f"file 'part{i}.mp4'\n" for i in range(len(procs)))
    inp = ['-f', 'concat', '-safe', '0', '-i', 'parts.txt', '-i', 'mix.wav']
    stats = subprocess.run(['ffmpeg', '-hide_banner'] + inp + ['-af', LN + ':print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True, check=True).stderr
    m = json.loads(stats[stats.rindex('{'):])
    af = (f"{LN}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(['ffmpeg', '-y', '-v', 'error'] + inp + ['-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k',
                '-movflags', '+faststart', '-shortest', out])
    real = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]))
    for i in range(len(procs)):
        os.remove(f'part{i}.mp4')
    print(f'OK {out}  {real:.1f} s (render {dur:.1f} s, {n} frames)')
    if real <= MIN_DUR:
        sys.exit(f'TOO SHORT: {real:.1f} s <= {MIN_DUR} s -> longer outro (OUTRO in render.py) or more text')


if __name__ == '__main__':
    main()
