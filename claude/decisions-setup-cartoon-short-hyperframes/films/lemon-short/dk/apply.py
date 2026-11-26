# applique la prise C : voix, words.json, words_subs.json, lines.json (sauvegardes dans dk/backup_v3)
import json, wave, numpy as np, shutil
sr=wave.open('dk/C/voice.wav').getframerate()
l=np.frombuffer(wave.open('dk/C/voice.wav').readframes(10**8),np.int16).astype(np.float32)
win=int(.02*sr); env=np.convolve(np.abs(l),np.ones(win)/win,'same'); on=np.where(env>env.max()*0.04)[0]
lead=max(0,on[0]-int(.03*sr))/sr
CUT,ADD=59.460,2.944; off=CUT+0.18-lead
shutil.copy('dk/C/voice_ins.wav','voice/voice.wav')
nw=json.load(open('dk/C/words.json'))
for fn,low in (('voice/words.json',False),('voice/words_subs.json',True)):
    w=json.load(open(f'dk/backup_v3/{fn.split("/")[1]}'))
    new=[{'w':(x['w'].replace('NAME','name') if low else x['w']),'s':round(x['s']+off,3),'e':round(x['e']+off,3)} for x in nw]
    out=[x for x in w if x['s']<CUT]+new+[{**x,'s':round(x['s']+ADD,3),'e':round(x['e']+ADD,3)} for x in w if x['s']>=CUT]
    json.dump(out,open(fn,'w'),indent=0); print(fn,len(out),new[0],new[-1])
L=json.load(open('dk/backup_v3/lines.json')); cl=json.load(open('dk/C/lines.json'))[0]
i=[k for k,x in enumerate(L) if x['start']>CUT][0]
for x in L[i:]: x['start']=round(x['start']+ADD,3)
L.insert(i,{**cl,'start':round(CUT+0.18,3)}); json.dump(L,open('voice/lines.json','w'),indent=0)
print('lead',lead,'off',off)
