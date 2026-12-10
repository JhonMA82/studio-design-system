# Theme inventory - Etapa 1 (next-baseui)

## PREFERENCE_REGISTRY
Claves: theme_mode, theme_preset, font, content_layout, navbar_style, sidebar_variant, sidebar_collapsible
Defaults: theme_mode=light theme_preset=default font=geist content_layout=centered navbar_style=sticky sidebar_variant=sidebar sidebar_collapsible=icon.
Persistencia upstream: client-cookie todas (layout NO localStorage por SSR). Atributos data-theme-mode/data-theme-preset/data-font/data-content-layout/data-navbar-style/data-sidebar-variant/data-sidebar-collapsible.

## Presets (4)
default=en globals.css :root/.dark (sin fichero). brutalist/soft-pop/tangerine=src/styles/presets/*.css importados en globals.css. Generador src/scripts/generate-theme-presets.ts -> bloque generated en theme.ts.

## Tokens globals.css (73 unicos)
`--accent`, `--accent-foreground`, `--background`, `--border`, `--card`, `--card-foreground`, `--chart-1`, `--chart-2`, `--chart-3`, `--chart-4`, `--chart-5`, `--color-accent`, `--color-accent-foreground`, `--color-background`, `--color-border`, `--color-card`, `--color-card-foreground`, `--color-chart-1`, `--color-chart-2`, `--color-chart-3`, `--color-chart-4`, `--color-chart-5`, `--color-destructive`, `--color-foreground`, `--color-input`, `--color-muted`, `--color-muted-foreground`, `--color-popover`, `--color-popover-foreground`, `--color-primary`, `--color-primary-foreground`, `--color-ring`, `--color-secondary`, `--color-secondary-foreground`, `--color-sidebar`, `--color-sidebar-accent`, `--color-sidebar-accent-foreground`, `--color-sidebar-border`, `--color-sidebar-foreground`, `--color-sidebar-primary`, `--color-sidebar-primary-foreground`, `--color-sidebar-ring`, `--destructive`, `--font-heading`, `--font-mono`, `--font-sans`, `--foreground`, `--input`, `--muted`, `--muted-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--radius`, `--radius-2xl`, `--radius-3xl`, `--radius-4xl`, `--radius-lg`, `--radius-md`, `--radius-sm`, `--radius-xl`, `--ring`, `--secondary`, `--secondary-foreground`, `--sidebar`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-ring`

Radius: sm=calc(var(--radius)-4px) md=-2px lg=var xl=+4px 2xl=+8px 3xl=+12px 4xl=+16px; base --radius=0.625rem. Sombras preset: utilities re-mapean shadow-* a var(--shadow-*) si preset!=default.

## Presets ficheros
- brutalist.css: 40 tokens, 90 lineas
- soft-pop.css: 40 tokens, 90 lineas
- tangerine.css: 40 tokens, 90 lineas

## Tipografias (19 next/font)
Claves: geist, inter, notoSans, nunitoSans, figtree, roboto, raleway, dmSans, publicSans, outfit, geistMono, geistPixelSquare, jetBrainsMono, geistSerif, notoSerif, robotoSlab, merriweather, lora, playfairDisplay
fontVars concatena 19 variables en body; next/font solo preload cuando var(--font-*) se usa via [data-font=...] en CSS. Registro completo se evalua cada arranque: coste a medir Etapa 2.

## Literales fuera de tokens
Hex en components/*.tsx: 5 ; en app/*.tsx: 11 (logistics map ejemplo, selectores recharts #ccc/#fff en chart.tsx, oklch(from var(--primary)) en bubble.tsx).

## Boot
ThemeBootScript (src/scripts/theme-boot.tsx): serializa REGISTRY, lee cookie/localStorage, valida values, aplica data-*, resuelve system matchMedia, .dark + colorScheme. RootLayout estatico con defaults + suppressHydrationWarning solo en html (justificado acotado, G-09).
