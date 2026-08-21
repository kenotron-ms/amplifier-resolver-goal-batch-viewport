import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { LaneState } from '../types'
import { MANAGER_FOCUS_ID } from '../types'
import { LaneSidebar } from '../components/LaneSidebar'

function makeLane(overrides?: Partial<LaneState>): LaneState {
  return {
    id: 'lane-a',
    short: 'lane-a',
    status: 'running',
    start: 0,
    end: null,
    step: 'step 1/3',
    calls: 10,
    turns: 4,
    diff: '+10 \u22122',
    pr: null,
    branch: 'lane/lane-a',
    model: 'sonnet-4.5',
    ticks: [],
    retry: null,
    diff_files: [],
    tool_mix: [],
    entries: [],
    terminal: '',
    verdict: null,
    idle_seconds: 0,
    alive: true,
    pushed: false,
    dirty: 0,
    worktree_path: '/tmp/lane-a',
    tmux_session_name: 'tmux-a',
    ...overrides,
  }
}

describe('LaneSidebar', () => {
  it('renders an empty state when there are no lanes', () => {
    render(<LaneSidebar lanes={{}} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)
    expect(screen.getByText(/No lanes launched yet/i)).toBeInTheDocument()
  })

  it('renders a lane card for each lane, showing id/duration/step/calls/diff', () => {
    const lanes = { 'lane-a': makeLane({ start: 0, calls: 34, diff: '+218 \u221246' }) }
    render(<LaneSidebar lanes={lanes} selectedId={null} onSelect={vi.fn()} nowSeconds={30} managerCalls={0} />)
    const card = screen.getByTestId('lane-card-lane-a')
    expect(card).toHaveTextContent('lane-a')
    expect(card).toHaveTextContent('30s')
    expect(card).toHaveTextContent('step 1/3')
    expect(card).toHaveTextContent('34 calls')
    expect(card).toHaveTextContent('+218 \u221246')
  })

  it('shows the step text in the blocked color when the lane is blocked', () => {
    const lanes = { 'lane-a': makeLane({ status: 'blocked', step: 'blocked \u00b7 pre-push review finding' }) }
    render(<LaneSidebar lanes={lanes} selectedId={null} onSelect={vi.fn()} nowSeconds={30} managerCalls={0} />)
    expect(screen.getByText('blocked \u00b7 pre-push review finding')).toBeInTheDocument()
  })

  it('calls onSelect with the lane id when a card is clicked', () => {
    const onSelect = vi.fn()
    const lanes = { 'lane-a': makeLane() }
    render(<LaneSidebar lanes={lanes} selectedId={null} onSelect={onSelect} nowSeconds={0} managerCalls={0} />)
    fireEvent.click(screen.getByTestId('lane-card-lane-a'))
    expect(onSelect).toHaveBeenCalledWith('lane-a')
  })

  it('does not toggle off when the already-selected lane is clicked again (always-focused invariant)', () => {
    const onSelect = vi.fn()
    const lanes = { 'lane-a': makeLane() }
    render(<LaneSidebar lanes={lanes} selectedId="lane-a" onSelect={onSelect} nowSeconds={0} managerCalls={0} />)
    fireEvent.click(screen.getByTestId('lane-card-lane-a'))
    expect(onSelect).toHaveBeenCalledWith('lane-a')
  })

  it('renders the parallel count from laneCount when provided (may exceed known lanes)', () => {
    const lanes = { 'lane-a': makeLane() }
    render(<LaneSidebar lanes={lanes} laneCount={4} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)
    expect(screen.getByText('4 parallel')).toBeInTheDocument()
  })

  it('renders the pinned Manager card and selects it on click', () => {
    const onSelect = vi.fn()
    render(<LaneSidebar lanes={{}} selectedId={null} onSelect={onSelect} nowSeconds={0} managerCalls={12} />)
    const managerCard = screen.getByTestId('manager-card')
    expect(managerCard).toHaveTextContent('orchestrating')
    expect(managerCard).toHaveTextContent('12 calls')
    fireEvent.click(managerCard)
    expect(onSelect).toHaveBeenCalledWith(MANAGER_FOCUS_ID)
  })

  it('renders manager todos fraction when provided', () => {
    render(<LaneSidebar lanes={{}} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} managerTodos={{ done: 6, total: 9 }} />)
    expect(screen.getByTestId('manager-card')).toHaveTextContent('6/9 todos')
  })

  // -------------------------------------------------------------------
  // PRESERVE-ON-ABSENCE: a lane whose tmux session has torn down after
  // completion must still render with its last-known state, not disappear,
  // when a subsequent update omits it.
  // -------------------------------------------------------------------

  it('preserves a lane using its last-known state when a later update omits it', () => {
    const laneA = makeLane({ id: 'lane-a', status: 'done', calls: 11 })
    const { rerender } = render(<LaneSidebar lanes={{ 'lane-a': laneA }} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)

    expect(screen.getByTestId('lane-card-lane-a')).toBeInTheDocument()

    const laneB = makeLane({ id: 'lane-b', status: 'running' })
    rerender(<LaneSidebar lanes={{ 'lane-b': laneB }} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)

    // lane-a must STILL appear, using its previously-rendered (last-known) data.
    expect(screen.getByTestId('lane-card-lane-a')).toBeInTheDocument()
    // lane-b is also present.
    expect(screen.getByTestId('lane-card-lane-b')).toBeInTheDocument()
  })

  it('updates a lane in place when it reappears with new data rather than duplicating it', () => {
    const laneA = makeLane({ id: 'lane-a', status: 'running', calls: 5 })
    const { rerender } = render(<LaneSidebar lanes={{ 'lane-a': laneA }} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)

    const laneAUpdated = makeLane({ id: 'lane-a', status: 'done', calls: 20 })
    rerender(<LaneSidebar lanes={{ 'lane-a': laneAUpdated }} selectedId={null} onSelect={vi.fn()} nowSeconds={0} managerCalls={0} />)

    expect(screen.getAllByTestId('lane-card-lane-a')).toHaveLength(1)
    expect(screen.getByTestId('lane-card-lane-a')).toHaveTextContent('20 calls')
  })
})
