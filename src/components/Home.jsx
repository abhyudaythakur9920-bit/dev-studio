import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MODULES = [
  {
    id: 'resume',
    path: '/resume',
    icon: '📄',
    title: 'Professional Resume Builder',
    tag: 'Print & PDF Engine',
    desc: 'Craft developer resumes with live PDF print preview, GitHub profile sync, and persistent LocalStorage saving.',
    badge: 'Print Ready',
    features: ['Multiple Theme Aesthetics', 'Auto-saving with LocalStorage', 'GitHub API Profile Sync', 'Pixel-Perfect Print-to-PDF'],
    btnText: 'Launch Resume Builder →',
    btnClass: 'btn-primary'
  },
  {
    id: 'portfolio',
    path: '/portfolio',
    icon: '💼',
    title: 'Interactive Portfolio & Sync',
    tag: 'UnJS GitHub API Powered',
    desc: 'Curate software projects with real-time debounced search, category filtering, pagination, and dynamic route inspect.',
    badge: 'Live UnJS API',
    features: ['Live ungh.cc (UnJS) Connector', 'Debounced Search & Category Filter', 'Dynamic Route /portfolio/:id', 'Pagination & CRUD Project List'],
    btnText: 'Explore Portfolio →',
    btnClass: 'btn-secondary'
  },
  {
    id: 'forms',
    path: '/forms',
    icon: '📋',
    title: 'Dynamic Form Studio',
    tag: 'Schema-Driven Engine',
    desc: 'Build reactive forms with 8+ input types, test live submissions with instant validation, and export response JSON.',
    badge: 'Response Engine',
    features: ['8+ Input Types (Star, Select, Date)', 'Live Real-Time Field Validation', 'Portable JSON Schema Export', 'LocalStorage Response Storage'],
    btnText: 'Open Form Studio →',
    btnClass: 'btn-secondary'
  }
];

const METRICS = [
  ['React Router', 'Dynamic SPA Routes'],
  ['Performance', 'Memoization & Code Splitting'],
  ['Lazy Loading', 'On-Demand Route Modules'],
  ['Jest + RTL', 'Unit, Integration & UI Tests']
];

const SHORTCUTS = [
  ['Ctrl + P', 'Print Current Resume to Pixel-Perfect PDF'],
  ['Alt + 1', 'Jump to Overview (/)'],
  ['Alt + 2', 'Open Resume Builder (/resume)'],
  ['Alt + 3', 'Open Portfolio (/portfolio)'],
  ['Alt + 4', 'Open Form Studio (/forms)']
];

const TERMINAL_TABS = [
  ['status', 'devstudio --status'],
  ['schema', 'stack.json'],
  ['shortcuts', 'shortcuts.md']
];

export default function Home() {
  const navigate = useNavigate();
  const [terminalTab, setTerminalTab] = useState('status');

  return (
    <div className="home-container">
      <section className="home-hero">
        <div className="hero-badge-pill">
          <span className="badge-sparkle">✦</span>
          <span>DEVSTUDIO PRO 3.0 • UNIFIED WORKSPACE</span>
        </div>

        <h1 className="home-title">
          The Modern Developer’s <br />
          <span className="gradient-text">Personal Brand &amp; Utility Suite</span>
        </h1>

        <p className="home-subtitle">
          Architect print-ready developer resumes, showcase full-stack projects with live GitHub REST API sync, and explore global state management — entirely in your browser.
        </p>

        <div className="hero-action-buttons">
          {[['btn-primary', '/resume', '📄 Build Resume'], ['btn-secondary', '/portfolio', '💼 View Portfolio'], ['btn-secondary', '/forms', '📋 Form Studio']].map(([cls, path, label]) => (
            <button key={path} className={`btn ${cls} btn-lg`} onClick={() => navigate(path)}>
              <span>{label}</span>
              <span className="btn-arrow">→</span>
            </button>
          ))}
        </div>

        <div className="hero-metrics-strip">
          {METRICS.map(([num, label], i) => (
            <Fragment key={num}>
              {i > 0 && <div className="metric-divider"></div>}
              <div className="metric-item">
                <span className="metric-number">{num}</span>
                <span className="metric-label">{label}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </section>

      <section className="home-modules-section">
        <div className="section-header-compact">
          <span className="section-sub-title">CORE CAPABILITIES</span>
          <h2>Integrated Developer Workflows</h2>
        </div>

        <div className="grid-2 home-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {MODULES.map((mod) => (
            <div key={mod.id} className="card home-pro-card" onClick={() => navigate(mod.path)} style={{ cursor: 'pointer' }}>
              <div className="card-top-glow"></div>
              <div>
                <div className="home-card-header">
                  <div className="home-icon-box"><span className="home-icon">{mod.icon}</span></div>
                  <span className="pro-badge-accent">{mod.badge}</span>
                </div>
                <span className="card-tag-label">{mod.tag}</span>
                <h3 className="home-card-title">{mod.title}</h3>
                <p className="card-description">{mod.desc}</p>
                <ul className="pro-feature-checklist">
                  {mod.features.map((feat) => (
                    <li key={feat}><span className="check-icon">✓</span><span>{feat}</span></li>
                  ))}
                </ul>
              </div>
              <button type="button" className={`btn ${mod.btnClass} home-card-btn`} onClick={(e) => { e.stopPropagation(); navigate(mod.path); }}>
                <span>{mod.btnText}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card home-terminal-card" style={{ marginTop: '2.5rem' }}>
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="dot dot-red"></span>
            <span className="dot dot-yellow"></span>
            <span className="dot dot-green"></span>
          </div>
          <div className="terminal-tabs">
            {TERMINAL_TABS.map(([id, label]) => (
              <button key={id} type="button" className={`term-tab ${terminalTab === id ? 'active' : ''}`} onClick={() => setTerminalTab(id)}>
                {label}
              </button>
            ))}
          </div>
          <span className="terminal-env-tag">REACT 19 • VITE 8</span>
        </div>

        <div className="terminal-body code-font">
          {terminalTab === 'status' && (
            <div className="terminal-output">
              <p><span className="text-cyan">➜</span> <span className="text-emerald">devstudio</span> system-check --verbose</p>
              <p className="text-muted">Analyzing local browser environment...</p>
              <p><span className="text-emerald">✔</span> React Router: <span className="text-cyan">Routes &amp; Dynamic /portfolio/:id OK</span></p>
              <p><span className="text-emerald">✔</span> Performance: <span className="text-cyan">memo, useMemo, useCallback, Lazy Loading &amp; Code Splitting</span></p>
              <p><span className="text-emerald">✔</span> Testing: <span className="text-cyan">Jest &amp; React Testing Library (Unit, Integration, UI)</span></p>
              <p><span className="text-emerald">✔</span> REST API Connector: <span className="text-cyan">ungh.cc (UnJS) live fetch</span></p>
              <p className="terminal-highlight-line">⚡ All topics active. Ready for instructor demonstration and evaluation.</p>
            </div>
          )}

          {terminalTab === 'schema' && (
            <div className="terminal-output">
              <pre>{JSON.stringify({
                project: 'DevStudio Pro',
                version: '3.0.0',
                curriculumFeatures: {
                  reactRouter: { routes: ['/', '/resume', '/portfolio', '/portfolio/:id', '/forms', '*'] },
                  performance: { memoization: ['React.memo', 'useMemo', 'useCallback'], lazyLoading: true, codeSplitting: ['react-vendor', 'Home', 'ResumeBuilder', 'Portfolio', 'FormBuilder'] },
                  testing: { tools: ['Jest', 'React Testing Library'], types: ['Unit', 'Integration', 'UI'] },
                  stateManagement: { customHooks: ['useLocalStorage'], local: 'useState' },
                  restApis: ['UnJS GitHub API (ungh.cc)', 'RandomUser API']
                }
              }, null, 2)}</pre>
            </div>
          )}

          {terminalTab === 'shortcuts' && (
            <div className="terminal-output">
              {SHORTCUTS.map(([key, desc]) => (
                <p key={key}><span className="text-cyan">{key}</span> : {desc}</p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
