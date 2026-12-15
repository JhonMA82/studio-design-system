---
name: studio-forms
description: "Build forms with ResourceForm/FormField that validate and report errors clearly."
---

# Skill: studio-forms

## Purpose
Build forms with ResourceForm/FormField that validate and report errors clearly.

## When to use
- Create/edit dialogs, settings forms, filters with date/searchable inputs.

## When NOT to use
- Single search input (use SearchInput pattern).

## Mandatory rules
- Compose: ResourceForm (submit/cancel/footer/error summary) + FormField (label/description/error/required) + host Input/NativeSelect + patterns DatePicker/DateRangePicker/SearchableSelect/MultiSelect/FileUploader as needed.
- Every field has a visible label (FormField htmlFor+id) and errors are text (not color alone) with role alert.
- Client validation: required, email format (simple regex + type=email where native), length caps. Show errors inline and in summary.
- Laravel: use Inertia useForm; server validation is authoritative — display form.errors from the backend per field. Never trust client-only validation.
- File uploads (FileUploader pattern): client-side list only in demos; real uploads need a backend endpoint with type/size validation (Stage 6 assets). Signalling "uploaded" without a request is prohibited.

## Reference files
- Login forms: src/app/(main)/auth/_components/login-form.tsx (Next) or src/routes/(main)/auth/-components/login-form.tsx (TanStack/showcase).
- Customers form: dashboard/customers/_components/customer-form.tsx (Next) or dashboard/customers/-components/customer-form.tsx (TanStack/showcase), using ResourceForm + FormField (aria-describedby/aria-invalid wired automatically).

## Anti-patterns
- Placeholder-only labels, errors only in red text without words, submit buttons that close without saving, any-typed form values.

## Done criteria
- Invalid submit shows field errors and keeps dialog open; valid submit persists (API/DB or labelled demo store) and closes with feedback; keyboard order logical.
