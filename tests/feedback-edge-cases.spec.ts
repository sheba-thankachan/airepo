import { test, expect } from '@playwright/test';

test.describe('Feedback Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should handle very long name input gracefully', async ({ page }) => {
    const longName = 'A'.repeat(200);
    await page.getByTestId('name-input').fill(longName);
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('star-5').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    // No name error; submission proceeds
    await expect(page.getByTestId('name-error')).not.toBeVisible();
    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
  });

  test('should handle very long feedback text gracefully', async ({ page }) => {
    const longFeedback = 'Great product! '.repeat(100);
    await page.getByTestId('name-input').fill('Jane');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('star-4').click();
    await page.getByTestId('feedback-textarea').fill(longFeedback);
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
  });

  test('should accept name with special characters', async ({ page }) => {
    await page.getByTestId('name-input').fill("O'Brien-Smith, Jr.");
    await page.getByTestId('email-input').fill('obrien@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Good experience.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).not.toBeVisible();
    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
  });

  test('should accept email with plus-addressing', async ({ page }) => {
    await page.getByTestId('name-input').fill('User');
    await page.getByTestId('email-input').fill('user+feedback@example.co.uk');
    await page.getByTestId('star-5').click();
    await page.getByTestId('feedback-textarea').fill('All good.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).not.toBeVisible();
    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
  });

  test('should handle star 1 as minimum selectable rating', async ({ page }) => {
    await page.getByTestId('star-1').click();
    await expect(page.getByTestId('rating-label')).toContainText('1 out of 5');
    await expect(page.getByTestId('star-1')).toHaveAttribute('aria-pressed', 'true');
  });

  test('should handle star 5 as maximum selectable rating', async ({ page }) => {
    await page.getByTestId('star-5').click();
    await expect(page.getByTestId('rating-label')).toContainText('5 out of 5');
    await expect(page.getByTestId('star-5')).toHaveAttribute('aria-pressed', 'true');
  });

  test('should clear rating error after a star is selected', async ({ page }) => {
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('rating-error')).toBeVisible();

    await page.getByTestId('star-3').click();
    await expect(page.getByTestId('rating-error')).not.toBeVisible();
  });

  test('should be responsive on mobile viewport (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await expect(page.getByTestId('feedback-container')).toBeVisible();
    await expect(page.getByTestId('name-input')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('star-rating')).toBeVisible();
    await expect(page.getByTestId('feedback-textarea')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should be responsive on tablet viewport (768x1024)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });

    await expect(page.getByTestId('feedback-container')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
  });

  test('should maintain form state after a validation error', async ({ page }) => {
    await page.getByTestId('name-input').fill('Alice');
    await page.getByTestId('email-input').fill('bad-email');
    await page.getByTestId('star-4').click();
    await page.getByTestId('feedback-textarea').fill('Really liked it.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();

    // All entered values should be preserved
    await expect(page.getByTestId('name-input')).toHaveValue('Alice');
    await expect(page.getByTestId('email-input')).toHaveValue('bad-email');
    await expect(page.getByTestId('feedback-textarea')).toHaveValue('Really liked it.');
    await expect(page.getByTestId('rating-label')).toContainText('4 out of 5');
  });

  test('should show required error after fill-and-clear', async ({ page }) => {
    await page.getByTestId('name-input').fill('Temp Name');
    await page.getByTestId('name-input').clear();
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toContainText('Name is required');
  });

  test('should handle rapid multiple submit clicks gracefully', async ({ page }) => {
    await page.getByTestId('name-input').fill('Bob');
    await page.getByTestId('email-input').fill('bob@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Decent.');

    const submitBtn = page.getByTestId('submit-button');
    await submitBtn.click();
    await submitBtn.click({ force: true });
    await submitBtn.click({ force: true });

    // Button should be disabled; only one spinner should exist
    await expect(submitBtn).toBeDisabled();
    await expect(page.locator('.spinner')).toHaveCount(1);
  });

  test('should handle Unicode characters in feedback text', async ({ page }) => {
    await page.getByTestId('name-input').fill('User');
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('素晴らしい！Great work 🎉');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('feedback-error')).not.toBeVisible();
    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
  });

  test('should navigate form via Tab key', async ({ page }) => {
    await page.getByTestId('name-input').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('email-input')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('star-1')).toBeFocused();
  });
});
