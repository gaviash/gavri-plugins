import type { EngineInterface, Register } from 'claude-code'

import { formatDuration, parseDuration } from './duration'

const TICK_MS = 30_000
const PING = 'Keepalive du cache, ignore ce message et réponds juste: ok'

// shortcut: état en mémoire du module, un rechargement du mod arrête le /warm en cours
let timer: { cancel: () => void } | undefined
let endAt = 0
let lastActivity = 0
let busy = false
let pings = 0

function stop($: EngineInterface, why?: string) {
  timer?.cancel()
  timer = undefined
  $.ui.status(undefined)
  if (why) $.ui.toast(why)
}

// Le cache est rafraîchi par toute requête qui le lit : on ne pinge qu'avant l'expiration du TTL.
async function pingEvery($: EngineInterface) {
  const ttl = await $.settings.read({ key: 'promptCacheTtl' })
  const env = await $.env.get('CLAUDE_CODE_PROMPT_CACHE_TTL')
  // shortcut: non réglé = 1h (auto sur abonnement Claude), avec une clé API mettre promptCacheTtl "5m"
  return (env ?? ttl ?? '1h') === '5m' ? 4 * 60_000 : 55 * 60_000
}

async function tick($: EngineInterface, every: number) {
  const now = await $.clock.now()
  if (now >= endAt) return stop($, `/warm terminé (${pings} pings)`)
  if (!busy && now - lastActivity >= every) {
    lastActivity = now
    const r = await $.model.fork({ prompt: PING })
    if (r.isAnswered) pings++
    else if (r.reason === 'nothing-to-fork') lastActivity = 0 // pas encore de tour à rejouer
    else $.ui.log(`cache-warm: ping échoué (${r.reason})`)
  }
  $.ui.status(`🔥 cache chaud ${formatDuration(endAt - now)}`)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'warm',
      description: 'Garde le prompt cache chaud: /warm 3h | /warm 90m | /warm off | /warm',
    })
    return next(e)
  })

  on('command.run', { command: 'warm' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const now = await $.clock.now()

    if (arg === '') {
      return { text: timer ? `Cache gardé chaud encore ${formatDuration(endAt - now)} (${pings} pings).` : 'Aucun /warm actif. Ex: /warm 3h' }
    }
    if (arg === 'off' || arg === 'stop') {
      const was = !!timer
      stop($)
      return { text: was ? `/warm arrêté (${pings} pings).` : 'Aucun /warm actif.' }
    }

    const ms = parseDuration(arg)
    if (ms === undefined) return { text: `Durée invalide: "${e.args}". Ex: /warm 3h, /warm 90m, /warm 1h30 (max 24h).` }

    const every = await pingEvery($)
    timer?.cancel()
    endAt = now + ms
    lastActivity = now
    pings = 0
    timer = $.clock.every(TICK_MS, () => void tick($, every))
    $.ui.status(`🔥 cache chaud ${formatDuration(ms)}`)
    return { text: `Cache gardé chaud pendant ${formatDuration(ms)}, ping toutes les ${every / 60_000} min d'inactivité.` }
  })

  // Seul le fil principal compte: les tours de sous-agents n'ont pas le même cache.
  on('turn.start', async ($, e, next) => {
    if (!e.agentId) busy = true
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      busy = false
      lastActivity = await $.clock.now()
    }
    return next(e)
  })
}
