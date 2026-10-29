# cache-warm

Mod Claude Code fait maison. `/warm <durée>` garde le prompt cache de la conversation chaud pendant une pause, pour ne pas repayer toute la conversation au retour. Un compte à rebours s'affiche dans la barre de statut, et un toast annonce la fin.

| Commande | Effet |
| --- | --- |
| `/warm 3h` | garde le cache chaud 3h (`90m`, `1h30`, `1.5` en heures ; 24h au plus) |
| `/warm` | temps restant et nombre de pings |
| `/warm off` | arrête |

Fonctionnement : après une période d'inactivité un peu plus courte que le TTL du cache, le mod appelle `$.model.fork`, qui renvoie la dernière requête de la conversation suivie d'un court « ok ». Le cache est relu et son TTL repart, sans rien ajouter au transcript ni au contexte, et sans exécuter d'outil. Aucun ping pendant qu'un tour tourne ; le délai repart à chaque fin de tour.

Rythme : un ping toutes les 55 min avec le TTL d'1h (réglage automatique sur un abonnement Claude, ou `"promptCacheTtl": "1h"`), toutes les 4 min avec `"promptCacheTtl": "5m"` ou `CLAUDE_CODE_PROMPT_CACHE_TTL=5m`. Avec une clé API sans réglage, mettre `"promptCacheTtl": "5m"` : le mod suppose 1h quand rien n'est réglé.

Coût : chaque ping relit le cache (~0,1× le prix d'entrée) et quelques tokens de réponse. Avec le TTL de 5 min, garder le cache chaud plus de ~50 min coûte plus cher que de le laisser expirer et le réécrire au retour (1,25×) ; avec le TTL d'1h, 3h de garde font 3 pings.

Limite : un rechargement du mod arrête le `/warm` en cours.

## Installer

```bash
claude plugin marketplace add https://github.com/gaviash/gavri-plugins.git#claude
claude plugin install cache-warm@gavri-plugins --scope user
```

Dépôt privé : la machine doit déjà avoir un accès git à github.com (`gh auth login` puis `gh auth setup-git`).

## Vérifier

```bash
claude plugin validate plugins/cache-warm
claude plugin test plugins/cache-warm
```
