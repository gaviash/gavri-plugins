import subprocess,numpy as np
W,H=270,480
def frames(p):
    c=subprocess.Popen(['ffmpeg','-v','error','-i',p,'-vf',f'fps=10,scale={W}:{H},format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
    while True:
        b=c.stdout.read(W*H)
        if len(b)<W*H:break
        yield np.frombuffer(b,np.uint8).astype(float)/255
def shift(a,b):
    F=np.fft.fft2(a-a.mean())*np.conj(np.fft.fft2(b-b.mean()));R=np.fft.ifft2(F/(np.abs(F)+1e-6)).real
    y,x=np.unravel_index(R.argmax(),R.shape);return (x if x<W/2 else x-W),(y if y<H/2 else y-H)
for name,p in [('REF','ref/ref.mp4'),('OUR','../final.mp4')]:
    fs=list(frames(p));moving=0;tot=0;mag=[];flat=0;cuts=0
    for a,b in zip(fs,fs[1:]):
        d=np.abs(a-b).mean()
        if d>.06: cuts+=1;continue
        tot+=1
        # bords: décor seulement (haut 25%)
        # changement global résiduel
        mag.append(d);moving+= d>.004
    print(name,'part du temps où l\'image bouge vraiment (>0.4%%, 10 fps): %.0f%%'%(100*moving/tot),'coupes fortes',cuts)
