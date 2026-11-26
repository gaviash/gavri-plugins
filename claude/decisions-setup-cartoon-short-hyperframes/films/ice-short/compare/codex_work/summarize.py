from extract import *
import csv,numpy as np
for name in FILMS:
 p=ROOT/name/'frame_metrics.csv'
 if not p.exists(): continue
 rows=[{k:float(v) for k,v in r.items() if v} for r in csv.DictReader(p.open())]
 keys=['Ymean','Sat','LaplacianVar','edgeMean','clipwhite','clipblack']
 vals={k:{'mean':float(np.mean([r[k] for r in rows])),'median':float(np.median([r[k] for r in rows]))} for k in keys}
 vals['contrast_p95_p05_median']=float(np.median([r['Yp95']-r['Yp05'] for r in rows]));vals['n_frames']=len(rows)
 (ROOT/name/'summary_metrics.json').write_text(json.dumps(vals,indent=2));print(name,vals)
 changes=[r for r in rows if r.get('histChange',0)>.18 and r.get('MAD',0)>.06]
 (ROOT/name/'cut_candidates.json').write_text(json.dumps(changes,indent=2));print('CUTS',[(round(r['t'],3),round(r['histChange'],2),round(r['MAD'],2)) for r in changes])
 files=sorted((ROOT/name).glob('exact_*.png'))
 for k in range(0,len(files),12):sheet(files[k:k+12],ROOT/name/f'exact_sheet_{k//12:02d}.jpg',[f'{name} {int(f.stem[6:])//60:02d}:{int(f.stem[6:])%60:02d} f{int(f.stem[6:])*30}' for f in files[k:k+12]])
