"""Narration script for 'How Your Body Works - Part 4: The Muscles' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "You have over 600 muscles, and not one of them can push. They can only pull. So how do you push a door open? Part 4 of How Your Body Works."),
    ("B", "A muscle is a bundle of long fibers. Inside each fiber, tiny threads lie side by side."),
    ("C", "When your brain sends a signal down a nerve, thick threads grab thin ones and pull, again and again, like a team hauling a rope."),
    ("D", "The fiber gets shorter and pulls on the bone."),
    ("E", "That's why muscles work in pairs. Your biceps pulls to bend your elbow. To straighten it, the triceps on the back pulls the other way."),
    ("F", "That's your push: a pull on the other side of the joint."),
    ("G", "Strength is teamwork too. To lift a pencil, only a few fibers fire. For a heavy bag, thousands of fibers join in."),
    ("H", "Every pull also makes heat. When you're cold, your muscles shiver to warm you up."),
    ("I", "And some muscles never wait for orders. Your heart beats on its own, and the muscles in your gut keep food moving."),
    ("K", "Next: your bones, and why your skeleton is alive. Follow for part 5!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1,
                "diaphragm": 3, "alveoli": 4, "shaped": 1, "wrapped": 1, "lungs": 1,
                "decides": 2, "becomes": 2, "packed": 1, "areas": 3, "doing": 2, "miles": 1, "trillion": 2, "bones": 1}
# numerals: spoken syllables keyed by the raw token without punctuation
NUM_SYL = {"600": 3, "4": 1, "5": 1}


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
