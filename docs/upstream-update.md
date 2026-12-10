# Upstream update procedure

Pinned references live in docs/audit/upstream-provenance.md (4 Studio Admin variants by commit, all MIT) plus ecosystem roles. The visual core is next-shadcn-admin-dashboard-baseui 4741780fb6d3c1b31a347b3a79da7960f8bd8eee (ADR-0001).

## Procedure (per upstream change)
1. Detection: fetch the upstream repo (shallow clone or git fetch in the audit clone under /tmp/opencode/upstream, symlinked from ~/.cache/studio-design-system/upstream) and diff package.json/components.json/src against the pinned commit.
2. Comparison: classify changes (primitives, tokens, layouts, screens) using the inventories in docs/audit/component-inventory.md and theme-inventory.md. Note license changes immediately (stop if incompatible).
3. Compatibility: check framework majors (React/Next/TanStack/Tailwind/shadcn style) against docs/versioning.md minimums. BaseUI/Radix/Aria primitive changes only affect the matching app copies; engine contracts must stay primitive-agnostic.
4. Controlled application: apply to the central packages first (theme-engine/patterns/theme-editor), then re-copy into apps with the integrate scripts (scripts/verify/stage-02/integrate-stage3.py and integrate-stage4.py). Never overwrite domain modules in apps; resolve conflicts explicitly.
5. Verification: engine tests, per-app builds, browser scenarios (stage-02/03/04), visual subset diff vs tests/visual/baselines (document intentional deltas; never silently refresh baselines).
6. Documentation: update upstream-provenance.md pinned commits, CHANGELOG, and this file's table if the core reference changes.
7. Release: bump versions per docs/versioning.md, rebuild registry (scripts/registry/build-registry.mjs), rerun stage verify scripts, commit per repo.

Framework-native updates inside each app (next upgrade, cargo update, go get -u, laravel CLI) follow the official conventions of the scaffold in that repo; the design-system vendored folders are plain source files and update by copy/registry, not by package manager.
