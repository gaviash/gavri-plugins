# usage: splice.py <take> -> dk/<take>/voice_ins.wav (voix finale + nouvelle ligne), affiche le point de coupe et la durée ajoutée
import sys, wave, numpy as np
def rd(p):
    w=wave.open(p); sr=w.getframerate(); assert w.getnchannels()==1 and w.getsampwidth()==2
    return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32), sr
v,sr=rd('voice/voice.wav'); l,sr2=rd(f'dk/{sys.argv[1]}/voice.wav'); assert sr==sr2
# coupe dans le silence entre "off-key!" (fin 59.392) et "So" (59.772) : fenêtre de 20 ms la plus calme
a,b,win=int(59.45*sr),int(59.72*sr),int(.02*sr)
e=[np.abs(v[i:i+win]).mean() for i in range(a,b-win,win//4)]
cut=a+int(np.argmin(e))*(win//4)+win//2
# retire le silence de tête/queue de la ligne, garde 30 ms
env=np.convolve(np.abs(l),np.ones(win)/win,'same'); on=np.where(env>env.max()*0.04)[0]
pad=int(.03*sr); l=l[max(0,on[0]-pad):on[-1]+pad]
pre,post=np.zeros(int(.18*sr)),np.zeros(int(.12*sr))
ins=np.concatenate([pre,l,post]); out=np.concatenate([v[:cut],ins,v[cut:]])
o=wave.open(f'dk/{sys.argv[1]}/voice_ins.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
o.writeframes(np.clip(out,-32768,32767).astype(np.int16).tobytes())
print(f'cut={cut/sr:.3f} added={len(ins)/sr:.3f} line={len(l)/sr:.3f}')
