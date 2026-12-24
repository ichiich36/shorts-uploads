"""Narration script for 'How Your Body Works - Part 21: Why ice cream hurts your teeth' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "One bite of ice cream, and a lightning bolt shoots through your tooth. Why does cold hurt a tooth that looks perfectly fine? Part 21 of How Your Body Works."),
    ("B", "Cut the tooth open. The outside is enamel, the hardest material in your body. It has no living cells and no nerves, so enamel itself feels nothing."),
    ("C", "Underneath is dentin, and dentin is full of holes. Every square millimeter hides tens of thousands of tiny tubes, far thinner than a hair."),
    ("D", "The tubes are filled with fluid, and they lead straight to the pulp, the soft living core with blood vessels and nerves."),
    ("E", "Normally, enamel and gum keep them sealed. But where enamel wears thin, or the gum pulls back, the tubes lie open."),
    ("F", "Now the ice cream arrives. The cold makes the fluid shrink and shift inside the tubes. That tiny movement tugs on the nerve endings, and they fire."),
    ("G", "And in 2021, researchers found a second alarm. The cells that build dentin carry their own cold sensor, a protein called TRPC5."),
    ("H", "The signal races to your brain, and it arrives as one thing: sharp pain. Once the tooth warms up, the fluid settles, and the pain fades within seconds."),
    ("I", "Do you bite your ice cream, or only lick it? Tell me below."),
    ("K", "Next: why your stomach growls. Follow for part 22!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"trpc": 5, "cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"21": 3, "22": 3, "2021": 5}  # numbers written as digits -> spoken syllables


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
