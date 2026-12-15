# Performance (measured 2026-12-10, release run)

> Historical 1.1-era measurement: taken before the G10 clean-starter reduction removed demo routes from the starters (preserved in Showcase). Re-run `npm run verify:perf` after rebuilding to refresh the raw report and confirm current budgets.

Measured locally on a 2-core / 3.7 GiB machine (headless Chromium, production builds, servers on localhost) by npm run verify:perf (scripts/verify/stage-05/checks.mjs perf mode; raw data in reports/stage-05/performance.json). Absolute numbers are machine-dependent; budgets are regression guards derived from these measurements.

## Bundle sizes (gzip, all static JS/CSS on disk)

| Stack | JS gzip | Budget | CSS gzip |
|---|---|---|---|
| Next | 1470 KB | 1650 KB | 109 KB |
| TanStack Start | 925 KB | 1400 KB | 99 KB |
| Laravel Go | 528 KB | 1100 KB | 52 KB |
| Laravel Rust | 523 KB | 1100 KB | 52 KB |

Notes: Next total spans all 46 template routes (charts, maps, calendar demos); per-page initial JS is a subset. Laravel apps ship only the key screens, hence roughly one third.

## Runtime timings (ms, /dashboard/default unless noted)

| Stack | DCL | load | FCP | Theme switch | Studio open | Customers table ready |
|---|---|---|---|---|---|---|
| Next | 1092 | 1280 | 1152 | 564 | 637 | 518 |
| TanStack | 1139 | 1259 | 1080 | 487 | 562 | 418 |
| Go | 375 | 375 | n/c | 339 | 476 | 214 |
| Rust | 382 | 382 | n/c | 383 | 518 | 186 |

n/c: paint timing entry not captured by the headless shell on the Laravel stacks in this harness (recorded as -1 and excluded from the FCP budget for those two; DCL/load still budgeted).

## Budgets (enforced by verify:perf and gate G5 performanceBudgets)

- JS gzip: next 1650 KB, tanstack 1400 KB, go 1100 KB, rust 1100 KB (measured +12% to +110% headroom; tightest is Next by design of its 46-route demo surface).
- domContentLoaded 6000 ms, load 10000 ms, FCP 4000 ms, theme switch 1500 ms, Theme Studio open 8000 ms, customers table ready 8000 ms (local loopback, warm production builds; CI runners differ, treat as regression alarms not SLAs).

## Font loading
Next loads 19 font families via next/font variables (browser fetches only used faces). TanStack links 19 Google stylesheets (CSS only; woff2 on demand) and applies the selected family via boot + runtime. Laravel bundles @fontsource CSS (woff2 on demand). No stack downloads all faces eagerly.
