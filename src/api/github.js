const API_BASE_URL = 'https://api.github.com';
const GITHUB_API_KEY = import.meta.env?.VITE_GITHUB_API_KEY;
const API_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(GITHUB_API_KEY ? { Authorization: `Bearer ${GITHUB_API_KEY}` } : {})
};
const githubCache = new Map();

function githubError(message, status = 400, endpoint = '') {
  const error = new Error(message);
  error.status = status;
  error.endpoint = endpoint;
  return error;
}

export function extractGithubUsername(input) {
  let text = String(input || '').trim();
  if (!text) throw githubError('Please enter a GitHub link or username.');

  if (/^https?:\/\//i.test(text)) {
    let url;
    try {
      url = new URL(text);
    } catch {
      throw githubError('Please enter a valid GitHub link.');
    }

    if (!['github.com', 'www.github.com'].includes(url.hostname.toLowerCase())) {
      throw githubError('Please enter a valid github.com link or username.');
    }
    text = url.pathname;
  } else {
    text = text.replace(/^(www\.)?github\.com\//i, '').replace(/^@+/, '');
  }

  const parts = text.split(/[?#]/)[0].split('/').filter(Boolean);
  if (!parts.length) throw githubError('Please include a username in the GitHub link.');

  const isUserOrOrgRoute = (parts[0] === 'users' || parts[0] === 'orgs') && parts[1];
  return (isUserOrOrgRoute ? parts[1] : parts[0]).trim();
}

async function fetchGithubJson(endpoint) {
  const response = await fetch(endpoint, { headers: API_HEADERS });
  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw githubError(`GitHub API returned invalid JSON: ${error.message}`, response.status, endpoint);
  }

  if (!response.ok) {
    throw githubError(data.message || `GitHub API request failed (${response.status}).`, response.status, endpoint);
  }

  return data;
}

export async function fetchGithubProfile(rawInput) {
  const startTime = Date.now();
  const username = extractGithubUsername(rawInput);
  const cacheKey = username.toLowerCase();

  if (githubCache.has(cacheKey)) {
    return {
      ...githubCache.get(cacheKey),
      username,
      latency: Math.max(1, Date.now() - startTime),
      source: 'cache'
    };
  }

  const encodedUsername = encodeURIComponent(username);
  let profileEndpoint = `${API_BASE_URL}/users/${encodedUsername}`;
  let user;

  try {
    user = await fetchGithubJson(profileEndpoint);
  } catch (error) {
    if (error.status !== 404) throw error;
    profileEndpoint = `${API_BASE_URL}/orgs/${encodedUsername}`;
    try {
      user = await fetchGithubJson(profileEndpoint);
    } catch (orgError) {
      if (orgError.status === 404) {
        throw githubError(`GitHub user or organization "${username}" not found (404).`, 404, profileEndpoint);
      }
      throw orgError;
    }
  }

  const repositoryEndpoint = user.type === 'Organization'
    ? `${API_BASE_URL}/orgs/${encodeURIComponent(user.login || username)}/repos?per_page=100&sort=updated`
    : `${API_BASE_URL}/users/${encodeURIComponent(user.login || username)}/repos?type=owner&per_page=100&sort=updated`;
  const allRepos = await fetchGithubJson(repositoryEndpoint);
  if (!Array.isArray(allRepos)) {
    throw githubError('GitHub API returned an invalid repository list.', 502, repositoryEndpoint);
  }

  const repos = [...allRepos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6);
  const profile = {
    user: {
      login: user.login || username,
      name: user.name || user.login || username,
      avatar_url: user.avatar_url,
      public_repos: user.public_repos || 0,
      email: user.email,
      location: user.location,
      blog: user.blog,
      bio: user.bio,
      company: user.company,
      followers: user.followers
    },
    repos,
    endpoint: profileEndpoint,
    source: 'GitHub REST API'
  };

  githubCache.set(cacheKey, profile);
  return { ...profile, username, latency: Math.max(1, Date.now() - startTime) };
}
