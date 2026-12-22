#!/usr/bin/env python3
"""Video fürs Posten auf 1440x2560 hochskalieren (Ali 22.12.: TikTok-Qualität war schlechter).

TikTok/Instagram/YouTube komprimieren 1080p-Uploads stark nach. Eine 1440p-Datei mit
höherer Bitrate landet dort in einer besseren Qualitätsstufe. Die Bitrate wird so gewählt,
dass die Datei unter ~90 MB bleibt (GitHub-Limit 100 MB, Raw-URL für Buffer).

    python3 tools/upload/hochskalieren.py ein.mp4 aus.mp4
"""
import json, subprocess, sys

ZIEL_MB = 90
MAX_KBPS = 16000


def dauer(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                        '-of', 'json', p], capture_output=True, text=True, check=True)
    return float(json.loads(r.stdout)['format']['duration'])


def main(src, dst):
    d = dauer(src)
    kbps = int(min(MAX_KBPS, ZIEL_MB * 8 * 1000 / d - 192))
    vf = 'scale=1440:2560:flags=lanczos,unsharp=5:5:0.35:5:5:0'
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', vf,
           '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
           '-crf', '16', '-maxrate', f'{kbps}k', '-bufsize', f'{kbps * 2}k',
           '-g', '60', '-movflags', '+faststart',
           '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', dst]
    subprocess.run(cmd, check=True)
    print(f'{dst}: 1440x2560, max {kbps} kbit/s, {d:.1f} s')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
