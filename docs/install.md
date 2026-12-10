# Installation guide

Four autonomous reference apps ship with identical visual code (engine/patterns/editor copies are vendored inside each app; no central-repo access is needed at runtime). Choose your stack.

## Common requirements
- Node ^22.18.0 || ^24.11.0 || >=26.0.0 and npm.
- Go 1.27+ only for studio-admin-go. Rust >= 1.99 (edition 2024) only for studio-admin-rust.

## Next.js (studio-admin-next)
Commands (from the app root):
  npm ci --ignore-scripts --no-audit --no-fund
  ./node_modules/.bin/tsc --noEmit
  NODE_OPTIONS=--max-old-space-size=2048 npm run build
  ./node_modules/.bin/next start -p 3101
Routes: /dashboard/default, /dashboard/customers, /dashboard/gallery, /dashboard/theme-studio.

## TanStack Start (studio-admin-tanstack)
Commands:
  npm ci --ignore-scripts --no-audit --no-fund
  npm run generate-routes
  npm run build
  PORT=3103 node .output/server/index.mjs
Note: tsc reports the 4 known upstream errors documented in docs/stage-02-integration.md; the production build is the compile gate.

## Laravel Go (studio-admin-go)
Local development uses SQLite via a non-committed .env (the committed .env.example targets Postgres):
  cp .env.example .env
  # set DATABASE_URL=sqlite:storage/studio.sqlite in .env (APP_NAME may stay unquoted on Go)
  npm ci --ignore-scripts --no-audit --no-fund
  npm run types:check
  npm run build
  go build -o studio-admin-go-bin .
  ./studio-admin-go-bin migrate
  ./studio-admin-go-bin
Server: http://127.0.0.1:8000 (APP_URL). Routes: /dashboard/default, /dashboard/customers (real DB CRUD), /dashboard/gallery, /dashboard/theme-studio, /auth/v1/login.

## Laravel Rust (studio-admin-rust)
Local development uses SQLite via a non-committed .env (quote APP_NAME values containing spaces):
  cp .env.example .env
  # set DB_CONNECTION=sqlite and DATABASE_URL=sqlite://database/database.sqlite?mode=rwc, APP_NAME="Studio Admin"
  npm ci --ignore-scripts --no-audit --no-fund
  npm run types:check
  npm run build
  cargo build
  ./target/debug/studio-admin-rust migrate
  ./target/debug/studio-admin-rust
Server: http://127.0.0.1:8000. Same routes as Go.

## Consuming via the shadcn registry (@studio)
The registry dist (registry/dist in this repo, built by scripts/registry/build-registry.mjs with shadcn CLI 4.24.1) can be hosted anywhere static. Point your components.json registries at it (replace the URL with your hosting):
  "registries": { "@studio": "https://your-host.example/r/{name}.json" }
Then:
  npx shadcn@4.24.1 add @studio/theme-engine
  npx shadcn@4.24.1 add @studio/patterns
  npx shadcn@4.24.1 add @studio/theme-studio
  npx shadcn@4.24.1 add @studio/theme-tokens
Items land at src/studio-theme-engine, src/studio-patterns, src/studio-theme-editor and src/styles/studio-stage3.css (web stacks). This exact flow was verified locally against a served registry (byte-identical restores + tsc pass; see reports/stage-05).
Laravel note: the registry items target the web (@/components/ui) alias. For Laravel apps rewrite @/components/ui/ to @/studio/components/ui/ and convert BaseUI trigger render props to Radix asChild, exactly as scripts/verify/stage-02/integrate-stage4.py does for the in-repo copies.

## Verification after install
From the central repo root: npm run verify:types, verify:tokens, verify:architecture, test:unit. Full browser matrices: npm run verify:release (long).
