import torch,numpy as np,subprocess
from transformers import ASTFeatureExtractor,ASTForAudioClassification
n='MIT/ast-finetuned-audioset-10-10-0.4593';fe=ASTFeatureExtractor.from_pretrained(n);m=ASTForAudioClassification.from_pretrained(n).eval()
L=m.config.id2label
inst=[k for k,v in L.items() if any(w in v.lower() for w in ['pizz','clarinet','bassoon','tuba','violin','string','ukulele','banjo','marimba','glock','xylo','vibra','flute','accordion','piano','brass','trumpet','trombone','drum','percuss','snare','bass','guitar','harp','orchestra','wood block','tambourine','whistl','saxophone','jazz','swing','ragtime','march','ska','happy','funny','tender','exciting','video game','children','soundtrack','background','pop music','electronic'])]
b=subprocess.run(['ffmpeg','-v','error','-i','ref/stem_novocals.wav','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(b,np.int16)/32768.
agg=np.zeros(m.config.num_labels)
for s in range(0,len(x)-16000*5,16000*6):
    i=fe(x[s:s+96000],sampling_rate=16000,return_tensors='pt')
    with torch.no_grad(): p=torch.sigmoid(m(**i).logits)[0].numpy()
    agg+=p;t=np.argsort(p)[::-1][:6];print(s//16000,[(L[int(k)],round(float(p[k]),2)) for k in t])
agg/= (len(x)//96000);print('INST',sorted([(L[k],round(float(agg[k]),3)) for k in inst],key=lambda a:-a[1])[:20])
