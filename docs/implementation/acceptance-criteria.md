# Acceptance criteria per gate (summary)

- **G01** — five repos build; TypeScript clean; native Go/Rust tests pass;
  full theme-engine tree hash-identical across central + 4 stacks; registry
  builds; browser routes captured light+dark; visual comparison against pinned
  baselines within per-route tolerances (tests/visual/g01-tolerances.json);
  no axe serious/critical violations on audited routes; evidence commits match
  the proven commits. Individual app CIs do not accredit G01.
- **G02** — dependency direction foundation→engine; single typed contract and
  validator used by JSON/CSS import, Theme Studio, bootstrap and persistence;
  cycles and incompatible references rejected; tokens really consumed;
  4 builtin presets unchanged; test:tokens runs in central CI.
- **G03** — partial themes inherit from a parent preset, resolve deterministically
  (cycle-safe), export fully resolved, persist/migrate; active profile kept
  separate from draft.
- **G04** — prioritized patterns present; DataTable server-side
  pagination/search/filter demonstrable; forms wired to real backend validation.
- **G05** — apps/showcase/ runs the full canonical example inventory on the
  common core; starters keep their examples until preservation is verified.
- **G06** — three-level editor over one contract; draft survives navigation over
  all showcase examples incl. portals; portable, versioned Design Profiles;
  two demonstrably different profiles.
- **G07** — routing/SSR/hydration/bootstrap/persistence equivalent in Next,
  TanStack Start and Inertia (Go/Rust); Laravel ports free of Next/TanStack imports.
- **G08** — granular registry items with versioning/provenance; install targets
  valid for src/ and resources/js/; real installs verified in 4 stacks.
- **G09** — generated Reference Matrix (intent→pattern→canonical file@version);
  skills discoverable by agents, not merely present on disk.
- **G10** — starters contain only admin fundamentals; demo routes/data/deps removed;
  repos prepared as GitHub Templates; READMEs rewritten.
- **G11** — a real inventory domain built by an agent on each clean starter +
  one on-demand registry capability + one complex profile applied to all four;
  measured, not asserted.
- **G12** — integral verification of all above at tagged commits; SemVer version,
  changelog, compatibility matrix, manifests and evidence published.
