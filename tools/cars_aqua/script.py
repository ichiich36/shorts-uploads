"""Narration script for 'How Cars Work - Part 22: Hydroplaning' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "At 55 miles per hour, a tenth of an inch of water can lift your front tires right off the road. Part 22 of our car series."),
    ("B", "That is hydroplaning. Each tire has to push the water out of its way, and the tread is the only escape route."),
    ("C", "At 50 miles per hour, one tire clears around 30 liters, almost 8 gallons, of water every single second. That's a full bucket, every second, per tire."),
    ("D", "Now the wet Autobahn. The water piles up into a wedge in front of each front tire."),
    ("E", "Go faster, and the wedge slides under the tread. The contact patch shrinks to zero. Steering goes light, and the car keeps sliding straight."),
    ("F", "Inside the tread, the grooves work like pumps. A new tire has 8 millimeters of depth, and the water shoots out to the sides."),
    ("G", "At the legal 1.6 millimeters, the grooves fill up instantly, and the tire floats much earlier. Many experts say swap at 3 millimeters."),
    ("H", "If it happens, don't brake and don't yank the wheel. Ease off the gas, keep it straight, and wait for the grip to come back."),
    ("I", "Heavy rain: wide tires or narrow tires? Tell me below."),
    ("K", "Follow for part 23!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"55": 3, "22": 3, "23": 3, "50": 2, "30": 2, "8": 1, "16": 4, "3": 1}  # numbers written as digits (saves credits) -> spoken syllables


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
