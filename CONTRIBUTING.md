# Contributing

## Pipeline

```mermaid
graph LR; PR[Pull request or push] --> CI[GitHub Actions: check only]
PR --> V[Vercel: preview or production deploy]
```

GitHub Actions never deploys. Vercel's Git integration does: `main` is production, everything else is a preview.

| Job | Checks | If it fails |
|---|---|---|
| quality | lint, unit tests, build, bundle size, dependency audit, browser journeys | Open the red step and run the same `npm` script locally |
| codeql | static security analysis | See the Security tab (needs a public repo or code scanning enabled) |

## Run everything locally

```
npm ci
npx playwright install chromium
npm run check
```

## Protect main

Settings, Branches, add a rule for `main`: require a pull request, and require the status checks `quality` and `codeql`.

Vercel deploys a push to `main` even if CI fails, so the branch rule is what keeps broken code out of production.

## Failed deployment

Open the deployment in Vercel and read the build log. `npm run build` reproduces it. The output directory is `dist`.
