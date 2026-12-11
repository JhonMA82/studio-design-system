# Decisions

## 2026-12-11 — Token foundation lives in contracts/tokens.ts
Token names, lists, light/dark defaults, value validation and
validateTokenOverrides moved to packages/theme-engine/src/contracts/tokens.ts
(the foundation layer of the distributed engine tree, so verbatim copies into the
four stacks stay self-contained). contracts/themes.ts re-exports them for
compatibility. packages/tokens now re-exports only that foundation module;
it no longer imports the engine validation/runtime layers. Circular or
off-contract references are now also dropped by validateThemeDefinition
(persistence, bootstrap and import flows share the same checks). The bootstrap
embeds the same factory sources via buildThemeValidationExpression().

## 2026-12-11 — Visual gate: per-route tolerance budgets
compare.py no longer reports a single global average. Every captured route is
mapped explicitly to its pinned baseline (tests/visual/baselines/<viewport>/),
missing captures fail, missing baselines are reported as skipped (never silent),
and each compared route has a budget in tests/visual/g01-tolerances.json
derived from the last accredited run plus margin — i.e. the gate detects
new regressions beyond already-documented deliberate deltas (Base UI, fonts,
a11y fixes vs upstream). Baselines themselves are never regenerated to hide diffs.

## 2026-12-11 — Full G01 in CI is scheduled/manual, not per-PR
The integral 5-repo verification (4 app builds + Go/Rust + browsers) runs in
.github/workflows/g01.yml (manual + weekly). Per-PR central CI runs types,
lint, themes, unit, test:tokens, architecture/registry and the gate
self-tests. Branch protection requiring the scheduled check cannot be enforced
per-PR; see limitation below.

## Limitation — GitHub branch protection
Branch-protection / required-checks configuration depends on repository plan and
admin permissions at configuration time. Until an admin enables protection for
the g01 workflow check on main in the five repositories, the gate rules are
enforced by the controller and by CI failure visibility, not by server-side
rejection of direct pushes. Do not claim otherwise.
