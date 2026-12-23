#!/usr/bin/env python3
"""Tauscht das Video eines noch nicht gesendeten Buffer-Posts (editPost), Zeit, Titel und Text bleiben (außer mit --text-ersetzen).
Aufruf: python3 tools/upload/buffer_swap_video.py --niche bau --video-url <Raw-URL> --ids id1,id2,id3
Gesendete Posts werden übersprungen (nie neu posten). Danach zeigt es Status, Zeit und Dateiname je Post."""
import argparse, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import zeitplan as z
from seite_live import auffrischen  # noqa: E402
from video_repo import oeffentlich

ap = argparse.ArgumentParser()
ap.add_argument("--niche", required=True)
ap.add_argument("--video-url", required=True)
ap.add_argument("--ids", required=True)
ap.add_argument("--thumb-offset", type=int, default=4000)
ap.add_argument("--text-ersetzen", nargs=2, metavar=("ALT", "NEU"), help="Stelle in der Beschreibung ersetzen; ohne Treffer wird abgebrochen")
a = ap.parse_args()
key = z.buffer_key(a.niche)[1]
if not key:
    raise SystemExit("Buffer-Key fehlt")
a.video_url = oeffentlich(a.video_url)  # Video kommt aus shorts-videos
M = "mutation($i: EditPostInput!){editPost(input:$i){... on PostActionSuccess{post{id status dueAt}} ... on MutationError{message}}}"
Q = "query($id: PostId!){post(input:{id:$id}){id status channelService dueAt text assets{source status}}}"
for pid in [i.strip() for i in a.ids.split(",") if i.strip()]:
    p = z.gql(key, Q, {"id": pid})["post"]
    if p["status"] != "scheduled":
        print(f"{pid} {p['channelService']}: Status {p['status']}, übersprungen")
        continue
    if a.text_ersetzen:
        if a.text_ersetzen[0] not in p["text"]:
            raise SystemExit(f"{pid}: Text zum Ersetzen nicht gefunden, nichts geändert")
        p["text"] = p["text"].replace(*a.text_ersetzen, 1)
    inp = {"id": pid, "assets": [{"video": {"url": a.video_url, "metadata": {"thumbnailOffset": a.thumb_offset}}}],
           "dueAt": p["dueAt"], "mode": "customScheduled", "schedulingType": "automatic", "text": p["text"]}
    r = z.gql(key, M, {"i": inp})["editPost"]
    p2 = z.gql(key, Q, {"id": pid})["post"]
    print(f"{pid} {p['channelService']}: {'OK' if 'post' in r else 'FEHLER ' + str(r.get('message'))} -> "
          f"{p2['status']} {p2['dueAt']} {[x['source'].rsplit('/', 1)[-1] + ' ' + x['status'] for x in p2['assets']]}")
auffrischen()
