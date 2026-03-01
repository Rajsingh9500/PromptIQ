import { useState, useEffect } from 'react';
import { requestPasswordReset, getSystemConfig } from '../api';
import { Link } from 'react-router-dom';
import '../components/AuthModal.css';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [smtpConfigured, setSmtpConfigured] = useState(true);

    useEffect(() => {
        getSystemConfig()
            .then((conf) => setSmtpConfigured(conf?.smtp_configured !== false))
            .catch(() => setSmtpConfigured(true));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            const res = await requestPasswordReset(email);
            setMessage(res?.detail || 'Reset link sent! Check your email.');
        } catch (err) {
            setError(err.message || 'Failed to send reset link.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-overlay">
            <div className="auth-modal glass-card animate-fade-in-up">
                <Link to="/" className="auth-close" aria-label="Close">×</Link>
                <div className="auth-header">
                    <span className="auth-icon">🔑</span>
                    <h2 className="auth-title">Forgot Password</h2>
                    <p className="auth-subtitle">Enter your email to receive a reset link.</p>
                </div>

                {!smtpConfigured && (
                    <div className="auth-error" style={{ color: 'var(--accent-orange)', background: 'rgba(245, 158, 11, 0.1)', borderColor: 'var(--accent-orange)' }}>
                        ⚠️ Email sending is not fully configured on the server. The reset link will be printed to the backend server console instead of being emailed.
                    </div>
                )}

                {message && <div className="auth-error" style={{ color: 'var(--accent-green)', background: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--accent-green)' }}>✅ {message}</div>}
                {error && <div className="auth-error">⚠️ {error}</div>}

                {!message && (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="auth-field">
                            <label htmlFor="reset-email">Email</label>
                            <input
                                id="reset-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                        <button type="submit" className="auth-submit" disabled={loading}>
                            {loading ? <><span className="spinner" /> Sending…</> : 'Send Reset Link'}
                        </button>
                    </form>
                )}

                <div className="auth-switch">
                    <p>Remembered your password? <Link to="/">Return home</Link></p>
                </div>
            </div>
        </div>
    );
}
