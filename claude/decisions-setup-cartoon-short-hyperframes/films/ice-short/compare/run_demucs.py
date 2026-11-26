import sys,torch,wave,numpy as np
sys.path.insert(0,'/home/gavriel/ice-short/compare/demucs_lib')
from demucs.pretrained import get_model
from demucs.apply import apply_model
def rd(p):
    w=wave.open(p);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768.;return a.T,w.getframerate()
def wr(p,y,sr):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(y.T,-1,1)*32767).astype(np.int16).tobytes());w.close()
m=get_model('htdemucs');m.cpu().eval()
a,sr=rd('ref/ref.wav');x=torch.tensor(a,dtype=torch.float32)
ref=x.mean(0);x=(x-ref.mean())/ref.std()
torch.set_num_threads(4)
with torch.no_grad(): s=apply_model(m,x[None],device='cpu',shifts=0,overlap=0.25,progress=False)[0]
s=s*ref.std()+ref.mean()
for n,y in zip(m.sources,s): wr(f'ref/stem_{n}.wav',y.numpy(),sr)
v=s[m.sources.index('vocals')]
wr('ref/stem_novocals.wav',(s.sum(0)-v).numpy(),sr)
print('OK',m.sources)
