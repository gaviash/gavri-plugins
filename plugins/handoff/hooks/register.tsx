import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionMessage } from 'claude-code'

import type { Job } from '../types'

const PANE = 'handoff'
// Un modèle léger hors contexte : il lit un résumé de la conversation au lieu de tout l'historique.
const MODEL = 'sonnet'
const LIMIT = 120_000
const STEPS = ['Lecture de la conversation', 'Contexte du projet', `Rédaction (${MODEL})`]
const job = atom({ plugin: 'handoff', key: 'job' } as const, null, { shape: 'job-2' })
const DOCS = ['README.md', 'CLAUDE.md', 'AGENTS.md']

// La nouvelle session lit déjà le repo et ses docs : le handoff ne porte que ce qu'elle ne peut pas retrouver.
const RULES = `Tu écris le prompt de reprise qu'une nouvelle session Claude Code reçoit pour continuer la conversation actuelle,comme un AGENTS.md propre à cette conversation.
Le but : que la nouvelle session comprenne le projet et l'utilisateur sans rien relire ni rien redemander.
Garde uniquement ce qui changerait son travail : les changements importants, les décisions et leur raison, ce que l'utilisateur a corrigé ou refusé, la suite.
Pas d'historique pas à pas, pas de liste de toutes les actions, pas de détails mineurs ni de tentatives sans conséquence.
Réponds UNIQUEMENT par le document Markdown, pas torp long, en puces courtes, en omettant une section vide :
# Contexte : <titre>
## Le projet (ce qu'est le repo, à quoi il sert, stack, organisation des dossiers importants)
## Règles et conventions (celles du projet et celles fixées pendant la conversation)
## L'utilisateur (langue, préférences, façon de travailler, ce qu'il a corrigé ou refusé)
## La conversation (ce qu'on cherchait à faire, ce qui a été fait, où on en est)
## Ce qu'on a essayé et décidé (chaque tentative gardée ou abandonnée, et pourquoi)
## Points d'attention (pièges, limites connues, choses à ne pas refaire)
Ne parle pas de git : ni commits, ni modifications non committées, ni fichiers non suivis.
Sois factuel et dense , n'invente rien, écris dans la langue de la conversation.`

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
      system: RULES,
      prompt: `${note ? `Note de l'utilisateur : ${note}\n\n` : ''}PROJET\n${project}\n\nCONVERSATION (condensée)\n${transcript}`,
      maxTokens: 2000,
      timeoutMs: 300_000,
    })
    if (!r.isAnswered) throw new Error(`modèle sans réponse (${r.reason})`)

    const resume = `${r.text.trim()}\n\nReprends le travail là où il s'est arrêté.`
    const tokens = r.usage.input_tokens + r.usage.output_tokens
    await update($, job, (): Job => ({ step: 3, status: 'done', resume, tokens }))
    $.ui.toast('Handoff prêt à copier.')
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
    $.clock.after(0, () => void run($, e.args.trim()))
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
            <Text dimColor>{j.resume.length} caractères · {j.tokens} tokens</Text>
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
