
# Stage 2 integration notes

## Portable core
packages/theme-engine/src is framework-free apart from store/ (zustand vanilla) and react/ (React + zustand). Contracts, validation, registry, resolver, runtime and persistence adapters use no Next, TanStack, Inertia, Go or Rust imports. The same source tree is copied verbatim into each reference app (proven by SHA256 manifest in docs/stage-02-engine-manifest.json):
- Next/TanStack: src/studio-theme-engine/
- Laravel Go/Rust (Inertia React): resources/js/studio-theme-engine/

App code keeps its original import paths through thin shims in src/lib/preferences/*, src/stores/preferences/* and src/scripts/theme-boot.tsx (Next/TanStack) or resources/js/studio/lib/preferences/* etc. (Laravel), so screens/layouts were not rewritten.

## Persistence matrix
- client-cookie (all 7 upstream keys): CookieAdapter + localStorage mirror studio:pref:* for cross-tab storage events. Boot script reads cookie first, then mirror.
- localStorage mode: LocalStorageAdapter (registry-supported, no upstream key uses it by default).
- server-cookie: ServerTransportAdapter injected by framework shims (Next Server Action, TanStack createServerFn). Without transport it falls back to client cookie (documented, mode currently unused upstream).
- memory: MemoryAdapter for tests/preview.

## Fonts
Semantic ids (19) live in contracts/fonts.ts. Loading stays adapter-specific: next/font (Next), stylesheet links (TanStack), @fontsource CSS variables (Laravel). App font registries are typed satisfies Record<FontId, ...> so drift fails typecheck.

## Known stage-2 limits
- Custom dynamic themes are Stage 3: registry.register exists in-memory, theme_preset preference still validates builtin ids.
- Density is normal only (Stage 3). layoutId aliases sidebarVariant in Stage 2.
- CSP nonce support: browser adapter accepts nonce; Next/TanStack script tags may need nonce plumbing if a deployment enables strict CSP (documented, not silently claimed).

## Laravel Go/Rust: scaffold, overlay y base de datos local
Ambos parten de scaffold oficial limpio (laravel new --go / --rust, CLI 0.5.2) en ~/dev/studio-admin-go y ~/dev/studio-admin-rust. El frontend resources/js/studio previo (derivado de next-baseui, 0 imports next/tanstack verificado) se superpone con el engine en resources/js/studio-theme-engine/ y shims en studio/lib/preferences, studio/stores y studio/scripts/theme-boot.ts (bootStudioTheme imperativo, reutilizado tal cual de la interfaz previa).
Glue minimo de host en resources/js/admin/: shared.ts (tipos SharedProps/Account), navigation.ts (sidebar filtrada a rutas implementadas) y activity.tsx (tabla stub tipada). Sin esto, el frontend previo no compilaba fuera de su app admin privada (@/admin/*).
Base de datos local de desarrollo (no versionada, .env): DATABASE_URL sqlite (Go: sqlite:storage/studio.sqlite con driver sqlite registrado en bootstrap ademas de postgres; Rust: sqlite://database/database.sqlite?mode=rwc con feature database-sqlite). El .env.example oficial con Postgres queda intacto. Migraciones: binario migrate (Go: 3 migraciones del scaffold; Rust: equivalente tras cargo build).
Rutas registradas: / -> /dashboard/default, /dashboard/{default,crm,finance,users,profile}, /auth/v1/login (Inertia Reference/*). Sin auth real en Etapa 2: share user=null, abilities={} (tipos honestos; el shell usa datos demo de studio/data/users como upstream).

## Incidencias registradas (no ocultadas)
- TanStack upstream trae 4 errores tsc preexistentes (scroll-area React sin uso, app-config version, chat-sidebar _isCollapsed, root-error unknown): ficheros byte-identicos al clon upstream, ninguno en studio-theme-engine. El build real (vite/nitro) es PASS.
- Node_modules del scaffold Rust quedaron con binarios .node truncados (~4 MB uniformes; la creacion coincidio con /tmp tmpfs lleno) causando SIGBUS en vp. Reinstalacion limpia con npm ci desde el lockfile lo resolvio (binario 38 MB, build PASS). /tmp es tmpfs de 1,9 GiB en esta maquina: los clones upstream se movieron a ~/.cache/studio-design-system/upstream con symlink en /tmp/opencode/upstream.
- El popover de LayoutControls en builds Laravel puede cerrar tras cambiar un Select: el harness de escenarios reabre el popover si hace falta y usa selectores CSS por aria-label (el rol accesible del ToggleGroup difiere por version de Base UI entre locks).


## Resultados por stack (evidencia en reports/stage-02/)
- next (~/dev/studio-admin-next @ 3e59b66): tsc PASS, next build PASS, escenarios 12/12, diff visual vs baseline Etapa 1 media 0.23% (36 capturas 1920, max 1.889% widgets dinamicos).
- tanstack (~/dev/studio-admin-tanstack @ e89a2bf): vite build PASS (.output), escenarios 12/12, tsc con 4 errores preexistentes upstream (0 en engine).
- go (~/dev/studio-admin-go @ 3ccc5a6): scaffold oficial + overlay, frontend tsc PASS, vp build PASS, go build PASS, migrate 3, escenarios 12/12 en :8000 con SQLite local.
- rust (~/dev/studio-admin-rust @ 2d04731): scaffold oficial + mismo overlay, frontend tsc PASS, vp build PASS tras reinstalar node_modules limpio, cargo check PASS, cargo build PASS, migrate 3, escenarios 12/12 en :8000 con SQLite local.
Escenarios identicos en los 4: carga inicial, popover de controles, cambio de preset a brutalist, modo oscuro, fuente Inter, sidebar floating+offcanvas, contenido full-width, navbar scroll, persistencia tras reload, sync cross-tab, modo system con SO oscuro, fallback ante cookie invalida, 0 errores de pagina.
Fuera de alcance Etapa 2 (declarado): temas dinamicos sin recompilar (Etapa 3), densidades (Etapa 3), auth/tenancy real (Etapa 6), suite visual con diff automatizado en CI (Etapa 5).

## Etapa 3 (engine 0.2.0) — resultados
- Theme Studio en /dashboard/theme-studio en los 4 stacks (packages/theme-editor copiado con rewrites por stack: Base UI en Next/TanStack, Radix en Laravel).
- Temas dinamicos JSON v1 en localStorage (studio:themes), presets builtin inmutables, import JSON/CSS controlado y export JSON/CSS. Cross-app verificado: export Next importado en TanStack y Go; export TanStack importado en Rust; los 4 exports equivalen en tokens light/dark.
- Densidad compact/normal/comfortable por data-density + CSS sobre data-slot/data-size (normal = sin reglas, identico a upstream). Layouts classic/floating/inset/rail/topnav/hybrid/double compuestos sobre el App Shell existente (un solo arbol de navegacion; TopNav/SecondaryNav derivados de sidebarItems). Branding global (nombre, logos, favicon, primario institucional) en localStorage validado, aplicado en sidebar/header.
- Escenarios Etapa 3: 14/14 en los 4 stacks (reports/stage-02/stage3-*.json). Regresion visual Next Etapa 3 vs baseline Etapa 1: media 1.3782% (auth 0.0% exacto; dashboards ~1.5% por la nueva fila Theme Studio en sidebar, cambio intencional documentado).
- Commits hermanos Etapa 3: next 393a68d, tanstack 6d3a374, go 0b59523, rust 06b818b.

## Etapa 4 — resultados
- packages/patterns (39 ficheros): catalogo completo 4.3 con consumidores reales (Customers + Gallery en los 4 stacks). Copias en apps con rewrites de alias documentados (verificados por hash normalizado en verify-stage4).
- DataTable universal sobre TanStack Table v9 (useTable + features registry compartido, FlexRender): modos cliente y servidor (props manuales), busqueda, ordenacion, paginacion, visibilidad de columnas, seleccion/bulk y export CSV honesto (solo filas visibles del cliente).
- Gallery en /dashboard/gallery y Customers en /dashboard/customers en los 4 stacks. Customers: Next/TanStack demo cliente etiquetado con persistencia localStorage; Go backend real (modelo/migracion/handlers, validacion server-side, flash); Rust backend real (SQL parametrizado + InvalidInput, migracion .rs). Escenarios 14/14 x4 (reports/stage-04/stage4-*.json).
- Skills de agente en skills/ (12) con enrutamiento desde studio; AGENTS.md del repo central actualizado. Registro de la tarea de agente en docs/stage-04-agent-task.md.
- Commits hermanos Etapa 4: next 36d06fb, tanstack abdb6b2, go 38af29a, rust a5c4801.

## Etapa 5 (1.0.0) — resultados
- Registro shadcn @studio construido con CLI oficial 4.24.1 (scripts/registry/build-registry.mjs -> registry/dist/r/{theme-engine,patterns,theme-studio,theme-tokens}.json + index). Verificado end-to-end: servidor estatico local + shadcn add sobre copia limpia de studio-admin-next sin las carpetas studio; restauracion byte-identica y tsc PASS (reports/stage-05, log del modo registry).
- Instalaciones limpias desde git archive de los 4 repos hermanos: Next (ci/tsc/build), TanStack (ci/generate/build), Go (ci/tsc/front/go build/migrate), Rust (ci/tsc/front/cargo desde target fresco). Logs clean-*.log en reports/stage-05.
- Actualizacion verificada: snapshot Stage 2 + modulo de dominio invoices-lite + personalizacion Acme Admin en app-sidebar; cherry-picks Stage 3/4/5 (+fix a11y) con un unico conflicto en app-sidebar resuelto conservando la personalizacion como fallback de branding. Chequeo en navegador 6/6: dominio preservado, nombre personalizado visible, tema custom migrado (--primary #ff0000 tras reload), defaults nuevos (layout classic / density normal) sobre preferencias Stage 2, modulo Customers presente (reports/stage-05/update-check.json).
- Accesibilidad (axe-core, modo test:accessibility): paginas nuevas (customers/gallery/theme-studio) con 0 violaciones critical/serious; /dashboard/default conserva 2 button-name heredados de upstream (selects de LayoutControls; baseline upstream sin modificar: 3, incluido el popover trigger que nuestras apps si etiquetaron). Moderates region/heading-one son de la plantilla. Detalle y baseline en reports/stage-05/accessibility.json.
- CI: workflows en los 5 repos (.github/workflows/ci.yml validos) + release.yml central que publica el artefacto registry en tags. La ejecucion en GitHub queda pendiente de publicar los repos (sin remotes en este entorno); la matriz equivalente local es la evidencia de reports/stage-05.
- Versionado: paquetes 1.0.0 (docs/versioning.md), CHANGELOG 1.0.0, inventarios de licencias generados (docs/licenses.json/md).
