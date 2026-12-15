# Quality-gate controller

scripts/verify/gates.mjs is the single accreditation path.

- npm run gate:status — revalidates all evidence against current HEADs of the
  five repositories and regenerates implementation-status.json. Exits non-zero
  only when evidence claims PASSED but revalidation fails (inconsistent evidence).
- npm run gate:verify -- G01 — refuses to run unless predecessors are
  PASSED+fresh; runs the gate steps; evaluates postconditions; writes
  reports/gates/Gxx.json {gate,status,commits,checks,generatedAt}.
- npm run gate:verify-all — sequential G01→G12, stops at first failure.
- npm run gate:self-test — negative tests: predecessor rule, missing mandatory
  check, stale evidence, intentional core desync (full-tree hash comparison).
- G09's reference-matrix postcondition validates that every canonical file,
  pattern path and skill referenced by docs/reference-matrix.json exists.

Staleness: evidence records the five tested commits. A later central commit that
only adds evidence files (reports/gates/, implementation-status.json,
reports/stage-01/g01/) does not invalidate; any other central change, or any
sibling change, makes the evidence stale and forces re-verification.

Mandatory checks per gate are listed in the controller (requiredChecks).
A step that is not executed makes the gate FAILED — there is no manual override.
