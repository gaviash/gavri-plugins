from pathlib import Path
from PIL import Image
import re,json,csv
ROOT=Path('/home/gavriel/ice-short/compare');WORK=ROOT/'codex_work';report=ROOT/'codex_tech.md';s=report.read_text()
assert len(s.split())>9000
assert '<!--' not in s,'unfilled marker'
links=re.findall(r'\]\(([^)]+)\)',s)
for link in links:
 if link.startswith('http'): continue
 assert (ROOT/link).exists(),link
for name,nsec,nseq,nframes in [('our',68,10,2038),('ref',67,12,1995)]:
 p=WORK/name
 assert len(list(p.glob('s_*.jpg')))==nsec
 assert len(list(p.glob('exact_*.png')))==nsec
 assert len(list((p/'motion').glob('m_*.jpg')))==30*nseq
 assert len(list((p/'motion').glob('seq_*.jpg')))==nseq
 ns=sorted((p/'native').glob('n_*.png'));assert len(ns)==9
 for f in ns: assert Image.open(f).size==((1080,1920) if name=='our' else (1440,2560))
 assert len(list(csv.DictReader((p/'frame_metrics.csv').open())))==nframes
 assert len(json.loads((p/'moments.json').read_text())['motion'])==nseq
summary=json.loads((WORK/'shot_comparison.json').read_text())
assert summary['our']['segments']==21 and summary['ref']['segments']==36
ids=re.findall(r'^\| ([A-Z]+\d+) —',s,re.M)
assert len(ids)==len(set(ids)), 'duplicate finding id'
assert len(ids)>=80,len(ids)
assert len(re.findall(r'^\| \*\*\d+\*\*',s,re.M))==10
# Verify complete constant-cadence PTS list for the source used by every ref sequence.
pts=[float(line.split(',')[0]) for line in (WORK/'ref/pts.csv').read_text().splitlines() if line.strip()]
assert len(pts)==1995,len(pts)
assert max(abs(t-i/30) for i,t in enumerate(pts))<1e-5
print(json.dumps({'report':str(report),'words':len(s.split()),'findings':len(ids),'local_links_verified':sum(not l.startswith('http') for l in links),'our':{'seconds':68,'consecutive_frames':300,'native':9},'ref':{'seconds':67,'consecutive_frames':360,'native':9},'pts_constant_30fps_verified':True},indent=2))
