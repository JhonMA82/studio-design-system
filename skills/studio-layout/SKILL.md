---
name: studio-layout
description: "App shell composition and layout modes: classic, floating, inset, rail, topnav, hybrid, double."
---

# Skill: studio-layout

## Purpose
App shell composition and layout modes: classic, floating, inset, rail, topnav, hybrid, double.

## When to use
- Sidebar/header/content arrangement, responsive navigation, full-bleed content areas.

## When NOT to use
- Token/color work (studio-design-system) or menu item content (studio-framework routing).

## Mandatory rules
- One navigation tree (src/navigation/sidebar/sidebar-items.ts per app; Laravel filtered by resources/js/admin/navigation.ts to implemented routes). Layout modes compose chrome around the SAME tree; never duplicate nav data per layout.
- Layout preference key layout (data-layout) + sidebar_variant/collapsible/content_layout/navbar_style remain separate concerns. Mapping: floating/inset modes drive sidebar variant; rail forces icon collapsible + closed by default; topnav hides sidebar and shows TopNav; hybrid shows sidebar + TopNav row; double adds SecondaryNav panel.
- TopNav/SecondaryNav live in dashboard _components/header/top-nav.tsx per app (Link/router differs per stack).
- Dashboard layout entry points: Next src/app/(main)/dashboard/layout.tsx (RSC, cookie read), TanStack src/routes/(main)/dashboard/route.tsx (loader + live store override), Laravel resources/js/studio/dashboard/layout.tsx (client store).
- Full-bleed pages: inner div supports data-content-padding="false" on a descendant (existing convention).

## Reference files
- Engine layout contract: packages/theme-engine/src/contracts/layout.ts.
- Existing shell primitives: components/ui/sidebar.tsx per app (do not modify).

## Anti-patterns
- Duplicating sidebar trees for topnav/double, hiding navigation on mobile without an alternative, layout changes that only work at one viewport.

## Done criteria
- Each mode verified reachable: switch layout, reload persists (data-layout), active item highlighted, mobile viewport usable, keyboard focus visible.
