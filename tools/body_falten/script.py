"""Narration script for 'How Your Body Works - Part 23: Why your fingers wrinkle in water' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Why do your fingers wrinkle in water? Most people think the skin soaks it up, like a sponge. Wrong. Your nerves do this. Part 23 of How Your Body Works."),
    ("B", "Cut a fingertip open. Thick skin on the outside. Under it, soft fat, full of tiny blood vessels. And in the middle, bone."),
    ("C", "Zoom in on the skin. Those spirals are sweat ducts, hundreds on one fingertip. After a few minutes, water slips inside."),
    ("D", "That seems to upset the salt balance. Nerves right next to the ducts start to fire."),
    ("E", "Their message to the blood vessels: squeeze! Muscle rings pull tight, and less blood gets through."),
    ("F", "So the fingertip shrinks from the inside. But the skin on top stays just as big. It has to fold, like a grape turning into a raisin."),
    ("G", "The proof? If the nerve is cut, the finger stays smooth. Just like a rubber duck."),
    ("H", "And wrinkles may even help. In one test, people with wrinkled fingers moved wet marbles faster. The grooves could drain water, like the tread on a tire."),
    ("I", "Where do yours wrinkle most: in the bath, or in the pool? Tell me below."),
    ("K", "Next: the tiny threads that float through your eye. Follow for part 24!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"trpc": 5, "cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"23": 3, "24": 3}  # numbers written as digits -> spoken syllables


def syllables(word):
    d = re.sub(r"[^0-9]", "", word)
    if d and not re.search("[a-z]", word.lower()):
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
