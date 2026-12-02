import { test, expect } from '@playwright/test';

test.describe('Contact Us Page - Negative / Validation Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // ── Empty form submission ──────────────────────────────────────────────────

  test('should show all four error messages when form is submitted empty', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('subject-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toBeVisible();
  });

  test('should not submit and not show success banner when form is empty', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('success-message')).not.toBeVisible();
    await expect(page.getByTestId('contact-form')).toBeVisible();
  });

  // ── Name field validation ──────────────────────────────────────────────────

  test('should show error when name is empty', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('name-error')).toContainText('Name is required');
  });

  test('should show error when name is only whitespace', async ({ page }) => {
    await page.getByTestId('name-input').fill('   ');
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('name-error')).toContainText('Name is required');
  });

  test('should show error when name is only 1 character', async ({ page }) => {
    await page.getByTestId('name-input').fill('A');
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('name-error')).toContainText('at least 2 characters');
  });

  // ── Email field validation ─────────────────────────────────────────────────

  test('should show error when email is empty', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
  });

  test('should show error for email without @ symbol', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('invalidemail.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('valid email address');
  });

  test('should show error for email without domain', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('user@');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
  });

  test('should show error for email without TLD', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('user@domain');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
  });

  test('should show error when email is only whitespace', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('   ');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
  });

  // ── Subject field validation ───────────────────────────────────────────────

  test('should show error when no subject is selected', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('message-textarea').fill('A valid message body for testing.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('subject-error')).toBeVisible();
    await expect(page.getByTestId('subject-error')).toContainText('Please select a subject');
  });

  // ── Message field validation ───────────────────────────────────────────────

  test('should show error when message is empty', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toContainText('Message is required');
  });

  test('should show error when message is fewer than 10 characters', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('Short');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toContainText('at least 10 characters');
  });

  test('should show error when message is only whitespace', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('          ');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('message-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toContainText('Message is required');
  });

  // ── aria-invalid attribute ─────────────────────────────────────────────────

  test('should set aria-invalid on all fields after empty form submission', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('email-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('subject-select')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('message-textarea')).toHaveAttribute('aria-invalid', 'true');
  });

  // ── Duplicate rapid submissions ────────────────────────────────────────────

  test('should disable submit button during submission to prevent duplicate sends', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('Testing rapid double-click protection.');

    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('submit-button')).toBeDisabled();
  });

  test('should disable all form inputs during submission', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('subject-select').selectOption('general');
    await page.getByTestId('message-textarea').fill('Testing input disabled state during submission.');

    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-input')).toBeDisabled();
    await expect(page.getByTestId('email-input')).toBeDisabled();
    await expect(page.getByTestId('subject-select')).toBeDisabled();
    await expect(page.getByTestId('message-textarea')).toBeDisabled();
  });
});
