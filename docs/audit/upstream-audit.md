# Upstream audit - Etapa 1 (2026-12-09)

## Metodo
Clones someros fijados (provenance) de 4 variantes + API 19 repos ecosistema. Inspeccion package/components/tsconfig/AGENTS/REGISTRY/boot/fonts/globals/presets/stores/layouts/imports (scripts/verify/stage-01/audit.py).

## Nucleo establecido
next-baseui: React ^19.3.1 Next ^16.5.1 @base-ui/react ^1.9.0 shadcn base-nova neutral cssVariables Tailwind ^4.1.5 TS ^6.0.3 strict Biome. Sin next-themes: temas=REGISTRY 7 claves + Zustand vanilla + boot cookies. 63 primitivas ui, 346 ficheros src, 38 page.tsx.

## Conservado intacto
Apariencia presets default/brutalist/soft-pop/tangerine, 19 tipografias, layouts sidebar/content/navbar, Zustand, cookies, recharts, sonner/toast.

## Verificacion Etapa 1
tsc --noEmit baseui PASS (reports/stage-01). next build: ver reports/stage-01/build.log y report.json stage-01. Baseline visual: tests/visual/baselines/ + visual-baseline.md via capture.mjs contra next start.

## Riesgos
RAM 3.7GiB/2 cores: build y 400 capturas lentos. Chromium headless shell en ~/.cache/ms-playwright. Si build no cabe, dev server y gate BLOCKED honesto.
