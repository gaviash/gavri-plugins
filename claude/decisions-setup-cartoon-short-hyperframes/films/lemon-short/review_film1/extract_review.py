from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import hashlib,json
R=Path('/home/gavriel/claude-server/lemon-short/review_film1')
files=sorted((R/'frames').glob('f*.jpg')); n=len(files)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
starts=[0,109,217,291,324,394,456,546,628,681,750,795,835,907,966,1061,1116,1224,1337,1415,1512,1576,1629,1710,1791,1862]
def shot(f):return sum(s<=f for s in starts)
def sheets(seq,folder,cols=5,rows=4,w=270):
 h=round(w*1920/1080); cell=h+26
 for j in range(0,len(seq),cols*rows):
  part=seq[j:j+cols*rows]; out=Image.new('RGB',(cols*w,rows*cell),'#202028');d=ImageDraw.Draw(out)
  for k,f in enumerate(part):
   with Image.open(files[f]) as im:out.paste(im.resize((w,h)),((k%cols)*w,(k//cols)*cell))
   d.text(((k%cols)*w+4,(k//cols)*cell+h+3),f'f{f:04d} P{shot(f):02d} {f/30:.3f}s',font=font,fill='white')
  out.save(R/folder/f'{j//(cols*rows)+1:02d}.jpg',quality=91)
sheets(list(range(0,n,6)),'sheets_5fps')
sheets(list(range(675,n)),'sheets_30fps',cols=8,rows=4,w=240)
meta={'decoded_frames':n,'last_frame':n-1,'sha256':hashlib.sha256((R/'lemon_film_v1.mp4').read_bytes()).hexdigest(),'5fps':list(range(0,n,6)),'30fps_inclusive':[675,n-1],'shot_starts_supplied':starts}
(R/'extraction_manifest.json').write_text(json.dumps(meta,indent=2))
print(json.dumps({k:v for k,v in meta.items() if k!='5fps'}))
