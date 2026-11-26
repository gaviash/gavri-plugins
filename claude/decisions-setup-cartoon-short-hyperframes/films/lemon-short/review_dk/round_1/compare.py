from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,numpy as np
out=Path('/home/gavriel/claude-server/lemon-short/review_dk/round_1');base=Path('/home/gavriel/remotion-shorts/out/lemon/seq2')
sh=Image.new('RGB',(1080,1016),'#222');d=ImageDraw.Draw(sh)
for i,f in enumerate([1881,1891,1908,1970]):
 imgs=[]
 for v,fr in [('v3',f-92),('v4',f)]:
  raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(fr/30),'-i',str(base/f'lemon_{v}_final.mp4'),'-frames:v','1','-vf','scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-']);imgs.append(np.frombuffer(raw,dtype='uint8').reshape(480,270,3))
 ar=np.clip(abs(imgs[0].astype(float)-imgs[1].astype(float))*4,0,255).astype('uint8');x=i%2*540;y=i//2*508
 sh.paste(Image.fromarray(imgs[1]),(x,y+28));sh.paste(Image.fromarray(ar),(x+270,y+28));d.text((x+5,y+6),f'V4 {f/30:.3f}s | abs(V4-V3 shifted 92f) x4',fill='white')
sh.save(out/'v3_v4_difference.jpg',quality=93)
