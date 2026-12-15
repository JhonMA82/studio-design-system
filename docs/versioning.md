# Versioning policy

Studio Design System releases use Semantic Versioning 2.0.0 per artifact. The design-system release (currently 1.2.0) aligns its artifacts; framework versions are independent and never mixed into artifact versions.

## Artifacts and versions

| Artifact | Version source | Current | Compatibility promise |
|---|---|---|---|
| Design token contract | THEME_TOKEN_NAMES + DEFAULT_TOKENS in packages/theme-engine/src/contracts/tokens.ts (re-exported by themes.ts) | 1.2.0 | Token names are stable within a major. Removing/renaming a token is a breaking change. |
| Theme format (JSON/CSS exchange) | ThemeDefinition.schemaVersion + validateThemeDefinition | schemaVersion 1 | Readers accept v1; writers emit v1. A new schemaVersion requires a migration in resolver/migrateStoredPreferences. |
| Theme Engine | packages/theme-engine/package.json + STUDIO_THEME_ENGINE_VERSION | 1.2.0 | Preference keys/defaults/attributes are stable within a major. New keys with safe defaults are minor. |
| Patterns | packages/patterns/package.json | 1.2.0 | Component props are stable within a major; DataTable server/client prop contract is part of it. |
| Theme Editor | packages/theme-editor/package.json | 1.2.0 | UI surface (routes/testids) stable within a major. |
| Adapters (next/tanstack/browser/inertia) | adapters/ in central repo | 1.2.0 | Boot script output contract (attributes applied) stable within a major. |
| Registry (@studio) | registry/dist items | 1.2.0 | Item names stable; file contents follow the artifact versions above. Breaking item changes require a major bump + changelog entry. |

## Breaking changes and migrations
- Breaking: removing a preference key, changing a default that alters the normal-density/preset visuals, renaming tokens or registry items, changing ThemeDefinition v1 validation semantics.
- Migrations: stored preferences migrate via migrateStoredPreferences (unknown/future versions fall back to safe defaults with issues recorded). Custom themes in localStorage (studio:themes) are untouched by upgrades.
- Deprecations are announced one minor before removal, with the replacement documented in CHANGELOG.

## Minimum verified framework versions (1.2.0 matrix)
- Node ^22.18.0 || ^24.11.0 || >=26.0.0 (scaffold engines; CI uses 22)
- React 19.3.x (all stacks)
- Next.js 16.5.1 (studio-admin-next lockfile)
- TanStack Start 1.170.x + Router (lockfile-pinned in studio-admin-tanstack)
- TanStack Table 9.3.1 (patterns DataTable v9 API: useTable + features registry)
- Tailwind CSS 4.x (4.1.5 web apps, 4.3.3 Laravel scaffolds), TypeScript 6.x web / 5.9.x Laravel scaffolds
- @base-ui/react 1.9.0 (Next/TanStack primitives; Laravel frontend uses Radix wrappers from the prior port)
- Laravel Go: go 1.27 toolchain, go.laravel.com v0.3.0 (go.mod)
- Laravel Rust: edition 2024, rust-version >= 1.99, laravel-rust 0.3.0 (Cargo.toml)
- shadcn CLI 4.24.1 (registry build/add verification)

## Release process
1. Bump artifact versions + STUDIO_THEME_ENGINE_VERSION, update CHANGELOG.
2. Re-copy engine/editor/patterns into the 4 app repos (integration scripts), rebuild manifests.
3. Run npm run verify:release at the central root (long; includes browser matrices).
4. Run scripts/verify/stage-05/verify-stage5.mjs to produce the gate report.
5. Tag vX.Y.Z. The release workflow builds and uploads registry/dist as artifact.
