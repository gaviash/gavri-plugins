import wave,numpy as np,sys
from scipy.signal import stft
def rd(p):
    w=wave.open(p);n=w.getnframes();sw=w.getsampwidth();ch=w.getnchannels();b=w.readframes(n)
    a=np.frombuffer(b,{2:np.int16,4:np.int32}[sw]).astype(float)/(2**(8*sw-1));return a.reshape(-1,ch).mean(1),w.getframerate()
NOTES='C C# D D# E F F# G G# A A# B'.split()
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);mi=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
for name,p in [('REF music','ref/stem_novocals.wav'),('OUR music','our_music16.wav')]:
    x,sr=rd(p);f,t,Z=stft(x,sr,nperseg=4096,noverlap=4096-512);M=np.abs(Z)
    flux=np.maximum(0,np.diff(np.log1p(M*100),axis=1)).sum(0);flux-=flux.mean()
    hop=512/sr;ac=np.correlate(flux,flux,'full')[len(flux)-1:]
    lo,hi=int(60/200/hop),int(60/50/hop);best=np.argsort(ac[lo:hi])[::-1][:1]+lo
    bpms=[60/(l*hop) for l in best]
    # top 3 distinct
    pk=[i for i in range(lo+1,hi-1) if ac[i]>ac[i-1] and ac[i]>ac[i+1]];pk=sorted(pk,key=lambda i:-ac[i])[:4]
    chroma=np.zeros(12)
    for i,fq in enumerate(f):
        if 80<fq<2000: chroma[int(round(12*np.log2(fq/261.63)))%12]+=(M[i]**2).sum()
    chroma/=chroma.sum()
    sc=[(np.corrcoef(np.roll(maj,k),chroma)[0,1],NOTES[k]+' maj') for k in range(12)]+[(np.corrcoef(np.roll(mi,k),chroma)[0,1],NOTES[k]+' min') for k in range(12)]
    sc.sort(reverse=True)
    P=(M**2).mean(1);tot=P.sum();bands=[(20,120),(120,400),(400,1500),(1500,5000),(5000,12000),(12000,22000)]
    centroid=(f*P).sum()/tot
    print(name,'tempo cand',[round(60/(i*hop)) for i in pk],'key',sc[:3],'centroid %.0f Hz'%centroid)
    print('  bandes %',{b:round(100*P[(f>=b[0])&(f<b[1])].sum()/tot,1) for b in bands})
    e=np.sqrt((M**2).sum(0));e5=[20*np.log10(e[int(i/hop):int((i+5)/hop)].mean()+1e-6) for i in range(0,int(len(x)/sr)-4,5)]
    print('  niveau par 5 s',' '.join('%.0f'%v for v in e5))
    # onset density
    th=flux.mean()+1.5*flux.std();on=((flux[1:-1]>th)&(flux[1:-1]>flux[:-2])&(flux[1:-1]>flux[2:])).sum();print('  attaques/s %.1f'%(on/(len(x)/sr)))
