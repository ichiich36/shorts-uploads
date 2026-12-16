#!/usr/bin/env python3
"""Schneidet das laute Rauschen am Ende von Gemini-TTS-Audio ab.

Gemini-TTS haengt oft einen kurzen, lauten Breitband-Rauschstoss ans Ende (Peak > 0.9, Hochton-Anteil > 40 %).
Das Skript sucht ab dem Ende rueckwaerts den Beginn dieses Stosses (Fenster 10 ms), schneidet dort ab und blendet 40 ms aus.
Aufruf: python3 trim_tts_tail.py in.mp3 [out.mp3]     (ohne out: in.mp3 wird ersetzt, Original als in.orig.mp3)
Danach align.py laufen lassen (Dauer aendert sich).
"""
import subprocess, sys, shutil, numpy as np
SR = 24000

def load(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, np.float32)

def tail_cut(x, win=0.010):
    """Index (Sample) ab dem nur noch Rauschstoss/Stille folgt, oder len(x)."""
    n = int(win * SR); m = len(x) // n
    fr = np.fft.rfftfreq(n, 1 / SR)
    noisy, quiet = [], []
    for k in range(m):
        s = x[k * n:(k + 1) * n]
        rms = float(np.sqrt((s ** 2).mean())); sp = np.abs(np.fft.rfft(s * np.hanning(n)))
        hf = float(sp[fr > 4000].sum() / (sp.sum() + 1e-12))
        noisy.append(rms > 0.12 and hf > 0.35 and np.abs(s).max() > 0.5)
        quiet.append(rms < 0.02)
    i = m; seen = False
    for k in range(m - 1, -1, -1):
        if noisy[k]: seen = True; i = k
        elif quiet[k] and seen: i = k
        elif seen: break
        elif quiet[k]: i = k
        else: break
    if not seen: return len(x)
    # Stille direkt vor dem Stoss behalten (max 120 ms), Rest bleibt
    return min(len(x), i * n + int(0.12 * SR)) if False else i * n

def main():
    src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else src
    x = load(src); c = tail_cut(x)
    if c >= len(x):
        print("kein Rauschstoss am Ende gefunden", len(x) / SR); 
        if dst != src: shutil.copy(src, dst)
        return
    if dst == src: shutil.copy(src, src.replace(".mp3", ".orig.mp3"))
    y = x[:c].copy(); f = int(0.04 * SR); y[-f:] *= np.linspace(1, 0, f)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", dst], input=y.tobytes(), check=True)
    print(f"gekuerzt: {len(x)/SR:.2f} s -> {len(y)/SR:.2f} s (Rauschstoss ab {c/SR:.2f} s, {(len(x)-c)/SR:.2f} s entfernt)")

if __name__ == "__main__":
    main()
