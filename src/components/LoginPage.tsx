import React, { useState, FormEvent, ChangeEvent } from 'react';
import '../styles/LoginPage.css';

interface FormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [showPassword, setShowPassword] = useState(false);

  // Email validation using RFC 5322 simplified regex
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear error for this field when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Clear previous general error
    setErrors(prev => ({ ...prev, general: undefined }));

    if (!validateForm()) {
      return;
    }

    setLoadingState('loading');

    try {
      // **INTEGRATION POINT**: Replace this mock implementation with actual backend API call
      // Example: await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: formData.email, password: formData.password }) })
      
      // Mock authentication delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock authentication logic - this should be replaced with real backend integration
      // For demonstration: accepting any email/password combination
      console.log('Login attempt:', { 
        email: formData.email, 
        rememberMe: formData.rememberMe 
      });

      setLoadingState('success');
      
      // Store remember me preference if needed
      if (formData.rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      }

      // Redirect or perform post-login action here
      setTimeout(() => {
        alert('Login successful! (This is a mock - integrate with your backend)');
      }, 500);

    } catch (error) {
      setLoadingState('error');
      setErrors({ general: 'An error occurred during login. Please try again.' });
      console.error('Login error:', error);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    // **INTEGRATION POINT**: Navigate to forgot password page
    alert('Forgot password functionality - integrate with your routing system');
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  return (
    <div className="login-container" data-testid="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Welcome Back</h1>
          <p>Please sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {errors.general && (
            <div className="error-banner" data-testid="error-banner" role="alert">
              {errors.general}
            </div>
          )}

          {loadingState === 'success' && (
            <div className="success-banner" data-testid="success-banner" role="alert">
              Login successful! Redirecting...
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={errors.email ? 'input-error' : ''}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={loadingState === 'loading'}
              data-testid="email-input"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <span className="error-message" id="email-error" data-testid="email-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={errors.password ? 'input-error' : ''}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={loadingState === 'loading'}
                data-testid="password-input"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                data-testid="password-toggle"
                disabled={loadingState === 'loading'}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                    <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <span className="error-message" id="password-error" data-testid="password-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <div className="form-options">
            <div className="remember-me">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                disabled={loadingState === 'loading'}
                data-testid="remember-me-checkbox"
              />
              <label htmlFor="rememberMe">Remember me</label>
            </div>
            <a 
              href="/forgot-password" 
              className="forgot-password-link"
              onClick={handleForgotPassword}
              data-testid="forgot-password-link"
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className={`login-button ${loadingState === 'loading' ? 'loading' : ''}`}
            disabled={loadingState === 'loading'}
            data-testid="login-button"
            aria-busy={loadingState === 'loading'}
          >
            {loadingState === 'loading' ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account? <a href="/signup" data-testid="signup-link">Sign up</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;