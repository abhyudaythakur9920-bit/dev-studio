import { useState, useRef, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const githubCache = new Map();

function apiError(message, status = 400, endpoint = '') {
  const err = new Error(message);
  err.status = status;
  err.endpoint = endpoint;
  return err;
}

// Extract username from any GitHub link, @handle, or plain username
function extractGithubUsername(input) {
  let text = String(input || '').trim();
  if (!text) throw apiError('Please enter a GitHub link or username.');

  if (/^https?:\/\//i.test(text)) {
    let url;
    try { url = new URL(text); } catch { throw apiError('Please enter a valid GitHub link.'); }
    if (!url.hostname.toLowerCase().includes('github.com')) {
      throw apiError('Please enter a valid github.com link or username.');
    }
    text = url.pathname;
  } else {
    text = text.replace(/^(www\.)?github\.com\//i, '').replace(/^@+/, '');
  }

  const parts = text.split(/[?#]/)[0].split('/').filter(Boolean);
  if (!parts.length) throw apiError('Please include a username in the GitHub link.');

  const username = (parts[0] === 'users' || parts[0] === 'orgs') && parts[1] ? parts[1] : parts[0];
  return username.trim();
}

// Fetch GitHub profile + repos directly via UnJS API (ungh.cc) without the 60/hr GitHub limit
async function fetchGithubProfile(rawInput) {
  const startTime = Date.now();
  const username = extractGithubUsername(rawInput);
  const cacheKey = username.toLowerCase();

  if (githubCache.has(cacheKey)) {
    return { ...githubCache.get(cacheKey), username, latency: Math.max(1, Date.now() - startTime), source: 'cache' };
  }

  const enc = encodeURIComponent(username);
  let endpoint = `https://ungh.cc/users/${enc}`;
  let res = await fetch(endpoint);
  let json = res.ok ? await res.json() : null;
  let rawUser = json?.user;

  // Also support GitHub organization links (e.g. github.com/vercel)
  if (!rawUser) {
    endpoint = `https://ungh.cc/orgs/${enc}`;
    res = await fetch(endpoint);
    json = res.ok ? await res.json() : null;
    rawUser = json?.org || json?.user;
  }

  if (!rawUser) {
    throw apiError(`GitHub user "${username}" not found (404).`, 404, endpoint);
  }

  const reposRes = await fetch(`${endpoint}/repos`);
  const reposJson = reposRes.ok ? await reposRes.json() : { repos: [] };
  const allRepos = reposJson.repos || [];
  const login = rawUser.username || rawUser.login || username;

  const repos = [...allRepos]
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 6)
    .map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      language: r.language || 'GitHub',
      stargazers_count: r.stars || 0,
      html_url: `https://github.com/${r.repo || `${login}/${r.name}`}`
    }));

  const user = {
    login,
    name: rawUser.name || login,
    avatar_url: rawUser.id ? `https://avatars.githubusercontent.com/u/${rawUser.id}` : `https://github.com/${enc}.png`,
    public_repos: allRepos.length
  };

  const result = { user, repos, endpoint, source: 'ungh.cc (UnJS)' };
  githubCache.set(cacheKey, result);
  return { ...result, username, latency: Math.max(1, Date.now() - startTime) };
}

async function fetchRandomUser() {
  const startTime = Date.now();
  const res = await fetch('https://randomuser.me/api/?results=1&nat=us,gb,ca,de,au');
  if (!res.ok) throw new Error(`Status ${res.status}`);
  const user = (await res.json()).results[0];
  return { user, latency: Math.max(1, Date.now() - startTime) };
}

const RESUME_PRESETS = {
  apiEngineer: {
    name: 'Alex Rivera', role: 'Senior API & Backend Architect', email: 'alex.rivera@dev.io', phone: '+1 (555) 382-9012', location: 'San Francisco, CA', website: 'https://alexrivera.dev',
    summary: 'Senior Backend Architect specializing in high-throughput RESTful APIs, distributed microservices, and event-driven architectures. Proven track record reducing p99 response latencies by 42% and scaling cloud services to 25M+ daily requests.',
    skills: 'RESTful APIs, GraphQL, OpenAPI 3.0, Go, Node.js, Python, Redis, PostgreSQL, Docker, Kubernetes, Kafka, CI/CD, Postman, Microservices',
    experience: 'Staff API Architect at CloudGate (2023 - Present):\n• Architected distributed REST API gateway servicing 25M+ daily requests across 4 global regions.\n• Reduced p99 response latency by 42% through Redis pipelining and connection pooling.\n• Implemented automated OpenAPI contract testing and rate-limiting middleware.\n\nSenior Backend Engineer at WebLabs (2021 - 2023):\n• Designed authenticated developer REST endpoints with JWT bearer authentication and webhook dispatchers.\n• Decreased cloud compute expenses by $65,000 annually through microservice consolidation.\n• Mentored 6 junior engineers on REST API design standards and unit testing practices.',
    projects: [
      { title: 'Distributed REST API Gateway', tech: 'Go, REST API, Redis, Docker', desc: 'Implemented token-bucket rate limiting, distributed tracing, and telemetry aggregation with sub-25ms response latency.' },
      { title: 'DevStudio REST Client & Mock CRUD', tech: 'React, REST API, Fetch API, JSON Schema', desc: 'Engineered an in-browser REST HTTP client with live header diagnostics, status code analysis, and local mock database collections.' }
    ],
    education: 'B.S. in Computer Science — University of California, Berkeley (2017 - 2021)'
  },
  fullStack: {
    name: 'Sarah Chen', role: 'Lead Full Stack Engineer', email: 'sarah.chen@techhub.io', phone: '+1 (555) 819-4321', location: 'Seattle, WA', website: 'https://sarahchen.io',
    summary: 'Full Stack Engineer with 6+ years designing responsive web applications and performant cloud services. Deep expertise in React, TypeScript, Node.js, and cloud database optimization with a focus on accessible user experiences.',
    skills: 'React, TypeScript, Next.js, Node.js, REST APIs, TailwindCSS, Express, MongoDB, PostgreSQL, GraphQL, Vitest, Git',
    experience: 'Lead Full Stack Engineer at Apex Labs (2022 - Present):\n• Spearheaded complete frontend redesign utilizing React 19, increasing user session length by 35%.\n• Developed reusable component design system adopted by 4 engineering teams.\n• Optimized bundle size by 48% via dynamic code-splitting and asset minification.\n\nFrontend Engineer at CodeCraft (2019 - 2022):\n• Delivered 14 customer-facing web apps with WCAG 2.1 AA accessibility compliance.\n• Integrated live REST APIs with zero-flicker optimistic UI updates.',
    projects: [
      { title: 'DevMetrics Observability Suite', tech: 'React, TypeScript, ChartJS, REST APIs', desc: 'Interactive performance monitoring dashboard displaying real-time server vitals and throughput telemetry.' },
      { title: 'Dynamic Form Studio & Response Engine', tech: 'React, JSON Schema, LocalStorage', desc: 'Schema-driven form generator with live validation, responses collector, and CSV/JSON export capability.' }
    ],
    education: 'B.S. in Software Engineering — University of Washington (2015 - 2019)'
  },
  aiEngineer: {
    name: 'David Vance', role: 'AI Systems & Full-Stack Engineer', email: 'david.vance@neural.ai', phone: '+1 (555) 742-1089', location: 'Austin, TX', website: 'https://davidvance.ai',
    summary: 'AI Systems Engineer passionate about productionizing LLMs and high-concurrency inference pipelines. Specialized in FastAPI microservices, vector search indexing, and real-time streaming interfaces.',
    skills: 'Python, FastAPI, PyTorch, LangChain, React, TypeScript, Vector DBs, REST APIs, Docker, Redis, OpenAI API, AWS',
    experience: 'AI Engineer at SynthMind (2023 - Present):\n• Built asynchronous LLM pipeline processing 100,000+ daily prompts with sub-800ms time-to-first-token.\n• Deployed retrieval-augmented generation (RAG) system with Pinecone vector embeddings.\n\nBackend Developer at DataPulse (2021 - 2023):\n• Developed REST APIs for data pipelines ingesting 2TB of daily logs using Python and FastAPI.',
    projects: [{ title: 'NeuralScribe Code Reviewer', tech: 'Python, FastAPI, OpenAI REST, PyTest', desc: 'Autonomous code auditor that analyzes pull requests, discovers security vulnerabilities, and generates unit tests.' }],
    education: 'M.S. in Artificial Intelligence — University of Texas at Austin (2021)'
  }
};

const QUICK_PROFILES = [
  ['apiEngineer', 'API', '⚡ API & Backend Architect'],
  ['fullStack', 'Full', '💻 Full-Stack Engineer'],
  ['aiEngineer', 'AI', '🤖 AI Systems Engineer']
];
const THEMES = [['modern', 'Modern Tech'], ['executive', 'Executive Ivy'], ['minimal', 'Minimal']];
const INSTANT_USERS = ['torvalds', 'shadcn', 'gaearon', 'yyx990803', 'sindresorhus'];

export default function ResumeBuilder() {
  const [data, setData] = useLocalStorage('devstudio_resume_data', RESUME_PRESETS.apiEngineer);
  const nameInputRef = useRef(null);
  const syncTimerRef = useRef(null);
  const [theme, setTheme] = useState('modern');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeApiTab, setActiveApiTab] = useState('github');
  const [githubSyncUser, setGithubSyncUser] = useState('torvalds');
  const [fetchedRepos, setFetchedRepos] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);
  const [showTelemetryDrawer, setShowTelemetryDrawer] = useState(false);
  const [apiTelemetry, setApiTelemetry] = useState({
    method: 'READY', url: 'https://ungh.cc', status: 200, latency: 64,
    timestamp: 'Initial Engine Standby', payload: { engine: 'DevStudio UnJS GitHub Gateway', status: 'Online' }
  });

  useEffect(() => () => { if (syncTimerRef.current) clearTimeout(syncTimerRef.current); }, []);

  const showSyncMessage = (type, text, ms = 0) => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = ms > 0 ? setTimeout(() => { setSyncMsg(null); syncTimerRef.current = null; }, ms) : null;
    setSyncMsg({ type, text });
  };

  const handleChange = (e) => setData({ ...data, [e.target.name]: e.target.value });
  const handleProjectChange = (idx, field, value) => setData({ ...data, projects: data.projects.map((p, i) => (i === idx ? { ...p, [field]: value } : p)) });
  const handleAddProject = () => setData({ ...data, projects: [...(data.projects || []), { title: 'New Cloud Microservice', tech: 'Go, Docker, REST API', desc: 'Engineered performant full-stack modules with automated tests and CI/CD pipelines.' }] });
  const handleRemoveProject = (idx) => setData({ ...data, projects: data.projects.filter((_, i) => i !== idx) });

  const handleFetchGithubApi = async (userInput) => {
    const raw = userInput !== undefined ? userInput : githubSyncUser;
    setApiLoading(true);
    setSyncMsg(null);

    try {
      const { user, repos, endpoint, source, username, latency } = await fetchGithubProfile(raw);
      setFetchedRepos(repos);
      setApiTelemetry({
        method: 'GET', url: endpoint, status: 200, latency, timestamp: new Date().toLocaleTimeString(),
        payload: { source, login: user.login, name: user.name, company: user.company, public_repos: user.public_repos, followers: user.followers, repos_available: repos.length }
      });
      setData((prev) => ({
        ...prev,
        name: user.name || user.login || prev.name,
        email: user.email || prev.email,
        location: user.location || prev.location,
        website: user.blog ? (/^https?:\/\//i.test(user.blog) ? user.blog : `https://${user.blog}`) : prev.website,
        summary: user.bio ? `${user.bio} Specializing in building scalable developer platforms and distributed systems.` : prev.summary,
        avatar: user.avatar_url || prev.avatar,
        skills: (prev.skills || '').includes('Git') ? prev.skills : `${prev.skills ? `${prev.skills}, ` : ''}Git, GitHub API`
      }));
      showSyncMessage('success', `🐙 Synced GitHub profile for @${username} with ${repos.length} live repositories ready!`, 5000);
    } catch (err) {
      showSyncMessage('error', `GitHub API: ${err.message}`);
      setApiTelemetry({
        method: 'GET',
        url: err.endpoint || 'https://ungh.cc/users',
        status: err.status || 400,
        latency: 0,
        timestamp: new Date().toLocaleTimeString(),
        payload: { error: err.message }
      });
    } finally {
      setApiLoading(false);
    }
  };

  const toResumeProj = (r) => ({ title: r.name, tech: `${r.language || 'Software'}, Git, GitHub API`, desc: r.description || `Open source project on GitHub with ${r.stargazers_count} stars.` });

  const handleImportSingleRepo = (repo) => {
    setData((prev) => ({ ...prev, projects: [toResumeProj(repo), ...(prev.projects || []).slice(0, 3)] }));
    showSyncMessage('success', `📥 Imported "${repo.name}" directly to resume projects!`, 3000);
  };

  const handleImportAllRepos = () => {
    if (!fetchedRepos.length) return;
    const imported = fetchedRepos.slice(0, 3).map(toResumeProj);
    setData((prev) => ({ ...prev, projects: imported }));
    showSyncMessage('success', `📥 Successfully imported top ${imported.length} repositories into resume!`, 3500);
  };

  const handleFetchRandomIdentity = async () => {
    setApiLoading(true);
    setSyncMsg(null);
    try {
      const { user, latency } = await fetchRandomUser();
      setApiTelemetry({
        method: 'GET', url: 'https://randomuser.me/api/?results=1', status: 200, latency, timestamp: new Date().toLocaleTimeString(),
        payload: { name: `${user.name.first} ${user.name.last}`, email: user.email, city: user.location.city, country: user.location.country, registeredYears: user.registered?.age || 5 }
      });
      setData((prev) => ({ ...prev, name: `${user.name.first} ${user.name.last}`, email: user.email, phone: user.phone, location: `${user.location.city}, ${user.location.country}`, avatar: null }));
      showSyncMessage('success', `🎲 Loaded authentic persona for ${user.name.first} ${user.name.last} (${latency}ms)!`, 4000);
    } catch (err) {
      showSyncMessage('error', `RandomUser API Error: ${err.message}`);
    } finally {
      setApiLoading(false);
    }
  };

  const handleExportJson = () => {
    const a = document.createElement('a');
    a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    a.download = `${(data.name || 'resume').replace(/\s+/g, '_').toLowerCase()}_resume.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="module-container">
      <div className="module-header no-print">
        <div>
          <h2>📄 Professional Resume Builder &amp; PDF Engine</h2>
          <p>Design executive developer resumes with multi-theme aesthetics, live print preview, and pixel-perfect PDF export.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={handleExportJson} title="Backup resume as JSON">📥 Export JSON</button>
          <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Print / Save PDF</button>
        </div>
      </div>

      <div className="card no-print resume-preset-bar">
        <div className="preset-selector-group">
          <span className="preset-label">📑 Quick Profiles:</span>
          {QUICK_PROFILES.map(([key, match, label]) => (
            <button key={key} className={`preset-btn ${data.role.includes(match) ? 'active' : ''}`} onClick={() => setData(RESUME_PRESETS[key])}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Tip: Use the Developer API Suite below to auto-fetch real data!</div>
      </div>

      <div className="card no-print resume-api-hub">
        <div className="api-hub-top">
          <div className="api-hub-title-group">
            <span className="api-hub-title"><span className="text-cyan">🌐</span> Live Developer API Suite &amp; Intelligence</span>
            <span className="badge">REST Engine Ready</span>
          </div>
          <div className="api-tabs-nav">
            {[['github', '🐙 GitHub REST API'], ['random', '🎲 Random Developer API']].map(([tab, label]) => (
              <button key={tab} className={`api-tab-btn ${activeApiTab === tab ? 'active' : ''}`} onClick={() => setActiveApiTab(tab)}>{label}</button>
            ))}
          </div>
        </div>

        {activeApiTab === 'github' ? (
          <div className="api-panel-content">
            <div className="github-api-form-row">
              <div style={{ flex: 1, minWidth: '240px' }}>
                <input
                  className="form-input sync-input"
                  style={{ width: '100%' }}
                  placeholder="Paste GitHub link or handle (e.g. https://github.com/username or @handle)..."
                  value={githubSyncUser}
                  onChange={(e) => setGithubSyncUser(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleFetchGithubApi(githubSyncUser); } }}
                />
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleFetchGithubApi(githubSyncUser)} disabled={apiLoading}>
                {apiLoading ? '⚡ Querying GitHub API...' : '🚀 Fetch Profile & Repos'}
              </button>
            </div>

            <div className="github-chip-list">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Try Instant Profiles:</span>
              {INSTANT_USERS.map((user) => (
                <button key={user} type="button" className="github-chip" onClick={() => { setGithubSyncUser(user); handleFetchGithubApi(user); }}>
                  @{user}
                </button>
              ))}
            </div>

            {fetchedRepos.length > 0 && (
              <div className="github-repo-import-box">
                <div className="flex-between">
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>
                    📦 Public Repositories from ungh.cc ({fetchedRepos.length} ready)
                  </span>
                  <button className="btn btn-sm btn-outline" onClick={handleImportAllRepos}>⚡ Import Top 3 to Resume Projects</button>
                </div>
                <div className="repo-grid">
                  {fetchedRepos.map((repo) => (
                    <div key={repo.id} className="repo-card-mini">
                      <div>
                        <div className="repo-card-title">
                          <span>{repo.name}</span>
                          <span style={{ fontSize: '0.74rem', color: '#fbbf24' }}>⭐ {repo.stargazers_count}</span>
                        </div>
                        <p className="repo-card-desc">{repo.description || 'Open source software repository.'}</p>
                      </div>
                      <div className="flex-between" style={{ marginTop: '0.4rem' }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>{repo.language || 'Code'}</span>
                        <button className="btn btn-sm btn-secondary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }} onClick={() => handleImportSingleRepo(repo)}>
                          + Add to Resume
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="api-panel-content">
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ color: '#ffffff', marginBottom: '0.3rem' }}>🎲 Random Developer Persona Generator</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Calls <code>https://randomuser.me/api/</code> to inject authentic developer contact credentials and international location.
                </p>
              </div>
              <button className="btn btn-primary" onClick={handleFetchRandomIdentity} disabled={apiLoading}>
                {apiLoading ? 'Generating...' : '⚡ Generate Developer Identity'}
              </button>
            </div>
          </div>
        )}

        <div className="api-telemetry-bar">
          <div className="api-telemetry-left">
            <span className={`telemetry-beacon ${apiTelemetry.status === 200 ? 'beacon-success' : apiTelemetry.status ? 'beacon-error' : 'beacon-idle'}`}></span>
            <span>REST API Endpoint: <strong style={{ color: '#ffffff' }}>{apiTelemetry.url}</strong></span>
            {apiTelemetry.status && (
              <span className={`telemetry-status-pill ${apiTelemetry.status === 200 ? 'status-200' : 'status-err'}`}>
                {apiTelemetry.status} {apiTelemetry.status === 200 ? 'OK' : 'ERROR'}
              </span>
            )}
            {apiTelemetry.latency > 0 && <span>⚡ {apiTelemetry.latency}ms</span>}
          </div>
          {apiTelemetry.payload && (
            <button className="btn-icon" style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem' }} onClick={() => setShowTelemetryDrawer(!showTelemetryDrawer)}>
              {showTelemetryDrawer ? '▲ Hide Payload' : '▼ Inspect API JSON'}
            </button>
          )}
        </div>
        {showTelemetryDrawer && apiTelemetry.payload && <div className="telemetry-code-drawer">{JSON.stringify(apiTelemetry.payload, null, 2)}</div>}
      </div>

      {syncMsg && (
        <div className={`no-print ${syncMsg.type === 'error' ? 'alert-danger' : 'alert-success'}`} role={syncMsg.type === 'error' ? 'alert' : 'status'} style={{ marginBottom: '1rem' }}>
          {syncMsg.type === 'error' ? `⚠️ ${syncMsg.text}` : syncMsg.text}
        </div>
      )}

      <div className="card no-print resume-theme-toolbar">
        <div className="toolbar-left">
          <span className="theme-label">Resume Theme:</span>
          <div className="theme-toggle-group">
            {THEMES.map(([id, label]) => (
              <button key={id} className={`theme-pill-btn ${theme === id ? 'active' : ''}`} onClick={() => setTheme(id)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="toolbar-right">
          <span className="theme-label">Preview Zoom:</span>
          <div className="zoom-toggle-group">
            <button className="btn-icon" onClick={() => setZoomLevel(Math.max(75, zoomLevel - 10))}>-</button>
            <span className="zoom-label">{zoomLevel}%</span>
            <button className="btn-icon" onClick={() => setZoomLevel(Math.min(125, zoomLevel + 10))}>+</button>
          </div>
        </div>
      </div>

      <div className="split-grid">
        <div className="card editor-card no-print">
          <div className="flex-between">
            <h3>Resume Content Editor</h3>
            {data.avatar && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <img src={data.avatar} alt="Avatar Preview" loading="lazy" className="resume-avatar-preview" />
                <button type="button" className="btn-text-danger" onClick={() => setData((prev) => ({ ...prev, avatar: null }))}>Remove Photo</button>
              </div>
            )}
          </div>

          <div className="grid-2-compact" style={{ marginTop: '1rem' }}>
            <div className="form-group"><label>Full Name *</label><input ref={nameInputRef} name="name" className="form-input" value={data.name} onChange={handleChange} required /></div>
            <div className="form-group"><label>Professional Role *</label><input name="role" className="form-input" value={data.role} onChange={handleChange} required /></div>
          </div>

          <div className="grid-3" style={{ marginTop: '0.2rem' }}>
            <div className="form-group"><label>Email *</label><input name="email" className="form-input" value={data.email} onChange={handleChange} /></div>
            <div className="form-group"><label>Phone Number</label><input name="phone" className="form-input" value={data.phone || ''} onChange={handleChange} /></div>
            <div className="form-group"><label>Location *</label><input name="location" className="form-input" value={data.location} onChange={handleChange} /></div>
          </div>

          <div className="form-group"><label>Portfolio / Website URL</label><input name="website" className="form-input" value={data.website || ''} onChange={handleChange} /></div>
          <div className="form-group">
            <div className="flex-between">
              <label>Professional Summary *</label>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>{(data.summary || '').length} characters</span>
            </div>
            <textarea name="summary" rows="3" className="form-input" value={data.summary} onChange={handleChange} />
          </div>
          <div className="form-group"><label>Technical Skills (Comma-separated) *</label><textarea name="skills" rows="2" className="form-input" value={data.skills} onChange={handleChange} /></div>
          <div className="form-group"><label>Professional Experience &amp; Impact (Bullet points with metrics) *</label><textarea name="experience" rows="6" className="form-input" value={data.experience} onChange={handleChange} /></div>

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <div className="flex-between">
              <h4>Featured Architecture &amp; Software Projects</h4>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleAddProject}>➕ Add Project</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
              {(data.projects || []).map((p, idx) => (
                <div key={idx} className="card project-edit-box">
                  <div className="flex-between">
                    <span className="project-box-label">Project #{idx + 1}</span>
                    <button type="button" className="btn-text-danger" onClick={() => handleRemoveProject(idx)}>Remove</button>
                  </div>
                  <div className="grid-2-compact" style={{ marginTop: '0.4rem' }}>
                    <input className="form-input form-input-sm" placeholder="Project Title" value={p.title} onChange={(e) => handleProjectChange(idx, 'title', e.target.value)} />
                    <input className="form-input form-input-sm" placeholder="Tech Stack (e.g. Go, REST API)" value={p.tech} onChange={(e) => handleProjectChange(idx, 'tech', e.target.value)} />
                  </div>
                  <textarea rows="2" className="form-input form-input-sm" style={{ marginTop: '0.4rem' }} placeholder="Description and architectural accomplishments..." value={p.desc} onChange={(e) => handleProjectChange(idx, 'desc', e.target.value)} />
                </div>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <label>Education &amp; Credentials</label>
            <input name="education" className="form-input" value={data.education || ''} onChange={handleChange} />
          </div>
        </div>

        <div className="resume-sheet-wrapper">
          <div className={`resume-sheet resume-theme-${theme}`} style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}>
            <header className="resume-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                {data.avatar && <img src={data.avatar} alt={data.name} loading="lazy" className="resume-avatar-img" />}
                <div style={{ flex: 1 }}>
                  <h1>{data.name || 'Your Name'}</h1>
                  <p className="resume-role">{data.role || 'Your Professional Role'}</p>
                  <div className="resume-contact">
                    <span>✉️ {data.email}</span>
                    {data.phone && <span>📞 {data.phone}</span>}
                    <span>📍 {data.location}</span>
                    {data.website && <span>🌐 {data.website.replace(/^https?:\/\//i, '')}</span>}
                  </div>
                </div>
              </div>
            </header>

            <section className="resume-section"><h4>Profile Summary</h4><p>{data.summary}</p></section>

            <section className="resume-section">
              <h4>Core Technical Skills</h4>
              <div className="skills-tags">
                {(data.skills || '').split(',').map((skill, i) => skill.trim() && (
                  <span key={i} className={`skill-pill ${skill.toLowerCase().includes('api') || skill.toLowerCase().includes('react') ? 'skill-pill-highlight' : ''}`}>
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </section>

            {data.projects?.length > 0 && (
              <section className="resume-section">
                <h4>Key Technical Projects</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {data.projects.map((proj, idx) => (
                    <div key={idx} className="resume-project-item">
                      <div className="flex-between">
                        <strong className="resume-proj-title">{proj.title}</strong>
                        <span className="resume-proj-tech">{proj.tech}</span>
                      </div>
                      <p className="resume-proj-desc">{proj.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="resume-section">
              <h4>Professional Experience</h4>
              <div className="resume-exp-list">
                {(data.experience || '').split('\n').map((line, idx) => line.trim() && (
                  <p key={idx} className={`resume-exp-line ${line.startsWith('•') ? 'exp-bullet' : 'exp-title'}`}>{line}</p>
                ))}
              </div>
            </section>

            {data.education && <section className="resume-section"><h4>Education &amp; Credentials</h4><p>{data.education}</p></section>}
          </div>
        </div>
      </div>
    </div>
  );
}
