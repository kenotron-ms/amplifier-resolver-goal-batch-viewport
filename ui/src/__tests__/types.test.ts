import { describe, it, expect } from 'vitest'
import type { GoalBatchState, LaneState, ViewportProps } from '../types'
import { parseGoalBatchState } from '../types'

describe('LaneState', () => {
  it('accepts all 4 valid status values', () => {
    const statuses: LaneState['status'][] = ['launched', 'running', 'completed', 'failed']
    expect(statuses).toHaveLength(4)
  })
})

describe('parseGoalBatchState', () => {
  it('returns safe defaults for an empty/malformed state object', () => {
    const state = parseGoalBatchState({})
    expect(state.phase).toBe('initializing')
    expect(state.lanes).toEqual({})
    expect(state.narrative).toEqual([])
    expect(state.timeline).toEqual([])
  })

  it('extracts a fully-populated GoalBatchState', () => {
    const raw: Record<string, unknown> = {
      phase: 'running',
      phase_detail: 'lanes executing',
      task_preview: 'do the thing',
      manager_turn: 3,
      elapsed_seconds: 120,
      lanes: {
        'lane-a': {
          name: 'lane-a',
          tmux_session_name: 'tmux-a',
          worktree_path: '/tmp/a',
          branch: 'goal-batch/lane-a',
          phase: 'implementing',
          status: 'running',
          started_at: '2026-01-01T00:00:00Z',
          elapsed_seconds: 60,
        },
      },
      narrative: [{ time: '2026-01-01T00:00:00Z', text: 'started', type: 'status' }],
      timeline: [{ id: 'manager', label: 'Manager', spans: [{ start: 0, type: 'running' }] }],
    }
    const state: GoalBatchState = parseGoalBatchState(raw)
    expect(state.phase).toBe('running')
    expect(state.manager_turn).toBe(3)
    expect(state.lanes['lane-a'].branch).toBe('goal-batch/lane-a')
    expect(state.narrative).toHaveLength(1)
    expect(state.timeline).toHaveLength(1)
  })
})

describe('ViewportProps interface', () => {
  it('containerReady is an optional boolean — can be true, false, or omitted', () => {
    const withReady: ViewportProps = {
      instanceId: 'inst-ready',
      resolverName: 'goal-batch',
      events: [],
      state: {},
      status: 'running',
      inputRequests: [],
      sendMessage: () => {},
      fetchData: () => Promise.resolve(''),
      containerReady: true,
    }
    const withoutField: ViewportProps = {
      instanceId: 'inst-no-field',
      resolverName: 'goal-batch',
      events: [],
      state: {},
      status: 'running',
      inputRequests: [],
      sendMessage: () => {},
      fetchData: () => Promise.resolve(''),
    }
    expect(withReady.containerReady).toBe(true)
    expect(withoutField.containerReady).toBeUndefined()
  })
})
