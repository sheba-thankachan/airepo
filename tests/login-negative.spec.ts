import { test, expect } from '@playwright/test';

test.describe('Login Page - Negative Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show error when email is empty', async ({ page }) => {
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
    
    // Form should not submit
    await expect(page.getByTestId('success-banner')).not.toBeVisible();
  });

  test('should show error when password is empty', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('password-error')).toBeVisible();
    await expect(page.getByTestId('password-error')).toContainText('Password is required');
    
    // Form should not submit
    await expect(page.getByTestId('success-banner')).not.toBeVisible();
  });

  test('should show errors when both fields are empty', async ({ page }) => {
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
    
    await expect(page.getByTestId('password-error')).toBeVisible();
    await expect(page.getByTestId('password-error')).toContainText('Password is required');
    
    // Form should not submit
    await expect(page.getByTestId('success-banner')).not.toBeVisible();
  });

  test('should show error for invalid email format - missing @', async ({ page }) => {
    await page.getByTestId('email-input').fill('invalidemail.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for invalid email format - missing domain', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for invalid email format - missing username', async ({ page }) => {
    await page.getByTestId('email-input').fill('@example.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for email with spaces', async ({ page }) => {
    await page.getByTestId('email-input').fill('user @example.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should not submit when only whitespace in email', async ({ page }) => {
    await page.getByTestId('email-input').fill('   ');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
  });

  test('should not submit when only whitespace in password', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('   ');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('password-error')).toBeVisible();
    await expect(page.getByTestId('password-error')).toContainText('Password is required');
  });

  test('should disable form inputs during submission', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('password123');
    
    // Start submission
    await page.getByTestId('login-button').click();

    // Check that inputs are disabled
    await expect(page.getByTestId('email-input')).toBeDisabled();
    await expect(page.getByTestId('password-input')).toBeDisabled();
    await expect(page.getByTestId('remember-me-checkbox')).toBeDisabled();
    await expect(page.getByTestId('login-button')).toBeDisabled();
    await expect(page.getByTestId('password-toggle')).toBeDisabled();
  });

  test('should show appropriate ARIA attributes for errors', async ({ page }) => {
    await page.getByTestId('login-button').click();

    // Email input should have aria-invalid and aria-describedby
    const emailInput = page.getByTestId('email-input');
    await expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    await expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');

    // Password input should have aria-invalid and aria-describedby
    const passwordInput = page.getByTestId('password-input');
    await expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    await expect(passwordInput).toHaveAttribute('aria-describedby', 'password-error');
  });
});