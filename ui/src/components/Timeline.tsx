// ---------------------------------------------------------------------------
// Timeline — SVG swimlane timeline rendering GoalBatchState.timeline.
// Adapted from amplifier-resolver-orchestrator-viewport's SwimlaneTimeline.tsx
// (trimmed: no zoom/follow toolbar — same visual language: labeled swimlanes,
// a time axis, colored span bars per lane type, and a "now" marker).
// ---------------------------------------------------------------------------

import { useState } from 'react'
import type { TimelineLane } from '../types'
import { COLORS, FONTS, SPAN_COLORS } from '../constants'
import { formatTimestamp } from '../utils/timeFormat'

// ---------------------------------------------------------------------------
// Layout constants
// ---------------------------------------------------------------------------

export const LANE_HEIGHT = 32
export const LANE_GAP = 4
export const BAR_HEIGHT = 24
export const LABEL_WIDTH = 120
export const TIME_AXIS_HEIGHT = 24
export const PX_PER_SEC = 4

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Finds the minimum span.start value (seconds) across all lanes. Returns 0 if none. */
export function findOrigin(lanes: TimelineLane[]): number {
  let minStart = Infinity
  for (const lane of lanes) {
    for (const span of lane.spans) {
      if (span.start < minStart) minStart = span.start
    }
  }
  return minStart === Infinity ? 0 : minStart
}

/** Sort lanes so the manager lane (id === 'manager') is always first. */
export function sortLanes(lanes: TimelineLane[]): TimelineLane[] {
  return [...lanes].sort((a, b) => {
    if (a.id === 'manager') return -1
    if (b.id === 'manager') return 1
    return 0
  })
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface TimelineProps {
  timeline: TimelineLane[]
  elapsedSeconds: number
  selectedLaneId: string | null
  onSelectLane: (laneId: string | null) => void
}

// ---------------------------------------------------------------------------
// Timeline component
// ---------------------------------------------------------------------------

export function Timeline({ timeline, elapsedSeconds, selectedLaneId, onSelectLane }: TimelineProps): React.ReactElement {
  const sortedLanes = sortLanes(timeline)
  const laneCount = sortedLanes.length
  const originOffset = findOrigin(timeline)
  const totalSeconds = Math.max(elapsedSeconds, 10)
  const originMs = Date.now() - elapsedSeconds * 1000
  const svgWidth = Math.max(1, (totalSeconds - originOffset) * PX_PER_SEC + 50)
  const svgHeight = TIME_AXIS_HEIGHT + laneCount * (LANE_HEIGHT + LANE_GAP)
  const nowX = Math.max(0, (elapsedSeconds - originOffset) * PX_PER_SEC)

  // Click-to-open detail popover, keyed by "laneId-spanIndex". Click the same
  // span again (or click elsewhere) to close. Replaces the earlier
  // hover-<title> approach -- a "?" cursor on hover doesn't read as
  // interactive, and touch/tablet users can't hover at all.
  const [openSpanKey, setOpenSpanKey] = useState<string | null>(null)
  const openSpan =
    openSpanKey != null
      ? (() => {
          for (const lane of sortedLanes) {
            const idx = lane.spans.findIndex((_, si) => `${lane.id}-${si}` === openSpanKey)
            if (idx !== -1) return { lane, span: lane.spans[idx], si: idx }
          }
          return null
        })()
      : null

  return (
    <div
      data-testid="timeline"
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: COLORS.void,
      }}
    >
      {/* Section header */}
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: COLORS.textSecondary,
          padding: '8px 12px',
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
          flexShrink: 0,
        }}
      >
        Timeline
      </div>

      {/* Empty state */}
      {sortedLanes.length === 0 && (
        <div
          data-testid="timeline-empty-state"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTS.ui,
            fontSize: '12px',
            color: COLORS.textTertiary,
            textAlign: 'center',
          }}
        >
          Timeline will appear when the manager begins working
        </div>
      )}

      {sortedLanes.length > 0 && (
        <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'auto', position: 'relative' }}>
          {/* Click-to-open detail popover for the selected span. Positioned
              relative to this scroll container rather than the SVG itself so
              it doesn't get clipped by the SVG's own bounds/scroll. */}
          {openSpan && (
            <div
              data-testid="timeline-span-popover"
              onClick={() => setOpenSpanKey(null)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                zIndex: 5,
                background: COLORS.surface3,
                border: `1px solid ${COLORS.borderAccent}`,
                borderRadius: '4px',
                padding: '8px 10px',
                fontFamily: FONTS.mono,
                fontSize: '10.5px',
                color: COLORS.textPrimary ?? '#FFFFFF',
                boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
                cursor: 'pointer',
                maxWidth: '320px',
              }}
            >
              <div style={{ color: COLORS.cyan, fontWeight: 600, marginBottom: '2px' }}>
                {openSpan.span.label}
              </div>
              <div style={{ color: COLORS.textSecondary, fontSize: '10px' }}>
                Lane: {openSpan.lane.label} · click to close
              </div>
            </div>
          )}

          {/* Fixed lane labels column */}
          <div
            data-testid="lane-labels"
            style={{
              width: LABEL_WIDTH,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              background: COLORS.surface1,
              borderRight: `1px solid ${COLORS.borderSubtle}`,
            }}
          >
            <div style={{ height: TIME_AXIS_HEIGHT, flexShrink: 0, borderBottom: `1px solid ${COLORS.borderSubtle}` }} />
            {sortedLanes.map(lane => {
              const isSelected = selectedLaneId === lane.id
              const isManager = lane.id === 'manager'
              return (
                <div
                  key={lane.id}
                  data-testid={`lane-label-${lane.id}`}
                  onClick={() => {
                    if (!isManager) onSelectLane(isSelected ? null : lane.id)
                  }}
                  style={{
                    height: LANE_HEIGHT + LANE_GAP,
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '6px',
                    paddingRight: '4px',
                    cursor: isManager ? 'default' : 'pointer',
                    fontFamily: FONTS.mono,
                    fontSize: '11px',
                    color: isSelected ? COLORS.textAccent : COLORS.textSecondary,
                    borderLeft: isSelected ? `2px solid ${COLORS.borderAccent}` : '2px solid transparent',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {lane.label}
                </div>
              )
            })}
          </div>

          {/* Scrollable SVG area */}
          <svg data-testid="timeline-svg" width={svgWidth} height={svgHeight} style={{ display: 'block' }}>
            {/* Alternating lane backgrounds */}
            {sortedLanes.map((lane, i) => {
              const y = TIME_AXIS_HEIGHT + i * (LANE_HEIGHT + LANE_GAP)
              const bg = i % 2 === 0 ? COLORS.surface1 : COLORS.surface2
              return <rect key={lane.id} x={0} y={y} width={svgWidth} height={LANE_HEIGHT + LANE_GAP} fill={bg} opacity={0.5} />
            })}

            {/* Time axis background */}
            <rect x={0} y={0} width={svgWidth} height={TIME_AXIS_HEIGHT} fill={COLORS.surface1} />

            {/* Spans per lane */}
            {sortedLanes.map((lane, i) => {
              const laneY = TIME_AXIS_HEIGHT + i * (LANE_HEIGHT + LANE_GAP)
              const barY = laneY + Math.floor((LANE_HEIGHT + LANE_GAP - BAR_HEIGHT) / 2)
              return (
                <g key={lane.id} data-testid={`timeline-lane-${lane.id}`}>
                  {lane.spans.map((span, si) => {
                    const startSec = span.start - originOffset
                    const endSec = span.end != null ? span.end - originOffset : elapsedSeconds - originOffset
                    const x = startSec * PX_PER_SEC
                    const w = Math.max(2, (endSec - startSec) * PX_PER_SEC)
                    const colors = SPAN_COLORS[span.type] ?? SPAN_COLORS.launched
                    const spanKey = `${lane.id}-${si}`
                    const isOpen = openSpanKey === spanKey
                    return (
                      <rect
                        key={si}
                        data-testid={`timeline-span-${lane.id}-${si}`}
                        x={x}
                        y={barY}
                        width={w}
                        height={BAR_HEIGHT}
                        fill={colors.fill}
                        fillOpacity={parseFloat(colors.fillOpacity)}
                        stroke={isOpen ? COLORS.textAccent : colors.stroke}
                        strokeWidth={isOpen ? 2 : parseFloat(colors.strokeWidth)}
                        strokeOpacity={parseFloat(colors.strokeOpacity)}
                        rx={2}
                        style={{ cursor: span.label ? 'pointer' : 'default' }}
                        onClick={() => {
                          if (!span.label) return
                          setOpenSpanKey((prev) => (prev === spanKey ? null : spanKey))
                        }}
                      />
                    )
                  })}
                </g>
              )
            })}

            {/* Time axis tick labels (start + now) */}
            <text x={4} y={TIME_AXIS_HEIGHT - 6} fill={COLORS.textTertiary} fontFamily={FONTS.mono} fontSize={9}>
              {formatTimestamp(new Date(originMs + originOffset * 1000).toISOString())}
            </text>

            {/* Now line */}
            <line data-testid="now-line" x1={nowX} y1={0} x2={nowX} y2={svgHeight} stroke={COLORS.cyan} strokeWidth={1.5} opacity={0.85} />
          </svg>
        </div>
      )}
    </div>
  )
}
