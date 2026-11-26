from pathlib import Path
import subprocess,numpy as np,json
from PIL import Image,ImageDraw
out=Path('/home/gavriel/claude-server/lemon-short/review_dk/round_1');p='/home/gavriel/remotion-shorts/out/lemon/seq2/lemon_v4_final.mp4'
for name,a,b in [('lift',59.7,60.5),('stamp',62,62.3),('flash',62.9,63.15),('join',62.45,62.85)]:
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(a),'-i',p,'-t',str(b-a),'-vf','scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-']);fr=np.frombuffer(raw,dtype=np.uint8).reshape(-1,480,270,3)
 sh=Image.new('RGB',(1620,508*((len(fr)+5)//6)),'#222');d=ImageDraw.Draw(sh)
 for i,ar in enumerate(fr):
  x=i%6*270;y=i//6*508;sh.paste(Image.fromarray(ar),(x,y+28));d.text((x+5,y+6),f'{a+i/30:.3f}s  f{round(a*30)+i}',fill='white')
 sh.save(out/f'event_{name}.jpg',quality=92)
subprocess.run(['ffmpeg','-v','error','-ss','57','-i',p,'-t','10','-c:v','libx264','-crf','18','-c:a','pcm_s16le',str(out/'span_57_67.mkv')],check=True)
