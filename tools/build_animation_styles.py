"""Build library/animation-styles/styles.json from docs/animation-styles/source.md.

The owner's guide "Claude 10 Viral Animation Styles" (one Claymation base image + 9 restyles,
each with an image-to-video motion prompt) is saved verbatim in source.md. Styles 2-10 are
stored there as per-style parts plus a shared KEEP sentence and a shared motion structure; this
script reassembles every full prompt exactly as the owner wrote it, so the text is never retyped.

Usage:  tools/.venv/bin/python tools/build_animation_styles.py   (or plain python3)
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_paths import CODE_ROOT, CONTENT_ROOT  # noqa: E402

SRC = CODE_ROOT / "docs" / "animation-styles" / "source.md"
OUT = CONTENT_ROOT / "library" / "animation-styles" / "styles.json"

# Placeholder colours for the compilation card when a style's clip isn't made yet.
COLORS = {
    "claymation": ["#9ccfb4", "#f3a68c"],
    "pixar-3d": ["#3b2a8f", "#ffb347"],
    "crayon": ["#ffd23f", "#3a86ff"],
    "needle-felt": ["#1d2a5c", "#e8b04b"],
    "cinematic-3d": ["#cfd8e3", "#4b6a88"],
    "neon-lines": ["#ff2e93", "#00e5ff"],
    "tin-toy": ["#e63946", "#f1e3c6"],
    "sand": ["#f0a646", "#3b2412"],
    "rubber-hose": ["#e8e8e8", "#2a2a2a"],
    "fairytale-anime": ["#f6b38e", "#3f8f6b"],
}
IDS = list(COLORS)

# For scenes in other projects (not the office woman): the restyle's look + a generic keep line,
# and a short motion prompt. Claymation is the base, so its "look" is written from its base prompt.
SCENE_KEEP = (
    "Keep the same subject, the same pose, the same composition and the same vertical 9:16 framing "
    "as the uploaded image. No text, no letters, no numbers, no logos."
)
CLAY_LOOK = (
    "Turn this image into a stop-motion miniature film still photographed on a physical tabletop stage, "
    "35mm motion picture film: everything hand-sculpted in matte-waxy plasticine clay with subtle sculptor "
    "fingerprint ridges and pressed clay seam lines, Kodak Vision3 250D look, fine organic grain."
)
CLAY_PRESERVE = (
    "Preserve handmade matte-waxy plasticine clay texture and subtle fingerprint ridges throughout all 8 seconds."
)
CLAY_STYLE_LINE = (
    "stop-motion claymation shot on a physical miniature tabletop set, animated in crisp stepped 12-fps "
    'stop-motion cadence ("on twos") with zero motion blur'
)


def between(text: str, start: str, end: str | None) -> str:
    i = text.index(start) + len(start)
    j = text.index(end, i) if end else len(text)
    return text[i:j].strip()


def quoted(text: str, label: str) -> str:
    i = text.index(label)
    return text[text.index('"', i) + 1 : text.index('"', text.index('"', i) + 1)]


def main() -> None:
    src = SRC.read_text(encoding="utf8")
    title = src.splitlines()[0].strip()
    head = between(src, "How it works:\n", "\n1. Claymation (base image)")
    steps = [re.sub(r"^\d\.\s*", "", l) for l in head.splitlines() if re.match(r"^\d\.", l)]
    tip = next(l for l in head.splitlines() if l.startswith("Tip:"))[len("Tip:") :].strip()

    base = between(src, "1. Claymation (base image)\n", "--- Shared text")
    base_image = between(base, "Image prompt:\n", "\nMotion prompt:")
    base_motion = between(base, "Motion prompt:\n", None)

    shared = between(src, "--- Shared text for styles 2–10 ---", "\n2. Pixar-Style 3D")
    keep = quoted(shared, "(call it KEEP):")
    keep_gloves = keep.replace("with five fingers per hand", "with white cartoon gloves")
    assert keep_gloves != keep
    structure = quoted(shared, "has this structure:").replace("\\n", "\n")
    walk_end = "Both bent arms and hands hold the white stack of papers steady in front of her chest."
    walk_end_gloves = quoted(shared, "Rubber Hose's walk cycle ends")
    assert walk_end in structure

    styles = [
        {
            "id": "claymation",
            "n": 1,
            "name": "Claymation",
            "role": "base",
            "imagePrompt": base_image,
            "motionPrompt": base_motion,
            "colors": COLORS["claymation"],
            "scene": {"look": CLAY_LOOK, "styleLine": CLAY_STYLE_LINE, "preserve": CLAY_PRESERVE},
        }
    ]

    blocks = re.split(r"\n(?=\d{1,2}\. [^\n]+\nImage: )", "\n" + src[src.index("\n2. Pixar-Style 3D") :])
    blocks = [b.strip() for b in blocks if b.strip()]
    assert len(blocks) == 9, len(blocks)
    for idx, block in enumerate(blocks):
        lines = block.splitlines()
        n, name = re.match(r"^(\d+)\. (.+)$", lines[0]).groups()
        image_line = next(l for l in lines if l.startswith("Image: "))[len("Image: ") :]
        gloves = image_line.endswith("+ KEEP (gloves variant)")
        body = re.sub(r"\s*\+ KEEP( \(gloves variant\))?$", "", image_line)
        style_line = next(l for l in lines if l.startswith("Motion STYLE LINE: "))[len("Motion STYLE LINE: ") :]
        parallax = next(l for l in lines if l.startswith("PARALLAX: "))[len("PARALLAX: ") :]
        rules_line = next(l for l in lines if l.startswith("RULES"))
        rules = rules_line.split(": ", 1)[1].replace("\\n", "\n")

        motion = (
            structure.replace("<STYLE LINE>", style_line).replace("<PARALLAX>", parallax).replace("<RULES>", rules)
        )
        if gloves:
            motion = motion.replace(walk_end, walk_end_gloves)
        image = f"{body} {keep_gloves if gloves else keep}"
        look, world = body.split(" Replace the whole office with a completely different world: ")
        preserve = re.search(r"STYLE & CONSISTENCY RULES: (Preserve [^.]*\.)", rules).group(1)
        sid = IDS[idx + 1]
        styles.append(
            {
                "id": sid,
                "n": int(n),
                "name": name,
                "role": "restyle",
                "imagePrompt": image,
                "motionPrompt": motion,
                "colors": COLORS[sid],
                "scene": {"look": look, "world": world, "styleLine": style_line, "preserve": preserve},
            }
        )

    for s in styles:
        assert "<" not in s["motionPrompt"], s["id"]

    data = {
        "_about": "Generated by tools/build_animation_styles.py from docs/animation-styles/source.md (the owner's "
        "guide, verbatim). imagePrompt / motionPrompt are the owner's text exactly; `scene` holds derived "
        "parts the dashboard uses to restyle other projects' scenes. Re-run the script instead of editing.",
        "title": title,
        "steps": steps,
        "tip": tip,
        "keep": keep,
        "keepGloves": keep_gloves,
        "sceneKeep": SCENE_KEEP,
        "compilationTitle": "10 Claude Animation styles",
        "styles": styles,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    print(f"wrote {OUT} ({len(styles)} styles)")


if __name__ == "__main__":
    main()
