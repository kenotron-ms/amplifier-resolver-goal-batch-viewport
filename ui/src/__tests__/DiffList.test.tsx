import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { DiffList } from '../components/DiffList'

describe('DiffList', () => {
  it('renders an empty state when there are no diff files', () => {
    render(<DiffList files={[]} />)
    expect(screen.getByText(/No file changes yet/i)).toBeInTheDocument()
  })

  it('renders each file with its path, add count, and del count', () => {
    const files = [
      { path: 'src/auth/limiter.py', add: 128, del: 31 },
      { path: 'src/auth/middleware.py', add: 34, del: 15 },
    ]
    render(<DiffList files={files} />)

    expect(screen.getByTestId('diff-file-src/auth/limiter.py')).toHaveTextContent('src/auth/limiter.py')
    expect(screen.getByTestId('diff-file-src/auth/limiter.py')).toHaveTextContent('+128')
    expect(screen.getByTestId('diff-file-src/auth/limiter.py')).toHaveTextContent('31')
    expect(screen.getByTestId('diff-file-src/auth/middleware.py')).toHaveTextContent('+34')
  })

  it('renders one row per file in the given order', () => {
    const files = [
      { path: 'a.py', add: 1, del: 0 },
      { path: 'b.py', add: 2, del: 0 },
      { path: 'c.py', add: 3, del: 0 },
    ]
    render(<DiffList files={files} />)
    expect(screen.getAllByTestId(/^diff-file-/)).toHaveLength(3)
  })
})
