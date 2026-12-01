import { test, expect } from '@playwright/test';

test.describe('Product Listing Page - Positive Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for products to load
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
  });

  test('should display product listing page with header and cart', async ({ page }) => {
    // Verify page header
    await expect(page.locator('h1')).toContainText('Our Products');
    
    // Verify cart badge is visible
    await expect(page.getByTestId('cart-badge')).toBeVisible();
    await expect(page.getByTestId('cart-count')).toBeVisible();
  });

  test('should display all product cards with required elements', async ({ page }) => {
    // Verify products grid exists
    const productsGrid = page.getByTestId('products-grid');
    await expect(productsGrid).toBeVisible();

    // Get all product cards
    const productCards = page.locator('[data-testid^="product-card-"]');
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);

    // Verify first product card has all elements
    const firstCard = productCards.first();
    await expect(firstCard.locator('[data-testid^="product-image-"]')).toBeVisible();
    await expect(firstCard.locator('[data-testid^="product-name-"]')).toBeVisible();
    await expect(firstCard.locator('[data-testid^="product-description-"]')).toBeVisible();
    await expect(firstCard.locator('[data-testid^="product-price-"]')).toBeVisible();
    await expect(firstCard.locator('[data-testid^="add-to-cart-"]')).toBeVisible();
  });

  test('should successfully add product to cart', async ({ page }) => {
    // Get initial cart count
    const initialCount = await page.getByTestId('cart-count').textContent();
    const initialNumber = parseInt(initialCount || '0');

    // Click add to cart for first available product
    const firstAddButton = page.locator('[data-testid^="add-to-cart-"]:not([disabled])').first();
    await firstAddButton.click();

    // Wait for loading state
    await expect(firstAddButton).toContainText('Adding...');

    // Wait for success message
    await expect(page.locator('[data-testid^="cart-message-"]').first()).toBeVisible({ timeout: 3000 });
    await expect(page.locator('[data-testid^="cart-message-"]').first()).toContainText('Added to cart!');

    // Verify cart count increased
    const newCount = await page.getByTestId('cart-count').textContent();
    const newNumber = parseInt(newCount || '0');
    expect(newNumber).toBe(initialNumber + 1);
  });

  test('should add multiple products to cart', async ({ page }) => {
    // Add first product
    await page.locator('[data-testid="add-to-cart-1"]').click();
    await expect(page.locator('[data-testid="cart-message-1"]')).toBeVisible({ timeout: 3000 });
    
    // Wait for message to disappear
    await page.waitForTimeout(2500);
    
    // Add second product
    await page.locator('[data-testid="add-to-cart-2"]').click();
    await expect(page.locator('[data-testid="cart-message-2"]')).toBeVisible({ timeout: 3000 });

    // Verify cart count is 2
    const cartCount = await page.getByTestId('cart-count').textContent();
    expect(parseInt(cartCount || '0')).toBe(2);
  });

  test('should add same product multiple times', async ({ page }) => {
    const addButton = page.getByTestId('add-to-cart-1');

    // Add product first time
    await addButton.click();
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 3000 });
    await page.waitForTimeout(2500);

    // Add product second time
    await addButton.click();
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 3000 });

    // Verify cart count is 2 (same product, quantity 2)
    const cartCount = await page.getByTestId('cart-count').textContent();
    expect(parseInt(cartCount || '0')).toBe(2);

    // Verify quantity badge appears
    await expect(page.getByTestId('cart-quantity-1')).toBeVisible();
    await expect(page.getByTestId('cart-quantity-1')).toContainText('2');
  });

  test('should display product images correctly', async ({ page }) => {
    const firstImage = page.locator('[data-testid="product-image-1"]');
    
    // Verify image is visible
    await expect(firstImage).toBeVisible();
    
    // Verify image has alt text
    const altText = await firstImage.getAttribute('alt');
    expect(altText).toBeTruthy();
    expect(altText?.length).toBeGreaterThan(0);
  });

  test('should show loading state while adding to cart', async ({ page }) => {
    const addButton = page.getByTestId('add-to-cart-1');
    
    // Click add to cart
    await addButton.click();
    
    // Verify loading state
    await expect(addButton).toContainText('Adding...');
    await expect(addButton.locator('.spinner-small')).toBeVisible();
    
    // Verify button is in loading state (not disabled but showing loading)
    const classes = await addButton.getAttribute('class');
    expect(classes).toContain('loading');
  });

  test('should display cart quantity badge when product added', async ({ page }) => {
    const productId = '1';
    const addButton = page.getByTestId(`add-to-cart-${productId}`);
    
    // Add product to cart
    await addButton.click();
    await expect(page.getByTestId(`cart-message-${productId}`)).toBeVisible({ timeout: 3000 });
    
    // Verify quantity badge appears
    await expect(page.getByTestId(`cart-quantity-${productId}`)).toBeVisible();
    await expect(page.getByTestId(`cart-quantity-${productId}`)).toContainText('1');
  });

  test('should persist cart in localStorage', async ({ page }) => {
    // Add product to cart
    await page.getByTestId('add-to-cart-1').click();
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 3000 });
    
    // Get localStorage value
    const cartData = await page.evaluate(() => localStorage.getItem('shopping-cart'));
    expect(cartData).toBeTruthy();
    
    const cart = JSON.parse(cartData || '[]');
    expect(cart.length).toBeGreaterThan(0);
    expect(cart[0].productId).toBe(1);
    expect(cart[0].quantity).toBe(1);
  });

  test('should load cart from localStorage on page load', async ({ page }) => {
    // Set cart in localStorage before page load
    await page.evaluate(() => {
      localStorage.setItem('shopping-cart', JSON.stringify([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 }
      ]));
    });
    
    // Reload page
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Verify cart count reflects loaded data
    const cartCount = await page.getByTestId('cart-count').textContent();
    expect(parseInt(cartCount || '0')).toBe(3);
    
    // Verify quantity badges appear
    await expect(page.getByTestId('cart-quantity-1')).toContainText('2');
    await expect(page.getByTestId('cart-quantity-2')).toContainText('1');
  });

  test('should have accessible aria labels', async ({ page }) => {
    // Verify cart icon has aria-label
    const cartIcon = page.locator('.cart-icon');
    const cartLabel = await cartIcon.getAttribute('aria-label');
    expect(cartLabel).toBe('Shopping cart');
    
    // Verify add to cart buttons have aria-labels
    const firstButton = page.locator('[data-testid="add-to-cart-1"]');
    const buttonLabel = await firstButton.getAttribute('aria-label');
    expect(buttonLabel).toBeTruthy();
    expect(buttonLabel).toContain('Add');
    expect(buttonLabel).toContain('to cart');
  });

  test('should display product prices correctly formatted', async ({ page }) => {
    const price = page.getByTestId('product-price-1');
    const priceText = await price.textContent();
    
    // Verify price format $XX.XX
    expect(priceText).toMatch(/\$\d+\.\d{2}/);
  });

  test('should display product names and descriptions', async ({ page }) => {
    const name = page.getByTestId('product-name-1');
    const description = page.getByTestId('product-description-1');
    
    // Verify name is not empty
    const nameText = await name.textContent();
    expect(nameText?.trim().length).toBeGreaterThan(0);
    
    // Verify description is not empty
    const descText = await description.textContent();
    expect(descText?.trim().length).toBeGreaterThan(0);
  });
});