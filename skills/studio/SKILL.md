---
name: studio
description: "Entry point for any Studio Design System task. Detects the active stack and routes to specialist skills. This file does not replace them."
---

# Skill: studio (router)

## Purpose
Entry point for any Studio Design System task. Detects the active stack and routes to specialist skills. This file does not replace them.

## When to use
- Any new screen, module, dashboard, theme/layout/components change, or verification task in a Studio app.

## When NOT to use
- Pure backend work unconnected to UI screens (use framework skill only). Upstream audits (see docs/audit in the central repo).

## Procedure
1. Detect stack by files at app root: next.config.* + src/app = Next; vite.config.ts + src/routes + src/routeTree.gen.ts = TanStack Start; go.mod = Laravel Go; Cargo.toml + src/routes = Laravel Rust.
2. Classify task: create screen/module, modify visual identity, modify layout, compose components, build dashboard, verify.
3. Route:
   - New CRUD module (customers-like): studio-framework -> studio-resource -> studio-data-table -> studio-forms -> studio-verification.
   - Visual identity/theme: studio-design-system -> studio-theme -> studio-accessibility -> studio-verification.
   - Layout/shell: studio-layout -> studio-accessibility -> studio-verification.
   - Dashboard: studio-framework -> studio-dashboard -> studio-components -> studio-verification.
   - Generic components: studio-components -> studio-accessibility -> studio-verification.
4. State the route in your work notes before coding. Follow each skill in order.

## Mandatory rules
- Inspect existing components before creating new ones (studio-components).
- Semantic tokens only; never arbitrary hex/oklch/rgb when a token exists.
- Never import another stack framework (no next/* in TanStack/Laravel, no @tanstack/react-start in Next/Laravel, no @inertiajs/react outside Laravel).
- Verify with real builds and browser scenarios; never declare a gate passed by hand-editing report JSON.

## Reference files
- Central: docs/stage-02-integration.md, docs/audit/component-inventory.md, packages/theme-engine, packages/patterns, packages/theme-editor.
- Apps: AGENTS.md in each app root (Next/TanStack carry upstream conventions adapted).

## Anti-patterns
- Inventing backend APIs, duplicating shadcn primitives, copying pages from (legacy) routes, simulating saves that do not persist where a real backend exists (Laravel).

## Done criteria
- Route recorded, specialist skills followed, verification commands executed with exit codes recorded.
