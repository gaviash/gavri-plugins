from extract import *
MOMENTS={'our':[2,6.4,10,13,22.5,33,35.8,44,54,61], 'ref':[0.3,3.9,6.1,9.5,14.3,24,28.4,43.5,48.2,57.5,61.6,64.5]}
NATIVE={'our':[2,7,10.5,13.5,24,26,38.5,41.5,61.5], 'ref':[1,7,10.5,20.5,28.5,33,44.5,49.5,65]}
for name,src in FILMS.items():
 dest=ROOT/name
 # select exact n=30*t, retain source cadence; all 30 consecutive images per range
 sel='+'.join(f'between(n,{round(t*30)},{round(t*30)+29})' for t in MOMENTS[name])
 md=dest/'motion';md.mkdir(exist_ok=True)
 subprocess.run([FF,'-hide_banner','-loglevel','error','-threads','2','-i',src,'-vf',f"select='{sel}',scale=360:640",'-fps_mode','vfr','-q:v','2','-start_number','0',str(md/'m_%04d.jpg')],check=True)
 files=sorted(md.glob('m_*.jpg'));assert len(files)==30*len(MOMENTS[name]),len(files)
 for i,t in enumerate(MOMENTS[name]):
  sheet(files[i*30:(i+1)*30],md/f'seq_{t:05.2f}.jpg',[f'{t+j/30:06.3f} f{round(t*30)+j}' for j in range(30)],cols=6,w=180)
 nd=dest/'native';nd.mkdir(exist_ok=True)
 sel='+'.join(f'eq(n,{round(t*30)})' for t in NATIVE[name])
 subprocess.run([FF,'-hide_banner','-loglevel','error','-threads','2','-i',src,'-vf',f"select='{sel}'",'-fps_mode','vfr','-start_number','0',str(nd/'n_%02d.png')],check=True)
 (dest/'moments.json').write_text(json.dumps({'motion':MOMENTS[name],'native':NATIVE[name]},indent=2))
 # correct contact labels to MM:SS, existing s samples remain fps filter time bins
 files=sorted(dest.glob('s_*.jpg'))
 for k in range(0,len(files),12): sheet(files[k:k+12],dest/f'sheet_{k//12:02d}.jpg',[f'{name} 00:{int(f.stem[2:]):02d}' if int(f.stem[2:])<60 else f'{name} 01:{int(f.stem[2:])-60:02d}' for f in files[k:k+12]])
 print(name,'motion',len(files),'complete',flush=True)
