"""Refresh Google Play download counts in data/apps.json.

Run by .github/workflows/play-stats.yml once a week. Keeps the old value
for any app whose page can't be read, so a Play Store layout change never
blanks the site.
"""
import datetime
import json
import pathlib
import re
import urllib.request

DATA = pathlib.Path(__file__).resolve().parent.parent / "data" / "apps.json"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
PATTERN = re.compile(r">([\d.,]+[KMB]?\+)</div><div[^>]*>Downloads<")


def downloads(pkg):
    url = f"https://play.google.com/store/apps/details?id={pkg}&hl=en&gl=US"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        html = r.read().decode("utf-8", "replace")
    m = PATTERN.search(html)
    return m.group(1) if m else None


data = json.loads(DATA.read_text(encoding="utf-8"))
changed = False
for pkg, app in data["apps"].items():
    try:
        new = downloads(pkg)
    except Exception as e:  # network hiccup: keep the old value
        print(f"{pkg}: fetch failed ({e})")
        continue
    print(f"{pkg}: {app.get('downloads')} -> {new}")
    if new and new != app.get("downloads"):
        app["downloads"] = new
        changed = True

if changed:
    data["updated"] = datetime.date.today().isoformat()
    DATA.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
print("changed" if changed else "no change")
