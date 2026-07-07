# echox-dashboard

Per-RD delivery metrics dashboard. Built with Vite, React, TypeScript, Tailwind CSS and shadcn/ui.

This dashboard visualizes delivery metrics for an AI-assisted Agent Hive workflow. It reads a generated snapshot (`public/metrics.json`) produced from GitHub issue and commit data. It is intentionally offline-first: there is no live backend; metrics are computed once and served as static JSON.

## Prerequisites

- Node.js and npm
- GitHub CLI (`gh`) installed and authenticated via `gh auth login` (only for live snapshot generation)
- Access to the source GitHub repository you want to collect from
- Source issues use Agent Hive GitHub sync labels and task/parent structure. The collector expects parent issues with child task issues linked in their body or task list.

## Getting started

```bash
npm install
npm run generate -- --repo echox-io/agent-hive --out public/metrics.json
npm run dev
```

The dashboard reads `/metrics.json` from the dev server root.

## Available scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run test` | Run Vitest |
| `npm run generate` | Generate `public/metrics.json` from a live GitHub repo via `gh` CLI |
| `npm run generate:fixture` | Generate `public/metrics.json` from `test/fixtures/sample-github.json` |

## Production build

```bash
npm run build && npm run preview
```

## Learn more

- [Metric definitions and caveats](docs/metrics.md)
