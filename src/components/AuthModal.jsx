import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthModal.css';

export default function AuthModal({ onLogin, onClose, error }) {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [firstName, setFirstName] = useState('');
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (mode === 'register' && password !== passwordConfirm) {
            setLocalError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            await onLogin(mode, { email, password, passwordConfirm, firstName });
        } catch (err) {
            setLocalError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    const displayError = localError || error;

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div className="auth-modal glass-card animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                <button className="auth-close" onClick={onClose} aria-label="Close">×</button>

                <div className="auth-header">
                    <span className="auth-icon">🔐</span>
                    <h2 className="auth-title">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
                    <p className="auth-subtitle">
                        {mode === 'login'
                            ? 'Sign in to save your prompt history'
                            : 'Join to save and manage your prompts'}
                    </p>
                </div>

                {displayError && (
                    <div className="auth-error">⚠️ {displayError}</div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    {mode === 'register' && (
                        <div className="auth-field">
                            <label htmlFor="auth-name">First Name</label>
                            <input
                                id="auth-name"
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="Your name"
                                autoComplete="given-name"
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="auth-email">Email</label>
                        <input
                            id="auth-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="auth-password">Password</label>
                        <input
                            id="auth-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 characters"
                            required
                            minLength={8}
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        />
                    </div>

                    {mode === 'register' && (
                        <div className="auth-field">
                            <label htmlFor="auth-password-confirm">Confirm Password</label>
                            <input
                                id="auth-password-confirm"
                                type="password"
                                value={passwordConfirm}
                                onChange={(e) => setPasswordConfirm(e.target.value)}
                                placeholder="Repeat password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                        </div>
                    )}

                    {mode === 'register' && (
                        <div className="auth-field auth-terms">
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                By creating an account, you agree to our{' '}
                                <a
                                    href="/privacy"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: 'var(--primary-color)', textDecoration: 'none' }}
                                >
                                    Privacy Policy
                                </a>.
                            </p>
                        </div>
                    )}

                    <button type="submit" className="auth-submit" disabled={loading}>
                        {loading ? (
                            <><span className="spinner" /> Processing…</>
                        ) : mode === 'login' ? (
                            'Sign In'
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </form>

                <div className="auth-switch">
                    {mode === 'login' ? (
                        <>
                            <p>Don't have an account? <button onClick={() => { setMode('register'); setLocalError(''); }}>Sign up</button></p>
                            <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                                <button type="button" onClick={() => { onClose(); navigate('/forgot-password'); }}>Forgot your password?</button>
                            </p>
                        </>
                    ) : (
                        <p>Already have an account? <button onClick={() => { setMode('login'); setLocalError(''); }}>Sign in</button></p>
                    )}
                </div>
            </div>
        </div>
    );
}
