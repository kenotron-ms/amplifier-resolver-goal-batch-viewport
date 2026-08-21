// ---------------------------------------------------------------------------
// GoalBatchViewport — root viewport component composing LaneRegistry,
// NarrativeFeed, Timeline, and (on demand) TranscriptView.
//
// TranscriptView has TWO session sources per the design (Component 4,
// viewport-side half): the manager's own session, and each lane's session
// via LaneState.session_id. There is NO new ViewportProps field for this —
// the transcript is fetched directly via
// fetch(`/api/instances/{id}/sessions/{session_id}/transcript`).
// ---------------------------------------------------------------------------

import { useState, useCallback, useMemo } from 'react'
import type { ViewportProps, TranscriptResponse } from '../types'
import { parseGoalBatchState, deriveLiveGoalBatchState } from '../types'
import { COLORS, FONTS } from '../constants'
import { LaneRegistry } from './LaneRegistry'
import { NarrativeFeed } from './NarrativeFeed'
import { Timeline } from './Timeline'
import { TranscriptView } from './TranscriptView'

export type GoalBatchViewportProps = Pick<
  ViewportProps,
  'instanceId' | 'state' | 'events' | 'fetchWorkspaceFile' | 'containerReady'
>

/** Session source selectable in the transcript toggle bar. */
type TranscriptSource = { kind: 'manager' } | { kind: 'lane'; laneId: string; sessionId: string }

export function GoalBatchViewport({ instanceId, state, events }: GoalBatchViewportProps): React.ReactElement {
  // Phase/manager_turn/narrative are derived live from the SSE `events` prop
  // (already streaming in real time -- the Activity tab renders the same
  // events) rather than depending solely on the resolver having called
  // update_state() to write these fields into state.json. `lanes` and
  // `timeline` still come from state.json (report_lane_status is a separate,
  // lane-specific resolver-side concern events alone can't reconstruct).
  const goalBatchState = useMemo(
    () => deriveLiveGoalBatchState(events ?? [], parseGoalBatchState(state)),
    [events, state],
  )
  const [selectedLaneId, setSelectedLaneId] = useState<string | null>(null)
  const [transcriptSource, setTranscriptSource] = useState<TranscriptSource | null>(null)
  const [transcript, setTranscript] = useState<TranscriptResponse | null>(null)
  const [transcriptLoading, setTranscriptLoading] = useState(false)

  const openTranscript = useCallback(
    async (source: TranscriptSource) => {
      setTranscriptSource(source)
      setTranscript(null)
      setTranscriptLoading(true)
      try {
        const sessionId = source.kind === 'manager' ? instanceId : source.sessionId
        const res = await fetch(`/api/instances/${instanceId}/sessions/${sessionId}/transcript`)
        const data = (await res.json()) as TranscriptResponse
        setTranscript(data)
      } catch {
        setTranscript({
          session_id: source.kind === 'manager' ? instanceId : source.sessionId,
          events: [],
          meta: { total_raw_events: 0, extracted_events: 0, extraction_ms: 0 },
        })
      } finally {
        setTranscriptLoading(false)
      }
    },
    [instanceId],
  )

  const closeTranscript = useCallback(() => {
    setTranscriptSource(null)
    setTranscript(null)
  }, [])

  const selectedLane = selectedLaneId ? goalBatchState.lanes[selectedLaneId] : undefined

  return (
    <div
      data-testid="goal-batch-viewport"
      style={{
        height: '100%',
        width: '100%',
        background: COLORS.void,
        fontFamily: FONTS.mono,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Status strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '6px 12px',
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
          flexShrink: 0,
          fontSize: '11px',
          color: COLORS.textSecondary,
        }}
      >
        <span>Phase: {goalBatchState.phase}</span>
        {goalBatchState.phase_detail && <span>— {goalBatchState.phase_detail}</span>}
        <span style={{ marginLeft: 'auto' }}>Turn {goalBatchState.manager_turn}</span>
        <button
          type="button"
          onClick={() => openTranscript({ kind: 'manager' })}
          style={{
            background: 'transparent',
            border: `1px solid ${COLORS.borderDim}`,
            borderRadius: '4px',
            color: COLORS.cyan,
            fontFamily: FONTS.mono,
            fontSize: '10px',
            padding: '2px 8px',
            cursor: 'pointer',
          }}
        >
          Manager Transcript
        </button>
        {selectedLane?.session_id && (
          <button
            type="button"
            onClick={() =>
              selectedLaneId &&
              selectedLane.session_id &&
              openTranscript({ kind: 'lane', laneId: selectedLaneId, sessionId: selectedLane.session_id })
            }
            style={{
              background: 'transparent',
              border: `1px solid ${COLORS.borderDim}`,
              borderRadius: '4px',
              color: COLORS.cyan,
              fontFamily: FONTS.mono,
              fontSize: '10px',
              padding: '2px 8px',
              cursor: 'pointer',
            }}
          >
            Lane Transcript: {selectedLane.name}
          </button>
        )}
      </div>

      {/* Main content: transcript overlay OR the registry/narrative/timeline layout */}
      {transcriptSource ? (
        <div style={{ flex: 1, minHeight: 0, padding: '12px' }}>
          {transcriptLoading || !transcript ? (
            <div style={{ color: COLORS.textTertiary, fontSize: '12px' }}>Loading transcript…</div>
          ) : (
            <TranscriptView transcript={transcript} onClose={closeTranscript} />
          )}
        </div>
      ) : (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            {/* Left: lane registry + narrative */}
            <div
              style={{
                width: '320px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRight: `1px solid ${COLORS.borderSubtle}`,
                minHeight: 0,
              }}
            >
              <div style={{ flexShrink: 0, borderBottom: `1px solid ${COLORS.borderSubtle}` }}>
                <LaneRegistry lanes={goalBatchState.lanes} selectedLaneId={selectedLaneId} onSelectLane={setSelectedLaneId} />
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <NarrativeFeed narrative={goalBatchState.narrative} />
              </div>
            </div>

            {/* Right: timeline */}
            <div style={{ flex: 1, minHeight: 0 }}>
              <Timeline
                timeline={goalBatchState.timeline}
                elapsedSeconds={goalBatchState.elapsed_seconds}
                selectedLaneId={selectedLaneId}
                onSelectLane={setSelectedLaneId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GoalBatchViewport
