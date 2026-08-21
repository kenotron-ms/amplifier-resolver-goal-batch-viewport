import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GoalBar } from '../components/GoalBar'

describe('GoalBar', () => {
  it('renders the goal text and a trailing doc-path reference separately', () => {
    render(
      <GoalBar
        taskPreview="Harden webhook signature verification per design doc docs/rfc-041.md"
        tallies={[{ label: 'done', n: 1, color: '#10b981' }]}
      />,
    )
    expect(screen.getByTestId('goal-text')).toHaveTextContent('Harden webhook signature verification per design doc')
    expect(screen.getByTestId('goal-doc-ref')).toHaveTextContent('docs/rfc-041.md')
  })

  it('does not render a doc-ref span when there is no trailing doc reference', () => {
    render(<GoalBar taskPreview="Just a plain task" tallies={[]} />)
    expect(screen.queryByTestId('goal-doc-ref')).not.toBeInTheDocument()
  })

  it('renders one tally column per entry with its number and label', () => {
    render(
      <GoalBar
        taskPreview="task"
        tallies={[
          { label: 'done', n: 1, color: '#10b981' },
          { label: 'running', n: 2, color: '#5b6cf0' },
          { label: 'needs input', n: 1, color: '#f59e0b' },
          { label: 'queued', n: 0, color: '#4a4a4a' },
        ]}
      />,
    )
    expect(screen.getByTestId('tally-done')).toHaveTextContent('1')
    expect(screen.getByTestId('tally-done')).toHaveTextContent('done')
    expect(screen.getByTestId('tally-running')).toHaveTextContent('2')
    expect(screen.getByTestId('tally-needs input')).toHaveTextContent('1')
    expect(screen.getByTestId('tally-queued')).toHaveTextContent('0')
  })
})
