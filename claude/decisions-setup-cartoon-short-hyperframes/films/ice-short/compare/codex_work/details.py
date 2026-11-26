from extract import *
from scipy.ndimage import gaussian_filter
import numpy as np,re
# Straight-line patches in native frames: noise proxy, not film-grain estimator
patches=[('our','n_01.png','sky',(170,150,340,320)),('ref','n_01.png','skin',(600,1550,750,1650)),('our','n_01.png','skin',(650,980,780,1040)),('ref','n_00.png','sky',(200,80,380,220))]
rows=[]
for name,f,label,box in patches:
 a=np.array(Image.open(ROOT/name/'native'/f).convert('RGB').crop(box),float)@np.array([.2126,.7152,.0722]); high=a-gaussian_filter(a,1)
 rows.append({'film':name,'file':f,'patch':label,'box':box,'hp_sigma_codes':float(np.std(high)),'hp_mad_codes':float(np.median(np.abs(high-np.median(high)))/.6745)})
(ROOT/'flat_patches.json').write_text(json.dumps(rows,indent=2));print(rows)
for k,pair in enumerate([('our',3,'13.500 s','ref',3,'20.500 s'),('our',5,'26.000 s','ref',5,'33.000 s'),('our',7,'41.500 s','ref',7,'49.500 s')]):
 a,ia,ta,b,ib,tb=pair
 sheet([ROOT/a/'native'/f'n_{ia:02d}.png',ROOT/b/'native'/f'n_{ib:02d}.png'],ROOT/f'compare_{k}.jpg',[f'NOTRE {ta}',f'REFERENCE {tb}'],cols=2,w=540)
# Derive shot identities from actual EDL instead of old SHOTS clock
src=Path('/home/gavriel/remotion-shorts/src/videos/ice/story.ts').read_text();edl=json.loads(re.search(r'export const EDL:.*?= (\[.*?\]);',src).group(1));groups=[]
for row in edl:
 if not groups or groups[-1]['id']!=row[2]: groups.append({'id':row[2],'a_frame':row[0]})
for i,g in enumerate(groups):g['b_frame']=groups[i+1]['a_frame'] if i+1<len(groups) else 2038;g['start']=g['a_frame']/30;g['end']=g['b_frame']/30;g['duration']=(g['b_frame']-g['a_frame'])/30
(ROOT/'our/edl_shots.json').write_text(json.dumps(groups,indent=2));print('shot groups',groups)
