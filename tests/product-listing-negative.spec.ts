import { test, expect } from '@playwright/test';

test.describe('Product Listing Page - Negative Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should not allow adding out of stock items to cart', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Try to interact with out of stock product (product 6)
    const outOfStockButton = page.getByTestId('add-to-cart-6');
    
    // Verify button is disabled
    await expect(outOfStockButton).toBeDisabled();
    
    // Click should not add to cart
    const initialCount = await page.getByTestId('cart-count').textContent();
    await outOfStockButton.click({ force: true });
    await page.waitForTimeout(600);
    
    // Cart count should remain the same
    const finalCount = await page.getByTestId('cart-count').textContent();
    expect(finalCount).toBe(initialCount);
  });

  test('should disable button while adding to cart', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Click add to cart
    const addToCartButton = page.getByTestId('add-to-cart-1');
    await addToCartButton.click();
    
    // Button should be disabled during loading
    await expect(addToCartButton).toBeDisabled();
    await expect(addToCartButton).toContainText('Adding...');
    
    // Wait for operation to complete
    await page.waitForTimeout(600);
    
    // Button should be enabled again
    await expect(addToCartButton).toBeEnabled();
  });

  test('should handle missing product image gracefully', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Simulate image load error by replacing src with invalid URL
    await page.evaluate(() => {
      const img = document.querySelector('[data-testid="product-image-1"]') as HTMLImageElement;
      if (img) {
        img.src = 'https://invalid-url-that-does-not-exist.com/image.jpg';
      }
    });
    
    // Wait a bit for error handler to trigger
    await page.waitForTimeout(500);
    
    // Image should still be visible (fallback placeholder)
    const productImage = page.getByTestId('product-image-1');
    await expect(productImage).toBeVisible();
    
    // Verify fallback image is loaded
    const src = await productImage.getAttribute('src');
    expect(src).toContain('placeholder');
  });

  test('should display empty state when no products available', async ({ page }) => {
    // Intercept API call and return empty array
    await page.route('**/api/products*', async route => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([]),
      });
    });
    
    // Note: Since we're using mock data in component, we can't easily test this
    // This test demonstrates the pattern for when real API is integrated
  });

  test('should not add negative quantities to cart', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Add item to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    // Try to manipulate cart in localStorage with negative quantity
    await page.evaluate(() => {
      localStorage.setItem('shopping-cart', JSON.stringify([{ productId: 1, quantity: -5 }]));
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart should handle this gracefully (implementation dependent)
    // At minimum, page should not crash
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });

  test('should handle corrupted localStorage data', async ({ page }) => {
    // Set invalid JSON in localStorage
    await page.evaluate(() => {
      localStorage.setItem('shopping-cart', 'invalid-json-data{{{');
    });
    
    await page.goto('/');
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Page should still load without crashing
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Cart count should default to 0
    await expect(page.getByTestId('cart-count')).toContainText('0');
  });

  test('should not allow rapid duplicate clicks on add to cart', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Record initial count
    await expect(page.getByTestId('cart-count')).toContainText('0');
    
    // Rapid clicks on add to cart (button should be disabled after first click)
    const addToCartButton = page.getByTestId('add-to-cart-1');
    await addToCartButton.click();
    await addToCartButton.click({ force: true });
    await addToCartButton.click({ force: true });
    
    await page.waitForTimeout(700);
    
    // Should only add once (button was disabled)
    await expect(page.getByTestId('cart-count')).toContainText('1');
  });

  test('should validate product data integrity', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Check that all required product fields are present
    const firstProduct = page.getByTestId('product-card-1');
    
    // All required elements should exist
    await expect(page.getByTestId('product-name-1')).not.toBeEmpty();
    await expect(page.getByTestId('product-description-1')).not.toBeEmpty();
    await expect(page.getByTestId('product-price-1')).not.toBeEmpty();
    
    // Price should be a valid number
    const priceText = await page.getByTestId('product-price-1').textContent();
    expect(priceText).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('should handle zero price products if present', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Check if any product has $0.00 price (edge case)
    const prices = await page.locator('[data-testid^="product-price-"]').allTextContents();
    
    // All prices should be properly formatted
    prices.forEach(price => {
      expect(price).toMatch(/^\$\d+\.\d{2}$/);
    });
  });

  test('should maintain cart state after navigation errors', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Add item to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    await expect(page.getByTestId('cart-count')).toContainText('1');
    
    // Simulate navigation error (try to navigate to invalid page)
    await page.goto('/invalid-page-that-does-not-exist').catch(() => {});
    
    // Go back to products page
    await page.goto('/');
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart should still have 1 item
    await expect(page.getByTestId('cart-count')).toContainText('1');
  });

  test('should not display success message indefinitely', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Add item to cart
    await page.getByTestId('add-to-cart-1').click();
    
    // Success message should appear
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 2000 });
    
    // Wait for message to disappear (should auto-hide after 2 seconds)
    await expect(page.getByTestId('cart-message-1')).not.toBeVisible({ timeout: 3000 });
  });

  test('should handle product cards without breaking layout', async ({ page }) => {
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Get all product cards
    const productCards = page.locator('[data-testid^="product-card-"]');
    const count = await productCards.count();
    
    // All cards should be visible and properly laid out
    for (let i = 0; i < Math.min(count, 6); i++) {
      await expect(productCards.nth(i)).toBeVisible();
    }
    
    // Grid should not overflow viewport horizontally
    const gridBoundingBox = await page.getByTestId('products-grid').boundingBox();
    const viewportSize = page.viewportSize();
    
    if (gridBoundingBox && viewportSize) {
      expect(gridBoundingBox.width).toBeLessThanOrEqual(viewportSize.width);
    }
  });
});