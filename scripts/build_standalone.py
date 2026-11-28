#!/usr/bin/env python3
"""
Builds the single-file offline/WhatsApp/Safari bundle:
Deutsch_A1_WhatsApp_Standalone.html
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def embed_assets(text: str) -> str:
    for rel in [
        "assets/art/berlin-panorama.jpg",
        "assets/art/kaffeehaus-study.jpg",
        "assets/art/dach-alps-train.jpg",
        "assets/art/heidelberg-library.jpg",
        "assets/art/berlin-tonstudio.jpg",
    ]:
        p = ROOT / rel
        if p.exists():
            b64 = base64.b64encode(p.read_bytes()).decode("ascii")
            data_uri = f"data:image/jpeg;base64,{b64}"
            text = text.replace(f"./{rel}", data_uri).replace(rel, data_uri)
    return text


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css_inlined = embed_assets((ROOT / "css" / "style.css").read_text(encoding="utf-8"))

    html = re.sub(
        r'\s*<link rel="icon"[^>]*>\n?',
        '\n  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🏛️</text></svg>">',
        html,
    )
    html = re.sub(r'\s*<link rel="apple-touch-icon"[^>]*>\n?', "", html)
    html = re.sub(r'\s*<link rel="manifest"[^>]*>\n?', "", html)
    html = re.sub(
        r'<link rel="stylesheet" href="css/style\.css[^"]*">',
        lambda _: f"<style>\n{css_inlined}\n</style>",
        html,
    )

    js_files = [
        "js/data.js",
        "js/audio_manifest.js",
        "js/cloud_sync.js",
        "js/monetization.js",
        "js/pro_features.js",
        "js/akademie_extras.js",
        "js/app.js",
    ]

    script_blocks = [
        '<script>window.DEUTSCH_AUDIO_BASE_URL = "https://f4b5hkzb92-design.github.io/German-A1/audio/tts";</script>'
    ]
    for jf in js_files:
        src = embed_assets((ROOT / jf).read_text(encoding="utf-8"))
        src = src.replace("</script>", "<\\/script>")
        script_blocks.append(f"<script>\n{src}\n</script>")

    combined_scripts = "\n".join(script_blocks)
    html = re.sub(
        r"<!-- Scripts -->.*?<script>\s*if \('serviceWorker' in navigator\)",
        lambda _: "<!-- Scripts (Standalone Inlined) -->\n"
        + combined_scripts
        + "\n  <script>\n    if (false && 'serviceWorker' in navigator)",
        html,
        flags=re.S,
    )

    out_file = ROOT / "Deutsch_A1_WhatsApp_Standalone.html"
    out_file.write_text(html, encoding="utf-8")
    print(f"Built {out_file.name}: {out_file.stat().st_size / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
