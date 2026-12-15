---
name: studio-framework
description: "Work inside the active stack constraints: routing, server/client boundaries, data loading, navigation links."
---

# Skill: studio-framework

## Purpose
Work inside the active stack constraints: routing, server/client boundaries, data loading, navigation links.

## When to use
- Creating routes/pages or wiring navigation in any stack.

## When NOT to use
- Pure presentational components (studio-components) or theme tokens (studio-theme).

## Stack detection and conventions
- Next (studio-admin-next): App Router. Pages stay Server Components by default; interactive code in client components under _components. Links: next/link. Navigation hooks: next/navigation. Server actions: src/server/server-actions.ts. Preferences server read: getPreference in dashboard layout.
- TanStack Start (studio-admin-tanstack): file routes in src/routes/(main)/dashboard/<screen>/route.tsx with createFileRoute; npm run build regenerates src/routeTree.gen.ts via the Vite router plugin, so commit the regenerated file. Links: Link from @tanstack/react-router (to prop). Server functions: src/server/server-actions.ts (createServerFn). Dashboard layout loader: getDashboardLayout.
- Laravel Go (studio-admin-go): Inertia page components in resources/js/pages/Reference/**, routes in routes/web.go (inertia.Render), handlers in handlers/<area>/*.go, models in models/*.go, migrations in database/migrations/*.go registered in migrations.go. Links: default export from @/studio/lib/link (href prop) or Inertia router.
- Laravel Rust (studio-admin-rust): same frontend tree as Go. Routes in src/routes/web.rs, handlers in src/http/handlers/*.rs, migrations as .rs files in database/migrations (auto-compiled by macro directory), models via #[model] derive or raw db queries with laravel::db.

## Mandatory rules
- Respect the stack boundary: a page file must only import its own stack router/link/server helpers.
- Next: never add "use client" to page.tsx; interactive islands go to client components.
- TanStack: after adding a route file, run npm run build and include the regenerated routeTree.gen.ts changes.
- Laravel: page components receive props from handlers; mutations go through Inertia (router/useForm) to real endpoints; validation also runs on the backend.

## Reference files
- Next dashboard layout: src/app/(main)/dashboard/layout.tsx. TanStack: src/routes/(main)/dashboard/route.tsx. Go routes: routes/web.go. Rust routes: src/routes/web.rs.
- Theme boot per stack: Next src/scripts/theme-boot.tsx; TanStack src/scripts/theme-boot.tsx in root document; Laravel resources/js/studio/scripts/theme-boot.ts called from resources/js/app.tsx.

## Anti-patterns
- Importing next/link in TanStack/Laravel, @tanstack/react-router in Next/Laravel, inventing framework APIs (check node_modules types first).

## Done criteria
- tsc --noEmit passes with zero errors in every stack, production build passes, route reachable in browser.
