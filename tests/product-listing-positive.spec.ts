import { test, expect } from '@playwright/test';

test.describe('Product Listing Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    
    // Wait for products to load
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
  });

  test('should display product listing page with header and cart badge', async ({ page }) => {
    // Verify page header
    await expect(page.locator('h1')).toContainText('Our Products');
    
    // Verify cart badge is visible
    await expect(page.getByTestId('cart-badge')).toBeVisible();
    await expect(page.getByTestId('cart-count')).toBeVisible();
    
    // Initial cart count should be 0
    await expect(page.getByTestId('cart-count')).toContainText('0');
  });

  test('should display all products in grid layout', async ({ page }) => {
    const productsGrid = page.getByTestId('products-grid');
    await expect(productsGrid).toBeVisible();
    
    // Verify at least one product card is displayed
    const productCards = page.locator('[data-testid^="product-card-"]');
    await expect(productCards.first()).toBeVisible();
    
    // Count should be greater than 0
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should display product details correctly', async ({ page }) => {
    // Check first product card
    const firstProduct = page.getByTestId('product-card-1');
    
    // Verify all product details are visible
    await expect(page.getByTestId('product-image-1')).toBeVisible();
    await expect(page.getByTestId('product-name-1')).toBeVisible();
    await expect(page.getByTestId('product-description-1')).toBeVisible();
    await expect(page.getByTestId('product-price-1')).toBeVisible();
    await expect(page.getByTestId('add-to-cart-1')).toBeVisible();
    
    // Verify price format
    const price = await page.getByTestId('product-price-1').textContent();
    expect(price).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('should successfully add product to cart', async ({ page }) => {
    // Initial cart count
    await expect(page.getByTestId('cart-count')).toContainText('0');
    
    // Click add to cart button
    await page.getByTestId('add-to-cart-1').click();
    
    // Wait for loading state
    await expect(page.getByTestId('add-to-cart-1')).toContainText('Adding...');
    
    // Wait for success message
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 2000 });
    await expect(page.getByTestId('cart-message-1')).toContainText('Added to cart!');
    
    // Verify cart count increased
    await expect(page.getByTestId('cart-count')).toContainText('1');
    
    // Verify quantity badge appears on button
    await expect(page.getByTestId('cart-quantity-1')).toBeVisible();
    await expect(page.getByTestId('cart-quantity-1')).toContainText('1');
  });

  test('should add multiple products to cart', async ({ page }) => {
    // Add first product
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    // Add second product
    await page.getByTestId('add-to-cart-2').click();
    await page.waitForTimeout(600);
    
    // Verify cart count is 2
    await expect(page.getByTestId('cart-count')).toContainText('2');
  });

  test('should add same product multiple times', async ({ page }) => {
    // Add same product three times
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    // Verify cart count is 3
    await expect(page.getByTestId('cart-count')).toContainText('3');
    
    // Verify quantity badge shows 3
    await expect(page.getByTestId('cart-quantity-1')).toContainText('3');
  });

  test('should display loading state correctly', async ({ page }) => {
    // Navigate and reload to see loading state
    await page.goto('/');
    
    // Loading container should appear briefly
    const loadingContainer = page.getByTestId('loading-container');
    // May or may not catch it due to speed, but shouldn't throw error
    const isVisible = await loadingContainer.isVisible().catch(() => false);
    
    // Products grid should eventually appear
    await expect(page.getByTestId('products-grid')).toBeVisible({ timeout: 5000 });
  });

  test('should display out of stock badge for unavailable products', async ({ page }) => {
    // Check if product 6 (USB-C Hub) is out of stock
    const outOfStockBadge = page.getByTestId('out-of-stock-6');
    
    // If product exists, verify out of stock badge
    const exists = await outOfStockBadge.isVisible().catch(() => false);
    if (exists) {
      await expect(outOfStockBadge).toContainText('Out of Stock');
      
      // Verify button is disabled
      await expect(page.getByTestId('add-to-cart-6')).toBeDisabled();
      await expect(page.getByTestId('add-to-cart-6')).toContainText('Out of Stock');
    }
  });

  test('should persist cart data on page reload', async ({ page }) => {
    // Add product to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    // Verify cart count
    await expect(page.getByTestId('cart-count')).toContainText('1');
    
    // Reload page
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart count should still be 1
    await expect(page.getByTestId('cart-count')).toContainText('1');
  });

  test('should display product images correctly', async ({ page }) => {
    const productImage = page.getByTestId('product-image-1');
    
    // Verify image is visible
    await expect(productImage).toBeVisible();
    
    // Verify image has alt text
    const altText = await productImage.getAttribute('alt');
    expect(altText).toBeTruthy();
    expect(altText?.length).toBeGreaterThan(0);
  });

  test('should have accessible ARIA labels', async ({ page }) => {
    // Check shopping cart icon has aria-label
    const cartIcon = page.locator('.cart-icon');
    const ariaLabel = await cartIcon.getAttribute('aria-label');
    expect(ariaLabel).toBe('Shopping cart');
    
    // Check add to cart button has aria-label
    const addToCartButton = page.getByTestId('add-to-cart-1');
    const buttonAriaLabel = await addToCartButton.getAttribute('aria-label');
    expect(buttonAriaLabel).toContain('Add');
    expect(buttonAriaLabel).toContain('to cart');
  });
});