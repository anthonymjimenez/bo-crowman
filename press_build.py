"""Build the separately archived v0.7 edition and its Friday preview."""

import base64
import csv
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
VERSION = "0.7.0"
MODULES = (
    "core",
    "marrowgate",
    "photos",
    "chapter",
    "walk",
    "scenes",
    "menus",
    "controls",
)


def uri(path, mime):
    return (
        "data:"
        + mime
        + ";base64,"
        + base64.b64encode(path.read_bytes()).decode("ascii")
    )


def pack():
    art = ROOT / "art" / "whole-city"
    press = ROOT / "press"
    catalogue = json.loads((art / "art.json").read_text(encoding="utf8"))
    pics = {k: uri(art / (k + ".webp"), "image/webp") for k in catalogue}
    # Keep the hand-drawn pixel layers separate from the design boards in the art book.
    for pattern in (
        "key-art/social_320x180.png",
        "prints/*.png",
        "characters/*.png",
        "portraits/*.png",
        "environments/*/prop_*.png",
        "environments/lint_trap/tiles_lint_trap.png",
        "new-art/city/layers/*.png",
        "new-art/city/street_thursday_empty.png",
        "new-art/pictures/*.png",
        "new-art/street-kit/*.png",
        "new-art/characters/*.png",
        "new-art/nest/*.png",
        "new-art/bedrooms/*.png",
        "new-art/ashcombe/ashcombe_??.png",
        "new-art/ui-kit/*.png",
        "new-art/ui-kit/letters/*.png",
    ):
        for path in sorted((ROOT / "art").glob(pattern)):
            k = "city/" + path.stem
            if k in pics:
                raise ValueError(f"Duplicate city asset {k}")
            pics[k] = uri(path, "image/png")
    script = {}
    with (ROOT / "data/whole-city.csv").open(newline="", encoding="utf-8-sig") as doc:
        for row in csv.DictReader(doc):
            key = row["ID"].strip()
            if key in ("introduction", "escape"):
                continue
            if not key or key in script or not row["Line"].strip():
                raise ValueError("Check line " + key)
            script[key] = [row["Speaker"], row["Line"], row["Pose"]]
    songs = {
        t: uri(ROOT / "audio" / (t + ".mp3"), "audio/mpeg")
        for t in ("The Press", "Two Cups", "The Round", "Frame Twelve")
    }
    ids = set((ROOT / "data/clips.txt").read_text().splitlines())
    clips = {
        p.stem: uri(p, "audio/" + p.suffix[1:])
        for p in sorted((ROOT / "audio/new-sound").rglob("*"))
        if p.suffix in (".ogg", ".wav")
        and p.stem in ids
        and ("reaction" not in p.stem and "caw" not in p.stem)
    }
    data = json.dumps(
        {
            "pics": pics,
            "catalogue": catalogue,
            "script": script,
            "songs": songs,
            "clips": clips,
        },
        ensure_ascii=False,
        separators=(",", ":"),
    ).replace("<", r"\u003c")
    src = "\n".join(
        (press / (name + ".js")).read_text(encoding="utf8") for name in MODULES
    )
    page = (press / "index.html").read_text(encoding="utf8")
    page = page.replace("@@ICON@@", uri(ROOT / "art/key-art/icon_32.png", "image/png"))
    page = page.replace("@@VERSION@@", VERSION)
    output = (
        page.replace("@@PREVIEW@@", "false")
        .replace("@@SRC@@", src)
        .replace("@@DATA@@", data)
        .encode()
    )
    demo = page.replace("@@PREVIEW@@", "true").replace(
        "• Chapter One</title>", "• Friday preview</title>"
    )
    demo_src = src + "\n" + (press / "preview.js").read_text(encoding="utf8")
    demo = demo.replace("@@SRC@@", demo_src).replace("@@DATA@@", data)
    (ROOT / "Try showing a photo v0.7.0.html").write_text(demo, encoding="utf8")
    (ROOT / "Play Bo Crowman v0.7.0.html").write_bytes(output)
    site = ROOT / "site" / "v0.7.0"
    site.mkdir(parents=True, exist_ok=True)
    (site / "index.html").write_bytes(output)
    (site / ".nojekyll").write_bytes(b"")
    preview = (ROOT / "media/rookery-v07.png").read_bytes()
    (site / "preview.png").write_bytes(preview)
    friday = site / "friday"
    friday.mkdir(exist_ok=True)
    (friday / "index.html").write_text(demo, encoding="utf8")
    (friday / "preview.png").write_bytes(preview)
    with ZipFile(
        ROOT / "Bo Crowman v0.7.0 - web.zip", "w", compression=ZIP_DEFLATED
    ) as archive:
        archive.writestr("index.html", output)
        archive.write(site / "preview.png", "preview.png")
    print(
        f"Bo Crowman v{VERSION} | {len(script)} lines, {len(catalogue)} boards, {len(pics) - len(catalogue)} original pixel assets, {len(songs)} records, {len(clips)} sounds, {len(output) / 1e6:.1f} MB"
    )


if __name__ == "__main__":
    if "--classic" in sys.argv:
        import classic_build

        classic_build.pack()
    else:
        pack()
