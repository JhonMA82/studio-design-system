
import json, pathlib, collections
ROOT=pathlib.Path('/home/you/dev/studio-design-system')
m=json.loads((ROOT/'tests/visual/baselines/manifest.json').read_text())
BT=chr(96); NL=chr(10)
prim=sorted(set((c['preset'],c['mode'],c['probe']['primary']) for c in m['captures']))
out='# Visual baseline - Etapa 1 (G1)'+NL+NL
out+='Generado por scripts/verify/stage-01/capture.mjs contra next-baseui commit 4741780fb6d3c1b31a347b3a79da7960f8bd8eee en produccion (next start, puerto 3101, Chromium headless shell via playwright-core 1.65.2).'+NL+NL
out+='## Matriz ejecutada (completa 1.3)'+NL
out+='- Rutas (9): '+', '.join(BT+r+BT for r in m['routes'])+NL
out+='- Presets (4): default, brutalist, soft-pop, tangerine x modos light/dark (cookie theme_mode/theme_preset antes del primer render; probe por captura).'+NL
out+='- Viewports (5): 1920x1080, 1440x900, 1024x768, 768x1024, 390x844. deviceScaleFactor=1.'+NL
out+='- Total: '+str(m['summary']['captured'])+' capturas + 2 interacciones (search-dialog Ctrl+J, theme-cycle button -> data-theme-mode=dark). Sin full-page: viewport only.'+NL+NL
out+='## Resultado'+NL
out+='- failures: '+str(m['summary']['failures'])+' | consoleErrorFiles: '+str(m['summary']['consoleErrorFiles'])+' | probeOkAll: '+str(all(c['probeOk'] for c in m['captures']))+NL
out+='- Interacciones: '+str(m['interactions'])+NL
out+='- Por preset: '+str(dict(collections.Counter(c['preset'] for c in m['captures'])))+NL
out+='- Por viewport: '+str(dict(collections.Counter(c['viewport'] for c in m['captures'])))+NL+NL
out+='## Probe --primary computado (evidencia de que preset+modo aplican, no solo nombre de fichero)'+NL
out+='| Preset | Modo | --primary (computed, Chromium lab()) |'+NL+'|---|---|---|'+NL
for p,md,v in prim: out+='| '+p+' | '+md+' | '+v+' |'+NL
out+=NL+'## Controles de variabilidad aplicados y limites honestos'+NL
out+='- Datos: los de ejemplo upstream (deterministas en los JSON de cada pantalla). Animaciones/transiciones desactivadas por CSS inyectado; fonts: document.fonts.ready antes de capturar.'+NL
out+='- Fecha/hora: widgets con fechas relativas (ej. last month / Last 12 months) pueden variar por dia; al comparar en etapas futuras enmascarar o tolerar esas zonas, no actualizar baseline en silencio.'+NL
out+='- Graficas recharts: sin animacion por el CSS inyectado; el render puede diferir por anchos de eje entre viewports (esperado, queda registrado por viewport).'+NL
out+='- Navegacion/sidebar: estado inicial por defecto (sidebar abierta en desktop, colapsada por CSS en movil segun upstream); interacciones de menus/dialogs/tooltips/notificaciones quedan cubiertas por las 2 capturas de interaccion + componentes reales en cada ruta (header/sidebar/toast visibles). Pendiente Etapa 5: suite Playwright con diff pixel tolerancia justificada.'+NL
out+='- Las capturas NO son full-page: scroll largo de dashboards no forma parte de esta baseline v0.'+NL
(ROOT/'docs/audit/visual-baseline.md').write_text(out)
print('WROTE visual-baseline.md', m['summary'])
