import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { NarrativeEntry } from '../types'
import { NarrativeFeed } from '../components/NarrativeFeed'

function makeEntry(overrides?: Partial<NarrativeEntry>): NarrativeEntry {
  return {
    time: '2026-01-01T00:00:00Z',
    text: 'Manager dispatched lane-a.',
    type: 'dispatch',
    ...overrides,
  }
}

describe('NarrativeFeed', () => {
  it('renders an empty state when there are no entries', () => {
    render(<NarrativeFeed narrative={[]} />)
    expect(screen.getByText(/No narrative entries yet/i)).toBeInTheDocument()
  })

  it('renders each narrative entry with its text and type badge', () => {
    const narrative = [
      makeEntry({ text: 'Manager dispatched lane-a.', type: 'dispatch' }),
      makeEntry({ text: 'lane-a completed successfully.', type: 'result' }),
      makeEntry({ text: 'lane-b failed.', type: 'error' }),
    ]
    render(<NarrativeFeed narrative={narrative} />)

    expect(screen.getByText('Manager dispatched lane-a.')).toBeInTheDocument()
    expect(screen.getByText('lane-a completed successfully.')).toBeInTheDocument()
    expect(screen.getByText('lane-b failed.')).toBeInTheDocument()

    expect(screen.getByText('DISPATCH')).toBeInTheDocument()
    expect(screen.getByText('RESULT')).toBeInTheDocument()
    expect(screen.getByText('ERROR')).toBeInTheDocument()
  })

  it('renders entries in the given order (mock event stream order)', () => {
    const narrative = [
      makeEntry({ text: 'first', type: 'status' }),
      makeEntry({ text: 'second', type: 'thinking' }),
      makeEntry({ text: 'third', type: 'user' }),
    ]
    render(<NarrativeFeed narrative={narrative} />)
    const entries = screen.getAllByTestId('narrative-entry')
    expect(entries).toHaveLength(3)
    expect(entries[0]).toHaveTextContent('first')
    expect(entries[1]).toHaveTextContent('second')
    expect(entries[2]).toHaveTextContent('third')
  })
})
