import { useState, useEffect } from 'react';
import './PricingSection.css';
import { getPlans, selectPlan, isAuthenticated } from '../api';

export default function PricingSection({ currentPlanTier, onPlanSelected, onClose, onAuthRequired }) {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selecting, setSelecting] = useState(null);

    useEffect(() => {
        getPlans()
            .then((data) => setPlans(Array.isArray(data) ? data : []))
            .catch(() => setPlans([]))
            .finally(() => setLoading(false));
    }, []);

    const handleSelect = async (plan) => {
        if (!isAuthenticated()) {
            onAuthRequired?.();
            return;
        }
        setSelecting(plan.id);
        try {
            await selectPlan(plan.id);
            onPlanSelected?.(plan.tier);
        } catch (err) {
            console.error(err);
        } finally {
            setSelecting(null);
        }
    };

    const tierConfig = {
        free: { icon: '🌱', color: '#10b981', badge: '' },
        pro: { icon: '⚡', color: '#a855f7', badge: 'POPULAR' },
        enterprise: { icon: '🏢', color: '#06b6d4', badge: 'BEST VALUE' },
    };

    if (loading) {
        return (
            <div className="pricing-overlay" onClick={onClose}>
                <div className="pricing-loading">
                    <div className="generating-spinner" />
                </div>
            </div>
        );
    }

    return (
        <div className="pricing-overlay" onClick={onClose}>
            <div className="pricing-container animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                <button className="pricing-close" onClick={onClose}>×</button>
                <div className="pricing-header">
                    <h2 className="pricing-title">Choose Your Plan</h2>
                    <p className="pricing-subtitle">Unlock the full power of prompt engineering</p>
                </div>
                <div className="pricing-grid">
                    {plans.map((plan) => {
                        const config = tierConfig[plan.tier] || tierConfig.free;
                        const isCurrent = currentPlanTier === plan.tier;
                        return (
                            <div
                                key={plan.id}
                                className={`pricing-card glass-card ${isCurrent ? 'pricing-current' : ''} ${plan.tier === 'pro' ? 'pricing-featured' : ''}`}
                                style={{ '--plan-color': config.color }}
                            >
                                {config.badge && <span className="pricing-badge">{config.badge}</span>}
                                <div className="pricing-card-icon">{config.icon}</div>
                                <h3 className="pricing-card-name">{plan.name}</h3>
                                <div className="pricing-card-price">
                                    <span className="price-currency">$</span>
                                    <span className="price-amount">{plan.price_monthly}</span>
                                    <span className="price-period">/mo</span>
                                </div>
                                <p className="pricing-card-desc">{plan.description}</p>
                                <ul className="pricing-features">
                                    {plan.features.map((feat, i) => (
                                        <li key={i}>
                                            <span className="feature-check">✓</span>
                                            {feat}
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    className={`pricing-select ${isCurrent ? 'pricing-selected' : ''}`}
                                    onClick={() => !isCurrent && handleSelect(plan)}
                                    disabled={isCurrent || selecting === plan.id}
                                >
                                    {selecting === plan.id
                                        ? 'Selecting...'
                                        : isCurrent
                                            ? '✓ Current Plan'
                                            : `Choose ${plan.name}`}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
