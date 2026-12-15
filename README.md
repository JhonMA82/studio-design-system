# Studio Design System

**Un sistema de diseño. Cuatro stacks. Desarrollo enfocado en el dominio.**

Studio Design System es una base completa para construir aplicaciones administrativas profesionales en cuatro tecnologías distintas —Next.js, TanStack Start, Laravel Go + Inertia y Laravel Rust + Inertia— compartiendo exactamente el mismo sistema visual: tokens de diseño, motor de temas, componentes, patrones de negocio (tablas, formularios, dashboards) y un editor visual de temas.

La idea es simple: **tú describes tu dominio** (productos, clientes, pedidos…) y la infraestructura ya está resuelta. El agente o el equipo desarrolla reglas de negocio, no pantallas desde cero.

> **Estado:** versión **1.2.0** · 12/12 quality gates acreditados con evidencia ejecutable (`reports/gates/`) · CI verde en los cinco repositorios.

---

## Capturas

Capturas reales del template limpio (starter común; el sistema visual es idéntico en los cuatro stacks). El Showcase incluye además las demos completas de dashboards, tablas, formularios y autenticación.

| Panel | Clientes |
| --- | --- |
| <img src="media/dashboard.png" alt="Panel limpio" width="100%" /> | <img src="media/customers.png" alt="Clientes" width="100%" /> |
| **Theme Studio** | **Login** |
| <img src="media/theme-studio.png" alt="Theme Studio" width="100%" /> | <img src="media/login.png" alt="Login" width="100%" /> |

<details>
<summary>Modo oscuro</summary>

![Panel en modo oscuro](media/dashboard-dark.png)

</details>

---

## Características

- **Cuatro stacks, una sola identidad visual.** El mismo tema se ve igual en Next.js, TanStack Start y Laravel (Go y Rust). Cada app funciona de forma autónoma: sin servicios centrales ni dependencias en tiempo de ejecución del repositorio central.
- **Tokens de diseño como contrato único.** Colores, tipografía, radios, sombras, movimiento y densidad definidos una sola vez, validados en cliente y servidor, y consumidos por todos los componentes en los cuatro stacks.
- **Theme Studio integrado.** Editor visual en tres niveles (Simple, Avanzado, Experto) sobre las pantallas reales de tu app —incluidos diálogos, menús y tooltips—, con preview lado a lado, historial deshacer/rehacer e importación/exportación en JSON y CSS.
- **Temas con herencia.** Un tema nuevo puede partir de un preset (Default, Brutalist, Soft Pop, Tangerine) y cambiar solo lo que necesita; al exportarlo queda como un tema completo y autónomo.
- **Design Profiles portables.** Toda la identidad de una aplicación (tema + preferencias de apariencia + marca) en un único JSON versionado que puedes importar en cualquier stack.
- **Patrones de aplicación listos para usar.** App Shell, navegación, DataTable con paginación/búsqueda/filtros en servidor, formularios con validación de backend, dashboards, estados vacíos/carga/error y notificaciones.
- **Studio Showcase.** Esta misma base incluye todas las pantallas de ejemplo originales navegables (dashboards, formularios, tablas, autenticación, Theme Studio) para explorar el sistema antes de usarlo.
- **Starters limpios como plantillas de GitHub.** Cada stack arranca solo con lo fundamental —sin datos de ejemplo ni rutas demo— listo para crecer con tu dominio.
- **Skills y matriz de referencia para agentes.** Doce skills versionadas y una Reference Matrix generada que enlaza cada intención («necesito un CRUD») con su patrón, ejemplo canónico y archivos exactos.
- **Calidad verificable.** Doce quality gates secuenciales (G01–G12) con evidencia automática: si una etapa no está acreditada, la siguiente no puede darse por terminada.

---

## Los cinco repositorios

| Repositorio | Stack | Úsalo para |
|---|---|---|
| [JhonMA82/studio-design-system](https://github.com/JhonMA82/studio-design-system) | Este repo: motor, patrones, editor, registry, Showcase y documentación | Entender y personalizar el sistema; ejecutar el Showcase |
| [JhonMA82/studio-admin-next](https://github.com/JhonMA82/studio-admin-next) | Next.js 16 + React 19 (App Router) | Tu app con SSR de Next.js |
| [JhonMA82/studio-admin-tanstack](https://github.com/JhonMA82/studio-admin-tanstack) | TanStack Start + Vite | Tu app con TanStack Router/Start |
| [JhonMA82/studio-admin-go](https://github.com/JhonMA82/studio-admin-go) | Laravel Go + Inertia React | Tu app con backend Go y persistencia real |
| [JhonMA82/studio-admin-rust](https://github.com/JhonMA82/studio-admin-rust) | Laravel Rust + Inertia React | Tu app con backend Rust y persistencia real |

---

## Instalación

### Requisitos

- **Node.js** 22.18+ o 24.11+ (con npm) — necesario en todos los casos.
- **Go 1.27+** — solo para `studio-admin-go`.
- **Rust 1.99+** (edition 2024) — solo para `studio-admin-rust`.
- Opcional: GitHub CLI (`gh`) para clonar los cinco repos y ver el estado de CI.

### Opción 1 (recomendada): crear tu app desde un template

Los cuatro starters son **GitHub Templates**: entra al repo de tu stack (tabla superior), pulsa **Use this template → Create a new repository**, y clona tu copia:

```bash
git clone https://github.com/TU-USUARIO/NOMBRE-DE-TU-APP.git
cd NOMBRE-DE-TU-APP
npm ci --ignore-scripts --no-audit --no-fund
```

Después ejecuta según tu stack (también en la sección siguiente) y borra o adapta el módulo de clientes de ejemplo.

### Opción 2: clonar un starter directamente

| Stack | Instalar y ejecutar | URL local |
|---|---|---|
| Next.js | `npm ci --ignore-scripts --no-audit --no-fund` → `npm run dev` | http://localhost:3000 |
| TanStack Start | `npm ci --ignore-scripts --no-audit --no-fund` → `npm run dev` | http://localhost:3000 |
| Laravel Go | `cp .env.example .env` (ajusta `DATABASE_URL=sqlite:storage/studio.sqlite`) → `npm ci` → `go build -o bin .` → `./bin migrate` → `npm run dev` | http://127.0.0.1:8000 |
| Laravel Rust | `cp .env.example .env` (ajusta `DB_CONNECTION=sqlite` y `DATABASE_URL=sqlite://database/database.sqlite?mode=rwc`) → `npm ci` → `cargo build` → `./target/debug/studio-admin-rust migrate` → `npm run dev` | http://127.0.0.1:8000 |

Guía detallada por stack (variables de entorno, builds de producción, rutas): [docs/install.md](docs/install.md).

### Ejecutar el Showcase en local

El Showcase es la aplicación completa de ejemplos del sistema. Desde este repositorio:

```bash
cd apps/showcase
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

Abre http://localhost:3000 y navega por dashboards, formularios, tablas y pantallas de autenticación cambiando de tema en `/dashboard/theme-studio`.

---

## Uso

### Tu primera app en cinco pasos

1. **Crea la app** desde el template de tu stack (Opción 1 de instalación).
2. **Ejecútala** con el comando de tu stack y abre http://localhost:3000: verás el panel limpio, el módulo de clientes de ejemplo y el Theme Studio.
3. **Personalízala**: entra a `/dashboard/theme-studio`, cambia colores, tipografía, densidad o layout, y guarda tu tema (los presets originales no se modifican: se duplican).
4. **Sustituye el ejemplo por tu dominio**: el módulo de clientes es una referencia funcional completa (listado server-side, formulario validado, detalle, borrado con confirmación); adapta sus archivos a tus entidades.
5. **Añade capacidades bajo demanda** cuando las necesites (nuevas secciones, gráficas, calendario, kanban…) — ver «Instalar piezas con el registry».

### Temas y apariencia

El sistema incluye cuatro presets inmutables que puedes aplicar y duplicar:

| Preset | Carácter |
|---|---|
| Default | Neutro y profesional, claro y oscuro cuidados |
| Brutalist | Alto contraste, bordes duros, radios mínimos |
| Soft Pop | Colorido y amable |
| Tangerine | Cálido, acento naranja |

En `/dashboard/theme-studio` (presente en los cuatro starters y en el Showcase) puedes:

- Cambiar modo claro/oscuro, densidad, layout, tipografía y movimiento.
- Editar tokens por nivel: **Simple** (color principal y forma), **Avanzado** (superficies, sidebar, estados, fuentes) o **Experto** (gráficas, alias y valores numéricos).
- Crear temas que **heredan** de un preset y sobrescriben solo unos valores, importar/exportar temas en JSON o CSS, y exportar la identidad completa como **Design Profile**.

Un Design Profile es un JSON como este (extracto) que puedes importar tal cual en cualquier stack desde Theme Studio:

```json
{
  "schemaVersion": 1,
  "id": "consulting-navy",
  "name": "Consulting Navy",
  "appearance": { "themeId": "consulting-navy", "typographyId": "inter", "densityId": "comfortable" },
  "theme": {
    "schemaVersion": 1, "id": "consulting-navy", "name": "Consulting Navy", "extends": "default",
    "tokens": { "light": { "primary": "#1e3a5f", "radius": "0.375rem" }, "dark": { "primary": "#7fb3e8" }, "shared": {} }
  }
}
```

Hay dos perfiles de ejemplo listos para probar en `packages/theme-engine/profiles/`. Al exportar un tema, el archivo resultante ya está completamente resuelto: no necesita consultar a su tema padre.

### Instalar piezas con el registry

El núcleo visual se distribuye como registry oficial de shadcn (`@studio`). En apps web (Next/TanStack), añade el registro a tu `components.json`:

```json
{ "registries": { "@studio": "http://127.0.0.1:8899/r/{name}.json" } }
```

sirve antes el directorio `registry/dist` de este repo en esa URL (por ejemplo con `python3 -m http.server 8899 --directory registry/dist`), o apunta la URL a tu hosting estático o al tag publicado (`https://raw.githubusercontent.com/JhonMA82/studio-design-system/v1.2.0/registry/dist/r/{name}.json`). Después instala lo que necesites:

```bash
npx shadcn@4.24.1 add @studio/theme-engine
npx shadcn@4.24.1 add @studio/patterns
npx shadcn@4.24.1 add @studio/theme-studio
npx shadcn@4.24.1 add @studio/theme-tokens
```

En Laravel Go/Rust existen variantes con destinos `resources/js/` (`@studio/theme-engine-laravel`, `@studio/patterns-laravel`, `@studio/theme-studio-laravel`, `@studio/theme-tokens-laravel`). Cada instalación queda como copia autónoma en tu proyecto: tu app no depende de este repositorio en tiempo de ejecución.

### Desarrollar tu dominio

- **Patrones disponibles** en `packages/patterns` (y copiados como `src/studio-patterns` o `resources/js/studio-patterns` en cada starter): App Shell, encabezado de página, DataTable (cliente y servidor), formularios de recursos, barra de filtros, dashboard grid, tarjetas de métricas, estados (vacío/error/carga/confirmación) y notificaciones.
- **Referencia rápida**: [docs/reference-matrix.json](docs/reference-matrix.json) relaciona cada intención («quiero un CRUD», «un dashboard») con su patrón, ejemplo canónico y archivos — generada desde el inventario auditado, no escrita a mano.
- **Skills para agentes** (Codex, OpenCode y similares): la carpeta `skills/` contiene el punto de entrada `studio` y skills especializadas (framework, recursos, data-table, formularios, dashboards, temas, layout, componentes, accesibilidad y verificación).

---

## Verificación y calidad

El proyecto se acredita con doce quality gates secuenciales: ninguna etapa puede darse por terminada si la anterior no está aprobada con evidencia ejecutada. No es documentación: es el resultado real de ejecutar builds, pruebas, navegador y comparaciones visuales en los cinco repos.

```bash
npm run gate:status                 # estado de los gates revalidado contra los commits actuales
npm run gate:verify -- G01          # verificación integral de los cinco repos (requiere los clones hermanos)
npm run verify:release              # tipos, lint, tokens, temas, arquitectura, pruebas, perf, registry, a11y, visual, e2e
```

- Estado detallado: [docs/implementation/implementation-status.json](docs/implementation/implementation-status.json) (generado, no editar a mano).
- Criterios de aceptación por gate: [docs/implementation/acceptance-criteria.md](docs/implementation/acceptance-criteria.md).
- Decisiones técnicas: [docs/implementation/decisions.md](docs/implementation/decisions.md).
- La CI de GitHub ejecuta tipos/lint/tokens/themas/arquitectura/unitarios/registry y los gates en cada cambio, y la verificación integral G01 de forma programada/semanal.

---

## Estructura de este repositorio

```text
studio-design-system/
├── apps/showcase/          Aplicación completa de ejemplos navegables
├── packages/
│   ├── theme-engine/       Motor de temas: contratos, validador, resolver, runtime, persistencia
│   ├── theme-editor/       Theme Studio (editor visual de temas y perfiles)
│   ├── patterns/           Patrones de aplicación (shell, tablas, formularios, dashboards…)
│   └── tokens/             Fachada del contrato de tokens (fundación del sistema)
├── registry/               Registry @studio distribuible (shadcn) + su constructor
├── skills/                 Skills de agente (12) con enrutador principal
├── scripts/verify/         Verificadores: gates G01-G12, visual, accesibilidad, registry, sondas G11
├── tests/ + tests/visual/  Pruebas unitarias, de tokens y baselines visuales fijados por commit
├── docs/                   Arquitectura, auditoría upstream, contratos e implementación
└── reports/gates/          Evidencia automática de los doce gates
```

## Documentación

- [Guía de instalación detallada](docs/install.md) · [Versionado](docs/versioning.md) · [Actualizaciones](docs/upgrading.md)
- [Arquitectura del sistema](docs/architecture/architecture-overview.md) · [Contrato de tokens](docs/architecture/design-token-contract.md)
- [Plan maestro y estado](docs/implementation/master-plan.md) · [Criterios de aceptación](docs/implementation/acceptance-criteria.md)
- [Procedencia y auditoría upstream](docs/audit/upstream-provenance.md) · [Licencias de terceros](docs/licenses.md)

## Créditos

Studio Design System se construye sobre **Studio Admin**, la familia de templates de **Mohammed Arham Khan** ([@arhamkhnz](https://github.com/arhamkhnz)), publicada bajo licencia MIT.

- Plantilla original Next.js: [next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard)
- Núcleo visual Base UI: [next-shadcn-admin-dashboard-baseui](https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui)
- Variante React Aria: [next-shadcn-admin-dashboard-aria](https://github.com/arhamkhnz/next-shadcn-admin-dashboard-aria)
- Plantilla TanStack Start: [tanstack-shadcn-admin-dashboard](https://github.com/arhamkhnz/tanstack-shadcn-admin-dashboard)

Copyright (c) Mohammed Arham Khan. Los commits y la atribución completa están fijados en [docs/audit/upstream-provenance.md](docs/audit/upstream-provenance.md); cada repositorio conserva su aviso de licencia MIT.

## Licencia y procedencia

Studio Design System se distribuye bajo la licencia MIT incluida en [LICENSE](LICENSE). Las aplicaciones base derivan de la familia abierta Studio Admin (MIT), fijada por commit en [docs/audit/upstream.json](docs/audit/upstream.json) y acreditada en [docs/licenses.md](docs/licenses.md); cada repositorio conserva su aviso de licencia.

---

**Studio Design System** — Un sistema de diseño. Cuatro stacks. Tú concéntrate en el dominio.
