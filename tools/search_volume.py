#!/usr/bin/env python3
"""Search volume for Trend Room topics (docs/playbooks/trend-room.md).

    tools/.venv/bin/python tools/search_volume.py <YYYY-MM-DD>          # every topic of that day
    tools/.venv/bin/python tools/search_volume.py --keyword "meta ads"  # one keyword, printed

Reads each topic's `keyword` from analysis.json (and custom/*.json), writes trends/<date>/volumes.json:
  { "<keyword>": { keyword, source, monthly, level, cpcInr, competition, trend, related, checkedAt, note } }

Sources, best first:
  1. dataforseo  — real Google Ads monthly search volume for India, CPC and competition.
                   Needs secrets/dataforseo.json = {"login": "...", "password": "..."} (paid per lookup, ~US$0.075
                   per batch of up to 1,000 keywords). The owner adds the key; never ask for it in chat.
  2. autocomplete — free ESTIMATE from Google's autocomplete for India: how many related searches people type.
                   No numbers; `level` only (high / medium / low / none). Always labelled as an estimate.
Google Trends is not used: it rate-limits (HTTP 429) automated requests.
"""
from __future__ import annotations

import base64
import json
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

sys.path.insert(0, str(Path(__file__).parent))
from studio_paths import CODE_ROOT, CONTENT_ROOT  # noqa: E402

IST = timezone(timedelta(hours=5, minutes=30))
SUGGEST = "https://suggestqueries.google.com/complete/search"
DFS = "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live"
INDIA = 2356  # DataForSEO location code


def now() -> str:
    return datetime.now(IST).isoformat(timespec="seconds")


def dataforseo_key():
    f = CODE_ROOT / "secrets" / "dataforseo.json"
    if not f.exists():
        return None
    k = json.loads(f.read_text())
    return (k["login"], k["password"]) if k.get("login") and k.get("password") else None


def suggest(q: str) -> list[str]:
    r = requests.get(SUGGEST, params={"client": "firefox", "hl": "en", "gl": "in", "q": q}, timeout=10,
                     headers={"User-Agent": "Mozilla/5.0"})
    r.raise_for_status()
    return [s for s in r.json()[1] if s.strip().lower() != q.strip().lower()]


def autocomplete(keyword: str) -> dict:
    """Demand estimate: related searches for the keyword and for 3 intent modifiers."""
    related = suggest(keyword)
    deep = 0
    for mod in ("how to", "india", "cost"):
        q = f"{mod} {keyword}" if mod == "how to" else f"{keyword} {mod}"
        try:
            deep += 1 if suggest(q) else 0
        except requests.RequestException:
            pass
        time.sleep(0.25)
    n = len(related)
    level = "high" if n >= 8 and deep >= 2 else "medium" if n >= 4 else "low" if n else "none"
    return {
        "keyword": keyword, "source": "autocomplete", "monthly": None, "level": level,
        "cpcInr": None, "competition": None, "trend": None, "related": related[:8], "checkedAt": now(),
        "note": f"Estimate: {n} related searches in Google India autocomplete; no volume numbers without a DataForSEO key.",
    }


def dataforseo(keywords: list[str], key) -> dict[str, dict]:
    auth = base64.b64encode(f"{key[0]}:{key[1]}".encode()).decode()
    r = requests.post(DFS, headers={"Authorization": f"Basic {auth}", "Content-Type": "application/json"},
                      json=[{"keywords": keywords, "location_code": INDIA, "language_code": "en"}], timeout=60)
    r.raise_for_status()
    body = r.json()
    task = body["tasks"][0]
    if task.get("status_code") != 20000:
        raise RuntimeError(task.get("status_message", "DataForSEO error"))
    out = {}
    for item in task.get("result") or []:
        vol = item.get("search_volume")
        months = sorted(item.get("monthly_searches") or [], key=lambda m: (m["year"], m["month"]))
        out[item["keyword"]] = {
            "keyword": item["keyword"], "source": "dataforseo", "monthly": vol,
            "level": "none" if not vol else "high" if vol >= 10000 else "medium" if vol >= 1000 else "low",
            "cpcInr": None if item.get("cpc") is None else round(item["cpc"] * 85, 1),  # DataForSEO CPC is USD
            "competition": item.get("competition"),
            "trend": [m["search_volume"] for m in months][-12:] or None,
            "related": [], "checkedAt": now(),
            "note": "Google Ads monthly searches, India (DataForSEO). CPC converted at ~₹85/US$.",
        }
    return out


def keywords_for(day: Path) -> list[str]:
    kws: list[str] = []
    files = [day / "analysis.json", *sorted((day / "custom").glob("*.json"))] if (day / "custom").exists() else [day / "analysis.json"]
    for f in files:
        if not f.exists():
            continue
        d = json.loads(f.read_text())
        for t in d.get("topics", []):
            k = (t.get("keyword") or "").strip().lower()
            if k and k not in kws:
                kws.append(k)
    return kws


def lookup(keywords: list[str]) -> dict[str, dict]:
    key = dataforseo_key()
    out: dict[str, dict] = {}
    if key:
        try:
            out = dataforseo(keywords, key)
        except Exception as e:  # fall back to estimates, say why
            print(f"DataForSEO failed ({e}); using autocomplete estimates", file=sys.stderr)
    for k in keywords:
        if k not in out:
            try:
                out[k] = autocomplete(k)
            except requests.RequestException as e:
                out[k] = {"keyword": k, "source": "autocomplete", "monthly": None, "level": "none", "cpcInr": None,
                          "competition": None, "trend": None, "related": [], "checkedAt": now(), "note": f"lookup failed: {e}"}
    return out


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[0] == "--keyword":
        print(json.dumps(lookup([argv[1].lower()]), indent=2, ensure_ascii=False))
        return 0
    if len(argv) != 1:
        print(__doc__)
        return 2
    day = CONTENT_ROOT / "trends" / argv[0]
    kws = keywords_for(day)
    if not kws:
        print("no topic has a `keyword` yet", file=sys.stderr)
        return 1
    vol_file = day / "volumes.json"
    old = json.loads(vol_file.read_text()) if vol_file.exists() else {}
    new = lookup(kws)
    old.update(new)
    vol_file.write_text(json.dumps(old, indent=2, ensure_ascii=False) + "\n")
    src = {v["source"] for v in new.values()}
    print(f"{vol_file}: {len(new)} keywords ({', '.join(sorted(src))})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
