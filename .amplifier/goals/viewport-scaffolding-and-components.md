# Goal: a working goal-batch viewport repo, scaffolded and CI-disciplined like its siblings

## Outcome

`kenotron-ms/amplifier-resolver-goal-batch-viewport` is a real, working
viewport repo — structured exactly like its siblings
(`amplifier-resolver-dot-graph-viewport`, `amplifier-resolver-orchestrator-viewport`),
with the lane registry, narrative/timeline, and transcript-rendering
components built, unit-tested, and CI-disciplined — implementing Components
4 (viewport-side half only), 5, and 6 of the approved design at
`../amplifier-resolver-goal-batch/docs/plans/2026-08-21-goal-batch-viewport-and-redaction-design.md`
if that relative path resolves, otherwise fetch the file's content via
`gh api repos/kenotron-ms/amplifier-resolver-goal-batch/contents/docs/plans/2026-08-21-goal-batch-viewport-and-redaction-design.md`
(base64-decode) since this is a brand-new, separate repo with no shared
git history to the design doc's own repo — read it in full before starting;
it is the authoritative spec for every decision below.

This repo starts completely empty (zero commits) — you are creating its
entire initial structure, not adding to existing content.

## Complete when

Complete when **either** every item below reaches a terminal state, **or**
it is conclusively demonstrated the remainder cannot, naming the blocker for
each. Items ending FAIL or BLOCKED are residuals, not failures of the goal.

Items (each independently terminal — PASS / FAIL-named / BLOCKED-named /
PENDING-HUMAN):

1. **Repo scaffolding** (Component 6) matches sibling structure exactly.
   Fetch `amplifier-resolver-dot-graph-viewport` (available as a sibling
   checkout at `../amplifier-resolver-dot-graph-viewport` if present) as your
   structural template — its `ui/package.json`, `ui/vite.config.ts`,
   top-level layout, and Python entry-point registration convention
   (`amplifier_resolve.viewports`) serving at
   `GET /api/resolvers/goal-batch/viewport.js`. React externalized, never
   bundled — the shell provides it via import map, matching the sibling's
   exact Vite config approach.
2. **CI workflows** (Component 6) — copy verbatim from
   `../amplifier-resolver-dot-graph-viewport/.github/workflows/`:
   `issue-triage.yml`, `pr-review.yml` (the automated review-pr-opened bot),
   `triage-continue.yml`, `check-viewport-build.yml` (verified content:
   checkout, setup-node@v4 node 20, `npm ci` in `ui/`, `npm run build` in
   `ui/`, then `git diff --quiet` against the committed
   `dist/.../viewport.js` path, failing loudly if stale). Adjust only the
   package/path names that must differ for this repo; do not alter the
   actual CI logic.
3. **`GoalBatchState` type shape** (Component 5) exists at
   `ui/src/types.ts`, adapted from
   `amplifier-resolver-orchestrator-viewport/ui/src/types.ts`'s
   `OrchestratorState`/`WorkerState` shapes:
   ```typescript
   export interface LaneState {
     name: string
     tmux_session_name: string
     worktree_path: string
     branch: string
     phase: string
     status: 'launched' | 'running' | 'completed' | 'failed'
     session_id?: string
     started_at: string
     elapsed_seconds: number
     error?: string
   }
   export interface GoalBatchState {
     phase: string
     phase_detail: string
     task_preview: string
     manager_turn: number
     elapsed_seconds: number
     init_steps?: InitStep[]
     lanes: Record<string, LaneState>
     narrative: NarrativeEntry[]
     timeline: TimelineLane[]
   }
   ```
   Include the same `ViewportProps` interface every viewport uses
   (`instanceId`, `resolverName`, `events`, `state`, `status`,
   `inputRequests`, `sendMessage`, `fetchData`, `fetchWorkspaceFile?`,
   `containerReady?`) — copy its exact current shape from any sibling
   viewport's `types.ts` rather than re-deriving it.
4. **Lane registry component** renders `GoalBatchState.lanes` with
   preserve-on-absence semantics visible in the UI: a lane whose tmux
   session has torn down after completion must still render with its
   last-known state, not disappear. Component test proves this explicitly
   (render with lane A present, then render again with lane A absent from
   the update — lane A must still appear using its previously-rendered
   data).
5. **Narrative/timeline component** renders `GoalBatchState.narrative` and
   `GoalBatchState.timeline` — mechanically derived text entries and
   wall-clock spans, matching how `orchestrator-viewport` renders its
   equivalent `narrative`/`timeline` fields (adapt its actual rendering
   component's structure, don't invent a new visual language from scratch).
6. **`TranscriptView` reused as-is** (Component 4, viewport-side half): copy
   `TranscriptView.tsx` (and its `TranscriptEventRow` sub-component handling
   `PromptEvent`/`ThinkingBlock`/`TextBlock`/`ToolPreEvent`/`ToolPostEvent`/
   `ExecutionStartEvent`/`ExecutionEndEvent`) from
   `../amplifier-resolver-dot-graph-viewport/ui/src/components/` into this
   repo's `ui/src/components/`, adapted only for goal-batch's two session
   sources (the manager's own session, and each lane's session via
   `LaneState.session_id`) — calling
   `fetch('/api/instances/{id}/sessions/{session_id}/transcript')` directly,
   with NO new `ViewportProps` field, exactly as the design requires. This
   is a copy-and-adapt task, not a from-scratch reimplementation — minimize
   the diff against the source component.
7. **`dist/viewport.js` is built and force-committed** (`git add -f`, since
   it is gitignored by default) after `npm run build` in `ui/`, and
   `check-viewport-build.yml` (item 2) passes against it in CI.
8. **Component tests exist and pass** (`npx vitest run` or equivalent
   matching the sibling repos' actual test runner — confirm by reading
   `../amplifier-resolver-dot-graph-viewport/ui/package.json`'s test script)
   for: lane registry rendering (including item 4's preserve-on-absence
   behavior), narrative/timeline rendering from mock event streams, and the
   adapted `TranscriptView` with goal-batch's two session-id sources.
9. **TypeScript compiles clean**: `npx tsc --noEmit` in `ui/` passes with
   zero errors.

## SCOPE-OUTS

- The resolver-side CI-instrumentation fallback (reading a lane's local
  transcript.jsonl and synthesizing CI-shaped events) is Component 4's
  RESOLVER-side half — implemented in a different repo, by a different lane.
  This lane only builds the viewport component that calls the existing
  transcript endpoint; it does not implement or test that fallback.
- `report_lane_status`, the narrative/timeline *derivation* (as opposed to
  *rendering*), the steering channel's delivery mechanism, and redaction
  hardening are all resolver-side (Python) work in a different repo, owned
  by a different lane. This lane only consumes the `GoalBatchState` shape
  those produce — it does not implement any Python.
- `understudy-viewport`'s missing CI workflows are a separate, unrelated
  repo's gap, explicitly out of scope per the design.
- A live DTU run proving the full stack works end-to-end (including whether
  lane sessions actually get CI instrumentation in production) is NOT
  required from this lane — that happens later, at the orchestrator level,
  across all three lanes' merged output.
- Raw tmux pane capture is explicitly cut from the design's v1 scope.

## Working directory

Work ONLY in this worktree. Do not touch sibling repos' checkouts except to
read them as reference templates (never write to them). Branch:
`goal-batch/viewport-scaffolding-and-components`. Base SHA: pinned at
worktree creation — this repo is brand-new; your base is whatever initial
commit the orchestrator establishes before cutting your worktree (a minimal
scaffold commit containing only this goal file and a `.gitignore`).

## File ownership

You own the entire repo — it is empty, and everything you create is yours.
No collision risk exists since no other lane touches this repo. Read
(never write) sibling viewport repos as templates:
`../amplifier-resolver-dot-graph-viewport`,
`../amplifier-resolver-orchestrator-viewport`.

## Required quality bar (non-negotiable)

- Every "done" claim must name the specific check that proves it, run that
  check fresh in this session, and quote its real output.
- This is a genuine new public repo under the `kenotron-ms` org — commit
  hygiene, README clarity, and CI correctness all matter as much as they do
  in any of the sibling repos you are copying from.
- Commit early, push as you commit.
- Never merge to main. Open no PR yourself — the orchestrator opens it.

## Host capability limits

You have Node.js, npm, and TypeScript tooling locally (confirm versions
match sibling repos' `package.json` engines field — Node 20 per the CI
workflow). You do NOT have a live Resolve/DTU stack — do not attempt to
launch one or verify the viewport actually renders live resolver data; that
verification happens later, at the orchestrator level. Your evidence is
component tests, `tsc --noEmit`, and a successful `npm run build`.

## Time bound

3 hours wall-clock, 90 turns max. Exceeding either is a terminal `BUDGET`
state — record it honestly, and make sure your last real commit is pushed
first.

## DONE.json

Add `DONE.json` to this repo's `.gitignore` if not already ignored (check
first — since this repo starts empty, you must create the `.gitignore` and
ensure `DONE.json` is in it before writing `DONE.json`). Write `DONE.json`
in the worktree root as your final act, fields: `lane, session_id, verdict,
branch, head, pushed, items[], residuals[], pending_human[], suite`.
`verdict` exactly one of `COMPLETE` / `BLOCKED` / `PARTIAL`. `session_id` is
your own session's id.

## KNOWN

- This repo is genuinely empty at the time this goal file was written — no
  commits, no branches beyond `main`. The orchestrator establishes a minimal
  initial commit (this goal file + `.gitignore`) before your worktree is
  cut; treat that as your actual starting point, not literally zero files.
- Sibling viewport repos to read as templates (do not modify):
  `../amplifier-resolver-dot-graph-viewport` (primary template — most
  actively maintained, has the `TranscriptView.tsx` you are reusing),
  `../amplifier-resolver-orchestrator-viewport` (secondary template — closest
  architectural analog for `OrchestratorState`/`WorkerState` shapes).
- Viewport bundle serving convention: Python entry point
  `amplifier_resolve.viewports`, served at
  `GET /api/resolvers/{resolverName}/viewport.js` where `resolverName` must
  match `manifest.json.name` in the resolver repo (`goal-batch`).
- `ViewportProps` is a stable, ecosystem-wide contract — copy it verbatim
  from any sibling's `types.ts`, do not modify its shape.
