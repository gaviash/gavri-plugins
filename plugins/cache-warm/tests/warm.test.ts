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

test('/warm pinge toutes les 4 min avec un TTL de 5 min, pendant l’inactivité puis s’arrête', async ($, on) => {
  const clock = mock.clock(on)
  mock.env(on, {})
  let forks = 0
  on('command.register', () => ({ value: { command: 'warm' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: { promptCacheTtl: '5m' } }))
  on('model.fork', () => {
    forks++
    return { value: { isAnswered: false as const, reason: 'api-error' as const, status: 500, error: 'unknown' as const, usage } }
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const r = await $.command.run(run('10m'))
  expect(r.text).toContain('10m')

  await clock.advance(4 * 60_000)
  expect(forks).toBe(1)
  await clock.advance(6 * 60_000 + 30_000)
  expect(forks).toBe(2)
  expect((await $.command.run(run(''))).text).toContain('Aucun')
  expect((await $.command.run(run('xyz'))).text).toContain('invalide')
})

test('sans réglage, /warm pinge toutes les 55 min', async ($, on) => {
  mock.clock(on)
  mock.env(on, {})
  on('command.register', () => ({ value: { command: 'warm' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: {} }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect((await $.command.run(run('3h'))).text).toContain('55 min')
})
