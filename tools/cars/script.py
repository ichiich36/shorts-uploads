"""Narration script for 'How Cars Work - Part 5: The Brakes' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "How can one foot stop a two-ton car? Part five of our car series."),
    ("B", "At sixty miles per hour, that car carries enough energy to lift itself about twelve stories. The brakes have to turn that energy into heat."),
    ("C", "It starts at the pedal. The pedal is a lever, so it multiplies your push about four times. Then a booster multiplies it again."),
    ("D", "That force pushes a piston in the master cylinder. Brake fluid barely compresses, so the pressure travels through thin lines to every wheel."),
    ("E", "Two separate circuits mean one leak can't take out all four brakes."),
    ("F", "At each wheel, a caliper uses a much wider piston, so the same pressure makes more force. Fifty pounds from your foot can become two tons."),
    ("G", "The caliper clamps two pads onto a disc that spins with the wheel. Friction turns the motion into heat, and the car slows."),
    ("H", "The front brakes do about seventy percent of the work, because the weight shifts forward when you stop. That's why front discs are bigger."),
    ("K", "Next: steering, and why your front wheels don't point the same way in a turn. Follow for part six!"),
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
