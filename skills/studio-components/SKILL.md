---
name: studio-components
description: "Compose screens from existing primitives and patterns without duplication."
---

# Skill: studio-components

## Purpose
Compose screens from existing primitives and patterns without duplication.

## When to use
- Building or extending any UI element, card, table, form or dashboard widget.

## When NOT to use
- New primitive-level components (check ui/ first; if a shadcn primitive exists, use it from components/ui or studio/components/ui).

## Mandatory rules
- Check first, in order: (1) host ui primitives, (2) packages/patterns copies in the app (src/studio-patterns or resources/js/studio-patterns), (3) nearby screens (_components). Only then create a new component next to its route.
- Patterns catalog (packages/patterns/src): structure (PageContainer, PageHeader, Section, Breadcrumbs, ResponsiveNavigation, AppShell, CommandPalette), data (DataTable, FilterBar, SearchInput, Pagination, ColumnVisibility, BulkActions, DataExportAction), forms (ResourceForm, FormField, FormSection, DatePicker, DateRangePicker, FileUploader, SearchableSelect, MultiSelect), dashboards (StatCard, MetricCard, ChartContainer, DashboardGrid, ActivityFeed, DatePeriodSelector), states (EmptyState, LoadingState, ErrorState, Skeleton, ConfirmDialog, PermissionGate), communication (NotificationCenter, NotificationItem, InlineAlert, showToast).
- Do not modify files inside components/ui (upstream convention). Customize at usage sites with tokens/className.
- New shared components belong in _components until reused by a second screen; then promote to patterns package and re-copy to all apps.

## Reference files
- Gallery: /dashboard/gallery in each app demonstrates every pattern with live props.
- Existing screens as references: finance, crm, analytics, infrastructure (never (legacy) routes).

## Anti-patterns
- Copy-pasting a table/form per screen, arbitrary color classes like bg-[#...], new dependencies for what cn/cmdk/sonner already solve.

## Done criteria
- Component reused by at least two screens or listed in gallery with a real consumer; works across presets/densities; accessible name/labels present.
