import * as core from '@actions/core';
import {
  getPathToFile,
  getContentFile,
  getCoverageColor,
  escapeHtmlAttr,
  encodePath,
  hasParentSegment,
} from './utils';
import type {
  Options,
  CoverageLine,
  TotalLine,
  CoverageReport,
  DataFromXml,
} from './types';

// return true if "coverage file" include all special words
const isValidCoverageContent = (data: string): boolean => {
  if (!data || !data.length) {
    return false;
  }

  const wordsToInclude = [
    'coverage: platform',
    'Stmts',
    'Miss',
    'Cover',
    'TOTAL',
  ];

  return wordsToInclude.every((w) => data.includes(w));
};

// return true if coverage data includes branch coverage columns
const hasBranchCoverage = (data: string): boolean => {
  if (!data || !data.length) {
    return false;
  }

  return data.includes('Branch') && data.includes('BrPart');
};

// return full html coverage report and coverage percentage
export const getCoverageReport = (options: Options): CoverageReport => {
  const { covFile, covXmlFile } = options;

  if (!covXmlFile) {
    try {
      const covFilePath = getPathToFile(covFile);
      const content = getContentFile(covFilePath);
      const coverage = getTotalCoverage(content);
      const isValid = isValidCoverageContent(content!);

      if (content && !isValid) {
        // prettier-ignore
        core.error(`Coverage file "${covFilePath}" has bad format or wrong data`);
      }

      if (content && isValid) {
        const html = toHtml(content, options);
        const total = getTotal(content);
        const warnings = getWarnings(content);
        const color = getCoverageColor(toBadgeCover(total ? total.cover : '0'));

        const lines = parse(content) ?? [];

        return { html, coverage, color, warnings: warnings ?? 0, lines };
      }
    } catch (error) {
      core.error(`Generating coverage report. ${(error as Error).message}`);
    }
  }

  return { html: '', coverage: '0', color: 'red', warnings: 0 };
};

// get index of the line where the coverage report starts, the output of failed tests comes before it
const getReportStart = (lines: string[]): number =>
  lines.findIndex((l) => l.includes('coverage: platform'));

// get actual lines from coverage-file
const getActualLines = (data: string): string[] | null => {
  if (!data || !data.length) {
    return null;
  }

  const lines = data.split('\n');
  const startIndex = getReportStart(lines);
  const endIndex = lines.findIndex(
    (l, i) => i > startIndex && l.includes('TOTAL '),
  );
  if (startIndex === -1) {
    return null;
  }

  const oldFormatLines = lines.slice(startIndex + 3, endIndex - 1);
  const newFormatLines = oldFormatLines.filter(
    (l) => !l.split('').every((c) => c === '-'),
  );

  return newFormatLines;
};

// get total line from coverage-file
const getTotal = (data: string | null): TotalLine | null => {
  if (!data || !data.length) {
    return null;
  }

  const lines = data.split('\n');
  const startIndex = getReportStart(lines);
  const line = lines.find((l, i) => i > startIndex && l.includes('TOTAL    '));
  const hasBranch = hasBranchCoverage(data);

  return parseTotalLine(line ?? null, hasBranch);
};

// get number of warnings from coverage-file
const getWarnings = (data: string | null): number => {
  if (!data || !data.length) {
    return 0;
  }

  const WARNINGS_KEY = ' warnings in ';
  if (!data.includes(WARNINGS_KEY)) {
    return 0;
  }

  const line = data.split('\n').find((l) => l.includes(WARNINGS_KEY));
  if (!line) {
    return 0;
  }
  const lineArr = line.split(' ');
  const indexOfWarnings = lineArr.findIndex((i) => i === 'warnings');

  return parseInt(lineArr[indexOfWarnings - 1]);
};

// parse one line from coverage-file
const parseOneLine = (
  line: string | null,
  hasBranch = false,
): CoverageLine | null => {
  if (!line) {
    return null;
  }

  // with `precision` in the coverage config the percentage is wider, and can be
  // only one or two spaces after the number before it
  const parsedLine = line
    .replace(/(\s\d+)\s+(\d+\.\d+%)(?=\s{3}|\s*$)/, '$1   $2')
    .split('   ')
    .filter((l) => l);
  const minCols = hasBranch ? 6 : 4;

  if (parsedLine.length < minCols) {
    return null;
  }

  const lastItem = parsedLine[parsedLine.length - 1].trim();
  const isFullCoverage = /^100(\.0+)?%$/.test(lastItem);
  const cover = isFullCoverage
    ? '100%'
    : parsedLine[parsedLine.length - 2].trim();
  const missing: string[] | null = isFullCoverage
    ? null
    : parsedLine[parsedLine.length - 1]
      ? parsedLine[parsedLine.length - 1].split(', ')
      : null;

  const result: CoverageLine = {
    name: parsedLine[0],
    stmts: parsedLine[1].trim(),
    miss: parsedLine[2].trim(),
    cover,
    missing,
  };

  if (hasBranch) {
    result.branch = parsedLine[3].trim();
    result.brpart = parsedLine[4].trim();
  }

  return result;
};

// parse total line from coverage-file
const parseTotalLine = (
  line: string | null,
  hasBranch = false,
): TotalLine | null => {
  if (!line) {
    return null;
  }

  const parsedLine = line.split('  ').filter((l) => l);
  const minCols = hasBranch ? 6 : 4;

  if (parsedLine.length < minCols) {
    return null;
  }

  const result: TotalLine = {
    name: parsedLine[0],
    stmts: parsedLine[1].trim(),
    miss: parsedLine[2].trim(),
    cover: parsedLine[parsedLine.length - 1].trim(),
  };

  if (hasBranch) {
    result.branch = parsedLine[3].trim();
    result.brpart = parsedLine[4].trim();
  }

  return result;
};

// parse coverage-file
const parse = (data: string): CoverageLine[] | null => {
  const actualLines = getActualLines(data);

  if (!actualLines) {
    return null;
  }

  const hasBranch = hasBranchCoverage(data);

  return actualLines
    .map((line) => parseOneLine(line, hasBranch))
    .filter((line): line is CoverageLine => line !== null);
};

// collapse all lines to folders structure
const makeFolders = (
  coverage: CoverageLine[],
  options: Options,
): Record<string, CoverageLine[]> => {
  // no prototype, a folder named e.g. `constructor` must not hit Object members
  const folders: Record<string, CoverageLine[]> = Object.create(null);

  for (const line of coverage) {
    const parts = line.name.replace(options.prefix, '').split('/');
    const folder = parts.slice(0, -1).join('/');

    folders[folder] = folders[folder] || [];
    folders[folder].push(line);
  }

  return folders;
};

// report values are untrusted (e.g. from a fork PR), only a number may
// reach the badge, other text could fake its message or color
const toBadgeCover = (cover: string): string =>
  /^\d+(\.\d+)?%?$/.test(cover) ? cover : '0';

// gets total coverage in percentage
const getTotalCoverage = (data: string | null): string => {
  const total = getTotal(data);

  return total ? total.cover : '0';
};

// convert all data to html output
export const toHtml = (
  data: string | null,
  options: Options,
  dataFromXml: DataFromXml | null = null,
): string => {
  const {
    badgeTitle,
    title,
    hideBadge,
    hideReport,
    reportOnlyChangedFiles,
    removeLinkFromBadge,
    textInsteadBadge,
  } = options;
  const table = hideReport ? '' : toTable(data, options, dataFromXml);
  const total = dataFromXml ? dataFromXml.total : getTotal(data);

  if (!total) {
    return '';
  }

  const onlyChanged = reportOnlyChangedFiles ? '\u2022 ' : '';
  const readmeHref = `${options.repoUrl}/blob/${options.commit}/README.md`;
  const cover = toBadgeCover(total.cover);
  const color = getCoverageColor(cover);
  const badge = `<img alt="${badgeTitle}" src="https://img.shields.io/badge/${badgeTitle}-${cover}25-${color}.svg" />`;
  const badgeWithLink = removeLinkFromBadge
    ? badge
    : `<a href="${readmeHref}">${badge}</a>`;
  const stmts =
    typeof total.stmts === 'number' ? total.stmts : parseInt(total.stmts);
  const miss =
    typeof total.miss === 'number' ? total.miss : parseInt(total.miss);
  // brpart only means "missing branches" for XML totals; text reports use
  // BrPart (partial branches), so keep the statement-only fraction there
  const branch = dataFromXml && total.branch ? parseInt(total.branch) : 0;
  const brpart = dataFromXml && total.brpart ? parseInt(total.brpart) : 0;
  const covered = stmts - miss + (branch - brpart);
  const totalCount = stmts + branch;
  const textBadge = `${cover} (${covered}/${totalCount})`;
  const badgeContent = textInsteadBadge ? textBadge : badgeWithLink;
  const badgeHtml = hideBadge ? '' : badgeContent;
  const reportHtml = hideReport
    ? ''
    : `<details><summary>${title} ${onlyChanged}</summary>${table}</details>`;

  if (!reportHtml) {
    return badgeHtml;
  }

  // a line starting with an html comment is a raw html block, so github
  // doesn't parse markdown in the table cells. The block ends with the line,
  // so text after it (e.g. in a readme) still renders as markdown
  const badgeLine = badgeHtml ? `<p>${badgeHtml}</p>` : '';
  return `<!-- pytest-coverage-comment -->${badgeLine}${reportHtml}`;
};

// make html table from coverage-file
const toTable = (
  data: string | null,
  options: Options,
  dataFromXml: DataFromXml | null = null,
): string | null => {
  const coverage = dataFromXml ? dataFromXml.coverage : parse(data!);
  const { reportOnlyChangedFiles, changedFiles } = options;

  if (!coverage) {
    core.warning(`Coverage file not well-formed`);
    return null;
  }
  const totalLine = dataFromXml ? dataFromXml.total : getTotal(data!);
  options.hasMissing = coverage.some((c) => c.missing);
  options.hasBranch = coverage.some((c) => c.branch !== undefined);

  core.info(`Generating coverage report`);
  const headTr = toHeadRow(options);
  const totalTr = toTotalRow(totalLine!, options);
  const folders = makeFolders(coverage, options);

  const rows = Object.keys(folders)
    .sort()
    .filter((folderPath) => {
      if (!reportOnlyChangedFiles) {
        return true;
      }

      const allFilesInFolder = Object.values(folders[folderPath]).map(
        (f) => f.name,
      );

      folders[folderPath] = folders[folderPath].filter((f) =>
        changedFiles!.all.some((c) => c.includes(f.name)),
      );
      const fileExistsInFolder = allFilesInFolder.some((f) =>
        changedFiles!.all.some((c) => c.includes(f)),
      );
      return fileExistsInFolder;
    })
    .reduce(
      (acc: string[], key) => [
        ...acc,
        toFolderTd(key, options),
        ...folders[key].map((file) => toRow(file, key !== '', options)),
      ],
      [],
    );

  const hasLines = rows.length > 0;
  const isFilesChanged =
    reportOnlyChangedFiles && !hasLines
      ? `<i>report-only-changed-files is enabled. No changed files were found in the coverage report :)</i>`
      : '';

  // prettier-ignore
  return `<table>${headTr}<tbody>${rows.join('')}${totalTr}</tbody></table>${isFilesChanged}`;
};

// make html head row - th
const toHeadRow = (options: Options): string => {
  const branchTh = options.hasBranch ? '<th>Branch</th><th>BrPart</th>' : '';
  const missingTh = options.hasMissing ? '<th>Missing</th>' : '';

  // prettier-ignore
  return `<tr><th>File</th><th>Stmts</th><th>Miss</th>${branchTh}<th>Cover</th>${missingTh}</tr>`;
};

// escape a report value for html text or attributes, a line break would
// end the html block
const escapeValue = (value: string | number): string =>
  escapeHtmlAttr(String(value)).replace(/[\r\n]+/g, ' ');

// make html row - tr
const toRow = (
  item: CoverageLine,
  indent: boolean = false,
  options: Options,
): string => {
  const { stmts, miss, cover } = item;

  const name = toFileNameTd(item, indent, options);
  const missing = toMissingTd(item, options);
  const branchTd = options.hasBranch
    ? `<td>${escapeValue(item.branch || 0)}</td><td>${escapeValue(item.brpart || 0)}</td>`
    : '';
  const missingTd = options.hasMissing ? `<td>${missing}</td>` : '';

  // prettier-ignore
  return `<tr><td>${name}</td><td>${escapeValue(stmts)}</td><td>${escapeValue(miss)}</td>${branchTd}<td>${escapeValue(cover)}</td>${missingTd}</tr>`;
};

// make summary row - tr
const toTotalRow = (item: TotalLine, options: Options): string => {
  const { name, stmts, miss, cover } = item;
  const branchTd = options.hasBranch
    ? `<td><b>${escapeValue(item.branch || 0)}</b></td>` +
      `<td><b>${escapeValue(item.brpart || 0)}</b></td>`
    : '';
  const missingTd = options.hasMissing ? '<td>&nbsp;</td>' : '';

  // prettier-ignore
  return `<tr><td><b>${escapeValue(name)}</b></td><td><b>${escapeValue(stmts)}</b></td><td><b>${escapeValue(miss)}</b></td>${branchTd}<td><b>${escapeValue(cover)}</b></td>${missingTd}</tr>`;
};

// path of a report file relative to the workspace, with `/` separators
// (windows reports use `\`, browsers treat it as `/` in links)
export const toRelativePath = (
  name: string,
  options: Pick<Options, 'prefix'>,
): string =>
  name.replace(/\\/g, '/').replace(options.prefix.replace(/\\/g, '/'), '');

// link to a file of the report in the repo, null when it can't be linked safely
const toFileHref = (name: string, options: Options): string | null => {
  const relative = toRelativePath(name, options);

  return hasParentSegment(relative)
    ? null
    : `${options.repoUrl}/blob/${options.commit}/${options.pathPrefix}${encodePath(relative)}`;
};

// make fileName cell - td
const toFileNameTd = (
  item: CoverageLine,
  indent: boolean = false,
  options: Options,
): string => {
  const relative = item.name.replace(options.prefix, '');
  const href = toFileHref(item.name, options);
  const parts = relative.split('/');
  const last = parts[parts.length - 1];
  const space = indent ? '&nbsp; &nbsp;' : '';
  const fileName = escapeValue(last);

  return options.removeLinksToFiles || !href
    ? `${space}${fileName}`
    : `${space}<a href="${escapeValue(href)}">${fileName}</a>`;
};

// make folder row - tr
const toFolderTd = (path: string, options: Options): string => {
  if (path === '') {
    return '';
  }

  const colspan =
    4 + (options.hasBranch ? 2 : 0) + (options.hasMissing ? 1 : 0);
  return `<tr><td colspan="${colspan}"><b>${escapeValue(path)}</b></td></tr>`;
};

// make missing cell - td
const toMissingTd = (item: CoverageLine, options: Options): string => {
  if (!item.missing || !item.missing.length) {
    return '&nbsp;';
  }

  const fileHref = toFileHref(item.name, options);
  const removeLinks = options.removeLinksToLines || !fileHref;

  return item.missing
    .map((range) => {
      // Partial branch, e.g. `158->182` or `158->exit`: link to the source
      // line and keep the arrow text as-is.
      if (range.includes('->')) {
        const [start] = range.split('->');
        const href = `${fileHref}#L${start}`;
        // keep the arrow as coverage.py prints it, a bare `>` is safe in text
        const text = range.split('->').map(escapeValue).join('->');
        return removeLinks
          ? text
          : `<a href="${escapeValue(href)}">${text}</a>`;
      }

      const [start, end = start] = range.split('-');
      const fragment = start === end ? `L${start}` : `L${start}-L${end}`;
      const href = `${fileHref}#${fragment}`;
      const text =
        start === end
          ? escapeValue(start)
          : `${escapeValue(start)}&ndash;${escapeValue(end)}`;

      return removeLinks ? text : `<a href="${escapeValue(href)}">${text}</a>`;
    })
    .join(', ');
};

export const exportedForTesting = {
  parseOneLine,
  parseTotalLine,
  getActualLines,
  getTotal,
  getWarnings,
  isValidCoverageContent,
  hasBranchCoverage,
  parse,
  toTable,
};
