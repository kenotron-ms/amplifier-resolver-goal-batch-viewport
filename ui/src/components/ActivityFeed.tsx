// ---------------------------------------------------------------------------
// ActivityFeed — entries list for the Activity tab: time, kind tag
// (dispatch/tool/result/error/status, each a distinct color), text. Entries
// with a `detail` payload show a chevron and expand a <pre> block ON CLICK
// (not hover) -- this is an explicit prior fix from the old NarrativeFeed
// that must be preserved.
// ---------------------------------------------------------------------------

import { useState } from 'react'
import type { ActivityEntry } from '../types'
import { COLORS, FONTS, TAG_COLORS } from '../constants'
import { formatTimestamp } from '../utils/timeFormat'

export interface ActivityFeedProps {
  entries: ActivityEntry[]
}

export function ActivityFeed({ entries }: ActivityFeedProps) {
  // Index-keyed rather than content-keyed: entries can repeat identical text
  // (e.g. multiple "bash succeeded" in a row), so a Set<index> is the only
  // reliable way to track which specific entries are expanded.
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  function toggle(i: number) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  if (entries.length === 0) {
    return (
      <div style={{ fontFamily: FONTS.ui, fontSize: '12px', color: COLORS.textTertiary, textAlign: 'center', padding: '20px 14px' }}>
        No activity yet
      </div>
    )
  }

  return (
    <div data-testid="activity-feed">
      {entries.map((entry, i) => {
        const tag = TAG_COLORS[entry.kind] ?? TAG_COLORS.status
        const hasDetail = Boolean(entry.detail)
        const isOpen = hasDetail && expanded.has(i)

        return (
          <div key={i}>
            <div
              data-testid="activity-entry"
              onClick={hasDetail ? () => toggle(i) : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '5px 14px',
                cursor: hasDetail ? 'pointer' : 'default',
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: '11px',
                  color: COLORS.textQuaternary,
                  fontVariantNumeric: 'tabular-nums',
                  flexShrink: 0,
                }}
              >
                {formatTimestamp(entry.time)}
              </span>
              <span
                data-testid="activity-entry-tag"
                style={{
                  flexShrink: 0,
                  width: '62px',
                  textAlign: 'center',
                  fontSize: '9.5px',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  padding: '2px 0',
                  borderRadius: '3px',
                  background: tag.bg,
                  border: `1px solid ${tag.border}`,
                  color: tag.fg,
                }}
              >
                {entry.kind}
              </span>
              <span
                style={{
                  flex: 1,
                  fontSize: '13px',
                  lineHeight: 1.5,
                  color: entry.kind === 'error' ? '#f87171' : COLORS.textSecondary,
                }}
              >
                {entry.text}
              </span>
              {hasDetail && (
                <span style={{ fontSize: '8px', color: COLORS.textQuaternary, flexShrink: 0 }}>{isOpen ? '\u25b2' : '\u25bc'}</span>
              )}
            </div>
            {isOpen && (
              <pre
                data-testid="activity-entry-detail"
                style={{
                  margin: '2px 14px 8px 74px',
                  padding: '10px 12px',
                  background: COLORS.surface1,
                  border: `1px solid ${COLORS.borderDim}`,
                  borderLeft: `2px solid ${COLORS.cyan}`,
                  borderRadius: '6px',
                  fontFamily: FONTS.mono,
                  fontSize: '11.5px',
                  lineHeight: 1.6,
                  color: COLORS.textSecondary,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {entry.detail}
              </pre>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default ActivityFeed
