---
name: studio-accessibility
description: "Accessibility-first checks for every UI change (WCAG 2.2 AA target)."
---

# Skill: studio-accessibility

## Purpose
Accessibility-first checks for every UI change (WCAG 2.2 AA target).

## When to use
- Always, alongside the producing skill — not as a final polish step.

## Mandatory rules
- Contrast: checkContrast engine pairs (packages/theme-engine/src/accessibility/contrast.ts) >= 4.5 for normal text, >= 3 for large/UI. Theme Studio shows live warnings; do not ship themes that fail foreground/background.
- Names/labels: every interactive element has an accessible name (aria-label on icon buttons: e.g. Toggle dark, Select row). Form fields use FormField labels.
- Keyboard: dialogs/selects/menus from host primitives must be operable by keyboard (Esc closes, focus returns). Custom dropdowns (patterns SearchableSelect/MultiSelect/NotificationCenter) support Escape and button activation.
- Focus visible: rely on ring tokens (focus-visible:ring-ring/50 in primitives); never outline-none without a replacement.
- Status is never color alone: deltas include arrow icons + sign; errors are text.
- Motion: transitions disabled during theme boot (disable-transitions class); respect reduced motion in new animations.

## Reference files
- Contrast pairs list in accessibility/contrast.ts (CONTRAST_PAIRS). Theme Studio contrast card.
- Stage 5 adds axe-core automated checks; until then browser scenarios assert names/visibility programmatically.

## Anti-patterns
- Icon-only buttons without aria-label, divs with onClick as buttons, placeholder as label, suppressHydrationWarning beyond the root html element.

## Done criteria
- Scenario checks pass (names resolvable, no page errors), contrast warnings addressed or explicitly accepted in the stage report, keyboard path through the changed flow verified.
