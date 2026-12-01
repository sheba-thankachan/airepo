# Feedback Page

A responsive feedback form built with **React + TypeScript + Vite**, following the same design system as the Login Page in this repository.

## Features

- **Heading**: "Share Your Feedback"
- **Name** input field (required)
- **Email** input field (required, validated against RFC 5322 simplified format)
- **Star Rating** selector (1–5, required) with hover effects and accessible `aria-label` / `aria-pressed` attributes
- **Feedback** textarea (required)
- **Submit Feedback** button with loading spinner during async submission
- **Success message** displayed after successful submission with an option to submit another response
- Per-field inline error messages; errors clear as soon as the user corrects the field
- Full ARIA support: `aria-invalid`, `aria-describedby`, `role="alert"` on error spans
- Mobile-first responsive layout matching the existing gradient + card design system

## Running the app

```bash
npm install
npm run dev        # starts Vite dev server on http://localhost:3000
```

## Running Playwright tests

```bash
npm install
npx playwright install   # first time only
npm test                 # run all tests headlessly
npm run test:ui          # open Playwright UI mode
npm run test:report      # view the HTML report
```

### Test files

| File | Scenarios |
|---|---|
| `tests/feedback-positive.spec.ts` | Successful submission, element visibility, star selection, reset, disable-on-submit, aria-pressed |
| `tests/feedback-negative.spec.ts` | All-empty form, missing name/email/rating/feedback, invalid email formats, whitespace-only inputs, ARIA error attributes |
| `tests/feedback-edge-cases.spec.ts` | Long inputs, special chars, plus-addressing email, min/max star, rating-error clearance, viewport responsiveness (mobile + tablet), form-state preservation, rapid clicks, Unicode, Tab navigation |

## File structure

```
src/
  components/
    FeedbackPage.tsx      # Main component
    FeedbackPage.css      # Component-scoped styles
  styles/
    global.css            # Global reset + body styles
  main.tsx               # React entry point
index.html               # HTML shell
tests/
  feedback-positive.spec.ts
  feedback-negative.spec.ts
  feedback-edge-cases.spec.ts
playwright.config.ts     # Playwright configuration (unchanged)
```

## Integration

The `handleSubmit` function in `FeedbackPage.tsx` contains a marked **INTEGRATION POINT** comment where the mock `setTimeout` delay should be replaced with a real API call, e.g.:

```ts
await fetch('/api/feedback', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData),
});
```
