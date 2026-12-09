"""Narration script for 'How Your Body Works - Part 5: The Bones' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Your skeleton feels like dead stone. But it's alive, and about every 10 years you get an almost new one. Part 5 of How Your Body Works."),
    ("B", "You're born with around 300 bones. As you grow, many of them fuse, and adults end up with 206."),
    ("C", "A bone isn't solid. A hard outer shell wraps a light honeycomb inside: strong, but much lighter."),
    ("D", "It's built from tough collagen fibers packed with calcium crystals. Collagen lets it bend a little, calcium stops it from crushing."),
    ("E", "And bone is full of living cells. Some dissolve old bone, others build fresh bone in its place, every day."),
    ("F", "Deep inside, the soft marrow is a factory. It makes millions of new red blood cells every second."),
    ("G", "Break a bone, and the repair starts: a blood clot, then a soft bridge of cartilage, then new hard bone."),
    ("H", "Your bones also store calcium. When your blood needs some, they release it."),
    ("I", "Your smallest bone, the stirrup in your ear, is about the size of a grain of rice. Your thigh bone is about a quarter of your height."),
    ("K", "Next: your stomach, and why it doesn't digest itself. Follow for part 6!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1,
                "diaphragm": 3, "alveoli": 4, "shaped": 1, "wrapped": 1, "lungs": 1,
                "decides": 2, "becomes": 2, "packed": 1, "areas": 3, "doing": 2, "miles": 1, "trillion": 2, "bones": 1, "collagen": 3, "marrow": 2, "cartilage": 3, "stirrup": 2, "skeleton": 3, "honeycomb": 3}
# numerals: spoken syllables keyed by the raw token without punctuation
NUM_SYL = {"10": 1, "5": 1, "300": 3, "206": 4, "6": 1}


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
