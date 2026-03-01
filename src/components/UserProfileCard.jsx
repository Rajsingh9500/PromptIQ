import './UserProfileCard.css';

export default function UserProfileCard({ user, currentPlanTier, promptCount, onOpenPricing, onClose }) {
    if (!user) return null;

    const initial = user.first_name
        ? user.first_name[0].toUpperCase()
        : user.email[0].toUpperCase();

    const planLabel = {
        free: { name: 'Free', color: '#10b981', icon: '🌱' },
        pro: { name: 'Pro', color: '#a855f7', icon: '⚡' },
        enterprise: { name: 'Enterprise', color: '#06b6d4', icon: '🏢' },
    }[currentPlanTier] || { name: 'Free', color: '#10b981', icon: '🌱' };

    return (
        <div className="profile-overlay" onClick={onClose}>
            <div className="profile-card glass-card animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                <button className="profile-close" onClick={onClose}>×</button>

                <div className="profile-avatar-large">
                    {initial}
                </div>

                <h3 className="profile-name">
                    {user.first_name || ''} {user.last_name || ''}
                </h3>
                <p className="profile-email">{user.email}</p>

                <div className="profile-plan-badge" style={{ '--plan-color': planLabel.color }}>
                    <span>{planLabel.icon}</span>
                    <span>{planLabel.name} Plan</span>
                </div>

                <div className="profile-stats">
                    <div className="profile-stat">
                        <span className="stat-value">{promptCount}</span>
                        <span className="stat-label">Prompts Generated</span>
                    </div>
                    <div className="profile-stat">
                        <span className="stat-value">{new Date(user.date_joined).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        <span className="stat-label">Member Since</span>
                    </div>
                </div>

                <button className="profile-upgrade-btn" onClick={onOpenPricing}>
                    {currentPlanTier === 'enterprise' ? 'Manage Plan' : '⚡ Upgrade Plan'}
                </button>
            </div>
        </div>
    );
}
