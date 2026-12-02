import React, { useState, FormEvent, ChangeEvent } from 'react';
import './ContactPage.css';

// ── Types ──────────────────────────────────────────────────────────────────────

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

const SUBJECT_OPTIONS = [
  { value: '', label: 'Select a subject' },
  { value: 'general', label: 'General Enquiry' },
  { value: 'support', label: 'Support' },
  { value: 'feedback', label: 'Feedback' },
];

// ── Component ──────────────────────────────────────────────────────────────────

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  // ── Validation helpers ───────────────────────────────────────────────────────

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject) {
      newErrors.subject = 'Please select a subject';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Event handlers ───────────────────────────────────────────────────────────

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear the error for this field as soon as the user starts editing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitState('submitting');

    try {
      // **INTEGRATION POINT**: Replace the mock delay below with a real API call.
      // Example:
      //   await fetch('/api/contact', {
      //     method: 'POST',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify(formData),
      //   });
      await new Promise(resolve => setTimeout(resolve, 1500));

      console.log('Contact form submitted:', formData);

      setSubmitState('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch (error) {
      setSubmitState('error');
      console.error('Contact form submission error:', error);
    }
  };

  const handleReset = () => {
    setSubmitState('idle');
    setFormData({ name: '', email: '', subject: '', message: '' });
    setErrors({});
  };

  const isDisabled = submitState === 'submitting';

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="contact-container" data-testid="contact-container">
      <div className="contact-card">
        {/* ── Header ── */}
        <div className="contact-header">
          <div className="contact-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.025 1.19 2 2 0 012 .025h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
            </svg>
          </div>
          <h1 className="contact-title">Get in Touch</h1>
          <p className="contact-subtitle">We'd love to hear from you. Send us a message!</p>
        </div>

        {/* ── Success banner ── */}
        {submitState === 'success' && (
          <div
            className="alert alert-success"
            data-testid="success-message"
            role="alert"
            aria-live="polite"
          >
            <span className="alert-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Message sent successfully!</strong>
              <p>Thank you for reaching out. We'll get back to you shortly.</p>
            </div>
            <button
              className="alert-dismiss"
              onClick={handleReset}
              aria-label="Dismiss success message"
              data-testid="dismiss-success"
            >
              ×
            </button>
          </div>
        )}

        {/* ── Error banner ── */}
        {submitState === 'error' && (
          <div
            className="alert alert-error"
            data-testid="error-banner"
            role="alert"
            aria-live="assertive"
          >
            <span className="alert-icon" aria-hidden="true">✕</span>
            <div>
              <strong>Something went wrong.</strong>
              <p>Unable to send your message. Please try again later.</p>
            </div>
            <button
              className="alert-dismiss"
              onClick={() => setSubmitState('idle')}
              aria-label="Dismiss error message"
              data-testid="dismiss-error"
            >
              ×
            </button>
          </div>
        )}

        {/* ── Form ── */}
        {submitState !== 'success' && (
          <form
            onSubmit={handleSubmit}
            className="contact-form"
            noValidate
            data-testid="contact-form"
          >
            {/* Name */}
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`form-input${errors.name ? ' input-error' : ''}`}
                placeholder="Enter your full name"
                autoComplete="name"
                disabled={isDisabled}
                data-testid="name-input"
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <span
                  className="error-message"
                  id="name-error"
                  data-testid="name-error"
                  role="alert"
                >
                  {errors.name}
                </span>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`form-input${errors.email ? ' input-error' : ''}`}
                placeholder="Enter your email address"
                autoComplete="email"
                disabled={isDisabled}
                data-testid="email-input"
                aria-required="true"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <span
                  className="error-message"
                  id="email-error"
                  data-testid="email-error"
                  role="alert"
                >
                  {errors.email}
                </span>
              )}
            </div>

            {/* Subject */}
            <div className="form-group">
              <label htmlFor="subject" className="form-label">
                Subject <span className="required" aria-hidden="true">*</span>
              </label>
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className={`form-input form-select${errors.subject ? ' input-error' : ''}`}
                disabled={isDisabled}
                data-testid="subject-select"
                aria-required="true"
                aria-invalid={!!errors.subject}
                aria-describedby={errors.subject ? 'subject-error' : undefined}
              >
                {SUBJECT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.subject && (
                <span
                  className="error-message"
                  id="subject-error"
                  data-testid="subject-error"
                  role="alert"
                >
                  {errors.subject}
                </span>
              )}
            </div>

            {/* Message */}
            <div className="form-group">
              <label htmlFor="message" className="form-label">
                Message <span className="required" aria-hidden="true">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                className={`form-input form-textarea${errors.message ? ' input-error' : ''}`}
                placeholder="Write your message here..."
                rows={5}
                disabled={isDisabled}
                data-testid="message-textarea"
                aria-required="true"
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'message-error' : undefined}
              />
              {errors.message && (
                <span
                  className="error-message"
                  id="message-error"
                  data-testid="message-error"
                  role="alert"
                >
                  {errors.message}
                </span>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className={`contact-button${submitState === 'submitting' ? ' loading' : ''}`}
              disabled={isDisabled}
              data-testid="submit-button"
              aria-busy={submitState === 'submitting'}
            >
              {submitState === 'submitting' ? (
                <>
                  <span className="spinner" aria-hidden="true"></span>
                  Sending...
                </>
              ) : (
                <>
                  <span aria-hidden="true">✉</span>
                  Send Message
                </>
              )}
            </button>
          </form>
        )}

        {/* ── Send another message link (shown after success) ── */}
        {submitState === 'success' && (
          <div className="contact-footer">
            <button
              className="send-another-btn"
              onClick={handleReset}
              data-testid="send-another-btn"
            >
              Send another message
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactPage;
