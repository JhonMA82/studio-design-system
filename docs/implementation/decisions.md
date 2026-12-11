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

## 2026-12-11 — Branch protection enabled (5 repositories)
PUT /repos/{owner}/{repo}/branches/main/protection succeeded on all five repos:
required status checks (strict) — central: core, registry, gates; starters: build.
enforce_admins=false: the repo owner can still push directly (stage evidence
workflow), while pull requests and non-admin pushes are gated by CI. Force-push
and deletion are disabled. The scheduled G01 workflow is not a per-PR check, so
per-PR protection relies on the fast CI jobs above plus gate:status consistency.

## 2026-12-11 — G10 clean starters keep customers + Theme Studio
Demo dashboards/apps were removed from the four starters (canonical gallery preserved in Showcase). Kept as fundamental surfaces: auth, clean panel, the DB-backed customers resource (the functional DataTable/form reference; the G11 domain replaces it per app), and Theme Studio — it is the profile-import surface required as preinstalled by G10, and advanced editor capabilities extend via the registry. Demo-only deps (@fullcalendar, d3-geo, topojson, @dnd-kit) uninstalled. Editor copies diverge by stack: Base UI render triggers + @/components in Next/TanStack/Showcase; Radix asChild + @/studio/components in Laravel Go/Rust.

## 2026-12-11 — Stage-05 visual mode aligned with G10 clean starters
The legacy stage-05 visual mode required mean diff < 2% against upstream demo baselines, which encoded "starter equals upstream demo". G10 deliberately abolished that for starters (demos preserved in Showcase; clean panel budgeted per-route in G01). The legacy mode now captures only kept routes, skips missing baselines, reports the clean-panel diff as deliberate, and still hard-fails regressions on surfaces G10 did not redesign (auth, tolerance 5%).
