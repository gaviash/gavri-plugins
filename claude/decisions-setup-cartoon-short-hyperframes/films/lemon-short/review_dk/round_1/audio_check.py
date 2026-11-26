import subprocess,json,re,concurrent.futures
from pathlib import Path
out=Path('/home/gavriel/claude-server/lemon-short/review_dk/round_1')
root=Path('/home/gavriel/claude-server/lemon-short/audio')
files={'final':Path('/home/gavriel/remotion-shorts/out/lemon/seq2/lemon_v4_final.mp4'),**{x:root/f'stem_{x}.wav' for x in ['voice','sfx','music']}}
def measure(item):
 name,p,a,b=item
 r=subprocess.run(['ffmpeg','-hide_banner','-ss',str(a),'-i',str(p),'-t',str(b-a),'-vn','-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True)
 m=re.search(r'\{\s*"input_i".*?\}',r.stderr,re.S)
 return (f'{name}_{a}_{b}',json.loads(m.group()) if m else r.stderr[-1000:])
jobs=[(n,p,a,b) for n,p in files.items() for a,b in [(57,67),(59.65,62.72),(62.72,65.08)]]
with concurrent.futures.ThreadPoolExecutor(3) as pool: results=dict(pool.map(measure,jobs))
(out/'audio_levels.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
