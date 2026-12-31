"""Build the four-day chapter in the original Marrowgate game."""
import json
import sys
from zipfile import ZipFile, ZIP_DEFLATED
import classic_build as base

VERSION = "0.8.0"
MODULES = """content core music world stealth photo story round readers nest encounter paint scenery thursday
ashcombe artwork union signals march letterpress interface inserts main""".split()
root = base.root


def chapter(tables):
    people = {"Mrs Pell": "pell", "Seller": "stall", "Bo, camera": "bo",
              "Chief": "chief", "": "thought"}
    poses = {"warm": 1, "worried": 2, "tired": 3, "looking away": 3}
    for row in base.records("whole-city"):
        key, who = "wc." + row["ID"].strip(), row["Speaker"]
        if key == "wc." or key in tables["script"] or not row["Line"].strip():
            raise ValueError("Check line " + key)
        tables["script"][key] = [people.get(who, who.lower()), row["Line"], poses.get(row["Pose"], 0)]
    src = "\n".join((root / "scripts" / (name + ".js")).read_text() for name in MODULES)
    html = (root / "shell.html").read_text().replace("@@ICON@@", tables["png"]["icon_32"])
    html = html.replace("@@SRC@@",src).replace("@@VERSION@@", VERSION)
    data = json.dumps(tables, separators=(",", ":")).replace("<", r"\u003c")
    html = html.replace("@@DATA@@", data)
    site = root / "site"
    (site / "friday").mkdir(parents=True, exist_ok=True)
    for path, friday in (("Play Bo Crowman.html", False), ("Try showing a photo.html", True)):
        output = html.replace("@@FRIDAY@@", str(int(friday))).encode()
        (root / path).write_bytes(output)
        folder = site / "friday" if friday else site
        (folder / "index.html").write_bytes(output)
        (folder / "preview.png").write_bytes((base.art / "key-art/social_1920x1080.png").read_bytes())
    (site / ".nojekyll").write_bytes(b"")
    with ZipFile(root / "Bo Crowman - web.zip", "w", compression=ZIP_DEFLATED) as archive:
        for file in ("index.html", "preview.png"):
            archive.write(site / file, file)
    print(f"Bo Crowman v{VERSION} • {len(tables['maps'])+1} maps • {len(tables['png'])} images • {len(output)/1e6:.1f} MB")


if __name__ == "__main__":
    if "--classic" in sys.argv:
        base.pack()
    else:
        base.pack(chapter)
