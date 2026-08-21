// ---------------------------------------------------------------------------
// NarrativeFeed — narrative log of manager decisions.
// Adapted from amplifier-resolver-orchestrator-viewport's DecisionFeed.tsx.
// ---------------------------------------------------------------------------

import { useRef, useState, useEffect } from 'react'
import type { NarrativeEntry } from '../types'
import { COLORS, FONTS, GLOWS, MOTION, SPACE, TRACKING } from '../constants'
import { formatTimestamp } from '../utils/timeFormat'

// ---------------------------------------------------------------------------
// Alarm-pulse keyframe for user/error badge animation
// ---------------------------------------------------------------------------

const ALARM_PULSE_KEYFRAMES = `
@keyframes goal-batch-alarm-pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.5; }
}
`

// ---------------------------------------------------------------------------
// BADGE_STYLES — color map keyed by NarrativeEntry['type']
// ---------------------------------------------------------------------------

export const BADGE_STYLES: Record<NarrativeEntry['type'], { color: string; bg: string; glow?: string }> = {
  status: { color: COLORS.textSecondary, bg: COLORS.surface2 },
  thinking: { color: COLORS.cyan, bg: 'rgba(0, 229, 255, 0.06)' },
  dispatch: { color: COLORS.cyan, bg: 'rgba(0, 229, 255, 0.06)' },
  result: { color: COLORS.completed, bg: 'rgba(0, 255, 128, 0.06)' },
  error: { color: COLORS.alarm, bg: 'rgba(255, 0, 60, 0.06)', glow: GLOWS.redSoft },
  user: { color: COLORS.alarm, bg: 'rgba(255, 0, 60, 0.06)', glow: GLOWS.redSoft },
}

// ---------------------------------------------------------------------------
// NarrativeFeedProps
// ---------------------------------------------------------------------------

export interface NarrativeFeedProps {
  narrative: NarrativeEntry[]
  following?: boolean
}

// ---------------------------------------------------------------------------
// NarrativeFeed component
// ---------------------------------------------------------------------------

export function NarrativeFeed({ narrative, following = true }: NarrativeFeedProps): React.ReactElement {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [userScrolled, setUserScrolled] = useState(false)

  // Auto-scroll to bottom when following and !userScrolled on new entries
  useEffect(() => {
    if (following && !userScrolled && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [narrative, following, userScrolled])

  function handleScroll() {
    const el = scrollRef.current
    if (!el) return
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 20
    setUserScrolled(!atBottom)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <style>{ALARM_PULSE_KEYFRAMES}</style>
      {/* Section header */}
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: TRACKING.section,
          color: COLORS.textSecondary,
          padding: `${SPACE[2]} ${SPACE[3]}`,
          flexShrink: 0,
        }}
      >
        Narrative
      </div>

      {/* Scrollable entries area */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
        }}
        onScroll={handleScroll}
      >
        {/* Empty state */}
        {narrative.length === 0 && (
          <div
            style={{
              fontFamily: FONTS.ui,
              fontSize: '12px',
              color: COLORS.textTertiary,
              textAlign: 'center',
              padding: `${SPACE[4]} ${SPACE[3]}`,
            }}
          >
            No narrative entries yet
          </div>
        )}

        {/* Narrative entries */}
        {narrative.map((entry, i) => {
          const isLatest = i === narrative.length - 1
          const badge = BADGE_STYLES[entry.type]

          return (
            <div
              key={i}
              data-testid="narrative-entry"
              style={{
                padding: `${SPACE[2]} ${SPACE[3]}`,
                borderBottom: `1px solid ${COLORS.borderSubtle}`,
                borderLeft: isLatest ? `2px solid ${COLORS.cyan}` : '2px solid transparent',
                transition: `border-color ${MOTION.durationFast} ${MOTION.easeOut}`,
              }}
            >
              {/* Entry header: timestamp + type badge */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: SPACE[2],
                  marginBottom: SPACE[1],
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: '10px',
                    color: COLORS.textTertiary,
                  }}
                >
                  {formatTimestamp(entry.time)}
                </span>

                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: TRACKING.section,
                    padding: '1px 6px',
                    borderRadius: '2px',
                    background: badge.bg,
                    color: badge.color,
                    ...(badge.glow ? { boxShadow: badge.glow } : {}),
                    ...(entry.type === 'user' || entry.type === 'error'
                      ? { animation: 'goal-batch-alarm-pulse 1.5s ease-in-out infinite' }
                      : {}),
                  }}
                >
                  {entry.type.toUpperCase()}
                </span>
              </div>

              {/* Entry body */}
              <div
                style={{
                  fontFamily: FONTS.ui,
                  fontSize: '12px',
                  color: COLORS.textSecondary,
                  lineHeight: '1.5',
                }}
              >
                {entry.text}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
