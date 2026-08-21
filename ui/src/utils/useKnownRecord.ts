// ---------------------------------------------------------------------------
// useKnownRecord — accumulate a Record<string, T> across renders so that
// keys which disappear from a later update are still returned using their
// last-known value (PRESERVE-ON-ABSENCE). Used for the lane registry: a
// lane whose tmux session has torn down after completion must still render
// using its last observed state, not disappear from the sidebar/timeline/
// inspector just because a state.json update omits it.
// ---------------------------------------------------------------------------

import { useRef } from 'react'

export function useKnownRecord<T>(current: Record<string, T>): Record<string, T> {
  const knownRef = useRef<Record<string, T>>({})
  for (const [key, value] of Object.entries(current)) {
    knownRef.current[key] = value
  }
  return knownRef.current
}
