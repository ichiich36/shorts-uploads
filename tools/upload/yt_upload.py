#!/usr/bin/env python3
"""YouTube-Upload direkt über die YouTube Data API v3 (eigenes Google-Projekt).

Zugänge aus Umgebungsvariablen: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_<KANAL>
(TECH, AUTOS, BODY, BAU, LIT). Kosten: 1.600 von 10.000 Einheiten pro Tag und Projekt (~6 Uploads).
ACHTUNG: Solange Google das Projekt nicht geprüft hat, landet jeder Upload gesperrt auf privat.

Beispiele:
  python3 tools/upload/yt_upload.py --channel lit --video-url <raw-url> --title "..." --description "..."
  python3 tools/upload/yt_upload.py --channel lit --file videos/x.mp4 --title "..." --privacy private --publish-at 2026-12-27T16:07:00Z
"""
import argparse
import json
import os
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import request  # noqa: E402

CHANNELS = ["tech", "autos", "body", "bau", "lit"]


def env(name):
    v = os.environ.get(name)
    if not v:
        raise SystemExit(f"Umgebungsvariable {name} fehlt (Ali legt sie in der Cloud-Umgebung an).")
    return v


def access_token(channel):
    r, _ = request("POST", "https://oauth2.googleapis.com/token", data={
        "client_id": env("YT_CLIENT_ID"), "client_secret": env("YT_CLIENT_SECRET"),
        "refresh_token": env(f"YT_REFRESH_{channel.upper()}"), "grant_type": "refresh_token"})
    return r["access_token"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", required=True, choices=CHANNELS)
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--video-url")
    src.add_argument("--file")
    ap.add_argument("--title", required=True)
    ap.add_argument("--description", default="")
    ap.add_argument("--tags", default="", help="kommagetrennt")
    ap.add_argument("--category", default="27", help="27 = Bildung, 28 = Wissenschaft & Technik")
    ap.add_argument("--privacy", default="public", choices=["public", "private", "unlisted"])
    ap.add_argument("--publish-at", help="ISO-Zeit UTC, nur mit --privacy private")
    a = ap.parse_args()

    path = a.file
    if a.video_url:
        tmp = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False)
        with urllib.request.urlopen(a.video_url, timeout=600) as r:
            tmp.write(r.read())
        tmp.close()
        path = tmp.name
    size = os.path.getsize(path)

    status = {"privacyStatus": a.privacy, "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True}
    if a.publish_at:
        status["privacyStatus"] = "private"
        status["publishAt"] = a.publish_at
    meta = {"snippet": {"title": a.title[:100], "description": a.description[:5000],
                        "categoryId": a.category,
                        "tags": [t.strip() for t in a.tags.split(",") if t.strip()]},
            "status": status}

    tok = access_token(a.channel)
    _, h = request("POST", "https://www.googleapis.com/upload/youtube/v3/videos",
                   params={"uploadType": "resumable", "part": "snippet,status"}, json_body=meta,
                   headers={"Authorization": f"Bearer {tok}", "X-Upload-Content-Type": "video/mp4",
                            "X-Upload-Content-Length": str(size)})
    upload_url = h["Location"]
    with open(path, "rb") as f:
        data = f.read()
    r, _ = request("PUT", upload_url, data=data,
                   headers={"Authorization": f"Bearer {tok}", "Content-Type": "video/mp4"})
    vid = r.get("id")
    print(f"OK YouTube {vid} https://youtube.com/shorts/{vid} Status: "
          + json.dumps(r.get("status", {}).get("privacyStatus")))


if __name__ == "__main__":
    main()
