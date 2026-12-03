"""Narration script for 'How Cars Work - Part 6: Steering' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Why don't your front wheels point the same way in a turn? Part six of our car series."),
    ("B", "It starts at the steering wheel. Its shaft ends in a small gear, the pinion, meshed with a toothed bar: the rack."),
    ("C", "Turn the wheel, the pinion spins, and the rack slides sideways. Tie rods at each end push and pull the wheels, so they pivot."),
    ("D", "It's geared slow on purpose: on a typical car, fifteen degrees at the wheel turns the tires about one. Small corrections stay easy."),
    ("E", "Parking takes real force, so most cars add an electric motor. A sensor feels how hard you twist, and the motor helps."),
    ("F", "Now the trick. In a turn, each wheel rolls on its own circle around one shared center. The inner circle is smaller, so that wheel must turn more."),
    ("G", "The inner wheel might turn thirty-five degrees, the outer only about twenty-seven. Turn both the same, and the tires scrub sideways."),
    ("H", "Angled steering arms solve this automatically. It's called Ackermann steering, patented for horse carriages in eighteen eighteen."),
    ("K", "Next: suspension, and why a car without shock absorbers would keep bouncing. Follow for part seven!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3}  # abbreviations are spoken letter by letter


def syllables(word):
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
