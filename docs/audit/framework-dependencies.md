# Framework dependencies - Etapa 1
## Bloqueantes de portabilidad (baseui)
1. preferences-storage.ts importa @/server/server-actions (setValueToCookie) aunque ningun registro usa server-cookie hoy. Etapa 2: PreferencesAdapter inyectable, prohibido importar server desde preferences/.
2. fonts/registry.ts usa next/font/google + geist/font. Etapa 2: registro semantico separado de loader (adapter next/font vs CSS/fontsource).
3. dashboard/layout.tsx (RSC) lee cookies next/headers y getPreference() server-action para sidebar_variant/collapsible. Equivalente Laravel/TanStack = boot+ServerTransport, no este fichero.
4. Shell importa next/link|navigation|image (13+ ficheros). Etapa 2/4: adapter navegacion en layouts, nunca en primitivas ui/.
5. theme-boot serializa REGISTRY completo inline: vigilar allowlist Etapa 2.

## Por capa (baseui)
- Independientes: styles/*.css, lib/preferences/*config/theme/layout/theme-utils puros, navigation datos, data/users.
- React: components/, stores/preferences (zustand vanilla+provider), hooks/.
- Primitivas: components/ui/* (@base-ui/react/*, useRender/mergeProps).
- Framework app: app/layout.tsx, (main)/**/page+layout, proxy.disabled.ts, server/server-actions.ts, theme-boot RSC.
- Backend: server-actions cookies (server-cookie sin uso actual). Sin rutas API propias detectadas.
- Ejemplo: (main)/dashboard/* pantallas demo, (external) landing, auth v1/v2 visuales con backend ficticio.

## TanStack
routes/__root.tsx + router.tsx SSR, server fns equivalentes; misma REGISTRY y ui (44 ficheros difieren, imports/boot, no diseno).
