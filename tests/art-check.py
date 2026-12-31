"""Compare the *packaged* assets, including the separate Friday sample."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def read_game(name):
    document = (root / name).read_text(encoding="utf8")
    offset = document.index("const DB=") + len("const DB=")
    return json.JSONDecoder().raw_decode(document, offset)[0]


original = read_game("Play Bo Crowman v0.6.0.html")
current = read_game("Play Bo Crowman.html")
sample = read_game("Try showing a photo.html")
assert current["maps"] == original["maps"], "A source map changed"
assert current["png"] == sample["png"], "Friday has different artwork"
assert current["music"] == original["music"]
assert current["clips"] == original["clips"]
original["png"].pop("17_letter", None)  # Unused early storyboard frame.
missing = original["png"].keys() - current["png"].keys()
new = current["png"].keys() - original["png"].keys()
changed = [k for k in original["png"].keys() & current["png"].keys()
           if original["png"][k] != current["png"][k]]
print("Original images:", len(original["png"]), "Maps:", len(original["maps"]))
print("Missing:", sorted(missing), "Added:", sorted(new), "Changed:", changed)
assert not (missing or new or changed)
assert all(v.startswith("data:image/png;") for v in current["png"].values())
print("Same original images in the full game and Friday sample")
