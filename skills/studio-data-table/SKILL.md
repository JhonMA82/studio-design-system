---
name: studio-data-table
description: "Use or extend the universal DataTable pattern correctly (client vs server modes)."
---

# Skill: studio-data-table

## Purpose
Use or extend the universal DataTable pattern correctly (client vs server modes).

## When to use
- Any list/grid of records with search, sort, pagination or selection.

## When NOT to use
- Static marketing tables (plain ui/table is fine) or kanban/calendar views.

## The pattern (packages/patterns/src/data/data-table.tsx)
- Props: columns (ColumnDef array), data, loading, onRowClick, enableSelection + onSelectionChange, bulkActions(rows), exportFileName (CSV of visible/filtered rows in client mode; current page rows in server mode), emptyState, initialPageSize.
- Client mode (default): internal pagination/sorting/globalFilter with TanStack Table row models.
- Server mode: pass server={{ pageCount, pagination, onPaginationChange, sorting, onSortingChange, globalFilter, onGlobalFilterChange }}; the component switches to manual* modes and never fetches by itself (parent owns data fetching: Inertia props, server loader, or API call).
- Column visibility and CSV export are built in; selection adds a checkbox column automatically.

## Mandatory rules
- Keep sorting/filter state in one place: either internal (client) or server props — never both.
- Bulk/export honesty: export only rows the client legitimately has; for full-dataset export use a backend endpoint (DataExportAction only exports provided rows).
- Row actions (view/edit/delete) are buttons inside cells with aria-labels including the record name; DataTable guards onRowClick against interactive children (buttons/inputs/links) and supports Enter/Space on clickable rows.
- Headers with getCanSort render sort buttons with aria-sort on th.

## Reference files
- Customers columns: Next dashboard/customers/_components/customers-columns.tsx; TanStack/Showcase dashboard/customers/-components/customers-columns.tsx as canonical examples.
- Existing per-screen tables (users-table.tsx) remain valid references but new screens should use the pattern.

## Anti-patterns
- Fetching inside DataTable, duplicating pagination logic per screen, selection state stored outside the table without onSelectionChange.

## Done criteria
- Search narrows rows, sort toggles asc/desc, pagination pages, selection + bulk bar appear, empty state renders, CSV downloads with current filters.
