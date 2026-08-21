import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { GoalBatchState, LaneState } from '../types'
import { GoalBatchViewport } from '../components/GoalBatchViewport'

function makeLane(overrides?: Partial<LaneState>): LaneState {
  return {
    id: 'auth-rate-limit-fix',
    short: 'auth-rate-limit',
    status: 'running',
    start: 5,
    end: null,
    step: 'step 3/5 \u00b7 pytest tests/test_rate_limit.py',
    calls: 34,
    turns: 21,
    diff: '+218 \u221246',
    pr: null,
    branch: 'lane/auth-rate-limit',
    model: 'sonnet-4.5',
    ticks: [12, 28, 44],
    retry: null,
    diff_files: [{ path: 'src/auth/limiter.py', add: 128, del: 31 }],
    tool_mix: [['edit', 14]],
    entries: [{ time: '14:22:05', kind: 'dispatch', text: 'Lane launched' }],
    terminal: '$ pytest\n12 passed',
    verdict: null,
    idle_seconds: 0,
    alive: true,
    pushed: false,
    dirty: 3,
    worktree_path: '/tmp/worktrees/auth-rate-limit-fix',
    tmux_session_name: 'gb__batch__auth-rate-limit-fix',
    session_id: 'sess-001',
    ...overrides,
  }
}

function makeState(overrides?: Partial<GoalBatchState>): Record<string, unknown> {
  const state: GoalBatchState = {
    phase: 'running',
    phase_detail: 'Lanes executing',
    task_preview: 'Harden webhook signature verification per design doc docs/rfc-041.md',
    manager_turn: 12,
    elapsed_seconds: 292,
    batch: { batch: 'amplifier-actions-example', launched_at: 1755820923, manifest_path: '/workspace/amplifier-actions-example/manifest.yaml', lane_count: 4 },
    lanes: { 'auth-rate-limit-fix': makeLane() },
    decisions: [{ time: '2026-01-01T14:22:03Z', lane: 'manager', text: 'Split RFC into 4 lanes' }],
    tool_mix: { manager: [['todo', 5]] },
    narrative: [],
    timeline: [],
    ...overrides,
  }
  return state as unknown as Record<string, unknown>
}

describe('GoalBatchViewport', () => {
  it('renders the top bar with the repo name derived from batch.manifest_path', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    expect(screen.getByTestId('top-bar')).toHaveTextContent('amplifier-actions-example')
  })

  it('renders the goal bar with the task text and doc-path reference', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    expect(screen.getByTestId('goal-text')).toHaveTextContent('Harden webhook signature verification per design doc')
    expect(screen.getByTestId('goal-doc-ref')).toHaveTextContent('docs/rfc-041.md')
  })

  it('renders the lane sidebar with the lane and the pinned manager card', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    expect(screen.getByTestId('lane-card-auth-rate-limit-fix')).toBeInTheDocument()
    expect(screen.getByTestId('manager-card')).toBeInTheDocument()
  })

  it('defaults focus to the first lane, showing its entries in the Activity tab', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    expect(screen.getByText('Lane launched')).toBeInTheDocument()
  })

  it('switches focus to the manager when the manager card is clicked', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    fireEvent.click(screen.getByTestId('manager-card'))
    expect(screen.getByTestId('inspector-focus-title')).toHaveTextContent('manager')
  })

  it('renders the attention alert when a lane is blocked', () => {
    const blockedLane = makeLane({
      id: 'webhook-signature-check',
      status: 'blocked',
      verdict: "hardcoded signing secret 'whsec_test_1234'",
    })
    render(<GoalBatchViewport instanceId="inst-1" state={makeState({ lanes: { 'webhook-signature-check': blockedLane } })} events={[]} status="running" />)
    const alert = screen.getByTestId('attention-alert')
    expect(alert).toHaveTextContent('webhook-signature-check')
    expect(alert).toHaveTextContent("hardcoded signing secret 'whsec_test_1234'")
  })

  it('renders the status bar with the total tool call count', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    // 34 (lane calls) + 0 (no manager spans derived from empty events)
    expect(screen.getByTestId('status-bar')).toHaveTextContent('34 tool calls')
  })

  it('renders manager decisions in the inspector', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={makeState()} events={[]} status="running" />)
    expect(screen.getByText('Split RFC into 4 lanes')).toBeInTheDocument()
  })

  it('falls back to safe defaults for a malformed state object', () => {
    render(<GoalBatchViewport instanceId="inst-1" state={{}} events={[]} status="starting" />)
    expect(screen.getByTestId('goal-batch-viewport')).toBeInTheDocument()
    expect(screen.getByText(/No lanes launched yet/i)).toBeInTheDocument()
  })
})
