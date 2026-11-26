#!/usr/bin/env python3
"""contact sheets: shots as columns, start/mid/end as rows. usage: sheets.py prefix out_prefix"""
import json, sys
from PIL import Image
pre, outp = sys.argv[1], sys.argv[2]
d = json.load(open('/home/gavriel/claude-server/fram-short/shots_frames.json'))
fr = [[a + 3, (a + b) // 2, b - 3] for a, b in zip(d['a'], d['b'])]
W, H = 180, 320
for s0 in range(0, len(fr), 7):
    grp = fr[s0:s0 + 7]
    S = Image.new('RGB', (W * len(grp), H * 3), 'black')
    for i, f3 in enumerate(grp):
        for j, f in enumerate(f3):
            try: S.paste(Image.open(f'{pre}{f}.jpg').resize((W, H)), (W * i, H * j))
            except Exception: pass
    S.save(f'{outp}{s0 // 7 + 1}.jpg')
