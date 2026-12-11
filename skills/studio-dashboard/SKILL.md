---
name: studio-dashboard
description: "Compose dashboards from StatCard/MetricCard/ChartContainer/DashboardGrid/ActivityFeed patterns and host charts."
---

# Skill: studio-dashboard

## Purpose
Compose dashboards from StatCard/MetricCard/ChartContainer/DashboardGrid/ActivityFeed patterns and host charts.

## When to use
- Overview/analytics/finance style pages.

## When NOT to use
- Record CRUD (studio-resource) or settings pages (studio-forms).

## Mandatory rules
- Layout: PageContainer -> PageHeader -> DashboardGrid (stats row) -> ChartContainer panels. Numbers use StatCard/MetricCard with delta chips colored via success/destructive tokens.
- Charts consume chart tokens: host ChartContainer/ui chart with CSS vars --chart-1..5; custom bars via inline style backgroundColor var(--chart-N) (see MetricCard sparkline).
- Data honesty: demo datasets are labelled; realtime-looking widgets in upstream templates are decorative unless wired to real data — do not add fake live updates.
- Responsive: grids collapse (DashboardGrid), tables scroll horizontally inside cards (host table-container).

## Reference files
- Upstream screens: dashboard/finance, dashboard/crm, dashboard/analytics, dashboard/default (and their _components). Never (legacy) routes for new work.
- Gallery (dashboard/gallery) demonstrates each dashboard pattern standalone.

## Anti-patterns
- Hardcoded hex chart colors, summary cards duplicating StatCard markup per screen, animations that cannot be disabled (respect prefers-reduced-motion in new code).

## Done criteria
- Page renders in all presets + densities without overflow at 390px; chart colors follow theme tokens when preset changes.
