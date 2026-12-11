# Changelog

All notable changes to Studio Design System are documented here. Versioning policy: docs/versioning.md.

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
