# Studio Design System

**One design system. Multiple stacks.**

Evolución de Studio Admin hacia un sistema de diseño portable para Next.js, TanStack Start, Laravel Go + Inertia y Laravel Rust + Inertia. Núcleo visual de referencia: variante Base UI (ADR-0001). Este repositorio **no** vendoriza upstream: los clones viven fuera de git y están fijados por commit en `docs/audit/upstream-provenance.md` (ADR-0002).

## Estado por etapas (gates secuenciales, §0.5)

| Etapa | Gate | Estado |
|---|---|---|
| 1 — Auditoría y normalización del núcleo visual | G1 | PASSED — `reports/stage-01/report.json` |
| 2 — Theme Engine portable (4 stacks) | G2 | PASSED — `reports/stage-02/report.json` |
| 3 — Personalización avanzada / Theme Studio | G3 | PASSED — `reports/stage-02/report-stage3.json` |
| 4 — Componentes, patrones y agentes | G4 | PASSED — `reports/stage-04/report.json` |
| 5 — Distribución y verificación integral | G5 | PASSED — `reports/stage-05/report.json` |
| 6 — Extensiones empresariales / tenancy | G6 | NOT_STARTED |

Ninguna etapa se declara terminada sin evidencia ejecutada y reporte generado por script (no editado a mano).

## Reproducir Etapa 1

```bash
mkdir -p /tmp/opencode/upstream && cd /tmp/opencode/upstream
git clone --depth 1 --single-branch --branch main https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui
# resto de variantes y commits: docs/audit/upstream-provenance.md
cd next-shadcn-admin-dashboard-baseui && npm ci --ignore-scripts --no-audit --no-fund
./node_modules/.bin/tsc --noEmit
NODE_OPTIONS=--max-old-space-size=2048 ./node_modules/.bin/next build
# desde la raíz de este repo:
python3 scripts/verify/stage-01/audit.py
node scripts/verify/stage-01/capture.mjs   # requiere playwright-core (ver package.json del harness) + Chromium
node scripts/verify/stage-01/verify.mjs    # genera reports/stage-01/report.json
```

Las capturas de referencia viven en `tests/visual/baselines/` (manifest.json con probes de preset/modo por captura). Ver `docs/audit/visual-baseline.md`.

## Verificación de la Etapa 01

`npm run verify:g01` ejecuta la auditoría sobre los cuatro checkouts de aplicaciones, verifica el núcleo y el registry y registra los resultados por commit. Ver [reproducción de G01](docs/audit/g01-runbook.md).
