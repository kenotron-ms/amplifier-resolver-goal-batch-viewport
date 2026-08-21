import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Inspector } from '../components/Inspector'

describe('Inspector', () => {
  it('renders nothing when visible is false', () => {
    const { container } = render(
      <Inspector visible={false} focusTitle="x" facts={[]} toolMix={[]} decisions={[]} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('does not render an attention alert when there is no blocked lane', () => {
    render(<Inspector focusTitle="x" facts={[]} toolMix={[]} decisions={[]} />)
    expect(screen.queryByTestId('attention-alert')).not.toBeInTheDocument()
  })

  it('renders the attention alert with the lane id and blocking finding text', () => {
    render(
      <Inspector
        attention={{ laneId: 'webhook-signature-check', text: "hardcoded signing secret 'whsec_test_1234'" }}
        focusTitle="webhook-signature-check"
        facts={[]}
        toolMix={[]}
        decisions={[]}
      />,
    )
    const alert = screen.getByTestId('attention-alert')
    expect(alert).toHaveTextContent('webhook-signature-check')
    expect(alert).toHaveTextContent("hardcoded signing secret 'whsec_test_1234'")
    expect(alert).toHaveTextContent('needs your input')
  })

  it('calls onAttentionAction when an alert action button is clicked', () => {
    const onAttentionAction = vi.fn()
    render(
      <Inspector
        attention={{ laneId: 'lane-a', text: 'finding' }}
        focusTitle="lane-a"
        facts={[]}
        toolMix={[]}
        decisions={[]}
        onAttentionAction={onAttentionAction}
      />,
    )
    fireEvent.click(screen.getByText('Resolve'))
    expect(onAttentionAction).toHaveBeenCalledWith('resolve')
    fireEvent.click(screen.getByText('Allow'))
    expect(onAttentionAction).toHaveBeenCalledWith('allow')
  })

  it('renders the focus title and each fact key/value in the lane detail section', () => {
    render(
      <Inspector
        focusTitle="auth-rate-limit-fix"
        facts={[
          { k: 'status', v: 'running' },
          { k: 'model', v: 'sonnet-4.5' },
        ]}
        toolMix={[]}
        decisions={[]}
      />,
    )
    expect(screen.getByTestId('inspector-focus-title')).toHaveTextContent('auth-rate-limit-fix')
    expect(screen.getByText('status')).toBeInTheDocument()
    expect(screen.getByText('running')).toBeInTheDocument()
    expect(screen.getByText('sonnet-4.5')).toBeInTheDocument()
  })

  it('renders a tool-mix bar for each entry, proportional to the max count', () => {
    render(
      <Inspector
        focusTitle="x"
        facts={[]}
        toolMix={[
          ['edit', 14],
          ['bash', 9],
        ]}
        decisions={[]}
      />,
    )
    expect(screen.getByText('edit')).toBeInTheDocument()
    expect(screen.getByText('14')).toBeInTheDocument()
    expect(screen.getByText('bash')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
  })

  it('renders manager decisions with timestamp and text', () => {
    render(
      <Inspector
        focusTitle="x"
        facts={[]}
        toolMix={[]}
        decisions={[{ time: '2026-01-01T14:22:03Z', lane: 'manager', text: 'Split RFC into 4 lanes' }]}
      />,
    )
    expect(screen.getByText('Split RFC into 4 lanes')).toBeInTheDocument()
  })
})
