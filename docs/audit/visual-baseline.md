# Visual baseline - Etapa 1 (G1)

Generado por scripts/verify/stage-01/capture.mjs contra next-baseui commit 4741780fb6d3c1b31a347b3a79da7960f8bd8eee en produccion (next start, puerto 3101, Chromium headless shell via playwright-core 1.65.2).

## Matriz ejecutada (completa 1.3)
- Rutas (9): `/dashboard/default`, `/dashboard/crm`, `/dashboard/finance`, `/dashboard/analytics`, `/dashboard/infrastructure`, `/dashboard/users`, `/dashboard/profile`, `/auth/v1/login`, `/`
- Presets (4): default, brutalist, soft-pop, tangerine x modos light/dark (cookie theme_mode/theme_preset antes del primer render; probe por captura).
- Viewports (5): 1920x1080, 1440x900, 1024x768, 768x1024, 390x844. deviceScaleFactor=1.
- Total: 360 capturas + 2 interacciones (search-dialog Ctrl+J, theme-cycle button -> data-theme-mode=dark). Sin full-page: viewport only.

## Resultado
- failures: 0 | consoleErrorFiles: 0 | probeOkAll: True
- Interacciones: [{'name': 'search-dialog-ctrl-j', 'ok': True}, {'name': 'theme-cycle-button', 'ok': True, 'afterMode': 'dark'}]
- Por preset: {'default': 90, 'brutalist': 90, 'soft-pop': 90, 'tangerine': 90}
- Por viewport: {'1920x1080': 72, '1440x900': 72, '1024x768': 72, '768x1024': 72, '390x844': 72}

## Probe --primary computado (evidencia de que preset+modo aplican, no solo nombre de fichero)
| Preset | Modo | --primary (computed, Chromium lab()) |
|---|---|---|
| brutalist | dark | lab(63.8144% 59.3104 31.9492) |
| brutalist | light | lab(56.9063% 74.6175 52.3075) |
| default | dark | lab(90.952% 0 -.0000119209) |
| default | light | lab(7.78201% -.0000149012 0) |
| soft-pop | dark | lab(61.1097% 17.7251 -56.2764) |
| soft-pop | light | lab(39.3796% 41.562 -80.9823) |
| tangerine | dark | lab(56.8057% 50.0395 46.5204) |
| tangerine | light | lab(56.8057% 50.0395 46.5204) |

## Controles de variabilidad aplicados y limites honestos
- Datos: los de ejemplo upstream (deterministas en los JSON de cada pantalla). Animaciones/transiciones desactivadas por CSS inyectado; fonts: document.fonts.ready antes de capturar.
- Fecha/hora: widgets con fechas relativas (ej. last month / Last 12 months) pueden variar por dia; al comparar en etapas futuras enmascarar o tolerar esas zonas, no actualizar baseline en silencio.
- Graficas recharts: sin animacion por el CSS inyectado; el render puede diferir por anchos de eje entre viewports (esperado, queda registrado por viewport).
- Navegacion/sidebar: estado inicial por defecto (sidebar abierta en desktop, colapsada por CSS en movil segun upstream); interacciones de menus/dialogs/tooltips/notificaciones quedan cubiertas por las 2 capturas de interaccion + componentes reales en cada ruta (header/sidebar/toast visibles). Pendiente Etapa 5: suite Playwright con diff pixel tolerancia justificada.
- Las capturas NO son full-page: scroll largo de dashboards no forma parte de esta baseline v0.
