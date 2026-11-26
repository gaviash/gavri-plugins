from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
R=Path(__file__).resolve().parent
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
reps=[54,198,264,306,356,414,516,600,654,731,768,812,866,952,1022,1104,1183,1320,1370,1488,1554,1604,1686,1750,1820,1883]
out=Image.new('RGB',(7*270,4*506),'#202028');d=ImageDraw.Draw(out)
for i,f in enumerate(reps):
 with Image.open(R/'frames'/f'f{f:04d}.jpg') as im:out.paste(im.resize((270,480)),((i%7)*270,(i//7)*506))
 d.text(((i%7)*270+4,(i//7)*506+483),f'P{i+1:02d} f{f}',font=font,fill='white')
out.save(R/'evidence'/'phone_26_plans.jpg',quality=94)
crops={666:(350,240,950,850),952:(150,850,800,1400),1465:(0,500,850,1300),1518:(200,450,850,1150),1598:(240,450,1000,1200),1686:(400,900,1080,1800),1718:(0,600,700,1400)}
for f,box in crops.items():
 with Image.open(R/'frames'/f'f{f:04d}.jpg') as im:im.crop(box).save(R/'evidence'/f'crop_f{f}.png')
(R/'evidence'/'crops.json').write_text(json.dumps(crops,indent=2))
print('26 phone stills; 7 native-resolution crops')
