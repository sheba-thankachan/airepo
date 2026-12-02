import { test, expect } from '@playwright/test';

test.describe('Contact Us Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // ── Page load ──────────────────────────────────────────────────────────────

  test('should display the page with all required elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Get in Touch');
    await expect(page.locator('text=We\'d love to hear from you')).toBeVisible();

    await expect(page.getByTestId('name-input')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subject-select')).toBeVisible();
    await expect(page.getByTestId('message-textarea')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should display submit button with correct initial label', async ({ page }) => {
    await expect(page.getByTestId('submit-button')).toContainText('Send Message');
  });

  test('should render all three subject dropdown options', async ({ page }) => {
    const select = page.getByTestId('subject-select');
    await expect(select.locator('option[value="general"]')).toHaveText('General Enquiry');
    await expect(select.locator('option[value="support"]')).toHaveText('Support');
    await expect(select.locator('option[value="feedback"]')).toHaveText('Feedback');
  });

  // ── Successful form submission ─────────────────────────────────────────────

  test('should successfully submit the form with all valid inputs', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane.doe@example.com');
    await page.getByTestId('subject-select').selectOption('support');
    await page.getByTestId('message-textarea').fill('I need help with my account settings please.');

    await page.getByTestId('submit-button').click();

    // Loading state
    await expect(page.getByTestId('submit-button')).toContainText('Sending...');
    await expect(page.locator('.spinner')).toBeVisible();

    // Success message
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('success-message')).toContainText('Message sent successfully');
    await expect(page.getByTestId('success-message')).toContainText('Thank you for reaching out');
  });

  test('should hide the form and show success state after submission', async ({ page }) => {
    await page.getByTestId('name-input').fill('John Smith');
    await page.getByTestId('email-input').fill('john@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('This is a general enquiry message.');

    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });

    // Form should no longer be visible
    await expect(page.getByTestId('contact-form')).not.toBeVisible();

    // "Send another" button should appear
    await expect(page.getByTestId('send-another-btn')).toBeVisible();
  });

  test('should clear fields and return to form when "Send another message" is clicked', async ({ page }) => {
    await page.getByTestId('name-input').fill('Alice');
    await page.getByTestId('email-input').fill('alice@example.com');
    await page.getByTestId('subject-select').selectOption('feedback');
    await page.getByTestId('message-textarea').fill('Great service, keep it up!');

    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });

    await page.getByTestId('send-another-btn').click();

    // Form should be visible again with cleared fields
    await expect(page.getByTestId('contact-form')).toBeVisible();
    await expect(page.getByTestId('name-input')).toHaveValue('');
    await expect(page.getByTestId('email-input')).toHaveValue('');
    await expect(page.getByTestId('message-textarea')).toHaveValue('');
  });

  test('should dismiss success message via the dismiss button', async ({ page }) => {
    await page.getByTestId('name-input').fill('Bob');
    await page.getByTestId('email-input').fill('bob@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('Just a quick message for testing purposes.');

    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 5000 });

    await page.getByTestId('dismiss-success').click();
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  // ── Field-level clearance of errors ───────────────────────────────────────

  test('should clear name error when user starts typing', async ({ page }) => {
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('name-error')).toBeVisible();

    await page.getByTestId('name-input').fill('A');
    await expect(page.getByTestId('name-error')).not.toBeVisible();
  });

  test('should clear email error when user starts typing', async ({ page }) => {
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('email-error')).toBeVisible();

    await page.getByTestId('email-input').fill('t');
    await expect(page.getByTestId('email-error')).not.toBeVisible();
  });

  test('should clear message error when user starts typing', async ({ page }) => {
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('message-error')).toBeVisible();

    await page.getByTestId('message-textarea').fill('H');
    await expect(page.getByTestId('message-error')).not.toBeVisible();
  });

  // ── Subject dropdown interaction ───────────────────────────────────────────

  test('should select "General Enquiry" from the subject dropdown', async ({ page }) => {
    await page.getByTestId('subject-select').selectOption('general');
    await expect(page.getByTestId('subject-select')).toHaveValue('general');
  });

  test('should select "Support" from the subject dropdown', async ({ page }) => {
    await page.getByTestId('subject-select').selectOption('support');
    await expect(page.getByTestId('subject-select')).toHaveValue('support');
  });

  test('should select "Feedback" from the subject dropdown', async ({ page }) => {
    await page.getByTestId('subject-select').selectOption('feedback');
    await expect(page.getByTestId('subject-select')).toHaveValue('feedback');
  });
});
