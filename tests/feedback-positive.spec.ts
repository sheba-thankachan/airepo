import { test, expect } from '@playwright/test';

test.describe('Feedback Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display feedback page with all required elements', async ({ page }) => {
    // Page heading
    await expect(page.locator('h1')).toContainText('Share Your Feedback');

    // All form fields
    await expect(page.getByTestId('name-input')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('star-rating')).toBeVisible();
    await expect(page.getByTestId('feedback-textarea')).toBeVisible();

    // Submit button with correct label
    await expect(page.getByTestId('submit-button')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toContainText('Submit Feedback');
  });

  test('should render five star buttons labelled 1-5', async ({ page }) => {
    for (let i = 1; i <= 5; i++) {
      const star = page.getByTestId(`star-${i}`);
      await expect(star).toBeVisible();
      await expect(star).toHaveAttribute('aria-label', `Rate ${i} out of 5 stars`);
    }
  });

  test('should successfully submit form with all valid inputs', async ({ page }) => {
    await page.getByTestId('name-input').fill('Jane Doe');
    await page.getByTestId('email-input').fill('jane@example.com');
    await page.getByTestId('star-4').click();
    await page.getByTestId('feedback-textarea').fill('Great product, very intuitive!');

    await page.getByTestId('submit-button').click();

    // Loading state appears
    await expect(page.getByTestId('submit-button')).toContainText('Submitting...');
    await expect(page.locator('.spinner')).toBeVisible();

    // Success message appears after mock delay
    await expect(page.getByTestId('success-message')).toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('success-message')).toContainText('Thank You');
  });

  test('should display rating label after selecting a star', async ({ page }) => {
    await page.getByTestId('star-3').click();
    await expect(page.getByTestId('rating-label')).toBeVisible();
    await expect(page.getByTestId('rating-label')).toContainText('3 out of 5');
  });

  test('should update rating when a different star is selected', async ({ page }) => {
    await page.getByTestId('star-2').click();
    await expect(page.getByTestId('rating-label')).toContainText('2 out of 5');

    await page.getByTestId('star-5').click();
    await expect(page.getByTestId('rating-label')).toContainText('5 out of 5');
  });

  test('should show submit-another-response button after success and reset form', async ({ page }) => {
    await page.getByTestId('name-input').fill('Alice');
    await page.getByTestId('email-input').fill('alice@example.com');
    await page.getByTestId('star-5').click();
    await page.getByTestId('feedback-textarea').fill('Excellent!');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('submit-another-button')).toBeVisible({ timeout: 3000 });

    // Reset and confirm empty form
    await page.getByTestId('submit-another-button').click();
    await expect(page.getByTestId('feedback-form')).toBeVisible();
    await expect(page.getByTestId('name-input')).toHaveValue('');
    await expect(page.getByTestId('email-input')).toHaveValue('');
    await expect(page.getByTestId('feedback-textarea')).toHaveValue('');
  });

  test('should clear field error when user starts typing in that field', async ({ page }) => {
    // Trigger all errors first
    await page.getByTestId('submit-button').click();
    await expect(page.getByTestId('name-error')).toBeVisible();

    // Typing in name clears name error only
    await page.getByTestId('name-input').fill('A');
    await expect(page.getByTestId('name-error')).not.toBeVisible();
    // Other errors remain
    await expect(page.getByTestId('email-error')).toBeVisible();
  });

  test('should disable all inputs and button during submission', async ({ page }) => {
    await page.getByTestId('name-input').fill('Bob');
    await page.getByTestId('email-input').fill('bob@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Good.');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-input')).toBeDisabled();
    await expect(page.getByTestId('email-input')).toBeDisabled();
    await expect(page.getByTestId('feedback-textarea')).toBeDisabled();
    await expect(page.getByTestId('submit-button')).toBeDisabled();
  });

  test('should mark star as aria-pressed when selected', async ({ page }) => {
    await page.getByTestId('star-4').click();
    await expect(page.getByTestId('star-4')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('star-3')).toHaveAttribute('aria-pressed', 'false');
  });
});
