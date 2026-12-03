"""Narration script for 'How Your Body Works - Part 2: The Lungs' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Your lungs can't pull in air on their own. So how do you breathe 20,000 times a day? Part 2 of How Your Body Works."),
    ("B", "Meet the diaphragm, a dome-shaped muscle under your lungs."),
    ("C", "When it tightens, it flattens and moves down, and muscles between your ribs lift them up and out. Your chest gets bigger, the pressure drops, and air rushes in."),
    ("D", "To breathe out, it just relaxes, and your stretchy lungs spring back and push the air out."),
    ("E", "Air flows down your windpipe, which splits into two bronchi, then into smaller and smaller branches, like an upside-down tree."),
    ("F", "At the end sit about 480 million tiny air sacs called alveoli, each wrapped in tiny blood vessels. Their walls are just one cell thick."),
    ("G", "So oxygen slips into your blood, and carbon dioxide slips out, to leave with your next breath."),
    ("H", "And what makes you breathe? Mostly rising carbon dioxide, not low oxygen. Your brainstem senses it and keeps you breathing, even while you sleep."),
    ("K", "Next: the brain, the boss behind all of this. Follow for part 3!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1,
                "diaphragm": 3, "alveoli": 4, "shaped": 1, "wrapped": 1, "lungs": 1}
# numerals: spoken syllables keyed by the raw token without punctuation
NUM_SYL = {"20000": 4, "480": 5}


def syllables(word):
    d = re.sub(r"[^0-9]", "", word)
    if d and d in NUM_SYL:
        return NUM_SYL[d]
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
    txt = " ".join(t for _, t in SEGMENTS)
    print(len(txt), "chars", len(txt.split()), "words")
    tl = estimate_timeline()
    print(len(tl), "words, est. end", tl[-1]["end"])
    if len(__import__("sys").argv) > 1:
        print(txt)
