# Master plan — 12 gates (G01–G12)

Sequential accreditation: a gate can only be PASSED when every predecessor is
PASSED with evidence matching the current commits. Controller:
scripts/verify/gates.mjs (npm run gate:status|gate:verify|gate:verify-all|gate:self-test).
Status is generated into implementation-status.json — never hand-edited.

| Gate | Scope | Verification entry point |
|---|---|---|
| G01 | Integral consolidation of the 5 repos | npm run verify:g01 (stage-01 runner) |
| G02 | Design-token contract + dependency direction | npm run test:tokens + direction postcondition |
| G03 | Theme Engine: inheritance, deterministic resolution, persistence, migrations | verify:themes, test:unit |
| G04 | Components, patterns, blocks | verify:architecture, test:unit |
| G05 | Studio Showcase (apps/showcase/) | app build/types |
| G06 | Theme Studio (simple/advanced/expert) + portable Design Profiles | verify:themes |
| G07 | Adapters (Next, TanStack, Inertia) + Laravel Go/Rust ports | verify:architecture |
| G08 | Granular registry distribution (src/ + resources/js/ targets) | registry build |
| G09 | Skills + generated Reference Matrix | verify:architecture |
| G10 | Clean starters / GitHub Templates | types |
| G11 | Real domain demo (inventory) built on clean starters | recorded evidence |
| G12 | Stable release | npm run verify:release |

Evidence: reports/gates/Gxx.json (written only by the controller) plus the
G01 run output in reports/stage-01/current/ uploaded as CI artifacts.
Full criteria: acceptance-criteria.md. Controller semantics: quality-gates.md.
Decisions and known limitations: decisions.md.
