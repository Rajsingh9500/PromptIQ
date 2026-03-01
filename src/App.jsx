import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import InputPanel from './components/InputPanel';
import AnalysisPanel from './components/AnalysisPanel';
import OutputPanel from './components/OutputPanel';
import HistoryPanel from './components/HistoryPanel';
import AuthModal from './components/AuthModal';
import ProfilePage from './pages/ProfilePage';
import PricingPage from './pages/PricingPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import PaymentPage from './pages/PaymentPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import {
  analyzeIdea,
  generateRefinedPrompt,
  generateEnhancedPrompt,
  generateExplanation,
  generateSuggestions,
} from './engine/promptEngine';
import {
  isAuthenticated,
  getMe,
  login as apiLogin,
  register as apiRegister,
  logout as apiLogout,
  savePrompt,
  getCurrentPlan,
  generateAIPrompt,
} from './api';
import './App.css';

function App() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // ── State ──────────────────────────────────
  const [analysis, setAnalysis] = useState(null);
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [explanation, setExplanation] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState(null);
  const [promptCount, setPromptCount] = useState(0);
  const [appLoading, setAppLoading] = useState(true);

  // Auth
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentPlanTier, setCurrentPlanTier] = useState('free');

  // Mobile menu
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // ── Init ───────────────────────────────────
  useEffect(() => {
    const init = async () => {
      if (isAuthenticated()) {
        try {
          const u = await getMe();
          setUser(u);
          const p = await getCurrentPlan();
          setCurrentPlanTier(p?.plan?.tier || 'free');
        } catch { setUser(null); }
      }
      // Small delay for smooth loader
      setTimeout(() => setAppLoading(false), 800);
    };
    init();

    const handleLogout = () => {
      setUser(null);
      showToast('Session expired. Please log in again.', 'info');
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // Scroll detection
  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Prompt count from localStorage
  useEffect(() => {
    try {
      const history = JSON.parse(localStorage.getItem('promptHistory') || '[]');
      setPromptCount(history.length);
    } catch { setPromptCount(0); }
  }, [analysis]);

  // ── Callbacks ──────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleAuth = useCallback(async (mode, credentials) => {
    setAuthError('');
    let userData;
    if (mode === 'login') {
      userData = await apiLogin(credentials);
    } else {
      userData = await apiRegister(credentials);
    }
    setUser(userData);
    setShowAuthModal(false);
    showToast(`Welcome${userData.first_name ? ', ' + userData.first_name : ''}!`);
    getCurrentPlan()
      .then((data) => setCurrentPlanTier(data?.plan?.tier || 'free'))
      .catch(() => { });
  }, [showToast]);

  const handleLogout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    setCurrentPlanTier('free');
    showToast('Logged out successfully.');
    navigate('/');
  }, [showToast, navigate]);

  const handleGenerate = useCallback(async (idea, domain, depth) => {
    setIsGenerating(true);

    // Always run client-side analysis (needed for explanation + suggestions)
    const result = analyzeIdea(idea, domain, depth);
    setAnalysis(result);
    setExplanation(generateExplanation(result));
    setSuggestions(generateSuggestions(result));

    let refined = '';
    let enhanced = '';
    let usedAI = false;

    // Try AI-powered generation first
    try {
      const aiResult = await generateAIPrompt({ rawIdea: idea, domain, depth });
      refined = aiResult.refined_prompt;
      enhanced = aiResult.enhanced_prompt;
      usedAI = true;
    } catch {
      // Fallback to client-side template engine
      refined = generateRefinedPrompt(result);
      enhanced = generateEnhancedPrompt(result);
    }

    setRefinedPrompt(refined);
    setEnhancedPrompt(enhanced);

    try {
      const history = JSON.parse(localStorage.getItem('promptHistory') || '[]');
      history.unshift({ idea, domain, depth, timestamp: Date.now() });
      localStorage.setItem('promptHistory', JSON.stringify(history.slice(0, 30)));
    } catch { /* ignore */ }

    if (isAuthenticated()) {
      try {
        await savePrompt({ rawIdea: idea, domain, depth, refinedPrompt: refined, enhancedPrompt: enhanced });
      } catch { /* silently fail */ }
    }

    setIsGenerating(false);
    if (usedAI) {
      showToast('✨ AI-powered prompt generated!', 'success');
    }
  }, [showToast]);

  const handleCopy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied to clipboard!');
    }
  }, [showToast]);

  const handleExport = useCallback((text, filename) => {
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported as Markdown!');
  }, [showToast]);

  const handleHistoryLoad = useCallback((item) => {
    handleGenerate(item.idea, item.domain, item.depth);
  }, [handleGenerate]);

  // ── Loader ─────────────────────────────────
  if (appLoading) {
    return (
      <div className="page-loader">
        <div className="loader-orb-container">
          <div className="loader-orb" />
          <div className="loader-orb" />
          <div className="loader-orb" />
        </div>
        <span className="loader-text">PromptIQ</span>
      </div>
    );
  }

  // ── Navbar helper ──────────────────────────
  const initial = user
    ? (user.first_name ? user.first_name[0] : user.email[0]).toUpperCase()
    : '';

  return (
    <div className="app">
      {/* ── Navbar ──────────────────────────── */}
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
            <span className="logo-glow">⚡</span>
            <span className="logo-text">Prompt<span className="logo-accent">IQ</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className={`navbar-links ${menuOpen ? 'navbar-links-open' : ''}`}>
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'nav-active' : ''}`}
              onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/pricing" className={`nav-link ${location.pathname === '/pricing' ? 'nav-active' : ''}`}
              onClick={() => setMenuOpen(false)}>Pricing</Link>
            {user && (
              <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'nav-active' : ''}`}
                onClick={() => setMenuOpen(false)}>Profile</Link>
            )}
            {user && (
              <span className="nav-plan-badge" onClick={() => { navigate('/pricing'); setMenuOpen(false); }}>
                {currentPlanTier === 'free' ? '🌱' : currentPlanTier === 'pro' ? '⚡' : '🏢'}
                {currentPlanTier.charAt(0).toUpperCase() + currentPlanTier.slice(1)}
              </span>
            )}

            {/* Theme Toggle */}
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
            </button>

            {/* Auth (mobile) */}
            <div className="nav-auth-mobile">
              {user ? (
                <button className="nav-link nav-signout-mobile" onClick={() => { handleLogout(); setMenuOpen(false); }}>
                  Sign Out
                </button>
              ) : (
                <button className="nav-cta" onClick={() => { setShowAuthModal(true); setMenuOpen(false); }}>
                  🔐 Sign In
                </button>
              )}
            </div>
          </div>

          {/* Right side: avatar + hamburger */}
          <div className="navbar-right">
            {/* Theme toggle (desktop only) */}
            <button className="theme-toggle theme-toggle-desktop" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
            </button>

            {user ? (
              <Link to="/profile" className="nav-avatar">{initial}</Link>
            ) : (
              <button className="nav-cta nav-cta-desktop" onClick={() => setShowAuthModal(true)}>
                🔐 Sign In
              </button>
            )}

            {/* Hamburger */}
            <button
              className={`hamburger ${menuOpen ? 'hamburger-open' : ''}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {menuOpen && <div className="mobile-overlay" onClick={() => setMenuOpen(false)} />}

      {/* ── Routes ─────────────────────────── */}
      <Routes>
        <Route path="/" element={
          <>
            {/* Hero */}
            <header className="hero">
              <div className="hero-content animate-fade-in-up">
                <div className="hero-badge">🧠 AI-Powered Prompt Engineering</div>
                <h1 className="hero-title">
                  Transform Ideas into<br />
                  <span className="hero-gradient">Production-Ready Prompts</span>
                </h1>
                <p className="hero-subtitle">
                  Paste any raw idea and get structured, optimized AI prompts with chain-of-thought reasoning,
                  quality gates, and domain-specific best practices.
                </p>
              </div>
            </header>

            <main className="app-main">
              <div className="main-grid">
                <div className="column column-input">
                  <InputPanel onGenerate={handleGenerate} isGenerating={isGenerating} />
                  <HistoryPanel onLoad={handleHistoryLoad} />
                </div>
                <div className="column column-output">
                  {!analysis && !isGenerating && (
                    <div className="empty-state glass-card animate-fade-in">
                      <div className="empty-icon">🧠</div>
                      <h3 className="empty-title">Ready to Build</h3>
                      <p className="empty-desc">
                        Enter your raw idea on the left, select a domain and depth level,
                        then hit <strong>Generate Prompt</strong> to see the magic.
                      </p>
                      {!user && (
                        <p className="empty-auth-hint">
                          <button onClick={() => setShowAuthModal(true)} className="inline-link">Sign in</button>
                          {' '}to save your prompt history to the cloud.
                        </p>
                      )}
                      <div className="empty-features">
                        <div className="feature-item"><span>📝</span><span>Refined Prompt</span></div>
                        <div className="feature-item"><span>🚀</span><span>Enhanced with CoT</span></div>
                        <div className="feature-item"><span>💡</span><span>Structure Explanation</span></div>
                        <div className="feature-item"><span>🔧</span><span>Improvement Tips</span></div>
                      </div>
                    </div>
                  )}
                  {isGenerating && (
                    <div className="generating-state glass-card animate-fade-in">
                      <div className="loader-orb-container">
                        <div className="loader-orb" />
                        <div className="loader-orb" />
                        <div className="loader-orb" />
                      </div>
                      <p className="generating-text">Analysing your idea and crafting prompts…</p>
                    </div>
                  )}
                  {analysis && !isGenerating && (
                    <>
                      <AnalysisPanel analysis={analysis} />
                      <OutputPanel
                        refinedPrompt={refinedPrompt}
                        enhancedPrompt={enhancedPrompt}
                        explanation={explanation}
                        suggestions={suggestions}
                        onCopy={handleCopy}
                        onExport={handleExport}
                      />
                    </>
                  )}
                </div>
              </div>
            </main>
          </>
        } />

        <Route path="/pricing" element={
          <PricingPage
            currentPlanTier={currentPlanTier}
            onPlanSelected={(tier) => { setCurrentPlanTier(tier); showToast(`Switched to ${tier} plan!`); }}
            onAuthRequired={() => setShowAuthModal(true)}
          />
        } />

        <Route path="/profile" element={
          <ProfilePage
            user={user}
            currentPlanTier={currentPlanTier}
            onLogout={handleLogout}
          />
        } />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
      </Routes>

      {/* ── Footer ─────────────────────────── */}
      <footer className="app-footer">
        <div className="footer-inner">
          <span className="footer-logo">⚡ PromptIQ</span>
          <span className="footer-text"> © 2026</span>
          <div className="footer-links">
            <Link to="/pricing">Pricing</Link>
            <span>·</span>
            <Link to="/privacy">Privacy</Link>
            <span>·</span>
            {user ? <Link to="/profile">Profile</Link> : <button onClick={() => setShowAuthModal(true)}>Account</button>}
          </div>
        </div>
      </footer>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type} animate-fade-in-up`}>
          {toast.type === 'success' ? '✅' : 'ℹ️'} {toast.message}
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onLogin={handleAuth}
          onClose={() => { setShowAuthModal(false); setAuthError(''); }}
          error={authError}
        />
      )}
    </div>
  );
}

export default App;
