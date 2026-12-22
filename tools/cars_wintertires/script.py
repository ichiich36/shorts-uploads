"""Narration script for 'How Cars Work - Part 26: Why winter tires stop shorter' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Same SUV, same speed, same ice. One stops almost 30 percent shorter. The only difference is the tires. Part 26 of our car series."),
    ("B", "Below about 45 degrees Fahrenheit, normal tire rubber turns hard, almost like a hockey puck. Hard rubber slides."),
    ("C", "Winter tires use a softer rubber with more silica. It stays flexible, even at 20 below."),
    ("D", "Now look at the tread. Thousands of tiny slits, called sipes, open up as the tire rolls and bite into the ice like little claws."),
    ("E", "The deep grooves fill with snow. And nothing grips snow better than snow, so the tire holds on."),
    ("F", "In independent tests on ice, winter tires often stop 20 to 30 percent shorter than all-season tires."),
    ("G", "They also help you steer. The car turns where you point it, instead of sliding straight ahead."),
    ("H", "Look for this symbol on the sidewall: a mountain with a snowflake. It means the tire passed a real snow test."),
    ("I", "Swap back in spring, because soft rubber wears fast in the heat. Do you run winter tires? Tell me below."),
    ("K", "Next: why your windshield fogs up from the inside. Follow for part 27!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"30": 2, "26": 3, "45": 4, "20": 2, "27": 4}  # numbers written as digits (saves credits) -> spoken syllables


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
