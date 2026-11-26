exec(open('/home/gavriel/claude-server/lemon-short/review_dk/round_1/extract.py').read().split('meta={}')[0])
for t in [59.8,60.1,60.3,60.7,63.0,63.2,65.0]:
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',str(base/'lemon_v4_final.mp4'),'-frames:v','1','-f','image2pipe','-vcodec','png','-'])
 (out/f'full_{t:.1f}.png').write_bytes(raw)
for start in [0,5]:
 for kind in ['diff','silent']:
  sh=Image.new('RGB',(1350,1340),'#222');d=ImageDraw.Draw(sh)
  a=np.load(out/'video_v4.npy');df=np.abs(np.diff(a.astype(float),axis=0))
  for n in range(50):
   i=start*10+n; ar=a[i] if kind=='silent' else np.clip(df[max(0,i-1)]*4,0,255).astype('uint8')
   im=Image.fromarray(ar).resize((135,240));x=n%10*135;y=n//10*268;sh.paste(im,(x,y+28));d.text((x+3,y+6),f'{57+i/10:.1f}',fill='white')
  sh.save(out/f'{kind}_overview_{start}.jpg',quality=92)
# previous version, shifted ending, actual matched semantic time
raw=subprocess.check_output(['ffmpeg','-v','error','-ss','59.65','-i',str(base/'lemon_v3_final.mp4'),'-t','4.3','-vf','fps=5,scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-'])
a=np.frombuffer(raw,dtype=np.uint8).reshape(-1,480,270,3);sh=Image.new('RGB',(1620,2032),'#222');d=ImageDraw.Draw(sh)
for i,ar in enumerate(a):
 x=i%6*270;y=i//6*508;sh.paste(Image.fromarray(ar),(x,y+28));d.text((x+5,y+6),f'V3 {59.65+i/5:.2f}',fill='white')
sh.save(out/'v3_ending.jpg',quality=92)
