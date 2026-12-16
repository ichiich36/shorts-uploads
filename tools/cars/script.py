"""Narration script for 'How Cars Work - Part 17: Engine Oil' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Why does your engine need oil? Part 17 of our car series."),
    ("B", "At 6000 RPM, every piston stops and turns around 200 times a second, and hits 60 miles per hour in between."),
    ("C", "Steel rubbing on steel at that speed would get red hot and seize the engine in minutes."),
    ("D", "So a pump, driven by the crankshaft, pushes oil at about 50 PSI through the filter and tiny drillings in the block."),
    ("E", "In the main bearings, the crank never touches metal. It floats on an oil film 10 times thinner than a human hair."),
    ("F", "Oil also cools. Jets spray it under each piston, because the top of a piston can pass 500 degrees."),
    ("G", "And it cleans. It grabs soot and metal dust, and the filter traps the big bits. That is why old oil turns black."),
    ("H", "5W-30 means: flows like a thin 5 on a cold morning, and protects like a 30 when hot."),
    ("I", "What is in your engine? 0W-20 or 5W-30?"),
    ("K", "Next: why does a manual car stall? Follow for part 18!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"17": 3, "18": 2, "6000": 3, "200": 3, "60": 2, "50": 2, "10": 1, "500": 3, "5w-30": 4, "5": 1, "30": 2, "0w-20": 4}  # numbers written as digits (saves credits) -> spoken syllables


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
