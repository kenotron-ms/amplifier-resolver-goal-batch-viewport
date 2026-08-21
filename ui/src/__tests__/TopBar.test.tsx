import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { TopBar } from '../components/TopBar'

describe('TopBar', () => {
  it('renders the wordmark, breadcrumb repo name, and short sha', () => {
    render(<TopBar repoName="amplifier-actions-example" shortSha="7f3a91c2" isLive statusLabel="running" elapsedSeconds={292} />)
    expect(screen.getByText('AMPLIFIER')).toBeInTheDocument()
    expect(screen.getByText('goal-batch')).toBeInTheDocument()
    expect(screen.getByText('amplifier-actions-example')).toBeInTheDocument()
    expect(screen.getByText('7f3a91c2')).toBeInTheDocument()
  })

  it('renders the status pill with the given label', () => {
    render(<TopBar repoName="repo" isLive statusLabel="running" elapsedSeconds={5} />)
    expect(screen.getByTestId('status-pill')).toHaveTextContent('running')
  })

  it('renders the elapsed clock formatted via formatElapsed', () => {
    render(<TopBar repoName="repo" isLive statusLabel="running" elapsedSeconds={292} />)
    expect(screen.getByTestId('elapsed-clock')).toHaveTextContent('4m 52s')
  })

  it('calls onPauseBatch when the pause button is clicked', () => {
    const onPauseBatch = vi.fn()
    render(<TopBar repoName="repo" isLive statusLabel="running" elapsedSeconds={0} onPauseBatch={onPauseBatch} />)
    fireEvent.click(screen.getByTestId('pause-batch-button'))
    expect(onPauseBatch).toHaveBeenCalledOnce()
  })

  it('omits the short sha when not provided', () => {
    render(<TopBar repoName="repo" isLive statusLabel="running" elapsedSeconds={0} />)
    expect(screen.queryByText(/^[0-9a-f]{8}$/)).not.toBeInTheDocument()
  })
})
