import subprocess,numpy as np,sys
from PIL import Image
W,H=270,480
def frames(p,fps):
    c=subprocess.Popen(['ffmpeg','-v','error','-i',p,'-vf',f'fps={fps},scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    while True:
        b=c.stdout.read(W*H*3)
        if len(b)<W*H*3:break
        yield np.frombuffer(b,np.uint8).reshape(H,W,3).astype(float)/255
for name,p in [('REF','ref/ref.mp4'),('OUR','../final.mp4')]:
    sat=[];val=[];con=[];edge=[];diff=[];still=0;prev=None;vig=[];hues=np.zeros(12);dark=[];bright=[]
    for f in frames(p,15):
        m=f.max(2);n=f.min(2);s=(m-n)/np.maximum(m,1e-3)
        sat.append(s.mean());val.append(m.mean());g=f@[.3,.59,.11];con.append(g.std())
        dark.append((g<.15).mean());bright.append((g>.9).mean())
        edge.append(np.abs(np.diff(g,axis=1)).mean())
        y,x=np.mgrid[:H,:W];r=np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))
        vig.append(g[r>1.15].mean()/g[r<.5].mean())
        if prev is not None:
            d=np.abs(g-prev).mean();diff.append(d)
        prev=g
    d=np.array(diff)
    print(name,'sat %.3f val %.3f contrast %.3f dark<15%% %.3f bright>90%% %.3f edge %.4f corner/centre %.3f'%tuple(np.mean(a) for a in (sat,val,con,dark,bright,edge,vig)))
    print('  motion mean %.4f median %.4f; frames quasi fixes(<0.0015) %.1f%%, faibles(<0.004) %.1f%%'%(d.mean(),np.median(d),(d<.0015).mean()*100,(d<.004).mean()*100))
    pm=[d[i:i+15].mean() for i in range(0,len(d),15)]
    print('  par s:',' '.join('%.0f'%(x*1000) for x in pm))
