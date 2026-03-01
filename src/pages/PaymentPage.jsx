import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { selectPlan } from '../api';
import './PaymentPage.css';

export default function PaymentPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const plan = location.state?.plan;

    const [duration, setDuration] = useState(1);
    const [paymentRef, setPaymentRef] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!plan || plan.tier === 'free') {
            // Redirect back if no plan or trying to pay for free
            navigate('/pricing');
        }
    }, [plan, navigate]);

    if (!plan) return null;

    const totalPrice = (plan.price_monthly * duration).toFixed(2);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!paymentRef.trim()) {
            setError('Please provide a UPI ID or Transaction Reference.');
            return;
        }

        setSubmitting(true);
        try {
            await selectPlan(plan.id, duration, paymentRef.trim());
            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 4000);
        } catch (err) {
            setError(err.message || 'Payment submission failed. Please try again.');
            setSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="payment-page">
                <div className="payment-success-card glass-card animate-fade-in-up">
                    <div className="success-icon">✅</div>
                    <h2>Payment Submitted!</h2>
                    <p>
                        Your request for a <strong>{duration}-month</strong> subscription to the <strong>{plan.name}</strong> plan is now pending admin approval.
                    </p>
                    <p className="success-hint">We've notified our team. You will receive an email once your plan is activated.</p>
                    <button className="back-home-btn" onClick={() => navigate('/')}>
                        Return to Builder
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="payment-page animate-fade-in-up">
            <div className="payment-container glass-card">
                <button className="back-btn" onClick={() => navigate('/pricing')}>← Back</button>

                <div className="payment-header">
                    <h2>Complete Your Purchase</h2>
                    <p>You are selecting the <strong>{plan.name}</strong> Plan.</p>
                </div>

                <div className="payment-body">
                    {/* Invoice Summary */}
                    <div className="invoice-section">
                        <h3>Order Summary</h3>
                        <div className="invoice-row">
                            <span>Plan:</span>
                            <span>{plan.name} (₹{plan.price_monthly}/mo)</span>
                        </div>

                        <div className="invoice-row duration-selector">
                            <label htmlFor="duration">Subscription Duration:</label>
                            <select
                                id="duration"
                                value={duration}
                                onChange={(e) => setDuration(parseInt(e.target.value))}
                            >
                                <option value={1}>1 Month</option>
                                <option value={3}>3 Months</option>
                                <option value={6}>6 Months</option>
                                <option value={12}>12 Months (1 Year)</option>
                            </select>
                        </div>

                        <div className="invoice-total">
                            <span>Total to Pay:</span>
                            <span className="total-price">₹{totalPrice}</span>
                        </div>
                    </div>

                    {/* Payment Form */}
                    <div className="payment-instructions">
                        <h3>Payment Instructions</h3>
                        <p>Please transfer <strong>₹{totalPrice}</strong> to the following UPI ID or Bank Account:</p>
                        <div className="upi-box">
                            <code>promptbuilder@upi</code>
                        </div>
                        <p className="payment-note">After making the payment, please enter your Transaction Reference Number or UPI ID below so we can verify it.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="payment-form">
                        {error && <div className="payment-error">{error}</div>}

                        <div className="form-group">
                            <label htmlFor="paymentRef">Transaction ID / UPI ID</label>
                            <input
                                id="paymentRef"
                                type="text"
                                placeholder="e.g. 123456789012 or ramesh@ybl"
                                value={paymentRef}
                                onChange={(e) => setPaymentRef(e.target.value)}
                                disabled={submitting}
                                required
                            />
                        </div>

                        <button type="submit" className="submit-payment-btn" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit for Approval'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
