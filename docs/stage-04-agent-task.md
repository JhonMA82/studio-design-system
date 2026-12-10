# Registro de tarea de desarrollo mediante agente — Etapa 4

Tarea ejecutada en esta sesion siguiendo exclusivamente las instrucciones del proyecto (protocolo de etapas + skills/ creadas en esta etapa antes de construir el modulo).

## Enrutamiento aplicado (skill studio)
Crear modulo Customers + catalogo de patrones:
studio -> studio-framework -> studio-resource -> studio-data-table -> studio-forms -> studio-components -> studio-accessibility -> studio-verification.

## Decisiones tomadas desde las skills
- studio-framework: deteccion por archivos raiz en cada app; rutas /*/dashboard/customers y /*/dashboard/gallery por stack (App Router, file routes TanStack con generate-routes, Inertia Reference/* + rutas Go/Rust).
- studio-components: reutilizacion antes de crear: primitivas host (Button, Input, Card, Badge, Dialog, Table, Skeleton, Alert, NativeSelect, Command), DataTable nueva solo porque ninguna tabla existente era la abstraccion universal (las de upstream son por pantalla, users-table).
- studio-data-table: modo cliente en las 4 apps (datos del props/estado de pagina); modo servidor del patron queda disponible via prop server sin uso en Customers (documentado en la skill). Export CSV solo de filas visibles.
- studio-resource: Next/TanStack = modulo cliente con persistencia localStorage etiquetado "Datos demostrativos" (sin backend de dominio en plantilla); Go = handlers/modelo/migracion reales con validacion server-side; Rust = handlers con SQL parametrizado y validacion InvalidInput (mismo contrato de UI).
- studio-forms: ResourceForm + FormField; errores por campo; en Laravel los errores vienen del servidor (Inertia useForm errors).
- studio-accessibility: botones de fila con aria-label (View/Edit/Delete + nombre), gates con fallback textual, contraste reutilizando tokens (checks de Etapa 3 siguen verdes).

## Componentes reutilizados (no creados nuevos)
- Host: Dialog, Input, NativeSelect, Badge, Button, Alert, Table, Skeleton, Command (CommandPalette), Tooltip (gallery), Toaster (bridge por evento a la API nativa de cada stack: BaseUI toast manager en Next/TanStack, sonner en Laravel).
- Patrones nuevos del catalogo con consumidor real en Customers/Gallery: PageContainer, PageHeader, Breadcrumbs, DataTable, SearchInput (via DataTable), Pagination (via DataTable), ColumnVisibility (via DataTable), BulkActions (via DataTable), DataExportAction (via DataTable), ResourceForm, FormField, ConfirmDialog, PermissionGate, NotificationCenter, InlineAlert, showToast, EmptyState/LoadingState/ErrorState/Skeleton (gallery), StatCard/MetricCard/ChartContainer/DashboardGrid/ActivityFeed/DatePeriodSelector (gallery), DatePicker/DateRangePicker/SearchableSelect/MultiSelect/FileUploader (gallery), AppShell/ResponsiveNavigation/CommandPalette (gallery), Section (ambas paginas).

## Archivos (resumen)
- Central: packages/patterns (39 ficheros), skills/ (12), scripts/verify/stage-04, docs/stage-04-agent-task.md, este registro.
- Cada app: copia studio-patterns, pagina gallery, pagina customers (+ backend en Laravel: Go models/customer.go, migracion 0003, handlers/customers; Rust migracion 0003, src/http/handlers/customers.rs), item Gallery/Customers en sidebar, bridge de toast.

## Dependencias anadidas
- Ninguna nueva en produccion: patterns usa @tanstack/react-table ya presente en los 4 stacks (API v9: useTable + registry de features compartido, como upstream), sonner ya presente en Laravel (bridge), BaseUI toast manager ya presente en Next/TanStack.

## Pruebas ejecutadas
- Engine: tsc + 23 tests de contrato (Etapas 2-3) siguen verdes tras 0.2.0.
- Por stack: tsc (TanStack: solo los 4 errores preexistentes upstream) + builds de produccion + escenarios Etapa 4 14/14 x4 (crear/buscar/detalle/editar/reload/borrar con confirmacion, validacion, gallery, notificaciones, 0 pageerrors).
- Regresiones: Etapa 3 visual Next media 1.3782% (registrada antes de Etapa 4); en Etapa 4 la sidebar gana dos items (Gallery, Customers) — delta visual intencional documentado, sin cambios de tokens.

## Resultado
G4 generado por scripts/verify/stage-04/verify-stage4.mjs (ver reports/stage-04/report.json). Sin bloqueos.
