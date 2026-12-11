"""Compare G01 captures against pinned baselines with explicit per-route budgets.

Rules (Phase B):
- Every shot recorded in browser.json must have its capture file (missing = failure).
- Baseline mapping is explicit: <baseline>/<viewport>/default-<mode>-<capture>.
  Shots without a baseline are reported in skippedNoBaseline (never dropped silently).
- Each compared route has a changed-pixel budget from tests/visual/g01-tolerances.json
  (default 2.0%). Exceeding the budget is a REGRESSION and fails the gate.
- No global-average verdict. Baselines are inputs only; this script never writes them.
"""

import json
from pathlib import Path
import sys

from PIL import Image, ImageChops

baseline = Path(sys.argv[1])
evidence = Path(sys.argv[2])
tolerances_path = baseline.parent / "g01-tolerances.json"
tolerances = {"defaultBudgetPercent": 2.0, "routes": {}}
if tolerances_path.is_file():
    tolerances = json.loads(tolerances_path.read_text())

manifest = json.loads((evidence / "browser.json").read_text())
comparisons = []
skipped = []
failures = []

for name, shots in manifest["routes"].items():
    for shot in shots:
        route, mode = shot["route"], shot["mode"]
        key = f"{name}|{mode}|{route}"
        capture_rel = shot.get("capture")
        if not capture_rel or not (evidence / capture_rel).is_file():
            failures.append({"stack": name, "route": route, "mode": mode, "kind": "MISSING_CAPTURE", "capture": capture_rel})
            continue
        current = evidence / capture_rel
        viewport = shot["viewport"]
        prefix = f'{viewport["width"]}x{viewport["height"]}'
        original = baseline / prefix / f'default-{mode}-{current.name}'
        if not original.is_file():
            skipped.append({"stack": name, "route": route, "mode": mode, "reason": "no pinned baseline for " + f"{prefix}/default-{mode}-{current.name}"})
            continue
        with Image.open(original) as before, Image.open(current) as after:
            if (before.width, before.height) != (after.width, after.height):
                failures.append({"stack": name, "route": route, "mode": mode, "kind": "VIEWPORT_MISMATCH",
                                 "baselineSize": [before.width, before.height], "captureSize": [after.width, after.height]})
                continue
            delta = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
            maximum = ImageChops.lighter(ImageChops.lighter(delta.getchannel("R"), delta.getchannel("G")), delta.getchannel("B"))
            changed = sum(maximum.histogram()[13:])
            pct = round(changed * 100 / (after.width * after.height), 4)
        budget = tolerances.get("routes", {}).get(key, tolerances.get("defaultBudgetPercent", 2.0))
        status = "PASS" if pct <= budget else "REGRESSION"
        comparisons.append({
            "stack": name, "route": route, "mode": mode, "status": status,
            "baseline": f'{prefix}/{original.name}', "capture": capture_rel,
            "changedPixelPercent": pct, "budgetPercent": budget,
        })

report = {
    "summary": {
        "compared": len(comparisons),
        "passed": sum(1 for c in comparisons if c["status"] == "PASS"),
        "regressions": sum(1 for c in comparisons if c["status"] == "REGRESSION"),
        "skippedNoBaseline": len(skipped),
        "failures": len(failures),
    },
    "comparisons": comparisons,
    "skippedNoBaseline": skipped,
    "failures": failures,
}
(evidence / "visual-differences.json").write_text(json.dumps(report, indent=2) + chr(10))

if failures or report["summary"]["regressions"] or not comparisons:
    print(f"VISUAL GATE FAILED: failures={len(failures)} regressions={report['summary']['regressions']} compared={len(comparisons)} skipped={len(skipped)}")
    raise SystemExit(1)
print(f"Measured {len(comparisons)} captures against pinned baselines ({len(skipped)} skipped: no baseline)")
