---
name: studio-theme
description: "Theme Engine preferences, dynamic themes, Theme Studio, import/export."
---

# Skill: studio-theme

## Purpose
Theme Engine preferences, dynamic themes, Theme Studio, import/export.

## When to use
- Changing presets, modes, fonts, custom themes, Theme Studio behavior, theme persistence.

## When NOT to use
- Structural layout changes (studio-layout) or branding storage backend (Stage 6).

## Mandatory rules
- Engine source of truth: packages/theme-engine (copied verbatim into each app plus Showcase; verify with docs/stage-02-engine-manifest.json hashes). Never edit only one app copy.
- Builtin presets are immutable seeds defined as override maps in contracts/presets.ts (parity with app preset CSS tested). Theme inheritance (extends) resolves against builtin + custom parents in runtime, boot, Theme Studio preview and export; exported themes/profiles are fully resolved and standalone.
- Preference keys (9): theme_mode, theme_preset, font, density, layout, content_layout, navbar_style, sidebar_variant, sidebar_collapsible. Defaults in contracts/preferences.ts.
- Custom themes: localStorage key studio:themes, JSON schemaVersion 1, tokens validated against allowlist (validation/theme-definition.ts). Builtin ids cannot be registered as custom.
- Theme Studio route: /dashboard/theme-studio in all stacks (packages/theme-editor copied to src/studio-theme-editor or resources/js/studio-theme-editor). Draft edits never persist until Save; Cancel reverts to snapshot.
- Boot script (bootstrap/boot-script.ts) must stay in sync: it validates cookies against registry + custom ids from localStorage and applies custom tokens before hydration. SSR root layouts must render data-density and data-layout defaults.
- Import CSS only through parseThemeCssImport allowlist; never insert unsanitized CSS.

## Reference files
- Theme files: packages/theme-engine/src/contracts/tokens.ts, contracts/presets.ts, resolver/resolve.ts, io/theme-io.ts, persistence/custom-themes.ts, accessibility/contrast.ts.
- UI: packages/theme-editor/src/ThemeStudio.tsx.

## Anti-patterns
- Editing report JSON to fake a pass, storing credentials in preferences, accepting url()/expression/@import in theme CSS.

## Done criteria
- Contract tests pass (tests/unit/theme-studio-engine.test.ts), browser scenario: create custom, edit light/dark, save, reload persists, export/import roundtrip.
