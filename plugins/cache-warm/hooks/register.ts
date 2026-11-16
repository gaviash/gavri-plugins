import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import { formatDuration, parseDuration } from './duration'

const TICK_MS = 10_000
const MARGIN_MS = 60_000
const PING = 'Keepalive du cache, ignore ce message et réponds juste: ok'
const CACHE_DEADLINE = { plugin: 'Cache', key: 'expiresAt' } as const
const SHARED_DEADLINE = { plugin: 'cache-warm', key: 'expiresAt' } as const
const SHARED_STATUS = { plugin: 'cache-warm', key: 'status' } as const
const BAND_CACHE = { plugin: 'session-band', key: 'cache' } as const

type Warm = {
  timer?: { cancel: () => void }
  endAt: number
  nextAt: number
  ttlMs: number
  retryAt: number
  cacheUntil?: number
  pending: boolean
  paused: boolean
  pings: number
  last: string
  lastAt?: number
  stopped?: string
}

const countdown = (ms: number) => ms < 60_000 ? `${Math.max(0, Math.ceil(ms / 1000))}s` : formatDuration(ms)

function status(s: Warm, now: number, busy: boolean) {
  const next = s.stopped ? s.stopped : s.paused ? `⏸ quota · reprise dans ${countdown(s.nextAt - now)}`
    : s.pending ? '⏳ ping en cours' : s.cacheUntil === undefined ? '⏸ en attente d’une mesure du cache'
    : busy ? '⏸ tour en cours' : `ping dans ${countdown(s.nextAt - now)}`
  const last = `${s.last}${s.lastAt === undefined ? '' : ` à ${new Date(s.lastAt).toLocaleTimeString('fr-FR')} (il y a ${countdown(now - s.lastAt)})`}`
  const cache = s.cacheUntil === undefined ? 'cache inconnu' : `cache estimé ${countdown(s.cacheUntil - now)}`
  return `🔥 warm 0.1.4 · ${cache} · ${next} · dernier : ${last} · ${s.pings} OK${s.stopped ? '' : ` · fin dans ${formatDuration(s.endAt - now)}`}`
}

async function showStatus($: EngineInterface, s: Warm, now: number) {
  const text = status(s, now, busy)
  $.ui.status(text)
  const result = await $.state.set(SHARED_STATUS, text)
  if (!result.isSet) throw new Error('Statut du ping non enregistré')
}

function stop($: EngineInterface, s: Warm, why: string) {
  s.timer?.cancel()
  s.timer = undefined
  s.stopped = why
  $.ui.toast(why)
}

function pauseForQuota($: EngineInterface, s: Warm, limits: SessionRateLimit[], now: number) {
  const exhausted = limits.filter(limit => limit.percentUsed >= 100 && !(Date.parse(limit.resetsAt ?? '') <= now))
  const resets = exhausted.map(limit => Date.parse(limit.resetsAt ?? ''))
  if (!resets.length || resets.some(reset => !Number.isFinite(reset))) {
    stop($, s, '⛔ quota épuisé, relancer /warm après la remise à zéro')
    return
  }
  s.paused = true
  s.nextAt = Math.max(...resets)
}

async function cacheTtl($: EngineInterface) {
  const ttl = await $.settings.read({ key: 'promptCacheTtl' })
  const env = await $.env.get('CLAUDE_CODE_PROMPT_CACHE_TTL')
  // shortcut: non réglé = 1h sur abonnement Claude ; avec une clé API, régler le TTL explicitement.
  return (env ?? ttl ?? '1h') === '5m' ? 5 * 60_000 : 60 * 60_000
}

// shortcut: un rechargement du mod arrête le /warm en cours ; relancer la commande après rechargement.
let warm: Warm | undefined
let busy = false
let cacheExpiresAt: number | undefined
let nativeDeadline: number | null | undefined

const isDeadline = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

async function publishCache($: EngineInterface) {
  const result = await $.state.set(SHARED_DEADLINE, cacheExpiresAt ?? null)
  if (!result.isSet) throw new Error('Échéance du cache non enregistrée')
}

async function syncCache($: EngineInterface, s: Warm) {
  const { value: saved } = await $.state.get(SHARED_DEADLINE)
  if (cacheExpiresAt === undefined && isDeadline(saved)) cacheExpiresAt = saved
  const { value } = await $.state.get(CACHE_DEADLINE)
  if (value !== nativeDeadline && (value === null || isDeadline(value))) {
    const hadDeadline = typeof nativeDeadline === 'number'
    nativeDeadline = value
    if (value !== null) {
      cacheExpiresAt = value
      s.retryAt = 0
    } else if (hadDeadline) cacheExpiresAt = undefined
  }
  if (cacheExpiresAt === undefined && saved === undefined && nativeDeadline == null) {
    const { value: band } = await $.state.get(BAND_CACHE)
    if (isDeadline(band?.expiresAt)) cacheExpiresAt = band.expiresAt
  }
  if (saved !== (cacheExpiresAt ?? null)) await publishCache($)
  s.cacheUntil = cacheExpiresAt
  if (!s.paused) s.nextAt = cacheExpiresAt === undefined ? Infinity : Math.max(s.retryAt, cacheExpiresAt - MARGIN_MS)
}

async function tick($: EngineInterface, s: Warm) {
  if (warm !== s || !s.timer) return
  let ownsPing = false
  let now = 0
  try {
    now = await $.clock.now()
    if (warm !== s || !s.timer) return
    if (now >= s.endAt) return stop($, s, `/warm terminé (${s.pings} pings réussis)`)
    await syncCache($, s)
    if (warm !== s || !s.timer) return
    if (s.cacheUntil === undefined || s.pending || busy || now < s.nextAt) return
    s.pending = true
    ownsPing = true
    s.paused = false
    // shortcut: quotas du dernier retour API ; passer à une mesure temps réel si l'hôte l'expose.
    const { rateLimits } = await $.session.usage()
    now = await $.clock.now()
    if (warm !== s || !s.timer || busy || now < s.nextAt) return
    if (now >= s.endAt) return stop($, s, `/warm terminé (${s.pings} pings réussis)`)
    if (rateLimits.some(limit => limit.percentUsed >= 100 && !(Date.parse(limit.resetsAt ?? '') <= now))) {
      pauseForQuota($, s, rateLimits, now)
      return
    }
    await showStatus($, s, now)
    now = await $.clock.now()
    if (warm !== s || !s.timer || busy) return
    if (now >= s.endAt) return stop($, s, `/warm terminé (${s.pings} pings réussis)`)
    const sentAt = now
    s.retryAt = now + s.ttlMs - MARGIN_MS
    s.nextAt = s.retryAt
    const r = await $.model.fork({ prompt: PING })
    if (warm !== s || !s.timer) return
    now = await $.clock.now()
    if (warm !== s || !s.timer) return
    s.lastAt = now
    if (r.isAnswered) {
      s.pings++
      s.last = r.usage.cache_read_input_tokens > 0 ? `✅ cache relu (${r.usage.cache_read_input_tokens} tokens)`
        : r.usage.cache_creation_input_tokens > 0 ? `⚠ cache recréé (${r.usage.cache_creation_input_tokens} tokens)` : '⚠ réponse reçue, cache non confirmé'
      if (r.usage.cache_read_input_tokens + r.usage.cache_creation_input_tokens > 0) {
        cacheExpiresAt = Math.max(cacheExpiresAt ?? 0, sentAt + s.ttlMs)
        s.cacheUntil = cacheExpiresAt
        s.retryAt = 0
        s.nextAt = cacheExpiresAt - MARGIN_MS
        await publishCache($)
      }
    } else {
      s.last = r.reason === 'api-error' ? `❌ ${r.error}${r.status === null ? '' : ` HTTP ${r.status}`}`
        : r.reason === 'nothing-to-fork' ? '⏸ aucune conversation à rejouer' : `❌ ${r.reason}`
      $.ui.log(`cache-warm : ${s.last}`)
      if (r.reason === 'api-error') {
        if (r.error === 'rate_limit' || r.status === 429) {
          const usage = await $.session.usage()
          if (warm !== s || !s.timer) return
          pauseForQuota($, s, usage.rateLimits, now)
        } else if (['authentication_failed', 'billing_error', 'invalid_request', 'model_not_found'].includes(r.error)) {
          stop($, s, `⛔ /warm arrêté : ${r.error}`)
        }
      }
    }
    $.ui.toast(`warm : ${s.last}`, { timeoutMs: 8000 })
    if (now >= s.endAt && s.timer) stop($, s, `/warm terminé (${s.pings} pings réussis)`)
  } catch {
    if (warm === s && s.timer) {
      s.last = '❌ erreur interne'
      stop($, s, '⛔ /warm arrêté : erreur interne')
    }
  } finally {
    if (ownsPing) s.pending = false
    if (warm === s) await showStatus($, s, now).catch(() => $.ui.log('cache-warm : le bandeau ne reçoit pas le statut du ping'))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'warm',
      description: 'Garde le prompt cache chaud : /warm 3h | /warm 90m | /warm off | /warm',
    })
    return next(e)
  })

  on('command.run', { command: 'warm' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const now = await $.clock.now()
    if (arg === '') {
      if (warm?.timer) {
        await syncCache($, warm)
        await showStatus($, warm, now)
      }
      return { text: warm ? status(warm, now, busy) : 'Aucun /warm actif. Ex : /warm 3h' }
    }
    if (arg === 'off' || arg === 'stop') {
      const previous = warm
      previous?.timer?.cancel()
      warm = undefined
      $.ui.status(undefined)
      const result = await $.state.set(SHARED_STATUS, null)
      if (!result.isSet) throw new Error('Statut du ping non effacé')
      return { text: previous ? `/warm arrêté (${previous.pings} pings réussis).` : 'Aucun /warm actif.' }
    }
    const ms = parseDuration(arg)
    if (ms === undefined) return { text: `Durée invalide : "${e.args}". Ex : /warm 3h, /warm 90m, /warm 1h30 (max 24h).` }
    const ttlMs = await cacheTtl($)
    const s: Warm = { endAt: now + ms, nextAt: now, ttlMs, retryAt: 0, pending: false, paused: false, pings: 0, last: 'aucun ping' }
    await syncCache($, s)
    warm?.timer?.cancel()
    warm = s
    s.timer = $.clock.every(TICK_MS, () => void tick($, s))
    await showStatus($, s, now)
    return { text: `/warm actif pendant ${formatDuration(ms)}, ping 1 min avant l'expiration du cache.\n${status(s, now, busy)}` }
  })

  on('turn.start', async ($, e, next) => {
    if (!e.agentId) busy = true
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) return yield* next(e)
    const ttlMs = await cacheTtl($)
    const sentAt = await $.clock.now()
    const result = yield* next(e)
    // Le TTL repart à l'envoi d'une requête qui lit ou écrit le cache, même au milieu d'un tour.
    if (result.usage && result.usage.cache_read_input_tokens + result.usage.cache_creation_input_tokens > 0) {
      cacheExpiresAt = sentAt + ttlMs
      await publishCache($)
      if (warm) {
        warm.retryAt = 0
        warm.ttlMs = ttlMs
      }
    }
    return result
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) busy = false
    return next(e)
  })
}
