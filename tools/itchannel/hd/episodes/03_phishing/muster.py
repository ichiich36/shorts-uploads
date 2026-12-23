"""Design sample for Ali (QUALITAET.md 10): 4 stills = Totale, Hauptmotiv, Nahaufnahme, Umgebung -> /tmp/it_muster.jpg"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import scene as S

shots = [S.frame(1.0, 240, 430, "calm", True, 1.2, "FAKE EMAIL?"),
         S.frame(2.0, 290, 470, "scared", True, 1.5, "CHECK FROM", "1"),
         S.close(0.0, "SPOT FAKE", "2", mag=S.SPOT["from"]),
         S.frame(3.0, 0, 300, "calm", False, 1.0, None)]
o = Image.new("RGB", (2 * 720 + 20, 2 * 1280 + 20), (255, 255, 255))
for i, f in enumerate(shots):
    o.paste(Image.fromarray(f).resize((720, 1280), Image.NEAREST), ((i % 2) * 740, (i // 2) * 1300))
o.save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/it_muster.jpg", quality=90)
