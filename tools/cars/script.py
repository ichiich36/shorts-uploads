"""Narration script for 'How Cars Work - Part 10: EV battery' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "How does an electric car carry enough energy for 300 miles? Part 10 of our car series."),
    ("B", "Under the floor sits the battery pack: thousands of small lithium-ion cells, wired together."),
    ("C", "Every cell has 2 sides. The negative anode is made of graphite, the positive cathode of metal oxide."),
    ("D", "When you charge, lithium ions swim through the liquid electrolyte and park inside the graphite."),
    ("E", "When you drive, they swim back. Their electrons can't follow inside the cell, so they take the long way: through the motor."),
    ("F", "One cell gives about 4 volts. Around 100 cells in a row add up to 400 volts."),
    ("G", "A battery management system watches every cell, balances them, and liquid cooling keeps them from getting too hot."),
    ("H", "That's also why fast charging slows down after 80 percent: nearly full cells need a gentler current."),
    ("I", "The whole pack weighs over 1,000 pounds. Flat under the floor, it keeps the car low and stable in corners."),
    ("K", "Next: ABS, the brakes that refuse to lock. Follow for part 11!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"300": 3, "10": 1, "2": 1, "4": 1, "100": 3, "400": 3, "80": 2, "1000": 3, "11": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
