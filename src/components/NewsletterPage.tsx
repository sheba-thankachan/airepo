import React, { useState, FormEvent, ChangeEvent } from 'react';
import './NewsletterPage.css';

interface FormData {
  email: string;
}

interface FormErrors {
  email?: string;
}

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

const NewsletterPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({ email: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  // Email validation using RFC 5322 simplified regex (consistent with LoginPage convention)
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear field error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitState('loading');

    try {
      // **INTEGRATION POINT**: Replace with actual newsletter API call
      // Example: await fetch('/api/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email: formData.email }) })
      await new Promise(resolve => setTimeout(resolve, 1200));

      console.log('Newsletter subscription:', { email: formData.email });
      setSubmitState('success');
      setFormData({ email: '' });
    } catch (error) {
      setSubmitState('error');
      console.error('Subscription error:', error);
    }
  };

  const handleTryAgain = () => {
    setSubmitState('idle');
    setErrors({});
  };

  return (
    <div className="newsletter-container" data-testid="newsletter-container">
      <div className="newsletter-card">
        {/* Decorative top accent */}
        <div className="card-accent" aria-hidden="true"></div>

        <div className="newsletter-header">
          <div className="icon-wrapper" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <h1 data-testid="newsletter-heading">Stay Updated!</h1>
          <p className="newsletter-description" data-testid="newsletter-description">
            Join thousands of readers and get the latest news, insights, and updates
            delivered straight to your inbox. No spam, ever.
          </p>
        </div>

        {submitState === 'success' ? (
          <div className="success-state" data-testid="success-state" role="alert">
            <div className="success-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 data-testid="success-heading">You're subscribed!</h2>
            <p data-testid="success-message">Thank you for subscribing! Check your inbox for a confirmation email.</p>
            <button
              type="button"
              className="try-again-button"
              onClick={handleTryAgain}
              data-testid="subscribe-again-button"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="newsletter-form" noValidate data-testid="newsletter-form">
            {submitState === 'error' && (
              <div className="error-banner" data-testid="error-banner" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Something went wrong. Please try again.
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-input${errors.email ? ' input-error' : ''}`}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  disabled={submitState === 'loading'}
                  data-testid="email-input"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
              </div>
              {errors.email && (
                <span
                  className="error-message"
                  id="email-error"
                  data-testid="email-error"
                  role="alert"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {errors.email}
                </span>
              )}
            </div>

            <button
              type="submit"
              className={`subscribe-button${submitState === 'loading' ? ' loading' : ''}`}
              disabled={submitState === 'loading'}
              data-testid="subscribe-button"
              aria-busy={submitState === 'loading'}
            >
              {submitState === 'loading' ? (
                <>
                  <span className="spinner" aria-hidden="true"></span>
                  Subscribing...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  Subscribe
                </>
              )}
            </button>

            <p className="privacy-note" data-testid="privacy-note">
              🔒 We respect your privacy. Unsubscribe at any time.
            </p>
          </form>
        )}

        <div className="newsletter-footer">
          <div className="subscriber-count" data-testid="subscriber-count">
            <span className="count-badge">10,000+</span>
            <span>subscribers already joined</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsletterPage;
