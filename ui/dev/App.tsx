import { useState, useEffect } from 'react'
import GoalBatchViewport from '../src/components/GoalBatchViewport'
import type { GoalBatchState } from '../src/types'

// ---------------------------------------------------------------------------
// Mock data for local dev preview (no live Resolve/DTU stack required).
// Shaped after the real state.json contract; values lifted from the
// pixel-accurate mockup ("Goal Batch Viewport.dc.html") mock constants
// (LANES / MANAGER_SPANS / ENTRIES / DIFFS / TERMINALS / TOOLMIX) so the dev
// harness renders the same scenario the mockup demonstrates.
// ---------------------------------------------------------------------------

const MOCK_STATE: GoalBatchState = {
  phase: 'running',
  phase_detail: 'Lanes executing in parallel',
  task_preview: 'Harden webhook signature verification and auth rate limiting per design doc docs/rfc-041.md',
  manager_turn: 12,
  elapsed_seconds: 292,
  batch: {
    batch: 'amplifier-actions-example',
    launched_at: Math.floor(Date.now() / 1000) - 292,
    manifest_path: '/workspace/amplifier-actions-example/goal-batch-manifest.yaml',
    lane_count: 4,
  },
  lanes: {
    'auth-rate-limit-fix': {
      id: 'auth-rate-limit-fix',
      short: 'auth-rate-limit',
      status: 'running',
      start: 5,
      end: null,
      step: 'step 3/5 \u00b7 pytest tests/test_rate_limit.py',
      calls: 34,
      turns: 21,
      diff: '+218 \u221246',
      pr: null,
      branch: 'lane/auth-rate-limit',
      model: 'sonnet-4.5',
      ticks: [12, 28, 44, 61, 88, 120, 151, 177, 203, 240, 268],
      retry: null,
      diff_files: [
        { path: 'src/auth/limiter.py', add: 128, del: 31 },
        { path: 'src/auth/middleware.py', add: 34, del: 15 },
        { path: 'tests/test_rate_limit.py', add: 56, del: 0 },
      ],
      tool_mix: [
        ['edit', 14],
        ['bash', 9],
        ['read', 8],
        ['grep', 3],
      ],
      entries: [
        { time: '14:22:05', kind: 'dispatch', text: 'Lane launched on lane/auth-rate-limit \u00b7 sonnet-4.5' },
        { time: '14:22:31', kind: 'tool', text: 'read src/auth/limiter.py, src/auth/middleware.py' },
        {
          time: '14:23:12',
          kind: 'tool',
          text: 'edit src/auth/limiter.py \u2014 token-bucket per API key',
          detail:
            '@@ -41,7 +41,18 @@ class RateLimiter\n-    def allow(self, key):\n-        return self._counts[key] < self.limit\n+    def allow(self, key, now=None):\n+        now = now or time.monotonic()\n+        bucket = self._buckets.setdefault(key, Bucket(self.burst, now))\n+        bucket.refill(now, self.rate)\n+        return bucket.take(1)',
        },
        {
          time: '14:23:41',
          kind: 'result',
          text: 'bash succeeded \u2014 12 passed in 2.4s',
          detail:
            '$ pytest tests/test_rate_limit.py -x\n============ test session starts ============\ncollected 12 items\ntests/test_rate_limit.py ............   [100%]\n============ 12 passed in 2.4s ============\nexit 0',
        },
        { time: '14:24:38', kind: 'tool', text: 'edit tests/test_rate_limit.py \u2014 burst + refill cases' },
        { time: '14:25:20', kind: 'status', text: 'Running pytest tests/test_rate_limit.py (step 3/5)' },
        { time: '14:26:02', kind: 'status', text: 'Next: pre-push review, then open PR against main' },
      ],
      terminal:
        '$ pytest tests/test_rate_limit.py -x\n============ test session starts ============\ncollected 12 items\ntests/test_rate_limit.py ............   [100%]\n============ 12 passed in 2.4s ============\n\n$ ruff check src/auth\nAll checks passed!\n\n$ git status --short\n M src/auth/limiter.py\n M src/auth/middleware.py\n M tests/test_rate_limit.py',
      verdict: null,
      idle_seconds: 0,
      alive: true,
      pushed: false,
      dirty: 3,
      worktree_path: '/tmp/worktrees/auth-rate-limit-fix',
      tmux_session_name: 'gb__batch__auth-rate-limit-fix',
      session_id: 'sess-auth-rate-limit-001',
    },
    'docs-refresh': {
      id: 'docs-refresh',
      short: 'docs-refresh',
      status: 'done',
      start: 6,
      end: 69,
      step: 'PR #142 opened \u00b7 checks pass',
      calls: 11,
      turns: 7,
      diff: '+96 \u221212',
      pr: 'PR #142',
      branch: 'lane/docs-refresh',
      model: 'haiku-4.5',
      ticks: [10, 19, 31, 48, 60],
      retry: null,
      diff_files: [
        { path: 'docs/onboarding.md', add: 81, del: 12 },
        { path: 'README.md', add: 15, del: 0 },
      ],
      tool_mix: [
        ['edit', 5],
        ['bash', 3],
        ['read', 2],
        ['gh', 1],
      ],
      entries: [
        { time: '14:22:06', kind: 'dispatch', text: 'Lane launched on lane/docs-refresh \u00b7 haiku-4.5' },
        { time: '14:22:24', kind: 'tool', text: 'edit docs/onboarding.md \u2014 rate-limit + webhook sections' },
        { time: '14:22:58', kind: 'result', text: 'pre-push review PASS \u2014 no blocking findings' },
        {
          time: '14:23:09',
          kind: 'result',
          text: 'PR #142 opened \u00b7 bot checks green',
          detail:
            'PR #142  docs: refresh onboarding guide\ngithub.com/microsoft/amplifier-actions-example/pull/142\n\nchecks:  lint \u2713   build \u2713   review-bot \u2713\nfiles:   2 changed  +96 \u221212',
        },
        { time: '14:23:09', kind: 'status', text: 'Lane completed in 1m 03s \u00b7 worktree kept for review' },
      ],
      terminal:
        '$ gh pr create --fill\nhttps://github.com/microsoft/amplifier-actions-example/pull/142\n\n$ gh pr checks 142\nlint          pass    12s\nbuild         pass    48s\nreview-bot    pass     6s',
      verdict: null,
      idle_seconds: 223,
      alive: false,
      pushed: true,
      dirty: 0,
      worktree_path: '/tmp/worktrees/docs-refresh',
      tmux_session_name: 'gb__batch__docs-refresh',
      session_id: 'sess-docs-refresh-001',
    },
    'retry-logic-tests': {
      id: 'retry-logic-tests',
      short: 'retry-logic-tests',
      status: 'running',
      start: 6,
      end: null,
      step: 'writing backoff-jitter tests',
      calls: 27,
      turns: 15,
      diff: '+141 \u22128',
      pr: null,
      branch: 'lane/retry-logic',
      model: 'sonnet-4.5',
      ticks: [14, 33, 58, 90, 131, 168, 214, 255],
      retry: null,
      diff_files: [
        { path: 'src/http/backoff.py', add: 47, del: 8 },
        { path: 'tests/test_retry.py', add: 94, del: 0 },
      ],
      tool_mix: [
        ['edit', 11],
        ['bash', 8],
        ['read', 6],
        ['grep', 2],
      ],
      entries: [
        { time: '14:22:06', kind: 'dispatch', text: 'Lane launched on lane/retry-logic \u00b7 sonnet-4.5' },
        { time: '14:22:47', kind: 'tool', text: 'read src/http/retry.py, src/http/backoff.py' },
        {
          time: '14:23:35',
          kind: 'result',
          text: 'bash failed \u2014 2 of 9 tests failed',
          detail:
            '$ pytest tests/test_retry.py\nFAILED tests/test_retry.py::test_jitter_bounds\nFAILED tests/test_retry.py::test_ceiling_after_5_attempts\nAssertionError: delay 8.9s exceeds ceiling 8.0s\nexit 1',
        },
        { time: '14:24:40', kind: 'tool', text: 'edit src/http/backoff.py \u2014 clamp delay to ceiling' },
        { time: '14:25:44', kind: 'status', text: 'Writing backoff-jitter tests (step 4/6)' },
      ],
      terminal:
        '$ pytest tests/test_retry.py\nFAILED tests/test_retry.py::test_jitter_bounds\nFAILED tests/test_retry.py::test_ceiling_after_5_attempts\n2 failed, 7 passed in 1.9s\nexit 1\n\n$ pytest tests/test_retry.py -k jitter\n1 passed in 0.4s',
      verdict: null,
      idle_seconds: 0,
      alive: true,
      pushed: false,
      dirty: 2,
      worktree_path: '/tmp/worktrees/retry-logic-tests',
      tmux_session_name: 'gb__batch__retry-logic-tests',
      session_id: 'sess-retry-logic-001',
    },
    'webhook-signature-check': {
      id: 'webhook-signature-check',
      short: 'webhook-sig-check',
      status: 'blocked',
      start: 7,
      end: 55,
      step: 'blocked \u00b7 pre-push review finding',
      calls: 9,
      turns: 6,
      diff: '+63 \u221221',
      pr: null,
      branch: 'lane/webhook-sig',
      model: 'sonnet-4.5',
      ticks: [13, 25, 40, 52],
      retry: 250,
      diff_files: [
        { path: 'src/webhooks/verify.py', add: 41, del: 21 },
        { path: 'tests/webhook_test.py', add: 22, del: 0 },
      ],
      tool_mix: [
        ['edit', 4],
        ['read', 3],
        ['bash', 2],
      ],
      entries: [
        { time: '14:22:07', kind: 'dispatch', text: 'Lane launched on lane/webhook-sig \u00b7 sonnet-4.5' },
        { time: '14:22:35', kind: 'tool', text: 'edit src/webhooks/verify.py \u2014 constant-time compare' },
        {
          time: '14:22:52',
          kind: 'error',
          text: 'pre-push review found 1 blocking issue',
          detail:
            "BLOCKING \u00b7 secrets\nwebhook_test.py:44 \u2014 signing secret 'whsec_test_1234' is\nhardcoded. Read it from WEBHOOK_SIGNING_SECRET, or mark the\nfixture explicitly as a test-only value.\n\nlane paused \u00b7 awaiting manager or human decision",
        },
        { time: '14:26:32', kind: 'dispatch', text: 'Manager re-dispatched fix-loop \u2014 awaiting your call above' },
      ],
      terminal:
        "$ amplifier review --pre-push\nBLOCKING  secrets  webhook_test.py:44\n  hardcoded signing secret 'whsec_test_1234'\n1 blocking, 0 advisory\nexit 2",
      verdict: "BLOCKING \u00b7 secrets: webhook_test.py:44 hardcodes signing secret 'whsec_test_1234'. Read from env, or allow the fixture?",
      idle_seconds: 42,
      alive: true,
      pushed: false,
      dirty: 2,
      worktree_path: '/tmp/worktrees/webhook-signature-check',
      tmux_session_name: 'gb__batch__webhook-signature-check',
      session_id: 'sess-webhook-sig-001',
    },
  },
  decisions: [
    {
      time: new Date(Date.now() - 289_000).toISOString(),
      lane: 'manager',
      text: 'Split RFC into 4 lanes \u2014 webhook and auth touch separate modules, safe to parallelize',
      kind: 'plan',
    },
    {
      time: new Date(Date.now() - 168_000).toISOString(),
      lane: 'webhook-signature-check',
      text: 'Held webhook lane instead of auto-fixing: secret handling needs a human call',
      kind: 'hold',
    },
    {
      time: new Date(Date.now() - 21_000).toISOString(),
      lane: 'manager',
      text: 'Merge order set by blast radius: docs first, webhook last',
      kind: 'plan',
    },
  ],
  tool_mix: {
    manager: [
      ['todo', 5],
      ['dispatch', 4],
      ['bash', 2],
      ['gh', 1],
    ],
  },
  narrative: [],
  timeline: [
    {
      id: 'manager',
      label: 'Manager',
      spans: [
        { start: 3, end: 7, type: 'completed', label: 'decompose \u2014 design doc \u2192 4 lanes' },
        { start: 22, end: 24, type: 'completed', label: 'todo \u2014 write plan \u00b7 9 items' },
        { start: 99, end: 102, type: 'completed', label: 'bash \u2014 git fetch --all (1.1s)' },
        { start: 158, end: 161, type: 'completed', label: 'gh pr checks \u2014 docs-refresh \u00b7 PASS' },
        { start: 214, end: 216, type: 'completed', label: 'todo \u2014 6/9 complete' },
        { start: 252, end: 258, type: 'calling', label: 'dispatch \u2014 fix-loop \u2192 webhook-signature-check' },
      ],
    },
  ],
}

export default function App() {
  const [state] = useState<Record<string, unknown>>(MOCK_STATE as unknown as Record<string, unknown>)
  const [status] = useState<'running'>('running')

  // No live polling in the dev harness -- mock state is static.
  useEffect(() => {}, [])

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, minHeight: 0 }}>
        <GoalBatchViewport instanceId="mock12345678" state={state} status={status} containerReady={true} />
      </div>
    </div>
  )
}
