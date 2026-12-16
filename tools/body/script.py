"""Narration script for 'How Your Body Works - Part 9: Blood' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Your heart pumps about 7,000 liters of blood every day. So why doesn't a tiny paper cut drain you? Part 9 of How Your Body Works."),
    ("B", "You carry about 5 liters of blood. Look closer, and it's not just red liquid. It's packed with cells."),
    ("C", "Red blood cells carry oxygen. Each one is a tiny disc full of hemoglobin, a protein that grabs oxygen in your lungs and drops it off everywhere else."),
    ("D", "You make about 2 million new red blood cells every second, deep inside your bone marrow."),
    ("E", "White blood cells are the guards. They squeeze out of your blood vessels to hunt down germs."),
    ("F", "And platelets are the repair crew. When you cut yourself, they rush to the hole and stick together like a plug."),
    ("G", "Then fibers called fibrin weave a net over the plug. Red cells get trapped in it, a clot forms, and the bleeding stops."),
    ("H", "The yellow liquid carrying all of this is plasma. It's mostly water, and it moves salt, sugar, and heat around your body."),
    ("K", "Next: the immune system, the army inside you. Follow for part 10!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


# spoken syllables where the vowel-group rule is off (abbreviations, silent e, medical words)
SYL_OVERRIDE = {"rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "atria": 3, "sinoatrial": 5, "aorta": 3, "dioxide": 3,
                "pacemaker": 3, "valves": 1, "called": 1, "makes": 1, "ones": 1, "moves": 1, "times": 1, "comes": 1,
                "diaphragm": 3, "alveoli": 4, "shaped": 1, "wrapped": 1, "lungs": 1,
                "decides": 2, "becomes": 2, "packed": 1, "areas": 3, "doing": 2, "miles": 1, "trillion": 2, "bones": 1, "collagen": 3, "marrow": 2, "cartilage": 3, "stirrup": 2, "skeleton": 3, "honeycomb": 3, "switched": 1, "replaced": 2, "doesn't": 2, "doesnt": 2, "ph": 2, "cornea": 3, "retina": 3, "pupil": 2, "optic": 2, "upright": 2, "fills": 1, "leaves": 1, "squeeze": 1, "shrinks": 1, "widens": 2, "flexible": 3, "focuses": 3, "holds": 1, "turns": 1, "carry": 2, "fibers": 2, "million": 2, "electric": 3, "signal": 2, "cycles": 2, "minutes": 2, "hormone": 2, "dreams": 1, "eyelids": 2, "muscles": 2, "flushes": 2, "washes": 2, "rolls": 1, "waves": 1, "replays": 2, "stores": 1, "matters": 2, "rem": 1, "liters": 2, "hemoglobin": 4, "platelets": 2, "fibrin": 2, "plasma": 2, "germs": 1, "guards": 1, "vessels": 2, "squeeze": 1, "trapped": 1, "forms": 1, "stops": 1, "moves": 1, "sugar": 2, "drain": 1, "liquid": 2, "everywhere": 3, "memories": 3, "cleans": 1, "darts": 1, "dart": 1}
# numerals: spoken syllables keyed by the raw token without punctuation
NUM_SYL = {"6": 1, "1": 1, "3": 1, "15": 4, "2": 1, "7": 2, "120": 4, "8": 1, "90": 3, "4": 1, "5": 1, "9": 1, "7000": 4, "10": 1}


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
