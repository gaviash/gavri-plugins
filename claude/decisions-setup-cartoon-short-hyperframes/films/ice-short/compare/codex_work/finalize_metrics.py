from extract import *
import csv,numpy as np
report=ROOT.parent/'codex_tech.md';s=report.read_text()
sets={name:[{k:float(v) for k,v in r.items() if v} for r in csv.DictReader((ROOT/name/'frame_metrics.csv').open())] for name in FILMS}
fmt=lambda v: f'{v:.4f}'.replace('.',',')
measures=[]
for name in FILMS:
 rows=sets[name]; clean=[r for r in rows if r.get('histChange',1)<.15 and r.get('MAD',1)<.06]
 stats={k:float(np.median([r[k] for r in clean])) for k in ['MAD','changedFraction']}
 stats.update({k:float(np.mean([r[k] for r in rows])) for k in ['Ymean','Sat','edgeMean','LaplacianVar']})
 measures.append(stats)
a,b=measures
block=f'''| Descripteur, même taille et masque | Notre film | Référence |
|---|---:|---:|
| Y′ moyen, échelle 0–1 | {fmt(a['Ymean'])} | {fmt(b['Ymean'])} |
| Saturation HSV moyenne | {fmt(a['Sat'])} | {fmt(b['Sat'])} |
| Contraste p95−p05 médian | 0,5980 | 0,6346 |
| Gradient Sobel moyen | {fmt(a['edgeMean'])} | {fmt(b['edgeMean'])} |
| Variance moyenne du Laplacien | {fmt(a['LaplacianVar'])} | {fmt(b['LaplacianVar'])} |
| Différence luma interimage médiane, hors grandes ruptures | {fmt(a['MAD'])} | {fmt(b['MAD'])} |
| Fraction médiane changeant de plus de 8/255 par image, même sélection | {100*a['changedFraction']:.2f} % | {100*b['changedFraction']:.2f} % |

Notre film est donc **plus clair en moyenne**, avec une saturation moyenne presque identique ; la référence a davantage de gradient moyen et un contraste interpercentile un peu plus grand. Notre Laplacien est légèrement plus élevé : ce résultat interdit de résumer l’écart à « notre image est moins nette ». Une forte arête de boîte peut faire monter ce chiffre plus que de nombreux détails doux.

Le filtre « hors grandes ruptures » conserve les paires avec distance d’histogramme RGB < 0,15 et MAD < 0,06. Les mesures de différence restent sensibles aux particules, au mouvement et à la compression. Elles ne donnent pas un nombre de gestes par seconde. Données complètes : [nos 2 038 images](codex_work/our/frame_metrics.csv), [les 1 995 images R](codex_work/ref/frame_metrics.csv).'''
s=s.replace('<!-- IMAGE_METRICS -->',block)
groups=json.loads((ROOT/'ref/candidate_groups.json').read_text())
# Manual inspection of every candidate triplet: calendar appearance, hard lighting change, flash aren't viewpoint cuts.
exclude={1353,1365,1449}; cuts=[g[0] for g in groups if g[0] not in exclude]
refs=[0]+cuts+[1995]
ours=[g['a_frame'] for g in json.loads((ROOT/'our/edl_shots.json').read_text())]+[1084,1177,1229,1837,2038];ours=sorted(set(ours))
def durs(bounds):
 d=np.diff(bounds)/30;return {'segments':len(d),'mean':float(d.mean()),'median':float(np.median(d)),'min':float(d.min()),'max':float(d.max())}
rd=durs(refs);od=durs(ours)
summary={'definition':'repérage de cadrages/lieux, comprend recadrages francs, exclut flash isolé et changement de lumière seul','our':{'boundaries_frames':ours,**od},'ref':{'boundaries_frames':refs,**rd,'excluded_candidate_frames':sorted(exclude)}}
(ROOT/'shot_comparison.json').write_text(json.dumps(summary,indent=2))
rows=['| R : début | Durée jusqu’à prochaine limite |','|---:|---:|']
for l,r in zip(refs,refs[1:]): rows.append(f'| {l/30:.3f} s (f{l}) | {(r-l)/30:.3f} s |')
block=f'''Dans R, le détecteur a proposé **38 groupes d’événements**, tous revus sur les triplets avant/après. Trois ne sont pas des coupes de cadrage : apparition du calendrier à 45,100, bascule d’éclairage à 45,500 et flash de trappe à 48,300. On retient **35 changements de cadrage/lieu repérés, soit 36 segments**. Le flash de 03,467 accompagne bien un changement de scène et compte une seule fois.

À définition opérationnelle proche, N donne **21 segments** en ajoutant ses quatre reprises internes aux 17 plages EDL : moyenne **{od['mean']:.2f} s**, médiane **{od['median']:.2f} s**, étendue **{od['min']:.2f}–{od['max']:.2f} s** ; R : moyenne **{rd['mean']:.2f} s**, médiane **{rd['median']:.2f} s**, étendue **{rd['min']:.2f}–{rd['max']:.2f} s**. C’est un relevé de coupes/recadrages identifiés, pas un comptage de chaque accent de zoom : la fin de R comporte encore un rapprochement bref vers 65,3 s, laissé à l’intérieur du dernier segment.

Les valeurs moyennes indiquent une **fréquence de renouvellement des cadrages environ 1,75 fois plus élevée dans R**. Elles ne prouvent pas qu’il faut raccourcir notre film ni qu’un fondu vaut automatiquement deux plans. [Bornes et statistiques](codex_work/shot_comparison.json), [planches de vérification](codex_work/ref/cuts/sheet_00.jpg).

<details><summary>Relevé des limites de R, en secondes et images de sortie</summary>

'''+ '\n'.join(rows)+ '\n\n</details>'
s=s.replace('<!-- CUT_METRICS -->',block)
s=s.replace('coupe à 48.800','coupe à 48.933').replace('coupe à 48,800','coupe à 48,933')
report.write_text(s)
# The extraction of reference native images completed before the session ended; write its manifest without rerunning.
(ROOT/'ref/moments.json').write_text(json.dumps({'motion':[.3,3.9,6.1,9.5,14.3,24,28.4,43.5,48.2,57.5,61.6,64.5],'native':[1,7,10.5,20.5,28.5,33,44.5,49.5,65]},indent=2))
print(json.dumps({'motion':measures,'shots':summary},indent=2))
