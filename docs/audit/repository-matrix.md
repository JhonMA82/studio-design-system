# Matriz de repositorios

| Repositorio | Entrada visual | Entrada nativa | Lockfiles |
|---|---|---|---|
| Studio Design System | `packages/theme-engine` y `packages/theme-editor` | `scripts/registry/build-registry.mjs` | `package-lock.json` |
| Next | `src/app/layout.tsx` | Next App Router | `package-lock.json` |
| TanStack | `src/routes/__root.tsx` | TanStack Start, Nitro y Vite | `package-lock.json` |
| Go | `resources/js/app.tsx` | `main.go`, `routes/web.go` | `go.sum`, `package-lock.json` |
| Rust | `resources/js/app.tsx` | `src/main.rs`, `src/routes/web.rs` | `Cargo.lock`, `package-lock.json` |

La revisión inicial está fijada en [Estado de partida](current-state.md). `npm run verify:g01` registra el commit y el árbol realmente usados para cada checkout en `reports/stage-01/current/g01.json`. El inventario de la misma ejecución enumera archivos de rutas, componentes, workflows, skills y dependencias directas resueltas.

Las cuatro apps tienen CI propia. La verificación local y GitHub Actions son evidencias independientes.
