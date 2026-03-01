import { useState, useEffect } from 'react';
import { confirmPasswordReset } from '../api';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import '../components/AuthModal.css';

export default function ResetPassword() {
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [uid, setUid] = useState('');
    const [token, setToken] = useState('');

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const uidParam = queryParams.get('uid');
        const tokenParam = queryParams.get('token');

        if (uidParam && tokenParam) {
            setUid(uidParam);
            setToken(tokenParam);
        } else {
            setError('Invalid reset link. Please request a new one.');
        }
    }, [location]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== passwordConfirm) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await confirmPasswordReset(uid, token, password);
            setMessage('Password reset successful! You can now log in.');
            setTimeout(() => {
                navigate('/');
            }, 3000);
        } catch (err) {
            setError(err.message || 'Failed to reset password. The link might be expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-overlay">
            <div className="auth-modal glass-card animate-fade-in-up">
                <Link to="/" className="auth-close" aria-label="Close">×</Link>
                <div className="auth-header">
                    <span className="auth-icon">🔒</span>
                    <h2 className="auth-title">Set New Password</h2>
                    <p className="auth-subtitle">Choose a new password for your account.</p>
                </div>

                {message && <div className="auth-error" style={{ color: 'var(--accent-green)', background: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--accent-green)' }}>✅ {message}</div>}
                {error && <div className="auth-error">⚠️ {error}</div>}

                {!message && uid && token && (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="auth-field">
                            <label htmlFor="reset-password">New Password</label>
                            <input
                                id="reset-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Min. 8 characters"
                                required
                                minLength={8}
                            />
                        </div>
                        <div className="auth-field">
                            <label htmlFor="reset-password-confirm">Confirm New Password</label>
                            <input
                                id="reset-password-confirm"
                                type="password"
                                value={passwordConfirm}
                                onChange={(e) => setPasswordConfirm(e.target.value)}
                                placeholder="Repeat password"
                                required
                                minLength={8}
                            />
                        </div>
                        <button type="submit" className="auth-submit" disabled={loading}>
                            {loading ? <><span className="spinner" /> Saving…</> : 'Reset Password'}
                        </button>
                    </form>
                )}

                <div className="auth-switch">
                    <p><Link to="/">Return home</Link></p>
                </div>
            </div>
        </div>
    );
}
