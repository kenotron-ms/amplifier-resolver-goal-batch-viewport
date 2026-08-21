import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { ActivityEntry } from '../types'
import { ActivityFeed } from '../components/ActivityFeed'

function makeEntry(overrides?: Partial<ActivityEntry>): ActivityEntry {
  return {
    time: '14:22:05',
    text: 'Lane launched on lane/auth-rate-limit \u00b7 sonnet-4.5',
    kind: 'dispatch',
    ...overrides,
  }
}

describe('ActivityFeed', () => {
  it('renders an empty state when there are no entries', () => {
    render(<ActivityFeed entries={[]} />)
    expect(screen.getByText(/No activity yet/i)).toBeInTheDocument()
  })

  it('renders each entry with its text and kind tag', () => {
    const entries = [
      makeEntry({ text: 'Lane launched', kind: 'dispatch' }),
      makeEntry({ text: 'read src/auth/limiter.py', kind: 'tool' }),
      makeEntry({ text: 'bash succeeded', kind: 'result' }),
      makeEntry({ text: 'pre-push review found 1 blocking issue', kind: 'error' }),
      makeEntry({ text: 'Running pytest (step 3/5)', kind: 'status' }),
    ]
    render(<ActivityFeed entries={entries} />)
    expect(screen.getByText('Lane launched')).toBeInTheDocument()
    expect(screen.getByText('read src/auth/limiter.py')).toBeInTheDocument()
    expect(screen.getByText('bash succeeded')).toBeInTheDocument()
    expect(screen.getByText('pre-push review found 1 blocking issue')).toBeInTheDocument()
    expect(screen.getByText('Running pytest (step 3/5)')).toBeInTheDocument()

    const entryEls = screen.getAllByTestId('activity-entry')
    expect(entryEls).toHaveLength(5)
  })

  it('does not show a chevron for entries with no detail payload', () => {
    render(<ActivityFeed entries={[makeEntry({ detail: undefined })]} />)
    const entry = screen.getByTestId('activity-entry')
    expect(entry.querySelector('span:last-child')).not.toHaveTextContent('\u25bc')
  })

  it('expands the detail block on click, and collapses it on a second click (click-to-expand, not hover)', () => {
    render(<ActivityFeed entries={[makeEntry({ detail: '$ pytest\n12 passed' })]} />)

    expect(screen.queryByTestId('activity-entry-detail')).not.toBeInTheDocument()

    const entry = screen.getByTestId('activity-entry')
    fireEvent.click(entry)
    expect(screen.getByTestId('activity-entry-detail')).toHaveTextContent('12 passed')

    fireEvent.click(entry)
    expect(screen.queryByTestId('activity-entry-detail')).not.toBeInTheDocument()
  })

  it('renders entries in the given order', () => {
    const entries = [makeEntry({ text: 'first' }), makeEntry({ text: 'second' }), makeEntry({ text: 'third' })]
    render(<ActivityFeed entries={entries} />)
    const entryEls = screen.getAllByTestId('activity-entry')
    expect(entryEls[0]).toHaveTextContent('first')
    expect(entryEls[1]).toHaveTextContent('second')
    expect(entryEls[2]).toHaveTextContent('third')
  })
})
