from pathlib import Path
import json,subprocess,re
import numpy as np
from scipy.io import wavfile
ROOT=Path('/home/gavriel/ice-short/compare/codex_work')
FF='/home/linuxbrew/.linuxbrew/bin/ffmpeg'
result={}
for name,p in [('our',ROOT/'our/audio.wav'),('ref',ROOT/'ref/audio.wav')]:
 sr,x=wavfile.read(p);x=x.astype(np.float64)/32768
 mid=x.mean(1);side=(x[:,0]-x[:,1])/2
 blocks=[]
 for i in range(0,len(x)-sr//10,sr//10):
  a=x[i:i+sr//10];blocks.append({'t':i/sr,'rms_db':float(20*np.log10(np.sqrt(np.mean(a*a))+1e-12)),'peak_db':float(20*np.log10(np.abs(a).max()+1e-12))})
 r={'duration':len(x)/sr,'LR_corr':float(np.corrcoef(x.T)[0,1]),'side_mid_db':float(10*np.log10(np.mean(side**2)/np.mean(mid**2))),'blocks':blocks}
 result[name]=r
for name in ['voice','music','sfx']:
 src=Path('/home/gavriel/ice-short/audio')/f'stem_{name}.wav'
 run=subprocess.run([FF,'-hide_banner','-nostats','-i',str(src),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True)
 assert run.returncode==0
 (ROOT/f'stem_{name}_ebur128.log').write_text(run.stderr)
 result[f'stem_{name}']=run.stderr[run.stderr.rfind('Summary:'):]
(ROOT/'audio_metrics.json').write_text(json.dumps(result,indent=2))
print(json.dumps({k:({kk:vv for kk,vv in v.items() if kk!='blocks'} if isinstance(v,dict) else v) for k,v in result.items()},indent=2))
