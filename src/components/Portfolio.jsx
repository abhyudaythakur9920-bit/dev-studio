import { memo, useCallback, useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';

const githubCache = new Map();

// Get username from a GitHub link, @handle, or plain username
function getGithubUsername(input) {
  let text = String(input || '').trim();
  if (!text) throw new Error('Please enter a GitHub link or username.');

  if (text.startsWith('http://') || text.startsWith('https://')) {
    let url;
    try {
      url = new URL(text);
    } catch {
      throw new Error('Please enter a valid GitHub link.')  ;
    }
    if (!url.hostname.toLowerCase().includes('github.com')) {
      throw new Error('Please enter a valid github.com link or username.');
    }
    text = url.pathname;
  } else {
    text = text.replace(/^(www\.)?github\.com\//i, '').replace(/^@+/, '');
  }

  const parts = text.split(/[?#]/)[0].split('/').filter(Boolean);
  if (parts.length === 0) throw new Error('Please include a username in the GitHub link.');

  const isUserOrOrgRoute = (parts[0] === 'users' || parts[0] === 'orgs') && parts[1];
  return (isUserOrOrgRoute ? parts[1] : parts[0]).trim();
}

// Fetch profile and top 6 repos from UnJS API - no 60/hr rate limit
async function fetchGithubUser(rawInput) {
  const username = getGithubUsername(rawInput);
  const key = username.toLowerCase();
  if (githubCache.has(key)) return githubCache.get(key);

  const enc = encodeURIComponent(username);
  let url = `https://ungh.cc/users/${enc}`;
  let res = await fetch(url);
  let data = res.ok ? await res.json() : null;
  let rawUser = data?.user;

  // Fallback to /orgs/ if it's a GitHub organization
  if (!rawUser) {
    url = `https://ungh.cc/orgs/${enc}`;
    res = await fetch(url);
    data = res.ok ? await res.json() : null;
    rawUser = data?.org || data?.user;
  }

  if (!rawUser) throw new Error(`GitHub user "${username}" not found (404).`);

  const reposRes = await fetch(`${url}/repos`);
  const reposData = reposRes.ok ? await reposRes.json() : { repos: [] };
  const allRepos = reposData.repos || [];
  const login = rawUser.username || rawUser.login || username;

  const repos = [...allRepos]
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 6)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description || '',
      language: repo.language || 'GitHub',
      stargazers_count: repo.stars || 0,
      html_url: `https://github.com/${repo.repo || `${login}/${repo.name}`}`,
      owner: { login }
    }));

  const user = {
    login,
    name: rawUser.name || login,
    avatar_url: rawUser.id ? `https://avatars.githubusercontent.com/u/${rawUser.id}` : `https://github.com/${enc}.png`,
    public_repos: allRepos.length
  };

  const result = { user, repos, username };
  githubCache.set(key, result);
  return result;
}

const INITIAL_PROJECTS = [
  { id: 'proj-1', title: 'CloudGate Distributed API Gateway', category: 'API & Cloud', status: 'Live Production', desc: 'High-throughput API reverse proxy with token-bucket rate limiting, JWT validation, Prometheus metrics, and automated CORS handling.', tech: ['Go', 'REST API', 'Docker', 'Redis', 'PostgreSQL'], github: 'https://github.com/developer/cloudgate-api', demo: 'https://pkg.go.dev', stars: 342 },
  { id: 'proj-2', title: 'DevMetrics Observability Cloud', category: 'Web Apps', status: 'Live Production', desc: 'Full-stack developer monitoring dashboard with real-time throughput metrics, server vitals, and microservice error tracing.', tech: ['React', 'Node.js', 'ChartJS', 'REST APIs', 'TailwindCSS'], github: 'https://github.com/developer/dev-metrics', demo: 'https://react.dev', stars: 285 },
  { id: 'proj-3', title: 'NeuralScribe AI Reviewer', category: 'AI & Machine Learning', status: 'Open Source', desc: 'Context-aware documentation engine that audits GitHub pull requests, generates unit tests, and validates OpenAPI 3.0 schemas.', tech: ['Python', 'FastAPI', 'OpenAI REST', 'PyTest', 'LangChain'], github: 'https://github.com/fastapi/fastapi', demo: 'https://fastapi.tiangolo.com', stars: 498 },
  { id: 'proj-4', title: 'SpeedyCLI Workflow Tools', category: 'Dev Tools', status: 'Open Source', desc: 'Cross-platform CLI utility for automated git branching workflows, semantic versioning, and zero-downtime docker deploys.', tech: ['Go', 'Docker', 'Bash', 'GitHub Actions API'], github: 'https://github.com/cli/cli', demo: 'https://cli.github.com', stars: 176 },
  { id: 'proj-5', title: 'HyperCart State Engine', category: 'Web Apps', status: 'Open Source', desc: 'Zero-dependency reactive state management demonstration with voucher calculation, checkout validation, and persistent storage.', tech: ['React 19', 'TypeScript', 'CSS Grid', 'LocalStorage'], github: 'https://github.com/developer/hypercart-state', demo: 'https://react.dev', stars: 120 }
];

const CATEGORIES = ['All', 'API & Cloud', 'Web Apps', 'AI & Machine Learning', 'Dev Tools'];
const EMPTY_FORM = { title: '', category: 'API & Cloud', status: 'Live Production', desc: '', tech: '', github: '', demo: '' };

// Memoized card prevents unnecessary re-renders when unrelated state changes
const ProjectCard = memo(function ProjectCard({ project, onInspect, onDelete }) {
  return (
    <div className="card project-pro-card">
      <div className="project-card-body">
        <div className="project-top">
          <span className="badge badge-category">{project.category}</span>
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <span className={`status-pill ${project.status === 'Live Production' ? 'status-pill-active' : 'status-pill-neutral'}`}>{project.status || 'Active'}</span>
            <span className="star-badge">⭐ {project.stars}</span>
          </div>
        </div>
        <h3 className="project-title" style={{ marginTop: '0.5rem' }}>{project.title}</h3>
        <p className="card-description" style={{ fontSize: '0.88rem' }}>{project.desc}</p>
        <div className="tech-pills" style={{ marginTop: '0.6rem' }}>
          {project.tech.map((t, idx) => <span key={idx} className="tech-pill">{t}</span>)}
        </div>
      </div>
      <div className="project-footer" style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="project-links" style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onInspect(project.id)}>🔍 Inspect</button>
          {project.demo && project.demo !== '#' && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline">Demo ↗</a>
          )}
        </div>
        <button type="button" className="btn-text-danger" onClick={() => onDelete(project.id)}>Delete</button>
      </div>
    </div>
  );
});

export default function Portfolio() {
  const { id: routeProjectId } = useParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useLocalStorage('devstudio_portfolio_projects', INITIAL_PROJECTS);

  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const searchInputRef = useRef(null);
  const titleInputRef = useRef(null);

  const [githubUser, setGithubUser] = useState('torvalds');
  const [githubProfile, setGithubProfile] = useState(null);
  const [fetchingGithub, setFetchingGithub] = useState(false);
  const [githubError, setGithubError] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const showSuccess = (msg, ms = 3000) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), ms);
  };

  const handleFetchGithub = async (e) => {
    e.preventDefault();
    setFetchingGithub(true);
    setGithubError(null);
    setNotification(null);
    try {
      const { user, repos, username } = await fetchGithubUser(githubUser);
      setGithubProfile({ ...user, repos });
      showSuccess(`Connected to GitHub API for @${username}!`);
    } catch (err) {
      setGithubError(err.message || 'Failed to fetch GitHub profile.');
    } finally {
      setFetchingGithub(false);
    }
  };

  const handleImportRepos = () => {
    if (!githubProfile?.repos?.length) return;
    const existingIds = new Set(projects.map((p) => p.id));

    const newItems = githubProfile.repos
      .filter((repo) => !existingIds.has(`gh-${repo.id}`))
      .map((repo) => {
        const lang = repo.language || 'Software';
        const isApi = repo.name.toLowerCase().includes('api') || repo.description.toLowerCase().includes('api');
        return {
          id: `gh-${repo.id}`,
          title: repo.name,
          category: isApi ? 'API & Cloud' : lang === 'Python' ? 'AI & Machine Learning' : 'Web Apps',
          status: 'Open Source',
          desc: repo.description || `Public repository maintained by ${repo.owner.login}.`,
          tech: [lang, 'Git', 'GitHub API', 'Open Source'],
          github: repo.html_url,
          demo: repo.html_url,
          stars: repo.stargazers_count || 1
        };
      });

    setProjects([...newItems, ...projects]);
    showSuccess(`Successfully imported ${newItems.length} public repositories!`, 4000);
  };

  let previewHandle = 'username';
  try {
    previewHandle = getGithubUsername(githubUser);
  } catch {
    previewHandle = githubUser.trim() || 'username';
  }

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.desc.trim()) return;

    const newProject = {
      id: `proj-${Date.now()}`,
      title: form.title,
      category: form.category,
      status: form.status,
      desc: form.desc,
      tech: form.tech ? form.tech.split(',').map((t) => t.trim()) : ['React', 'JavaScript'],
      github: form.github.trim() || `https://github.com/${previewHandle}`,
      demo: form.demo.trim() || '#',
      stars: Math.floor(Math.random() * 50) + 1
    };

    setProjects([newProject, ...projects]);
    setForm(EMPTY_FORM);
    setShowAdd(false);
    showSuccess('Project added to showcase successfully!');
  };

  const handleInspect = useCallback((id) => {
    navigate(`/portfolio/${id}`);
  }, [navigate]);

  const handleDelete = useCallback((id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (routeProjectId === id) navigate('/portfolio');
  }, [setProjects, routeProjectId, navigate]);

  const filteredProjects = useMemo(() => {
    const q = debouncedSearch.toLowerCase().trim();
    return projects.filter((p) => {
      const inCategory = filter === 'All' || p.category === filter;
      const inSearch = !q || p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.tech.some((t) => t.toLowerCase().includes(q));
      return inCategory && inSearch;
    });
  }, [projects, filter, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const paginatedProjects = filteredProjects.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeProject = routeProjectId ? projects.find((p) => p.id === routeProjectId) : null;

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h2>💼 Interactive Portfolio &amp; Engineering Showcase</h2>
          <p>Curate software projects, sync live statistics via UnJS GitHub API, and inspect dynamic route parameters.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => searchInputRef.current?.focus()}>🔍 Focus Search</button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowAdd(!showAdd);
              if (!showAdd) setTimeout(() => titleInputRef.current?.focus(), 50);
            }}
          >
            {showAdd ? '✕ Close Form' : '➕ Register Project'}
          </button>
        </div>
      </div>

      {activeProject && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid var(--accent-cyan)', background: 'rgba(56, 189, 248, 0.05)' }}>
          <div className="flex-between">
            <span className="badge" style={{ background: 'var(--accent-gradient)', color: '#000' }}>Dynamic Route: /portfolio/{routeProjectId}</span>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => navigate('/portfolio')}>✕ Close Inspector</button>
          </div>
          <h3 style={{ marginTop: '0.75rem' }}>{activeProject.title}</h3>
          <p className="card-description" style={{ marginTop: '0.25rem' }}>{activeProject.desc}</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            {activeProject.tech.map((t, idx) => <span key={idx} className="tech-pill">{t}</span>)}
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => { navigator.clipboard.writeText(window.location.href); showSuccess('Copied project route link to clipboard!'); }}>
              🔗 Share Route Link
            </button>
            {activeProject.github && (
              <a href={activeProject.github} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline">🐙 View Repository ↗</a>
            )}
          </div>
        </div>
      )}

      <div className="card github-profile-bar">
        <div className="github-profile-left">
          {githubProfile?.avatar_url ? (
            <img src={githubProfile.avatar_url} alt={githubProfile.login} loading="lazy" className="github-avatar-img" style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--accent-cyan)' }} />
          ) : (
            <div className="github-avatar-placeholder"><span>🐙</span></div>
          )}
          <div>
            <div className="flex-between" style={{ gap: '0.5rem' }}>
              <strong>UnJS GitHub API Sync</strong>
              <span className="badge-small">No Rate Limit</span>
            </div>
            <p className="card-description" style={{ margin: 0, fontSize: '0.85rem' }}>
              {githubProfile ? (
                <span>
                  Connected: <strong className="gradient-text">{githubProfile.name}</strong> (@{githubProfile.login}) • {githubProfile.public_repos} repos
                </span>
              ) : (
                <span>Sync profile and repositories live via UnJS API: <span className="gradient-text">ungh.cc/users/{previewHandle}</span></span>
              )}
            </p>
          </div>
        </div>

        <form onSubmit={handleFetchGithub} className="github-profile-right">
          <input className="form-input github-user-input" placeholder="Paste GitHub link or handle..." value={githubUser} onChange={(e) => setGithubUser(e.target.value)} />
          <button type="submit" className="btn btn-secondary btn-sm" disabled={fetchingGithub}>
            {fetchingGithub ? '📡 Querying API...' : '⚡ Fetch API Data'}
          </button>
          {githubProfile?.repos && (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleImportRepos}>📥 Import {githubProfile.repos.length} Repos</button>
          )}
        </form>
      </div>

      {notification && <div className="alert-success">✅ {notification}</div>}
      {githubError && <div className="alert-danger">⚠️ {githubError}</div>}

      {showAdd && (
        <form onSubmit={handleAddProject} className="card add-project-form">
          <div className="flex-between">
            <h3>Register Project into Showcase</h3>
            <span className="badge-small">Instant Deployment</span>
          </div>
          <div className="grid-3" style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label>Project Title *</label>
              <input ref={titleInputRef} className="form-input" placeholder="e.g. Distributed Telemetry Router" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Deployment Status</label>
              <select className="form-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['Live Production', 'Open Source', 'Beta Preview'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea rows="2" className="form-input" placeholder="Highlight architectural design, throughput, endpoints, or tech stack..." value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Technologies (Comma-separated)</label>
            <input className="form-input" placeholder="e.g. React, Node.js, Express, Redis, Docker" value={form.tech} onChange={(e) => setForm({ ...form, tech: e.target.value })} />
          </div>
          <div className="grid-2-compact">
            <div className="form-group">
              <label>🐙 GitHub Repository URL</label>
              <input type="url" className="form-input" placeholder={`https://github.com/${previewHandle}/project-repo`} value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
            </div>
            <div className="form-group">
              <label>🚀 Live Demo or Documentation URL</label>
              <input type="text" className="form-input" placeholder="https://myproject.vercel.app" value={form.demo} onChange={(e) => setForm({ ...form, demo: e.target.value })} />
            </div>
          </div>
          <div className="flex-between" style={{ marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">💾 Save to Showcase</button>
            <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="portfolio-filter-toolbar">
        <div className="filter-bar">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? projects.length : projects.filter((p) => p.category === cat).length;
            return (
              <button key={cat} type="button" className={`filter-btn ${filter === cat ? 'active' : ''}`} onClick={() => { setFilter(cat); setCurrentPage(1); }}>
                <span>{cat}</span>
                <span className="filter-count-badge">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="portfolio-search-box">
          <input ref={searchInputRef} className="form-input search-input" placeholder="🔍 Debounced search (title, tech, desc)..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {paginatedProjects.map((proj) => (
          <ProjectCard key={proj.id} project={proj} onInspect={handleInspect} onDelete={handleDelete} />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="empty-response-state card">
          <span className="empty-icon">📂</span>
          <p>No projects found matching the current search query or category filter.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setFilter('All'); setSearchQuery(''); }}>Reset Filters</button>
        </div>
      )}

      {filteredProjects.length > pageSize && (
        <div className="card" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.25rem' }}>
          <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
            Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredProjects.length} total projects)
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-sm btn-outline" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>← Previous</button>
            <button type="button" className="btn btn-sm btn-outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>Next →</button>
          </div>
        </div>
      )}
    </div>
  );
}
