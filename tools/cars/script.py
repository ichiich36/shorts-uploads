"""Narration script for 'How Cars Work - Part 8: Turbocharger' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "How does a tiny engine make big-engine power? Part 8 of our car series."),
    ("B", "Engines burn fuel, and every gram of gasoline needs about 15 grams of air. So more air means more power."),
    ("C", "Normally, the pistons just suck air in. A turbocharger forces more in, using wasted energy: hot exhaust gas."),
    ("D", "The exhaust spins a turbine, over 100,000 times a minute. A shaft links it to a second wheel on the intake side, the compressor."),
    ("E", "The compressor squeezes fresh air into the cylinders. At 1 bar of boost, almost twice as much air fits inside."),
    ("F", "But squeezing heats the air, and hot air is thin. So an intercooler cools it first, packing in even more oxygen."),
    ("G", "Too much boost could damage the engine, so a valve called the wastegate lets extra exhaust bypass the turbine."),
    ("H", "The catch: turbo lag. At low revs there's little exhaust, so the turbo needs a moment to spool up."),
    ("I", "Still, that's how a 1-liter turbo can match a 1.6-liter engine without one."),
    ("K", "Next: the electric motor, with full torque from a standstill. Follow for part 9!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"8": 1, "9": 1, "15": 2, "100000": 5, "1": 1, "16": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
