
import pathlib, shutil, sys
CENTRAL=pathlib.Path('/home/you/dev/studio-design-system')
mode=sys.argv[1]; dest=pathlib.Path(sys.argv[2])
assert mode in ('next','tanstack','laravel')
base = dest/('resources/js' if mode=='laravel' else 'src')
pdir = base/'studio-patterns'
if pdir.exists(): shutil.rmtree(pdir)
shutil.copytree(CENTRAL/'packages/patterns/src', pdir)
ui_prefix = '@/studio/components/ui/' if mode=='laravel' else '@/components/ui/'
for p in pdir.rglob('*'):
    if p.is_file():
        t=p.read_text()
        if '@/components/ui/' in t:
            t=t.replace('@/components/ui/', ui_prefix)
        p.write_text(t)
print('patterns integrated:',mode,'->',pdir, sum(1 for _ in pdir.rglob("*") if _.is_file()),'files')
