"""Measure changed pixels where current captures overlap the pinned visual baseline."""

import json
from pathlib import Path
import sys

from PIL import Image, ImageChops

baseline = Path(sys.argv[1])
evidence = Path(sys.argv[2])
manifest = json.loads((evidence / "browser.json").read_text())
comparisons = []
for name, shots in manifest["routes"].items():
    for shot in shots:
        if not shot["capture"]:
            continue
        current = evidence / shot["capture"]
        viewport = shot["viewport"]
        prefix = f'{viewport["width"]}x{viewport["height"]}'
        original = baseline / prefix / f'default-{shot["mode"]}-{current.name}'
        if not original.is_file():
            continue
        with Image.open(original) as before, Image.open(current) as after:
            delta = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
            maximum = ImageChops.lighter(ImageChops.lighter(delta.getchannel("R"), delta.getchannel("G")), delta.getchannel("B"))
            changed = sum(maximum.histogram()[13:])
            comparisons.append({
                "stack": name,
                "route": shot["route"],
                "mode": shot["mode"],
                "baseline": f'{prefix}/{original.name}',
                "capture": shot["capture"],
                "changedPixelPercent": round(changed * 100 / (after.width * after.height), 4),
            })

if not comparisons:
    raise SystemExit("No overlapping captures were available to compare")
(evidence / "visual-differences.json").write_text(json.dumps(comparisons, indent=2) + "\n")
print(f"Measured {len(comparisons)} captures against the pinned baseline")
