import { expect, test } from 'claude-code/testing'

import { condense } from '../hooks/register'

test('condense drops tool results and keeps the first ask when cut', async () => {
  const big = 'x'.repeat(2000)
  const out = condense([
    { role: 'user', text: 'Le but initial', toolUses: [] },
    ...Array.from({ length: 200 }, () => ({
      role: 'assistant' as const,
      text: big,
      toolUses: [{ tool_use_id: 't', tool: 'Bash', input: { command: 'ls' }, text: 'SECRET_RESULT' }],
    })),
  ])
  expect(out.startsWith('USER: Le but initial')).toBe(true)
  expect(out.includes('SECRET_RESULT')).toBe(false)
  expect(out.includes('-> Bash ls')).toBe(true)
  expect(out.length <= 120_000 + 100).toBe(true)
})

test('the pane invites /handoff before any run', async $ => {
  const ui = await $.ui.mount({
    plugin: 'handoff', component: 'Pane', requestId: 'handoff', surface: 'terminal',
    props: { title: 'Handoff', isFocused: false, bodyColumns: 50, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('Tape /handoff pour lancer.')
  await ui.unmount()
})
