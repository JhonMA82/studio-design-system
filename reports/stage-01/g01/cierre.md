# Cierre G01 — ejecución acreditada 2026-12-11T03:22:19.860Z

Gate controller: `npm run gate:verify -- G01` → `reports/gates/G01.json` (PASSED).
Runner: `npm run verify:g01`. Logs y capturas: `reports/stage-01/current/`
(gitignoreado localmente; artefacto CI `g01-evidence`). Resumen durable en este directorio.

## Commits verificados

| Repositorio | Commit |
|---|---|
| studio-design-system | `b32763ee53d68f07eac7a64646850d2eda2a3405` |
| studio-admin-next | `934f7cea6e870a190e82dedcfd684095d3e01efa` |
| studio-admin-tanstack | `078c44d6d39c21a2ef8a3cc4ecf68b56e888d6bf` |
| studio-admin-go | `b38f99a4939f38e960441790b276e8e1da1d347b` |
| studio-admin-rust | `32e4d00834c41a62af75d0eff2b0c59d2514b42a` |

## Resultados

- Checks del runner: 37 ejecutados, 0 fallidos/bloqueados.
- Pruebas contadas: 29 passed, 0 failed, 0 skipped.
- Navegador Chromium 159.0.8154.6: capturas por stack {'next': 80, 'tanstack': 80, 'go': 20, 'rust': 20}; fallos de navegador/accesibilidad: 0.
- Visual: 64 comparaciones contra baselines fijados, 64 dentro de presupuesto por ruta (tests/visual/g01-tolerances.json), 0 regresiones, 136 omitidas sin baseline (listadas en visual-differences.json), 0 fallos (capturas faltantes/viewport).
- Fuentes verificadas en captura: Geist en los cuatro stacks (browser.json/fontFamily).

Reportes anteriores de esta carpeta corresponden a la corrida previa y quedan
reemplazados por ésta; el historial git conserva ambos.
