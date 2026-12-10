# Gap analysis - Etapa 1

| ID | Hallazgo | Evidencia | Sev | Etapa |
|---|---|---|---|---|
| G-01 | preferences-storage importa server-actions | lib/preferences/preferences-storage.ts | P0 | 2 Adapter inyectable |
| G-02 | 19 fuentes next/font en un registry | lib/fonts/registry.ts | P0 | 2 registro+loader |
| G-03 | next/link|navigation|image en shell reutilizable | 13+ ficheros | P0 | 2/4 adapter |
| G-04 | Sin tests upstream | AGENTS.md: no automated test command | P0 | 1 baseline, 2 vitest |
| G-05 | next-themes + REGISTRY en radix/aria | dependency-matrix | P1 | doc incompat, no migrar |
| G-06 | layout RSC lee cookies solo 2 claves | dashboard/layout.tsx | P1 | 2 resolver sincrono |
| G-07 | Hex literales ejemplo logistics/chart | 16 ocurrencias tsx | P1 | 4 token/excepcion doc |
| G-08 | tailwind devDep vs dep | matrix | P2 | 2 normalizar |
| G-09 | suppressHydrationWarning html + dangerouslySetInnerHTML boot | layout.tsx theme-boot.tsx | P1 | 2 acotado/CSP nonce |
| G-10 | paquete cn importado en layout vs alias utils | dashboard/layout.tsx | P2 | 2 auditar |
| G-11 | presets generados por regex CSS fragil | generate-theme-presets.ts | P1 | 3 Registry JSON |
| G-12 | sin tokens success/warning/info/density/motion | theme-inventory | P2 | 3 solo con consumidor |
| G-13 | chart-* escala grises en default | globals.css | P2 | 3 paleta datos |

## Diferencias clasificadas
Necesarias: primitivas y wiring router. Accidentales: tailwind devDep, cn, _data vs _components/data. Dependientes primitivas: useRender BaseUI vs asChild Radix. Regresiones: ninguna (upstream intacto, baseline es red). Normalizacion: REGISTRY/boot identicos en 4 -> evolucionar una vez Etapa 2.

## Brechas vs objetivo 0.4
Sin packages/adapters/registry/skills/tests/scripts-verify hasta Etapa 1 (docs+baseline). Se crean en Etapas 2-5 sin paquetes vacios.
