import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import { useWorkspace } from './context/useWorkspace';

// Lazy load pages only when the user opens them
const loadHome = () => import('./components/Home');
const loadResume = () => import('./components/ResumeBuilder');
const loadPortfolio = () => import('./components/Portfolio');
const loadForms = () => import('./components/FormBuilder');

const BANNER_TITLES = [
  ['/resume', '📄 Professional Resume Builder & PDF Engine'],
  ['/portfolio', '💼 Interactive Portfolio & Engineering Showcase'],
  ['/forms', '📋 Dynamic Form Studio & Response Engine']
];

const MODULE_NAMES = [
  ['/resume', 'Resume Builder'],
  ['/portfolio', 'Portfolio'],
  ['/forms', 'Form Builder']
];

function LazyPage({ load }) {
  const [Page, setPage] = useState(null);

  useEffect(() => {
    let active = true;
    load().then((mod) => {
      if (active) setPage(() => mod.default);
    });
    return () => { active = false; };
  }, [load]);

  if (!Page) return <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading...</p>;
  return <Page />;
}

function NotFound() {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', margin: '2rem auto', maxWidth: '580px' }}>
      <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>🧭</div>
      <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>404</h1>
      <h2 style={{ marginBottom: '0.75rem' }}>Page Not Found</h2>
      <p className="card-description" style={{ marginBottom: '1.75rem' }}>
        The route you navigated to does not exist. This demonstrates React Router wildcard (<code>*</code>) handling.
      </p>
      <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex' }}>← Back to Overview</Link>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setActiveModule, announce } = useWorkspace();

  useEffect(() => {
    const routes = { '1': '/', '2': '/resume', '3': '/portfolio', '4': '/forms' };
    const onKeyDown = (e) => {
      if (e.altKey && routes[e.key]) {
        e.preventDefault();
        navigate(routes[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  useEffect(() => {
    const moduleName = MODULE_NAMES.find(([prefix]) => location.pathname.startsWith(prefix))?.[1] || 'Overview';
    setActiveModule(moduleName);
    announce(`${moduleName} workspace opened.`);
  }, [location.pathname, setActiveModule, announce]);

  const bannerTitle = BANNER_TITLES.find(([prefix]) => location.pathname.startsWith(prefix))?.[1];

  return (
    <div className="app-layout">
      <Navbar />

      <main className="container main-workspace">
        {bannerTitle && (
          <div className="workspace-banner no-print">
            <div className="banner-left">
              <Link to="/" className="btn btn-sm btn-outline" style={{ marginBottom: '0.6rem', width: 'fit-content' }}>
                ← Back to Overview
              </Link>
              <h1 className="banner-title">{bannerTitle}</h1>
            </div>
            <div className="banner-status">
              <span className="status-dot"></span>
              <span>DevStudio v3.0 • Unified Workspace Active</span>
            </div>
          </div>
        )}

        <Routes>
          <Route path="/" element={<LazyPage key="home" load={loadHome} />} />
          <Route path="/resume" element={<LazyPage key="resume" load={loadResume} />} />
          <Route path="/portfolio" element={<LazyPage key="portfolio" load={loadPortfolio} />} />
          <Route path="/portfolio/:id" element={<LazyPage key="portfolio" load={loadPortfolio} />} />
          <Route path="/forms" element={<LazyPage key="forms" load={loadForms} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer no-print">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div><strong>DevStudio Pro 3.0</strong> — Developer Workspace</div>
          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.82rem' }}>
            <span>⚡ React Router 7</span>
            <span>⏳ Lazy Loading</span>
            <span>💾 LocalStorage</span>
            <span>🐙 UnJS GitHub API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
