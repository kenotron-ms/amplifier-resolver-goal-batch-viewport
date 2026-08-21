// ---------------------------------------------------------------------------
// TranscriptView — copied verbatim (with import-path adaptation only) from
// amplifier-resolver-dot-graph-viewport/ui/src/components/TranscriptView.tsx.
// Renders a session transcript (PromptEvent / ThinkingBlock / TextBlock /
// ToolPreEvent / ToolPostEvent / ExecutionStartEvent / ExecutionEndEvent).
// ---------------------------------------------------------------------------

import { useState, type ReactElement } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import type { TranscriptResponse, TranscriptEvent } from '../types'
import { COLORS, FONTS, TRACKING, RADIUS } from '../constants'

// Local markdown component overrides.
/* eslint-disable @typescript-eslint/no-explicit-any */
const markdownComponents: Record<string, (props: any) => ReactElement | null> = {
  h1: ({ children }: { children: React.ReactNode }) => (
    <h1 style={{ color: COLORS.textPrimary, fontSize: '20px', fontWeight: 700, margin: '16px 0 8px', lineHeight: 1.3 }}>{children}</h1>
  ),
  h2: ({ children }: { children: React.ReactNode }) => (
    <h2 style={{ color: COLORS.textPrimary, fontSize: '16px', fontWeight: 600, margin: '14px 0 6px', lineHeight: 1.3 }}>{children}</h2>
  ),
  h3: ({ children }: { children: React.ReactNode }) => (
    <h3 style={{ color: COLORS.textPrimary, fontSize: '14px', fontWeight: 600, margin: '12px 0 4px' }}>{children}</h3>
  ),
  strong: ({ children }: { children: React.ReactNode }) => (
    <strong style={{ color: COLORS.textPrimary, fontWeight: 600 }}>{children}</strong>
  ),
  a: ({ children, href }: { children: React.ReactNode; href?: string }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.cyan, textDecoration: 'none' }}>{children}</a>
  ),
  blockquote: ({ children }: { children: React.ReactNode }) => (
    <blockquote style={{ borderLeft: `2px solid ${COLORS.borderDim}`, paddingLeft: '12px', margin: '8px 0', fontStyle: 'italic', color: COLORS.textTertiary }}>{children}</blockquote>
  ),
  ul: ({ children }: { children: React.ReactNode }) => (
    <ul style={{ paddingLeft: '20px', margin: '4px 0' }}>{children}</ul>
  ),
  ol: ({ children }: { children: React.ReactNode }) => (
    <ol style={{ paddingLeft: '20px', margin: '4px 0' }}>{children}</ol>
  ),
  pre: ({ children }: { children: React.ReactNode }) => (
    <pre style={{ background: COLORS.surface2, border: `1px solid ${COLORS.borderSubtle}`, borderRadius: RADIUS.sm, padding: '10px', fontFamily: FONTS.mono, fontSize: '12px', margin: '8px 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowX: 'auto' }}>{children}</pre>
  ),
  code: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <code className={className} style={{ background: COLORS.surface3, padding: '1px 5px', borderRadius: '2px', fontFamily: FONTS.mono, fontSize: '12px' }}>{children}</code>
  ),
  p: ({ children }: { children: React.ReactNode }) => (
    <p style={{ margin: '6px 0', lineHeight: 1.6 }}>{children}</p>
  ),
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TranscriptViewProps {
  transcript: TranscriptResponse
  onClose: () => void
}

// ---------------------------------------------------------------------------
// Style helpers
// ---------------------------------------------------------------------------

const sectionHeaderStyle: React.CSSProperties = {
  fontFamily: FONTS.mono,
  textTransform: 'uppercase',
  letterSpacing: TRACKING.section,
  color: COLORS.textTertiary,
  fontSize: '10px',
  marginBottom: '4px',
  cursor: 'default',
}

const collapsibleHeaderStyle: React.CSSProperties = {
  ...sectionHeaderStyle,
  cursor: 'pointer',
  userSelect: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
}

// ---------------------------------------------------------------------------
// Sub-renderers for each event type
// ---------------------------------------------------------------------------

function PromptEvent({ event }: { event: TranscriptEvent }) {
  const prompt = event.data['prompt'] as string | undefined
  return (
    <div
      style={{
        padding: '8px',
        background: 'rgba(0, 229, 255, 0.03)',
        borderRadius: RADIUS.sm,
        marginBottom: '8px',
      }}
    >
      <div style={sectionHeaderStyle}>Prompt</div>
      {prompt && (
        <div
          style={{
            fontFamily: FONTS.ui,
            fontSize: '13px',
            color: COLORS.textSecondary,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {prompt}
        </div>
      )}
    </div>
  )
}

function ThinkingBlock({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div style={{ marginBottom: '6px' }}>
      <div
        style={collapsibleHeaderStyle}
        onClick={() => setExpanded((v) => !v)}
        role="button"
        aria-expanded={expanded}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded((v) => !v) } }}
      >
        <span>{expanded ? '▾' : '▸'}</span>
        <span>Thinking</span>
      </div>
      {expanded && (
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: '12px',
            color: COLORS.textTertiary,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            paddingLeft: '12px',
          }}
        >
          {text}
        </div>
      )}
    </div>
  )
}

function TextBlock({ text }: { text: string }) {
  return (
    <div
      style={{
        color: COLORS.textSecondary,
        fontFamily: FONTS.ui,
        fontSize: '13px',
        marginBottom: '8px',
      }}
    >
      <Markdown remarkPlugins={[remarkGfm, remarkBreaks]} components={markdownComponents}>{text}</Markdown>
    </div>
  )
}

function ToolUseBlock({ event }: { event: TranscriptEvent }) {
  const block = event.data['block'] as Record<string, unknown> | undefined
  const toolName = block?.['name'] as string | undefined
  const input = block?.['input']
  return (
    <div style={{ marginBottom: '6px' }}>
      <div style={sectionHeaderStyle}>Tool Call: {toolName}</div>
      {input !== undefined && (
        <pre
          style={{
            fontFamily: FONTS.mono,
            fontSize: '11px',
            color: COLORS.textTertiary,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            margin: 0,
          }}
        >
          {JSON.stringify(input, null, 2)}
        </pre>
      )}
    </div>
  )
}

function ContentBlockEndEvent({ event }: { event: TranscriptEvent }) {
  const block = event.data['block'] as Record<string, unknown> | undefined
  if (!block) return null

  const blockType = block['type'] as string | undefined

  if (blockType === 'thinking') {
    const thinking = (block['thinking'] ?? block['text']) as string | undefined
    return <ThinkingBlock text={thinking ?? ''} />
  }

  if (blockType === 'text') {
    const text = block['text'] as string | undefined
    return <TextBlock text={text ?? ''} />
  }

  if (blockType === 'tool_use') {
    return <ToolUseBlock event={event} />
  }

  return null
}

function ToolPreEvent({ event }: { event: TranscriptEvent }) {
  const toolName = event.data['tool_name'] as string | undefined
  const toolInput = event.data['tool_input']
  const [expanded, setExpanded] = useState(false)

  return (
    <div style={{ marginBottom: '6px' }}>
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        style={{
          ...sectionHeaderStyle,
          background: 'none', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '4px', width: '100%', textAlign: 'left',
        }}
      >
        <span>{expanded ? '▾' : '▸'}</span>
        Tool Call: {toolName}
      </button>
      {expanded && toolInput !== undefined && (
        <pre style={{
          fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.textTertiary,
          whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0,
          padding: '4px 0 4px 16px',
        }}>
          {typeof toolInput === 'string' ? toolInput : JSON.stringify(toolInput, null, 2)}
        </pre>
      )}
    </div>
  )
}

function ToolPostEvent({ event }: { event: TranscriptEvent }) {
  const toolName = event.data['tool_name'] as string | undefined
  const output = (event.data['tool_output'] ?? event.data['output']) as string | undefined
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      style={{
        padding: '8px',
        background: 'rgba(0, 229, 255, 0.02)',
        borderRadius: RADIUS.sm,
        marginBottom: '8px',
      }}
    >
      <div
        style={{ ...collapsibleHeaderStyle, marginBottom: '4px' }}
        onClick={() => setExpanded((v) => !v)}
        role="button"
        aria-expanded={expanded}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded((v) => !v) } }}
      >
        <span>{expanded ? '▾' : '▸'}</span>
        <span>Tool Result: {toolName}</span>
      </div>
      {expanded && output !== undefined && (
        <pre
          style={{
            fontFamily: FONTS.mono,
            fontSize: '11px',
            color: COLORS.textTertiary,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            margin: 0,
          }}
        >
          {output}
        </pre>
      )}
    </div>
  )
}

function ExecutionStartEvent({ event }: { event: TranscriptEvent }) {
  const model = event.data['model'] as string | undefined
  if (!model) return null
  return (
    <div
      style={{
        fontFamily: FONTS.mono,
        fontSize: '10px',
        color: COLORS.textTertiary,
        marginBottom: '4px',
      }}
    >
      [{model}]
    </div>
  )
}

function ExecutionEndEvent({ event }: { event: TranscriptEvent }) {
  const usage = event.data['usage'] as Record<string, number> | undefined
  const inputTokens = usage?.['input_tokens'] ?? (event.data['input_tokens'] as number | undefined)
  const outputTokens = usage?.['output_tokens'] ?? (event.data['output_tokens'] as number | undefined)
  if (inputTokens === undefined && outputTokens === undefined) return null
  return (
    <div
      style={{
        fontFamily: FONTS.mono,
        fontSize: '10px',
        color: COLORS.textTertiary,
        marginBottom: '8px',
      }}
    >
      ↑ {inputTokens ?? 0} ↓ {outputTokens ?? 0} tokens
    </div>
  )
}

// ---------------------------------------------------------------------------
// Event dispatcher
// ---------------------------------------------------------------------------

function TranscriptEventRow({ event }: { event: TranscriptEvent }) {
  switch (event.event) {
    case 'prompt:submit':
      return <PromptEvent event={event} />
    case 'content_block:end':
      return <ContentBlockEndEvent event={event} />
    case 'tool:post':
      return <ToolPostEvent event={event} />
    case 'execution:start':
      return <ExecutionStartEvent event={event} />
    case 'execution:end':
      return <ExecutionEndEvent event={event} />
    case 'tool:pre':
      return <ToolPreEvent event={event} />
    default:
      return null
  }
}

// ---------------------------------------------------------------------------
// TranscriptView (exported)
// ---------------------------------------------------------------------------

export function TranscriptView({ transcript, onClose }: TranscriptViewProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
      data-testid="transcript-view"
    >
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: TRACKING.section,
            color: COLORS.textTertiary,
          }}
        >
          Transcript
        </span>
        <button
          aria-label="Close transcript"
          onClick={onClose}
          style={{
            background: 'transparent',
            border: `1px solid ${COLORS.borderDim}`,
            borderRadius: RADIUS.sm,
            color: COLORS.cyan,
            fontFamily: FONTS.mono,
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: TRACKING.wide,
            padding: '2px 8px',
            cursor: 'pointer',
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Event list */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
        }}
      >
        {transcript.events.map((event, i) => (
          <TranscriptEventRow key={i} event={event} />
        ))}
      </div>
    </div>
  )
}

export default TranscriptView
