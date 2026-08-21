// ---------------------------------------------------------------------------
// LaneSidebar — left column (288px): scrollable lane cards + a pinned
// Manager card at the bottom. Replaces the old LaneRegistry.tsx.
//
// PRESERVE-ON-ABSENCE: a lane whose tmux session has torn down after
// completion must still render using its last observed state, not disappear
// from the sidebar. We keep a ref of every lane keyed by id we've ever seen
// and merge in updates — entries are never deleted just because a given
// state update omits them. (Carried over from the old LaneRegistry.)
//
// Selection: clicking a lane or the manager card always sets focus to that
// entity (no toggle-off) — the mockup's own click handlers always assign
// `sel`, and the rest of the layout (timeline, tab panel, inspector) assumes
// something is always focused. This differs from the old LaneRegistry, which
// toggled selection off on a repeat click; that pattern doesn't fit a layout
// where "nothing focused" has no visual representation.
// ---------------------------------------------------------------------------

import { useRef } from 'react'
import type { LaneState, FocusId } from '../types'
import { MANAGER_FOCUS_ID } from '../types'
import { COLORS, FONTS, STATUS_COLORS, injectGoalBatchKeyframes } from '../constants'
import { formatElapsed } from '../utils/timeFormat'

export interface LaneSidebarProps {
  lanes: Record<string, LaneState>
  /** Total lane count intended for the batch (e.g. batch.lane_count). Falls
   *  back to the number of lanes currently known when not provided. */
  laneCount?: number
  selectedId: FocusId
  onSelect: (id: string) => void
  nowSeconds: number
  managerTodos?: { done: number; total: number }
  managerCalls: number
}

function laneDuration(lane: LaneState, nowSeconds: number): string {
  const end = lane.end ?? nowSeconds
  return formatElapsed(Math.max(0, end - lane.start))
}

function prLabel(lane: LaneState): { label: string; color: string } {
  if (lane.pr) return { label: lane.pr, color: COLORS.diffAdd }
  if (lane.status === 'blocked') return { label: 'push blocked', color: COLORS.blocked }
  return { label: 'no PR yet', color: COLORS.textQuaternary }
}

interface LaneCardProps {
  laneId: string
  lane: LaneState
  isSelected: boolean
  nowSeconds: number
  onSelect: (id: string) => void
}

function LaneCard({ laneId, lane, isSelected, nowSeconds, onSelect }: LaneCardProps) {
  const color = STATUS_COLORS[lane.status]
  const pr = prLabel(lane)

  return (
    <div
      data-testid={`lane-card-${laneId}`}
      onClick={() => onSelect(laneId)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        padding: '9px 10px',
        marginBottom: '4px',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'all 120ms ease-out',
        border: `1px solid ${isSelected ? 'rgba(91, 108, 240, 0.45)' : COLORS.borderSubtle}`,
        background: isSelected ? COLORS.surface3 : 'transparent',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            flexShrink: 0,
            background: color,
            ...(lane.status === 'running' ? { animation: 'goal-batch-pulse 1.8s ease-in-out infinite' } : {}),
          }}
        />
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: '12.5px',
            fontWeight: 500,
            color: COLORS.textPrimary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            minWidth: 0,
          }}
        >
          {lane.id}
        </span>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: '11px',
            color: COLORS.textTertiary,
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
          }}
        >
          {laneDuration(lane, nowSeconds)}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingLeft: '14px' }}>
        <span
          style={{
            fontSize: '12px',
            lineHeight: 1.4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: lane.status === 'blocked' ? COLORS.blocked : COLORS.textSecondary,
          }}
        >
          {lane.step}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          paddingLeft: '14px',
          minWidth: 0,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          fontFamily: FONTS.mono,
          fontSize: '10.5px',
          color: COLORS.textQuaternary,
        }}
      >
        <span>{lane.calls} calls</span>
        <span>{lane.diff}</span>
        <span style={{ color: pr.color }}>{pr.label}</span>
      </div>
    </div>
  )
}

export function LaneSidebar({ lanes, laneCount, selectedId, onSelect, nowSeconds, managerTodos, managerCalls }: LaneSidebarProps) {
  injectGoalBatchKeyframes()

  // Persisted across renders/prop-updates for this component instance.
  // Every lane keyed by id we've ever observed lives here; incoming updates
  // overwrite matching keys but NEVER remove a key that's simply missing
  // from the latest `lanes` prop (preserve-on-absence).
  const knownLanesRef = useRef<Record<string, LaneState>>({})
  for (const [id, lane] of Object.entries(lanes)) {
    knownLanesRef.current[id] = lane
  }
  const laneEntries = Object.entries(knownLanesRef.current)
  const parallelCount = laneCount ?? laneEntries.length
  const isManagerSelected = selectedId === MANAGER_FOCUS_ID

  return (
    <div
      style={{
        width: '288px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        borderRight: `1px solid ${COLORS.borderSubtle}`,
        background: COLORS.void,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
        }}
      >
        <span style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary }}>Lanes</span>
        <span style={{ fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.textQuaternary }}>{parallelCount} parallel</span>
      </div>

      <div className="amp-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '6px' }}>
        {laneEntries.length === 0 && (
          <div style={{ fontFamily: FONTS.ui, fontSize: '12px', color: COLORS.textTertiary, textAlign: 'center', padding: '16px 12px' }}>
            No lanes launched yet
          </div>
        )}
        {laneEntries.map(([laneId, lane]) => (
          <LaneCard key={laneId} laneId={laneId} lane={lane} isSelected={selectedId === laneId} nowSeconds={nowSeconds} onSelect={onSelect} />
        ))}
      </div>

      <div
        style={{
          flexShrink: 0,
          borderTop: `1px solid ${COLORS.borderSubtle}`,
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.textTertiary }}>Manager</div>
        <div
          data-testid="manager-card"
          onClick={() => onSelect(MANAGER_FOCUS_ID)}
          style={{
            padding: '8px 10px',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 120ms ease-out',
            border: `1px solid ${isManagerSelected ? 'rgba(91, 108, 240, 0.45)' : COLORS.borderSubtle}`,
            background: isManagerSelected ? COLORS.surface3 : 'transparent',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: COLORS.textPrimary }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: COLORS.running, flexShrink: 0 }} />
            <span style={{ flex: 1 }}>
              orchestrating{managerTodos ? ` \u00b7 ${managerTodos.done}/${managerTodos.total} todos` : ''}
            </span>
            <span style={{ fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.textTertiary }}>{managerCalls} calls</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LaneSidebar
