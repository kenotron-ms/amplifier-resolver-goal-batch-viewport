import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { TimelineLane } from '../types'
import { Timeline, findOrigin, sortLanes } from '../components/Timeline'

function makeTimeline(): TimelineLane[] {
  return [
    { id: 'lane-a', label: 'lane-a', spans: [{ start: 10, end: 40, type: 'completed' }] },
    { id: 'manager', label: 'Manager', spans: [{ start: 0, end: 50, type: 'running' }] },
    { id: 'lane-b', label: 'lane-b', spans: [{ start: 5, type: 'running' }] },
  ]
}

describe('Timeline', () => {
  it('renders an empty state when there are no lanes', () => {
    render(<Timeline timeline={[]} elapsedSeconds={0} selectedLaneId={null} onSelectLane={vi.fn()} />)
    expect(screen.getByTestId('timeline-empty-state')).toBeInTheDocument()
  })

  it('renders a labeled swimlane for each timeline lane, from mock event-derived data', () => {
    const timeline = makeTimeline()
    render(<Timeline timeline={timeline} elapsedSeconds={60} selectedLaneId={null} onSelectLane={vi.fn()} />)

    expect(screen.getByTestId('lane-label-manager')).toBeInTheDocument()
    expect(screen.getByTestId('lane-label-lane-a')).toBeInTheDocument()
    expect(screen.getByTestId('lane-label-lane-b')).toBeInTheDocument()

    // Each lane's spans are rendered as SVG rects.
    expect(screen.getByTestId('timeline-span-manager-0')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-span-lane-a-0')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-span-lane-b-0')).toBeInTheDocument()
  })

  it('sorts the manager lane first regardless of input order', () => {
    const sorted = sortLanes(makeTimeline())
    expect(sorted[0].id).toBe('manager')
  })

  it('computes the origin as the minimum span start across all lanes', () => {
    expect(findOrigin(makeTimeline())).toBe(0)
    expect(findOrigin([{ id: 'x', label: 'x', spans: [{ start: 12, type: 'running' }] }])).toBe(12)
    expect(findOrigin([])).toBe(0)
  })

  it('clicking a non-manager lane label calls onSelectLane with that lane id', () => {
    const onSelectLane = vi.fn()
    render(<Timeline timeline={makeTimeline()} elapsedSeconds={60} selectedLaneId={null} onSelectLane={onSelectLane} />)
    fireEvent.click(screen.getByTestId('lane-label-lane-a'))
    expect(onSelectLane).toHaveBeenCalledWith('lane-a')
  })

  it('renders a now-line marker at the current elapsed position', () => {
    render(<Timeline timeline={makeTimeline()} elapsedSeconds={60} selectedLaneId={null} onSelectLane={vi.fn()} />)
    expect(screen.getByTestId('now-line')).toBeInTheDocument()
  })
})
