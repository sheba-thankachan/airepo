# Contact Us Page

A responsive **Contact Us** page built with React, TypeScript, and Vite — consistent with the existing project architecture.

## Features

- **Heading**: "Get in Touch" with a decorative phone icon
- **Name** input field with minimum-length validation
- **Email** input field with RFC-simplified format validation
- **Subject** dropdown (`General Enquiry`, `Support`, `Feedback`)
- **Message** textarea with minimum-length validation
- **Submit** button with loading spinner and disabled state during submission
- **Success banner** after submission with dismiss and "Send another message" options
- **Error banner** on network/server failure
- Inline **field-level error messages** (visible immediately after submission attempt)
- Errors are cleared as soon as the user starts editing the relevant field
- Fully **mobile-responsive** (tested at 320 px, 375 px, 768 px, 1920 px)
- **Accessible** — `aria-required`, `aria-invalid`, `aria-describedby`, `role="alert"` throughout

## Project Structure

```
src/
├── components/
│   ├── ContactPage.tsx   # Main page component
│   └── ContactPage.css   # Component-scoped styles
├── styles/
│   └── global.css        # Global reset + body background
└── main.tsx              # React entry point

tests/
├── contact-positive.spec.ts    # Happy-path scenarios
├── contact-negative.spec.ts    # Validation & error scenarios
└── contact-edge-cases.spec.ts  # Boundary values, accessibility, responsive

index.html
package.json
playwright.config.ts
vite.config.ts
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
# → http://localhost:3000

# Run Playwright tests (starts dev server automatically)
npm test

# Open interactive Playwright UI
npm run test:ui

# View HTML test report
npm run test:report
```

## Playwright Test Coverage

| File | Category | Scenarios |
|---|---|---|
| `contact-positive.spec.ts` | Positive | Page load, full valid submission, success banner, dismiss, send-another, field error clearance, all three subject options |
| `contact-negative.spec.ts` | Negative | Empty form, whitespace-only fields, invalid email formats, too-short name/message, subject not selected, aria-invalid, duplicate-submit prevention |
| `contact-edge-cases.spec.ts` | Edge Cases | Long inputs, special characters, HTML injection, Unicode/emoji, exact boundary values (2-char name, 9/10-char message), aria attributes, keyboard tab order, four viewport sizes |

## Integration Notes

The `handleSubmit` function in `ContactPage.tsx` contains a **mock 1.5-second delay** in place of a real API call.  
Replace the `await new Promise(...)` block with your actual backend endpoint:

```ts
await fetch('/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData),
});
```
