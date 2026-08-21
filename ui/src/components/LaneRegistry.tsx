// ---------------------------------------------------------------------------
// LaneRegistry — lane list with status dots, names, badges, elapsed times.
// Adapted from amplifier-resolver-orchestrator-viewport's WorkerRoster.tsx.
//
// PRESERVE-ON-ABSENCE: a lane whose tmux session has torn down after
// completion must still render using its last observed state, not disappear
// from the registry. We keep a ref of every lane keyed by name we've ever
// seen and merge in updates — entries are never deleted just because a given
// state update omits them.
// ---------------------------------------------------------------------------

import { useRef, useState } from 'react'
import type { LaneState } from '../types'
import { COLORS, FONTS, GLOWS, SPACE, TRACKING } from '../constants'
import { formatElapsed } from '../utils/timeFormat'

// ---------------------------------------------------------------------------
// Keyframe injection — pulse animation for the running status dot
// ---------------------------------------------------------------------------

const ROSTER_PULSE_KEYFRAMES = `
@keyframes goal-batch-roster-pulse {
  0%   { opacity: 1; }
  50%  { opacity: 0.5; }
  100% { opacity: 1; }
}
`

function injectRosterPulseAnimation(): void {
  if (typeof document === 'undefined') return
  const id = 'goal-batch-roster-pulse-style'
  if (!document.getElementById(id)) {
    const style = document.createElement('style')
    style.id = id
    style.textContent = ROSTER_PULSE_KEYFRAMES
    document.head.appendChild(style)
  }
}

// ---------------------------------------------------------------------------
// statusDotColor / statusBadge — map LaneState status to visual tokens
// ---------------------------------------------------------------------------

export function statusDotColor(status: LaneState['status']): string {
  switch (status) {
    case 'completed':
      return COLORS.completed
    case 'running':
      return COLORS.cyan
    case 'failed':
      return COLORS.alarm
    case 'launched':
      return COLORS.pending
  }
}

export function statusBadge(status: LaneState['status']): { bg: string; text: string; glow?: string } {
  switch (status) {
    case 'completed':
      return { bg: 'rgba(0, 255, 128, 0.10)', text: COLORS.completed }
    case 'running':
      return { bg: 'rgba(0, 229, 255, 0.12)', text: COLORS.cyan, glow: GLOWS.cyanSoft }
    case 'failed':
      return { bg: 'rgba(255, 77, 77, 0.12)', text: COLORS.error }
    case 'launched':
      return { bg: 'rgba(55, 71, 79, 0.25)', text: COLORS.textTertiary }
  }
}

// ---------------------------------------------------------------------------
// StatusDot sub-component
// ---------------------------------------------------------------------------

function StatusDot({ status }: { status: LaneState['status'] }): React.ReactElement {
  injectRosterPulseAnimation()

  const color = statusDotColor(status)
  const isRunning = status === 'running'
  const isLaunched = status === 'launched'

  const baseStyle: React.CSSProperties = {
    display: 'inline-block',
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
    boxSizing: 'border-box',
  }

  if (isLaunched) {
    return (
      <span
        style={{
          ...baseStyle,
          background: 'transparent',
          borderWidth: '1.5px',
          borderStyle: 'dashed',
          borderColor: color,
        }}
      />
    )
  }

  return (
    <span
      style={{
        ...baseStyle,
        background: color,
        ...(isRunning
          ? {
              boxShadow: GLOWS.cyanSoft,
              animation: 'goal-batch-roster-pulse 1.5s ease-in-out infinite',
            }
          : {}),
      }}
    />
  )
}

// ---------------------------------------------------------------------------
// LaneRegistryProps
// ---------------------------------------------------------------------------

export interface LaneRegistryProps {
  lanes: Record<string, LaneState>
  selectedLaneId: string | null
  onSelectLane: (laneId: string | null) => void
}

// ---------------------------------------------------------------------------
// LaneRow sub-component
// ---------------------------------------------------------------------------

interface LaneRowProps {
  laneId: string
  lane: LaneState
  isSelected: boolean
  onSelectLane: (laneId: string | null) => void
}

function LaneRow({ laneId, lane, isSelected, onSelectLane }: LaneRowProps): React.ReactElement {
  const [hovered, setHovered] = useState(false)
  const badge = statusBadge(lane.status)

  const baseRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[3],
    padding: `${SPACE[2]} ${SPACE[3]}`,
    cursor: 'pointer',
    boxSizing: 'border-box',
  }

  const rowStyle: React.CSSProperties = isSelected
    ? {
        ...baseRowStyle,
        borderLeft: `2px solid ${COLORS.cyan}`,
        background: 'rgba(0, 229, 255, 0.06)',
      }
    : {
        ...baseRowStyle,
        ...(hovered ? { background: 'rgba(255, 255, 255, 0.02)' } : {}),
      }

  return (
    <div
      data-testid={`lane-row-${laneId}`}
      style={rowStyle}
      onClick={() => onSelectLane(isSelected ? null : laneId)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <StatusDot status={lane.status} />

      {/* Lane name — ellipsis, flex 1 */}
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: '12px',
          color: COLORS.textPrimary,
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          minWidth: 0,
        }}
      >
        {lane.name}
      </span>

      {/* Branch — secondary detail */}
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: '10px',
          color: COLORS.textTertiary,
          flexShrink: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '120px',
        }}
      >
        {lane.branch}
      </span>

      {/* Status badge */}
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: '10px',
          textTransform: 'uppercase',
          borderRadius: '2px',
          padding: `1px ${SPACE[1]}`,
          background: badge.bg,
          color: badge.text,
          ...(badge.glow ? { boxShadow: badge.glow } : {}),
        }}
      >
        {lane.status.toUpperCase()}
      </span>

      {/* Elapsed time */}
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: '11px',
          color: COLORS.textTertiary,
          textAlign: 'right',
          minWidth: '40px',
          flexShrink: 0,
        }}
      >
        {formatElapsed(lane.elapsed_seconds)}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// LaneRegistry component
// ---------------------------------------------------------------------------

export function LaneRegistry({ lanes, selectedLaneId, onSelectLane }: LaneRegistryProps): React.ReactElement {
  // Persisted across renders/prop-updates for this component instance.
  // Every lane keyed by name we've ever observed lives here; incoming
  // updates overwrite matching keys but NEVER remove a key that's simply
  // missing from the latest `lanes` prop (preserve-on-absence).
  const knownLanesRef = useRef<Record<string, LaneState>>({})

  for (const [name, lane] of Object.entries(lanes)) {
    knownLanesRef.current[name] = lane
  }

  const laneEntries = Object.entries(knownLanesRef.current)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Section header */}
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: TRACKING.section,
          color: COLORS.textTertiary,
          padding: `${SPACE[2]} ${SPACE[3]}`,
        }}
      >
        Lane Registry
      </div>

      {/* Empty state */}
      {laneEntries.length === 0 && (
        <div
          style={{
            fontFamily: FONTS.ui,
            fontSize: '12px',
            color: COLORS.textTertiary,
            textAlign: 'center',
            padding: `${SPACE[4]} ${SPACE[3]}`,
          }}
        >
          No lanes launched yet
        </div>
      )}

      {/* Lane rows */}
      {laneEntries.map(([laneId, lane]) => (
        <LaneRow
          key={laneId}
          laneId={laneId}
          lane={lane}
          isSelected={selectedLaneId === laneId}
          onSelectLane={onSelectLane}
        />
      ))}
    </div>
  )
}
