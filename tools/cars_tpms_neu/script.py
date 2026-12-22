"""Narration script for 'How Cars Work - Part 25: Tire light in winter' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "First frost, and this yellow light pops up on your dash. Your tires are not flat. Part 25 of our car series."),
    ("B", "Air shrinks when it gets cold. A tire loses about 1 psi for every 10 degrees Fahrenheit the temperature drops."),
    ("C", "Each wheel has a small sensor on the valve stem, with its own battery. It radios the pressure to the car."),
    ("D", "Set your tires to 35 psi on a 70 degree afternoon, and at 30 degrees the next morning they only hold about 31."),
    ("E", "Some cars skip the sensors. They use the ABS wheel speed sensors: a soft tire is smaller, so it spins faster."),
    ("F", "In the US, the law says the light must come on once a tire is 25 percent below the recommended pressure."),
    ("G", "So a few cold nights in a row, and a tire that was already a little low crosses that line."),
    ("H", "Drive a few miles, the tires warm up, the pressure climbs, and the light goes out again. The air is still missing."),
    ("I", "Fill to the number on the door sticker, not the max on the tire. Do you check yours in winter? Tell me below."),
    ("K", "Next: why winter tires stop so much shorter. Follow for part 26!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"25": 3, "1": 1, "10": 1, "35": 3, "70": 2, "30": 2, "31": 3, "26": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
