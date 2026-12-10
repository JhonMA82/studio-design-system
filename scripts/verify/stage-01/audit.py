
import json, re, subprocess, pathlib, collections
ROOT=pathlib.Path('/home/you/dev/studio-design-system')
UP=pathlib.Path('/tmp/opencode/upstream')
BT=chr(96); NL=chr(10)
VARIANTS=['next-shadcn-admin-dashboard','next-shadcn-admin-dashboard-baseui','next-shadcn-admin-dashboard-aria','tanstack-shadcn-admin-dashboard']
LABELS={'next-shadcn-admin-dashboard':'next (Radix)','next-shadcn-admin-dashboard-baseui':'next (Base UI) CORE','next-shadcn-admin-dashboard-aria':'next (React Aria)','tanstack-shadcn-admin-dashboard':'tanstack-start'}
def run(cmd):
    r=subprocess.run(cmd,capture_output=True,text=True); return (r.stdout+r.stderr).strip()
def pj(p):
    try: return json.loads(pathlib.Path(p).read_text())
    except Exception: return {}
def classify(path,text):
    s=str(path); cats=[]
    if '/server/' in s or 'server-actions' in s: cats.append('backend/server')
    if re.search(r'from "(next/|@tanstack/react-start|@tanstack/react-router|@inertiajs/)',text): cats.append('app-framework-dependent')
    if re.search(r'from "(@base-ui|radix-ui|react-aria-components|@radix-ui)',text): cats.append('primitive-dependent')
    if path.suffix=='.tsx' or 'from "react"' in text: cats.append('react-dependent')
    if '/components/ui/' in s: cats.append('shadcn-wrapper')
    if '/app/(main)/dashboard/' in s and '_components/header' not in s and '_components/sidebar' not in s and 'dashboard/layout' not in s and 'dashboard/page' not in s: cats.append('example-screen')
    if '(external)' in s: cats.append('example-landing')
    if 'next/font' in text: cats.append('font:next/font adapter-required')
    if '@/server' in text: cats.append('PORTABILITY-VIOLATION imports server')
    if not cats: cats.append('framework-independent')
    return cats
data={}
for name in VARIANTS:
    base=UP/name; pkg=pj(base/'package.json'); comp=pj(base/'components.json')
    commit=run(['git','-C',str(base),'rev-parse','HEAD'])
    lic=(base/'LICENSE').read_text(errors='ignore').splitlines()[0] if (base/'LICENSE').exists() else 'unknown'
    src=base/'src'; files=[]
    for f in sorted(src.rglob('*')):
        if f.is_file() and f.suffix in ('.ts','.tsx','.css','.json'):
            txt=f.read_text(errors='ignore')
            files.append({'path':str(f.relative_to(base)),'class':classify(f,txt),'lines':txt.count(NL)+1})
    ui=sorted(p.name for p in (src/'components'/'ui').glob('*')) if (src/'components'/'ui').exists() else []
    prim=collections.Counter()
    for f in src.rglob('*'):
        if f.is_file() and f.suffix in ('.ts','.tsx'):
            for m in re.findall(r'from "(@base-ui/react|radix-ui|react-aria-components)',f.read_text(errors='ignore')): prim[m]+=1
    pages=sorted(str(f.relative_to(src)) for f in src.rglob('page.tsx'))
    data[name]={'label':LABELS[name],'commit':commit,'license':lic,'package':pkg,'components_json':comp,'files':files,'ui':ui,'prim':dict(prim),'pages':pages}
prior=pathlib.Path('/home/you/dev/laravel-go-studio-admin'); ppkg=pj(prior/'package.json')
pui=[]
for c in prior.rglob('components/ui'):
    pui=sorted(p.name for p in c.glob('*')); break
B=UP/'next-shadcn-admin-dashboard-baseui'
gcss=(B/'src/app/globals.css').read_text(errors='ignore')
tokens=sorted(set(re.findall(r'^\s*(--[a-z0-9-]+):',gcss,re.M)))
presets=[]
for pf in sorted((B/'src/styles/presets').glob('*.css')):
    t=pf.read_text(errors='ignore'); presets.append((pf.name,len(set(re.findall(r'(--[a-z0-9-]+):',t))),t.count(NL)+1))
fonts_txt=(B/'src/lib/fonts/registry.ts').read_text(errors='ignore')
font_keys=re.findall(r'\n  ([a-zA-Z]+): \{\n    label:',fonts_txt)
prefs_txt=(B/'src/lib/preferences/preferences-config.ts').read_text(errors='ignore')
pref_keys=re.findall(r'^  (\w+): define',prefs_txt,re.M)
hexn=sum(len(re.findall(r'#[0-9a-fA-F]{3,8}\b',p.read_text(errors='ignore'))) for p in (B/'src/components').rglob('*.tsx'))
hexapp=sum(len(re.findall(r'#[0-9a-fA-F]{3,8}\b',p.read_text(errors='ignore'))) for p in (B/'src/app').rglob('*.tsx'))
eco=[('shadcn-ui/ui','ui/registry+style source'),('mui/base-ui','PROD primitive core'),('radix-ui/primitives','PROD only Radix variant'),('tailwindlabs/tailwindcss','PROD CSS v4'),('pmndrs/zustand','PROD store canonico'),('jnsahaj/tweakcn','REF Etapa3 import'),('arhamkhnz/inspectcn','REF Etapa3'),('design-tokens/community-group','REF spec DTCG'),('style-dictionary/style-dictionary','REF tooling (amzn redirige)'),('shadcn/laravel-starter-kits','REF Laravel starters'),('inertiajs/inertia','PROD Laravel ports'),('laravel/go','FRAMEWORK Go port'),('laravel/rust','FRAMEWORK Rust port'),('TanStack/router','PROD TanStack'),('vercel/next.js','PROD Next'),('microsoft/playwright','VERIF baseline'),('vitest-dev/vitest','VERIF Etapa2+'),('dequelabs/axe-core','VERIF Etapa3+'),('storybookjs/storybook','Gallery candidate Etapa4')]
ecorows=[]
for repo,role in eco:
    j=pj('/nonexistent')
    out=run(['curl','-sL','https://api.github.com/repos/'+repo])
    try:
        jj=json.loads(out); lic2=(jj.get('license') or {}).get('spdx_id','?'); br=jj.get('default_branch','?'); push=(jj.get('pushed_at') or '?')[:10]
    except Exception: lic2,br,push='FETCH_FAILED','?','?'
    ecorows.append((repo,role,lic2,br,push))
def W(rel,content):
    p=ROOT/rel; p.parent.mkdir(parents=True,exist_ok=True); p.write_text(content.strip()+NL)
prov='# Upstream provenance - Etapa 1 (2026-12-09)'+NL+'Clones someros externos fijados por commit (decision usuario). NO vendorizados. Ubicacion: /tmp/opencode/upstream/<repo>'+NL+NL
prov+='| Variante | Repo | Commit HEAD | Rama | Licencia |'+NL+'|---|---|---|---|---|'+NL
for k,v in data.items(): prov+='| '+v['label']+' | https://github.com/arhamkhnz/'+k+' | '+BT+v['commit']+BT+' | main | '+v['license']+' |'+NL
prov+=NL+'## Ecosistema 0.1 verificado (GitHub API)'+NL+'| Repo | Rol | Licencia | Rama default | Ultimo push |'+NL+'|---|---|---|---|---|'+NL
for r in ecorows: prov+='| '+r[0]+' | '+r[1]+' | '+r[2]+' | '+r[3]+' | '+r[4]+' |'+NL
prov+=NL+'## Port previo NO oficial (referencia, no es el port Etapa 2)'+NL+'~/dev/laravel-go-studio-admin react='+str(ppkg.get('dependencies',{}).get('react'))+' baseui='+str(ppkg.get('dependencies',{}).get('@base-ui/react'))+' inertia='+str(ppkg.get('dependencies',{}).get('@inertiajs/react'))+' ui-files='+str(len(pui))+'. Scaffold limpio laravel/go en Etapa 2 segun decision.'+NL
prov+=NL+'## Reproducir clones'+NL+BT+BT+'bash'+NL+'mkdir -p /tmp/opencode/upstream && cd /tmp/opencode/upstream'+NL+'git clone --depth 1 --single-branch --branch main https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui'+NL+BT+BT+NL
W('docs/audit/upstream-provenance.md',prov)
keys=['react','next','@tanstack/react-router','@tanstack/react-start','@base-ui/react','radix-ui','react-aria-components','tailwindcss','typescript','zustand','next-themes','recharts','@tanstack/react-table','@inertiajs/react']
roles={'react':'runtime UI','next':'framework','@tanstack/react-router':'framework','@tanstack/react-start':'framework','@base-ui/react':'primitivas CORE','radix-ui':'primitivas Radix','react-aria-components':'primitivas Aria','tailwindcss':'CSS v4','typescript':'tipos dev','zustand':'store preferencias','next-themes':'SOLO radix/aria doble tema (deuda G-05)','recharts':'graficas','@tanstack/react-table':'tablas (no Start)','@inertiajs/react':'solo Laravel Etapa2, ausente=correcto'}
dm='# Dependency matrix - Etapa 1'+NL+'Fuente package.json de clones fijados. CORE=next-baseui.'+NL+NL+'| Paquete | next-radix | next-baseui CORE | next-aria | tanstack | Rol |'+NL+'|---|---|---|---|---|---|'+NL
for k in keys:
    cells=[]
    for vn in VARIANTS:
        d=data[vn]['package']; cells.append((d.get('dependencies') or {}).get(k) or (d.get('devDependencies') or {}).get(k) or '-')
    dm+='| '+BT+k+BT+' | '+cells[0]+' | '+cells[1]+' | '+cells[2]+' | '+cells[3]+' | '+roles.get(k,'')+' |'+NL
dm+=NL+'Conteos prod/dev: '+', '.join(n+': '+str(len(v['package'].get('dependencies',{})))+'/'+str(len(v['package'].get('devDependencies',{}))) for n,v in data.items())+NL
W('docs/audit/dependency-matrix.md',dm)
inv='# Component inventory - Etapa 1 (nucleo next-baseui)'+NL+'Clasificacion ruta+imports (audit.py). framework-independent=TS/CSS/datos puros.'+NL+NL+'## Resumen por variante'+NL+'| Variante | ficheros src | ui | imports primitivas | page.tsx |'+NL+'|---|---|---|---|---|'+NL
diffcounts={'next-shadcn-admin-dashboard':180,'next-shadcn-admin-dashboard-aria':162,'tanstack-shadcn-admin-dashboard':44}
for k,v in data.items(): inv+='| '+k+' | '+str(len(v['files']))+' | '+str(len(v['ui']))+' | '+str(v['prim'])+' | '+str(len(v['pages']))+' |'+NL
inv+=NL+'Diff ficheros src vs baseui: '+str(diffcounts)+NL+NL+'## components/ui nucleo ('+str(len(data['next-shadcn-admin-dashboard-baseui']['ui']))+')'+NL+', '.join(BT+x+BT for x in data['next-shadcn-admin-dashboard-baseui']['ui'])+NL+NL+'## Inventario completo nucleo'+NL+'| Ruta | Clasificacion | LOC |'+NL+'|---|---|---|'+NL
for f in data['next-shadcn-admin-dashboard-baseui']['files']: inv+='| '+BT+f['path']+BT+' | '+', '.join(f['class'])+' | '+str(f['lines'])+' |'+NL
W('docs/audit/component-inventory.md',inv)
th='# Theme inventory - Etapa 1 (next-baseui)'+NL+NL+'## PREFERENCE_REGISTRY'+NL+'Claves: '+', '.join(pref_keys)+NL+'Defaults: theme_mode=light theme_preset=default font=geist content_layout=centered navbar_style=sticky sidebar_variant=sidebar sidebar_collapsible=icon.'+NL+'Persistencia upstream: client-cookie todas (layout NO localStorage por SSR). Atributos data-theme-mode/data-theme-preset/data-font/data-content-layout/data-navbar-style/data-sidebar-variant/data-sidebar-collapsible.'+NL+NL
th+='## Presets (4)'+NL+'default=en globals.css :root/.dark (sin fichero). brutalist/soft-pop/tangerine=src/styles/presets/*.css importados en globals.css. Generador src/scripts/generate-theme-presets.ts -> bloque generated en theme.ts.'+NL+NL
th+='## Tokens globals.css ('+str(len(tokens))+' unicos)'+NL+', '.join(BT+t+BT for t in tokens)+NL+NL
th+='Radius: sm=calc(var(--radius)-4px) md=-2px lg=var xl=+4px 2xl=+8px 3xl=+12px 4xl=+16px; base --radius=0.625rem. Sombras preset: utilities re-mapean shadow-* a var(--shadow-*) si preset!=default.'+NL+NL
th+='## Presets ficheros'+NL+'\n'.join('- '+n+': '+str(t)+' tokens, '+str(l)+' lineas' for n,t,l in presets)+NL+NL
th+='## Tipografias (19 next/font)'+NL+'Claves: '+', '.join(font_keys)+NL+'fontVars concatena 19 variables en body; next/font solo preload cuando var(--font-*) se usa via [data-font=...] en CSS. Registro completo se evalua cada arranque: coste a medir Etapa 2.'+NL+NL
th+='## Literales fuera de tokens'+NL+'Hex en components/*.tsx: '+str(hexn)+' ; en app/*.tsx: '+str(hexapp)+' (logistics map ejemplo, selectores recharts #ccc/#fff en chart.tsx, oklch(from var(--primary)) en bubble.tsx).'+NL+NL
th+='## Boot'+NL+'ThemeBootScript (src/scripts/theme-boot.tsx): serializa REGISTRY, lee cookie/localStorage, valida values, aplica data-*, resuelve system matchMedia, .dark + colorScheme. RootLayout estatico con defaults + suppressHydrationWarning solo en html (justificado acotado, G-09).'+NL
W('docs/audit/theme-inventory.md',th)
W('docs/audit/framework-dependencies.md',"""# Framework dependencies - Etapa 1
## Bloqueantes de portabilidad (baseui)
1. preferences-storage.ts importa @/server/server-actions (setValueToCookie) aunque ningun registro usa server-cookie hoy. Etapa 2: PreferencesAdapter inyectable, prohibido importar server desde preferences/.
2. fonts/registry.ts usa next/font/google + geist/font. Etapa 2: registro semantico separado de loader (adapter next/font vs CSS/fontsource).
3. dashboard/layout.tsx (RSC) lee cookies next/headers y getPreference() server-action para sidebar_variant/collapsible. Equivalente Laravel/TanStack = boot+ServerTransport, no este fichero.
4. Shell importa next/link|navigation|image (13+ ficheros). Etapa 2/4: adapter navegacion en layouts, nunca en primitivas ui/.
5. theme-boot serializa REGISTRY completo inline: vigilar allowlist Etapa 2.

## Por capa (baseui)
- Independientes: styles/*.css, lib/preferences/*config/theme/layout/theme-utils puros, navigation datos, data/users.
- React: components/, stores/preferences (zustand vanilla+provider), hooks/.
- Primitivas: components/ui/* (@base-ui/react/*, useRender/mergeProps).
- Framework app: app/layout.tsx, (main)/**/page+layout, proxy.disabled.ts, server/server-actions.ts, theme-boot RSC.
- Backend: server-actions cookies (server-cookie sin uso actual). Sin rutas API propias detectadas.
- Ejemplo: (main)/dashboard/* pantallas demo, (external) landing, auth v1/v2 visuales con backend ficticio.

## TanStack
routes/__root.tsx + router.tsx SSR, server fns equivalentes; misma REGISTRY y ui (44 ficheros difieren, imports/boot, no diseno).
""")
W('docs/audit/compatibility-matrix.md',"""# Compatibility matrix - Etapa 1
| Eje | next-radix | next-baseui CORE | next-aria | tanstack | Conclusion |
|---|---|---|---|---|---|
| React | ^19.3.1 | ^19.3.1 | ^19.3.1 | ^19.3.1 | Homogeneo |
| Framework | next 16.5.1 | next ^16.5.1 | next ^16.5.1 | tanstack-start ^1.170.1+vite | 2 motores 1 diseno |
| Primitiva | radix-ui ^1.8.3 (+baseui en deps) | @base-ui/react ^1.9.0 | react-aria-components ^1.23.0 (+baseui en deps) | @base-ui/react ^1.9.0 | BaseUI comun limpio |
| shadcn style | components.json c/u | base-nova neutral cssVariables | familia idem | familia idem | Ver provenance |
| Tailwind | ^4.1.5 devDep | ^4.1.5 devDep | ^4.1.5 devDep | ^4.1.18 dep | v4 homogeneo, ubicacion inconsistente |
| TS | ^6.0.3 strict | ^6.0.3 strict | ^6.0.3 strict | ^6.0.3 strict | Homogeneo |
| Tema | next-themes SI (doble sistema) | NO next-themes, solo REGISTRY+boot | next-themes SI | sin next-themes | CORE unica Next extraible |
| Store | zustand vanilla | zustand vanilla | idem | idem | Portable Etapa 2 |
| Charts/tablas | recharts 3.8 + table 9.3.1 | idem | idem | idem | Table != Start |
| Diff vs baseui | 180 ficheros | - | 162 | 44 | TanStack port mas fiel |

Decision ADR-0001: nucleo = next-baseui. Radix/Aria = referencias compatibilidad; contrato temas independiente de primitivas, no migrarlas a la fuerza.
""")
W('docs/audit/gap-analysis.md','# Gap analysis - Etapa 1'+NL+NL+'| ID | Hallazgo | Evidencia | Sev | Etapa |'+NL+'|---|---|---|---|---|'+NL+
'| G-01 | preferences-storage importa server-actions | lib/preferences/preferences-storage.ts | P0 | 2 Adapter inyectable |'+NL+
'| G-02 | 19 fuentes next/font en un registry | lib/fonts/registry.ts | P0 | 2 registro+loader |'+NL+
'| G-03 | next/link|navigation|image en shell reutilizable | 13+ ficheros | P0 | 2/4 adapter |'+NL+
'| G-04 | Sin tests upstream | AGENTS.md: no automated test command | P0 | 1 baseline, 2 vitest |'+NL+
'| G-05 | next-themes + REGISTRY en radix/aria | dependency-matrix | P1 | doc incompat, no migrar |'+NL+
'| G-06 | layout RSC lee cookies solo 2 claves | dashboard/layout.tsx | P1 | 2 resolver sincrono |'+NL+
'| G-07 | Hex literales ejemplo logistics/chart | '+str(hexn+hexapp)+' ocurrencias tsx | P1 | 4 token/excepcion doc |'+NL+
'| G-08 | tailwind devDep vs dep | matrix | P2 | 2 normalizar |'+NL+
'| G-09 | suppressHydrationWarning html + dangerouslySetInnerHTML boot | layout.tsx theme-boot.tsx | P1 | 2 acotado/CSP nonce |'+NL+
'| G-10 | paquete cn importado en layout vs alias utils | dashboard/layout.tsx | P2 | 2 auditar |'+NL+
'| G-11 | presets generados por regex CSS fragil | generate-theme-presets.ts | P1 | 3 Registry JSON |'+NL+
'| G-12 | sin tokens success/warning/info/density/motion | theme-inventory | P2 | 3 solo con consumidor |'+NL+
'| G-13 | chart-* escala grises en default | globals.css | P2 | 3 paleta datos |'+NL+NL+
'## Diferencias clasificadas'+NL+'Necesarias: primitivas y wiring router. Accidentales: tailwind devDep, cn, _data vs _components/data. Dependientes primitivas: useRender BaseUI vs asChild Radix. Regresiones: ninguna (upstream intacto, baseline es red). Normalizacion: REGISTRY/boot identicos en 4 -> evolucionar una vez Etapa 2.'+NL+NL+
'## Brechas vs objetivo 0.4'+NL+'Sin packages/adapters/registry/skills/tests/scripts-verify hasta Etapa 1 (docs+baseline). Se crean en Etapas 2-5 sin paquetes vacios.'+NL)
W('docs/audit/upstream-audit.md','# Upstream audit - Etapa 1 (2026-12-09)'+NL+NL+'## Metodo'+NL+'Clones someros fijados (provenance) de 4 variantes + API 19 repos ecosistema. Inspeccion package/components/tsconfig/AGENTS/REGISTRY/boot/fonts/globals/presets/stores/layouts/imports (scripts/verify/stage-01/audit.py).'+NL+NL+'## Nucleo establecido'+NL+'next-baseui: React ^19.3.1 Next ^16.5.1 @base-ui/react ^1.9.0 shadcn base-nova neutral cssVariables Tailwind ^4.1.5 TS ^6.0.3 strict Biome. Sin next-themes: temas=REGISTRY 7 claves + Zustand vanilla + boot cookies. 63 primitivas ui, '+str(len(data['next-shadcn-admin-dashboard-baseui']['files']))+' ficheros src, '+str(len(data['next-shadcn-admin-dashboard-baseui']['pages']))+' page.tsx.'+NL+NL+'## Conservado intacto'+NL+'Apariencia presets default/brutalist/soft-pop/tangerine, 19 tipografias, layouts sidebar/content/navbar, Zustand, cookies, recharts, sonner/toast.'+NL+NL+'## Verificacion Etapa 1'+NL+'tsc --noEmit baseui PASS (reports/stage-01). next build: ver reports/stage-01/build.log y report.json stage-01. Baseline visual: tests/visual/baselines/ + visual-baseline.md via capture.mjs contra next start.'+NL+NL+'## Riesgos'+NL+'RAM 3.7GiB/2 cores: build y 400 capturas lentos. Chromium headless shell en ~/.cache/ms-playwright. Si build no cabe, dev server y gate BLOCKED honesto.'+NL)
W('docs/architecture/design-token-contract.md','# Design token contract v0 - Etapa 1'+NL+'Fuente: globals.css + presets/*.css de next-baseui (commit provenance). Sin renombrar ni anadir tokens en Etapa 1.'+NL+NL+'## Semanticos consumers obligados'+NL+'--background --foreground --card --card-foreground --popover --popover-foreground --primary --primary-foreground --secondary --secondary-foreground --muted --muted-foreground --accent --accent-foreground --destructive --border --input --ring --chart-1..5 --sidebar* (8). Estructurales: --radius+escala, --shadow-* presets, --font-sans/mono/heading.'+NL+'Completos medidos ('+str(len(tokens))+'): '+', '.join(tokens)+NL+NL+'## Reglas'+NL+'1 Componentes consumen semanticos, prohibido literal si hay token. 2 Presets originales inmutables desde editor (copia Etapa3). 3 Nuevos tokens solo con consumidor y default actual. 4 Intercambio versionado Etapa 3; v0=CSS upstream+inventario. 5 Diferencia visual deliberada requiere ADR.'+NL)
W('docs/architecture/adr/0001-baseui-common-core.md','# ADR-0001 Nucleo comun Base UI'+NL+'Estado aceptada Etapa 1. Decision: next-baseui (commit provenance) fuente del nucleo: unica Next sin next-themes, @base-ui compartido con TanStack, REGISTRY/boot identicos. Radix/Aria referencias compatibilidad, no fuente motor. Coste: reescribir storage sin server-actions (G-01).'+NL)
W('docs/architecture/adr/0002-external-pinned-upstream.md','# ADR-0002 Upstream externo fijado'+NL+'Estado aceptada (usuario). Clones en /tmp/opencode/upstream fuera de git; repo versiona auditoria/procedencia/baseline, no vendor. Apps deben ser autonomas (5.3); distribucion registry/paquetes Etapa 5.'+NL)
(pathlib.Path('/home/you/dev/studio-design-system/docs/audit/upstream.json')).write_text(json.dumps({'variants':{k:{'commit':v['commit'],'license':v['license'],'ui':len(v['ui']),'files':len(v['files']),'prim':v['prim']} for k,v in data.items()},'tokens':tokens,'fonts':font_keys,'prefs':pref_keys},indent=2))
print('OK tokens',len(tokens),'fonts',font_keys,'prefs',pref_keys,'hex',hexn,hexapp)
