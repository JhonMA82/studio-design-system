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

## Revalidación G01

| Brecha histórica | Estado observado y trabajo de la etapa |
|---|---|
| Sincronía del motor | Se detectaron seis archivos con diferencias en cada app. Se distribuyó el núcleo central y se agregó comparación por hash. |
| TypeScript de TanStack | Cuatro errores reproducidos. Se corrigieron sus causas y se retiró la regla que consideraba cuatro errores un éxito. |
| Registry y PATH | Se fijó shadcn 4.24.1 en el repositorio central y se comprueba el índice y sus cuatro ítems generados. La distribución por stack corresponde a G08. |
| Bootstrap | La lectura de temas almacenados pasa por la misma validación. Se agregó una prueba de esquema futuro, tema reservado, token no reconocido y CSS rechazado. |
| Temas y portales | Se leen ambos modos de los presets y se preservan las tres capas al duplicar borradores. Los portales de diálogo y tooltip del laboratorio reciben el contenedor de su vista previa. |
| Laravel | Existían rutas de prueba heredadas del scaffold. Las pruebas usan SQLite y comprueban la redirección o página actual. Los listados de clientes cargan todos los registros. La paginación y filtros efectivos en servidor corresponden a G04. |
| Skills | Los once documentos centrales tienen metadatos de Agent Skills. El descubrimiento en los starters y en OMP corresponde a G09. |
| Autonomía | El port usa activos locales para las fuentes Geist. Persisten recursos y referencias históricas con otro alcance, registrados en el inventario. |
| Evidencia | La aprobación depende de los comandos, browser y árbol Git actuales. Las capturas históricas son referencias visuales. |
