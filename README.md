# amplifier-resolver-goal-batch-viewport

Viewport bundle for the `goal-batch` resolver. Loaded by the Amplifier Resolve
frontend shell as an ESM module via the viewport contract, served at
`GET /api/resolvers/goal-batch/viewport.js`.

Renders `GoalBatchState`: a lane registry (with preserve-on-absence semantics
for lanes whose tmux sessions have torn down after completion), a
narrative/timeline view of manager decisions, and a transcript viewer for
both the manager's own session and any lane's session.

## Architecture

This repo is a thin Python wrapper around a JavaScript ESM bundle.

```
amplifier-resolver-goal-batch-viewport/
├── pyproject.toml                                  # Python package manifest + entry_points
├── src/
│   └── amplifier_resolver_goal_batch_viewport/
│       ├── __init__.py                             # Python module marker (no runtime code)
│       └── dist/
│           └── viewport.js                         # Compiled ESM bundle (committed artifact)
├── ui/                                              # TypeScript/React source
│   ├── src/
│   │   ├── __tests__/                               # Vitest component + unit tests
│   │   ├── components/                              # React components
│   │   ├── utils/                                   # Time formatting helpers
│   │   ├── constants.ts                             # Design tokens
│   │   ├── index.tsx                                # Bundle entry point
│   │   ├── test-setup.ts                             # Vitest setup (jsdom)
│   │   └── types.ts                                 # TypeScript interfaces
│   ├── dev/                                          # Dev harness (local preview, mock data)
│   ├── vite.config.ts                                # Builds to ../src/.../dist/viewport.js
│   ├── package.json
│   └── tsconfig*.json
└── .github/
    └── workflows/                                    # CI: build check, PR review, issue triage
```

The compiled `viewport.js` is committed to git (tracked with `git add -f`) and
served at runtime as the viewport module. The package registers itself as a
viewport provider via the `amplifier_resolve.viewports` entry-point group.

## Development

### Prerequisites

- Node.js ≥ 20
- npm ≥ 10

### Install dependencies

```bash
cd ui && npm install
```

### Run the dev server (hot reload, mock data)

```bash
cd ui && npm run dev
```

### Run tests

```bash
cd ui && npm test
# or for a single run (CI mode)
cd ui && npx vitest run
```

### Build the viewport bundle

```bash
cd ui && npm run build
```

This produces `src/amplifier_resolver_goal_batch_viewport/dist/viewport.js`
(runs `tsc --noEmit` first, then `vite build`).

### Committing the compiled bundle

The compiled `viewport.js` is tracked in git despite being in a gitignored path.
Use `git add -f` to force-add it after building:

```bash
cd ui && npm run build
git add -f src/amplifier_resolver_goal_batch_viewport/dist/viewport.js
git commit -m "build: update viewport bundle"
```

## State Schema

See [`ui/src/types.ts`](ui/src/types.ts) for `GoalBatchState`, `LaneState`,
`NarrativeEntry`, and `TimelineLane` — the shapes produced by the goal-batch
resolver's manager loop and consumed by this viewport.

## Scope

This repo implements the viewport-side half of Component 4 (transcript
rendering — reusing `TranscriptView` from `amplifier-resolver-dot-graph-viewport`
as-is), plus Components 5 (lane registry, narrative/timeline) and 6 (repo
scaffolding, CI). The resolver-side Python work (state derivation, redaction,
`report_lane_status`) lives in a separate repo and is out of scope here.

## License

MIT — see [LICENSE](LICENSE).

## Contributing

> [!NOTE]
> This project is not currently accepting external contributions, but we're actively working toward opening this up. We value community input and look forward to collaborating in the future. For now, feel free to fork and experiment!

Most contributions require you to agree to a
Contributor License Agreement (CLA) declaring that you have the right to, and actually do, grant us
the rights to use your contribution. For details, visit [Contributor License Agreements](https://cla.opensource.microsoft.com).

When you submit a pull request, a CLA bot will automatically determine whether you need to provide
a CLA and decorate the PR appropriately (e.g., status check, comment). Simply follow the instructions
provided by the bot. You will only need to do this once across all repos using our CLA.

This project has adopted the [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/).
For more information see the [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) or
contact [opencode@microsoft.com](mailto:opencode@microsoft.com) with any additional questions or comments.

## Trademarks

This project may contain trademarks or logos for projects, products, or services. Authorized use of Microsoft
trademarks or logos is subject to and must follow
[Microsoft's Trademark & Brand Guidelines](https://www.microsoft.com/legal/intellectualproperty/trademarks/usage/general).
Use of Microsoft trademarks or logos in modified versions of this project must not cause confusion or imply Microsoft sponsorship.
Any use of third-party trademarks or logos are subject to those third-party's policies.
