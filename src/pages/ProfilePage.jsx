import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { getMe, getCurrentPlan, getPromptHistory } from '../api';
import './ProfilePage.css';

export default function ProfilePage({ user, currentPlanTier, onLogout }) {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalPrompts: 0, recentPrompts: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/');
            return;
        }
        // Load history stats
        getPromptHistory()
            .then((data) => {
                const results = data?.results || [];
                setStats({
                    totalPrompts: data?.count || results.length,
                    recentPrompts: results.slice(0, 5),
                });
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [user, navigate]);

    if (!user) return null;

    const initial = user.first_name
        ? user.first_name[0].toUpperCase()
        : user.email[0].toUpperCase();

    const planConfig = {
        free: { name: 'Free', icon: '🌱', color: '#10b981', price: '₹0/mo' },
        pro: { name: 'Pro', icon: '⚡', color: '#a855f7', price: '₹199/mo' },
        enterprise: { name: 'Enterprise', icon: '🏢', color: '#06b6d4', price: '₹499/mo' },
    };
    const plan = planConfig[currentPlanTier] || planConfig.free;

    const memberSince = user.date_joined
        ? new Date(user.date_joined).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
        : '—';

    return (
        <div className="profile-page animate-fade-in-up">
            {/* Profile Hero */}
            <div className="profile-hero glass-card">
                <div className="profile-hero-bg" />
                <div className="profile-hero-content">
                    <div className="profile-lg-avatar">{initial}</div>
                    <div className="profile-hero-info">
                        <h1 className="profile-hero-name">
                            {user.first_name || ''} {user.last_name || ''}
                        </h1>
                        <p className="profile-hero-email">{user.email}</p>
                        <div className="profile-hero-badges">
                            <span className="profile-plan-pill" style={{ '--plan-c': plan.color }}>
                                {plan.icon} {plan.name} Plan
                            </span>
                            <span className="profile-member-pill">📅 Member since {memberSince}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="profile-stats-row">
                <div className="profile-stat-card glass-card">
                    <span className="profile-stat-icon">📝</span>
                    <span className="profile-stat-value">{stats.totalPrompts}</span>
                    <span className="profile-stat-label">Prompts Generated</span>
                </div>
                <div className="profile-stat-card glass-card">
                    <span className="profile-stat-icon">{plan.icon}</span>
                    <span className="profile-stat-value">{plan.name}</span>
                    <span className="profile-stat-label">Current Plan</span>
                </div>
                <div className="profile-stat-card glass-card">
                    <span className="profile-stat-icon">💰</span>
                    <span className="profile-stat-value">{plan.price}</span>
                    <span className="profile-stat-label">Monthly Cost</span>
                </div>
                <div className="profile-stat-card glass-card">
                    <span className="profile-stat-icon">{theme === 'dark' ? '🌙' : '☀️'}</span>
                    <span className="profile-stat-value">{theme === 'dark' ? 'Dark' : 'Light'}</span>
                    <span className="profile-stat-label">Theme</span>
                </div>
            </div>

            {/* Plan Section */}
            <div className="profile-section glass-card">
                <div className="profile-section-header">
                    <h2>Subscription</h2>
                    <button className="profile-action-btn" onClick={() => navigate('/pricing')}>
                        {currentPlanTier === 'enterprise' ? 'Manage Plan' : '⚡ Upgrade'}
                    </button>
                </div>
                <div className="profile-plan-details">
                    <div className="plan-detail-row">
                        <span className="plan-detail-label">Plan</span>
                        <span className="plan-detail-value" style={{ color: plan.color }}>{plan.icon} {plan.name}</span>
                    </div>
                    <div className="plan-detail-row">
                        <span className="plan-detail-label">Price</span>
                        <span className="plan-detail-value">{plan.price}</span>
                    </div>
                    <div className="plan-detail-row">
                        <span className="plan-detail-label">Prompts/Day</span>
                        <span className="plan-detail-value">{currentPlanTier === 'free' ? '10' : 'Unlimited'}</span>
                    </div>
                    <div className="plan-detail-row">
                        <span className="plan-detail-label">History</span>
                        <span className="plan-detail-value">{currentPlanTier === 'free' ? '7 days' : 'Forever'}</span>
                    </div>
                    <div className="plan-detail-row">
                        <span className="plan-detail-label">File Uploads</span>
                        <span className="plan-detail-value">{currentPlanTier === 'free' ? '❌' : '✅'}</span>
                    </div>
                </div>
            </div>

            {/* Recent Prompts */}
            <div className="profile-section glass-card">
                <div className="profile-section-header">
                    <h2>Recent Prompts</h2>
                    <button className="profile-action-btn" onClick={() => navigate('/')}>View All</button>
                </div>
                {loading ? (
                    <div className="profile-loading">
                        <div className="generating-spinner" />
                    </div>
                ) : stats.recentPrompts.length === 0 ? (
                    <p className="profile-empty">No prompts yet. Go generate your first one!</p>
                ) : (
                    <div className="profile-prompts-list">
                        {stats.recentPrompts.map((p) => (
                            <div key={p.id} className="profile-prompt-item">
                                <div className="prompt-item-domain">{p.domain}</div>
                                <div className="prompt-item-idea">{p.raw_idea?.substring(0, 80)}…</div>
                                <div className="prompt-item-date">
                                    {new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Account Actions */}
            <div className="profile-section glass-card">
                <div className="profile-section-header">
                    <h2>Account</h2>
                </div>
                <div className="profile-actions">
                    <button className="profile-logout-btn" onClick={onLogout}>
                        🚪 Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
