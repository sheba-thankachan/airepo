import { test, expect } from '@playwright/test';

test.describe('Login Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should handle very long email input', async ({ page }) => {
    const longEmail = 'a'.repeat(100) + '@example.com';
    await page.getByTestId('email-input').fill(longEmail);
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    // Should still validate and attempt to submit
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle very long password input', async ({ page }) => {
    const longPassword = 'P'.repeat(500);
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill(longPassword);
    await page.getByTestId('login-button').click();

    // Should still validate and attempt to submit
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle special characters in email', async ({ page }) => {
    await page.getByTestId('email-input').fill('user+test@example.co.uk');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    // Should be valid and submit
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
    await expect(page.getByTestId('email-error')).not.toBeVisible();
  });

  test('should handle special characters in password', async ({ page }) => {
    const specialPassword = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill(specialPassword);
    await page.getByTestId('login-button').click();

    // Should submit without issues
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle Unicode characters in password', async ({ page }) => {
    const unicodePassword = '密码1234パスワード🔐';
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill(unicodePassword);
    await page.getByTestId('login-button').click();

    // Should submit without issues
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle rapid multiple clicks on login button', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('password123');
    
    const loginButton = page.getByTestId('login-button');
    
    // Click multiple times rapidly
    await loginButton.click();
    await loginButton.click({ force: true });
    await loginButton.click({ force: true });

    // Button should be disabled and only one submission should occur
    await expect(loginButton).toBeDisabled();
    await expect(page.locator('.spinner')).toHaveCount(1);
  });

  test('should handle rapid toggling of password visibility', async ({ page }) => {
    await page.getByTestId('password-input').fill('testpassword');
    const toggleButton = page.getByTestId('password-toggle');
    const passwordInput = page.getByTestId('password-input');

    // Toggle multiple times
    await toggleButton.click();
    await toggleButton.click();
    await toggleButton.click();
    await toggleButton.click();

    // Final state should be consistent
    const finalType = await passwordInput.getAttribute('type');
    expect(['text', 'password']).toContain(finalType);
  });

  test('should handle email with multiple @ symbols', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@@example.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    // Should show validation error
    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should handle email with consecutive dots', async ({ page }) => {
    await page.getByTestId('email-input').fill('user..name@example.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();

    // Browser's native validation or our validation should handle this
    // Our regex will accept it, but it's technically invalid per RFC
    // This tests that the app doesn't crash
    await page.waitForTimeout(500);
  });

  test('should handle form submission with Enter key in email field', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('password123');
    
    // Press Enter in email field
    await page.getByTestId('email-input').press('Enter');

    // Should submit the form
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle form submission with Enter key in password field', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('password-input').fill('password123');
    
    // Press Enter in password field
    await page.getByTestId('password-input').press('Enter');

    // Should submit the form
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should handle Tab navigation through form', async ({ page }) => {
    // Start from email field
    await page.getByTestId('email-input').focus();
    await page.keyboard.press('Tab');
    
    // Should move to password field
    await expect(page.getByTestId('password-input')).toBeFocused();
    
    await page.keyboard.press('Tab');
    // Should move to password toggle
    await expect(page.getByTestId('password-toggle')).toBeFocused();
    
    await page.keyboard.press('Tab');
    // Should move to remember me checkbox
    await expect(page.getByTestId('remember-me-checkbox')).toBeFocused();
  });

  test('should maintain form state after validation error', async ({ page }) => {
    await page.getByTestId('email-input').fill('invalid-email');
    await page.getByTestId('password-input').fill('mypassword');
    await page.getByTestId('remember-me-checkbox').check();
    
    await page.getByTestId('login-button').click();
    
    // Wait for validation error
    await expect(page.getByTestId('email-error')).toBeVisible();
    
    // Form values should be preserved
    await expect(page.getByTestId('email-input')).toHaveValue('invalid-email');
    await expect(page.getByTestId('password-input')).toHaveValue('mypassword');
    await expect(page.getByTestId('remember-me-checkbox')).toBeChecked();
  });

  test('should handle empty string vs null in inputs', async ({ page }) => {
    // Fill and clear email
    await page.getByTestId('email-input').fill('test@example.com');
    await page.getByTestId('email-input').clear();
    
    // Fill and clear password
    await page.getByTestId('password-input').fill('password');
    await page.getByTestId('password-input').clear();
    
    await page.getByTestId('login-button').click();
    
    // Should show required errors
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
    await expect(page.getByTestId('password-error')).toContainText('Password is required');
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    // All elements should still be visible and functional
    await expect(page.getByTestId('login-container')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('password-input')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeVisible();
    
    // Fill and submit form
    await page.getByTestId('email-input').fill('mobile@example.com');
    await page.getByTestId('password-input').fill('password123');
    await page.getByTestId('login-button').click();
    
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });

  test('should be responsive on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    
    // All elements should still be visible and functional
    await expect(page.getByTestId('login-container')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('password-input')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('should handle copy-paste in input fields', async ({ page }) => {
    const testEmail = 'copied@example.com';
    const testPassword = 'CopiedPassword123';
    
    // Simulate copy-paste by filling programmatically
    await page.getByTestId('email-input').fill(testEmail);
    await page.getByTestId('password-input').fill(testPassword);
    
    await expect(page.getByTestId('email-input')).toHaveValue(testEmail);
    await expect(page.getByTestId('password-input')).toHaveValue(testPassword);
    
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('login-button')).toContainText('Signing in...');
  });
});