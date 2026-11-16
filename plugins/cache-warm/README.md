# cache-warm

Mod Claude Code fait maison. `/warm <durée>` entretient le prompt cache de la conversation pendant une pause. La barre affiche le temps restant estimé du cache, le délai avant le prochain ping, le résultat du dernier, son ancienneté et la durée restante. Elle se rafraîchit toutes les 10 secondes ; un toast annonce la fin ou un arrêt sur erreur.

| Commande | Effet |
| --- | --- |
| `/warm 3h` | garde le cache chaud 3h (`90m`, `1h30`, `1.5` en heures ; 24h au plus) |
| `/warm` | prochain ping, dernier résultat et nombre de pings réussis ; conserve le bilan après un arrêt |
| `/warm off` | arrête |

Fonctionnement : le ping est prévu une minute avant l'échéance du cache. Le mod conserve une échéance commune dans `cache-warm.expiresAt`, qui survit au rechargement du mod dans la même session. À l'initialisation, il reprend `Cache.expiresAt` ou, si celui-ci est absent, le compteur existant de `session-band.cache`. Il suit ensuite chaque requête du fil principal qui confirme une lecture ou une écriture de cache. L'échéance est alors l'heure d'envoi de cette requête plus son TTL, en déduisant donc le temps de génération. Une activité sans accès au cache ne repousse rien. Au lancement, `/warm` reprend le temps restant existant, sans lui ajouter un TTL neuf : 40 minutes dans le bandeau donnent un ping dans 39 minutes.

Le mod appelle `$.model.fork`, qui renvoie la dernière requête de la conversation suivie d'un court « ok », sans rien ajouter au transcript ni au contexte, et sans exécuter d'outil. Un ping qui confirme une lecture ou une écriture rafraîchit l'échéance commune ; une erreur ne le fait pas. Aucun ping pendant le tour principal ou pendant un autre ping. Les sous-agents ne déplacent pas l'échéance du fil principal. Si l'échéance est inconnue, le statut affiche « en attente d’une mesure du cache » et aucun ping n'est envoyé. Une première requête confirmée débloque le minuteur. Un cache dont l'échéance connue est déjà passée peut être rafraîchi dès le prochain tick, sous réserve du quota.

Le bandeau `session-band` installé est adapté pour lire cette même échéance et le statut publié dans `cache-warm.status`. Il affiche le résultat du dernier ping et sa date, même avant le premier tour. Une modification du statut ou de l'échéance déclenche explicitement son rafraîchissement. Le correctif pour la version amont 0.2.0 et ses tests de rendu terminal et VS Code sont conservés dans [claude/patches/session-band-cache-warm.patch](../../claude/patches/session-band-cache-warm.patch). Une mise à jour amont peut écraser cette adaptation ; voir le [guide de réinstallation](../../claude/INSTALL.md).

Exemple de statut : `🔥 warm 0.1.4 · cache estimé 7m · ping dans 6m · dernier : ✅ cache relu (128000 tokens) à 14:32:07 (il y a 53m) · 1 OK · fin dans 2h05`.

Le résultat distingue `✅ cache relu` (avec le nombre de tokens réellement relus), `⚠ cache recréé` (avec le nombre de tokens écrits), une réponse dont le cache n'est pas confirmé, et un échec avec sa cause et son statut HTTP. Pendant la requête, il affiche `⏳ ping en cours`. Le résultat reste dans le bandeau et s'affiche aussi en toast pendant huit secondes. La preuve est la lecture de cache rapportée par la réponse du ping à l'heure indiquée ; le compte à rebours reste une estimation entre deux requêtes.

Dans VS Code, recharger la fenêtre avec **Developer: Reload Window**, puis lancer `/warm 3h` : la mention `warm 0.1.4` permet de vérifier que la nouvelle version est chargée. Le compteur natif de l'extension suit les réponses de la conversation principale et peut rester inchangé après un fork ; la confirmation du ping est affichée dans le bandeau du mod, directement dans VS Code. Si le bandeau a été fermé avec `×`, `/session_data` le réaffiche.

Quota : avant chaque ping, le mod lit les quotas connus de la session, sans appel au modèle. Si un quota est épuisé, il attend la dernière remise à zéro nécessaire, puis reprend dans la durée initialement demandée. Une réponse `rate_limit` ou HTTP 429 déclenche la même pause. Sans heure de remise à zéro exploitable, il s'arrête et invite à relancer `/warm` plus tard. Les erreurs permanentes d'authentification, de facturation ou de requête arrêtent aussi le mod ; une erreur temporaire reste visible et sera retentée au rythme habituel.

Marge : une minute avant expiration, soit environ toutes les 59 min pour un cache d'1h et toutes les 4 min pour un cache de 5 min en l'absence d'autres requêtes. Le TTL de secours suit `CLAUDE_CODE_PROMPT_CACHE_TTL`, puis `promptCacheTtl`, puis suppose 1h sur abonnement Claude. Avec une clé API sans réglage, mettre `"promptCacheTtl": "5m"`. Après une erreur temporaire ou une réponse sans cache confirmé, les essais sont espacés de ce même intervalle pour éviter une boucle de pings sur une échéance déjà passée.

Coût : chaque ping relit le cache (~0,1× le prix d'entrée) et quelques tokens de réponse. Avec le TTL de 5 min, garder le cache chaud plus de ~50 min coûte plus cher que de le laisser expirer et le réécrire au retour (1,25×) ; avec le TTL d'1h, 3h de garde font 3 pings.

Limites : le temps restant est une estimation locale, pas une garantie du serveur ; `Cache.expiresAt` peut être absent. Les quotas sont ceux du dernier retour API, donc une limite non encore remontée peut laisser passer un ping sur l'usage supplémentaire payant s'il est activé. Un rechargement du mod arrête le `/warm` en cours. `/warm off` empêche les prochains pings et ignore un résultat tardif ; une requête déjà envoyée peut finir et être facturée.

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
