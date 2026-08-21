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
// GoalBatch resolver specific types — matches the real state.json shape
// produced by the resolver's manager loop (see PR description / design doc).
// ---------------------------------------------------------------------------

export type LaneStatus = 'running' | 'done' | 'blocked' | 'failed'

export interface InitStep {
  name: string
  status: 'done' | 'active' | 'pending'
}

/** kind of an activity-log entry: what produced it. */
export type ActivityKind = 'dispatch' | 'tool' | 'result' | 'error' | 'status'

export interface ActivityEntry {
  time: string
  kind: ActivityKind
  text: string
  /** Full detail payload (diff, command output, finding text), shown when
   *  the entry is clicked to expand. Click-to-expand, NOT hover. */
  detail?: string
}

export interface DiffFile {
  path: string
  add: number
  del: number
}

/** [toolName, callCount] pairs, ordered by the backend (typically by count desc). */
export type ToolMixEntry = [string, number]

export interface LaneState {
  id: string
  short: string
  status: LaneStatus
  /** Elapsed seconds since batch launch when the lane started. */
  start: number
  /** Elapsed seconds since batch launch when the lane finished, or null if still running. */
  end: number | null
  step: string
  calls: number
  turns: number
  /** Pre-formatted diff summary, e.g. "+218 −46" (note: U+2212 minus sign). */
  diff: string
  pr: string | null
  branch: string
  model: string
  /** Elapsed-seconds offsets of each tool call, for tick-mark rendering. */
  ticks: number[]
  /** Elapsed-seconds start of a retry window, or null if not retrying. */
  retry: number | null
  diff_files: DiffFile[]
  tool_mix: ToolMixEntry[]
  entries: ActivityEntry[]
  terminal: string
  verdict: string | null
  idle_seconds: number
  alive: boolean
  pushed: boolean
  dirty: number
  worktree_path: string
  tmux_session_name: string
  session_id?: string
}

export interface BatchInfo {
  batch: string
  launched_at: number
  manifest_path: string
  lane_count: number
}

export interface ManagerDecision {
  time: string
  lane: string
  text: string
  kind?: string
}

// ---------------------------------------------------------------------------
// Manager timeline (own tool-call spans) — still derived client-side from
// live SSE events (see deriveLiveGoalBatchState below), same as before.
// ---------------------------------------------------------------------------

export interface TimelineSpan {
  start: number
  end?: number
  type: 'thinking' | 'calling' | 'running' | 'completed' | 'failed'
  /** Human-readable detail shown in a click-to-toggle popover (e.g. "bash (2.3s)"). */
  label?: string
}

export interface TimelineLane {
  id: string
  label: string
  spans: TimelineSpan[]
}

/** @deprecated kept only as the shape produced by deriveLiveGoalBatchState's
 *  live narrative derivation for the manager's own activity stream. Prefer
 *  ActivityEntry for anything new. */
export interface NarrativeEntry {
  time: string
  text: string
  type: 'thinking' | 'dispatch' | 'result' | 'error' | 'user' | 'status'
  detail?: string
}

export interface GoalBatchState {
  phase: string
  phase_detail: string
  task_preview: string
  manager_turn: number
  elapsed_seconds: number
  init_steps?: InitStep[]
  batch?: BatchInfo
  lanes: Record<string, LaneState>
  decisions: ManagerDecision[]
  /** Per-entity tool-mix, keyed by lane id or 'manager'. Individual lanes also
   *  carry their own `tool_mix` field (preferred when present); this top-level
   *  map is the source for the manager's tool mix (which has no lane entry). */
  tool_mix: Record<string, ToolMixEntry[]>
  /** Manager's own activity stream, derived live from SSE events (see
   *  deriveLiveGoalBatchState) rather than read from state.json. */
  narrative: NarrativeEntry[]
  /** Manager's own tool-call spans, derived live from SSE events. */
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
      decisions: [],
      tool_mix: {},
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
    batch: (raw['batch'] as BatchInfo | undefined) ?? undefined,
    lanes: (raw['lanes'] as Record<string, LaneState>) ?? {},
    decisions: Array.isArray(raw['decisions']) ? (raw['decisions'] as ManagerDecision[]) : [],
    tool_mix: (raw['tool_mix'] as Record<string, ToolMixEntry[]>) ?? {},
    narrative: Array.isArray(raw['narrative']) ? (raw['narrative'] as NarrativeEntry[]) : [],
    timeline: Array.isArray(raw['timeline']) ? (raw['timeline'] as TimelineLane[]) : [],
  }
}

// ---------------------------------------------------------------------------
// deriveLiveGoalBatchState — overlay phase/manager_turn/narrative computed
// directly from the live SSE `events` prop on top of a state.json-derived
// GoalBatchState.
//
// Why: state.json is a resolver-written snapshot, but `events` is ALREADY
// streamed to the viewport in real time over SSE. Deriving phase/turn/
// narrative from `events` client-side means the manager's own panels update
// instantly as events arrive, with no dependency on the resolver remembering
// to call update_state() and no polling lag waiting for the next state.json
// fetch. `lanes`, `decisions`, and `tool_mix` still come from state.json —
// those are lane-specific/aggregate concerns events alone can't reconstruct.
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
// splitDocRef — pull a trailing doc-path reference (e.g. "docs/rfc-041.md")
// off the end of a goal/task text string, for the Goal bar's mono doc-path
// display. Heuristic: a trailing whitespace-delimited token that looks like
// a path (contains a '/' or a recognized doc extension). No such field
// exists in the backend's state.json today -- this is a presentational
// parse of task_preview, not a structural contract. Returns the original
// text unchanged (with docRef undefined) when no such token is found.
// ---------------------------------------------------------------------------

const _DOC_REF_PATTERN = /(^|\s)(\S+\.(?:md|txt|rst|adoc))$/i

export function splitDocRef(text: string): { text: string; docRef?: string } {
  const match = _DOC_REF_PATTERN.exec(text)
  if (!match) return { text }
  const docRef = match[2]
  const remainder = text.slice(0, match.index + match[1].length).trimEnd()
  return { text: remainder, docRef }
}

// ---------------------------------------------------------------------------
// formatTokenCount — abbreviate a raw token count for the status bar
// (e.g. 12400 -> "12.4k", 950 -> "950").
// ---------------------------------------------------------------------------

export function formatTokenCount(n: number): string {
  if (n < 1000) return String(Math.round(n))
  return `${(n / 1000).toFixed(1)}k`
}

// ---------------------------------------------------------------------------
// Focus selection — the sidebar/timeline/tab-panel/inspector all share one
// "what's focused" concept: either a specific lane id, or the manager. A
// sentinel string (rather than a union type) keeps prop plumbing simple
// across components while remaining impossible to collide with a real lane
// id in practice (lane ids come from git branch/task names).
// ---------------------------------------------------------------------------

export const MANAGER_FOCUS_ID = '__manager__'

export type FocusId = string | null

// ---------------------------------------------------------------------------
// Transcript types — conversation events from child Amplifier sessions.
// Copied verbatim from sibling viewports (amplifier-resolver-dot-graph-viewport).
// Retained (with TranscriptView.tsx) for future re-wiring, but not rendered
// from the main viewport composition today -- see GoalBatchViewport.tsx.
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
