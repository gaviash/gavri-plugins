#!/bin/bash
# usage: crop.sh tag f1,f2.. x0,y0,x1,y1 (fractions of the frame) : full-res stills, cropped, side by side
cd ~/remotion-shorts; export REMOTION_TMP=~/remotion-tmp COMP=${COMP:-MarathonStyle}; T=$1; D=out/style/st/$T; mkdir -p $D; rm -f $D/m_*.jpg
node scripts/bridge-stills.mjs $D/m_ $2 1 2>&1 | grep -E 'rror' | head -3 | cut -c1-200
~/.local/share/cartoon-short-venv/bin/python - "$D" "$2" "$3" <<'P'
import sys
from PIL import Image,ImageDraw
d,fs,box=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],[float(x) for x in sys.argv[3].split(',')]
ims=[]
for f in fs:
    im=Image.open(f'{d}/m_{f}.jpg');W,H=im.size;c=im.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)));c.thumbnail((600,600));g=ImageDraw.Draw(c);g.rectangle([0,0,80,14],fill='#000');g.text((2,1),f'{f}',fill='#ff0');ims.append(c)
I=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)));x=0
for i in ims: I.paste(i,(x,0));x+=i.width
I.save(d+'.jpg',quality=88)
P
echo $D.jpg
