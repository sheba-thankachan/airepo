import React, { useState, FormEvent, ChangeEvent } from 'react';
import './FeedbackPage.css';

interface FormData {
  name: string;
  email: string;
  rating: number | null;
  feedback: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  rating?: string;
  feedback?: string;
}

type SubmissionState = 'idle' | 'submitting' | 'success';

const FeedbackPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    rating: null,
    feedback: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submissionState, setSubmissionState] = useState<SubmissionState>('idle');
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  // Email validation using RFC 5322 simplified regex (consistent with LoginPage)
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.rating === null) {
      newErrors.rating = 'Please select a rating';
    }

    if (!formData.feedback.trim()) {
      newErrors.feedback = 'Feedback is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear per-field error as soon as user starts correcting it
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleRatingSelect = (star: number) => {
    setFormData(prev => ({ ...prev, rating: star }));
    if (errors.rating) {
      setErrors(prev => ({ ...prev, rating: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmissionState('submitting');

    // **INTEGRATION POINT**: Replace mock delay with real API call
    // Example: await fetch('/api/feedback', { method: 'POST', body: JSON.stringify(formData) })
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('Feedback submitted:', {
      name: formData.name,
      email: formData.email,
      rating: formData.rating,
    });

    setSubmissionState('success');
  };

  const handleReset = () => {
    setFormData({ name: '', email: '', rating: null, feedback: '' });
    setErrors({});
    setSubmissionState('idle');
    setHoveredStar(null);
  };

  if (submissionState === 'success') {
    return (
      <div className="feedback-container" data-testid="feedback-container">
        <div className="feedback-card">
          <div className="success-message" data-testid="success-message" role="alert">
            <div className="success-icon" aria-hidden="true">&#10003;</div>
            <h2>Thank You for Your Feedback!</h2>
            <p>Your feedback has been submitted successfully. We appreciate your time!</p>
            <button
              className="feedback-button submit-another-button"
              onClick={handleReset}
              data-testid="submit-another-button"
            >
              Submit Another Response
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-container" data-testid="feedback-container">
      <div className="feedback-card">
        <div className="feedback-header">
          <h1>Share Your Feedback</h1>
          <p>We value your opinion &mdash; let us know how we&apos;re doing!</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="feedback-form"
          noValidate
          data-testid="feedback-form"
        >
          {/* Name field */}
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Full Name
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
              disabled={submissionState === 'submitting'}
              data-testid="name-input"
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

          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input${errors.email ? ' input-error' : ''}`}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={submissionState === 'submitting'}
              data-testid="email-input"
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

          {/* Star Rating */}
          <div className="form-group">
            <label className="form-label">Rating</label>
            <div
              className="star-rating"
              data-testid="star-rating"
              role="group"
              aria-label="Rating selection"
              aria-describedby={errors.rating ? 'rating-error' : undefined}
            >
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  className={`star-button${
                    (hoveredStar !== null
                      ? star <= hoveredStar
                      : star <= (formData.rating ?? 0))
                      ? ' star-active'
                      : ''
                  }`}
                  onClick={() => handleRatingSelect(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(null)}
                  disabled={submissionState === 'submitting'}
                  aria-label={`Rate ${star} out of 5 stars`}
                  data-testid={`star-${star}`}
                  aria-pressed={formData.rating === star}
                >
                  &#9733;
                </button>
              ))}
              {formData.rating !== null && (
                <span className="rating-label" data-testid="rating-label">
                  {formData.rating} out of 5 stars
                </span>
              )}
            </div>
            {errors.rating && (
              <span
                className="error-message"
                id="rating-error"
                data-testid="rating-error"
                role="alert"
              >
                {errors.rating}
              </span>
            )}
          </div>

          {/* Feedback text area */}
          <div className="form-group">
            <label htmlFor="feedback" className="form-label">
              Your Feedback
            </label>
            <textarea
              id="feedback"
              name="feedback"
              value={formData.feedback}
              onChange={handleInputChange}
              className={`form-input form-textarea${errors.feedback ? ' input-error' : ''}`}
              placeholder="Tell us about your experience..."
              rows={5}
              disabled={submissionState === 'submitting'}
              data-testid="feedback-textarea"
              aria-invalid={!!errors.feedback}
              aria-describedby={errors.feedback ? 'feedback-error' : undefined}
            />
            {errors.feedback && (
              <span
                className="error-message"
                id="feedback-error"
                data-testid="feedback-error"
                role="alert"
              >
                {errors.feedback}
              </span>
            )}
          </div>

          <button
            type="submit"
            className={`feedback-button${submissionState === 'submitting' ? ' loading' : ''}`}
            disabled={submissionState === 'submitting'}
            data-testid="submit-button"
            aria-busy={submissionState === 'submitting'}
          >
            {submissionState === 'submitting' ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                Submitting...
              </>
            ) : (
              'Submit Feedback'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackPage;
