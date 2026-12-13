"""Narration script for 'How Cars Work - Part 13: Cooling' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Why doesn't your engine melt? Part 13 of our car series."),
    ("B", "Burning fuel makes an engine extremely hot. Inside the cylinders, the gas reaches over 2000 degrees."),
    ("C", "So a pump pushes coolant, mostly water, through channels inside the engine. The coolant soaks up the heat."),
    ("D", "Then the hot coolant flows to the radiator, at the front of the car. Thin metal fins and moving air carry the heat away."),
    ("E", "A fan pulls air through when you're stopped. At speed, the wind does the job."),
    ("F", "A valve called the thermostat picks the route. When the engine is cold, the coolant skips the radiator, so the engine warms up fast. At about 195 degrees, the valve opens."),
    ("G", "Then the cooled liquid returns to the engine, and the loop repeats, all day long."),
    ("H", "Your engine runs best near 200 degrees. If it gets much hotter, the coolant boils, and the engine can be damaged."),
    ("I", "So watch your temperature gauge, and never open a hot radiator cap."),
    ("K", "Next: fuel injection, and how the engine gets its fuel. Follow for part 14!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"13": 2, "14": 2, "2000": 3, "195": 5, "200": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
