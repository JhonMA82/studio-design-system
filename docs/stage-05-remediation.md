# Remediation closure — P0 + Stage 3.1 (post-1.0.0 audit)

Closes the P0/P1 backlog from docs/audit/compliance-audit.md. Ships as 1.1.0.

## P0.1 Performance (5.10) — DONE
- scripts/verify/stage-05/checks.mjs perf mode measures per-app gzip bundles (build artifacts) and runtime timings (DCL, load, FCP, theme switch, Theme Studio open, customers table ready) in headless Chromium against production servers of all 4 stacks.
- docs/performance.md records measured values + budgets (derived from measurement, enforced by verify:perf and gate G5 check performanceBudgets). Reports: reports/stage-05/performance.json.
- FCP is not captured by the headless shell on the Laravel stacks (-1 recorded and excluded for those two; DCL/load still budgeted).

## P0.2 Publish + CI + registry URL — DONE (with hosting via raw.githubusercontent.com)
- Five public repos created under the maintainer account (JhonMA82): studio-design-system, studio-admin-next, studio-admin-tanstack, studio-admin-go, studio-admin-rust. Branches and v1.0.0 tags pushed; GitHub Actions runs verified per repo (Next/Go/Rust/TanStack green after routeTree regeneration; central green after relative-path and shadcn-PATH fixes).
- Registry public URL: https://raw.githubusercontent.com/JhonMA82/studio-design-system/v1.1.0/registry/dist/r/{name}.json — verified with a real shadcn add from a clean copy (see release log). No GitHub Pages needed.

## P0.3 TanStack fonts — DONE
- Engine boot embeds the font-family map and sets --app-font-sans pre-hydration.
- TanStack __root links all 19 font stylesheets; FontRuntime applies the selected family on data-font changes with an idempotency guard. Verified: computed family becomes Inter and document.fonts.check passes; stage-02 scenario now also asserts the computed family.

## P1 Theme Studio completions — DONE
- Create-from-scratch themes; apply-builtin action (with mode/motion draft application); theme mode Light/Dark/System and motion Full/Reduced/System selects saved with the theme; reset-draft action.
- Simultaneous light+dark preview (Ambos), navigation + empty-state preview sections, pending chip.
- New tokens with real CSS consumers: pending (info alias), chart-grid/chart-axis (recharts via stage3.css), chart-seq-1..5, text-scale/leading/tracking (body), font-weight-* (weight utilities), disabled-opacity ([disabled]), motion-duration/motion-easing (dialog/popover/button transitions) plus reduced-motion rules for data-motion=reduced and system preference.
- Numeric token editing clears mode-bucket shadows so shared numerics win at apply time (boot/runtime merge order unchanged for colors).
- Branding: dark logo follows live mode changes (MutationObserver), auth screens use the branded name (BrandName components / Laravel hook), SSR roots render data-motion.
- Border width intentionally not tokenized: Tailwind border widths are utilities; border color remains fully editable (documented decision, not an oversight).

## Verification of this remediation
- Engine tests 24/24 (new numeric/motion/migration cases).
- Stage 3 scenarios extended to 19 checks and passing in all 4 stacks (create-blank, apply-builtin+system, preview-both, text-scale computed 18.4px, motion reduced).
- Full verify:release rerun (includes perf) and gate G5 rerun green; CI green on GitHub for the 1.1.0 pushes.
