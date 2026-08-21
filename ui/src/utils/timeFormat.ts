// ---------------------------------------------------------------------------
// Time formatting utilities for the GoalBatch viewport
// (copied verbatim from amplifier-resolver-orchestrator-viewport)
// ---------------------------------------------------------------------------

/**
 * Format elapsed seconds as a human-readable string.
 * - Negative or zero → '0s'
 * - < 60s            → '34s'
 * - 60–3599s         → '1m 34s'
 * - ≥ 3600s          → '2h 5m' (seconds omitted at hour scale)
 * Uses floor rounding throughout.
 */
export function formatElapsed(seconds: number): string {
  if (seconds <= 0) return '0s'

  const s = Math.floor(seconds)
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const secs = s % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`
  }
  return `${secs}s`
}

/**
 * Format an ISO-8601 string as HH:MM:SS local time.
 * Uses toLocaleTimeString('en-US', { hour12: false }) for 24-hour display.
 * Falls back to the raw string on parse failure or invalid date.
 */
export function formatTimestamp(iso: string): string {
  try {
    const date = new Date(iso)
    if (isNaN(date.getTime())) {
      return iso
    }
    return date.toLocaleTimeString('en-US', { hour12: false })
  } catch {
    return iso
  }
}
