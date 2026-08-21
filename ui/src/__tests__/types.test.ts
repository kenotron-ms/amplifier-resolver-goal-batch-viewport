import { describe, it, expect } from 'vitest'
import type { GoalBatchState, LaneState, ViewportProps } from '../types'
import { parseGoalBatchState, splitDocRef, formatTokenCount, MANAGER_FOCUS_ID } from '../types'

describe('LaneState', () => {
  it('accepts all 4 valid status values', () => {
    const statuses: LaneState['status'][] = ['running', 'done', 'blocked', 'failed']
    expect(statuses).toHaveLength(4)
  })
})

describe('parseGoalBatchState', () => {
  it('returns safe defaults for an empty/malformed state object', () => {
    const state = parseGoalBatchState({})
    expect(state.phase).toBe('initializing')
    expect(state.lanes).toEqual({})
    expect(state.decisions).toEqual([])
    expect(state.tool_mix).toEqual({})
    expect(state.narrative).toEqual([])
    expect(state.timeline).toEqual([])
  })

  it('extracts a fully-populated GoalBatchState matching the real state.json shape', () => {
    const raw: Record<string, unknown> = {
      phase: 'running',
      phase_detail: 'lanes executing',
      task_preview: 'do the thing',
      manager_turn: 3,
      elapsed_seconds: 120,
      batch: { batch: 'my-batch', launched_at: 1755820923, manifest_path: '/repo/manifest.yaml', lane_count: 4 },
      lanes: {
        'lane-a': {
          id: 'lane-a',
          short: 'lane-a',
          status: 'running',
          start: 5,
          end: null,
          step: 'step 1/3',
          calls: 10,
          turns: 4,
          diff: '+10 \u22122',
          pr: null,
          branch: 'lane/lane-a',
          model: 'sonnet-4.5',
          ticks: [1, 2, 3],
          retry: null,
          diff_files: [{ path: 'a.py', add: 10, del: 2 }],
          tool_mix: [['edit', 3]],
          entries: [{ time: '00:00:01', kind: 'dispatch', text: 'launched' }],
          terminal: '$ pytest',
          verdict: null,
          idle_seconds: 0,
          alive: true,
          pushed: false,
          dirty: 1,
          worktree_path: '/tmp/lane-a',
          tmux_session_name: 'tmux-a',
        },
      },
      decisions: [{ time: '2026-01-01T00:00:00Z', lane: 'lane-a', text: 'held for review' }],
      tool_mix: { manager: [['todo', 2]] },
      narrative: [],
      timeline: [],
    }
    const state: GoalBatchState = parseGoalBatchState(raw)
    expect(state.phase).toBe('running')
    expect(state.batch?.lane_count).toBe(4)
    expect(state.lanes['lane-a'].branch).toBe('lane/lane-a')
    expect(state.lanes['lane-a'].diff_files).toHaveLength(1)
    expect(state.decisions).toHaveLength(1)
    expect(state.tool_mix['manager']).toEqual([['todo', 2]])
  })
})

describe('splitDocRef', () => {
  it('splits a trailing doc-path reference off the goal text', () => {
    const { text, docRef } = splitDocRef('Harden webhook signature verification per design doc docs/rfc-041.md')
    expect(text).toBe('Harden webhook signature verification per design doc')
    expect(docRef).toBe('docs/rfc-041.md')
  })

  it('returns the text unchanged when there is no trailing doc reference', () => {
    const { text, docRef } = splitDocRef('Just a plain task description')
    expect(text).toBe('Just a plain task description')
    expect(docRef).toBeUndefined()
  })
})

describe('formatTokenCount', () => {
  it('abbreviates counts >= 1000 with one decimal and a k suffix', () => {
    expect(formatTokenCount(12400)).toBe('12.4k')
    expect(formatTokenCount(38100)).toBe('38.1k')
  })

  it('shows small counts as-is', () => {
    expect(formatTokenCount(950)).toBe('950')
    expect(formatTokenCount(0)).toBe('0')
  })
})

describe('MANAGER_FOCUS_ID', () => {
  it('is a stable sentinel distinct from any real lane id', () => {
    expect(MANAGER_FOCUS_ID).toBe('__manager__')
  })
})

describe('ViewportProps interface', () => {
  it('containerReady is an optional boolean \u2014 can be true, false, or omitted', () => {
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
