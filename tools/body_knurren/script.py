"""Narration script for 'How Your Body Works - Part 22: Why your stomach growls' and timing helpers."""
import json
import re

SEGMENTS = [
    ("A", "Dead silence in the library. Then your stomach roars. And the strange part: it can growl even when it is full. Part 22 of How Your Body Works."),
    ("B", "Cut it open. The wall is packed with muscle, three layers of it. They squeeze in slow waves, and push everything down."),
    ("C", "Zoom in. Thin muscle cells lie side by side. Between them, pacemaker cells set the beat: about three waves a minute."),
    ("D", "Each wave squeezes food, juice and swallowed air through a narrow gap. Air plus liquid, that is the growl."),
    ("E", "And often, it is not even your stomach. It is the small intestine, just below."),
    ("F", "So why is it louder when you are hungry? Food muffles the sound, like a drum stuffed with a pillow. Empty, the drum is hollow."),
    ("G", "Plus, an empty gut starts its cleaning shift. Every 90 minutes or so, strong waves sweep the leftovers out."),
    ("H", "A hormone called motilin helps to start it. Then you eat, and the cleaning stops."),
    ("I", "Where did yours growl the loudest: in class, or in bed? Tell me below."),
    ("K", "Next: why your fingers wrinkle in water. Follow for part 23!"),
]


def norm(w):
    return re.sub(r"[^a-z0-9'-]", "", w.lower())


SYL_OVERRIDE = {"trpc": 5, "cca": 3, "agm": 3, "rpm": 3, "ev": 2, "abs": 3, "ecu": 3, "mph": 3, "psi": 3, "esp": 3}  # abbreviations are spoken letter by letter


NUM_SYL = {"22": 3, "23": 3, "90": 2}  # numbers written as digits -> spoken syllables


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
