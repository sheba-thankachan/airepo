import { test, expect, Page } from '@playwright/test';

const LOGIN_PAGE_URL = 'http://localhost:3000/login'; // Update with actual URL

test.describe('Login Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_PAGE_URL);
  });

  test.describe('Positive Test Cases', () => {
    test('should display all required elements on login page', async ({ page }) => {
      await expect(page.locator('h1')).toContainText('Welcome Back');
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('input[name="password"]')).toBeVisible();
      await expect(page.locator('input[name="rememberMe"]')).toBeVisible();
      await expect(page.locator('a[href="/forgot-password"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should successfully submit login form with valid credentials', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      // Check for loading state
      await expect(page.locator('button[type="submit"]')).toContainText('Signing in...');
      await expect(page.locator('.spinner')).toBeVisible();

      // Wait for success message
      await expect(page.locator('.alert-success')).toBeVisible({ timeout: 3000 });
      await expect(page.locator('.alert-success')).toContainText('Login successful');
    });

    test('should remember me checkbox work correctly', async ({ page }) => {
      const rememberMeCheckbox = page.locator('input[name="rememberMe"]');
      
      await expect(rememberMeCheckbox).not.toBeChecked();
      await rememberMeCheckbox.check();
      await expect(rememberMeCheckbox).toBeChecked();
      await rememberMeCheckbox.uncheck();
      await expect(rememberMeCheckbox).not.toBeChecked();
    });

    test('should navigate to forgot password page', async ({ page }) => {
      await page.click('a[href="/forgot-password"]');
      await expect(page).toHaveURL(/.*forgot-password/);
    });
  });

  test.describe('Negative Test Cases', () => {
    test('should show error when email field is empty', async ({ page }) => {
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
      await expect(page.locator('#email-error')).toContainText('Email is required');
    });

    test('should show error when password field is empty', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.click('button[type="submit"]');

      await expect(page.locator('#password-error')).toBeVisible();
      await expect(page.locator('#password-error')).toContainText('Password is required');
    });

    test('should show error when both fields are empty', async ({ page }) => {
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
      await expect(page.locator('#password-error')).toBeVisible();
    });

    test('should show error for invalid email format', async ({ page }) => {
      await page.fill('input[name="email"]', 'invalid-email');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
      await expect(page.locator('#email-error')).toContainText('valid email address');
    });

    test('should show error for email without @ symbol', async ({ page }) => {
      await page.fill('input[name="email"]', 'userexample.com');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
    });

    test('should show error for email without domain', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
    });

    test('should clear error message when user starts typing', async ({ page }) => {
      await page.click('button[type="submit"]');
      await expect(page.locator('#email-error')).toBeVisible();

      await page.fill('input[name="email"]', 'u');
      await expect(page.locator('#email-error')).not.toBeVisible();
    });
  });

  test.describe('Edge Cases', () => {
    test('should handle very long email input', async ({ page }) => {
      const longEmail = 'a'.repeat(100) + '@example.com';
      await page.fill('input[name="email"]', longEmail);
      await page.fill('input[name="password"]', 'Password123!');
      
      const emailInput = await page.locator('input[name="email"]').inputValue();
      expect(emailInput).toBe(longEmail);
    });

    test('should handle very long password input', async ({ page }) => {
      const longPassword = 'P'.repeat(200) + '123!';
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', longPassword);
      
      const passwordInput = await page.locator('input[name="password"]').inputValue();
      expect(passwordInput).toBe(longPassword);
    });

    test('should handle special characters in email', async ({ page }) => {
      await page.fill('input[name="email"]', 'user+test@example.com');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).not.toBeVisible();
    });

    test('should handle special characters in password', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', '!@#$%^&*()_+-=[]{}|;:,.<>?');
      await page.click('button[type="submit"]');

      // Should not show password error for special characters
      await expect(page.locator('#password-error')).not.toBeVisible();
    });

    test('should handle whitespace in email field', async ({ page }) => {
      await page.fill('input[name="email"]', '   ');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('#email-error')).toBeVisible();
      await expect(page.locator('#email-error')).toContainText('Email is required');
    });

    test('should handle whitespace in password field', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', '   ');
      await page.click('button[type="submit"]');

      await expect(page.locator('#password-error')).toBeVisible();
      await expect(page.locator('#password-error')).toContainText('Password is required');
    });

    test('should disable form inputs during loading state', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      // Check that inputs are disabled during loading
      await expect(page.locator('input[name="email"]')).toBeDisabled();
      await expect(page.locator('input[name="password"]')).toBeDisabled();
      await expect(page.locator('input[name="rememberMe"]')).toBeDisabled();
      await expect(page.locator('button[type="submit"]')).toBeDisabled();
    });

    test('should handle multiple rapid form submissions', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', 'Password123!');
      
      // Try to submit multiple times rapidly
      await page.click('button[type="submit"]');
      await page.click('button[type="submit"]');
      await page.click('button[type="submit"]');

      // Should only show loading state once
      const spinners = page.locator('.spinner');
      await expect(spinners).toHaveCount(1);
    });
  });

  test.describe('Password Visibility Toggle', () => {
    test('should toggle password visibility', async ({ page }) => {
      const passwordInput = page.locator('input[name="password"]');
      const toggleButton = page.locator('.password-toggle');

      await page.fill('input[name="password"]', 'TestPassword123');
      
      // Initially password should be hidden
      await expect(passwordInput).toHaveAttribute('type', 'password');

      // Click toggle to show password
      await toggleButton.click();
      await expect(passwordInput).toHaveAttribute('type', 'text');

      // Click toggle to hide password again
      await toggleButton.click();
      await expect(passwordInput).toHaveAttribute('type', 'password');
    });

    test('should disable password toggle during loading', async ({ page }) => {
      await page.fill('input[name="email"]', 'user@example.com');
      await page.fill('input[name="password"]', 'Password123!');
      await page.click('button[type="submit"]');

      await expect(page.locator('.password-toggle')).toBeDisabled();
    });
  });

  test.describe('Accessibility Tests', () => {
    test('should have proper aria labels', async ({ page }) => {
      await expect(page.locator('input[name="email"]')).toHaveAttribute('aria-required', 'true');
      await expect(page.locator('input[name="password"]')).toHaveAttribute('aria-required', 'true');
    });

    test('should have proper aria-invalid when errors present', async ({ page }) => {
      await page.click('button[type="submit"]');

      await expect(page.locator('input[name="email"]')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('input[name="password"]')).toHaveAttribute('aria-invalid', 'true');
    });

    test('should have proper aria-describedby for error messages', async ({ page }) => {
      await page.click('button[type="submit"]');

      await expect(page.locator('input[name="email"]')).toHaveAttribute('aria-describedby', 'email-error');
      await expect(page.locator('input[name="password"]')).toHaveAttribute('aria-describedby', 'password-error');
    });

    test('should allow keyboard navigation', async ({ page }) => {
      // Tab through all interactive elements
      await page.keyboard.press('Tab'); // Email input
      await expect(page.locator('input[name="email"]')).toBeFocused();
      
      await page.keyboard.press('Tab'); // Password input
      await expect(page.locator('input[name="password"]')).toBeFocused();
      
      await page.keyboard.press('Tab'); // Password toggle
      await expect(page.locator('.password-toggle')).toBeFocused();
      
      await page.keyboard.press('Tab'); // Remember me checkbox
      await expect(page.locator('input[name="rememberMe"]')).toBeFocused();
    });
  });

  test.describe('Responsive Design Tests', () => {
    test('should be responsive on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      await expect(page.locator('.login-card')).toBeVisible();
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('input[name="password"]')).toBeVisible();
    });

    test('should be responsive on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      await expect(page.locator('.login-card')).toBeVisible();
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('input[name="password"]')).toBeVisible();
    });

    test('should be responsive on desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      
      await expect(page.locator('.login-card')).toBeVisible();
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('input[name="password"]')).toBeVisible();
    });
  });
});