# handoff

Mod Claude Code fait maison. `/handoff [note]` ouvre un panneau qui suit trois étapes (conversation, contexte du projet, rédaction) et propose un bouton **Copier le handoff**. Le texte copié se colle tel quel dans une nouvelle session pour continuer la conversation sans tout relire ni redire ses préférences.

La note facultative cadre ou complète la consigne de rédaction et l'emporte sur elle en cas de conflit (contenu, sections, longueur), par exemple `/handoff ne garde que la partie wave` ou `/handoff 1000 mots, détaille les décisions`.

Le handoff contient : le projet, les règles et conventions, l'utilisateur (préférences, corrections), la conversation, ce qui a été essayé et décidé, les points d'attention. Il ne parle pas de git.

Économie de tokens : la conversation est condensée (résultats d'outils retirés, textes tronqués, ~30k tokens au plus) et rédigée par un appel `sonnet` séparé, avec `README.md`, `CLAUDE.md` et `AGENTS.md` du projet. Le modèle se change dans `hooks/register.tsx` (`MODEL`).

Limite : la copie dans le presse-papiers ne fonctionne que dans le terminal ; dans l'app desktop ou VS Code, le bouton affiche « Copie impossible ».

## Installer

```bash
claude plugin marketplace add https://github.com/gaviash/gavri-plugins.git#claude
claude plugin install handoff@gavri-plugins --scope user
```

Dépôt privé : la machine doit déjà avoir un accès git à github.com (`gh auth login` puis `gh auth setup-git`).

## Vérifier

```bash
claude plugin validate plugins/handoff
claude plugin test plugins/handoff
```
