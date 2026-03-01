import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlans, getCurrentPlan, isAuthenticated } from '../api';
import './PricingPage.css';

export default function PricingPage({ currentPlanTier, onPlanSelected, onAuthRequired }) {
    const [plans, setPlans] = useState([]);
    const [userPlan, setUserPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [plansData, userPlanData] = await Promise.all([
                    getPlans(),
                    isAuthenticated() ? getCurrentPlan().catch(() => null) : Promise.resolve(null)
                ]);
                setPlans(Array.isArray(plansData) ? plansData : []);
                setUserPlan(userPlanData);
            } catch (err) {
                console.error("Error fetching pricing data", err);
                setPlans([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSelect = (plan) => {
        if (!isAuthenticated()) {
            onAuthRequired?.();
            return;
        }
        navigate('/payment', { state: { plan } });
    };

    const tierConfig = {
        free: { icon: '🌱', color: '#10b981', badge: '' },
        pro: { icon: '⚡', color: '#a855f7', badge: 'POPULAR' },
        enterprise: { icon: '🏢', color: '#06b6d4', badge: 'BEST VALUE' },
    };

    if (loading) {
        return (
            <div className="pricing-page">
                <div className="pricing-page-loading">
                    <div className="loader-orb-container">
                        <div className="loader-orb" />
                        <div className="loader-orb" />
                        <div className="loader-orb" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="pricing-page animate-fade-in-up">
            <div className="pricing-page-header">
                <div className="pricing-page-badge">💳 Plans & Pricing</div>
                <h1 className="pricing-page-title">Choose Your Plan</h1>
                <p className="pricing-page-subtitle">Unlock the full power of prompt engineering. All plans include core features.</p>
            </div>

            <div className="pricing-page-grid">
                {plans.map((plan) => {
                    const config = tierConfig[plan.tier] || tierConfig.free;
                    const isCurrent = currentPlanTier === plan.tier;
                    const isPending = userPlan && userPlan.plan?.tier === plan.tier && userPlan.status === 'pending';

                    return (
                        <div
                            key={plan.id}
                            className={`pp-card glass-card ${isCurrent ? 'pp-current' : ''} ${plan.tier === 'pro' ? 'pp-featured' : ''}`}
                            style={{ '--plan-color': config.color }}
                        >
                            {config.badge && <span className="pp-badge">{config.badge}</span>}
                            <div className="pp-icon">{config.icon}</div>
                            <h3 className="pp-name">{plan.name}</h3>
                            <div className="pp-price">
                                <span className="pp-currency">₹</span>
                                <span className="pp-amount">{plan.price_monthly}</span>
                                <span className="pp-period">/mo</span>
                            </div>
                            <p className="pp-desc">{plan.description}</p>
                            <ul className="pp-features">
                                {plan.features.map((feat, i) => (
                                    <li key={i}>
                                        <span className="pp-check">✓</span>
                                        {feat}
                                    </li>
                                ))}
                            </ul>
                            <button
                                className={`pp-select ${isCurrent || isPending ? 'pp-selected' : ''}`}
                                onClick={() => !isCurrent && !isPending && handleSelect(plan)}
                                disabled={isCurrent || isPending}
                            >
                                {isPending ? '⏳ Pending Approval' : isCurrent ? '✓ Current Plan' : `Choose ${plan.name}`}
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className="pricing-page-footer">
                <button className="pricing-back-btn" onClick={() => navigate('/')}>
                    ← Back to Builder
                </button>
            </div>
        </div>
    );
}
