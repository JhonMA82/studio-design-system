
import hashlib, json, pathlib
CENTRAL=pathlib.Path('/home/you/dev/studio-design-system')
SRC=CENTRAL/'packages/theme-engine/src'
APPS={
 'central': SRC,
 'next': pathlib.Path('/home/you/dev/studio-admin-next/src/studio-theme-engine'),
 'tanstack': pathlib.Path('/home/you/dev/studio-admin-tanstack/src/studio-theme-engine'),
 'go': pathlib.Path('/home/you/dev/studio-admin-go/resources/js/studio-theme-engine'),
 'rust': pathlib.Path('/home/you/dev/studio-admin-rust/resources/js/studio-theme-engine'),
}
def hashes(base):
    out={}
    for p in sorted(base.rglob('*')):
        if p.is_file():
            out[str(p.relative_to(base))]=hashlib.sha256(p.read_bytes()).hexdigest()
    return out
allh={k:hashes(v) for k,v in APPS.items()}
ref=allh['central']
identical={k:(v==ref) for k,v in allh.items()}
manifest={'engineFiles':len(ref),'identicalToCentral':identical,'perApp':{k:{'files':len(v),'match':identical[k]} for k,v in allh.items()},'files':ref}
( CENTRAL/'docs/stage-02-engine-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('engine files',len(ref),'identical',identical)
