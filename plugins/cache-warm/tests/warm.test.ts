import type { Register, SessionRateLimit } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { formatDuration, parseDuration } from '../hooks/duration'

test('les durées se lisent', async () => {
  expect(parseDuration('3h')).toBe(3 * 3600_000)
  expect(parseDuration('90m')).toBe(90 * 60_000)
  expect(parseDuration('1h30')).toBe(90 * 60_000)
  expect(parseDuration('1,5')).toBe(90 * 60_000)
  expect(parseDuration('25h')).toBe(undefined)
  expect(parseDuration('0')).toBe(undefined)
  expect(parseDuration('abc')).toBe(undefined)
  expect(formatDuration(2 * 3600_000 + 5 * 60_000)).toBe('2h05')
})

const run = (args: string) =>
  ({ command: 'warm', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } }) as const
const usage = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const answered = { isAnswered: true as const, text: 'ok', usage: { ...usage, cache_read_input_tokens: 500 } }

function setup(on: Parameters<Register>[0], ttl = '5m', env: Record<string, string> = {}) {
  const clock = mock.clock(on)
  mock.env(on, env)
  const ttlMs = (env.CLAUDE_CODE_PROMPT_CACHE_TTL ?? ttl) === '5m' ? 5 * 60_000 : 60 * 60_000
  const view = {
    text: undefined as string | undefined, limits: [] as SessionRateLimit[],
    cacheDeadline: clock.now() + ttlMs as number | null | undefined,
    sharedDeadline: undefined as number | null | undefined,
    bandDeadline: undefined as number | null | undefined,
    sharedStatus: undefined as string | null | undefined,
    toasts: [] as string[],
  }
  on('command.register', () => ({ value: { command: 'warm' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: ttl ? { promptCacheTtl: ttl } : {} }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200_000 }, rateLimits: view.limits } }))
  on('state.get', { plugin: 'Cache', key: 'expiresAt' }, () => ({ value: { value: view.cacheDeadline, version: 1 } }))
  on('state.get', { plugin: 'cache-warm', key: 'expiresAt' }, () => ({ value: { value: view.sharedDeadline, version: 1 } }))
  on('state.get', { plugin: 'session-band', key: 'cache' }, () => ({ value: { value: { expiresAt: view.bandDeadline, secondsLeft: null }, version: 1 } }))
  on('state.set', { plugin: 'cache-warm', key: 'expiresAt' }, (_, e) => {
    view.sharedDeadline = e.value
    return { value: { isSet: true, version: 1 } }
  })
  on('state.set', { plugin: 'cache-warm', key: 'status' }, (_, e) => {
    view.sharedStatus = e.value
    return { value: { isSet: true, version: 1 } }
  })
  on('ui.status', (_, e) => { view.text = e.text; return { value: undefined } })
  on('ui.toast', (_, e) => { view.toasts.push(e.text); return { value: undefined } })
  on('ui.log', () => ({ value: undefined }))
  return { clock, view }
}

test('compte à rebours visible et résultat du cache réellement relu', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('10m'))
  expect(view.text).toContain('ping dans 4m')
  expect(view.text).toContain('aucun ping')
  await clock.advance(60_000)
  expect(view.text).toContain('ping dans 3m')
  expect(forks).toBe(0)
  await clock.advance(3 * 60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('✅ cache relu')
  expect(view.sharedStatus).toContain('cache relu (500 tokens) à ')
  expect(view.toasts).toContain('warm : ✅ cache relu (500 tokens)')
  expect(view.text).toContain('1 OK')
  expect(view.text).toContain('ping dans 4m')
  expect((await $.command.run(run(''))).text).toContain('cache relu')
})

test('erreur temporaire visible, nouvel essai puis arrêt à la fin prévue', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => {
    forks++
    return { value: { isAnswered: false as const, reason: 'api-error' as const, status: 500, error: 'server_error' as const, usage } }
  })
  await $.command.run(run('10m'))
  await clock.advance(4 * 60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('server_error HTTP 500')
  expect(view.sharedStatus).toContain('server_error HTTP 500')
  expect(view.text).toContain('0 OK')
  expect(view.text).toContain('cache estimé 1m')
  await clock.advance(60_000)
  expect(view.text).toContain('cache estimé 0s')
  await clock.advance(5 * 60_000 + 30_000)
  expect(forks).toBe(2)
  expect(view.text).toContain('/warm terminé')
  expect((await $.command.run(run(''))).text).toContain('server_error')
  expect((await $.command.run(run('xyz'))).text).toContain('invalide')
})

test('TTL par défaut de 1h, ping une minute avant expiration', async ($, on) => {
  const { view } = setup(on, '')
  await $.command.run(run('3h'))
  expect(view.text).toContain('cache estimé 1h00')
  expect(view.text).toContain('ping dans 59m')
})

test('variable environnement prioritaire sur le TTL réglé', async ($, on) => {
  const { view } = setup(on, '1h', { CLAUDE_CODE_PROMPT_CACHE_TTL: '5m' })
  await $.command.run(run('3h'))
  expect(view.text).toContain('ping dans 4m')
})

test('quota épuisé : aucun appel payant, attente du reset puis reprise', async ($, on) => {
  const { clock, view } = setup(on)
  const now = clock.now()
  view.limits = [{ kind: 'five_hour', percentUsed: 100, resetsAt: new Date(now + 10 * 60_000).toISOString() }]
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('20m'))
  await clock.advance(4 * 60_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('quota · reprise dans 6m')
  await clock.advance(5 * 60_000)
  expect(forks).toBe(0)
  await clock.advance(60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('cache relu')
})

test('plusieurs quotas : attendre le dernier reset, sans prolonger /warm', async ($, on) => {
  const { clock, view } = setup(on)
  const now = clock.now()
  view.limits = [
    { kind: 'five_hour', percentUsed: 100, resetsAt: new Date(now + 5 * 60_000).toISOString() },
    { kind: 'seven_day', percentUsed: 100, resetsAt: new Date(now + 30 * 60_000).toISOString() },
  ]
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('10m'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('reprise dans 26m')
  await clock.advance(30 * 60_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('/warm terminé')
})

test('429 sans heure de reset : arrêt explicite et aucun nouvel essai', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => {
    forks++
    return { value: { isAnswered: false as const, reason: 'api-error' as const, status: 429, error: 'rate_limit' as const, usage } }
  })
  await $.command.run(run('1h'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('quota épuisé')
  expect(view.text).toContain('rate_limit HTTP 429')
  await clock.advance(20 * 60_000)
  expect(forks).toBe(1)
  expect((await $.command.run(run(''))).text).toContain('relancer /warm')
})

test('429 avec reset connu : pause et reprise sans boucle de tentatives', async ($, on) => {
  const { clock, view } = setup(on)
  const now = clock.now()
  let forks = 0
  on('model.fork', () => {
    forks++
    if (forks > 1) return { value: answered }
    view.limits = [{ kind: 'five_hour', percentUsed: 100, resetsAt: new Date(now + 12 * 60_000).toISOString() }]
    return { value: { isAnswered: false as const, reason: 'api-error' as const, status: 429, error: 'rate_limit' as const, usage } }
  })
  await $.command.run(run('20m'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('reprise dans 8m')
  expect(view.text).toContain('rate_limit HTTP 429')
  await clock.advance(7 * 60_000)
  expect(forks).toBe(1)
  await clock.advance(60_000)
  expect(forks).toBe(2)
})

test('quota sans date valide et erreur de facturation : arrêt', async ($, on) => {
  const { clock, view } = setup(on)
  view.limits = [{ kind: 'five_hour', percentUsed: 100, resetsAt: 'invalide' }]
  let forks = 0
  on('model.fork', () => {
    forks++
    return { value: { isAnswered: false as const, reason: 'api-error' as const, status: 402, error: 'billing_error' as const, usage } }
  })
  await $.command.run(run('1h'))
  await clock.advance(4 * 60_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('quota épuisé')
  view.limits = []
  await $.command.run(run('1h'))
  await clock.advance(20 * 60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('arrêté : billing_error')
})

test('aucune conversation : attendre le délai normal au lieu de pinger à chaque tick', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: { isAnswered: false as const, reason: 'nothing-to-fork' as const } } })
  await $.command.run(run('10m'))
  await clock.advance(7 * 60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('aucune conversation')
  await clock.advance(60_000)
  expect(forks).toBe(2)
})

test('un cache recréé est distingué du cache relu et /warm off efface le statut', async ($, on) => {
  const { clock, view } = setup(on)
  on('model.fork', () => ({ value: { ...answered, usage: { ...usage, cache_creation_input_tokens: 500 } } }))
  await $.command.run(run('1h'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('⚠ cache recréé')
  await $.command.run(run('off'))
  expect(view.text).toBe(undefined)
  expect(view.sharedStatus).toBe(null)
  await clock.advance(20 * 60_000)
  expect(view.text).toBe(undefined)
  expect((await $.command.run(run(''))).text).toContain('Aucun')
})

test('un ping lent reste seul et son résultat tardif ne réaffiche rien après off', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', async () => {
    forks++
    await clock.sleep(5 * 60_000)
    return { value: answered }
  })
  await $.command.run(run('20m'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('ping en cours')
  await clock.advance(4 * 60_000)
  expect(forks).toBe(1)
  await $.command.run(run('off'))
  await clock.advance(30_000)
  expect(forks).toBe(1)
  expect(view.text).toBe(undefined)
  await $.command.run(run('20m'))
  await clock.advance(90_000)
  expect(view.text).toContain('aucun ping')
  expect(view.text).toContain('0 OK')
})

test('la durée expire même si le ping est encore en cours', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', async () => {
    forks++
    await clock.sleep(5 * 60_000)
    return { value: answered }
  })
  await $.command.run(run('5m'))
  await clock.advance(4 * 60_000)
  expect(view.text).toContain('ping en cours')
  await clock.advance(60_000)
  expect(view.text).toContain('/warm terminé')
  await clock.advance(5 * 60_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('0 OK')
})

test('pas de ping pendant le tour principal, sans oublier le temps de génération', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.command.run(run('20m'))
  await clock.advance(3 * 60_000)
  await $.turn.start({ turnId: 'main', text: 'travaille' })
  await clock.advance(5 * 60_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('tour en cours')
  await $.turn.complete({ turnId: 'main', answer: 'ok', durationMs: 5 * 60_000, isAborted: false, reason: 'answer' })
  await clock.advance(10_000)
  expect(forks).toBe(1)
})

test('les sous-agents ne bloquent ni ne repoussent le ping du fil principal', async ($, on) => {
  const { clock } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  await $.command.run(run('20m'))
  await clock.advance(3 * 60_000)
  await $.turn.start({ turnId: 'child', text: 'travaille', agentId: 'child' })
  await clock.advance(60_000)
  expect(forks).toBe(1)
})

test('/warm reprend le temps restant du cache existant', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await clock.advance(3 * 60_000)
  await $.command.run(run('20m'))
  expect(view.text).toContain('cache estimé 2m')
  expect(view.text).toContain('ping dans 1m')
  await clock.advance(60_000)
  expect(forks).toBe(1)
})

test('une nouvelle échéance native avance ou repousse le prochain ping', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('20m'))
  view.cacheDeadline = clock.now() + 10 * 60_000
  await clock.advance(60_000)
  expect(view.text).toContain('ping dans 8m')
  view.cacheDeadline = clock.now() + 90_000
  await clock.advance(30_000)
  expect(forks).toBe(1)
  expect(view.text).toContain('cache relu')
})

test('cache inconnu : aucun ping, même après plusieurs minutes ; cache expiré connu : ping', async ($, on) => {
  const { clock, view } = setup(on)
  view.cacheDeadline = undefined
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('20m'))
  expect(view.text).toContain('cache inconnu')
  expect(view.text).toContain('en attente d’une mesure du cache')
  await clock.advance(10 * 60_000)
  expect(forks).toBe(0)
  expect(view.sharedDeadline).toBe(null)
  view.cacheDeadline = clock.now() - 1
  await clock.advance(10_000)
  expect(forks).toBe(1)
})

test('chaque requête principale confirmée réactualise le cache, même avant /warm', async ($, on) => {
  const { clock, view } = setup(on)
  view.cacheDeadline = null
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.step', async function* (_, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' as const, usage: { ...answered.usage, model: 'test' } }
  })
  const result = await $.turn.step({ turnId: 'main', index: 0, model: 'test', messageCount: 1 }).next()
  expect(result.done).toBe(true)
  if (result.done) expect(result.value.answer).toBe('ok')
  await clock.advance(3 * 60_000)
  await $.command.run(run('20m'))
  expect(view.text).toContain('cache estimé 2m')
  expect(view.text).toContain('ping dans 1m')
  await clock.advance(60_000)
  expect(forks).toBe(1)
})

test('un tour sans requête modèle ne repousse jamais le ping', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.command.run(run('20m'))
  await clock.advance(3 * 60_000)
  await $.turn.start({ turnId: 'main', text: 'travaille' })
  await $.turn.complete({ turnId: 'main', answer: '', durationMs: 0, isAborted: true, reason: 'aborted' })
  expect((await $.command.run(run(''))).text).toContain('ping dans 1m')
  await clock.advance(60_000)
  expect(forks).toBe(1)
})

test('la dernière requête dans un tour déplace le délai, les sous-agents ne le font pas', async ($, on) => {
  const { clock, view } = setup(on)
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.step', async function* (_, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' as const, usage: { ...answered.usage, model: 'test' } }
  })
  await $.command.run(run('20m'))
  await clock.advance(3 * 60_000)
  await $.turn.step({ turnId: 'main', index: 1, model: 'test', messageCount: 3 }).next()
  await clock.advance(60_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('cache estimé 4m')
  expect(view.text).toContain('ping dans 3m')
  await $.turn.step({ turnId: 'child', index: 0, model: 'test', messageCount: 1, agentId: 'child' }).next()
  await clock.advance(3 * 60_000)
  expect(forks).toBe(1)
})

test('le temps de réponse du modèle est déduit du TTL, pas ajouté après la réponse', async ($, on) => {
  const { clock, view } = setup(on)
  view.cacheDeadline = undefined
  on('turn.step', async function* (_, e) {
    await clock.sleep(3 * 60_000)
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' as const, usage: { ...answered.usage, model: 'test' } }
  })
  const pending = $.turn.step({ turnId: 'main', index: 0, model: 'test', messageCount: 1 }).next()
  await clock.settle()
  await clock.advance(3 * 60_000)
  await pending
  await $.command.run(run('20m'))
  expect(view.text).toContain('cache estimé 2m')
  expect(view.text).toContain('ping dans 1m')
})

test('une réponse sans lecture ni écriture de cache ne prolonge pas son échéance', async ($, on) => {
  const { clock, view } = setup(on)
  on('turn.step', async function* (_, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' as const, usage: { ...usage, model: 'test' } }
  })
  await $.command.run(run('20m'))
  await clock.advance(3 * 60_000)
  await $.turn.step({ turnId: 'main', index: 1, model: 'test', messageCount: 3 }).next()
  expect((await $.command.run(run(''))).text).toContain('cache estimé 2m')
  expect(view.text).toContain('ping dans 1m')
})

test('40 min dans le bandeau : reprise de cette échéance, aucun ping au lancement', async ($, on) => {
  const { clock, view } = setup(on, '1h')
  view.cacheDeadline = undefined
  view.bandDeadline = clock.now() + 40 * 60_000
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('2h'))
  expect(view.text).toContain('cache estimé 40m')
  expect(view.text).toContain('ping dans 39m')
  expect(view.sharedDeadline).toBe(view.bandDeadline)
  await clock.advance(38 * 60_000)
  expect(forks).toBe(0)
  await clock.advance(60_000)
  expect(forks).toBe(1)
  expect(view.sharedDeadline).toBe(clock.now() + 60 * 60_000)
})

test('échéance partagée conservée après rechargement, sans reprendre un ancien bandeau', async ($, on) => {
  const { clock, view } = setup(on, '1h')
  view.cacheDeadline = undefined
  view.sharedDeadline = clock.now() + 40 * 60_000
  view.bandDeadline = clock.now() + 20 * 60_000
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('2h'))
  await clock.advance(10_000)
  expect(forks).toBe(0)
  expect(view.text).toContain('ping dans 39m')
})

test('cache inconnu : la première requête confirmée débloque le minuteur', async ($, on) => {
  const { clock, view } = setup(on)
  view.cacheDeadline = undefined
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  on('turn.step', async function* (_, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' as const, usage: { ...answered.usage, model: 'test' } }
  })
  await $.command.run(run('20m'))
  await clock.advance(5 * 60_000)
  expect(forks).toBe(0)
  await $.turn.step({ turnId: 'main', index: 0, model: 'test', messageCount: 1 }).next()
  expect(view.sharedDeadline).toBe(clock.now() + 5 * 60_000)
  await clock.advance(3 * 60_000)
  expect(forks).toBe(0)
  await clock.advance(60_000)
  expect(forks).toBe(1)
})

test('une invalidation native ne réutilise pas le compteur ancien du bandeau', async ($, on) => {
  const { clock, view } = setup(on)
  view.bandDeadline = clock.now() + 40 * 60_000
  let forks = 0
  on('model.fork', () => { forks++; return { value: answered } })
  await $.command.run(run('20m'))
  view.cacheDeadline = null
  await clock.advance(5 * 60_000)
  expect(forks).toBe(0)
  expect(view.sharedDeadline).toBe(null)
  expect(view.text).toContain('en attente d’une mesure du cache')
})

test('une réponse sans cache confirmé publie un avertissement, sans repousser le cache', async ($, on) => {
  const { clock, view } = setup(on)
  const originalDeadline = view.cacheDeadline
  on('model.fork', () => ({ value: { ...answered, usage } }))
  await $.command.run(run('20m'))
  await clock.advance(4 * 60_000)
  expect(view.sharedStatus).toContain('réponse reçue, cache non confirmé')
  expect(view.sharedStatus?.includes('✅ cache relu')).toBe(false)
  expect(view.sharedDeadline).toBe(originalDeadline)
})
