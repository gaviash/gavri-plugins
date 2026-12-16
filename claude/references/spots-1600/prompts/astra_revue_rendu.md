> Modèle tiré du spot Au Bon Étudiant (décembre 2026). Remplacer le contexte, les chemins et les temps avant usage.

Tu regardes ET écoutes le premier rendu d'un spot publicitaire de 51 s : film/renders/spot_ABE_v1_16x9.mp4 (app étudiante « Au Bon Étudiant », style motion design de 1600.agency ; le script est SCRIPT_draft_v3.md, la veille VEILLE_1600.md). Pas de voix off : musique de fond chill volontairement basse + bruitages (souffles, clics, pops, papier, ciseaux, tampon). La liste des bruitages et leurs volumes est dans film/assets/audio/cues.py.

Regarde le film toi-même par images (au moins 6 images/s, plus dense sur les transitions) et écoute la bande son par extraits en WAV base64 dans le terminal (ffmpeg -v error -ss <s> -t 10 -i film/renders/spot_ABE_v1_16x9.mp4 -vn -ac 1 -ar 22050 -f wav - | base64 -w0), sur toute la durée. Pas de whisper ni d'analyse automatique pour juger le son : écoute.

Dis-moi, en français, de façon concrète et horodatée :
1. Le son : la musique est-elle agréable et assez basse ? Les bruitages sont-ils bien calés sur l'image, de bon goût, assez variés, trop nombreux ou trop forts par endroits ? Y a-t-il des sons désagréables, synthétiques ou qui sonnent faux ? Équilibre général.
2. L'image : ce qu'un spectateur comprend en muet à vitesse réelle, les moments confus, le rythme, le poli par rapport à 1600.agency.
3. Tes 5 corrections les plus utiles, classées.

Écris ta réponse dans reviews/review_astra_rendu_v1.md. Ne modifie aucun autre fichier.
