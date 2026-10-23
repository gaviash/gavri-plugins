export type Job = {
  step: number
  status: 'running' | 'done' | 'error'
  error?: string
  resume?: string
  tokens?: number
}

declare module 'claude-code' {
  interface PluginState {
    handoff: { job: Shaped<Job | null> }
  }
}
