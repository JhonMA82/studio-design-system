
import pathlib, shutil, sys, re
CENTRAL=pathlib.Path('/home/you/dev/studio-design-system')
mode=sys.argv[1]; dest=pathlib.Path(sys.argv[2])
assert mode in ('next','tanstack','laravel')
if mode=='laravel':
    engine_dest=dest/'resources/js/studio-theme-engine'
    editor_dest=dest/'resources/js/studio-theme-editor'
    ui_prefix='@/studio/components/ui/'
    css_file=dest/'resources/js/studio/styles/studio.css'
    button_file=dest/'resources/js/studio/components/ui/button.tsx'
    alert_file=dest/'resources/js/studio/components/ui/alert.tsx'
    logo_file=dest/'resources/js/studio/components/app-logo.tsx'
else:
    engine_dest=dest/'src/studio-theme-engine'
    editor_dest=dest/'src/studio-theme-editor'
    ui_prefix='@/components/ui/'
    css_file=dest/('src/app/globals.css' if mode=='next' else 'src/styles/styles.css')
    button_file=dest/'src/components/ui/button.tsx'
    alert_file=dest/'src/components/ui/alert.tsx'
    logo_file=dest/'src/components/app-logo.tsx'
if engine_dest.exists(): shutil.rmtree(engine_dest)
shutil.copytree(CENTRAL/'packages/theme-engine/src', engine_dest)
if editor_dest.exists(): shutil.rmtree(editor_dest)
shutil.copytree(CENTRAL/'packages/theme-editor/src', editor_dest)
for p in editor_dest.rglob('*'):
    if p.is_file():
        t=p.read_text()
        t=t.replace('../../packages/theme-engine/src/','@/studio-theme-engine/')
        t=t.replace('@/components/ui/', ui_prefix)
        if mode=='laravel':
            t=t.replace('<DialogTrigger render={<Button type="button" variant="outline" />}>Abrir diálogo</DialogTrigger>', '<DialogTrigger asChild><Button type="button" variant="outline">Abrir diálogo</Button></DialogTrigger>')
            t=t.replace('<TooltipTrigger render={<Button type="button" variant="outline" />}>Tooltip</TooltipTrigger>', '<TooltipTrigger asChild><Button type="button" variant="outline">Tooltip</Button></TooltipTrigger>')
        p.write_text(t)
css=css_file.read_text()
marker='/* Studio Design System Stage 3: semantic state tokens + density system.'
fresh=(CENTRAL/'packages/theme-engine/styles/stage3.css').read_text()
if marker in css:
    css=css[:css.index(marker)].rstrip()+'\n\n'+fresh
else:
    css=css.rstrip()+'\n\n'+fresh
css_file.write_text(css)
btn=button_file.read_text()
if 'data-size={size}' not in btn:
    btn=btn.replace('data-slot="button"','data-slot="button" data-size={size}',1)
    button_file.write_text(btn)
alert=alert_file.read_text()
if 'variant="success"' not in alert and 'success:' not in alert:
    addition='        success: "bg-card text-card-foreground border-[var(--success)]/50 *:[svg]:text-[var(--success)]",\n        warning: "bg-card text-card-foreground border-[var(--warning)]/50 *:[svg]:text-[var(--warning)]",\n        info: "bg-card text-card-foreground border-[var(--info)]/50 *:[svg]:text-[var(--info)]",\n'
    m=re.search(r'(variant:\s*\{\s*\n\s*default:[^\n]*\n)', alert)
    if not m:
        m=re.search(r"(variant:\s*\{\s*\n\s*default:[^\n]*\n)", alert)
    if m:
        alert=alert[:m.end(1)]+addition+alert[m.end(1):]
        alert_file.write_text(alert)
        print('alert variants inserted')
    else:
        print('WARN alert variant anchor not found in',alert_file)
branded = (
    '"use client";\n\n'
    'import { useEffect, useState, type SVGProps } from "react";\n'
    'import { AppLogo } from "@/components/app-logo";\n'
    'import { useBrandingConfig } from "@/studio-theme-engine/react/branding";\n\n'
    'export function BrandedLogo(props: SVGProps<SVGSVGElement>) {\n'
    '  const branding = useBrandingConfig();\n'
    '  const [dark, setDark] = useState(false);\n'
    '  useEffect(function () { const update = function () { setDark(document.documentElement.classList.contains("dark")); }; update(); const obs = new MutationObserver(update); obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); return function () { obs.disconnect(); }; }, []);\n'
    '  const logo = branding.logoReduced || (dark ? branding.logoDark : branding.logoLight) || branding.logoLight;\n'
    '  if (logo) {\n'
    '    return <img src={logo} alt="" aria-hidden="true" className={props.className} style={{ width: props.width as never, height: props.height as never }} />;\n'
    '  }\n'
    '  return <AppLogo {...props} />;\n'
    '}\n'
)
if mode=='laravel':
    branded = branded.replace('@/components/app-logo','@/studio/components/app-logo')
branded_file = logo_file.parent/'branded-logo.tsx'
branded_file.write_text(branded)
print('stage3 mechanical integrated:',mode,'->',dest)
