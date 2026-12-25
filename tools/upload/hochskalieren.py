#!/usr/bin/env python3
"""Fertiges Video fürs Posten auf 1440x2560 bringen. Pflicht für ALLE Kanäle (QUALITAET.md Punkt 13).

Warum (gemessen 25.12.2026): Buffer reicht die Datei unverändert weiter, erst TikTok, Instagram und YouTube
rechnen sie klein. YouTube legt für 1440p-Uploads zusätzlich eine schärfere Fassung mit mehr Bitrate an.
Grenzen: unter 100 MB (GitHub) und unter 15 Mbit/s, sonst komprimiert Buffer selbst noch einmal.

    python3 tools/upload/hochskalieren.py ein.mp4 aus.mp4      # Video, das schon 1440 breit ist, wird nur geprüft/kopiert
    python3 tools/upload/hochskalieren.py --pruefen aus.mp4    # nur prüfen: Exit 1, wenn nicht postfertig
"""
import json
import os
import shutil
import subprocess
import sys

ZIEL_MB = 92
MAX_KBPS = 13500      # mit Ton sicher unter Buffers Grenze von 15 Mbit/s
MAX_MB, MAX_GESAMT_KBPS = 100, 15000


def info(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                        'stream=codec_name,width,height,pix_fmt,color_space:format=duration,size,bit_rate',
                        '-of', 'json', p], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    return {**d['streams'][0], **d['format']}


def maengel(p):
    """Liste der Gründe, warum die Datei nicht postfertig ist (leer = gut)."""
    i, m = info(p), []
    if (i['width'], i['height']) != (1440, 2560):
        m.append(f"{i['width']}x{i['height']} statt 1440x2560")
    if i['codec_name'] != 'h264' or i['pix_fmt'] != 'yuv420p':
        m.append(f"{i['codec_name']}/{i['pix_fmt']} statt h264/yuv420p")
    if int(i['size']) >= MAX_MB * 1e6:
        m.append(f"{int(i['size']) / 1e6:.0f} MB, erlaubt sind unter {MAX_MB}")
    if int(i['bit_rate']) >= MAX_GESAMT_KBPS * 1000:
        m.append(f"{int(i['bit_rate']) / 1e6:.1f} Mbit/s, ab 15 komprimiert Buffer selbst")
    return m


def main(src, dst):
    if not maengel(src):
        if os.path.abspath(src) != os.path.abspath(dst):
            shutil.copyfile(src, dst)
        print(f'{dst}: war schon postfertig, unverändert übernommen')
        return
    if os.path.abspath(src) == os.path.abspath(dst):
        raise SystemExit('Ein- und Ausgabe müssen verschiedene Dateien sein')
    i = info(src)
    d = float(i['duration'])
    kbps = int(min(MAX_KBPS, ZIEL_MB * 8 * 1000 / d - 192))
    # Farben: HD-Player erwarten bt709. Als bt601 markierte Videos umrechnen, sonst verschieben sich Farben.
    alt = i.get('color_space') in ('bt470bg', 'smpte170m')
    farbe = f":in_color_matrix={'bt601' if alt else 'bt709'}:out_color_matrix=bt709"
    breit, hoch = i['width'], i['height']
    schaerfe = ',unsharp=5:5:0.35:5:5:0' if breit < 1440 else ''
    if abs(breit / hoch - 9 / 16) > 0.002:
        raise SystemExit(f'{breit}x{hoch} ist nicht 9:16')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src,
                    '-vf', f'scale=1440:2560:flags=lanczos{farbe}{schaerfe}',
                    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                    '-crf', '16', '-maxrate', f'{kbps}k', '-bufsize', f'{kbps * 2}k', '-g', '60',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', dst], check=True)
    m = maengel(dst)
    if m:
        raise SystemExit(f'{dst} NICHT postfertig: ' + '; '.join(m))
    print(f"{dst}: 1440x2560, {int(info(dst)['bit_rate']) / 1e6:.1f} Mbit/s, {os.path.getsize(dst) / 1e6:.0f} MB, {d:.1f} s")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    if sys.argv[1] == '--pruefen':
        fehler = maengel(sys.argv[2])
        print('postfertig' if not fehler else 'NICHT postfertig: ' + '; '.join(fehler))
        sys.exit(1 if fehler else 0)
    main(sys.argv[1], sys.argv[2])
