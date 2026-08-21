// ---------------------------------------------------------------------------
// GoalBar — goal summary strip below the top bar: goal text (+ doc-path
// reference) on the left, a per-status tally strip on the right.
// ---------------------------------------------------------------------------

import { COLORS, FONTS } from '../constants'
import { splitDocRef } from '../types'

export interface Tally {
  label: string
  n: number
  /** Hex color used for the number and the bar underneath when n > 0. */
  color: string
}

export interface GoalBarProps {
  taskPreview: string
  tallies: Tally[]
}

export function GoalBar({ taskPreview, tallies }: GoalBarProps) {
  const { text, docRef } = splitDocRef(taskPreview)

  return (
    <div
      data-testid="goal-bar"
      style={{
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '12px 20px',
        borderBottom: `1px solid ${COLORS.borderSubtle}`,
        background: COLORS.void,
      }}
    >
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: '10px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: COLORS.textTertiary,
            marginBottom: '3px',
          }}
        >
          Goal
        </div>
        <div
          data-testid="goal-text"
          style={{
            fontSize: '14px',
            fontWeight: 500,
            color: COLORS.textPrimary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {text}
          {docRef && (
            <span
              data-testid="goal-doc-ref"
              style={{ fontFamily: FONTS.mono, fontSize: '12.5px', color: COLORS.textSecondary, marginLeft: '6px' }}
            >
              {docRef}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, flexShrink: 0 }}>
        {tallies.map((tally) => (
          <div key={tally.label} data-testid={`tally-${tally.label}`} style={{ padding: '0 16px', borderLeft: `1px solid ${COLORS.borderSubtle}` }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: '20px',
                  fontWeight: 500,
                  fontVariantNumeric: 'tabular-nums',
                  color: tally.n ? tally.color : COLORS.textQuaternary,
                }}
              >
                {tally.n}
              </span>
              <span style={{ fontSize: '11px', color: COLORS.textTertiary }}>{tally.label}</span>
            </div>
            <div
              style={{
                marginTop: '5px',
                height: '2px',
                borderRadius: '1px',
                width: '56px',
                background: tally.n ? tally.color : COLORS.surface3,
                opacity: tally.n ? 0.7 : 1,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default GoalBar
