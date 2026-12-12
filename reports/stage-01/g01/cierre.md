# Cierre G01 — ejecución acreditada 2026-12-12T00:24:01.277Z

Gate controller: `npm run gate:verify -- G01` → PASSED. Cadena completa G01-G12 acreditada en reports/gates/ (release 1.2.0, incluye fix de hidratación/persistencia de Theme Studio).
Runner: `npm run verify:g01`. Logs y capturas: `reports/stage-01/current/` (gitignoreado; artefacto CI `g01-evidence`).

## Commits verificados

| Repositorio | Commit |
|---|---|
| studio-design-system | `edc6fb0da28d98ae53c549cef56aa11a8e6643d7` |
| studio-admin-next | `6d850424769588818da6213fc821b1c5e8b6a34e` |
| studio-admin-tanstack | `47b7b4657b2c3a631858d43ce62bb86abd9d7316` |
| studio-admin-go | `39ebd26323108b0381815ef130f269e2ed2f32e9` |
| studio-admin-rust | `fea6a44e91066e7e1f11cd5b7fe2457af9e7ca94` |

## Resultados

- Checks del runner: 37, fallidos/bloqueados: 0.
- Pruebas contadas: 39 passed, 0 failed, 0 skipped.
- Chromium 159.0.8154.6: capturas por stack {'next': 20, 'tanstack': 20, 'go': 10, 'rust': 10}; fallos navegador/accesibilidad: 0.
- Visual: 24/24 dentro de presupuesto por ruta, 0 regresiones, 36 omitidas sin baseline (listadas), 0 fallos.

Resumen durable versionado; artefactos completos en reports/stage-01/current/ y artefacto CI g01-evidence.
