import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionMessage } from 'claude-code'

import type { Job } from '../types'

const PANE = 'handoff'
// Un modèle léger hors contexte : il lit un résumé de la conversation au lieu de tout l'historique.
const MODEL = 'sonnet'
const LIMIT = 120_000
// Marge au-dessus des 650 mots demandés : c'est la consigne qui borne la longueur, pas cette limite.
const MAX_TOKENS = 8000
const STEPS = ['Lecture de la conversation', 'Contexte du projet', `Rédaction (${MODEL})`]
const job = atom({ plugin: 'handoff', key: 'job' } as const, null, { shape: 'job-2' })
const DOCS = ['README.md', 'CLAUDE.md', 'AGENTS.md']

// La nouvelle session lit déjà le repo et ses docs : le handoff ne porte que ce qu'elle ne peut pas retrouver.
const RULES = `Tu écris le prompt de reprise qu'une nouvelle session Claude Code reçoit pour continuer la conversation actuelle.
Cette session a déjà accès au repo et lit README.md, CLAUDE.md et AGENTS.md : ne décris pas le projet et ne recopie pas ces fichiers.
Garde uniquement ce qui changerait son travail. Pas d'historique pas à pas, pas de détails mineurs, pas de chiffres de mesure, pas de nombre de tests.
Réponds UNIQUEMENT par le document Markdown, 650 mots maximum, en puces courtes d'une ligne, en omettant une section vide :
# Contexte : <titre>
## Règles et conventions (seulement celles fixées pendant la conversation, absentes des fichiers du repo)
## L'utilisateur (langue, façon de travailler, ce qu'il a corrigé ou refusé ; 3 à 5 puces)
## La conversation (l'objectif, les changements importants en une ligne chacun, et en dernier la dernière étape faite)
## Ce qu'on a essayé et décidé (seulement les choix qui engagent la suite, avec leur raison en quelques mots)
## Points d'attention (pièges, limites connues, et ce qui reste incertain à vérifier dans le code)
Ne décris pas l'état git (branche, commits, modifications non committées) : la session le lit elle-même. Garde en revanche les conventions de commit et ce que l'utilisateur a interdit.
Sois factuel, n'invente rien, ne te contredis pas, écris dans la langue de la conversation.`

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s)

const brief = (input: Record<string, unknown>) => {
  const v = input.file_path ?? input.command ?? input.pattern ?? input.url ?? input.description ?? input.prompt
  return typeof v === 'string' ? cut(v.replace(/\s+/g, ' '), 160) : ''
}

// Résultats d'outils retirés, textes tronqués : c'est là que se fait l'économie de tokens.
export const condense = (messages: readonly SessionMessage[]) => {
  const lines = messages.flatMap(m => {
    if (m.role === 'user') {
      return m.text.trim() ? [`USER: ${cut(m.text.trim(), 3000)}`] : []
    }
    return [
      ...(m.text.trim() ? [`CLAUDE: ${cut(m.text.trim(), 1500)}`] : []),
      ...m.toolUses.map(u => `  -> ${u.tool} ${brief(u.input)}${u.isError ? ' [ERREUR]' : ''}`),
    ]
  })
  const all = lines.join('\n')
  if (all.length <= LIMIT) return all
  const first = lines.find(l => l.startsWith('USER: ')) ?? ''
  return `${first}\n[… début de conversation omis …]\n${all.slice(-(LIMIT - first.length))}`
}

async function run($: EngineInterface, note: string) {
  const step = (n: number) => update($, job, j => (j ? { ...j, step: n } : j))
  try {
    const transcript = condense(await $.session.messages())

    await step(1)
    // Les docs du repo décrivent le projet à moindre coût que la relecture du code.
    const root = await $.session.root()
    const entries = await $.fs.list(root).catch(() => [])
    const docs = await Promise.all(
      DOCS.map(async name => {
        const text = await $.fs.read(`${root}/${name}`).catch(() => '')
        return text.trim() ? `--- ${name} ---\n${cut(text.trim(), 6000)}` : ''
      }),
    )
    const listing = entries.filter(f => f.name !== '.git').map(f => (f.kind === 'dir' ? `${f.name}/` : f.name))
    const project = [`Racine : ${listing.join(', ')}`, ...docs.filter(Boolean)].join('\n\n')

    await step(2)
    const r = await $.model.complete({
      model: MODEL,
      // Dans le system, après RULES : la note cadre ou complète la consigne, et l'emporte en cas de conflit.
      system: note
        ? `${RULES}\n\nCONSIGNE DE L'UTILISATEUR, prioritaire sur les règles ci-dessus (contenu, sections, longueur) en cas de conflit, à appliquer en complément sinon :\n${note}`
        : RULES,
      prompt: `PROJET\n${project}\n\nCONVERSATION (condensée)\n${transcript}`,
      maxTokens: MAX_TOKENS,
      // La réflexion compte dans maxTokens ; un résumé n'en a pas besoin.
      effort: 'low',
      timeoutMs: 300_000,
    })
    if (!r.isAnswered) throw new Error(`modèle sans réponse (${r.reason})`)

    const resume = r.text.trim()
    const output = r.usage.output_tokens
    const tokens = r.usage.input_tokens + output
    // L'API ne donne pas de raison d'arrêt : atteindre la limite veut dire un texte coupé, qu'on montre quand même.
    const truncated = output >= MAX_TOKENS
    await update($, job, (): Job => ({ step: 3, status: 'done', resume, tokens, output, truncated }))
    $.ui.toast(truncated ? 'Handoff tronqué : vérifie la fin avant de copier.' : 'Handoff prêt à copier.')
  } catch (err) {
    await update($, job, (j): Job => ({ step: j?.step ?? 0, status: 'error', error: String(err) }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'handoff',
      description: 'Écrit un handoff de la session et donne le prompt pour reprendre ailleurs',
      argumentHint: '[note]',
    })
    return next(e)
  })

  on('command.run', { command: 'handoff' }, async ($, e) => {
    await $.ui.open({ id: PANE, title: 'Handoff' })
    if ((await read($, job))?.status === 'running') return { text: 'Handoff déjà en cours.' }
    await update($, job, (): Job => ({ step: 0, status: 'running' }))
    // Hors du dispatch de la commande, pour que la rédaction ne soit pas liée à son budget.
    // Un $.command.run sans args arrive avec args absent, pas "".
    const note = (e.args ?? '').trim()
    $.clock.after(0, () => void run($, note))
    return { text: 'Handoff lancé (panneau à droite).' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const j = await read($, job)
    if (!j) return <Text dimColor>Tape /handoff pour lancer.</Text>
    const copy = (text: string) => async () => {
      const c = await $.ui.copy({ text, surface: e.surface })
      $.ui.toast(c.isCopied ? 'Copié.' : `Copie impossible (${c.reason}).`)
    }
    const close = () => $.ui.close({ id: PANE })

    return (
      <Box flexDirection="column">
        {STEPS.map((label, i) => {
          const mark = i < j.step || j.status === 'done' ? '✔' : i === j.step ? (j.status === 'error' ? '✘' : '…') : '·'
          return <Text dimColor={i > j.step && j.status !== 'done'}>{mark} {label}</Text>
        })}
        {j.status === 'error' && <Text color="red">{j.error}</Text>}
        {j.status === 'done' && j.resume && (
          <Box flexDirection="column" marginTop={1}>
            <Text dimColor>{j.resume.length} caractères · {j.tokens} tokens · {j.output} en sortie</Text>
            {j.truncated && <Text color="warning">Tronqué à {MAX_TOKENS} tokens : la fin manque.</Text>}
            <Text>Handoff prêt à coller dans une autre session.</Text>
            <Box marginTop={1}>
              <Button key="prompt" label="Copier le handoff" variant="primary" onPress={copy(j.resume)} />
              <Button key="close" label="Fermer" role="dismiss" onPress={close} />
            </Box>
          </Box>
        )}
        {j.status === 'error' && <Button key="close" label="Fermer" role="dismiss" onPress={close} />}
      </Box>
    )
  })
}
