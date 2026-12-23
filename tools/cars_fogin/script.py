"""Narration script for 'How Cars Work - Part 27: Why the windshield fogs up from the inside' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Cold morning. You start the car, and within a minute the windshield fogs up from the inside. Part 27 of our car series."),
    ("B", "That fog is water. Every breath you exhale carries moisture, and wet boots and jackets add even more. With four people inside, the glass fogs much faster."),
    ("C", "Outside, the cold air chills the glass. Warm, humid air in the cabin touches it, and below a temperature called the dew point, that air cannot hold its water anymore."),
    ("D", "It condenses into millions of tiny droplets. Together they scatter the light, and you cannot see through them."),
    ("E", "The fix is dry air. Your air conditioner pulls air over an ice-cold coil, so the moisture condenses there and drips out under the car."),
    ("F", "Then the heater warms that dry air back up, and warm, dry air soaks the droplets off the glass. That is why the defrost button turns the AC on, even in winter."),
    ("G", "Turn off recirculation. Cold outside air holds very little water."),
    ("H", "And keep the inside of the glass clean. Droplets cling to a dirty film much faster."),
    ("I", "Do you wipe it with your hand, or wait for the fan? Tell me below."),
    ("K", "Next: why old headlights turn yellow. Follow for part 28!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"27": 4, "28": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
