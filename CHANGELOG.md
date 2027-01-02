# Changelog of the Pytest Coverage Comment

## [Pytest Coverage Comment 1.13.5](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.5)

**Release Date:** 2027-01-02

#### Changes

- rebuild the action's bundle (`dist/`) with `@vercel/ncc` 0.45.1, no change in behavior (#348)

## [Pytest Coverage Comment 1.13.4](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.4)

**Release Date:** 2027-01-02

#### Changes

- fix the `warnings` output being `0` for txt reports when pytest reports exactly one warning, or when errors come after the warnings in its summary line. The number is now read from the last summary line, so a similar line printed by a failed test is no longer counted (#343), thanks to [@yuuki4135](https://github.com/yuuki4135) for contribution

## [Pytest Coverage Comment 1.13.3](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.3)

**Release Date:** 2026-12-27

#### Changes

- fix wrong coverage and missing files for txt reports when a failed test prints a line with `TOTAL`: pytest shows that output before the coverage report, and it was taken for the total of the report (#336), thanks to [@Mohanad49](https://github.com/Mohanad49) for contribution
- fix a new coverage comment being posted on every run, instead of updating the previous one, when the pull request has more than 30 comments (#337), thanks to [@Mohanad49](https://github.com/Mohanad49) for contribution

## [Pytest Coverage Comment 1.13.2](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.2)

**Release Date:** 2026-12-23

#### Changes

- fix the coverage table for txt reports from coverage.py configured with `precision` (e.g. `66.67%`): files with `100.00%` coverage were missing from the table, and the missed-lines and coverage columns were merged when the wider percentage left fewer than three spaces before it (#334), thanks to [@Mohanad49](https://github.com/Mohanad49) for contribution

## [Pytest Coverage Comment 1.13.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.1)

**Release Date:** 2026-11-08

#### Changes

- fix the `multiple-files` table breaking when a component's coverage files are missing (e.g. its tox env failed) — a blank line was added inside the table, so GitHub rendered the following rows as plain text (#327), thanks to [@h0nIg](https://github.com/h0nIg) for contribution
- README examples now fail the test step when pytest fails (`shell: bash` enables `pipefail`, so `pytest | tee` no longer hides the exit code) and still post the coverage comment with `if: ${{ !cancelled() }}` (#325, #329), thanks to [@ArturKlauser](https://github.com/ArturKlauser) for contribution

## [Pytest Coverage Comment 1.13.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.13.0)

**Release Date:** 2026-10-26

#### Changes

- new `annotate-missing-lines` option: adds GitHub annotations on lines added in the pull request or push that aren't covered by tests (missing lines and partial branches), shown right below the code in the "Files changed" tab. Works with txt, xml and json coverage on `pull_request`, `pull_request_target` and `push` events. Combine it with `hide-comment: true` to get annotations without a PR comment, fixes #321
- new `annotation-type` option to set the annotation level: `notice`, `warning` (default) or `error`
- `coverage-path-prefix` is now stripped only from the start of a changed file's path (previously the first match anywhere in the path was removed)

## [Pytest Coverage Comment 1.12.5](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.5)

**Release Date:** 2026-10-24

#### Changes

- escape report values in the coverage table and keep them out of markdown parsing, so a crafted coverage report can't inject HTML, markdown, links or a fake badge into the comment
- url-encode file paths in coverage table links, don't link paths with `..`, support windows `\` paths, and strip the workspace prefix from missing-line links
- fix a crash when a coverage report has a top-level folder named like an Object member (e.g. `constructor`)

## [Pytest Coverage Comment 1.12.4](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.4)

**Release Date:** 2026-10-24

#### Changes

- bump dev dependencies: `vitest` 5.0.5, `@vitest/coverage-v8` 5.0.5, `@types/node` 26.6.5, `eslint` 10.13.0, `typescript-eslint` 8.72.0, `prettier` 3.9.10, `vite` 8.3.5
- bump `undici` from 6.29.0 to 6.29.1 (fixes two high severity vulnerabilities)

## [Pytest Coverage Comment 1.12.3](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.3)

**Release Date:** 2026-10-03

#### Changes

- bump dev dependencies: `vitest` 5.0.3, `@vitest/coverage-v8` 5.0.3, `@types/node` 26.6.4, `eslint` 10.12.0, `typescript-eslint` 8.71.0, `prettier` 3.9.9 (#309)
- bump `undici` from 6.28.0 to 6.29.0 (#309)
- bump `brace-expansion` from 5.0.8 to 5.0.12 (fixes four security vulnerabilities) (#309)

## [Pytest Coverage Comment 1.12.2](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.2)

**Release Date:** 2026-09-01

#### Changes

- bump dev dependencies: `@types/node` 26.4.0, `@vercel/ncc` 0.45.0, `@vitest/coverage-v8` 4.1.11, `vitest` 4.1.11, `eslint` 10.9.1, `typescript-eslint` 8.68.0 (#302)

## [Pytest Coverage Comment 1.12.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.1)

**Release Date:** 2026-08-30

#### Changes

- fix a rare case where the comment was still too long and failed to post — it's now always truncated to fit GitHub's limit (#301), fixes #299

## [Pytest Coverage Comment 1.12.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.12.0)

**Release Date:** 2026-08-30

#### Changes

- show a warning inside the comment itself when it's too long (over 65,536 characters) and the detailed coverage report gets dropped — previously the report silently disappeared and the reason was only visible in the job log. The warning links to the job log, which lists the ways to reduce the comment size (#298), thanks to [@mschoettle](https://github.com/mschoettle) for contribution

## [Pytest Coverage Comment 1.11.2](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.11.2)

**Release Date:** 2026-08-26

#### Changes

- improve the comment message when `report-only-changed-files` is enabled and none of the changed files appear in the coverage report — it now says _"No changed files were found in the coverage report"_ instead of the misleading _"No files were changed during this commit"_ (#296), thanks to [@mschoettle](https://github.com/mschoettle) for contribution

## [Pytest Coverage Comment 1.11.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.11.1)

**Release Date:** 2026-08-22

#### Changes

- bump `undici` from 6.27.0 to 6.28.0 (fixes three security vulnerabilities)

## [Pytest Coverage Comment 1.11.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.11.0)

**Release Date:** 2026-08-02

#### Changes

- add `show-failed-tests` input that lists failed tests (up to `max-failed-tests`) in the comment as a collapsible block with the test name linked to its file, a short failure reason and the pytest output (#293), requested in #26
- add `max-failed-tests` input to cap the number of shown failed tests (30 by default, in total across all junit files, shared with `multiple-files` mode) (#293)
- add `failedTestsHtml` output with the rendered block, empty when the option is disabled or all tests pass (#293)

## [Pytest Coverage Comment 1.10.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.10.1)

**Release Date:** 2026-08-01

#### Changes

- bump dev dependencies: `@types/node` 26.1.2, `@vitest/coverage-v8` 4.1.10, `vitest` 4.1.10, `eslint` 10.8.0, `typescript-eslint` 8.65.0, `prettier` 3.9.6 (#290)
- bump `brace-expansion` from 5.0.6 to 5.0.8 (#287)
- bump `schneegans/dynamic-badges-action` from 1.8.0 to 1.9.0 in workflows (#289)

## [Pytest Coverage Comment 1.10.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.10.0)

**Release Date:** 2026-07-05

#### Changes

- add support for parsing the JSON coverage report from `coverage json` via the new `pytest-json-coverage-path` input, including branch coverage and partial-branch arrows (`line->target`, `line->exit`) that match `coverage report -m` (#286)

## [Pytest Coverage Comment 1.9.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.9.0)

**Release Date:** 2026-07-04

#### Changes

- fix the Coverage percentage when branch coverage is enabled — it now combines statement and branch coverage and rounds the same way `coverage report` does, instead of showing `100%` when branches are only partially covered (#284), thanks to [@mschoettle](https://github.com/mschoettle) for contribution

## [Pytest Coverage Comment 1.8.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.8.0)

**Release Date:** 2026-06-27

#### Changes

- show partially-covered branches as `line->target` arrows in the `Missing` column when parsing XML coverage (`pytest-xml-coverage-path`), matching the output of `coverage report --show-missing` (#274), thanks to [@mschoettle](https://github.com/mschoettle) for contribution

## [Pytest Coverage Comment 1.7.3](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.7.3)

**Release Date:** 2026-06-27

#### Changes

- bump `@vercel/ncc` 0.38.4 → 0.44.0 (Node 24/26 + TypeScript 6 support)
- bump dev dependencies: `@types/node` 26.0.1, `vitest` 4.1.9, `eslint` 10.6.0, `typescript-eslint` 8.62.0, `prettier` 3.8.5

## [Pytest Coverage Comment 1.7.2](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.7.2)

**Release Date:** 2026-04-18

#### Changes

- bump dev dependencies: `typescript` 6.0.3, `vitest` 4.1.4, `eslint` 10.2.1, `typescript-eslint` 8.58.2

## [Pytest Coverage Comment 1.7.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.7.1)

**Release Date:** 2026-03-14

#### Changes

- fix 5 security vulnerabilities in `undici` (6.23.0 → 6.24.1) (#260)
- bump dev dependencies

## [Pytest Coverage Comment 1.7.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.7.0)

**Release Date:** 2026-03-13

#### Changes

- enable immutable releases for supply chain security (#256)
- bump `flatted` from 3.3.3 to 3.4.1 to fix security vulnerability

**Note:** No changes to action inputs, outputs, or behavior. This improves release security following [GitHub's immutable releases](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases) feature.

## [Pytest Coverage Comment 1.6.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.6.0)

**Release Date:** 2026-03-06

#### Changes

- migrate codebase from JavaScript to TypeScript
- add unit tests (91 tests) using Vitest with V8 coverage

**Note:** This is an internal rewrite — no changes to action inputs, outputs, or behavior. Fully backward compatible.

## [Pytest Coverage Comment 1.5.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.5.0)

**Release Date:** 2026-02-28

#### Changes

- feat: add `hide-emoji` option to hide emoji shortcodes from the test summary table (#251)
- docs: update README examples to use `@v1` tag and latest action versions (`checkout@v6`, `setup-python@v6`)

## [Pytest Coverage Comment 1.4.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.4.0)

**Release Date:** 2026-02-22

#### Changes

- feat: auto-detect and display branch coverage columns (`Branch`, `BrPart`) in coverage table (#110)
- supported for both text format (`pytest --cov --cov-branch`) and XML format (`coverage.xml`)
- no new action inputs required — columns appear automatically when branch data is present
- fully backward compatible — existing users see no change

## [Pytest Coverage Comment 1.3.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.3.0)

**Release Date:** 2026-02-21

#### Changes

- feat: add XML coverage support in `multiple-files` mode (#200), thanks to [@hayes0724](https://github.com/hayes0724) for contribution
- `multiple-files` input now auto-detects XML coverage files by `.xml` extension
- allows mixing TXT and XML coverage formats in the same multi-file report (useful for monorepos)
- add safety check for XML coverage structure to prevent runtime errors

## [Pytest Coverage Comment 1.2.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.2.1)

**Release Date:** 2026-02-21

#### Changes

- fix fork PR permission error with specific guidance for `pull_request_target` (#243)
- bump production deps: `@actions/core` to 2.0.3, `@actions/github` to 8.0.1
- bump dev deps: `eslint` to 10.0.1, `globals` to 17.3.0, `prettier` to 3.8.1
- upgrade action runtime from `node20` to `node24`
- fix comment-too-long code path not replacing HTML with shorter report

## [Pytest Coverage Comment 1.2.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.2.0)

**Release Date:** 2025-11-15

#### Changes

- feat: add `text-instead-badge` option to display coverage as simple text instead of badge images (#235)
- text format displays as `XX% (covered/total)` (e.g., `85% (42/50)`)
- applies to all coverage reports: main summary and multiple-files tables
- fully backward compatible - badge mode remains the default
- feat: add automatic server URL detection for self-hosted GitHub instances (#234)

**Note:** Starting from this version, version bumps follow conventional semantic versioning (MAJOR.MINOR.PATCH) instead of only bumping PATCH versions.

## [Pytest Coverage Comment 1.1.59](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.59)

**Release Date:** 2025-11-08

#### Changes

- fix "Resource not accessible by integration" error with better error handling and documentation (#68)
- update permission examples to show minimal required permissions (contents: read, pull-requests: write)
- upgrade package-lock.json from lockfileVersion 2 to 3 (causes extensive but cosmetic changes in dist/index.js)

## [Pytest Coverage Comment 1.1.58](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.58)

**Release Date:** 2025-11-08

#### Changes

- fix handling of annotated git tags in push events (#195)
- update `@actions/github` from v4.0.0 to v6.0.1 (#229)
- fix 3 security vulnerabilities in Octokit dependencies

## [Pytest Coverage Comment 1.1.57](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.57)

**Release Date:** 2025-08-30

#### Changes

- fix coverageHtml output empty when using XML coverage files (#204)
- ensure proper HTML generation for both text and XML coverage file types

## [Pytest Coverage Comment 1.1.56](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.56)

**Release Date:** 2025-08-09

#### Changes

- fix GitHub Actions matrix syntax parsing error in action.yml (#214)

## [Pytest Coverage Comment 1.1.55](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.55)

**Release Date:** 2025-08-09

#### Changes

- fix GitHub Action Summary size limit error by implementing automatic truncation for summaries exceeding 1MB (#209)
- add `remove-links-to-files` and `remove-links-to-lines` options to reduce comment size by removing clickable links
- improve README with collapsible sections, better examples, and comprehensive troubleshooting guide
- align action.yml descriptions with README for consistency and clarity
- enhance comment size warning system with suggestions for new link removal options
- bump dev dependencies

## [Pytest Coverage Comment 1.1.54](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.54)

**Release Date:** 2025-04-30

#### Changes

- add support for new format for `pytest-coverage-path`, basically it add support for output of `pytest-cov >= 6.0.0`
- bump dev dependencies

## [Pytest Coverage Comment 1.1.53](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.53)

**Release Date:** 2024-10-10

#### Changes

- add option `xml-skip-covered` to skip lines that covered for 100% based on xml report, thanks to [@NikTerentev](https://github.com/NikTerentev) for contribution
- bump dev dependencies and minor for `@actions/core`

## [Pytest Coverage Comment 1.1.52](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.52)

**Release Date:** 2024-06-30

#### Changes

- fix commit `sha` and `ref` for `workflow_run`, instead of from the default branch, thanks to [@cecheta](https://github.com/cecheta) for contribution
- use `label` instead of `ref` for `workflow_run` and `workflow_dispatch`, thanks to [@cecheta](https://github.com/cecheta) for contribution
- use data from all testsuites instead the first one, thanks to [@eltoder](https://github.com/eltoder) for contribution

## [Pytest Coverage Comment 1.1.51](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.51)

**Release Date:** 2024-01-13

#### Changes

- add `workflow_run` to the events that can trigger this action, big thanks to [@Bouni](https://github.com/Bouni) for contribution

## [Pytest Coverage Comment 1.1.50](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.50)

**Release Date:** 2023-11-26

#### Changes

- add support for updateing the comment in PR through `workflow_dispatch` event by passing manually issue number, thanks to [@alexjyong](https://github.com/alexjyong) for contribution

## [Pytest Coverage Comment 1.1.49](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.49)

**Release Date:** 2023-11-15

#### Changes

- remove warning by run in `node20` instead `node16`
- add support for `workflow_dispatch` event, thanks to [@f100024](https://github.com/f100024) for contribution

## [Pytest Coverage Comment 1.1.48](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.48)

**Release Date:** 2023-08-02

#### Changes

- Fix wrong badge link when have an empty space in total coverage

## [Pytest Coverage Comment 1.1.47](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.47)

**Release Date:** 2023-03-18

#### Changes

- Fix generating coverage report when all files `skip-covered`

## [Pytest Coverage Comment 1.1.46](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.46)

**Release Date:** 2023-03-03

#### Changes

- Fix broken links that include double underscores like `__init__.py`
- Bump dev dependencies

## [Pytest Coverage Comment 1.1.45](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.45)

**Release Date:** 2023-02-04

#### Changes

- Fix commit sha in links when event is `pull_request_target`

## [Pytest Coverage Comment 1.1.44](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.44)

**Release Date:** 2023-01-31

#### Changes

- Support `pull_request_target` event to add comments
- Bump dev dependencies

## [Pytest Coverage Comment 1.1.43](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.43)

**Release Date:** 2023-01-23

#### Changes

- Export right `stms` when using `pytest-xml-coverage-path`, thanks to [@ricardolsmendes](https://github.com/ricardolsmendes) for contribution
- Fix some typos in comments

## [Pytest Coverage Comment 1.1.42](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.42)

**Release Date:** 2023-01-09

#### Changes

- Update the previous comment with non-default github-token

## [Pytest Coverage Comment 1.1.41](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.41)

**Release Date:** 2022-12-24

#### Changes

- Fix output of the `coverage` when using only `pytest-xml-coverage-path`

## [Pytest Coverage Comment 1.1.40](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.40)

**Release Date:** 2022-12-03

#### Changes

- Support for url for github enterprise repositories, thanks to [@jbcumming](https://github.com/jbcumming) for contribution
- Minor readme improvements, thanks to [@AlexanderLanin](https://github.com/AlexanderLanin) for contribution

## [Pytest Coverage Comment 1.1.39](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.39)

**Release Date:** 2022-11-26

#### Changes

- Support matrix with individual comments. When you run in a matrix, and you want that every job will post a comment, you can use the `unique-id-for-comment: ${{ matrix.python-version }}`. This will post a comment for every job, and will update them on every run.

## [Pytest Coverage Comment 1.1.38](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.38)

**Release Date:** 2022-11-26

#### Changes

- Fix when using `multiple-files` table is not formatted correctly, because of the column count mismatch thanks to [@jbcumming](https://github.com/jbcumming) for contribution

## [Pytest Coverage Comment 1.1.37](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.37)

**Release Date:** 2022-10-20

#### Changes

- Fix failing the action when the event type is not `pull_request`/`push`. Now it will just post `warning` message if you try to comment (and not fail the whole action). If you just using an `output` of the action you will be able to run this action on events like `schedule`/`workflow_dispatch` etc
- Add full `CHANGELOG.md` (current file with all history). Those whos use `dependabot` now will be able to see the changes directly in the PR

## [Pytest Coverage Comment 1.1.36](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.36)

**Release Date:** 2022-10-12

#### Changes

- Upgrade `node12` to `node16`(otherwise GitHub print `warning` on that)

## [Pytest Coverage Comment 1.1.35](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.35)

**Release Date:** 2022-09-06

#### Changes

- fix empty folders on changed files (the report show empty folders even they don't contain files)

## [Pytest Coverage Comment 1.1.34](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.34)

**Release Date:** 2022-09-06

#### Changes

- fix warning when use `coverage-xml`

## [Pytest Coverage Comment 1.1.33](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.33)

**Release Date:** 2022-08-29

#### Changes

- add support for `coverage.xml`, thanks to [@xportation](https://github.com/xportation) for contribution

## [Pytest Coverage Comment 1.1.32](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.32)

**Release Date:** 2022-08-10

#### Changes

- add multi files to coverage report

## [Pytest Coverage Comment 1.1.31](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.31)

**Release Date:** 2022-08-09

#### Changes

- Add option to remove link on badge `remove-link-from-badge`

## [Pytest Coverage Comment 1.1.30](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.30)

**Release Date:** 2022-08-05

#### Changes

- fix typo, thanks to [@SimonOsipov](https://github.com/SimonOsipov) for contribution

## [Pytest Coverage Comment 1.1.29](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.29)

**Release Date:** 2022-06-29

#### Changes

- fix changed files (when the first commit comes in `push` evnet, it fails to compare it with `head` commit)

## [Pytest Coverage Comment 1.1.28](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.28)

**Release Date:** 2022-04-27

#### Changes

- Add comment to report when no files changed: <br/> _report-only-changed-files is enabled. No files were changed during this commit :)_

## [Pytest Coverage Comment 1.1.27](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.27)

**Release Date:** 2022-04-26

#### Changes

- fix parse on big files

## [Pytest Coverage Comment 1.1.26](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.26)

**Release Date:** 2022-04-22

#### Changes

- show elapsed time in minutes when it's more than 60 seconds
- If the elapsed time is more than 1 minute, it will show it in a different format (`555.0532s` > `9m 15s`), the output format will be the same as junit.xml (`555.0532s`).

## [Pytest Coverage Comment 1.1.26](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.26)

**Release Date:** 2022-04-22

#### Changes

- Elapsed time in minutes

## [Pytest Coverage Comment 1.1.25](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.25)

**Release Date:** 2022-04-06

#### Changes

- Fix ahead of base commit

## [Pytest Coverage Comment 1.1.24](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.24)

**Release Date:** 2022-03-15

#### Changes

- Correct coverage header words to include

## [Pytest Coverage Comment 1.1.23](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.23)

**Release Date:** 2022-03-14

#### Changes

- prefix to changed files

## [Pytest Coverage Comment 1.1.22](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.22)

**Release Date:** 2022-03-12

#### Changes

- fix missing lines

## [Pytest Coverage Comment 1.1.21](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.21)

**Release Date:** 2022-03-10

#### Changes

- add links in comment with prefix

## [Pytest Coverage Comment 1.1.20](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.20)

**Release Date:** 2022-03-08

#### Changes

- fix cover td

## [Pytest Coverage Comment 1.1.19](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.19)

**Release Date:** 2022-02-24

#### Changes

- fix cover export with old syntax

## [Pytest Coverage Comment 1.1.18](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.18)

**Release Date:** 2022-02-24

#### Changes

- fix cover percentage when using `cov-branch`

## [Pytest Coverage Comment 1.1.17](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.17)

**Release Date:** 2022-01-21

#### Changes

- add option to `reportOnlyChangedFiles`

## [Pytest Coverage Comment 1.1.16](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.16)

**Release Date:** 2021-12-09

#### Changes

- fix table when missing column are not there

## [Pytest Coverage Comment 1.1.15](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.15)

**Release Date:** 2021-12-09

#### Changes

- fix repository name when `undefined` \
  Thanks to [@OTooleMichael](https://github.com/OTooleMichael) for contribution

## [Pytest Coverage Comment 1.1.14](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.14)

**Release Date:** 2021-12-04

#### Changes

- fix repository name when run on `schedule`

## [Pytest Coverage Comment 1.1.13](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.13)

**Release Date:** 2021-12-01

#### Changes

- fix parsing issues in some cases

## [Pytest Coverage Comment 1.1.12](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.12)

**Release Date:** 2021-11-11

#### Changes

- Add summary report to output to multiFiles

## [Pytest Coverage Comment 1.1.11](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.11)

**Release Date:** 2021-10-31

#### Changes

- add warnings to output

## [Pytest Coverage Comment 1.1.10](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.10)

**Release Date:** 2021-10-16

#### Changes

- fork for notSuccessTestInfo

## [Pytest Coverage Comment 1.1.9](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.9)

**Release Date:** 2021-09-08

#### Changes

- add values from to output variables

## [Pytest Coverage Comment 1.1.8](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.8)

**Release Date:** 2021-09-08

#### Changes

- add `coverageHtml` to multiFiles mode

## [Pytest Coverage Comment 1.1.7](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.7)

**Release Date:** 2021-09-08

#### Changes

- Export coverage example

## [Pytest Coverage Comment 1.1.6](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.6)

**Release Date:** 2021-07-26

#### Changes

- Add option to hide the comment (will generate only the `output`)

## [Pytest Coverage Comment 1.1.5](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.5)

**Release Date:** 2021-07-17

#### Changes

- fix error body to long

## [Pytest Coverage Comment 1.1.4](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.4)

**Release Date:** 2021-07-13

#### Changes

- add output for first file when multiple files mode enabled

## [Pytest Coverage Comment 1.1.3](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.3)

**Release Date:** 2021-06-24

#### Changes

- fix validation of a coverage file

## [Pytest Coverage Comment 1.1.2](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.2)

**Release Date:** 2021-06-23

#### Changes

- add check if coverage file is valid

## [Pytest Coverage Comment 1.1.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.1)

**Release Date:** 2021-06-19

#### Changes

- ignore files that didn't exists in multi-mode

## [Pytest Coverage Comment 1.1.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.1.0)

**Release Date:** 2021-06-15

#### Changes

- Multiple Files Mode (can be useful on mono-repo projects)
  ![Result Multiple Files Mode Example](https://user-images.githubusercontent.com/289035/122121939-ddd0c500-ce34-11eb-8546-89a8a769e065.png)

## [Pytest Coverage Comment 1.0.1](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.0.1)

**Release Date:** 2021-06-15

#### Changes

- improove watermark

## [Pytest Coverage Comment 1.0](https://github.com/MishaKav/pytest-coverage-comment/tree/v1.0)

**Release Date:** 2021-06-02

#### Changes

- Initial publication on GitHub. The first release of the action.
