import { useState, useEffect } from 'react'
import GoalBatchViewport from '../src/components/GoalBatchViewport'
import type { GoalBatchState } from '../src/types'

// ---------------------------------------------------------------------------
// Mock data for local dev preview (no live Resolve/DTU stack required)
// ---------------------------------------------------------------------------

const now = Date.now()

const MOCK_STATE: GoalBatchState = {
  phase: 'running',
  phase_detail: 'Lanes executing in parallel',
  task_preview: 'Scaffold the goal-batch viewport repo',
  manager_turn: 12,
  elapsed_seconds: 340,
  init_steps: [
    { name: 'Create worktrees', status: 'done' },
    { name: 'Launch lanes', status: 'done' },
    { name: 'Monitor progress', status: 'active' },
  ],
  lanes: {
    'lane-a': {
      name: 'lane-a',
      tmux_session_name: 'goalbatch-lane-a',
      worktree_path: '/tmp/worktrees/lane-a',
      branch: 'goal-batch/lane-a',
      phase: 'implementing',
      status: 'running',
      session_id: 'sess-lane-a-001',
      started_at: new Date(now - 300_000).toISOString(),
      elapsed_seconds: 300,
    },
    'lane-b': {
      name: 'lane-b',
      tmux_session_name: 'goalbatch-lane-b',
      worktree_path: '/tmp/worktrees/lane-b',
      branch: 'goal-batch/lane-b',
      phase: 'complete',
      status: 'completed',
      session_id: 'sess-lane-b-001',
      started_at: new Date(now - 320_000).toISOString(),
      elapsed_seconds: 280,
    },
    'lane-c': {
      name: 'lane-c',
      tmux_session_name: 'goalbatch-lane-c',
      worktree_path: '/tmp/worktrees/lane-c',
      branch: 'goal-batch/lane-c',
      phase: 'failed',
      status: 'failed',
      session_id: 'sess-lane-c-001',
      started_at: new Date(now - 200_000).toISOString(),
      elapsed_seconds: 150,
      error: 'test suite regression in lane-c',
    },
  },
  narrative: [
    { time: new Date(now - 300_000).toISOString(), text: 'Manager launched 3 lanes.', type: 'dispatch' },
    { time: new Date(now - 200_000).toISOString(), text: 'lane-b completed successfully.', type: 'result' },
    { time: new Date(now - 100_000).toISOString(), text: 'lane-c failed: test suite regression.', type: 'error' },
  ],
  timeline: [
    {
      id: 'manager',
      label: 'Manager',
      spans: [{ start: 0, end: 340, type: 'running' }],
    },
    {
      id: 'lane-a',
      label: 'lane-a',
      spans: [{ start: 40, type: 'running' }],
    },
    {
      id: 'lane-b',
      label: 'lane-b',
      spans: [{ start: 20, end: 300, type: 'completed' }],
    },
    {
      id: 'lane-c',
      label: 'lane-c',
      spans: [{ start: 30, end: 180, type: 'failed' }],
    },
  ],
}

export default function App() {
  const [state] = useState<Record<string, unknown>>(MOCK_STATE as unknown as Record<string, unknown>)
  const [status] = useState<'running'>('running')

  // No live polling in the dev harness — mock state is static.
  useEffect(() => {}, [])

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, minHeight: 0 }}>
        <GoalBatchViewport
          instanceId="mock12345678"
          state={state}
          containerReady={true}
        />
      </div>
      {/* status kept for parity with sibling dev harnesses' status-switcher pattern */}
      <div style={{ display: 'none' }}>{status}</div>
    </div>
  )
}
