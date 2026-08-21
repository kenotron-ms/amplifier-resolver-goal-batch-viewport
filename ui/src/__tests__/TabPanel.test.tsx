import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { ActivityEntry, DiffFile } from '../types'
import { TabPanel } from '../components/TabPanel'

const entries: ActivityEntry[] = [
  { time: '14:22:05', kind: 'dispatch', text: 'Lane launched' },
  { time: '14:22:31', kind: 'tool', text: 'read files' },
]
const diffFiles: DiffFile[] = [{ path: 'a.py', add: 10, del: 2 }]
const terminal = '$ pytest\n12 passed'

describe('TabPanel', () => {
  it('shows the focused entity title and branch in the tab bar', () => {
    render(<TabPanel focusTitle="auth-rate-limit-fix" focusBranch="lane/auth-rate-limit" entries={entries} diffFiles={diffFiles} terminal={terminal} />)
    expect(screen.getByTestId('tab-bar')).toHaveTextContent('auth-rate-limit-fix')
    expect(screen.getByTestId('tab-bar')).toHaveTextContent('lane/auth-rate-limit')
  })

  it('shows badge counts on Activity and Diff tabs', () => {
    render(<TabPanel focusTitle="x" focusBranch="main" entries={entries} diffFiles={diffFiles} terminal={terminal} />)
    expect(screen.getByTestId('tab-activity')).toHaveTextContent('2')
    expect(screen.getByTestId('tab-diff')).toHaveTextContent('1')
  })

  it('defaults to the Activity tab, rendering the activity feed', () => {
    render(<TabPanel focusTitle="x" focusBranch="main" entries={entries} diffFiles={diffFiles} terminal={terminal} />)
    expect(screen.getByTestId('activity-feed')).toBeInTheDocument()
  })

  it('switches to the Diff tab on click, rendering the diff list', () => {
    render(<TabPanel focusTitle="x" focusBranch="main" entries={entries} diffFiles={diffFiles} terminal={terminal} />)
    fireEvent.click(screen.getByTestId('tab-diff'))
    expect(screen.getByTestId('diff-list')).toBeInTheDocument()
    expect(screen.queryByTestId('activity-feed')).not.toBeInTheDocument()
  })

  it('switches to the Terminal tab on click, rendering the raw terminal text', () => {
    render(<TabPanel focusTitle="x" focusBranch="main" entries={entries} diffFiles={diffFiles} terminal={terminal} />)
    fireEvent.click(screen.getByTestId('tab-terminal'))
    expect(screen.getByTestId('terminal-view')).toHaveTextContent('12 passed')
  })
})
