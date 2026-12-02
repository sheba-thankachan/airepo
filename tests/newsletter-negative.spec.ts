import { test, expect } from '@playwright/test';

test.describe('Newsletter Page - Negative Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show error when email is empty and form is submitted', async ({ page }) => {
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email address is required');

    // Success state must NOT appear
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should show error for invalid email — missing @', async ({ page }) => {
    await page.getByTestId('email-input').fill('invalidemail.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should show error for invalid email — missing domain', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should show error for invalid email — missing username', async ({ page }) => {
    await page.getByTestId('email-input').fill('@example.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should show error for email with spaces', async ({ page }) => {
    await page.getByTestId('email-input').fill('user @example.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should show required error when only whitespace is entered', async ({ page }) => {
    await page.getByTestId('email-input').fill('   ');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email address is required');
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should disable input and button during form submission', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-input')).toBeDisabled();
    await expect(page.getByTestId('subscribe-button')).toBeDisabled();
  });

  test('should set aria-invalid on input when email is invalid', async ({ page }) => {
    await page.getByTestId('subscribe-button').click();

    const emailInput = page.getByTestId('email-input');
    await expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    await expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');
  });

  test('should not show success state on invalid submission', async ({ page }) => {
    await page.getByTestId('email-input').fill('notanemail');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });
});
