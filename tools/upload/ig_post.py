#!/usr/bin/env python3
"""Instagram-Reel direkt über die offizielle Instagram-API (Instagram-Login) posten.

Token je Kanal aus Umgebungsvariable IG_TOKEN_<KANAL> (TECH, AUTOS, BODY, BAU, LIT).
Host graph.instagram.com muss in der Umgebung freigegeben sein.

Beispiele:
  python3 tools/upload/ig_post.py --channel lit --video-url <raw-url> --caption "..."
  python3 tools/upload/ig_post.py --channel lit --check      # Konto + Tageslimit anzeigen
  python3 tools/upload/ig_post.py --channel lit --refresh    # Token-Laufzeit verlängern (60 Tage)
Nach einem Fehler nicht am selben Tag blind wiederholen: erst mit --check / im Profil nachsehen.
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import request  # noqa: E402

API = "https://graph.instagram.com"
CHANNELS = ["tech", "autos", "body", "bau", "lit"]


def token_for(channel):
    name = f"IG_TOKEN_{channel.upper()}"
    tok = os.environ.get(name)
    if not tok:
        raise SystemExit(f"Umgebungsvariable {name} fehlt (Ali legt sie in der Cloud-Umgebung an).")
    return tok


def auth(tok):
    return {"Authorization": f"Bearer {tok}"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", required=True, choices=CHANNELS)
    ap.add_argument("--video-url")
    ap.add_argument("--caption", default="")
    ap.add_argument("--thumb-offset", type=int, default=None, help="Vorschaubild in ms")
    ap.add_argument("--no-feed", action="store_true", help="Reel nicht im Feed teilen")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--refresh", action="store_true")
    a = ap.parse_args()
    tok = token_for(a.channel)

    if a.refresh:
        r, _ = request("GET", f"{API}/refresh_access_token",
                       params={"grant_type": "ig_refresh_token", "access_token": tok})
        same = r.get("access_token") == tok
        print(f"Token verlängert, gültig noch {r.get('expires_in', 0) // 86400} Tage."
              + ("" if same else " ACHTUNG: neues Token ausgegeben, Ali muss IG_TOKEN_"
                 + a.channel.upper() + " ersetzen (Wert hier nicht angezeigt)."))
        return

    me, _ = request("GET", f"{API}/me", params={"fields": "user_id,username,account_type"}, headers=auth(tok))
    ig_id = me["user_id"]
    if a.check:
        lim, _ = request("GET", f"{API}/{ig_id}/content_publishing_limit",
                         params={"fields": "quota_usage,config"}, headers=auth(tok))
        print(f"Konto {me.get('username')} ({me.get('account_type')}), id {ig_id}; Limit: {lim.get('data')}")
        return
    if not a.video_url:
        raise SystemExit("--video-url fehlt")

    body = {"media_type": "REELS", "video_url": a.video_url, "caption": a.caption,
            "share_to_feed": not a.no_feed}
    if a.thumb_offset is not None:
        body["thumb_offset"] = a.thumb_offset
    c, _ = request("POST", f"{API}/{ig_id}/media", json_body=body, headers=auth(tok))
    cid = c["id"]
    print(f"Container {cid} angelegt ({me.get('username')}), warte auf Verarbeitung …", flush=True)

    status = None
    for _ in range(20):  # bis 10 Minuten
        time.sleep(30)
        s, _ = request("GET", f"{API}/{cid}", params={"fields": "status_code,status"}, headers=auth(tok))
        status = s.get("status_code")
        if status in ("FINISHED", "ERROR", "EXPIRED", "PUBLISHED"):
            break
    if status != "FINISHED":
        raise SystemExit(f"Container {cid} nicht fertig: {status} {s.get('status', '')}")

    p, _ = request("POST", f"{API}/{ig_id}/media_publish", json_body={"creation_id": cid}, headers=auth(tok))
    mid = p["id"]
    info, _ = request("GET", f"{API}/{mid}", params={"fields": "permalink,media_product_type"}, headers=auth(tok))
    print(f"OK Reel {mid} {info.get('permalink', '')}")


if __name__ == "__main__":
    main()
