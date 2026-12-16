import { afterEach, describe, expect, test, vi } from 'vitest';
import { fetchGithubProfile } from '../api/github';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GitHub REST API client', () => {
  test('fetches organization repositories using the official organization endpoints', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ message: 'Not Found' }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          login: 'dev-studio-org-test',
          name: 'Dev Studio',
          type: 'Organization',
          public_repos: 1
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{
          id: 1,
          name: 'sample',
          stargazers_count: 12,
          html_url: 'https://github.com/dev-studio-org-test/sample'
        }]
      });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchGithubProfile('dev-studio-org-test');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.github.com/users/dev-studio-org-test',
      'https://api.github.com/orgs/dev-studio-org-test',
      'https://api.github.com/orgs/dev-studio-org-test/repos?per_page=100&sort=updated'
    ]);
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    });
    expect(result.user.name).toBe('Dev Studio');
    expect(result.repos[0].name).toBe('sample');
  });

  test('surfaces GitHub repository API errors instead of treating them as empty results', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ login: 'dev-studio-rate-limit-test', type: 'User', public_repos: 1 })
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: 'API rate limit exceeded' })
      });
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchGithubProfile('dev-studio-rate-limit-test')).rejects.toMatchObject({
      message: 'API rate limit exceeded',
      status: 403,
      endpoint: 'https://api.github.com/users/dev-studio-rate-limit-test/repos?type=owner&per_page=100&sort=updated'
    });
  });
});
