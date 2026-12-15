---
name: studio-design-system
description: "Keep visual identity consistent: semantic tokens, presets, density, typography."
---

# Skill: studio-design-system

## Purpose
Keep visual identity consistent: semantic tokens, presets, density, typography.

## When to use
- Any styling, color, spacing, typography or component appearance work.

## When NOT to use
- Layout structure changes (studio-layout) or theme preference mechanics (studio-theme).

## Mandatory rules
- Consume semantic tokens only: background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, ring, chart-1..5, sidebar.*, success/warning/info pairs, radius, font-sans/heading/mono. Full contract: docs/architecture/design-token-contract.md.
- No arbitrary hex/rgb/oklch in components when a token exists. Exceptions only in upstream examples (logistics map) — do not copy that pattern.
- Presets (default/brutalist/soft-pop/tangerine) are immutable seeds; user themes are copies (Theme Studio).
- Density via data-density CSS (compact/normal/comfortable) in each app stylesheet (stage3.css appended); normal must remain pixel-identical to upstream.
- Fonts: semantic ids in packages/theme-engine/src/contracts/fonts.ts (19). Loading is adapter-specific: next/font (Next), stylesheet links (TanStack), @fontsource variables (Laravel). Font registry in each app must satisfy Record of FontId.

## Reference files
- Engine tokens: packages/theme-engine/src/contracts/tokens.ts (DEFAULT_TOKENS_LIGHT/DARK, re-exported by themes.ts); builtin preset overrides in contracts/presets.ts.
- App styles: Next src/app/globals.css; TanStack src/styles/styles.css; Laravel resources/js/studio/styles/studio.css (+ presets in styles/presets).

## Anti-patterns
- Hardcoded colors, direct --primary overrides outside the theme engine/branding, scaling the whole UI with CSS transform for density.

## Done criteria
- Works in light/dark and at least default + one custom theme; screenshots or computed-var probes recorded.
