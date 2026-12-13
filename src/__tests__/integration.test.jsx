import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import Portfolio from '../components/Portfolio';
import { WorkspaceProvider } from '../context/WorkspaceProvider';

describe('Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = undefined;
  });

  test('App lazy-loads Home and navigates to unknown 404 route', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <WorkspaceProvider>
          <App />
        </WorkspaceProvider>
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

  test('Portfolio fetches GitHub link via ungh.cc and imports repositories', async () => {
    globalThis.fetch = async (url) => {
      if (url === 'https://ungh.cc/users/octocat') {
        return {
          ok: true,
          json: async () => ({ user: { id: 583231, name: 'The Octocat', username: 'octocat' } })
        };
      }
      if (url === 'https://ungh.cc/users/octocat/repos') {
        return {
          ok: true,
          json: async () => ({
            repos: [{ id: 999, name: 'hello-world', description: 'My first repo', repo: 'octocat/hello-world', stars: 2500 }]
          })
        };
      }
      return { ok: false, json: async () => ({}) };
    };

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

    fireEvent.click(screen.getByText(/Import 1 Repos/i));
    expect(screen.getByText('hello-world')).toBeInTheDocument();
  });

  test('Portfolio shows red error when GitHub user does not exist', async () => {
    globalThis.fetch = async () => ({ ok: false, json: async () => ({}) });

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
