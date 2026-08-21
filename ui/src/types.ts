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
}

export interface TimelineSpan {
  start: number
  end?: number
  type: 'thinking' | 'calling' | 'running' | 'completed' | 'failed'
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
