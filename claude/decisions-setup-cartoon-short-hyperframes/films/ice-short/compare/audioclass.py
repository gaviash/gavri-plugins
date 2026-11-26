import torch,wave,numpy as np
from transformers import ASTFeatureExtractor,ASTForAudioClassification
n='MIT/ast-finetuned-audioset-10-10-0.4593';fe=ASTFeatureExtractor.from_pretrained(n);m=ASTForAudioClassification.from_pretrained(n).eval()
import subprocess
def load(p):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.int16)/32768.
from collections import Counter
for name,p in [('REF','ref/stem_novocals.wav'),('OUR','../audio/stem_music.wav')]:
    x=load(p);agg=np.zeros(m.config.num_labels);c=0
    for s in range(0,len(x)-16000*5,16000*10):
        i=fe(x[s:s+160000],sampling_rate=16000,return_tensors='pt')
        with torch.no_grad(): p_=torch.sigmoid(m(**i).logits)[0].numpy()
        agg+=p_;c+=1
    agg/=c;top=np.argsort(agg)[::-1][:18];print(name,[(m.config.id2label[int(k)],round(float(agg[k]),2)) for k in top])
