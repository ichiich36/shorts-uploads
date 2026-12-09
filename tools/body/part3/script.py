"""Narration script for 'How Your Body Works - Part 3: The Brain' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Your brain is only 2% of your body weight, but it burns 20% of your energy. What is it doing with all that power? Part 3 of How Your Body Works."),
    ("B", "It's packed with about 86 billion nerve cells called neurons, and they never stop talking."),
    ("C", "Each has short branches that pick up signals, and one long wire, the axon, that sends them on."),
    ("D", "A signal is a tiny electrical pulse, racing down the axon at up to 270 miles per hour."),
    ("E", "At the end is a gap called a synapse. The pulse can't jump it, so chemical messengers carry the signal across."),
    ("F", "Each neuron links to thousands of others, over 100 trillion connections. All that signaling uses most of that energy."),
    ("G", "Different areas have different jobs. The front plans and decides. The back handles what you see. The cerebellum keeps your balance, and the brainstem controls breathing and heart rate."),
    ("H", "And the wiring crosses over: the left side of your brain moves the right side of your body."),
    ("K", "Next: your muscles, and how a thought becomes a move. Follow for part 4!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1,
                "diaphragm": 3, "alveoli": 4, "shaped": 1, "wrapped": 1, "lungs": 1,
                "decides": 2, "becomes": 2, "packed": 1, "areas": 3, "doing": 2, "miles": 1, "trillion": 2}
# numerals: spoken syllables keyed by the raw token without punctuation
NUM_SYL = {"2": 3, "20": 4, "86": 3, "270": 6, "100": 3}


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
