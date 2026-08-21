import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StatusBar } from '../components/StatusBar'

describe('StatusBar', () => {
  it('renders the live dot label, model, token counts, and tool call total', () => {
    render(<StatusBar isLive model="claude-sonnet-4.5" inputTokens={12400} outputTokens={38100} toolCallTotal={81} />)
    expect(screen.getByTestId('status-bar')).toHaveTextContent('live')
    expect(screen.getByTestId('status-bar')).toHaveTextContent('claude-sonnet-4.5')
    expect(screen.getByTestId('status-bar')).toHaveTextContent('12.4k')
    expect(screen.getByTestId('status-bar')).toHaveTextContent('38.1k')
    expect(screen.getByTestId('status-bar')).toHaveTextContent('81 tool calls')
  })

  it('renders the contextual hint when provided', () => {
    render(<StatusBar isLive model="m" inputTokens={0} outputTokens={0} toolCallTotal={0} hint="click a lane to focus" />)
    expect(screen.getByTestId('status-bar')).toHaveTextContent('click a lane to focus')
  })

  it('omits the hint span when not provided', () => {
    render(<StatusBar isLive model="m" inputTokens={0} outputTokens={0} toolCallTotal={0} />)
    expect(screen.getByTestId('status-bar')).not.toHaveTextContent('click a lane to focus')
  })
})
