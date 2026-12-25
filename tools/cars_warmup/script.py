"""Narration script for 'How Cars Work - Part 29: Should you warm up your engine in winter' and timing helpers."""
import json
import re

SEGMENTS = [
    ('A', "It's 5 degrees outside, and you let the engine idle for 10 minutes. That can wash the oil off your cylinder walls. Part 29 of our car series."),
    ('B', "In a freezing cold engine, gasoline struggles to evaporate. So the computer runs it rich: the injectors spray extra fuel."),
    ('C', "Some of that fuel hits the cold cylinder walls as a liquid. And gasoline is a solvent. It thins the oil film, right where the piston rings slide."),
    ('D', "Idling drags this out, because it makes very little heat."),
    ('E', "So do this instead. Start the engine, and give it about 30 seconds. Now the pump has pushed oil to every bearing and both camshafts."),
    ('F', "Then drive off, gently. Under load, the engine warms up much faster than at idle. Low revs, no full throttle, for the first 5 to 15 minutes."),
    ('G', "Two exceptions. Old engines with a carburetor do need a warm-up. And in any car, clear the ice off the windows first."),
    ('I', "So what's your winter routine: remote start, or straight to the road? Tell me below."),
    ('K', "Next: why does your brake pedal shake? Follow for part 30!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3, "uv": 2}  # abbreviations are spoken letter by letter


NUM_SYL = {"5": 1, "10": 1, "15": 2, "29": 3, "30": 2}  # numbers written as digits (saves credits) -> spoken syllables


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
