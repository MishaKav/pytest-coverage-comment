import { expect, test, describe, vi } from 'vitest';

// Mock @actions/github before importing index to avoid ESM/CJS issues
vi.mock('@actions/github', () => ({
  context: {
    repo: { repo: 'test', owner: 'owner' },
    eventName: 'push',
    payload: {},
    job: 'test-job',
    ref: 'refs/heads/main',
    sha: 'abc123',
    serverUrl: 'https://github.com',
  },
  getOctokit: vi.fn(),
}));

import {
  MAX_COMMENT_LENGTH,
  createOrEditComment,
  enforceCommentLength,
  tooLongNotice,
  truncateSummary,
} from '../src/index';

describe('truncateSummary', () => {
  test('should return content as-is when under limit', () => {
    const content = 'Short content';
    expect(truncateSummary(content, 1000)).toBe(content);
  });

  test('should truncate content that exceeds limit', () => {
    const content = 'A'.repeat(2000);
    const result = truncateSummary(content, 1000);
    expect(result.length).toBeLessThanOrEqual(1000);
    expect(result).toContain('**Warning: Summary truncated');
  });

  test('should try to break at newline', () => {
    const lines = Array.from({ length: 100 }, (_, i) => `Line ${i}`).join(
      '\n',
    );
    const result = truncateSummary(lines, 500);
    expect(result).toContain('**Warning: Summary truncated');
  });

  test('should handle exact limit', () => {
    const content = 'Exact';
    expect(truncateSummary(content, 5)).toBe('Exact');
  });
});

describe('tooLongNotice', () => {
  test('should mention the maximum length', () => {
    const result = tooLongNotice(null);
    expect(result).toContain('> [!WARNING]');
    // prettier-ignore
    expect(result).toContain('too long (maximum is 65536 characters)');
  });

  test('should link to the job log when a run url is given', () => {
    const runUrl = 'https://github.com/owner/test/actions/runs/42';
    const result = tooLongNotice(runUrl);
    expect(result).toContain(`[job log](${runUrl})`);
  });

  test('should omit the link when no run url is given', () => {
    const result = tooLongNotice(null);
    expect(result).not.toContain('job log');
    expect(result).not.toContain('](');
  });

  test('should keep every line inside the blockquote', () => {
    const result = tooLongNotice('https://example.com/run');
    expect(result.split('\n').every((line) => line.startsWith('>'))).toBe(true);
  });
});

describe('enforceCommentLength', () => {
  test('should return the body unchanged up to the limit', () => {
    const body = 'a'.repeat(MAX_COMMENT_LENGTH);
    expect(enforceCommentLength(body)).toBe(body);
  });

  test('should truncate an oversized body and add a warning', () => {
    const body = 'line\n'.repeat(20000); // 100,000 characters
    const result = enforceCommentLength(body);
    expect(result.length).toBeLessThanOrEqual(MAX_COMMENT_LENGTH);
    expect(result).toContain('**Warning: Comment truncated');
  });

  test('should keep the beginning of the body so the watermark survives', () => {
    const watermark = '<!-- Pytest Coverage Comment: some-id -->\n';
    const body = watermark + 'line\n'.repeat(20000);
    const result = enforceCommentLength(body);
    expect(result.startsWith(watermark)).toBe(true);
  });
});

describe('createOrEditComment', () => {
  const WATERMARK = '<!-- Pytest Coverage Comment: test-job -->\n';

  // GitHub returns 30 comments per page by default and 100 at most
  const fakeOctokit = (comments: { id: number; body: string }[]) => {
    const issues = {
      listComments: vi.fn(async ({ per_page = 30, page = 1 }) => ({
        data: comments.slice((page - 1) * per_page, page * per_page),
      })),
      updateComment: vi.fn(async () => ({})),
      createComment: vi.fn(async () => ({})),
    };
    const paginate = async (
      method: typeof issues.listComments,
      params: { per_page?: number },
    ) => {
      const all = [];
      for (let page = 1; ; page++) {
        const { data } = await method({ ...params, page });
        all.push(...data);
        if (data.length < (params.per_page ?? 30)) return all;
      }
    };
    return { rest: { issues }, paginate };
  };

  const run = async (octokit: ReturnType<typeof fakeOctokit>) =>
    createOrEditComment(
      octokit as unknown as Parameters<typeof createOrEditComment>[0],
      'test',
      'owner',
      1,
      `${WATERMARK}new`,
      WATERMARK,
      {} as Parameters<typeof createOrEditComment>[6],
    );

  const others = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ id: i + 1, body: 'LGTM' }));

  test.each([0, 29, 30, 100, 250])(
    'updates the previous comment after %i other comments',
    async (count) => {
      const octokit = fakeOctokit([
        ...others(count),
        { id: 999, body: `${WATERMARK}old` },
      ]);
      await run(octokit);

      expect(octokit.rest.issues.listComments).toHaveBeenCalledWith(
        expect.objectContaining({ per_page: 100 }),
      );
      expect(octokit.rest.issues.createComment).not.toHaveBeenCalled();
      expect(octokit.rest.issues.updateComment).toHaveBeenCalledWith(
        expect.objectContaining({ comment_id: 999, body: `${WATERMARK}new` }),
      );
    },
  );

  test('creates a comment when there is no previous one', async () => {
    const octokit = fakeOctokit(others(120));
    await run(octokit);

    expect(octokit.rest.issues.updateComment).not.toHaveBeenCalled();
    expect(octokit.rest.issues.createComment).toHaveBeenCalledTimes(1);
  });
});
