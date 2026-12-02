# Newsletter Subscription Page

A responsive, accessible Newsletter Subscription page built with **React + TypeScript + Vite**, styled with vanilla CSS following the existing project conventions.

## Features

- **Heading**: "Stay Updated!"
- Inviting description encouraging users to subscribe
- Email input with an inline icon
- Subscribe button with loading spinner
- **Email validation**: RFC 5322 simplified regex (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`)
- **Success message** displayed after successful subscription
- **Error message** for invalid / empty email addresses
- **Empty-form prevention** — form will not submit without a valid email
- Clean, modern dark-gradient design with an accent top-border
- Fully **mobile-responsive** (tested at 320 px, 375 px, 540 px, 1440 px)
- ARIA attributes (`aria-invalid`, `aria-describedby`, `role="alert"`) for accessibility
- `data-testid` attributes on every interactive element for reliable Playwright targeting

## Project Structure

```
airepo/
├── index.html
├── package.json
├── playwright.config.ts
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── src/
│   ├── main.tsx                          # App entry point
│   ├── styles/
│   │   └── global.css                    # Global reset + body background
│   └── components/
│       ├── NewsletterPage.tsx             # Main component
│       └── NewsletterPage.css            # Component-scoped styles
└── tests/
    ├── newsletter-positive.spec.ts       # Positive test scenarios
    ├── newsletter-negative.spec.ts       # Negative test scenarios
    └── newsletter-edge-cases.spec.ts     # Edge-case test scenarios
```

## Getting Started

```bash
npm install
npm run dev          # starts Vite dev server on http://localhost:3000
```

## Running Playwright Tests

```bash
npm run test                # run all tests headlessly
npm run test:ui             # open Playwright UI mode
npm run test:report         # view the HTML report
```

## Integration Notes

The Subscribe button currently uses a **mock 1.2 s delay**. Replace the `await new Promise(...)` block inside `handleSubmit` with your real API call:

```ts
// Example:
await fetch('/api/newsletter/subscribe', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: formData.email }),
});
```
