---
name: studio-resource
description: "Build a complete CRUD resource module (list/create/edit/detail/delete) end to end."
---

# Skill: studio-resource

## Purpose
Build a complete CRUD resource module (list/create/edit/detail/delete) end to end.

## When to use
- New domain module with records (customers, products, invoices...).

## When NOT to use
- Read-only showcases (use studio-dashboard) or single-form pages (studio-forms).

## Procedure
1. Route the task (studio-resource) and pick backend strategy per stack:
   - Next/TanStack templates have no domain backend: client module with useState + localStorage persistence, dataset explicitly labelled demo ("Datos demostrativos") in the UI. Never present simulated saves as server persistence.
   - Laravel Go/Rust: real backend. Go: model in models/, migration in database/migrations (register in migrations.go), handler in handlers/<resource>/ with validation rules, Inertia routes (GET page with props, POST, PATCH /{id}, DELETE /{id}), flash + web.Back(). Rust: raw parametrized SQL via laravel::db (default_connection().query(AssertSqlSafe(..)).bind(..)) or #[model] derive, .rs migration in database/migrations, handlers in src/http/handlers/, InvalidInput for validation errors.
2. List screen: PageContainer + PageHeader + patterns DataTable (search, sort, pagination, selection, export) + New button.
3. Create/edit: ResourceForm inside Dialog with FormField fields; validation client (required/email) AND server (Laravel). Errors shown per field.
4. Detail: Dialog with read-only fields from the record (no extra endpoint needed when list props include fields).
5. Delete: ConfirmDialog (destructive) -> mutation -> list refresh + success toast/flash.
6. Permission demo: wrap destructive actions in PermissionGate where relevant.

## Reference implementation
- Customers module: src/app/(main)/dashboard/customers (Next), src/routes/(main)/dashboard/customers (TanStack), resources/js/pages/Reference/dashboard/customers.tsx + handlers/customers (Go), + src/http/handlers/customers.rs (Rust).

## Mandatory rules
- Identifiers from the URL/body are re-validated server-side (positive int ids, unique email checks in the handler, not only DB constraint).
- No credentials or sensitive fields in preference/localStorage stores. Demo persistence keys are versioned (...:v1).
- Success feedback: toast (showToast from patterns) on client modules; Inertia flash on Laravel.

## Anti-patterns
- Fake save buttons that only close the dialog, DELETE via GET, trusting client validation alone on Laravel.

## Done criteria
- Browser scenario: search filters, create appears, edit persists after reload, detail shows data, delete requires confirmation and removes, invalid submit shows errors. Recorded per stack.
