from extract import *
import numpy as np,csv
from scipy.ndimage import laplace,gaussian_filter,sobel
from scipy.signal import fftconvolve

def motion(a,b):
 # Translation by normalized demeaned window cross correlation, central content top 55%, +/-10 px at 270 width
 a=a[35:255,30:240];b=b[35:255,30:240]; border=10
 aa=a[border:-border,border:-border]; aa=aa-aa.mean()
 cc=fftconvolve(b,aa[::-1,::-1],mode='valid'); norm=np.sqrt(np.maximum(fftconvolve(b*b,np.ones_like(aa),mode='valid')-fftconvolve(b,np.ones_like(aa),mode='valid')**2/aa.size,1e-8))
 cc=cc/norm; y,x=np.unravel_index(np.argmax(cc),cc.shape)
 return x-border,y-border,float(cc[y,x]/np.sqrt((aa*aa).sum()+1e-9))
for name,src in FILMS.items():
 if (ROOT/name/'frame_metrics.csv').exists(): continue
 dest=ROOT/name; rows=[];prev=None;histprev=None;prevfull=None
 p=subprocess.Popen([FF,'-hide_banner','-loglevel','error','-threads','2','-i',src,'-vf','scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
 n=0
 while True:
  raw=p.stdout.read(270*480*3)
  if not raw: break
  assert len(raw)==270*480*3
  arr=np.frombuffer(raw,dtype=np.uint8).reshape(480,270,3); a=arr.astype(np.float32)/255
  y=a@np.array([.2126,.7152,.0722],dtype=np.float32);val=a.max(2);mini=a.min(2);sat=(val-mini)/np.maximum(val,1e-8)
  mask=np.ones(y.shape,bool);mask[265:415]=False # conservative shared caption-band exclusion for image metrics
  hist=np.histogramdd(a.reshape(-1,3),bins=(8,8,8),range=((0,1),)*3)[0].ravel();hist/=hist.sum()
  row={'frame':n,'t':n/30,'Ymean':float(y[mask].mean()),'Yp05':float(np.quantile(y[mask],.05)),'Yp95':float(np.quantile(y[mask],.95)),'Sat':float(sat[mask].mean()),'LaplacianVar':float(laplace(y)[mask].var()),'edgeMean':float(np.hypot(sobel(y,axis=0),sobel(y,axis=1))[mask].mean()),'clipwhite':float((mini[mask]>.98).mean()),'clipblack':float((val[mask]<.02).mean())}
  if prev is not None:
   row.update(MAD=float(np.abs(y-prev)[mask].mean()),histChange=float(np.abs(hist-histprev).sum()/2),changedFraction=float((np.abs(y-prev)[mask]>8/255).mean()))
   if n%30==0:
    dx,dy,conf=motion(prev,y);row.update(dx_1f=dx,dy_1f=dy,match_conf=conf)
  if n%3==0: prevfull=y.copy()
  if n%30==0:
   # exact integer-frame thumbnail 270 wide for independent chronology proof
   Image.fromarray(arr).save(dest/f'exact_{n//30:03d}.png')
  rows.append(row);prev=y.copy();histprev=hist;n+=1
 assert p.wait()==0
 with (dest/'frame_metrics.csv').open('w') as f:
  wr=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for r in rows for k in r)));wr.writeheader();wr.writerows(rows)
 changes=[r for r in rows if r.get('histChange',0)>.25 and r.get('MAD',0)>.10]
 (dest/'cut_candidates.json').write_text(json.dumps(changes,indent=2,default=int))
 vals={k:{'mean':float(np.mean([r[k] for r in rows])),'median':float(np.median([r[k] for r in rows]))} for k in ['Ymean','Sat','LaplacianVar','edgeMean','clipwhite','clipblack']}
 (dest/'summary_metrics.json').write_text(json.dumps(vals,indent=2));print(name,n,vals, 'cut candidates',[(r['frame'],round(r['histChange'],2)) for r in changes],flush=True)
 files=sorted(dest.glob('exact_*.png'))
 for k in range(0,len(files),12):sheet(files[k:k+12],dest/f'exact_sheet_{k//12:02d}.jpg',[f'{name} {int(f.stem[6:])//60:02d}:{int(f.stem[6:])%60:02d} f{int(f.stem[6:])*30}' for f in files[k:k+12]])
