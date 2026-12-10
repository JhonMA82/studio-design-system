
import pathlib, shutil, sys, json
CENTRAL=pathlib.Path('/home/you/dev/studio-design-system')
PRIOR=pathlib.Path('/home/you/dev/laravel-go-studio-admin')
dest=pathlib.Path(sys.argv[1]); mode=sys.argv[2]
assert mode in ('go','rust')
js=dest/'resources/js'
# frontend previo (auditado etapa1: 0 imports next/tanstack)
shutil.copytree(PRIOR/'resources/js/studio', js/'studio')
shutil.copy2(PRIOR/'resources/css/app.css', dest/'resources/css/app.css')
shutil.copytree(CENTRAL/'packages/theme-engine/src', js/'studio-theme-engine')
def W(rel,content):
    p=dest/rel; p.parent.mkdir(parents=True,exist_ok=True); p.write_text(content)
W('resources/js/studio/lib/preferences/preferences-config.ts','export * from "@/studio-theme-engine/contracts/preferences";\n')
W('resources/js/studio/lib/preferences/theme.ts','export * from "@/studio-theme-engine/contracts/themes";\n')
W('resources/js/studio/lib/preferences/layout.ts','export * from "@/studio-theme-engine/contracts/layout";\n')
W('resources/js/studio/lib/preferences/theme-utils.ts','export { applyThemeMode, subscribeToSystemTheme, resolveThemeMode } from "@/studio-theme-engine/runtime/apply";\n')
W('resources/js/studio/lib/preferences/preference-runtime.ts','export { applyPreference } from "@/studio-theme-engine/runtime/apply";\n')
W('resources/js/studio/lib/preferences/preferences-storage.ts','import type { PreferenceKey, PreferenceValueMap } from "@/studio-theme-engine/contracts/preferences";\nimport { persistPreference as enginePersistPreference } from "@/studio-theme-engine/persistence/persist";\nexport async function persistPreference<K extends PreferenceKey>(key: K, value: PreferenceValueMap[K]): Promise<void> { await enginePersistPreference(key, value); }\n')
W('resources/js/studio/stores/preferences/preferences-store.ts','export * from "@/studio-theme-engine/store/preferences-store";\n')
W('resources/js/studio/stores/preferences/preferences-provider.tsx','export { PreferencesStoreProvider, usePreferencesStore } from "@/studio-theme-engine/react/provider";\nexport type { PreferencesStoreProviderProps } from "@/studio-theme-engine/react/provider";\n')
W('resources/js/studio/scripts/theme-boot.ts','import { buildBootScriptCode } from "@/studio-theme-engine/bootstrap/boot-script";\n\nexport function bootStudioTheme(): void {\n  if (typeof document === "undefined") return;\n  const script = document.createElement("script");\n  script.textContent = buildBootScriptCode();\n  document.head.append(script);\n  script.remove();\n}\n')
gen=js/'studio/scripts/generate-theme-presets.ts'
if gen.exists(): gen.unlink()
fonts=js/'studio/lib/fonts/registry.ts'
if fonts.exists():
    txt=fonts.read_text()
    if 'FontId' not in txt[:200]:
        txt='import type { FontId } from "@/studio-theme-engine/contracts/fonts";\n'+txt
    txt=txt.replace('} as const;','} as const satisfies Record<FontId, unknown>;',1)
    fonts.write_text(txt)
# app entry (glob pages, StudioRoot)
W('resources/js/app.tsx', "import '../css/app.css';\nimport { createInertiaApp } from '@inertiajs/react';\nimport { createRoot } from 'react-dom/client';\nimport { StudioRoot } from './studio/root';\nimport { bootStudioTheme } from './studio/scripts/theme-boot';\n\nconst pages = import.meta.glob<{ default: React.ComponentType }>('./pages/**/*.tsx');\nif (typeof document !== 'undefined') bootStudioTheme();\n\nvoid createInertiaApp({\n    serverHead: true,\n    async resolve(name) {\n        const path = './pages/' + name + '.tsx';\n        const load = pages[path];\n        if (!load) throw new Error('Inertia page is unavailable: ' + name);\n        return (await load()).default;\n    },\n    progress: { color: '#737373' },\n    setup({ el, App, props }) {\n        if (!el) throw new Error('Missing Inertia mount element');\n        createRoot(el).render(<StudioRoot><App {...props} /></StudioRoot>);\n    },\n});\n")
# pages wrappers sin banner (equivalencia visual con Next)
for slug in ['default','crm','finance','users','profile']:
    W('resources/js/pages/Reference/dashboard/'+slug+'.tsx', "import Example from '@/studio/dashboard/"+slug+"/page';\nimport Layout from '@/studio/dashboard/layout';\n\nexport default function Page() {\n    return (<Layout><Example /></Layout>);\n}\n")
W('resources/js/pages/Reference/auth/v1/login.tsx', "import Example from '@/studio/auth/v1/login/page';\n\nexport default function Page() {\n    return <Example />;\n}\n")
# layout limpio (desde upstream Next, variante/collapsible desde store cliente)
layout = '''import type { ReactNode } from 'react';
import { cn } from 'cn';
import { useShallow } from 'zustand/react/shallow';
import { AppSidebar } from '@/studio/dashboard/_components/sidebar/app-sidebar';
import { Separator } from '@/studio/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/studio/components/ui/sidebar';
import { users } from '@/studio/data/users';
import { usePreferencesStore } from '@/studio/stores/preferences/preferences-provider';
import { AccountSwitcher } from './_components/header/account-switcher';
import { LayoutControls } from './_components/header/layout-controls';
import { SearchDialog } from './_components/header/search-dialog';
import { ThemeSwitcher } from './_components/header/theme-switcher';

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
    const prefs = usePreferencesStore(useShallow(function (state) {
        return { variant: state.values.sidebar_variant, collapsible: state.values.sidebar_collapsible };
    }));
    const defaultOpen = typeof document === 'undefined' ? true : !document.cookie.split('; ').includes('sidebar_state=false');
    return (
        <SidebarProvider defaultOpen={defaultOpen} style={{ '--sidebar-width': 'calc(var(--spacing) * 68)' } as React.CSSProperties}>
            <AppSidebar variant={prefs.variant} collapsible={prefs.collapsible} />
            <SidebarInset className={cn('[html[data-content-layout=centered]_&>*]:mx-auto', '[html[data-content-layout=centered]_&>*]:w-full', '[html[data-content-layout=centered]_&>*]:max-w-screen-2xl', 'peer-data-[variant=inset]:border', '[--dashboard-header-height:--spacing(12)]', 'min-w-0 overflow-x-clip')}>
                <header className={cn('flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12', '[html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:backdrop-blur-md')}>
                    <div className="flex w-full items-center justify-between px-4 lg:px-6">
                        <div className="flex items-center gap-1 lg:px-0">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
                            <SearchDialog />
                        </div>
                        <div className="flex items-center gap-2">
                            <LayoutControls />
                            <ThemeSwitcher />
                            <AccountSwitcher users={users} />
                        </div>
                    </div>
                </header>
                <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">{children}</div>
            </SidebarInset>
        </SidebarProvider>
    );
}
'''
W('resources/js/studio/dashboard/layout.tsx', layout)
# app.html sin bunny fonts, defaults = PREFERENCE_DEFAULTS
W('resources/views/app.html', '<!DOCTYPE html>\n<html lang="en" data-theme-mode="light" data-theme-preset="default" data-font="geist" data-content-layout="centered" data-navbar-style="sticky" data-sidebar-variant="sidebar" data-sidebar-collapsible="icon" data-density="normal" data-layout="classic" data-motion="system">\n    <head>\n        <meta charset="utf-8">\n        <meta name="viewport" content="width=device-width, initial-scale=1">\n        <link rel="icon" href="/favicon.ico">\n        {{viteReactRefresh}}\n        {{vite "resources/js/app.tsx" (print "resources/js/pages/" .Component ".tsx")}}\n        {{.Head}}\n    </head>\n    <body class="antialiased">\n        {{.Body}}\n    </body>\n</html>\n')
# merge package.json deps del frontend previo
pkg=json.loads((dest/'package.json').read_text()); prior=json.loads((PRIOR/'package.json').read_text())
pkg.setdefault('dependencies',{}).update(prior.get('dependencies',{}))
for k,v in prior.get('devDependencies',{}).items():
    if k in ('@playwright/test','@types/d3-geo','@types/topojson-client','tw-animate-css'): pkg.setdefault('devDependencies',{})[k]=v
(dest/'package.json').write_text(json.dumps(pkg,indent=4)+'\n')
if mode=='go':
    W('routes/web.go', '''package routes

import (
\t"net/http"

\t"go.laravel.com/config"
\t"go.laravel.com/inertia"
\t"go.laravel.com/routing"
\t"go.laravel.com/web"
)

func Web(route *routing.Router, cfg *config.Config) {
\troute.Get("/", func(*web.Request) *web.Response { return web.RedirectRoute("dashboard.default") })
\troute.Get("/dashboard/default", func(r *web.Request) *web.Response { return inertia.Render("Reference/dashboard/default") }).Name("dashboard.default")
\troute.Get("/dashboard/crm", func(r *web.Request) *web.Response { return inertia.Render("Reference/dashboard/crm") })
\troute.Get("/dashboard/finance", func(r *web.Request) *web.Response { return inertia.Render("Reference/dashboard/finance") })
\troute.Get("/dashboard/users", func(r *web.Request) *web.Response { return inertia.Render("Reference/dashboard/users") })
\troute.Get("/dashboard/profile", func(r *web.Request) *web.Response { return inertia.Render("Reference/dashboard/profile") })
\troute.Get("/auth/v1/login", func(r *web.Request) *web.Response { return inertia.Render("Reference/auth/v1/login") })

\troute.Fallback(func(*web.Request) *web.Response {
\t\treturn web.Abort(http.StatusNotFound)
\t})
}
''')
print('laravel overlay',mode,'->',dest,'studio files:',sum(1 for _ in (js/'studio').rglob('*') if _.is_file()))
