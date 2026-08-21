// ---------------------------------------------------------------------------
// TopBar — 40px header: wordmark, breadcrumb, live status pill, elapsed
// clock, pause button. Matches "Goal Batch Viewport.dc.html" top bar exactly.
// ---------------------------------------------------------------------------

import { useState } from 'react'
import { COLORS, FONTS, TRACKING, injectGoalBatchKeyframes } from '../constants'
import { formatElapsed } from '../utils/timeFormat'

export interface TopBarProps {
  repoName: string
  shortSha?: string
  /** True while the batch is actively running (drives the pulsing dot + label). */
  isLive: boolean
  statusLabel: string
  elapsedSeconds: number
  /** Styling-only by default — no backend wiring required for pause. Wire up
   *  a real handler (e.g. via ViewportProps.sendMessage) if/when the resolver
   *  supports a pause command. */
  onPauseBatch?: () => void
}

export function TopBar({ repoName, shortSha, isLive, statusLabel, elapsedSeconds, onPauseBatch }: TopBarProps) {
  injectGoalBatchKeyframes()
  const [pauseHovered, setPauseHovered] = useState(false)

  return (
    <div
      data-testid="top-bar"
      style={{
        height: '40px',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '0 12px 0 20px',
        background: 'rgba(20, 20, 20, 0.8)',
        borderBottom: `1px solid ${COLORS.borderSubtle}`,
        fontFamily: FONTS.ui,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.mono,
          fontWeight: 500,
          letterSpacing: TRACKING.wordmark,
          fontSize: '12px',
          color: COLORS.textPrimary,
        }}
      >
        AMPLIFIER
      </div>
      <div style={{ width: '1px', height: '16px', background: '#363636' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: COLORS.textSecondary }}>
        <span style={{ color: COLORS.textPrimary, fontWeight: 500 }}>goal-batch</span>
        <span style={{ color: COLORS.textQuaternary }}>/</span>
        <span style={{ fontFamily: FONTS.mono }}>{repoName}</span>
        {shortSha && <span style={{ fontFamily: FONTS.mono, color: COLORS.textTertiary }}>{shortSha}</span>}
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div
          data-testid="status-pill"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 8px',
            border: `1px solid ${isLive ? 'rgba(91, 108, 240, 0.3)' : COLORS.borderDim}`,
            background: isLive ? 'rgba(91, 108, 240, 0.15)' : 'transparent',
            borderRadius: '4px',
            fontSize: '11px',
            color: isLive ? COLORS.textAccent : COLORS.textSecondary,
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: isLive ? COLORS.running : COLORS.textQuaternary,
              display: 'inline-block',
              ...(isLive ? { animation: 'goal-batch-pulse 1.8s ease-in-out infinite' } : {}),
            }}
          />
          {statusLabel}
        </div>
        <div
          data-testid="elapsed-clock"
          style={{
            fontFamily: FONTS.mono,
            fontSize: '12px',
            color: COLORS.textSecondary,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatElapsed(elapsedSeconds)}
        </div>
        <button
          type="button"
          data-testid="pause-batch-button"
          onClick={onPauseBatch}
          onMouseEnter={() => setPauseHovered(true)}
          onMouseLeave={() => setPauseHovered(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            background: pauseHovered ? COLORS.surface3 : 'transparent',
            border: `1px solid ${pauseHovered ? '#363636' : COLORS.borderDim}`,
            borderRadius: '4px',
            color: pauseHovered ? COLORS.textPrimary : COLORS.textSecondary,
            fontFamily: 'inherit',
            fontSize: '12px',
            cursor: 'pointer',
            transition: 'all 120ms ease-out',
          }}
        >
          Pause batch
        </button>
      </div>
    </div>
  )
}

export default TopBar
