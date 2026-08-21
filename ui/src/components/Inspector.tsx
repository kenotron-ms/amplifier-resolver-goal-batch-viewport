// ---------------------------------------------------------------------------
// Inspector — right column (292px, collapsible via the `visible` prop):
//   1. an amber "needs your input" alert card (only when a lane is blocked)
//   2. "Lane detail" fact list for the focused lane/manager
//   3. "Tool mix" per-tool horizontal bar chart
//   4. "Manager decisions" timestamped free-text log
// ---------------------------------------------------------------------------

import type { ManagerDecision, ToolMixEntry } from '../types'
import { COLORS, FONTS, injectGoalBatchKeyframes } from '../constants'
import { formatTimestamp } from '../utils/timeFormat'

export interface InspectorFact {
  k: string
  v: string
  color?: string
}

export interface InspectorAttention {
  laneId: string
  text: string
}

export interface InspectorProps {
  visible?: boolean
  attention?: InspectorAttention
  focusTitle: string
  facts: InspectorFact[]
  toolMix: ToolMixEntry[]
  decisions: ManagerDecision[]
  /** Styling-only unless wired up: send a real message via
   *  ViewportProps.sendMessage with a clear message type name if/when the
   *  resolver supports acting on an attention alert. */
  onAttentionAction?: (action: string) => void
}

export function Inspector({ visible = true, attention, focusTitle, facts, toolMix, decisions, onAttentionAction }: InspectorProps) {
  injectGoalBatchKeyframes()
  if (!visible) return null

  const mixMax = Math.max(1, ...toolMix.map(([, n]) => n))

  return (
    <div
      data-testid="inspector"
      className="amp-scroll"
      style={{
        width: '292px',
        flexShrink: 0,
        borderLeft: `1px solid ${COLORS.borderSubtle}`,
        background: COLORS.void,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {attention && (
        <div
          data-testid="attention-alert"
          style={{
            margin: '10px',
            padding: '12px',
            border: `1px solid ${COLORS.borderAlarm}`,
            background: 'rgba(245, 158, 11, 0.08)',
            borderRadius: '8px',
            animation: 'goal-batch-slide-in 200ms ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#fbbf24', marginBottom: '6px' }}>
            needs your input
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: '12px', color: COLORS.textPrimary, marginBottom: '4px' }}>{attention.laneId}</div>
          <div style={{ fontSize: '12.5px', lineHeight: 1.55, color: COLORS.textSecondary }}>{attention.text}</div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
            <button
              type="button"
              onClick={() => onAttentionAction?.('resolve')}
              style={{
                flex: 1,
                padding: '6px 10px',
                background: COLORS.cyan,
                border: `1px solid ${COLORS.cyan}`,
                borderRadius: '4px',
                color: '#fff',
                fontFamily: 'inherit',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Resolve
            </button>
            <button
              type="button"
              onClick={() => onAttentionAction?.('allow')}
              style={{
                padding: '6px 10px',
                background: 'transparent',
                border: `1px solid ${COLORS.borderDim}`,
                borderRadius: '4px',
                color: COLORS.textSecondary,
                fontFamily: 'inherit',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Allow
            </button>
          </div>
        </div>
      )}

      <div style={{ padding: '12px 14px', borderBottom: `1px solid ${COLORS.borderSubtle}` }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary, marginBottom: '8px' }}>Lane detail</div>
        <div data-testid="inspector-focus-title" style={{ fontFamily: FONTS.mono, fontSize: '13px', color: COLORS.textPrimary, marginBottom: '8px' }}>
          {focusTitle}
        </div>
        {facts.map((fact) => (
          <div key={fact.k} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', padding: '3px 0', fontSize: '12px' }}>
            <span style={{ color: COLORS.textTertiary }}>{fact.k}</span>
            <span style={{ fontFamily: FONTS.mono, fontSize: '11.5px', color: fact.color ?? COLORS.textSecondary }}>{fact.v}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: '12px 14px', borderBottom: `1px solid ${COLORS.borderSubtle}` }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary, marginBottom: '10px' }}>Tool mix</div>
        {toolMix.length === 0 && <div style={{ fontSize: '12px', color: COLORS.textTertiary }}>No tool calls yet</div>}
        {toolMix.map(([name, n]) => (
          <div key={name} style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.mono, fontSize: '11.5px', color: COLORS.textSecondary, marginBottom: '3px' }}>
              <span>{name}</span>
              <span style={{ color: COLORS.textTertiary }}>{n}</span>
            </div>
            <div style={{ height: '3px', borderRadius: '2px', background: COLORS.surface3 }}>
              <div style={{ height: '3px', borderRadius: '2px', background: COLORS.cyan, width: `${(n / mixMax) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary, marginBottom: '8px' }}>Manager decisions</div>
        {decisions.length === 0 && <div style={{ fontSize: '12px', color: COLORS.textTertiary }}>No decisions logged yet</div>}
        {decisions.map((d, i) => (
          <div key={i} style={{ display: 'flex', gap: '8px', padding: '6px 0', borderBottom: `1px solid ${COLORS.borderSubtle}` }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: '10.5px', color: COLORS.textQuaternary, flexShrink: 0, paddingTop: '2px' }}>{formatTimestamp(d.time)}</span>
            <span style={{ fontSize: '12px', lineHeight: 1.5, color: COLORS.textSecondary }}>{d.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Inspector
