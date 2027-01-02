import { expect, test, describe, beforeEach } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getCoverageReport, toHtml, exportedForTesting } from '../src/parse';
import { getContentFile } from '../src/utils';
import { spyCore } from './setup';
import type { Options } from '../src/types';

const {
  parseOneLine,
  parseTotalLine,
  getActualLines,
  getTotal,
  getWarnings,
  isValidCoverageContent,
  hasBranchCoverage,
  parse,
  toTable,
} = exportedForTesting;

const dataPath = path.resolve(__dirname, '..', 'data');

const baseOptions: Options = {
  token: 'token_123',
  repository: 'MishaKav/pytest-coverage-comment',
  commit: 'abc123',
  prefix: '',
  pathPrefix: '',
  covFile: '',
  covXmlFile: '',
  covJsonFile: '',
  xmlFile: '',
  title: 'Coverage Report',
  badgeTitle: 'Coverage',
  hideBadge: false,
  hideReport: false,
  createNewComment: false,
  hideComment: false,
  hideEmoji: false,
  xmlSkipCovered: false,
  reportOnlyChangedFiles: false,
  removeLinkFromBadge: false,
  removeLinksToFiles: false,
  removeLinksToLines: false,
  textInsteadBadge: false,
  defaultBranch: 'main',
  xmlTitle: '',
  showFailedTests: false,
  maxFailedTests: 30,
  multipleFiles: [],
  repoUrl: 'https://github.com/MishaKav/pytest-coverage-comment',
};

describe('isValidCoverageContent', () => {
  test('should return false for empty input', () => {
    expect(isValidCoverageContent('')).toBe(false);
  });

  test('should return true for valid coverage content', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    expect(isValidCoverageContent(content!)).toBe(true);
  });

  test('should return false for content missing keywords', () => {
    expect(isValidCoverageContent('just some text')).toBe(false);
  });
});

describe('hasBranchCoverage', () => {
  test('should return false for empty input', () => {
    expect(hasBranchCoverage('')).toBe(false);
  });

  test('should return false for regular coverage data', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    expect(hasBranchCoverage(content!)).toBe(false);
  });

  test('should return true for branch coverage data', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_11.txt'),
    );
    expect(content).not.toBeNull();
    expect(hasBranchCoverage(content!)).toBe(true);
  });
});

describe('parseOneLine', () => {
  test('should return null for empty input', () => {
    expect(parseOneLine(null)).toBeNull();
  });

  test('should parse a regular line', () => {
    const line =
      'functions/example_completed/example_completed.py                64    19    70%   33, 39-45, 48-51, 55-58, 65-70, 91-92';
    const result = parseOneLine(line);
    expect(result).not.toBeNull();
    expect(result!.name).toBe(
      'functions/example_completed/example_completed.py',
    );
    expect(result!.stmts).toBe('64');
    expect(result!.miss).toBe('19');
    expect(result!.cover).toBe('70%');
    expect(result!.missing).toContain('33');
  });

  test('should parse a line with 100% coverage', () => {
    const line =
      'functions/example.py                                            10     0   100%';
    const result = parseOneLine(line);
    expect(result).not.toBeNull();
    expect(result!.cover).toBe('100%');
    expect(result!.missing).toBeNull();
  });

  test('should return null for lines with too few columns', () => {
    expect(parseOneLine('short line')).toBeNull();
  });

  // reports of coverage.py with `precision = 2`, the percentage can be one space after the column before it
  test('parses percentages with decimals', () => {
    expect(
      parseOneLine('pkg/calc.py           6      2  66.67%   4, 8'),
    ).toEqual({
      name: 'pkg/calc.py',
      stmts: '6',
      miss: '2',
      cover: '66.67%',
      missing: ['4', '8'],
    });
    expect(
      parseOneLine(
        'pkg/calc.py           6      2      2      1  62.50%   4, 8',
        true,
      ),
    ).toEqual({
      name: 'pkg/calc.py',
      stmts: '6',
      miss: '2',
      branch: '2',
      brpart: '1',
      cover: '62.50%',
      missing: ['4', '8'],
    });
  });

  test('keeps a percentage in the file name', () => {
    for (const cover of ['67%', '66.67%']) {
      expect(
        parseOneLine(`pkg/up 1.25%.py       6      2  ${cover.padStart(6)}   4, 8`),
      ).toEqual({
        name: 'pkg/up 1.25%.py',
        stmts: '6',
        miss: '2',
        cover,
        missing: ['4', '8'],
      });
    }
  });

  test('handles 100% coverage with decimals', () => {
    for (const line of [
      'pkg/full.py           1      0 100.00%',
      'pkg/full.py       1      0  100.00%',
    ]) {
      const result = parseOneLine(line);
      expect(result!.miss).toBe('0');
      expect(result!.cover).toBe('100%');
      expect(result!.missing).toBeNull();
    }
  });
});

describe('parseTotalLine', () => {
  test('should return null for empty input', () => {
    expect(parseTotalLine(null)).toBeNull();
  });

  test('should parse a total line', () => {
    const line =
      'TOTAL                                                        1055    739    30%';
    const result = parseTotalLine(line);
    expect(result).not.toBeNull();
    expect(result!.name).toBe('TOTAL');
    expect(result!.stmts).toBe('1055');
    expect(result!.miss).toBe('739');
    expect(result!.cover).toBe('30%');
  });

  test('should return null for short lines', () => {
    expect(parseTotalLine('TOTAL  10')).toBeNull();
  });

  test('parses percentages with decimals', () => {
    expect(
      parseTotalLine('TOTAL                 7      2  71.43%')!.cover,
    ).toBe('71.43%');
    expect(parseTotalLine('TOTAL             1      0  100.00%')!.cover).toBe(
      '100.00%',
    );
  });
});

describe('getActualLines', () => {
  test('should return null for empty input', () => {
    expect(getActualLines('')).toBeNull();
  });

  test('should extract actual lines from coverage data', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const lines = getActualLines(content!);
    expect(lines).not.toBeNull();
    expect(lines!.length).toBeGreaterThan(0);
  });
});

describe('getTotal', () => {
  test('should return null for empty input', () => {
    expect(getTotal(null)).toBeNull();
  });

  test('should return total from coverage file', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const total = getTotal(content);
    expect(total).not.toBeNull();
    expect(total!.name).toBe('TOTAL');
    expect(total!.cover).toBe('30%');
  });
});

describe('getWarnings', () => {
  test('should return 0 for empty input', () => {
    expect(getWarnings(null)).toBe(0);
  });

  test('should return 0 when no warnings present', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    expect(getWarnings(content)).toBe(0);
  });

  test.each([
    ['=== 219 passed, 1 skipped, 2441 warnings in 469.61s (0:07:49) ===', 2441],
    ['=== 10 passed, 1 warning in 0.05s ===', 1],
    ['=== 1 passed, 3 warnings, 1 error in 0.13s ===', 3],
    ['=== 1 warning, 2 errors in 0.13s ===', 1],
    ['=== 2 passed, 2 warnings, 3 subtests passed in 0.04s ===', 2],
    ['1 passed, 1 warning in 0.03s', 1],
    ['=== 1 passed, 2 warnings in 0.05 seconds ===', 2],
    ['=== 33 passed in 4.68s ===', 0],
  ])('should count the warnings of "%s"', (line, expected) => {
    expect(getWarnings(`TOTAL    4    1    75%\n${line}\n`)).toBe(expected);
  });

  test.each([
    ['=== 1 failed, 1 passed, 2 warnings in 0.05s ===', 2],
    ['=== 1 failed, 1 passed in 0.05s ===', 0],
  ])('should skip similar lines of a failed test: "%s"', (line, expected) => {
    const content = [
      '----------------------------- Captured stdout call -----------------------------',
      '=== 7 passed, 1 warning in 0.10s ===',
      '_______________ coverage: platform linux, python 3.14.6-final-0 ________________',
      'TOTAL    4    1    75%',
      'FAILED test_a.py::test_n - TimeoutError: gave up after 3 attempts in 1.50s',
      line,
    ].join('\n');
    expect(getWarnings(content)).toBe(expected);
  });
});

describe('getCoverageReport', () => {
  beforeEach(() => {
    spyCore.error.mockClear();
    spyCore.info.mockClear();
  });

  test('should return default when covXmlFile is set', () => {
    const options = { ...baseOptions, covXmlFile: 'some.xml' };
    const result = getCoverageReport(options);
    expect(result).toEqual({
      html: '',
      coverage: '0',
      color: 'red',
      warnings: 0,
    });
  });

  test('should return default for empty covFile', () => {
    const result = getCoverageReport(baseOptions);
    expect(result.html).toBe('');
    expect(result.coverage).toBe('0');
    expect(result.color).toBe('red');
  });

  test('should generate report from valid coverage file', () => {
    const covFilePath = path.join(dataPath, 'pytest-coverage_4.txt');
    const options = { ...baseOptions, covFile: covFilePath };
    const result = getCoverageReport(options);
    expect(result.html).toContain('img.shields.io/badge');
    expect(result.coverage).toBe('30%');
    expect(result.color).toBe('red');
    expect(result.warnings).toBe(0);
  });
});

describe('toHtml', () => {
  test('should generate HTML with badge', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const html = toHtml(content, baseOptions);
    expect(html).toContain('img.shields.io/badge');
    expect(html).toContain('Coverage Report');
    expect(html).toContain('<details>');
  });

  test('should hide badge when hideBadge is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = { ...baseOptions, hideBadge: true };
    const html = toHtml(content, options);
    expect(html).not.toContain('img.shields.io/badge');
    expect(html).toContain('<details>');
  });

  test('should hide report when hideReport is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = { ...baseOptions, hideReport: true };
    const html = toHtml(content, options);
    expect(html).toContain('img.shields.io/badge');
    expect(html).not.toContain('<details>');
  });

  test('should use text instead of badge when textInsteadBadge is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = { ...baseOptions, textInsteadBadge: true };
    const html = toHtml(content, options);
    expect(html).not.toContain('img.shields.io/badge');
    expect(html).toContain('30%');
    expect(html).toContain('(');
  });

  test('text badge fraction stays statement-only for text reports with branches', () => {
    // In coverage.py text reports BrPart is partial branches, not missing
    // arcs, so the fraction must not use branch counts (TOTAL: 1345 1002 386 1 22%).
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_6.txt'),
    );
    const options = { ...baseOptions, textInsteadBadge: true };
    const html = toHtml(content, options);
    expect(html).toContain('22% (343/1345)');
  });

  test('should remove link from badge when removeLinkFromBadge is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = {
      ...baseOptions,
      removeLinkFromBadge: true,
      hideReport: true,
    };
    const html = toHtml(content, options);
    expect(html).toContain('<img');
    // Badge itself should not be wrapped in <a> tag
    expect(html).not.toContain('<a href=');
  });

  test('should return empty string for null data', () => {
    const html = toHtml(null, baseOptions);
    expect(html).toBe('');
  });
});

describe('toTable', () => {
  beforeEach(() => {
    spyCore.warning.mockClear();
  });

  test('should generate table from coverage data', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const table = toTable(content, { ...baseOptions });
    expect(table).toContain('<table>');
    expect(table).toContain('TOTAL');
  });

  test('should filter by changed files when reportOnlyChangedFiles is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = {
      ...baseOptions,
      reportOnlyChangedFiles: true,
      changedFiles: {
        all: ['functions/example_completed/example_completed.py'],
      },
    };
    const table = toTable(content, options);
    expect(table).toContain('example_completed');
    expect(table).not.toContain('resources.py');
  });

  test('should show message when no changed files match', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = {
      ...baseOptions,
      reportOnlyChangedFiles: true,
      changedFiles: { all: ['nonexistent.py'] },
    };
    const table = toTable(content, options);
    expect(table).toContain('report-only-changed-files is enabled');
  });

  test('should remove links to files when removeLinksToFiles is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = {
      ...baseOptions,
      removeLinksToFiles: true,
      removeLinksToLines: true,
    };
    const table = toTable(content, options);
    // With both file and line links removed, no <a href> should exist
    expect(table).not.toContain('<a href=');
  });

  test('should remove links to lines when removeLinksToLines is true', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const options = { ...baseOptions, removeLinksToLines: true };
    const table = toTable(content, options);
    // The table should have missing columns but no links to lines
    if (table && table.includes('Missing')) {
      expect(table).not.toMatch(/<a href="[^"]*#L\d+/);
    }
  });
});

describe('parse', () => {
  test('should return null for invalid data', () => {
    expect(parse('not valid coverage data')).toBeNull();
  });

  test('should parse valid coverage data', () => {
    const content = getContentFile(
      path.join(dataPath, 'pytest-coverage_4.txt'),
    );
    const result = parse(content!);
    expect(result).not.toBeNull();
    expect(result!.length).toBeGreaterThan(0);
    expect(result![0]).toHaveProperty('name');
    expect(result![0]).toHaveProperty('stmts');
    expect(result![0]).toHaveProperty('miss');
    expect(result![0]).toHaveProperty('cover');
  });
});

// pytest prints the output of failed tests before the coverage report
describe('TOTAL in the output of a failed test', () => {
  const report = [
    '__________________________________ test_total __________________________________',
    '----------------------------- Captured stdout call -----------------------------',
    'Invoice',
    'TOTAL     3      0   100%',
    '_______________ coverage: platform linux, python 3.14.6-final-0 ________________',
    '',
    'Name                Stmts   Miss  Cover   Missing',
    '-------------------------------------------------',
    'src/shop/calc.py       15      8    47%   8-10, 14-16, 20-21',
    'src/shop/full.py        2      0   100%',
    '-------------------------------------------------',
    'TOTAL                  17      8    53%',
    '=========================== short test summary info ============================',
    'FAILED tests/test_bad.py::test_total - AssertionError',
  ].join('\n');

  test('reads the total of the coverage report', () => {
    expect(getTotal(report)).toEqual({
      name: 'TOTAL',
      stmts: '17',
      miss: '8',
      cover: '53%',
    });
  });

  test('keeps the files of the coverage report', () => {
    expect(parse(report)!.map((line) => line.name)).toEqual([
      'src/shop/calc.py',
      'src/shop/full.py',
    ]);
  });
});

describe('untrusted report values', () => {
  // minimal pytest-cov text report with one file row
  const report = (row: string, total = '80%'): string =>
    [
      '----------- coverage: platform linux, python 3.8.3-final-0 -----------',
      'Name                          Stmts   Miss  Cover   Missing',
      '-----------------------------------------------------------',
      row,
      '-----------------------------------------------------------',
      `TOTAL                            10      2    ${total}`,
    ].join('\n');

  test('escapes html and keeps the table in a markdown-free html block', () => {
    const html = toHtml(
      report(
        'src/<img src=x onerror=alert(1)>"[a](evil).py      10    2    80%   1-2',
      ),
      baseOptions,
    );

    expect(html.startsWith('<!-- pytest-coverage-comment -->')).toBe(true);
    expect(html).not.toContain('<img src=x');
    expect(html).toContain(
      '&lt;img src=x onerror=alert(1)&gt;&quot;[a](evil).py</a>',
    );
    expect(html).not.toContain('"[a](evil)');
  });

  test('does not link paths that leave the repo with ..', () => {
    const html = toHtml(
      report('../../attacker/repo/blob/main/x.py      10    2    80%   1-2'),
      baseOptions,
    );

    expect(html).not.toMatch(/<a href="[^"]*">x\.py<\/a>/);
    expect(html).not.toMatch(/<a href="[^"]*">1&ndash;2<\/a>/);
    expect(html).toContain('<td>1&ndash;2</td>');
  });

  test('links windows paths with forward slashes and checks them for ..', () => {
    const html = toHtml(
      report('src\\a.py      10    2    80%   1-2'),
      baseOptions,
    );
    const unsafe = toHtml(
      report('..\\..\\x.py      10    2    80%   1-2'),
      baseOptions,
    );

    expect(html).toContain('/blob/abc123/src/a.py#L1-L2');
    expect(unsafe).not.toMatch(/<a href="[^"]*">1&ndash;2<\/a>/);
  });

  test('strips the workspace prefix from missing-line links', () => {
    const html = toHtml(report('/ws/src/a.py      10    2    80%   1-2'), {
      ...baseOptions,
      prefix: '/ws/',
    });

    expect(html).toContain('/blob/abc123/src/a.py#L1-L2');
  });

  test('handles a folder named like an Object member', () => {
    const html = toHtml(
      report('constructor/a.py      10    2    80%   1-2'),
      baseOptions,
    );

    expect(html).toContain('<b>constructor</b>');
  });

  test('only puts a numeric total into the badge', () => {
    const html = toHtml(
      report('src/a.py      10    2    80%   1-2', 'approved-brightgreen.svg?'),
      baseOptions,
    );

    expect(html).not.toContain('badge/Coverage-approved');
  });

  test('derives the badge color from the validated total', () => {
    const html = toHtml(
      report('src/a.py      10    2    80%   1-2', '99%evil'),
      baseOptions,
    );

    expect(html).toContain('badge/Coverage-025-red.svg');
  });

  test('exports the color of the validated total', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cov-txt-'));
    const covFile = path.join(dir, 'coverage.txt');
    fs.writeFileSync(
      covFile,
      report('src/a.py      10    2    80%   1-2', '99%evil'),
    );

    try {
      expect(getCoverageReport({ ...baseOptions, covFile }).color).toBe('red');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('shows dunder file names as is, markdown is not parsed in the block', () => {
    const html = toHtml(
      report('src/__init__.py      10    2    80%   1-2'),
      baseOptions,
    );

    expect(html).toContain('>__init__.py</a>');
  });
});
