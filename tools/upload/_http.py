"""Kleine HTTP-Helfer ohne externe Pakete."""
import json
import urllib.error
import urllib.parse
import urllib.request


def request(method, url, params=None, data=None, json_body=None, headers=None, raw=False):
    if params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    headers = dict(headers or {})
    body = None
    if json_body is not None:
        body = json.dumps(json_body).encode()
        headers.setdefault("Content-Type", "application/json; charset=UTF-8")
    elif data is not None:
        body = data if isinstance(data, bytes) else urllib.parse.urlencode(data).encode()
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=600) as resp:
            content = resp.read()
            if raw:
                return resp
            return json.loads(content) if content else {}, resp.headers
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:2000]
        raise SystemExit(f"HTTP {e.code} bei {method} {url.split('?')[0]}: {detail}")
