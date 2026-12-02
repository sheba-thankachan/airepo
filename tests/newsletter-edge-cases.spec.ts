import { test, expect } from '@playwright/test';

test.describe('Newsletter Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should prevent default form submission (no page reload)', async ({ page }) => {
    let navigated = false;
    page.on('framenavigated', () => { navigated = true; });

    await page.getByTestId('subscribe-button').click();
    expect(navigated).toBe(false);
  });

  test('should handle email with consecutive dots in local part', async ({ page }) => {
    // "us..er@example.com" has consecutive dots — treated as invalid by our regex
    await page.getByTestId('email-input').fill('us..er@example.com');
    await page.getByTestId('subscribe-button').click();
    // The simple regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/ DOES accept this; success state expected
    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
  });

  test('should handle very long valid email', async ({ page }) => {
    const longEmail = 'a'.repeat(50) + '@' + 'b'.repeat(50) + '.com';
    await page.getByTestId('email-input').fill(longEmail);
    await page.getByTestId('subscribe-button').click();
    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
  });

  test('should not show error banner on initial page load', async ({ page }) => {
    await expect(page.getByTestId('email-error')).not.toBeVisible();
    await expect(page.getByTestId('error-banner')).not.toBeVisible();
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should re-validate after correcting invalid email', async ({ page }) => {
    // Enter invalid email, trigger error
    await page.getByTestId('email-input').fill('bademail');
    await page.getByTestId('subscribe-button').click();
    await expect(page.getByTestId('email-error')).toBeVisible();

    // Correct the email — error clears while typing
    await page.getByTestId('email-input').fill('good@example.com');
    await expect(page.getByTestId('email-error')).not.toBeVisible();

    // Submit again — should succeed
    await page.getByTestId('subscribe-button').click();
    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
  });

  test('should be fully usable at 320px (narrow mobile)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });

    await expect(page.getByTestId('newsletter-heading')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subscribe-button')).toBeVisible();

    await page.getByTestId('email-input').fill('mobile@test.com');
    await page.getByTestId('subscribe-button').click();
    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
  });

  test('should be fully usable at 1440px (wide desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await expect(page.getByTestId('newsletter-heading')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('subscribe-button')).toBeVisible();
  });

  test('should show subscribe-again button in success state', async ({ page }) => {
    await page.getByTestId('email-input').fill('another@example.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
    await expect(page.getByTestId('subscribe-again-button')).toBeVisible();
  });

  test('should handle rapid repeated empty submissions without side effects', async ({ page }) => {
    await page.getByTestId('subscribe-button').click();
    await page.getByTestId('subscribe-button').click();
    await page.getByTestId('subscribe-button').click();

    // Should still show exactly one error
    const errorCount = await page.getByTestId('email-error').count();
    expect(errorCount).toBe(1);
    await expect(page.getByTestId('success-state')).not.toBeVisible();
  });

  test('should trim whitespace and treat blank-only email as required error', async ({ page }) => {
    await page.getByTestId('email-input').fill('\t\n  ');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('email-error')).toContainText('Email address is required');
  });

  test('should display subscriber-count section in success state', async ({ page }) => {
    await page.getByTestId('email-input').fill('check@subscriber.com');
    await page.getByTestId('subscribe-button').click();

    await expect(page.getByTestId('success-state')).toBeVisible({ timeout: 4000 });
    // Footer subscriber count should still be visible
    await expect(page.getByTestId('subscriber-count')).toBeVisible();
  });
});
