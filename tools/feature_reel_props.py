"""Write Remotion props + post text for each reel in a FeatureReel batch (reels.json).

Usage (from the repo root):
  python3 tools/feature_reel_props.py projects/2026-11-29-toolkit-reels
Then render one:
  (cd remotion && npx remotion render src/index.ts FeatureReel ../out/x.mp4 --props=<props.json>)

Writes <project>/props/<id>.json and <project>/publish/<id>.md. Paths are relative to the content root.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_paths import CONTENT_ROOT  # noqa: E402

rel = sys.argv[1]
proj = CONTENT_ROOT / rel
reels = json.loads((proj / "reels.json").read_text())
credits = json.loads((proj / "images" / "credits.json").read_text())
brand = json.loads((CONTENT_ROOT / "brand" / "brand.json").read_text())
(proj / "props").mkdir(exist_ok=True)
(proj / "publish").mkdir(exist_ok=True)

for r in reels:
    imgs = [f"{rel}/images/{r['img']}-{n}.jpg" for n in (1, 2, 3)]
    props = {k: r[k] for k in ("accent", "accent2", "kicker", "hook", "highlight", "emoji", "beats", "name", "tagline", "licence")}
    props.update(images=imgs, music="library/music/feature-reel-120.mp3", logo=brand["logo"], handle=brand["handle"])
    (proj / "props" / f"{r['id']}.json").write_text(json.dumps(props, indent=1, ensure_ascii=False))

    lines = [r["summary"], "", "🛠️ How we'll use it", r["use"], "", "🔑 Key facts"] + [f"{f}" for f in r["facts"]]
    lines += ["", "📖 Glossary"] + [f"• {t}: {d}" for t, d in r["glossary"]]
    lines += ["", "❓ FAQ"] + [f"Q: {q}\nA: {a}" for q, a in r["faq"]]
    lines += ["", f"🔗 Source: {r['repo']}",
              "📺 Part of our series on the 14 tools we added to our video studio on 29 Nov 2026.",
              "🔔 Ads Easy Media makes short, practical videos on marketing, content and creator tools. Follow for the next one.",
              "", "📷 Photo credits (CC0 / public domain, via Openverse):"]
    for n in (1, 2, 3):
        c = credits[f"{r['img']}-{n}.jpg"]
        lines.append(f"• \"{c['title']}\" by {c['creator'] or 'unknown'} ({c['license'].upper()}) {c['source']}")
    lines += ["🎵 Music: original track by Ads Easy Media", "", " ".join(r["hashtags"])]
    desc = "\n".join(lines)
    md = [f"# {r['id']}", "", f"**Title ({len(r['title'])} chars):** {r['title']}", "",
          f"**Pinned comment:** {r['pinned']}", "", f"**Description ({len(desc)} chars):**", "", desc, ""]
    (proj / "publish" / f"{r['id']}.md").write_text("\n".join(md))
    if len(r["title"]) > 100 or len(desc) > 2200:
        print("WARN length", r["id"], len(r["title"]), len(desc))
print(len(reels), "reels written")
