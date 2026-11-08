#!/bin/bash
# usage: st.sh tag f1,f2,... [cols] : renders stills at half res and tiles them with frame/time labels -> out/style/st/<tag>.jpg
cd ~/remotion-shorts; export REMOTION_TMP=~/remotion-tmp COMP=${COMP:-MarathonStyle}; T=$1; C=${3:-6}; D=out/style/st/$T; mkdir -p $D; rm -f $D/m_*.jpg
node scripts/bridge-stills.mjs $D/m_ $2 0.5 2>&1 | grep -E 'rror' | head -5 | cut -c1-300
~/.local/share/cartoon-short-venv/bin/python - "$D" "$2" "$C" <<'P'
import sys
from PIL import Image,ImageDraw
d,fs,c=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],int(sys.argv[3]);W,H=270,480
r=(len(fs)+c-1)//c;I=Image.new('RGB',(c*W,r*H));g=ImageDraw.Draw(I)
for k,f in enumerate(fs):
    im=Image.open(f'{d}/m_{f}.jpg').resize((W,H));x,y=(k%c)*W,(k//c)*H;I.paste(im,(x,y));g.rectangle([x,y,x+90,y+12],fill='#000');g.text((x+2,y),f'{f} {f/30:.2f}s',fill='#ff0')
I.save(d+'.jpg',quality=88)
P
echo $D.jpg
