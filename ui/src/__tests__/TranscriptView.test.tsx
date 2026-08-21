import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { TranscriptResponse } from '../types'

// ---------------------------------------------------------------------------
// Mock react-markdown and remark-gfm to avoid ESM/DOM complexity in tests
// (same pattern as amplifier-resolver-dot-graph-viewport's TranscriptView.test.tsx)
// ---------------------------------------------------------------------------
vi.mock('react-markdown', () => ({
  default: ({ children }: { children: string }) => <div data-testid="markdown-content">{children}</div>,
}))
vi.mock('remark-gfm', () => ({ default: vi.fn() }))

import { TranscriptView } from '../components/TranscriptView'

function makeTranscript(overrides?: Partial<TranscriptResponse>): TranscriptResponse {
  return {
    session_id: 'sess-abc-123',
    events: [],
    meta: { total_raw_events: 0, extracted_events: 0, extraction_ms: 0 },
    ...overrides,
  }
}

describe('TranscriptView', () => {
  it('shows a close button that calls onClose when clicked', () => {
    const onClose = vi.fn()
    render(<TranscriptView transcript={makeTranscript()} onClose={onClose} />)
    const closeBtn = screen.getByRole('button', { name: /close/i })
    fireEvent.click(closeBtn)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('renders prompt:submit events as a PROMPT section', () => {
    const transcript = makeTranscript({
      events: [
        { ts: '2026-01-01T00:00:00Z', event: 'prompt:submit', data: { prompt: 'Hello, do the thing.' } },
      ],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText(/PROMPT/i)).toBeInTheDocument()
    expect(screen.getByText('Hello, do the thing.')).toBeInTheDocument()
  })

  it('renders content_block:end text blocks as markdown', () => {
    const transcript = makeTranscript({
      events: [
        { ts: '2026-01-01T00:00:01Z', event: 'content_block:end', data: { block: { type: 'text', text: 'The answer is 42.' } } },
      ],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByTestId('markdown-content').textContent).toBe('The answer is 42.')
  })

  it('renders content_block:end thinking as a collapsible THINKING section, collapsed by default', () => {
    const transcript = makeTranscript({
      events: [
        { ts: '2026-01-01T00:00:02Z', event: 'content_block:end', data: { block: { type: 'thinking', thinking: 'Let me reason about this...' } } },
      ],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText(/THINKING/i)).toBeInTheDocument()
    expect(screen.queryByText('Let me reason about this...')).not.toBeInTheDocument()
  })

  it('expands thinking section when header is clicked', () => {
    const transcript = makeTranscript({
      events: [
        { ts: '2026-01-01T00:00:02Z', event: 'content_block:end', data: { block: { type: 'thinking', thinking: 'Let me reason about this...' } } },
      ],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    fireEvent.click(screen.getByText(/THINKING/i))
    expect(screen.getByText('Let me reason about this...')).toBeInTheDocument()
  })

  it('renders tool:post events as TOOL RESULT header with tool name (output collapsed by default)', () => {
    const transcript = makeTranscript({
      events: [{ ts: '2026-01-01T00:00:03Z', event: 'tool:post', data: { tool_name: 'bash', output: 'hello world' } }],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText(/TOOL RESULT/i)).toBeInTheDocument()
    expect(screen.getByText(/bash/)).toBeInTheDocument()
    expect(screen.queryByText('hello world')).not.toBeInTheDocument()
  })

  it('tool result output becomes visible when header is clicked', () => {
    const transcript = makeTranscript({
      events: [{ ts: '2026-01-01T00:00:03Z', event: 'tool:post', data: { tool_name: 'bash', tool_output: 'expanded output' } }],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.queryByText('expanded output')).not.toBeInTheDocument()
    fireEvent.click(screen.getByText(/TOOL RESULT/i))
    expect(screen.getByText('expanded output')).toBeInTheDocument()
  })

  it('renders tool:pre events as a collapsed "Tool Call" button, expandable to show input', () => {
    const transcript = makeTranscript({
      events: [{ ts: '2026-01-01T00:00:04Z', event: 'tool:pre', data: { tool_name: 'bash', tool_input: { command: 'echo hello' } } }],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByRole('button', { name: /Tool Call.*bash/i })).toBeInTheDocument()
    expect(screen.queryByText(/echo hello/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Tool Call.*bash/i }))
    expect(screen.getByText(/echo hello/)).toBeInTheDocument()
  })

  it('shows token usage from execution:end events', () => {
    const transcript = makeTranscript({
      events: [{ ts: '2026-01-01T00:00:10Z', event: 'execution:end', data: { input_tokens: 1234, output_tokens: 567 } }],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText(/1234/)).toBeInTheDocument()
    expect(screen.getByText(/567/)).toBeInTheDocument()
  })

  it('shows the model name from execution:start events', () => {
    const transcript = makeTranscript({
      events: [{ ts: '2026-01-01T00:00:00Z', event: 'execution:start', data: { model: 'claude-opus-4-6' } }],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText(/claude-opus-4-6/)).toBeInTheDocument()
  })

  it('renders multiple events from both the manager session and a lane session in event order', () => {
    // Simulates the two-session-source scenario from the goal: this
    // component itself is source-agnostic — it just renders whatever
    // TranscriptResponse it's given, whether fetched for the manager's
    // own session or a lane's session_id.
    const transcript = makeTranscript({
      session_id: 'sess-lane-a-001',
      events: [
        { ts: '2026-01-01T00:00:00Z', event: 'prompt:submit', data: { prompt: 'Implement the feature.' } },
        { ts: '2026-01-01T00:00:01Z', event: 'content_block:end', data: { block: { type: 'text', text: 'Working on it.' } } },
      ],
    })
    render(<TranscriptView transcript={transcript} onClose={vi.fn()} />)
    expect(screen.getByText('Implement the feature.')).toBeInTheDocument()
    expect(screen.getByTestId('markdown-content').textContent).toBe('Working on it.')
  })
})
