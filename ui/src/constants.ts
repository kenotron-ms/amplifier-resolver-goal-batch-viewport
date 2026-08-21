// ---------------------------------------------------------------------------
// Design tokens — matches the hand-produced pixel-accurate mockup
// ("Goal Batch Viewport.dc.html"): dark, low-chroma, Inter for UI prose,
// JetBrains Mono for data/mono values. Single canonical token source — no
// hardcoded hex values in components except where the mockup's literal px
// measurements are reproduced directly (spacing/sizing, not color).
// ---------------------------------------------------------------------------

export const COLORS = {
  // Background layers
  void: '#0a0a0a', // page background
  surface1: '#141414', // header bars, panels, code blocks
  surface2: '#1c1c1c', // hover background
  surface3: '#242424', // active/selected background

  // Status colors — exact hex from the mockup, do not vary
  running: '#5b6cf0', // indigo
  done: '#10b981', // green
  blocked: '#f59e0b', // amber ("needs input")
  failed: '#ef4444', // red

  // Accent (kept as `cyan` for backward-compat key name — semantically the
  // one interactive accent color, now indigo per the mockup)
  cyan: '#5b6cf0',
  cyanHot: '#7b8af5', // hover/lighter variant

  // Alarm / error (past-tense error, used for badges/borders)
  alarm: '#f59e0b',
  error: '#ef4444',
  completed: '#10b981',
  pending: '#4a4a4a',

  // Text hierarchy
  textPrimary: '#e6e6e6',
  textSecondary: '#a3a3a3',
  textTertiary: '#6b6b6b',
  textQuaternary: '#4a4a4a',
  textAccent: '#7b8af5',
  textOnPrimary: '#ffffff',

  // Borders
  borderSubtle: 'rgba(54, 54, 54, 0.5)',
  borderDim: 'rgba(54, 54, 54, 0.8)',
  borderAccent: '#5b6cf0',
  borderAlarm: 'rgba(245, 158, 11, 0.3)',

  // Diff colors
  diffAdd: '#4ade80',
  diffDel: '#f87171',
} as const

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

export const FONTS = {
  mono: "'JetBrains Mono', 'IBM Plex Mono', monospace",
  ui: "'Inter', system-ui, sans-serif",
  code: "'JetBrains Mono', monospace",
} as const

export const TRACKING = {
  tight: '-0.01em',
  normal: '0',
  wide: '0.04em',
  section: '0.08em',
  wider: '0.12em',
  wordmark: '0.18em',
} as const

// ---------------------------------------------------------------------------
// Border radius
// ---------------------------------------------------------------------------

export const RADIUS = {
  none: '0',
  sm: '3px',
  md: '4px',
  lg: '6px',
  xl: '8px',
  pill: '9999px',
} as const

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------

export const MOTION = {
  durationFast: '120ms',
  durationModerate: '200ms',
  easeOut: 'ease-out',
} as const

// ---------------------------------------------------------------------------
// STATUS_COLORS — LaneStatus -> hex, single source used by every component
// that renders a lane's status dot, bar, or badge.
// ---------------------------------------------------------------------------

export const STATUS_COLORS: Record<'running' | 'done' | 'blocked' | 'failed', string> = {
  running: COLORS.running,
  done: COLORS.done,
  blocked: COLORS.blocked,
  failed: COLORS.failed,
}

// ---------------------------------------------------------------------------
// TAG_COLORS — ActivityEntry.kind -> { bg, border, fg }, matches the
// mockup's TAG map exactly.
// ---------------------------------------------------------------------------

export interface TagColorEntry {
  bg: string
  border: string
  fg: string
}

export const TAG_COLORS: Record<'dispatch' | 'tool' | 'result' | 'error' | 'status', TagColorEntry> = {
  dispatch: { bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.35)', fg: '#c084fc' },
  tool: { bg: 'rgba(6, 182, 212, 0.12)', border: 'rgba(6, 182, 212, 0.3)', fg: '#22d3ee' },
  result: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', fg: '#4ade80' },
  error: { bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)', fg: '#f87171' },
  status: { bg: 'rgba(91, 108, 240, 0.15)', border: 'rgba(91, 108, 240, 0.3)', fg: '#7b8af5' },
}

// ---------------------------------------------------------------------------
// Keyframe injection — shared pulse animation for live/running status dots.
// Idempotent: safe to call from multiple components.
// ---------------------------------------------------------------------------

const PULSE_KEYFRAMES = `
@keyframes goal-batch-pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.35; }
}
`

const SLIDE_KEYFRAMES = `
@keyframes goal-batch-slide-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: none; }
}
`

// ---------------------------------------------------------------------------
// hexToRgba — convert a "#rrggbb" hex color to an "rgba(r, g, b, a)" string.
// Used for status-colored bar fills at varying opacity (running/done/blocked
// bars in the timeline, tool-mix bars, etc). Falls back to the hex string
// unchanged (opaque) if it doesn't look like a 6-digit hex color.
// ---------------------------------------------------------------------------

export function hexToRgba(hex: string, alpha: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!match) return hex
  const int = parseInt(match[1], 16)
  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function injectGoalBatchKeyframes(): void {
  if (typeof document === 'undefined') return
  const id = 'goal-batch-keyframes'
  if (!document.getElementById(id)) {
    const style = document.createElement('style')
    style.id = id
    style.textContent = PULSE_KEYFRAMES + SLIDE_KEYFRAMES
    document.head.appendChild(style)
  }
}
