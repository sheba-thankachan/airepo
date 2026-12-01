import { test, expect } from '@playwright/test';

test.describe('Feedback Page - Negative Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show all four error messages when form is submitted empty', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('name-error')).toContainText('Name is required');

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');

    await expect(page.getByTestId('rating-error')).toBeVisible();
    await expect(page.getByTestId('rating-error')).toContainText('Please select a rating');

    await expect(page.getByTestId('feedback-error')).toBeVisible();
    await expect(page.getByTestId('feedback-error')).toContainText('Feedback is required');

    // Success message must NOT appear
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  test('should show error when name field is empty', async ({ page }) => {
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toBeVisible();
    await expect(page.getByTestId('name-error')).toContainText('Name is required');
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  test('should show error when email field is empty', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Email is required');
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  test('should show error for invalid email - missing @ symbol', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('invalidemail.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for invalid email - missing domain', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('user@');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for invalid email - missing username', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('@example.com');
    await page.getByTestId('star-3').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error for email containing spaces', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('user @example.com');
    await page.getByTestId('star-4').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('email-error')).toContainText('Please enter a valid email address');
  });

  test('should show error when no rating star is selected', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('john@example.com');
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('rating-error')).toBeVisible();
    await expect(page.getByTestId('rating-error')).toContainText('Please select a rating');
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  test('should show error when feedback textarea is empty', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('john@example.com');
    await page.getByTestId('star-5').click();
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('feedback-error')).toBeVisible();
    await expect(page.getByTestId('feedback-error')).toContainText('Feedback is required');
    await expect(page.getByTestId('success-message')).not.toBeVisible();
  });

  test('should not submit when name contains only whitespace', async ({ page }) => {
    await page.getByTestId('name-input').fill('   ');
    await page.getByTestId('email-input').fill('user@example.com');
    await page.getByTestId('star-2').click();
    await page.getByTestId('feedback-textarea').fill('Some feedback');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-error')).toContainText('Name is required');
  });

  test('should not submit when feedback textarea contains only whitespace', async ({ page }) => {
    await page.getByTestId('name-input').fill('John');
    await page.getByTestId('email-input').fill('john@example.com');
    await page.getByTestId('star-1').click();
    await page.getByTestId('feedback-textarea').fill('   ');
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('feedback-error')).toContainText('Feedback is required');
  });

  test('should set correct ARIA attributes when errors are present', async ({ page }) => {
    await page.getByTestId('submit-button').click();

    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-describedby', 'name-error');

    await expect(page.getByTestId('email-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('email-input')).toHaveAttribute('aria-describedby', 'email-error');

    await expect(page.getByTestId('feedback-textarea')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('feedback-textarea')).toHaveAttribute('aria-describedby', 'feedback-error');
  });
});
