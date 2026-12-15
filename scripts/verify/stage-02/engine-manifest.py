import hashlib, json, os, pathlib
CENTRAL = pathlib.Path(__file__).resolve().parents[3]
SIBLINGS = CENTRAL.parent
SRC = CENTRAL / 'packages/theme-engine/src'
APPS = {
 'central': SRC,
 'next': pathlib.Path(os.environ.get('STUDIO_NEXT_DIR', SIBLINGS / 'studio-admin-next')) / 'src/studio-theme-engine',
 'tanstack': pathlib.Path(os.environ.get('STUDIO_TANSTACK_DIR', SIBLINGS / 'studio-admin-tanstack')) / 'src/studio-theme-engine',
 'go': pathlib.Path(os.environ.get('STUDIO_GO_DIR', SIBLINGS / 'studio-admin-go')) / 'resources/js/studio-theme-engine',
 'rust': pathlib.Path(os.environ.get('STUDIO_RUST_DIR', SIBLINGS / 'studio-admin-rust')) / 'resources/js/studio-theme-engine',
 'showcase': CENTRAL / 'apps/showcase/src/studio-theme-engine',
}
def hashes(base):
    if not base.exists():
        return {}
    out = {}
    for p in sorted(base.rglob('*')):
        if p.is_file():
            out[str(p.relative_to(base))] = hashlib.sha256(p.read_bytes()).hexdigest()
    return out
allh = {k: hashes(v) for k, v in APPS.items()}
ref = allh['central']
identical = {k: (v == ref and len(v) > 0) for k, v in allh.items()}
manifest = {'engineFiles': len(ref), 'identicalToCentral': identical, 'perApp': {k: {'files': len(v), 'match': identical[k]} for k, v in allh.items()}, 'files': ref}
(CENTRAL / 'docs/stage-02-engine-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print('engine files', len(ref), 'identical', identical)
if not all(identical.values()):
    raise SystemExit(1)
