const MAX_MS = 24 * 3600_000

// "3h", "90m", "1h30", "1.5" (heures par défaut) -> millisecondes, undefined si invalide
export const parseDuration = (text: string): number | undefined => {
  const m = /^(\d+(?:[.,]\d+)?)\s*(h|m|min)?\s*(?:(\d+)\s*(?:m|min)?)?$/i.exec(text.trim())
  if (!m) return undefined
  const value = Number(m[1]!.replace(',', '.'))
  const unit = (m[2] ?? 'h').toLowerCase()
  if (m[3] && unit !== 'h') return undefined
  const ms = (unit === 'h' ? value * 3600_000 : value * 60_000) + Number(m[3] ?? 0) * 60_000
  return ms > 0 && ms <= MAX_MS ? ms : undefined
}

export const formatDuration = (ms: number): string => {
  const min = Math.max(0, Math.ceil(ms / 60_000))
  return min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min}m`
}
