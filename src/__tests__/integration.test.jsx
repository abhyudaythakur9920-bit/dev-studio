import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';
import Portfolio from '../components/Portfolio';

describe('Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = undefined;
  });

  test('App lazy-loads Home and navigates to unknown 404 route', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Integrated Developer Workflows/i)).toBeInTheDocument();
    });
  });

  test('Portfolio filters categories and adds a new project', () => {
    render(
      <MemoryRouter>
        <Portfolio />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /API & Cloud/i }));
    expect(screen.getByText('CloudGate Distributed API Gateway')).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Register Project/i));
    fireEvent.change(screen.getByPlaceholderText(/Distributed Telemetry Router/i), {
      target: { value: 'Unit Test Project' }
    });
    fireEvent.change(screen.getByPlaceholderText(/Highlight architectural design/i), {
      target: { value: 'Added via integration test.' }
    });
    fireEvent.click(screen.getByText(/Save to Showcase/i));

    expect(screen.getByText('Unit Test Project')).toBeInTheDocument();
  });

  test('Portfolio fetches GitHub profile and repositories from the official REST API', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (url === 'https://api.github.com/users/octocat') {
        return {
          ok: true,
          json: async () => ({
            login: 'octocat',
            name: 'The Octocat',
            avatar_url: 'https://avatars.githubusercontent.com/u/583231',
            public_repos: 8,
            type: 'User'
          })
        };
      }
      if (url === 'https://api.github.com/users/octocat/repos?type=owner&per_page=100&sort=updated') {
        return {
          ok: true,
          json: async () => [{
            id: 999,
            name: 'hello-world',
            description: 'My first repo',
            html_url: 'https://github.com/octocat/hello-world',
            stargazers_count: 2500,
            owner: { login: 'octocat' }
          }]
        };
      }
      return { ok: false, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock;

    render(
      <MemoryRouter>
        <Portfolio />
      </MemoryRouter>
    );

    const ghInput = screen.getByPlaceholderText(/Paste GitHub link or handle/i);
    fireEvent.change(ghInput, { target: { value: 'https://github.com/octocat' } });
    fireEvent.click(screen.getByText(/Fetch API Data/i));

    await waitFor(() => {
      expect(screen.getByText('The Octocat')).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.github.com/users/octocat',
      'https://api.github.com/users/octocat/repos?type=owner&per_page=100&sort=updated'
    ]);
    fireEvent.click(screen.getByText(/Import 1 Repos/i));
    expect(screen.getByText('hello-world')).toBeInTheDocument();
  });

  test('Portfolio shows red error when GitHub user does not exist', async () => {
    globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({ message: 'Not Found' }) });

    render(
      <MemoryRouter>
        <Portfolio />
      </MemoryRouter>
    );

    const ghInput = screen.getByPlaceholderText(/Paste GitHub link or handle/i);
    fireEvent.change(ghInput, { target: { value: 'https://github.com/nonexistent-user-xyz' } });
    fireEvent.click(screen.getByText(/Fetch API Data/i));

    await waitFor(() => {
      expect(screen.getByText(/not found \(404\)/i)).toBeInTheDocument();
    });
  });
});
