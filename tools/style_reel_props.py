"""Voice + props + post text for the 10 animation-style reels (StyleReel composition, 30 s each).

Reads projects/2026-12-animation-style-reels/reels.json and library/animation-styles/styles.json.
For each reel: voices the 4 narration parts with Kokoro (am_fenrir), lays them on the 30 s
timeline, writes props/NN-<id>.json for Remotion and publish/NN-<id>.md (post text per PUBLISHING.md).
If an AI clip exists at library/animation-styles/clips/<id>.mp4 it is used instead of the
code-drawn walk.

Usage:  tools/.venv/bin/python tools/style_reel_props.py [--only <id>] [--revoice]
Render: cd remotion && npx remotion render src/index.ts StyleReel <out>.mp4 --props=<props.json>
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_paths import CONTENT_ROOT  # noqa: E402

SLUG = "2026-12-animation-style-reels"
PROJ = CONTENT_ROOT / "projects" / SLUG
VOICE, SPEED, SR = "am_fenrir", 1.0, 24000
TOTAL = 30.0
MUSIC = "library/music/upbeat-roadmap.mp3"
HANDLE = "@AdsEasyMedia"


def schedule(d: dict[str, float]) -> dict[str, float]:
    """Start times (s) for hook, body, how, cta inside 30 s."""
    s = {"hook": 0.3}
    s["body"] = max(3.0, s["hook"] + d["hook"] + 0.35)
    s["how"] = max(19.8, s["body"] + d["body"] + 0.45)
    s["cta"] = max(26.6, s["how"] + d["how"] + 0.5)
    end = s["cta"] + d["cta"]
    if s["body"] + d["body"] > 21.0 or s["how"] + d["how"] > 26.4 or end > 29.6:
        raise SystemExit(f"narration too long for 30 s: {d} → {s}")
    return s


def description(r: dict, st: dict, n: int, nxt: str | None) -> str:
    look = st["scene"]["look"].replace("Turn this image into ", "")
    lines = [
        f"{r['voice']['hook']} Style {n} of 10 in our AI animation styles series: one base image, ten looks, each animated as an 8-second 9:16 clip.",
        "",
        f"{st['name']} is {look.split(':')[0]}. "
        + ("It is the base image every other style is made from: a young office worker carrying a stack of papers, in strict side view, centred full body."
           if st["role"] == "base" else
           "You don't redraw anything by hand: you upload the Claymation base image and ask an image model to restyle it, keeping the same woman, pose and framing."),
        "",
        "🔑 How to make it",
        "1️⃣ Make the base image: paste the Claymation prompt into any image model (ChatGPT image generation works).",
        "2️⃣ " + ("Keep that image as the start point for all ten styles." if st["role"] == "base" else f"Upload the base image and paste the {st['name']} \"Turn this image into…\" prompt below."),
        "3️⃣ Animate it: put the image into an image-to-video model (Google Flow / Veo, Kling, Runway) as the start frame, 9:16, 8 seconds, with the motion prompt.",
        "4️⃣ Keep the side view and the centred full-body framing so every style lines up when you cut them together.",
        "",
        f"🎨 The {st['name']} image prompt",
        st["imagePrompt"] if st["role"] == "restyle" else st["imagePrompt"].split("\n\n")[0] + " … (full prompt: comment PROMPT and we'll share it)",
        "",
        "📖 Glossary",
        "• Image-to-video: an AI model that animates a still image you give it as the first frame",
        "• Start frame: the image the video model must begin from, so the look stays consistent",
        "",
        "❓ FAQ",
        "Q: Do I need to draw anything? A: No. One prompt makes the base image, one prompt restyles it, one prompt animates it.",
        "Q: Can I use my own character? A: Yes. Rewrite the base prompt for your character or place, but keep the side view and centred full-body framing.",
        "",
        f"📺 Part {n} of 10 of our animation styles series." + (f" Next: {nxt}." if nxt else ""),
        "🔔 Ads Easy Media: practical AI video workflows for creators and brands.",
        "",
        " ".join(r["hashtags"]),
    ]
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    ap.add_argument("--revoice", action="store_true")
    a = ap.parse_args()
    reels = json.loads((PROJ / "reels.json").read_text())
    lib = json.loads((CONTENT_ROOT / "library/animation-styles/styles.json").read_text())
    styles = {s["id"]: s for s in lib["styles"]}
    for d in ("audio", "props", "publish", "renders"):
        (PROJ / d).mkdir(parents=True, exist_ok=True)

    pipeline = None
    for i, r in enumerate(reels):
        n = i + 1
        if a.only and r["id"] != a.only:
            continue
        st = styles[r["id"]]
        nxt = styles[reels[i + 1]["id"]]["name"] if i + 1 < len(reels) else None
        durs: dict[str, float] = {}
        files: dict[str, str] = {}
        for part in ("hook", "body", "how", "cta"):
            rel = f"projects/{SLUG}/audio/{n:02d}-{r['id']}-{part}.wav"
            out = CONTENT_ROOT / rel
            if a.revoice or not out.exists():
                if pipeline is None:
                    from kokoro import KPipeline

                    pipeline = KPipeline(lang_code=VOICE[0], repo_id="hexgrad/Kokoro-82M")
                audio = np.concatenate([x for _, _, x in pipeline(r["voice"][part], voice=VOICE, speed=SPEED)])
                sf.write(out, audio, SR)
            durs[part] = round(sf.info(str(out)).duration, 3)
            files[part] = rel
        starts = schedule(durs)
        clip = f"library/animation-styles/clips/{r['id']}.mp4"
        props = {
            "style": r["id"],
            "n": n,
            "total": len(reels),
            "name": st["name"],
            "accent": r["accent"],
            "hook": r["hook"],
            "body": r["voice"]["body"],
            "steps": [
                "Paste the Claymation prompt into any image model" if st["role"] == "base" else "Make the Claymation base image",
                "Use it as the start of all 10 styles" if st["role"] == "base" else f"Upload it + paste the {st['name']} prompt",
                "Animate it: start frame, 9:16, 8 s",
            ],
            "promptLead": " ".join(st["imagePrompt"].split()[:11]).rstrip(",:;"),
            "cta": "Follow for all 10" if nxt else "Comment your favourite 👇",
            "next": nxt,
            "voice": [{"src": files[p], "start": round(starts[p], 2), "dur": durs[p], "part": p} for p in files],
            "music": MUSIC,
            "clip": clip if (CONTENT_ROOT / clip).exists() else None,
            "handle": HANDLE,
        }
        (PROJ / "props" / f"{n:02d}-{r['id']}.json").write_text(json.dumps(props, indent=2, ensure_ascii=False) + "\n")
        desc = description(r, st, n, nxt)
        # Instagram caps captions at 2,200: drop the long prompt block, point to the comments instead.
        head, _, rest = desc.partition(f"🎨 The {st['name']} image prompt")
        ig = head + "🎨 Want the full prompt? Comment PROMPT 👇\n\n" + rest.split("\n\n", 1)[1]
        assert len(ig) <= 2200, (r["id"], len(ig))
        (PROJ / "publish" / f"{n:02d}-{r['id']}.md").write_text(
            f"# {n:02d}-{r['id']}\n\n**Title ({len(r['title'])} chars):** {r['title']}\n\n**Pinned comment:** {r['pinned']}\n\n"
            f"**Hashtags:** {' '.join(r['hashtags'])}\n\n**Description ({len(desc)} chars):**\n\n{desc}\n"
            f"\n**Instagram caption ({len(ig)} chars):**\n\n{ig}\n"
        )
        print(f"{n:02d} {r['id']}: " + ", ".join(f"{p} {starts[p]:.1f}+{durs[p]:.1f}s" for p in durs) + (" [AI clip]" if props["clip"] else " [code-drawn]"))


if __name__ == "__main__":
    main()
