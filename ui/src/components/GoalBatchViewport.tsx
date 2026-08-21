// ---------------------------------------------------------------------------
// GoalBatchViewport — root viewport component composing TopBar, GoalBar,
// LaneSidebar, Timeline, TabPanel, Inspector, and StatusBar to match
// "Goal Batch Viewport.dc.html" exactly.
//
// Design decisions made where the mockup/data contract was ambiguous (see
// PR description / final report for the full list):
//  - repo name: derived from batch.manifest_path's parent directory (falls
//    back to batch.batch, then a generic placeholder) -- no dedicated field
//    exists in the schema for this.
//  - short commit sha: no field in the schema provides this; omitted.
//  - manager "N/M todos": no field in the schema provides this; omitted
//    (LaneSidebar/Inspector render gracefully without it).
//  - token counts (input/output): no field in the schema provides this
//    today; StatusBar shows 0 until the backend adds one.
//  - "needs your input" attention text: uses lane.verdict when present
//    (closest semantic match to "blocking finding text"), falling back to
//    lane.step.
//  - default focus: the first lane found, or the manager if there are no
//    lanes yet -- the mockup always has something focused, so "no
//    selection" isn't a representable state here.
// ---------------------------------------------------------------------------

import { useMemo, useState } from 'react'
import type { ViewportProps, ActivityEntry } from '../types'
import { parseGoalBatchState, deriveLiveGoalBatchState, MANAGER_FOCUS_ID } from '../types'
import { COLORS, STATUS_COLORS } from '../constants'
import { formatElapsed } from '../utils/timeFormat'
import { useKnownRecord } from '../utils/useKnownRecord'
import { TopBar } from './TopBar'
import { GoalBar, type Tally } from './GoalBar'
import { LaneSidebar } from './LaneSidebar'
import { Timeline } from './Timeline'
import { TabPanel } from './TabPanel'
import { Inspector, type InspectorAttention, type InspectorFact } from './Inspector'
import { StatusBar } from './StatusBar'

export type GoalBatchViewportProps = Pick<
  ViewportProps,
  'instanceId' | 'state' | 'events' | 'status' | 'fetchWorkspaceFile' | 'containerReady'
> & {
  /** Toggle the manager's own tool-call track in the timeline. Default true. */
  showManagerTrack?: boolean
  /** Toggle the right-hand inspector column. Default true. */
  showInspector?: boolean
}

function repoNameFrom(manifestPath: string | undefined, batchName: string | undefined): string {
  if (manifestPath) {
    const parts = manifestPath.split('/').filter(Boolean)
    // Drop the manifest filename itself, take the parent directory name.
    const dir = parts[parts.length - 2]
    if (dir) return dir
  }
  return batchName ?? 'workspace'
}

/** Normalize the manager's own live-derived narrative (NarrativeEntry, with
 *  a `type` field that can be 'thinking'/'user') into the ActivityEntry
 *  shape (`kind`, restricted to the 5-value union) used everywhere else. */
function narrativeToActivity(entries: { time: string; text: string; type: string; detail?: string }[]): ActivityEntry[] {
  return entries.map((e) => ({
    time: e.time,
    text: e.text,
    detail: e.detail,
    kind:
      e.type === 'dispatch' || e.type === 'result' || e.type === 'error' || e.type === 'status'
        ? e.type
        : 'status',
  }))
}

export function GoalBatchViewport({ state, events, status }: GoalBatchViewportProps): React.ReactElement {
  // Phase/manager_turn/narrative/manager-timeline are derived live from the
  // SSE `events` prop (already streaming in real time). `lanes`, `batch`,
  // `decisions`, and `tool_mix` still come from state.json -- those are
  // lane-specific/aggregate concerns events alone can't reconstruct.
  const goalBatchState = useMemo(
    () => deriveLiveGoalBatchState(events ?? [], parseGoalBatchState(state)),
    [events, state],
  )

  const knownLanes = useKnownRecord(goalBatchState.lanes)
  const laneIds = Object.keys(knownLanes)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const effectiveSelectedId = selectedId ?? laneIds[0] ?? MANAGER_FOCUS_ID
  const focusedLane = effectiveSelectedId !== MANAGER_FOCUS_ID ? knownLanes[effectiveSelectedId] : undefined

  const elapsedSeconds = goalBatchState.elapsed_seconds

  // -- Top bar --------------------------------------------------------------
  const repoName = repoNameFrom(goalBatchState.batch?.manifest_path, goalBatchState.batch?.batch)
  const isLive = status === 'running' || status === 'starting'
  const statusLabel = (status ?? 'running').replace(/_/g, ' ')

  // -- Goal bar tallies -------------------------------------------------------
  const doneCount = laneIds.filter((id) => knownLanes[id].status === 'done').length
  const runningCount = laneIds.filter((id) => knownLanes[id].status === 'running').length
  const blockedCount = laneIds.filter((id) => knownLanes[id].status === 'blocked').length
  const failedCount = laneIds.filter((id) => knownLanes[id].status === 'failed').length
  const totalIntended = goalBatchState.batch?.lane_count ?? laneIds.length
  const queuedCount = Math.max(0, totalIntended - laneIds.length)

  const tallies: Tally[] = [
    { label: 'done', n: doneCount, color: STATUS_COLORS.done },
    { label: 'running', n: runningCount, color: STATUS_COLORS.running },
    { label: 'needs input', n: blockedCount, color: STATUS_COLORS.blocked },
    { label: 'queued', n: queuedCount, color: COLORS.textQuaternary },
  ]
  if (failedCount > 0) {
    tallies.push({ label: 'failed', n: failedCount, color: STATUS_COLORS.failed })
  }

  // -- Manager summary --------------------------------------------------------
  const managerSpans = goalBatchState.timeline.find((l) => l.id === 'manager')?.spans ?? []
  const managerCalls = managerSpans.length
  const managerToolMix = goalBatchState.tool_mix['manager'] ?? []
  const managerEntries = narrativeToActivity(goalBatchState.narrative)

  // -- Focused entity: activity/diff/terminal/tool-mix/facts -----------------
  const focusTitle = focusedLane ? focusedLane.id : 'manager'
  const focusBranch = focusedLane ? focusedLane.branch : 'main'

  const entries: ActivityEntry[] = focusedLane ? focusedLane.entries : managerEntries
  const diffFiles = focusedLane ? focusedLane.diff_files : []
  const terminal = focusedLane ? focusedLane.terminal : ''
  const toolMix = focusedLane ? (focusedLane.tool_mix.length > 0 ? focusedLane.tool_mix : (goalBatchState.tool_mix[effectiveSelectedId] ?? [])) : managerToolMix

  const facts: InspectorFact[] = focusedLane
    ? [
        { k: 'status', v: focusedLane.status, color: STATUS_COLORS[focusedLane.status] },
        { k: 'elapsed', v: formatElapsed(Math.max(0, (focusedLane.end ?? elapsedSeconds) - focusedLane.start)) },
        { k: 'model', v: focusedLane.model, color: '#c084fc' },
        { k: 'worktree', v: focusedLane.branch },
        { k: 'diff', v: focusedLane.diff },
        { k: 'tool calls', v: String(focusedLane.calls) },
      ]
    : [
        { k: 'status', v: 'orchestrating', color: COLORS.textAccent },
        { k: 'elapsed', v: formatElapsed(elapsedSeconds) },
        { k: 'lanes', v: `${laneIds.length} dispatched` },
      ]

  // -- Attention alert: first blocked lane, if any ---------------------------
  const blockedLaneEntry = laneIds.map((id) => knownLanes[id]).find((l) => l.status === 'blocked')
  const attention: InspectorAttention | undefined = blockedLaneEntry
    ? { laneId: blockedLaneEntry.id, text: blockedLaneEntry.verdict ?? blockedLaneEntry.step }
    : undefined

  // -- Status bar -------------------------------------------------------------
  const toolCallTotal = laneIds.reduce((acc, id) => acc + knownLanes[id].calls, 0) + managerCalls

  return (
    <div
      data-testid="goal-batch-viewport"
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: COLORS.void,
        color: COLORS.textPrimary,
        overflow: 'hidden',
      }}
    >
      <TopBar repoName={repoName} isLive={isLive} statusLabel={statusLabel} elapsedSeconds={elapsedSeconds} />
      <GoalBar taskPreview={goalBatchState.task_preview} tallies={tallies} />

      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <LaneSidebar
          lanes={knownLanes}
          laneCount={goalBatchState.batch?.lane_count}
          selectedId={effectiveSelectedId}
          onSelect={setSelectedId}
          nowSeconds={elapsedSeconds}
          managerCalls={managerCalls}
        />

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <Timeline
            lanes={knownLanes}
            managerSpans={managerSpans}
            showManagerTrack={true}
            elapsedSeconds={elapsedSeconds}
            selectedId={effectiveSelectedId}
            onSelect={setSelectedId}
          />
          <TabPanel focusTitle={focusTitle} focusBranch={focusBranch} entries={entries} diffFiles={diffFiles} terminal={terminal} />
        </div>

        <Inspector visible={true} attention={attention} focusTitle={focusTitle} facts={facts} toolMix={toolMix} decisions={goalBatchState.decisions} />
      </div>

      <StatusBar
        isLive={isLive}
        model={focusedLane?.model ?? 'manager'}
        inputTokens={0}
        outputTokens={0}
        toolCallTotal={toolCallTotal}
        hint="click a lane to focus \u00b7 click an entry to expand"
      />
    </div>
  )
}

export default GoalBatchViewport
