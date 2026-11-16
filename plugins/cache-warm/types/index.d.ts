declare module 'claude-code' {
  interface PluginState {
    Cache: { expiresAt: number | null }
    'cache-warm': { expiresAt: number | null; status: string | null }
    'session-band': {
      stats: { turn: number; speed: number | null; turnCost: number | null; total: number; context: number; costAtStart: number }
      cache: { expiresAt: number | null; secondsLeft: number | null }
      isHidden: boolean
      isBusy: boolean
      warned: number
    }
  }
}
