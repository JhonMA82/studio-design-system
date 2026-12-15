# Changelog

All notable changes to Studio Design System are documented here. Versioning policy: docs/versioning.md.

## [Unreleased]

### Fixed
- Theme inheritance (`extends`) now resolves builtin presets and custom parents in runtime, boot script, Theme Studio preview and export; exported themes/Design Profiles are standalone and fully resolved. Child shared tokens override inherited mode-specific values.
- Theme validation rejects off-contract color references and cross-bucket circular references in persistence/import/bootstrap flows.
- Branding apply/clear restores previous inline tokens, title and favicon; ServerTransport retry honours retryDelayMs; contrast parser handles comma alpha syntax.
- Theme Studio: profile id length cap, CSS import id collisions with builtins, duplicate of inherited themes, reset/cancel state, profile import applies appearance.
- Patterns: SearchableSelect/MultiSelect/ColumnVisibility/NotificationCenter close on Escape/outside click and restore focus; DataTable rows support keyboard activation and ignore interactive-child clicks; FormField wires aria-describedby/aria-invalid.

### Changed
- Registry declares npm and shadcn/ui registry dependencies and emits corrected Laravel variants (UI alias and Radix trigger syntax) for patterns and Theme Studio; `registry/README.md` documents them.
- Reference Matrix regenerated across clean starters + Showcase (61 entries, all canonical files verified); skills updated to current starter/Showcase paths and verification flow; builtin preset overrides mirrored in `contracts/presets.ts` with CSS parity tests.
- Engine manifest generator and reference matrix generator use relative/env-configured paths; G09 postcondition validates matrix canonical files/patterns/skills exist. Next starter ignores `.env`.

## [1.2.0] - 2026-12-11

Consolidación G01-G11 del encargo maestro (quality gates secuenciales G01-G12 en scripts/verify/gates.mjs, evidencia automática en reports/gates/).

### Added
- Gate controller with sequential accreditation (G01-G12), staleness revalidation against the five repository HEADs, negative self-tests, and a scheduled five-repo CI workflow (.github/workflows/g01.yml); branch protection enabled on all five repos.
- Token foundation module (contracts/tokens.ts): single source for names, defaults and validation; circular/off-contract references also rejected in bootstrap/persistence/import flows. packages/tokens depends only on the foundation.
- Theme inheritance (extends) with cycle-safe resolution and fully-resolved export; Design Profiles (contracts/profiles.ts) with two example profiles; Theme Studio persists drafts across navigation and gains Simple/Advanced/Expert levels plus profile import/export.
- Studio Showcase (apps/showcase/): canonical example inventory on the common core.
- Registry: parallel -laravel items targeting resources/js/ alongside canonical src/ items (install/restore byte-identical verified).
- Reference Matrix generated from verifiable metadata (docs/reference-matrix.json, 47 entries).
- G11 domain demonstration: inventory temporary apps on the four clean starters (browser probes in scripts/verify/g11/, evidence in reports/gates/domain-demo.json).

### Changed
- Clean starters (G10): demo dashboards/apps removed from the four starters (preserved in Showcase), minimal navigation, clean panel without invented stats, demo-only dependencies uninstalled, template READMEs; all four repos are GitHub Templates.
- Visual G01 gate: per-route changed-pixel budgets (tests/visual/g01-tolerances.json), missing captures fail, skipped baselines reported.

### Gate status at release
- G01-G11 PASSED with published evidence; G12 accredited by npm run gate:verify -- G12 (see reports/gates/G12.json).

## [1.1.0] - 2026-12-10

Post-1.0.0 compliance remediation (P0 + Stage 3.1 completions from docs/audit/compliance-audit.md).

### Fixed
- TanStack font switching now applies the selected family (all 19 stylesheets linked, boot sets --app-font-sans, runtime applies on data-font changes). Boot script embeds the font-family map.
- CI: relative-path fixes in verification/registry scripts, TanStack routeTree regenerated with pinned tsr, shadcn-from-PATH acceptance in registry builder.

### Added
- Performance budgets measured and enforced (npm run verify:perf, docs/performance.md).
- Theme Studio: create-from-scratch themes, apply-builtin action, theme mode (light/dark/system) and motion preference (full/reduced/system) controls, simultaneous light+dark preview, navigation + empty-state preview, numeric typography controls (text scale, leading, tracking, font weights), motion duration/easing tokens.
- New tokens: pending, chart-grid, chart-axis, chart-seq-1..5, text-scale, leading, tracking, motion-duration, motion-easing, disabled-opacity, font-weight-* (defaults AA-checked for success/info in light mode).

## [1.0.0] - 2026-12-10

First stable release. Covers Stages 1-5 of the master plan.

### Added (Stage 1)
- Upstream audit of the 4 Studio Admin variants pinned by commit, dependency/component/theme inventories, design-token contract v0 and ADRs (docs/audit, docs/architecture).
- Reproducible visual baseline: 360 captures (9 routes x 4 presets x light/dark x 5 viewports) at tests/visual/baselines.

### Added (Stage 2)
- Portable Theme Engine 0.1.0 (contracts, registry, resolver, runtime, persistence adapters, bootstrap, zustand store, React provider) with no framework imports in the pure core.
- Four autonomous reference apps (studio-admin-next, studio-admin-tanstack, studio-admin-go, studio-admin-rust) consuming byte-identical engine copies (SHA256 manifest).

### Added (Stage 3)
- Theme Studio (/dashboard/theme-studio): dynamic themes (JSON schemaVersion 1), import/export JSON+CSS with allowlist validation, contrast warnings (WCAG 2.2 AA pairs), draft/undo/redo flow, scoped + root preview.
- Density system (compact/normal/comfortable), layout modes (classic/floating/inset/rail/topnav/hybrid/double), branding (name, logos, favicon, institutional primary), semantic state tokens (success/warning/info).

### Added (Stage 4)
- Patterns catalog (packages/patterns): structure, DataTable universal (TanStack Table v9, client+server modes), forms, dashboards, states, communication.
- Component Gallery (/dashboard/gallery) and Customers reference module in all 4 stacks (real DB backends in Laravel Go/Rust; labelled client demo in Next/TanStack).
- Agent skills: 12 SKILL.md files under skills/ with router skill studio; central AGENTS.md routing.

### Added (Stage 5)
- shadcn registry (@studio) built with the official shadcn CLI: items theme-engine, patterns, theme-studio, theme-tokens (registry/dist). Verified end-to-end with shadcn add against a locally served registry.
- Common verification commands (npm run verify:* / test:*) backed by scripts/verify/stage-05/checks.mjs; CI workflows in all 5 repos; release workflow publishing the registry artifact on tags.
- Clean-install verification for the 4 apps from git archives, update-path verification (Stage 2 snapshot + domain module/customizations merged forward), axe accessibility report, licenses inventory (docs/licenses.md/json).

### Changed
- Theme Engine, Patterns and Theme Editor unified at version 1.0.0 (from 0.1.0/0.2.0 internal milestones).
- Preference registry gained density and layout keys (defaults normal/classic; stored preferences from 0.1 migrate automatically).

### Notes
- Stage 6 (tenancy/multitenancy extensions) is intentionally not part of 1.0.0.
