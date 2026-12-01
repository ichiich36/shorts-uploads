"""Narration script for 'How Your Body Works - Part 1: The Heart' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Your heart beats about a hundred thousand times a day. So what actually happens in just one beat? Part one of How Your Body Works."),
    ("B", "Your heart is a muscle about the size of your fist, with four chambers: two atria on top, two ventricles below."),
    ("C", "The right side collects blood coming back from your body. It's low on oxygen, so the right ventricle pumps it to your lungs."),
    ("D", "There, it drops off carbon dioxide, picks up fresh oxygen, and flows back into the left side of your heart."),
    ("E", "The left ventricle has the thickest wall, because it has to push that blood through the aorta to your whole body."),
    ("F", "Four valves work like one-way doors. When they snap shut, you hear your heartbeat: lub, dub."),
    ("G", "And the signal? It comes from a tiny spot called the sinoatrial node, your built-in pacemaker. Its electrical spark makes the top chambers squeeze first, then the bottom ones."),
    ("H", "At rest, your heart moves about five liters of blood every minute. That's roughly all the blood in your body."),
    ("K", "Next: the lungs, and how you breathe about twenty thousand times a day. Follow for part two!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1}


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
    txt = " ".join(t for _, t in SEGMENTS)
    print(len(txt), "chars", len(txt.split()), "words")
    tl = estimate_timeline()
    print(len(tl), "words, est. end", tl[-1]["end"])
    if len(__import__("sys").argv) > 1:
        print(txt)
