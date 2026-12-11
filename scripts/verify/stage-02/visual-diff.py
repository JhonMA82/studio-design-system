
import pathlib, sys
from PIL import Image
base=pathlib.Path(sys.argv[1]); new=pathlib.Path(sys.argv[2])
rows=[]
for p in sorted(new.glob('*.png')):
    if not (base/p.name).is_file(): rows.append((p.name,'SKIP_NO_BASELINE')); continue
    a=Image.open(base/p.name).convert('RGB'); b=Image.open(p).convert('RGB')
    if a.size!=b.size: rows.append((p.name,'SIZE-DIFF')); continue
    pa=list(a.getdata()); pb=list(b.getdata())
    diff=sum(1 for x,y in zip(pa,pb) if max(abs(x[0]-y[0]),abs(x[1]-y[1]),abs(x[2]-y[2]))>12)
    rows.append((p.name, round(100*diff/len(pa),3)))
for r in rows: print(r)
vals=[v for _,v in rows if isinstance(v,(int,float))]
print('MEAN_PCT', round(sum(vals)/len(vals),4) if vals else None, 'MAX', max(vals) if vals else None, 'N', len(vals))
