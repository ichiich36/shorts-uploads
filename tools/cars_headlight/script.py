"""Narration script for 'How Cars Work - Part 28: Why old headlights turn yellow' (style mix) and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "These old headlights give just 22 percent of the light of new ones, and the bulbs are fine. Part 28 of our car series."),
    ("B", "The problem is the lens. In the 1980s, headlights switched from glass to polycarbonate. Light and tough. But sunlight destroys it."),
    ("C", "So the factory adds a clear hard coat, thinner than a human hair, that blocks the ultraviolet rays."),
    ("D", "After years in the sun, that coat wears thin, cracks, and peels. Now UV hits bare plastic and snaps its long molecules, and the surface turns yellow and cloudy."),
    ("E", "The light from the bulb scatters in that haze. Less reaches the road, and more becomes glare."),
    ("F", "The fix: wet sand the dead layer off, with finer and finer grit, up to 3,000. Then polish it until it is clear."),
    ("G", "But now the plastic is naked. Skip the new UV coating, and the yellow can be back within months."),
    ("H", "In tests, restored lenses got back to about 70 percent. New original headlights: 100."),
    ("I", "Would you sand them, or buy new ones? Tell me below."),
    ("K", "Next: should you warm up your engine in winter? Follow for part 29!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3, "uv": 2}  # abbreviations are spoken letter by letter


NUM_SYL = {"28": 3, "29": 3, "22": 3, "1980": 5, "3000": 3, "70": 3, "100": 3}  # numbers written as digits (saves credits) -> spoken syllables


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
