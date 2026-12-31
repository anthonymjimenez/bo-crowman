"""Pack the game into one offline HTML file. Only Python's standard library is needed."""
from pathlib import Path
import json
import csv
import base64
from zipfile import ZipFile, ZIP_DEFLATED

VERSION = "0.6.0"
root = Path(__file__).resolve().parent
art = root / "art"
def uri(path, mime="image/png"):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")

def records(name):
    with (root / "data" / (name + ".csv")).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))

def pack(edition=None):
    images = {}
    for glob in ("characters/*.png", "portraits/*.png", "icons/icon_*.png",
                 "environments/*/*.png", "ui/font/*.png", "ui/components/*.png",
                 "key-art/social_320x180.png", "key-art/logo_outlined_x1.png",
                 "key-art/icon_32.png", "storyboard/panels/17_letter.png"):
        for p in sorted(art.glob(glob)):
            if "_previews" in p.parts or (edition and "storyboard" in p.parts):
                continue
            assert p.stem not in images, p
            images[p.stem] = uri(p)

    # Mock-up screens and premade zines are references, never playable screens.
    for p in sorted((art / "new-art").rglob("*.png")):
        if {"screens", "map-targets", "zine", "portraits"}.intersection(p.parts):
            continue
        assert p.stem not in images, p
        images[p.stem] = uri(p)
    maps = {}
    for p in sorted((art / "level-maps/data").glob("*.json")):
        if p.stem in ("verification", "nest", "tannery.basement"):
            continue
        m = json.loads(p.read_text())
        assert all(len(row) == m["size_tiles"][0] for row in m["grid"])
        maps[m["id"]] = {k:m[k] for k in ("id","spot","title","grid","elevation","dark",
            "lights","props","connections","markers","triggers","guards","size_tiles")}
    tables = {key:records(key) for key in ("subjects","items","guards","shinies","opponents",
        "opponent_lines","standoff_actions","standoff_traits","upgrades","shop","nest_objects")}
    tables["tuning"] = {r["key"]:float(r["value"]) for r in records("tuning") if r["scope"]=="v1"}
    tables["fonts"] = [json.loads((art / f"ui/font/bo_font_{f}.json").read_text()) for f in ("regular","headline")]
    tables["maps"] = maps
    tables["png"] = images
    tables["music"] = {track:uri(root / "audio" / (track + ".mp3"), "audio/mpeg")
                       for track in ("The Press", "Two Cups", "The Round", "Frame Twelve")}
    lines = records("chapter")
    dialogue = {}
    for row in lines:
        key = row["ID"].strip()
        if not key or key in dialogue or not row["Line"].strip():
            raise ValueError(f"Missing or duplicate line in chapter.csv at {key!r}")
        dialogue[key] = [row["Speaker"], row["Line"], int(row["Pose"] or "0")]
    tables["script"] = dialogue
    for row in tables["opponent_lines"]:
        if row["line_id"] in dialogue:
            row["text"] = dialogue[row["line_id"]][1]
    for row in tables["items"] + tables["shinies"]:
        if row["id"] in dialogue:
            row["flavour"] = dialogue[row["id"]][1]
    clips = {}
    # Keep alternate takes, syllable banks and unused cues in the source kit.
    used = set((root / "data/clips.txt").read_text().splitlines())
    for clip in sorted((root / "audio/new-sound").rglob("*")):
        if clip.stem not in used:
            continue
        if clip.suffix in (".ogg", ".wav"):
            assert clip.stem not in clips
            clips[clip.stem] = uri(clip,"audio/" + clip.suffix[1:])
    assert set(clips) == used, used.difference(clips)
    tables["clips"] = clips
    if edition:
        return edition(tables)
    data = json.dumps(tables, separators=(",",":")).replace("<", r"\u003c")
    modules = ["content","core","music","world","stealth","photo","story","nest","encounter","paint","scenery","thursday","ashcombe","artwork","union","signals","march","letterpress","interface","main"]
    src = "\n".join((root / ("classic" if (root / "classic" / (name+".js")).exists() else "scripts") / (name+".js")).read_text() for name in modules)
    html = (root / "shell.html").read_text().replace("@@ICON@@",images["icon_32"])
    html = html.replace("@@SRC@@",src).replace("@@DATA@@",data)
    html = html.replace("@@VERSION@@", VERSION)
    output = html.encode("utf-8")
    (root / "Play Bo Crowman v0.6.0.html").write_bytes(output)
    site = root / "site" / "v0.6.0"
    site.mkdir(parents=True, exist_ok=True)
    (site / "index.html").write_bytes(output)
    (site / ".nojekyll").write_bytes(b"")
    (site / "preview.png").write_bytes((art / "key-art/social_1920x1080.png").read_bytes())
    with ZipFile(root / "Bo Crowman v0.6.0 - web.zip", "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr("index.html", output)
    print(f"Game built with {len(maps)} maps and {len(images)} sprites and textures ({len(html)/1e6:.2f} MB)")

if __name__ == "__main__":
    pack()
