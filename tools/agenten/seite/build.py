#!/usr/bin/env python3
"""Baut die Live-Seite „Kanal-Agenten“ (Artifact 3fbee72e-11ac-49b1-8151-e4defff28f0b) neu.
  python3 tools/agenten/seite/build.py /home/user/agenten-seite/index.html
Holt den Buffer-Plan (plan_daten.py) und setzt ihn mit agenten.json in tpl.html ein.
Danach mit publish_files (slug oben, base_version von get_artifact) hochladen; Datei muss unter /home/user liegen.
"""
import os, subprocess, sys
d = os.path.dirname(os.path.abspath(__file__))
plan = subprocess.run([sys.executable, os.path.join(d, "..", "plan_daten.py")], capture_output=True, text=True, check=True).stdout.strip()
s = open(os.path.join(d, "tpl.html")).read().replace("__DATA__", open(os.path.join(d, "agenten.json")).read().strip()).replace("__PLAN__", plan.replace("<", "\\u003c"))
out = sys.argv[1]
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w").write(s)
print("ok", out)
