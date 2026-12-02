import { test, expect } from '@playwright/test';

test.describe('Newsletter Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display all required page elements', async ({ page }) => {
    // Heading
    await expect(page.getByTestId('newsletter-heading')).toBeVisible();
    await expect(page.getByTestId('newsletter-heading')).toContainText('Stay Updated!');

    // Description
    await expect(page.getByTestId('newsletter-description')).toBeVisible();

    // Form elements
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subscribe-button')).toBeVisible();
    await expect(page.getByTestId('subscribe-button')).toContainText('Subscribe');

    // Privacy note
    await expect(page.getByTestId('privacy-note')).toBeVisible();

    // Subscriber count
    await expect(page.getByTestId('subscriber-count')).toBeVisible();
  });

  test('should successfully subscribe with a valid email', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('subscribe-button').click();

    // Button should show loading state
    await expect(page.getByTestId('subscribe-button')).toContainText('Subscribing...');
    await expect(page.getByTestId('subscribe-button')).toBeDisabled();

    // Success state should appear
    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
    await expect(page.getByTestId('success-heading')).toContainText("You're subscribed!");
    await expect(page.getByTestId('success-message')).toBeVisible();
  });

  test('should clear email field after successful subscription', async ({ page }) => {
    await page.getByTestId('email-input').fill('newuser@domain.org');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
    // Form is replaced by success state; email field should not be present
    await expect(page.getByTestId('newsletter-form')).not.toBeVisible();
  });

  test('should allow subscribing again after success', async ({ page }) => {
    await page.getByTestId('email-input').fill('first@example.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });

    // Click "Subscribe another email"
    await page.getByTestId('subscribe-again-button').click();

    // Form should be visible again
    await expect(page.getByTestId('newsletter-form')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('email-input')).toHaveValue('');
  });

  test('should clear field error when user starts typing', async ({ page }) => {
    // Trigger validation error
    await page.getByTestId('subscribe-button').click();
    await expect(page.getByTestId('email-error')).toBeVisible();

    // Start typing — error should disappear
    await page.getByTestId('email-input').fill('a');
    await expect(page.getByTestId('email-error')).not.toBeVisible();
  });

  test('should accept various valid email formats', async ({ page }) => {
    const validEmails = [
      'simple@example.com',
      'user.name+tag@sub.domain.co',
      'user123@domain.io',
      'USER@EXAMPLE.COM',
    ];

    for (const email of validEmails) {
      await page.getByTestId('email-input').fill(email);
      await page.getByTestId('subscribe-button').click();
      await expect(page.getByTestId('email-error')).not.toBeVisible();

      // Reset for next iteration
      if (await page.getByTestId('success-state').isVisible()) {
        await page.getByTestId('subscribe-again-button').click();
      } else {
        await page.getByTestId('email-input').clear();
      }
    }
  });

  test('should show page on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.getByTestId('newsletter-heading')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subscribe-button')).toBeVisible();
  });
});
