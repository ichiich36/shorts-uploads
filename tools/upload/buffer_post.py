#!/usr/bin/env python3
"""Ein Video über Buffer (eigene API) auf TikTok, YouTube und Instagram einer Nische posten.

Ein Buffer-Konto pro Nische, je mit TikTok + YouTube + Instagram (Ali, 09.12.2026).
API-Schlüssel je Konto als Umgebungsvariable BUFFER_KEY_<NISCHE> (TECH, AUTOS, BODY, BAU, LIT).
Host api.buffer.com muss in der Cloud-Umgebung freigegeben sein. Werte nie ins Repo.

Beispiele:
  python3 tools/upload/buffer_post.py --niche lit --list
  python3 tools/upload/buffer_post.py --niche lit --video-url <raw-url> --text "Caption #tags" \
      --title "Titel #shorts" [--networks tiktok,youtube,instagram] [--due-at 2026-12-27T17:07:00+01:00]
Ohne --due-at wird sofort gepostet (shareNow). Pro Netzwerk genau ein Versuch; nach ~1 min mit --status <ids> prüfen (TikTok braucht manchmal länger).
Getestet 09.12.2026: Bau 08 Petra + Lit 04 auf allen 3 Netzwerken erfolgreich.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import request  # noqa: E402
from seite_live import auffrischen  # noqa: E402
from video_repo import oeffentlich, postfertig  # noqa: E402

API = "https://api.buffer.com"
NICHES = ["tech", "autos", "body", "bau", "lit", "fly", "story"]
YT_CATEGORY = {"tech": "28", "autos": "28", "body": "27", "bau": "27", "lit": "22", "fly": "28", "story": "1"}


def gql(key, query, variables=None):
    r, _ = request("POST", API, json_body={"query": query, "variables": variables or {}},
                   headers={"Authorization": f"Bearer {key}"})
    if r.get("errors"):
        raise SystemExit("Buffer-Fehler: " + json.dumps(r["errors"], ensure_ascii=False)[:1500])
    return r["data"]


def channels(key):
    orgs = gql(key, "query { account { organizations { id name } } }")["account"]["organizations"]
    out = []
    for o in orgs:
        q = "query($o: OrganizationId!) { channels(input: {organizationId: $o}) { id name service isLocked isDisconnected } }"
        for c in gql(key, q, {"o": o["id"]})["channels"]:
            c["org"] = o["name"]
            out.append(c)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--niche", required=True, choices=NICHES)
    ap.add_argument("--list", action="store_true", help="Kanäle des Kontos anzeigen")
    ap.add_argument("--status", help="Post-IDs (kommagetrennt) prüfen: sent/sending/error + Link")
    ap.add_argument("--video-url")
    ap.add_argument("--text", default="", help="Caption (TikTok/Instagram) bzw. Beschreibung (YouTube)")
    ap.add_argument("--title", default="", help="YouTube-Titel (Pflicht für YouTube) und TikTok-Titel")
    ap.add_argument("--networks", default="tiktok,youtube,instagram")
    ap.add_argument("--thumb-offset", type=int, default=None, help="Vorschaubild in ms")
    ap.add_argument("--due-at", help="ISO-Zeit mit Offset; ohne = sofort")
    ap.add_argument("--privacy", default="public", choices=["public", "private", "unlisted"])
    a = ap.parse_args()

    var = f"BUFFER_KEY_{a.niche.upper()}"
    alias = {"bau": "BUFFER_KEY_HOWITWASBUILT", "lit": "BUFFER_KEY_LITWITHIN", "story": "Story"}.get(a.niche)
    key = os.environ.get(var) or (alias and os.environ.get(alias))
    if not key:
        raise SystemExit(f"Umgebungsvariable {var} fehlt (Ali legt sie in den Projekt-Einstellungen an).")

    if a.status:
        q = "query($id: PostId!) { post(input: {id: $id}) { id status channelService externalLink error { message } } }"
        for pid in a.status.split(","):
            p = gql(key, q, {"id": pid.strip()})["post"]
            err = (p.get("error") or {}).get("message") or ""
            print(f"{p['channelService']:<10} {p['id']} {p['status']} {p.get('externalLink') or ''} {err}")
        return

    chans = channels(key)
    if a.list:
        for c in chans:
            print(f"{c['service']:<10} {c['id']}  {c['name']}  ({c['org']})"
                  + ("  GESPERRT" if c.get("isLocked") else "") + ("  GETRENNT" if c.get("isDisconnected") else ""))
        return
    if not a.video_url:
        raise SystemExit("--video-url fehlt")

    video = {"url": oeffentlich(a.video_url)}  # shorts-uploads wird privat: Video kommt aus shorts-videos
    postfertig(video["url"])  # nur 1440x2560 geht raus (QUALITAET.md Punkt 13)
    if a.thumb_offset is not None:
        video["metadata"] = {"thumbnailOffset": a.thumb_offset}
    mutation = """mutation($input: CreatePostInput!) { createPost(input: $input) {
      ... on PostActionSuccess { post { id status dueAt } }
      ... on MutationError { message } } }"""

    failed = False
    for net in [n.strip() for n in a.networks.split(",") if n.strip()]:
        match = [c for c in chans if c["service"] == net and not c.get("isDisconnected")]
        if not match:
            print(f"{net}: kein verbundener Kanal in diesem Buffer-Konto, übersprungen")
            failed = True
            continue
        meta = {
            "tiktok": {"tiktok": {"title": a.title[:90], "isAiGenerated": True}},
            "youtube": {"youtube": {"type": "short", "title": a.title[:100], "categoryId": YT_CATEGORY[a.niche],
                                    "privacy": a.privacy, "madeForKids": False, "isAiGenerated": True}},
            "instagram": {"instagram": {"type": "reel", "shouldShareToFeed": True, "isAiGenerated": True}},
        }.get(net, {})
        inp = {"channelId": match[0]["id"], "text": a.text, "schedulingType": "automatic",
               "mode": "customScheduled" if a.due_at else "shareNow",
               "assets": [{"video": video}], "metadata": meta}
        if a.due_at:
            inp["dueAt"] = a.due_at
        res = gql(key, mutation, {"input": inp})["createPost"]
        if "post" in res:
            p = res["post"]
            print(f"{net}: OK Post {p['id']} Status {p['status']} {p.get('dueAt') or ''}")
        else:
            print(f"{net}: FEHLER {res.get('message')}")
            failed = True
    auffrischen()
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
