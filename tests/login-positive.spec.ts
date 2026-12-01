import { test, expect } from '@playwright/test';

test.describe('Login Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login page with all required elements', async ({ page }) => {
    // Verify page title and header
    await expect(page.locator('h1')).toContainText('Welcome Back');
    await expect(page.locator('text=Please sign in to your account')).toBeVisible();

    // Verify form elements
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('password-input')).toBeVisible();
    await expect(page.getByTestId('remember-me-checkbox')).toBeVisible();
    await expect(page.getByTestId('forgot-password-link')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeVisible();
    await expect(page.getByTestId('password-toggle')).toBeVisible();
  });

  test('should successfully submit login form with valid credentials', async ({ page }) => {
    // Fill in the form
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('ValidPassword123');
    
    // Submit the form
    await page.getByTestId('login-button').click();

    // Wait for loading state
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
    await expect(page.locator('.spinner')).toBeVisible();

    // Wait for success message
    await expect(page.getByTestId('success-banner')).toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('success-banner')).toContainText('Login successful');
  });

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.getByTestId('password-input');
    const toggleButton = page.getByTestId('password-toggle');

    // Initially password should be hidden
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Click toggle to show password
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    // Click toggle to hide password again
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should check remember me checkbox', async ({ page }) => {
    const rememberMeCheckbox = page.getByTestId('remember-me-checkbox');

    // Initially unchecked
    await expect(rememberMeCheckbox).not.toBeChecked();

    // Click to check
    await rememberMeCheckbox.check();
    await expect(rememberMeCheckbox).toBeChecked();

    // Click to uncheck
    await rememberMeCheckbox.uncheck();
    await expect(rememberMeCheckbox).not.toBeChecked();
  });

  test('should navigate to forgot password', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());
    await page.getByTestId('forgot-password-link').click();
    // Note: In real implementation, this would navigate to forgot password page
  });

  test('should navigate to sign up', async ({ page }) => {
    await expect(page.getByTestId('signup-link')).toBeVisible();
    await expect(page.getByTestId('signup-link')).toHaveAttribute('href', '/signup');
  });

  test('should clear field error when user starts typing', async ({ page }) => {
    // Submit empty form to trigger errors
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('email-error')).toBeVisible();

    // Start typing in email field
    await page.getByTestId('email-input').fill('a');
    
    // Error should be cleared
    await expect(page.getByTestId('email-error')).not.toBeVisible();
  });
});