> Modèle tiré du spot Au Bon Étudiant (décembre 2026). Remplacer le contexte, les chemins et les temps avant usage.

Tu choisis la musique de fond d'un spot publicitaire muet de 51 s (l'app étudiante « Au Bon Étudiant », style motion design de 1600.agency : poli, dynamique, agréable). Le porteur du projet veut une musique **chill, à volume bas**, sous des bruitages (souffles, clics, pops).

Écoute vraiment les 5 morceaux du dossier courant (fichiers m_*.audio, métadonnées meta_*.json). Pour les entendre, découpe-les en extraits avec ffmpeg et sors-les en base64 WAV dans le terminal, par exemple :
ffmpeg -v error -ss 0 -t 20 -i m_XXXX.audio -ac 1 -ar 22050 -f wav - | base64 -w0
Écoute chaque morceau sur toute sa longueur par tranches (n'utilise pas whisper ni d'analyse automatique pour juger : écoute).

Pour chaque morceau : ambiance, tempo approximatif (BPM), instruments, présence de voix (même un chœur ou un sample vocal : rédhibitoire), qualité de production, structure (intro, montées, cassures), et le meilleur passage de 52 s à utiliser (heure de début en secondes, en entrant sur une mesure forte, pas sur une intro molle), en notant les instants où il y a une cassure ou une relance musicale dans ce passage.

Puis choisis LE meilleur morceau pour ce spot et justifie en 3 phrases. Écris ta réponse en français dans ../choix_musique_astra.md. Ne modifie ni ne supprime aucun autre fichier.

Précision : en attendant ton avis, Claude a pris provisoirement « lounge act » (m_72872af1) à partir de 8 s, à volume bas (0,12 puis 0,2 après 13,6 s du film). Dis si tu confirmes ce choix et ce point d'entrée, ou lequel tu mets à la place et à partir de quelle seconde.
