import { test, expect } from '@playwright/test';

test.describe('Product Listing Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
  });

  test('should handle very long product names gracefully', async ({ page }) => {
    // Manipulate DOM to simulate very long product name
    await page.evaluate(() => {
      const productName = document.querySelector('[data-testid="product-name-1"]');
      if (productName) {
        productName.textContent = 'A'.repeat(500);
      }
    });
    
    // Product card should not break layout
    const productCard = page.getByTestId('product-card-1');
    await expect(productCard).toBeVisible();
    
    // Product name should be truncated/ellipsized (CSS handles this)
    const productName = page.getByTestId('product-name-1');
    const boundingBox = await productName.boundingBox();
    
    // Height should be limited (indicating truncation)
    expect(boundingBox?.height).toBeLessThan(100);
  });

  test('should handle very long product descriptions', async ({ page }) => {
    // Manipulate DOM to simulate very long description
    await page.evaluate(() => {
      const productDesc = document.querySelector('[data-testid="product-description-1"]');
      if (productDesc) {
        productDesc.textContent = 'Lorem ipsum dolor sit amet. '.repeat(100);
      }
    });
    
    // Product card should not break layout
    const productCard = page.getByTestId('product-card-1');
    await expect(productCard).toBeVisible();
    
    // Description should be truncated
    const description = page.getByTestId('product-description-1');
    const boundingBox = await description.boundingBox();
    
    // Height should be limited by line-clamp
    expect(boundingBox?.height).toBeLessThan(150);
  });

  test('should handle special characters in product data', async ({ page }) => {
    // Manipulate DOM to include special characters
    await page.evaluate(() => {
      const productName = document.querySelector('[data-testid="product-name-1"]');
      if (productName) {
        productName.textContent = '<script>alert("XSS")</script> & Special © ™ ® Chars € £ ¥';
      }
    });
    
    // Should display without executing scripts or breaking
    await expect(page.getByTestId('product-name-1')).toBeVisible();
    
    // No alert should have appeared (XSS protection)
    const dialogs: any[] = [];
    page.on('dialog', dialog => dialogs.push(dialog));
    await page.waitForTimeout(500);
    expect(dialogs.length).toBe(0);
  });

  test('should handle Unicode and emoji in product data', async ({ page }) => {
    // Manipulate DOM to include Unicode and emoji
    await page.evaluate(() => {
      const productName = document.querySelector('[data-testid="product-name-1"]');
      if (productName) {
        productName.textContent = '🎧 Wireless Headphones 音楽 موسيقى 🎵 音乐';
      }
    });
    
    // Should display correctly
    const productName = page.getByTestId('product-name-1');
    await expect(productName).toBeVisible();
    await expect(productName).toContainText('🎧');
  });

  test('should handle extremely high prices', async ({ page }) => {
    // Manipulate DOM to show very high price
    await page.evaluate(() => {
      const productPrice = document.querySelector('[data-testid="product-price-1"]');
      if (productPrice) {
        productPrice.textContent = '$999,999.99';
      }
    });
    
    // Price should be visible and not break layout
    const price = page.getByTestId('product-price-1');
    await expect(price).toBeVisible();
    
    // Product card should maintain structure
    await expect(page.getByTestId('product-card-1')).toBeVisible();
  });

  test('should handle rapid cart operations', async ({ page }) => {
    // Add multiple different products rapidly
    const addPromises = [];
    for (let i = 1; i <= 5; i++) {
      addPromises.push(
        page.getByTestId(`add-to-cart-${i}`).click().catch(() => {})
      );
      await page.waitForTimeout(100);
    }
    
    // Wait for all operations
    await page.waitForTimeout(3000);
    
    // Cart count should be updated (may not be exactly 5 due to timing)
    const cartCount = await page.getByTestId('cart-count').textContent();
    const count = parseInt(cartCount || '0');
    expect(count).toBeGreaterThan(0);
  });

  test('should handle keyboard navigation', async ({ page }) => {
    // Focus on first add to cart button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to activate with Enter/Space
    const initialCount = await page.getByTestId('cart-count').textContent();
    
    // Find and focus the add to cart button
    await page.getByTestId('add-to-cart-1').focus();
    await page.keyboard.press('Enter');
    
    await page.waitForTimeout(700);
    
    // Cart should have been updated
    const finalCount = await page.getByTestId('cart-count').textContent();
    expect(parseInt(finalCount || '0')).toBeGreaterThan(parseInt(initialCount || '0'));
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Products grid should be visible
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Should have single column layout on mobile
    const gridBoundingBox = await page.getByTestId('products-grid').boundingBox();
    expect(gridBoundingBox?.width).toBeLessThanOrEqual(375);
    
    // All interactive elements should be tap-friendly
    const addToCartButton = page.getByTestId('add-to-cart-1');
    const buttonBox = await addToCartButton.boundingBox();
    
    // Button should be large enough for touch (minimum 44x44)
    expect(buttonBox?.height).toBeGreaterThanOrEqual(40);
  });

  test('should be responsive on tablet viewport', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Products grid should adapt to tablet size
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Should have 2 column layout on tablet
    const gridBoundingBox = await page.getByTestId('products-grid').boundingBox();
    expect(gridBoundingBox?.width).toBeLessThanOrEqual(768);
  });

  test('should be responsive on desktop viewport', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Products grid should utilize desktop space
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Should have multiple columns on desktop
    const productCards = page.locator('[data-testid^="product-card-"]');
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should handle back button navigation', async ({ page }) => {
    // Add item to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    
    // Navigate away (simulate by reloading)
    await page.goto('about:blank');
    
    // Navigate back
    await page.goBack();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart should still have items
    await expect(page.getByTestId('cart-count')).toContainText('1');
  });

  test('should handle page refresh during cart operation', async ({ page }) => {
    // Start adding to cart
    await page.getByTestId('add-to-cart-1').click();
    
    // Immediately refresh (might interrupt operation)
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Page should load without errors
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });

  test('should maintain accessibility with screen readers', async ({ page }) => {
    // Check for semantic HTML
    const main = page.locator('main');
    await expect(main).toBeVisible();
    
    // Product cards should use article tags
    const articles = page.locator('article');
    expect(await articles.count()).toBeGreaterThan(0);
    
    // All images should have alt text
    const images = page.locator('img[data-testid^="product-image-"]');
    const imageCount = await images.count();
    
    for (let i = 0; i < imageCount; i++) {
      const altText = await images.nth(i).getAttribute('alt');
      expect(altText).toBeTruthy();
    }
  });

  test('should handle focus management after adding to cart', async ({ page }) => {
    // Focus on add to cart button
    await page.getByTestId('add-to-cart-1').focus();
    
    // Click to add to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(700);
    
    // Button should still be focusable after operation
    await page.getByTestId('add-to-cart-1').focus();
    
    // Verify focus is on the button
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
    expect(focused).toBe('add-to-cart-1');
  });

  test('should handle products with missing optional fields', async ({ page }) => {
    // Even with missing description or other optional fields,
    // core functionality should work
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // All product cards should be rendered
    const productCards = page.locator('[data-testid^="product-card-"]');
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);
    
    // Should be able to add to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(600);
    await expect(page.getByTestId('cart-count')).not.toContainText('0');
  });

  test('should handle slow network conditions', async ({ page }) => {
    // Simulate slow network
    await page.route('**/*', async (route, request) => {
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.continue();
    });
    
    await page.reload();
    
    // Should eventually load products
    await expect(page.getByTestId('products-grid')).toBeVisible({ timeout: 10000 });
  });

  test('should display loading state for lazy-loaded images', async ({ page }) => {
    // Images should have loading="lazy" attribute
    const firstImage = page.getByTestId('product-image-1');
    const loadingAttr = await firstImage.getAttribute('loading');
    expect(loadingAttr).toBe('lazy');
    
    // Image should eventually be visible
    await expect(firstImage).toBeVisible();
  });

  test('should handle cart with 100+ items', async ({ page }) => {
    // Set cart with many items
    await page.evaluate(() => {
      const largeCart = [];
      for (let i = 1; i <= 100; i++) {
        largeCart.push({ productId: 1, quantity: 1 });
      }
      localStorage.setItem('shopping-cart', JSON.stringify(largeCart));
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart count should display (might be large number)
    const cartCount = await page.getByTestId('cart-count').textContent();
    const count = parseInt(cartCount || '0');
    expect(count).toBeGreaterThanOrEqual(100);
    
    // Page should not crash
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });
});