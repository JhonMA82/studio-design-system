# AGENTS.md — Studio Design System

Lee primero docs/audit/upstream-audit.md, docs/architecture/design-token-contract.md, docs/stage-02-integration.md y el ADR aplicable. Protocolo de etapas/gates: encargo maestro secciones 0.5 y 7 (secuencial; PASSED es el unico estado que desbloquea la siguiente etapa; los reportes los genera un script, nunca a mano).

## Enrutamiento por skills (skills/ en este repo)

Usa la skill studio como punto de entrada y sigue la ruta segun la tarea:
- Nueva pantalla o modulo CRUD: studio-framework -> studio-resource -> studio-data-table -> studio-forms -> studio-verification.
- Identidad visual o temas: studio-design-system -> studio-theme -> studio-accessibility -> studio-verification.
- Layout o shell: studio-layout -> studio-accessibility -> studio-verification.
- Dashboard: studio-framework -> studio-dashboard -> studio-components -> studio-verification.
- Componentes genericos: studio-components -> studio-accessibility -> studio-verification.
Cada SKILL.md define proposito, cuando usarla/no usarla, procedimiento, reglas, archivos de referencia reales y criterios de finalizacion. Siguela; no inventes APIs.

## Reglas obligatorias (Etapas 1-4)

- Inspecciona componentes existentes antes de crear nuevos: primitivas en components/ui de cada app y patrones en packages/patterns (copias en src/studio-patterns o resources/js/studio-patterns). No dupliques primitivas ni modifiques components/ui upstream salvo parches documentados (variantes Alert, data-size en Button, AppLogo separado en BrandedLogo).
- Tokens semanticos siempre; nada de colores arbitrarios si existe token. Density via data-density CSS; nunca escalar con transform.
- Respeta el stack activo: imports solo de su framework (next/* solo en Next; @tanstack/react-router/start solo en TanStack; @inertiajs/react solo en Laravel). El nucleo del engine (packages/theme-engine) es framework-agnostic salvo store (zustand) y react/.
- Engine y patrones: la fuente central manda; las copias en apps son verbatim (engine) o con rewrites documentados de alias (patterns). Verifica hashes con docs/stage-02-engine-manifest.json.
- Presets builtin inmutables; temas custom desde Theme Studio (/dashboard/theme-studio). Importaciones de temas/CSS solo por validacion allowlist del engine.
- Valida en cliente Y en servidor cuando hay backend (Laravel). En plantillas sin backend de dominio (Next/TanStack), los datos demo se etiquetan como demostrativos y persisten solo donde se declara (localStorage).
- Upstream fijado por commit en docs/audit/upstream-provenance.md; toda diferencia visual deliberada requiere ADR o nota en docs de la etapa.
- Verifica con builds y escenarios reales (skills/studio-verification). No actualices baselines visuales para ocultar regresiones.
