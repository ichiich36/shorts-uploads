"""Narration script for 'How Cars Work - Part 22: Hydroplaning' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Every red light, the same ear-splitting squeal. And your brakes might be perfectly fine. Part 23 of our car series."),
    ("B", "Inside each wheel, a cast iron rotor spins at about 800 RPM at highway speed. The caliper squeezes two pads against it."),
    ("C", "But the pad never slides smoothly. It grabs and slips thousands of times a second, like a violin bow on a string."),
    ("D", "Now the stop at the light. You press the pedal, and the brake line jumps to around 400 PSI."),
    ("E", "Rotor, pads and caliper start to ring together, somewhere between 2 and 12 kilohertz, right where your hearing is sharpest."),
    ("F", "Inside the caliper, the piston pushes the pad. A thin shim and some grease on its back soak up that vibration."),
    ("G", "One squeal is on purpose. A small steel tab touches the rotor when only 3 millimeters of pad are left. That is your wear warning."),
    ("H", "Squeal on a damp morning is just surface rust. But if it turns into grinding, that is metal on metal. Get it checked."),
    ("I", "Daily driver: ceramic pads or semi-metallic? Tell me below."),
    ("K", "Follow for part 24!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"23": 3, "24": 3, "800": 3, "400": 3, "2": 1, "12": 1, "3": 1}  # numbers written as digits (saves credits) -> spoken syllables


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
