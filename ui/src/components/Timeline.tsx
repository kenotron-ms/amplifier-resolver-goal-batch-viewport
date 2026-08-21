// ---------------------------------------------------------------------------
// Timeline — swimlane timeline panel: legend row, time-axis ticks, an
// optional manager track (tool-call spans as small ticks), and one row per
// lane (bar from start to end/now, per-call tick marks, dashed retry
// overlay), plus a vertical "now" line. Rewritten to match
// "Goal Batch Viewport.dc.html" exactly: percentage-based CSS layout (no
// SVG, no horizontal scroll) rather than the previous SVG/px-per-second
// implementation.
//
// Click-to-toggle, NOT hover: the mockup itself uses a native `title`
// attribute (hover tooltip) for manager span detail, but this project
// explicitly rejected hover-based detail disclosure earlier (see the old
// Timeline.tsx's click-to-toggle span popover). Manager span ticks here use
// the same click-to-toggle popover pattern instead.
// ---------------------------------------------------------------------------

import { useState } from 'react'
import type { LaneState, TimelineSpan, FocusId } from '../types'
import { MANAGER_FOCUS_ID } from '../types'
import { COLORS, FONTS, STATUS_COLORS, hexToRgba, injectGoalBatchKeyframes } from '../constants'
import { formatElapsed } from '../utils/timeFormat'

const LABEL_GUTTER = 132
const TICK_COUNT = 6

export interface TimelineProps {
  lanes: Record<string, LaneState>
  managerSpans: TimelineSpan[]
  showManagerTrack: boolean
  elapsedSeconds: number
  selectedId: FocusId
  onSelect: (id: string) => void
}

/** The scrollable window (seconds) the whole timeline is laid out against.
 *  Matches the mockup's `win()`: at least 300s, or 10s past the current
 *  elapsed time -- whichever is larger, so the "now" line always has a
 *  little breathing room to its right. */
function timelineWindow(elapsedSeconds: number): number {
  return Math.max(300, elapsedSeconds + 10)
}

function pct(value: number, window: number): string {
  return `${(value / window) * 100}%`
}

function timeAxisTicks(elapsedSeconds: number): string[] {
  const ticks: string[] = []
  for (let i = 0; i < TICK_COUNT - 1; i++) {
    ticks.push(formatElapsed((elapsedSeconds / (TICK_COUNT - 1)) * i))
  }
  ticks.push('now')
  return ticks
}

export function Timeline({ lanes, managerSpans, showManagerTrack, elapsedSeconds, selectedId, onSelect }: TimelineProps) {
  injectGoalBatchKeyframes()
  const window = timelineWindow(elapsedSeconds)
  const laneEntries = Object.entries(lanes)
  const [openManagerSpan, setOpenManagerSpan] = useState<number | null>(null)

  return (
    <div
      data-testid="timeline"
      style={{
        flexShrink: 0,
        borderBottom: `1px solid ${COLORS.borderSubtle}`,
        background: COLORS.void,
      }}
    >
      {/* Header: section label + legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          padding: '10px 14px 8px',
        }}
      >
        <span style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary, whiteSpace: 'nowrap' }}>
          Timeline
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '10.5px', color: COLORS.textQuaternary, whiteSpace: 'nowrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: hexToRgba(COLORS.running, 0.35), border: `1px solid ${COLORS.running}` }} />
            running
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: hexToRgba(COLORS.done, 0.25), border: `1px solid ${COLORS.done}` }} />
            done
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: hexToRgba(COLORS.blocked, 0.25), border: `1px solid ${COLORS.blocked}` }} />
            needs input
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '3px', height: '9px', background: COLORS.textTertiary }} />
            tool call
          </span>
        </div>
      </div>

      {laneEntries.length === 0 && !showManagerTrack && (
        <div data-testid="timeline-empty-state" style={{ padding: '12px 14px 20px', fontSize: '12px', color: COLORS.textTertiary, textAlign: 'center' }}>
          Timeline will appear when the manager begins working
        </div>
      )}

      {(laneEntries.length > 0 || showManagerTrack) && (
        <div style={{ display: 'flex', padding: '0 14px 12px', overflow: 'hidden' }}>
          <div style={{ width: LABEL_GUTTER, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0, position: 'relative', overflow: 'hidden' }}>
            {/* Time axis ticks */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '4px',
                fontFamily: FONTS.mono,
                fontSize: '10px',
                color: COLORS.textQuaternary,
                borderBottom: `1px solid ${COLORS.borderSubtle}`,
                paddingBottom: '4px',
                marginBottom: '6px',
                overflow: 'hidden',
              }}
            >
              {timeAxisTicks(elapsedSeconds).map((tick, i) => (
                <span key={i} style={{ minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {tick}
                </span>
              ))}
            </div>

            {/* Manager track (optional) */}
            {showManagerTrack && (
              <div
                data-testid="timeline-manager-row"
                onClick={() => onSelect(MANAGER_FOCUS_ID)}
                style={{ position: 'relative', display: 'flex', alignItems: 'center', height: '28px', cursor: 'pointer' }}
              >
                <div
                  onClick={() => onSelect(MANAGER_FOCUS_ID)}
                  style={{
                    position: 'absolute',
                    left: `-${LABEL_GUTTER}px`,
                    width: `${LABEL_GUTTER - 6}px`,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    fontFamily: FONTS.mono,
                    fontSize: '11px',
                    color: selectedId === MANAGER_FOCUS_ID ? COLORS.textPrimary : COLORS.textSecondary,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: COLORS.running, flexShrink: 0 }} />
                  manager
                </div>
                <div
                  onClick={() => onSelect(MANAGER_FOCUS_ID)}
                  style={{ position: 'relative', flex: 1, height: '18px', borderRadius: '3px', background: 'rgba(36, 36, 36, 0.6)', cursor: 'pointer' }}
                >
                  {managerSpans.map((span, i) => {
                    const start = span.start
                    const end = span.end ?? elapsedSeconds
                    const isOpen = openManagerSpan === i
                    return (
                      <div
                        key={i}
                        data-testid={`manager-span-${i}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpenManagerSpan((prev) => (prev === i ? null : i))
                        }}
                        style={{
                          position: 'absolute',
                          top: '2px',
                          bottom: '2px',
                          borderRadius: '2px',
                          left: pct(start, window),
                          width: pct(Math.max(1, end - start), window),
                          background: hexToRgba(COLORS.running, 0.35),
                          border: `1px solid ${isOpen ? COLORS.cyanHot : COLORS.running}`,
                          cursor: span.label ? 'pointer' : 'default',
                        }}
                      />
                    )
                  })}
                </div>
                {openManagerSpan !== null && managerSpans[openManagerSpan] && (
                  <div
                    data-testid="manager-span-popover"
                    onClick={() => setOpenManagerSpan(null)}
                    style={{
                      position: 'absolute',
                      top: '30px',
                      right: 0,
                      zIndex: 5,
                      background: COLORS.surface3,
                      border: `1px solid ${COLORS.borderAccent}`,
                      borderRadius: '4px',
                      padding: '8px 10px',
                      fontFamily: FONTS.mono,
                      fontSize: '10.5px',
                      color: COLORS.textPrimary,
                      cursor: 'pointer',
                      maxWidth: '320px',
                    }}
                  >
                    {managerSpans[openManagerSpan].label ?? 'tool call'}
                  </div>
                )}
              </div>
            )}

            {/* Lane rows */}
            {laneEntries.map(([laneId, lane]) => {
              const isSelected = selectedId === laneId
              const end = lane.end ?? elapsedSeconds
              const color = STATUS_COLORS[lane.status]
              const fillAlpha = lane.status === 'running' ? 0.28 : 0.2
              return (
                <div
                  key={laneId}
                  data-testid={`timeline-row-${laneId}`}
                  onClick={() => onSelect(laneId)}
                  style={{ position: 'relative', display: 'flex', alignItems: 'center', height: '28px', cursor: 'pointer', opacity: isSelected ? 1 : 0.72 }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `-${LABEL_GUTTER}px`,
                      width: `${LABEL_GUTTER - 6}px`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontFamily: FONTS.mono,
                      fontSize: '11px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: isSelected ? COLORS.textPrimary : COLORS.textSecondary,
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: color,
                        flexShrink: 0,
                        ...(lane.status === 'running' ? { animation: 'goal-batch-pulse 1.8s ease-in-out infinite' } : {}),
                      }}
                    />
                    {lane.short}
                  </div>
                  <div style={{ position: 'relative', flex: 1, height: '18px', borderRadius: '3px', background: 'rgba(36, 36, 36, 0.45)' }}>
                    <div
                      data-testid={`timeline-bar-${laneId}`}
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        borderRadius: '3px',
                        left: pct(lane.start, window),
                        width: pct(Math.max(1, end - lane.start), window),
                        background: hexToRgba(color, fillAlpha),
                        border: `1px solid ${color}`,
                        ...(isSelected ? { boxShadow: '0 0 0 1px rgba(91, 108, 240, 0.25)' } : {}),
                      }}
                    />
                    {lane.ticks.map((tick, i) => (
                      <div
                        key={i}
                        data-testid={`timeline-tick-${laneId}-${i}`}
                        style={{
                          position: 'absolute',
                          top: '4px',
                          bottom: '4px',
                          width: '2px',
                          borderRadius: '1px',
                          background: 'rgba(230, 230, 230, 0.45)',
                          left: pct(tick, window),
                        }}
                      />
                    ))}
                    {lane.retry != null && (
                      <div
                        data-testid={`timeline-retry-${laneId}`}
                        style={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          borderRadius: '3px',
                          left: pct(lane.retry, window),
                          width: pct(Math.max(1, elapsedSeconds - lane.retry), window),
                          background: hexToRgba(COLORS.blocked, 0.18),
                          border: `1px dashed ${COLORS.blocked}`,
                        }}
                      />
                    )}
                  </div>
                </div>
              )
            })}

            {/* Now line */}
            <div
              data-testid="now-line"
              style={{
                position: 'absolute',
                top: '18px',
                bottom: 0,
                width: '1px',
                background: COLORS.running,
                opacity: 0.8,
                left: pct(elapsedSeconds, window),
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Timeline
