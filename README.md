# AIRepo Login Page

A production-ready, responsive login page built with React, TypeScript, and Vite.

## Features

- ✅ Email and password input fields
- ✅ Email format validation
- ✅ Required field validation
- ✅ Password visibility toggle
- ✅ Remember me checkbox
- ✅ Forgot password link
- ✅ Loading states with spinner
- ✅ Success and error messages
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Accessibility features (ARIA labels, keyboard navigation)
- ✅ Comprehensive test coverage with Playwright

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Testing**: Playwright (E2E automation tests)
- **Styling**: CSS3 with responsive design

## Installation

```bash
# Install dependencies
npm install
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Testing

```bash
# Run all Playwright tests
npm test

# Run tests in UI mode
npm run test:ui

# View test report
npm run test:report
```

## Test Coverage

The test suite includes:

### Positive Scenarios (login-positive.spec.ts)
- Display all required form elements
- Successful login with valid credentials
- Password visibility toggle
- Remember me functionality
- Navigation to forgot password
- Navigation to sign up
- Error clearing on input

### Negative Scenarios (login-negative.spec.ts)
- Empty email validation
- Empty password validation
- Invalid email format validation
- Whitespace-only input handling
- Form disable during submission
- ARIA attributes for accessibility

### Edge Cases (login-edge-cases.spec.ts)
- Very long email/password inputs
- Special characters in email/password
- Unicode characters
- Rapid multiple clicks
- Multiple @ symbols in email
- Enter key submission
- Tab navigation
- Form state preservation
- Mobile/tablet responsiveness
- Copy-paste functionality

## Backend Integration

**IMPORTANT**: This implementation includes UI only. The authentication logic is currently mocked.

To integrate with your backend:

1. Open `src/components/LoginPage.tsx`
2. Find the `handleSubmit` function
3. Replace the mock authentication code (marked with `**INTEGRATION POINT**`) with your actual API call:

```typescript
// Replace this:
await new Promise(resolve => setTimeout(resolve, 1500));

// With your API call:
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    email: formData.email, 
    password: formData.password 
  })
});

if (!response.ok) {
  throw new Error('Authentication failed');
}

const data = await response.json();
// Handle successful login (store token, redirect, etc.)
```

## Project Structure

```
airepo/
├── src/
│   ├── components/
│   │   └── LoginPage.tsx       # Main login component
│   ├── styles/
│   │   ├── global.css          # Global styles
│   │   └── LoginPage.css       # Login page specific styles
│   └── main.tsx                # Application entry point
├── tests/
│   ├── login-positive.spec.ts  # Positive test scenarios
│   ├── login-negative.spec.ts  # Negative test scenarios
│   └── login-edge-cases.spec.ts # Edge case scenarios
├── index.html                   # HTML template
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
└── playwright.config.ts        # Playwright test configuration
```

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari/WebKit (latest)
- Mobile Chrome
- Mobile Safari

## Accessibility

- WCAG 2.1 compliant
- Keyboard navigation support
- ARIA labels and attributes
- Screen reader friendly
- High contrast mode support
- Reduced motion support

## License

MIT