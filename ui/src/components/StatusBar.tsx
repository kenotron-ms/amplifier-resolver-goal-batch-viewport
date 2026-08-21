// ---------------------------------------------------------------------------
// StatusBar — 26px bottom bar: live dot + "live", model name, token counts
// (abbreviated), total tool-call count, and a right-aligned contextual hint.
// ---------------------------------------------------------------------------

import { COLORS, FONTS, injectGoalBatchKeyframes } from '../constants'
import { formatTokenCount } from '../types'

export interface StatusBarProps {
  isLive: boolean
  model: string
  inputTokens: number
  outputTokens: number
  toolCallTotal: number
  hint?: string
}

export function StatusBar({ isLive, model, inputTokens, outputTokens, toolCallTotal, hint }: StatusBarProps) {
  injectGoalBatchKeyframes()

  return (
    <div
      data-testid="status-bar"
      style={{
        height: '26px',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '0 14px',
        borderTop: `1px solid ${COLORS.borderSubtle}`,
        background: COLORS.surface1,
        fontFamily: FONTS.mono,
        fontSize: '10.5px',
        color: COLORS.textTertiary,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: COLORS.running,
            display: 'inline-block',
            ...(isLive ? { animation: 'goal-batch-pulse 1.8s ease-in-out infinite' } : {}),
          }}
        />
        live
      </span>
      <span>{model}</span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
        {'\u2191'} {formatTokenCount(inputTokens)} {'\u2193'} {formatTokenCount(outputTokens)}
      </span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{toolCallTotal} tool calls</span>
      {hint && <span style={{ marginLeft: 'auto' }}>{hint}</span>}
    </div>
  )
}

export default StatusBar
