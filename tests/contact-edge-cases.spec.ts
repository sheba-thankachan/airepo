import { test, expect } from '@playwright/test';

test.describe('Contact Us Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // ── Long inputs ────────────────────────────────────────────────────────────

  test('should accept a very long name', async ({ page }) => {
    const longName = 'A'.repeat(200);
    await page.getByTestId('name-input').fill(longName);
    await expect(page.getByTestId('name-input')).toHaveValue(longName);
  });

  test('should accept a very long email', async ({ page }) => {
    const longEmail = 'a'.repeat(80) + '@example.com';
    await page.getByTestId('email-input').fill(longEmail);
    await expect(page.getByTestId('email-input')).toHaveValue(longEmail);
  });

  test('should accept a very long message', async ({ page }) => {
    const longMessage = 'This is a test message. '.repeat(100);
    await page.getByTestId('message-textarea').fill(longMessage);
    await expect(page.getByTestId('message-textarea')).toHaveValue(longMessage);
  });

  // ── Special characters ─────────────────────────────────────────────────────

  test('should accept email with plus-addressing', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane+test@example.com');
    await page.getByTestId('subject-select').selectOption('support');
    await page.getByTestId('message-textarea').fill('Testing plus-sign email addressing.');
    await page.getByTestId('submit-button').click();

    // No email error should appear
    await expect(page.getByTestId('email-error')).not.toBeVisible();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });
  });

  test('should accept message containing HTML-like characters', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('<b>Bold</b> & "quoted" message <script>alert(1)</script>');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).not.toBeVisible();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });
  });

  test('should accept message with unicode and emoji', async ({ page }) => {
    await page.getByTestId('name-input').fill('Ögmundur Jónsson');
    await page.getByTestId('email-input').fill('ogmundur@example.is');
    await page.getByTestId('subject-select').selectOption('feedback');
    await page.getByTestId('message-textarea').fill('Great work! 🎉 Þetta er frábært!');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).not.toBeVisible();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });
  });

  // ── Exact boundary values ──────────────────────────────────────────────────

  test('should accept name with exactly 2 characters', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jo');
    await page.getByTestId('email-input').fill('jo@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('Exactly 2-char name test message.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).not.toBeVisible();
  });

  test('should accept message with exactly 10 characters', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('1234567890'); // exactly 10 chars
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).not.toBeVisible();
  });

  test('should reject message with exactly 9 characters', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('123456789'); // exactly 9 chars
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toContainText('at least 10 characters');
  });

  // ── Accessibility attributes ───────────────────────────────────────────────

  test('should set aria-required on all form inputs', async ({ page }) => {
    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-required', 'true');
    await expect(page.getByTestId('email-input')).toHaveAttribute('aria-required', 'true');
    await expect(page.getByTestId('subject-select')).toHaveAttribute('aria-required', 'true');
    await expect(page.getByTestId('message-textarea')).toHaveAttribute('aria-required', 'true');
  });

  test('should set aria-describedby pointing to error id when field has an error', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-describedby', 'name-error');
    await expect(page.getByTestId('email-input')).toHaveAttribute('aria-describedby', 'email-error');
    await expect(page.getByTestId('subject-select')).toHaveAttribute('aria-describedby', 'subject-error');
    await expect(page.getByTestId('message-textarea')).toHaveAttribute('aria-describedby', 'message-error');
  });

  // ── Keyboard navigation ────────────────────────────────────────────────────

  test('should allow tabbing through all form fields in logical order', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('name-input')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('email-input')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('subject-select')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('message-textarea')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('submit-button')).toBeFocused();
  });

  // ── Responsive design ─────────────────────────────────────────────────────

  test('should render correctly on a mobile viewport (375 × 667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await expect(page.getByTestId('contact-container')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Get in Touch');
    await expect(page.getByTestId('name-input')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subject-select')).toBeVisible();
    await expect(page.getByTestId('message-textarea')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should render correctly on a tablet viewport (768 × 1024)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });

    await expect(page.getByTestId('contact-container')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should render correctly on a wide desktop viewport (1920 × 1080)', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    await expect(page.getByTestId('contact-container')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should render correctly on a small mobile viewport (320 × 568)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });

    await expect(page.locator('h1')).toContainText('Get in Touch');
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  // ── Subject dropdown re-selection ─────────────────────────────────────────

  test('should allow changing subject selection before submission', async ({ page }) => {
    await page.getByTestId('subject-select').selectOption('general');
    await expect(page.getByTestId('subject-select')).toHaveValue('general');

    await page.getByTestId('subject-select').selectOption('support');
    await expect(page.getByTestId('subject-select')).toHaveValue('support');

    await page.getByTestId('subject-select').selectOption('feedback');
    await expect(page.getByTestId('subject-select')).toHaveValue('feedback');
  });

  test('should clear subject error once a valid option is chosen', async ({ page }) => {
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('subject-error')).toBeVisible();

    await page.getByTestId('subject-select').selectOption('support');
    await expect(page.getByTestId('subject-error')).not.toBeVisible();
  });
});
