#!/usr/bin/env python3
"""contact sheet with shot/frame labels: sheet.py out.jpg prefix cols frame,frame,... """
import sys
from PIL import Image, ImageDraw
out,prefix,cols,fr=sys.argv[1],sys.argv[2],int(sys.argv[3]),[int(x) for x in sys.argv[4].split(',')]
W=216;H=384;rows=(len(fr)+cols-1)//cols
S=Image.new('RGB',(cols*W,rows*H),'#222')
d=ImageDraw.Draw(S)
for i,f in enumerate(fr):
    im=Image.open(f'{prefix}{f}.jpg').convert('RGB').resize((W,H))
    S.paste(im,((i%cols)*W,(i//cols)*H))
    d.rectangle([(i%cols)*W,(i//cols)*H,(i%cols)*W+60,(i//cols)*H+14],fill='#000')
    d.text(((i%cols)*W+2,(i//cols)*H+1),str(f),fill='#fff')
S.save(out,quality=85)
