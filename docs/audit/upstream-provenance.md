# Upstream provenance - Etapa 1 (2026-12-09)
Clones someros externos fijados por commit (decision usuario). NO vendorizados. Ubicacion: /tmp/opencode/upstream/<repo>

| Variante | Repo | Commit HEAD | Rama | Licencia |
|---|---|---|---|---|
| next (Radix) | https://github.com/arhamkhnz/next-shadcn-admin-dashboard | `0574f01d1d91ac844c538c9a51e38b1cbd73bc1c` | main | MIT License |
| next (Base UI) CORE | https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui | `4741780fb6d3c1b31a347b3a79da7960f8bd8eee` | main | MIT License |
| next (React Aria) | https://github.com/arhamkhnz/next-shadcn-admin-dashboard-aria | `2eadc751e9060074f0e88f7d47753d775e11676b` | main | MIT License |
| tanstack-start | https://github.com/arhamkhnz/tanstack-shadcn-admin-dashboard | `66e4e521689963382d7010daea1f2328f0f56e6f` | main | MIT License |

## Ecosistema 0.1 verificado (GitHub API)
| Repo | Rol | Licencia | Rama default | Ultimo push |
|---|---|---|---|---|
| shadcn-ui/ui | ui/registry+style source | MIT | main | 2026-12-08 |
| mui/base-ui | PROD primitive core | MIT | master | 2026-12-10 |
| radix-ui/primitives | PROD only Radix variant | MIT | main | 2026-12-09 |
| tailwindlabs/tailwindcss | PROD CSS v4 | MIT | main | 2026-12-09 |
| pmndrs/zustand | PROD store (canonico; zustandjs/zustand no existe, verificado por clon) | MIT | main | ? |
| jnsahaj/tweakcn | REF Etapa3 import | Apache-2.0 | main | 2026-09-03 |
| arhamkhnz/inspectcn | REF Etapa3 SOLO conceptual: sin fichero LICENSE en raiz (verificado clon/API) => NO reutilizar codigo | SIN LICENCIA detectada | main | 2026-10-11 |
| design-tokens/community-group | REF spec DTCG | NOASSERTION | main | 2026-11-01 |
| style-dictionary/style-dictionary | REF tooling (amzn redirige) | Apache-2.0 | main | 2026-11-03 |
| shadcn/laravel-starter-kits | REF Laravel starters | MIT | main | 2026-12-04 |
| inertiajs/inertia | PROD Laravel ports | MIT | 3.x | 2026-12-08 |
| laravel/go | FRAMEWORK Go port | MIT | 0.x | 2026-12-08 |
| laravel/rust | FRAMEWORK Rust port | MIT | 0.x | 2026-12-08 |
| TanStack/router | PROD TanStack | MIT | main | 2026-12-09 |
| vercel/next.js | PROD Next | MIT | canary | 2026-12-10 |
| microsoft/playwright | VERIF baseline | Apache-2.0 | main | 2026-12-10 |
| vitest-dev/vitest | VERIF Etapa2+ | MIT | main | 2026-12-09 |
| dequelabs/axe-core | VERIF Etapa3+ | MPL-2.0 | develop | 2026-12-09 |
| storybookjs/storybook | Gallery candidate Etapa4 | MIT | next | 2026-12-09 |

## Port previo NO oficial (referencia, no es el port Etapa 2)
~/dev/laravel-go-studio-admin react=19.3.1 baseui=1.9.0 inertia=^3.8.0 ui-files=63. Scaffold limpio laravel/go en Etapa 2 segun decision.

## Reproducir clones
``bash
mkdir -p /tmp/opencode/upstream && cd /tmp/opencode/upstream
git clone --depth 1 --single-branch --branch main https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui
``

## Revalidación G01

Se recuperaron y se fijaron localmente los cuatro commits de la tabla principal. La ruta de checkout se configura con `STUDIO_UPSTREAM_DIR` y por defecto es `../upstream`. El inventario verifica la identidad de cada commit antes de exponer una referencia URL. Los archivos LICENSE y las rutas se registran con el mismo SHA. La UI de base se conserva en sus repositorios de origen hasta que el Showcase asuma el inventario.
