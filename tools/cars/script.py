"""Narration script for 'How Cars Work - Part 11: ABS' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Why can you still steer when you slam on the brakes? Part 11 of our car series."),
    ("B", "Brake too hard on a wet or icy road, and the wheels lock. A locked tire slides, and a sliding tire can't steer."),
    ("C", "ABS stops that. Every wheel has a speed sensor: a toothed ring spins past a magnet, and each tooth sends a pulse."),
    ("D", "A small computer compares all 4 wheels, hundreds of times per second."),
    ("E", "If one wheel suddenly slows down much faster than the car, it's about to lock."),
    ("F", "So valves release the brake pressure on that wheel, let it spin up again, then squeeze once more."),
    ("G", "Release, hold, squeeze: up to 15 times per second. That's the buzzing you feel in the pedal."),
    ("H", "Why it works: a rolling tire grips the road better than a sliding one. So the car stops straight, and you can still steer."),
    ("I", "So in an emergency with ABS: stamp on the pedal as hard as you can, keep pushing, and steer around the danger."),
    ("K", "Next: airbags, from crash to cushion faster than a blink. Follow for part 12!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"11": 3, "4": 1, "15": 2, "12": 1}  # numbers written as digits (saves credits) -> spoken syllables


def syllables(word):
    d = re.sub(r"[^0-9]", "", word)
    if d:
        return NUM_SYL.get(d, 2 * len(d))
    w = re.sub(r"[^a-z]", "", word.lower())
    if w in SYL_OVERRIDE:
        return SYL_OVERRIDE[w]
    if not w:
        return 1
    groups = re.findall(r"[aeiouy]+", w)
    n = len(groups)
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def tokens():
    """List of dicts: seg, text (with punctuation), key, syl, brk (pause weight after word)."""
    out = []
    for seg, text in SEGMENTS:
        words = text.split()
        for i, w in enumerate(words):
            syl = sum(syllables(p) for p in w.split("-"))
            brk = 0.0
            if w.endswith((".", "?", "!")):
                brk = 1.0
            elif w.endswith(":"):
                brk = 0.7
            elif w.endswith(","):
                brk = 0.45
            out.append(dict(seg=seg, text=w, key=norm(w), syl=syl, brk=brk, last=(i == len(words) - 1)))
    return out


def estimate_timeline(rate_syl=4.6, pause_s=0.38, lead=0.15):
    """Rough timings (preview only): syllables per second plus pauses at punctuation."""
    t = lead
    tl = []
    for tok in tokens():
        d = tok["syl"] / rate_syl + 0.04
        tl.append(dict(tok, start=round(t, 3), end=round(t + d, 3)))
        t += d + pause_s * tok["brk"]
    return tl


def load_timeline(path="timeline.json"):
    with open(path) as f:
        return json.load(f)


class Timeline:
    def __init__(self, words, duration):
        self.words = words
        self.duration = duration

    def seg_range(self, seg):
        ws = [w for w in self.words if w["seg"] == seg]
        return ws[0]["start"], ws[-1]["end"]

    def seg_start(self, seg):
        return self.seg_range(seg)[0]

    def word(self, seg, key, nth=1):
        """(start, end) of the nth occurrence of key inside segment seg."""
        c = 0
        for w in self.words:
            if w["seg"] == seg and w["key"] == key:
                c += 1
                if c == nth:
                    return w["start"], w["end"]
        raise KeyError((seg, key, nth))


if __name__ == "__main__":
    tl = estimate_timeline()
    print(len(tl), "words, est. end", tl[-1]["end"])
    for seg, _ in SEGMENTS:
        ws = [w for w in tl if w["seg"] == seg]
        print(seg, ws[0]["start"], ws[-1]["end"])
