import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { LaneState, TimelineSpan } from '../types'
import { MANAGER_FOCUS_ID } from '../types'
import { Timeline } from '../components/Timeline'

function makeLane(overrides?: Partial<LaneState>): LaneState {
  return {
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
    ticks: [10, 20, 30],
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

describe('Timeline', () => {
  it('renders an empty state when there are no lanes and no manager track', () => {
    render(<Timeline lanes={{}} managerSpans={[]} showManagerTrack={false} elapsedSeconds={0} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.getByTestId('timeline-empty-state')).toBeInTheDocument()
  })

  it('renders one row per lane with a bar and its tick marks', () => {
    const lanes = { 'lane-a': makeLane() }
    render(<Timeline lanes={lanes} managerSpans={[]} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.getByTestId('timeline-row-lane-a')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-bar-lane-a')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-tick-lane-a-0')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-tick-lane-a-1')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-tick-lane-a-2')).toBeInTheDocument()
  })

  it('renders a dashed retry overlay only when the lane has a retry timestamp', () => {
    const lanes = { 'lane-a': makeLane({ retry: 40 }) }
    render(<Timeline lanes={lanes} managerSpans={[]} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.getByTestId('timeline-retry-lane-a')).toBeInTheDocument()
  })

  it('does not render a retry overlay when retry is null', () => {
    const lanes = { 'lane-a': makeLane({ retry: null }) }
    render(<Timeline lanes={lanes} managerSpans={[]} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.queryByTestId('timeline-retry-lane-a')).not.toBeInTheDocument()
  })

  it('clicking a lane row calls onSelect with that lane id', () => {
    const onSelect = vi.fn()
    const lanes = { 'lane-a': makeLane() }
    render(<Timeline lanes={lanes} managerSpans={[]} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={onSelect} />)
    fireEvent.click(screen.getByTestId('timeline-row-lane-a'))
    expect(onSelect).toHaveBeenCalledWith('lane-a')
  })

  it('renders a now-line marker', () => {
    const lanes = { 'lane-a': makeLane() }
    render(<Timeline lanes={lanes} managerSpans={[]} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.getByTestId('now-line')).toBeInTheDocument()
  })

  it('renders the manager track only when showManagerTrack is true', () => {
    const spans: TimelineSpan[] = [{ start: 3, end: 7, type: 'completed', label: 'decompose \u2014 design doc' }]
    const { rerender } = render(<Timeline lanes={{}} managerSpans={spans} showManagerTrack={true} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.getByTestId('timeline-manager-row')).toBeInTheDocument()

    rerender(<Timeline lanes={{}} managerSpans={spans} showManagerTrack={false} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)
    expect(screen.queryByTestId('timeline-manager-row')).not.toBeInTheDocument()
  })

  it('clicking the manager label or track selects the manager focus id', () => {
    const onSelect = vi.fn()
    const spans: TimelineSpan[] = [{ start: 3, end: 7, type: 'completed', label: 'decompose' }]
    render(<Timeline lanes={{}} managerSpans={spans} showManagerTrack={true} elapsedSeconds={60} selectedId={null} onSelect={onSelect} />)
    fireEvent.click(screen.getByTestId('timeline-manager-row'))
    expect(onSelect).toHaveBeenCalledWith(MANAGER_FOCUS_ID)
  })

  it('clicking a manager span toggles a click-to-open detail popover (not hover)', () => {
    const spans: TimelineSpan[] = [{ start: 3, end: 7, type: 'completed', label: 'decompose \u2014 design doc \u2192 4 lanes' }]
    render(<Timeline lanes={{}} managerSpans={spans} showManagerTrack={true} elapsedSeconds={60} selectedId={null} onSelect={vi.fn()} />)

    expect(screen.queryByTestId('manager-span-popover')).not.toBeInTheDocument()
    fireEvent.click(screen.getByTestId('manager-span-0'))
    expect(screen.getByTestId('manager-span-popover')).toHaveTextContent('decompose \u2014 design doc \u2192 4 lanes')

    // Clicking again closes it.
    fireEvent.click(screen.getByTestId('manager-span-popover'))
    expect(screen.queryByTestId('manager-span-popover')).not.toBeInTheDocument()
  })
})
