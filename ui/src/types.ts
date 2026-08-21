// ---------------------------------------------------------------------------
// ViewportProps — the contract between the shell and the viewport
// Matches the platform's ViewportProps interface (copied verbatim from
// sibling viewports — this is a stable, ecosystem-wide contract).
// ---------------------------------------------------------------------------

export interface ResolverEvent {
  type: string
  timestamp?: string
  data?: Record<string, unknown>
  [key: string]: unknown
}

export type InstanceStatusEnum =
  | 'created'
  | 'starting'
  | 'running'
  | 'awaiting_input'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'cancelled'

export interface InputRequest {
  request_id: string
  status: 'pending' | 'answered'
  description?: string
  schema: Record<string, unknown>
  created_at?: string
  responded_at?: string
  response?: unknown
  [key: string]: unknown
}

export interface ViewportProps {
  instanceId: string
  resolverName: string
  events: ResolverEvent[]
  state: Record<string, unknown>
  status: InstanceStatusEnum
  inputRequests: InputRequest[]
  sendMessage: (type: string, data?: Record<string, unknown>) => void
  fetchData: (path: string) => Promise<string>
  fetchWorkspaceFile?: (path: string) => Promise<string>
  /**
   * True when the resolver container is ready to serve data requests.
   * Optional for backward compatibility — viewports that don't consume
   * this prop behave exactly as before.
   */
  containerReady?: boolean
}

// ---------------------------------------------------------------------------
// GoalBatch resolver specific types
// ---------------------------------------------------------------------------

export interface LaneState {
  name: string
  tmux_session_name: string
  worktree_path: string
  branch: string
  phase: string
  status: 'launched' | 'running' | 'completed' | 'failed'
  session_id?: string
  started_at: string
  elapsed_seconds: number
  error?: string
}

export interface InitStep {
  name: string
  status: 'done' | 'active' | 'pending'
}

export interface NarrativeEntry {
  time: string
  text: string
  type: 'thinking' | 'dispatch' | 'result' | 'error' | 'user' | 'status'
  /** Full tool input/output preview, shown when the entry is clicked to expand. */
  detail?: string
}

export interface TimelineSpan {
  start: number
  end?: number
  type: 'thinking' | 'calling' | 'running' | 'completed' | 'failed'
  /** Human-readable detail shown as a hover tooltip (e.g. "bash (2.3s)"). */
  label?: string
}

export interface TimelineLane {
  id: string
  label: string
  spans: TimelineSpan[]
}

export interface GoalBatchState {
  phase: string
  phase_detail: string
  task_preview: string
  manager_turn: number
  elapsed_seconds: number
  init_steps?: InitStep[]
  lanes: Record<string, LaneState>
  narrative: NarrativeEntry[]
  timeline: TimelineLane[]
}

// ---------------------------------------------------------------------------
// parseGoalBatchState — safely extract GoalBatchState from generic state.
// Mirrors the defensive-parsing pattern used by sibling viewports
// (e.g. orchestrator-viewport's parseOrchestratorState).
// ---------------------------------------------------------------------------

export function parseGoalBatchState(raw: Record<string, unknown>): GoalBatchState {
  if (!raw || typeof raw !== 'object') {
    return {
      phase: 'initializing',
      phase_detail: '',
      task_preview: '',
      manager_turn: 0,
      elapsed_seconds: 0,
      lanes: {},
      narrative: [],
      timeline: [],
    }
  }

  return {
    phase: (raw['phase'] as string) ?? 'initializing',
    phase_detail: (raw['phase_detail'] as string) ?? '',
    task_preview: (raw['task_preview'] as string) ?? '',
    manager_turn: (raw['manager_turn'] as number) ?? 0,
    elapsed_seconds: (raw['elapsed_seconds'] as number) ?? 0,
    init_steps: Array.isArray(raw['init_steps']) ? (raw['init_steps'] as InitStep[]) : undefined,
    lanes: (raw['lanes'] as Record<string, LaneState>) ?? {},
    narrative: Array.isArray(raw['narrative']) ? (raw['narrative'] as NarrativeEntry[]) : [],
    timeline: Array.isArray(raw['timeline']) ? (raw['timeline'] as TimelineLane[]) : [],
  }
}

// ---------------------------------------------------------------------------
// deriveLiveGoalBatchState — overlay phase/manager_turn/narrative computed
// directly from the live SSE `events` prop on top of a state.json-derived
// GoalBatchState.
//
// Why: state.json is a resolver-written snapshot (see PR mirroring manager
// activity into state.json via emitter.update_state()). But `events` is
// ALREADY streamed to the viewport in real time over SSE -- the Activity tab
// renders it live. Deriving phase/turn/narrative from `events` client-side
// means these panels update instantly as events arrive, with no dependency
// on the resolver remembering to call update_state() and no polling lag
// waiting for the next state.json fetch. `lanes` and `timeline` still come
// from state.json (report_lane_status is a separate, lane-specific
// resolver-side concern that events alone can't reconstruct).
// ---------------------------------------------------------------------------

const _NARRATIVE_EVENT_TYPES = new Set([
  'goal_batch.manager_tool_call',
  'goal_batch.manager_tool_result',
])

function _narrativeTypeFor(eventType: string, success: boolean): NarrativeEntry['type'] {
  if (eventType === 'goal_batch.manager_tool_call') return 'dispatch'
  return success ? 'result' : 'error'
}

function _narrativeTextFor(eventType: string, data: Record<string, unknown>): string {
  const tool = typeof data['tool'] === 'string' ? (data['tool'] as string) : 'tool'
  if (eventType === 'goal_batch.manager_tool_call') return `Calling ${tool}`
  const success = data['success'] !== false
  return `${tool} ${success ? 'succeeded' : 'failed'}`
}

export function deriveLiveGoalBatchState(
  events: ResolverEvent[],
  fallback: GoalBatchState,
): GoalBatchState {
  let phase = fallback.phase
  let manager_turn = fallback.manager_turn
  const narrative: NarrativeEntry[] = []

  // Timeline derivation: pair each manager_tool_call with the next
  // manager_tool_result (FIFO -- the manager dispatches then awaits, so calls
  // and results interleave in emission order even when several calls fire
  // before their results land). Spans are in seconds elapsed since the FIRST
  // event overall, matching the coordinate system Timeline.tsx expects
  // (elapsedSeconds prop measures from instance start, so anchoring to the
  // first observed event is the closest client-side approximation).
  const spans: TimelineSpan[] = []
  const openCalls: { start: number; tool: string }[] = []
  let originMs: number | null = null
  let lastElapsed = 0

  function elapsedSecondsFor(timestamp: unknown): number {
    if (typeof timestamp !== 'string') return lastElapsed
    const ms = new Date(timestamp).getTime()
    if (Number.isNaN(ms)) return lastElapsed
    if (originMs === null) originMs = ms
    return (ms - originMs) / 1000
  }

  for (const event of events) {
    // The backend's SSE payload field is `event_type`, not `type` -- the
    // ResolverEvent.type declaration is aspirational/unused by real events;
    // `[key: string]: unknown` is where the actual field lives. Confirmed via
    // direct SSE inspection: {"event_type":"goal_batch.manager_turn",...}.
    const eventType = (event['event_type'] ?? event['type']) as string | undefined
    const data = (event['data'] as Record<string, unknown> | undefined) ?? {}
    const t = elapsedSecondsFor(event['timestamp'])
    lastElapsed = Math.max(lastElapsed, t)

    if (eventType === 'resolver:phase' && typeof data['phase'] === 'string') {
      phase = data['phase']
    }
    if (eventType === 'goal_batch.manager_turn' && typeof data['turn'] === 'number') {
      manager_turn = data['turn']
    }
    if (eventType && _NARRATIVE_EVENT_TYPES.has(eventType)) {
      // input_preview (dispatch) / result_preview (result) carry the full
      // tool invocation text -- truncated server-side already, so safe to
      // show verbatim as the click-to-expand detail.
      const detailRaw =
        eventType === 'goal_batch.manager_tool_call'
          ? data['input_preview']
          : data['result_preview']
      narrative.push({
        time: (event['timestamp'] as string) ?? '',
        text: _narrativeTextFor(eventType, data),
        type: _narrativeTypeFor(eventType, data['success'] !== false),
        detail:
          typeof detailRaw === 'string' && detailRaw.trim().length > 0
            ? detailRaw
            : undefined,
      })
    }
    if (eventType === 'goal_batch.manager_tool_call') {
      const tool = typeof data['tool'] === 'string' ? (data['tool'] as string) : 'tool'
      openCalls.push({ start: t, tool })
    } else if (eventType === 'goal_batch.manager_tool_result') {
      const call = openCalls.shift()
      if (call !== undefined) {
        const success = data['success'] !== false
        const durationS = Math.max(0, t - call.start)
        spans.push({
          start: call.start,
          end: t,
          type: success ? 'completed' : 'failed',
          label: `${call.tool} \u2014 ${success ? 'succeeded' : 'failed'} (${durationS.toFixed(1)}s)`,
        })
      }
    }
  }
  // Any calls still awaiting a result render as an in-flight span with no end.
  for (const call of openCalls) {
    spans.push({ start: call.start, type: 'calling', label: `${call.tool} \u2014 in progress` })
  }

  const derivedTimeline: TimelineLane[] =
    spans.length > 0 ? [{ id: 'manager', label: 'Manager', spans }] : fallback.timeline

  return {
    ...fallback,
    phase,
    manager_turn,
    // Prefer live-derived narrative when events are present; state.json's
    // narrative (if any) remains the fallback for the pre-events-arriving
    // window and for resolvers that don't emit these event types.
    narrative: narrative.length > 0 ? narrative : fallback.narrative,
    timeline: derivedTimeline,
    // elapsed_seconds anchors Timeline.tsx's own origin/now-line math to the
    // same coordinate system used above; fall back to state.json's value
    // when no events have been observed yet.
    elapsed_seconds: events.length > 0 ? lastElapsed : fallback.elapsed_seconds,
  }
}

// ---------------------------------------------------------------------------
// Transcript types — conversation events from child Amplifier sessions.
// Copied verbatim from sibling viewports (amplifier-resolver-dot-graph-viewport).
// ---------------------------------------------------------------------------

export interface TranscriptEvent {
  ts: string
  event: string
  session_id?: string
  data: Record<string, unknown>
}

export interface TranscriptResponse {
  session_id: string
  events: TranscriptEvent[]
  meta: {
    total_raw_events: number
    extracted_events: number
    extraction_ms: number
  }
}
