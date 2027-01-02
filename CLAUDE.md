# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

pytest-coverage-comment is a GitHub Action that comments on pull requests with pytest code coverage reports. It parses pytest coverage output (txt, xml and coverage.py json formats) and JUnit XML test results to create detailed coverage comments with badges and HTML reports.

## Key Implementation Details

- Coverage thresholds for badge colors: 0-40% (red), 40-60% (orange), 60-80% (yellow), 80-90% (green), 90-100% (brightgreen)
- Maximum comment length: 65,536 characters (GitHub limit)
- `report-only-changed-files` shows only files changed between the base and head of the PR or push (`pull_request`, `pull_request_target`, `push`, `workflow_run`, `workflow_dispatch`)
- Report contents (file names, numbers) are untrusted, e.g. from a fork PR: escape them in generated HTML (`escapeValue` in parse.ts). The badge and table line starts with `<!-- pytest-coverage-comment -->`, so GitHub treats that one line as a raw HTML block: no markdown inside, and the next line renders as markdown again (a `<div>` block would run until a blank line)
- `annotate-missing-lines` (annotations.ts) emits `core.warning`/`notice`/`error` annotations for lines added in the diff (parsed from the compare API `patch`, stored in `changedFiles.addedLines` keyed by full repo path) that the report marks missing, using the `lines` the report functions return. Capped at 10 (GitHub's per-step limit per type), only on `pull_request`, `pull_request_target`, `push`
- Can skip files with 100% coverage from XML and JSON reports (the `xml-skip-covered` input applies to both)
- Handles both absolute and relative file paths for coverage inputs
- Coverage parser precedence (index.ts, cli.ts, multiFiles.ts): JSON > XML > TXT. multiFiles picks the parser by file extension (`.json`/`.xml`, else txt). JSON and XML expose `coverage` as a `TotalLine` object; TXT exposes it as a string
- coverage.py JSON schema (from `coverage json`): top-level key is `totals` (not `summary`); per-file `summary.missing_lines` is a **count** while `file.missing_lines` is an **array**; `missing_branches` arcs are `[from, to]` pairs where a negative `to` means an exit arc (`from->exit`)
- The JSON "Missing" column matches `coverage report -m`: a branch arc whose destination is an already-missing line is omitted (the line shows on its own). The XML parser still shows a redundant `from->dest` arrow in that case; leave that divergence alone unless the task is to align the two parsers
- `formatCoverPercent` (exported from parseXml.ts) is the shared rounding helper (caps 99.x→99, floors 0.x→1); JSON uses coverage.py's precomputed `percent_covered` so it never needs `computeCoverPercent`
- xml2js `parseString` is used synchronously via callback pattern (not async)
- `@actions/github` has ESM/CJS compatibility issues in test context: mock it with `vi.mock()` in tests
- `@actions/core` v3+ and `@actions/github` v9+ are pure ESM, which is incompatible with ncc's webpack CJS bundling. Must stay on `@actions/core` v2.x and `@actions/github` v8.x until ncc supports ESM or the project switches bundlers
- `vitest.config.mts` uses the `.mts` extension because the package is CJS (no `"type": "module"`); a `.ts` config triggers a Vite native-config-loader warning under vitest 5
- `dist/` is committed and CI fails when it differs from a fresh build (`npm run check-dist`): run `npm ci && npm run build` and commit `dist/` with every change to `src/` or the bundled packages, including `@vercel/ncc` and `typescript` bumps

## Releasing

Merging a PR with the `auto-release` label into `main` runs `.github/workflows/auto-release.yml`: it runs the tests and `npm run check-dist` (a failure stops the release), creates the release for the version in `package.json`, with the `#### Changes` of that version's `CHANGELOG.md` entry as the notes, and runs `update-main-version.yml` to move `v1` to it. That version must not be released yet, so usually the PR itself bumps it. It must have a changelog entry in the existing format (`## [Pytest Coverage Comment X.Y.Z](...)`, then `#### Changes`), because the workflow parses it. The PR has to come from a branch of this repository, because fork and Dependabot PRs get a read-only token. Its last commit must not have `[skip ci]` in the message, otherwise GitHub silently skips the workflow. Without the label nothing is released.
