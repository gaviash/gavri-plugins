from pathlib import Path
import subprocess,json
from PIL import Image,ImageDraw,ImageFont
ROOT=Path('/home/gavriel/ice-short/compare/codex_work')
FF='/home/linuxbrew/.linuxbrew/bin/ffmpeg'; FP='/home/linuxbrew/.linuxbrew/bin/ffprobe'
FILMS={'our':'/home/gavriel/ice-short/final.mp4','ref':'/home/gavriel/ice-short/compare/ref/ref.mp4'}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
def sheet(files,out,labels,cols=6,w=240):
 h=round(w*16/9); canvas=Image.new('RGB',(cols*w,((len(files)+cols-1)//cols)*(h+28)), '#222222'); d=ImageDraw.Draw(canvas)
 for i,(f,label) in enumerate(zip(files,labels)):
  im=Image.open(f).convert('RGB').resize((w,h),Image.Resampling.LANCZOS); x=(i%cols)*w;y=(i//cols)*(h+28);canvas.paste(im,(x,y));d.text((x+4,y+h+3),label,font=font,fill='white')
 canvas.save(out)
if __name__=='__main__':
 for name,src in FILMS.items():
  dest=ROOT/name;dest.mkdir(exist_ok=True)
  probe=subprocess.check_output([FP,'-v','quiet','-show_format','-show_streams','-of','json',src]);(dest/'probe.json').write_bytes(probe)
  subprocess.run([FF,'-hide_banner','-loglevel','error','-threads','2','-i',src,'-vf','fps=1:start_time=0,scale=540:960','-q:v','2','-start_number','0',str(dest/'s_%03d.jpg')],check=True)
  files=sorted(dest.glob('s_*.jpg'))
  for k in range(0,len(files),12): sheet(files[k:k+12],dest/f'sheet_{k//12:02d}.jpg',[f'{name} {int(f.stem[2:]):02d}:00' for f in files[k:k+12]])
  subprocess.run([FF,'-hide_banner','-loglevel','error','-i',src,'-vn','-acodec','pcm_s16le',str(dest/'audio.wav')],check=True)
  print(name,len(files),flush=True)
