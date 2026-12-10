# Upgrading guide

## Principle
Apps are autonomous: upgrades never pull code from the central repo at runtime. You move release commits/files into your app (git cherry-pick/rebase from the sister app repo, registry add/update, or copy the vendored folders) and resolve conflicts explicitly. Domain modules you added outside the design-system files are preserved; shared chrome files (dashboard layout, layout-controls, app-sidebar) are the expected conflict surface.

## From a design-system 0.1/0.2 snapshot to 1.0.0 (verified path)
1. Start from your app at the older snapshot (e.g. studio-admin-next Stage 2 commit) plus your domain module and customizations committed on your branch.
2. Cherry-pick/merge the release commits (Stage 3, Stage 4, Stage 5) or re-add registry items (@studio/theme-engine, @studio/patterns, @studio/theme-studio, @studio/theme-tokens) with shadcn add --overwrite.
3. Resolve conflicts: keep your domain module files untouched; in shared files keep both the new design-system behavior and your customization (typical hotspot: app-sidebar name/branding span).
4. Preferences migrate automatically: unknown keys default (density=normal, layout=classic), existing cookies (theme_preset/font/sidebar...) are preserved, custom themes in localStorage (studio:themes) are untouched. A Stage 2 stored-preference payload was verified to resolve with new defaults filled.
5. Rebuild (tsc + production build) and run the customers/gallery/theme-studio smoke checks.
This exact path (Stage 2 tree + a new domain module + a sidebar customization, then cherry-picked Stage 3-5) is exercised in the Stage 5 update verification; evidence in reports/stage-05.

## Registry updates
Re-run shadcn add with --overwrite for the items you consume. Item contents are versioned with the design-system release (see docs/versioning.md); pin registry URLs to a release tag artifact for reproducibility.

## Rolling back
Preferences are forward-compatible within a major (new keys default safely on older builds). Reverting code to the previous release commit is safe for stored preferences and custom themes.
