import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="privacy-page animate-fade-in">
      <div className="privacy-container glass-card">
        <div className="privacy-header">
          <div className="privacy-badge">Legal</div>
          <h1 className="privacy-title">Privacy Policy</h1>
          <p className="privacy-subtitle">Last updated: March 1, 2026</p>
        </div>

        <div className="privacy-content">
          <section className="privacy-section">
            <h2>1. Information We Collect</h2>
            <p>
              At PromptIQ, we are committed to protecting your privacy. We collect information you provide directly to us when you create an account, subscribe to a plan, or use our prompt engineering tools. This may include your name, email address, password, and payment information.
            </p>
            <p>
              We also automatically collect certain information about your device and how you interact with our services, such as your IP address, browser type, and usage data.
            </p>
          </section>

          <section className="privacy-section">
            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide, maintain, and improve our services;</li>
              <li>Process your transactions and send you related information;</li>
              <li>Send you technical notices, updates, security alerts, and support messages;</li>
              <li>Respond to your comments, questions, and customer service requests;</li>
              <li>Communicate with you about products, services, offers, and events offered by PromptIQ.</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>3. Information Sharing and Disclosure</h2>
            <p>
              We do not share your personal information with third parties except in the following limited circumstances:
            </p>
            <ul>
              <li>With vendors, consultants, and other service providers who need access to such information to carry out work on our behalf (e.g., payment processors, AI service providers);</li>
              <li>In response to a request for information if we believe disclosure is in accordance with, or required by, any applicable law, regulation, or legal process;</li>
              <li>If we believe your actions are inconsistent with our user agreements or policies, or to protect the rights, property, and safety of PromptIQ or others;</li>
              <li>Between and among PromptIQ and our current and future parents, affiliates, subsidiaries, and other companies under common control and ownership.</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>4. Data Security</h2>
            <p>
              PromptIQ takes reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction. However, no security system is impenetrable and we cannot guarantee the security of our systems 100%.
            </p>
          </section>

          <section className="privacy-section">
            <h2>5. Your Choices</h2>
            <p>
              You may update, correct, or delete your account information at any time by logging into your account or contacting us. Please note that we may retain certain information as required by law or for legitimate business purposes.
            </p>
          </section>

          <section className="privacy-section">
            <h2>6. Changes to this Privacy Policy</h2>
            <p>
              We may change this Privacy Policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy and, in some cases, we may provide you with additional notice (such as adding a statement to our homepage or sending you a notification).
            </p>
          </section>

          <section className="privacy-section">
            <h2>7. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at: <a href="mailto:privacy@promptiq.com">privacy@promptiq.com</a>.
            </p>
          </section>
        </div>

        <div className="privacy-footer">
          <Link to="/" className="back-link">
            <span>&larr;</span> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
