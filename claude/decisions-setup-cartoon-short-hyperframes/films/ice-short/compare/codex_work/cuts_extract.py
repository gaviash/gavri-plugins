from extract import *
import numpy as np
name='ref';src=FILMS[name];d=ROOT/name
c=json.loads((d/'cut_candidates.json').read_text()); groups=[]
for r in c:
 n=int(r['frame'])
 if not groups or n-groups[-1][-1]>6:groups.append([n])
 else:groups[-1].append(n)
ns=sorted(set(n for g in groups for n in (g[0]-1,g[0],g[-1]+3)))
cd=d/'cuts';cd.mkdir(exist_ok=True)
sel='+'.join(f'eq(n,{n})' for n in ns)
subprocess.run([FF,'-hide_banner','-loglevel','error','-threads','2','-i',src,'-vf',f"select='{sel}',scale=270:480",'-fps_mode','passthrough','-q:v','2','-start_number','0',str(cd/'c_%03d.jpg')],check=True)
files=sorted(cd.glob('c_*.jpg'));assert len(files)==len(ns)
for k in range(0,len(files),18):sheet(files[k:k+18],cd/f'sheet_{k//18:02d}.jpg',[f'{n/30:06.3f} f{n}' for n in ns[k:k+18]],cols=6,w=180)
(d/'candidate_groups.json').write_text(json.dumps(groups))
print('groups',len(groups),groups)
