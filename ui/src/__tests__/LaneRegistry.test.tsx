import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { LaneState } from '../types'
import { LaneRegistry } from '../components/LaneRegistry'

function makeLane(overrides?: Partial<LaneState>): LaneState {
  return {
    name: 'lane-a',
    tmux_session_name: 'goalbatch-lane-a',
    worktree_path: '/tmp/worktrees/lane-a',
    branch: 'goal-batch/lane-a',
    phase: 'implementing',
    status: 'running',
    session_id: 'sess-1',
    started_at: '2026-01-01T00:00:00Z',
    elapsed_seconds: 30,
    ...overrides,
  }
}

describe('LaneRegistry', () => {
  it('renders an empty state when there are no lanes', () => {
    render(<LaneRegistry lanes={{}} selectedLaneId={null} onSelectLane={vi.fn()} />)
    expect(screen.getByText(/No lanes launched yet/i)).toBeInTheDocument()
  })

  it('renders a lane row for each lane, showing name/branch/status/elapsed', () => {
    const lanes = { 'lane-a': makeLane() }
    render(<LaneRegistry lanes={lanes} selectedLaneId={null} onSelectLane={vi.fn()} />)
    expect(screen.getByText('lane-a')).toBeInTheDocument()
    expect(screen.getByText('goal-batch/lane-a')).toBeInTheDocument()
    expect(screen.getByText('RUNNING')).toBeInTheDocument()
    expect(screen.getByText('30s')).toBeInTheDocument()
  })

  it('calls onSelectLane when a row is clicked, and toggles off when clicked again', () => {
    const onSelectLane = vi.fn()
    const lanes = { 'lane-a': makeLane() }
    render(<LaneRegistry lanes={lanes} selectedLaneId={null} onSelectLane={onSelectLane} />)
    fireEvent.click(screen.getByTestId('lane-row-lane-a'))
    expect(onSelectLane).toHaveBeenCalledWith('lane-a')
  })

  it('deselects when the already-selected lane is clicked', () => {
    const onSelectLane = vi.fn()
    const lanes = { 'lane-a': makeLane() }
    render(<LaneRegistry lanes={lanes} selectedLaneId="lane-a" onSelectLane={onSelectLane} />)
    fireEvent.click(screen.getByTestId('lane-row-lane-a'))
    expect(onSelectLane).toHaveBeenCalledWith(null)
  })

  // -------------------------------------------------------------------
  // PRESERVE-ON-ABSENCE (goal item 4): a lane whose tmux session has torn
  // down after completion must still render with its last-known state,
  // not disappear, when a subsequent update omits it.
  // -------------------------------------------------------------------

  it('preserves a lane using its last-known state when a later update omits it', () => {
    const laneA = makeLane({ name: 'lane-a', status: 'completed', elapsed_seconds: 120 })
    const { rerender } = render(<LaneRegistry lanes={{ 'lane-a': laneA }} selectedLaneId={null} onSelectLane={vi.fn()} />)

    // First render: lane-a is present.
    expect(screen.getByTestId('lane-row-lane-a')).toBeInTheDocument()
    expect(screen.getByText('COMPLETED')).toBeInTheDocument()

    // Second render (simulating the next state update): lane-a's tmux
    // session has torn down and it is no longer in the `lanes` map, but a
    // different lane (lane-b) is now present.
    const laneB = makeLane({ name: 'lane-b', status: 'running' })
    rerender(<LaneRegistry lanes={{ 'lane-b': laneB }} selectedLaneId={null} onSelectLane={vi.fn()} />)

    // lane-a must STILL appear, using its previously-rendered (last-known) data.
    expect(screen.getByTestId('lane-row-lane-a')).toBeInTheDocument()
    expect(screen.getByText('lane-a')).toBeInTheDocument()
    expect(screen.getByText('COMPLETED')).toBeInTheDocument()
    // lane-b is also present.
    expect(screen.getByTestId('lane-row-lane-b')).toBeInTheDocument()
  })

  it('updates a lane in place when it reappears with new data rather than duplicating it', () => {
    const laneA = makeLane({ name: 'lane-a', status: 'running', elapsed_seconds: 10 })
    const { rerender } = render(<LaneRegistry lanes={{ 'lane-a': laneA }} selectedLaneId={null} onSelectLane={vi.fn()} />)

    const laneAUpdated = makeLane({ name: 'lane-a', status: 'completed', elapsed_seconds: 99 })
    rerender(<LaneRegistry lanes={{ 'lane-a': laneAUpdated }} selectedLaneId={null} onSelectLane={vi.fn()} />)

    expect(screen.getAllByTestId('lane-row-lane-a')).toHaveLength(1)
    expect(screen.getByText('COMPLETED')).toBeInTheDocument()
    expect(screen.getByText('1m 39s')).toBeInTheDocument()
  })
})
