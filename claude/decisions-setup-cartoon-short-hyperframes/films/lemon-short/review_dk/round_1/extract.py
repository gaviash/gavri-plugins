from pathlib import Path
import subprocess,json,hashlib
import numpy as np
from PIL import Image,ImageDraw
out=Path('/home/gavriel/claude-server/lemon-short/review_dk/round_1')
base=Path('/home/gavriel/remotion-shorts/out/lemon/seq2')
meta={}
for name in ['lemon_v4_final','video_v4','lemon_v3_final']:
 p=base/(name+'.mp4'); meta[name]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'probe':json.loads(subprocess.check_output(['ffprobe','-v','quiet','-show_streams','-show_format','-of','json',str(p)]))}
 if name=='lemon_v3_final': continue
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss','57','-i',str(p),'-t','10','-vf','fps=10,scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-'])
 frames=np.frombuffer(raw,dtype=np.uint8).reshape(-1,480,270,3)
 np.save(out/(name+'.npy'),frames)
 for s in range(10):
  sheet=Image.new('RGB',(1350,1016),'#252525'); d=ImageDraw.Draw(sheet)
  for j,ar in enumerate(frames[s*10:(s+1)*10]):
   x=(j%5)*270;y=(j//5)*508;sheet.paste(Image.fromarray(ar),(x,y+28));d.text((x+7,y+6),f'{57+s+j/10:.2f}s  f{1710+s*30+j*3}',fill='white')
  sheet.save(out/f'{name}_{57+s}.jpg',quality=92)
 dif=np.abs(np.diff(frames.astype(np.float32),axis=0)); values=dif.mean(axis=(1,2,3));
 (out/(name+'_diff.json')).write_text(json.dumps({'time_s':[round(57+(i+1)/10,2) for i in range(len(values))],'mean_abs_rgb':values.tolist()},indent=2))
 if name=='video_v4':
  for s in range(10):
   sheet=Image.new('RGB',(1350,1016),'#252525');d=ImageDraw.Draw(sheet)
   for j in range(10):
    i=s*10+j
    if i==0: continue
    ar=np.clip(dif[i-1]*4,0,255).astype(np.uint8);x=j%5*270;y=j//5*508;sheet.paste(Image.fromarray(ar),(x,y+28));d.text((x+7,y+6),f'{57+i/10:.2f}s difference x4',fill='white')
   sheet.save(out/f'diff_{57+s}.jpg',quality=90)
(out/'metadata.json').write_text(json.dumps(meta,indent=2))
subprocess.run(['ffmpeg','-v','error','-ss','57','-i',str(base/'lemon_v4_final.mp4'),'-t','10','-vn','-c:a','pcm_s16le',str(out/'audio_57_67.wav')],check=True)
