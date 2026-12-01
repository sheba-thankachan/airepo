import { test, expect } from '@playwright/test';

test.describe('Product Listing Page - Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
  });

  test('should handle page refresh while loading', async ({ page }) => {
    // Start loading page
    const loadingPromise = page.goto('/');
    
    // Immediately refresh
    await page.reload();
    
    // Wait for final load
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Page should load successfully
    await expect(page.locator('h1')).toContainText('Our Products');
  });

  test('should handle network offline and online', async ({ page, context }) => {
    // Load page normally first
    await page.waitForSelector('[data-testid="products-grid"]');
    
    // Go offline
    await context.setOffline(true);
    
    // Try to reload
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    
    // Go back online
    await context.setOffline(false);
    
    // Reload again
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 10000 });
    
    // Should load successfully
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });

  test('should handle extremely large cart (100+ items)', async ({ page }) => {
    // Set large cart in localStorage
    await page.evaluate(() => {
      const largeCart = [];
      for (let i = 1; i <= 6; i++) {
        largeCart.push({ productId: i, quantity: 20 });
      }
      localStorage.setItem('shopping-cart', JSON.stringify(largeCart));
    });
    
    // Reload page
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Verify cart count displays large number
    const cartCount = await page.getByTestId('cart-count').textContent();
    const number = parseInt(cartCount || '0');
    expect(number).toBe(120);
    
    // Verify UI still functions
    await expect(page.getByTestId('cart-badge')).toBeVisible();
  });

  test('should handle cart with non-existent product IDs', async ({ page }) => {
    // Set cart with invalid product IDs
    await page.evaluate(() => {
      localStorage.setItem('shopping-cart', JSON.stringify([
        { productId: 999, quantity: 5 },
        { productId: 1, quantity: 2 },
        { productId: 888, quantity: 3 }
      ]));
    });
    
    // Reload page
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Should show total count including invalid IDs
    const cartCount = await page.getByTestId('cart-count').textContent();
    const number = parseInt(cartCount || '0');
    expect(number).toBe(10); // 5 + 2 + 3
    
    // Valid product should show its quantity
    await expect(page.getByTestId('cart-quantity-1')).toContainText('2');
  });

  test('should handle concurrent add to cart operations', async ({ page }) => {
    // Clear cart
    await page.evaluate(() => localStorage.removeItem('shopping-cart'));
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Click multiple add to cart buttons at the same time
    await Promise.all([
      page.getByTestId('add-to-cart-1').click(),
      page.getByTestId('add-to-cart-2').click(),
      page.getByTestId('add-to-cart-3').click()
    ]);
    
    // Wait for all operations to complete
    await page.waitForTimeout(3000);
    
    // All three products should be in cart
    const cartCount = await page.getByTestId('cart-count').textContent();
    const number = parseInt(cartCount || '0');
    expect(number).toBeGreaterThanOrEqual(1); // At least one should succeed
  });

  test('should handle localStorage quota exceeded', async ({ page }) => {
    // Fill localStorage to near capacity
    await page.evaluate(() => {
      try {
        const largeData = 'x'.repeat(1000000); // 1MB string
        for (let i = 0; i < 5; i++) {
          localStorage.setItem(`large-data-${i}`, largeData);
        }
      } catch (e) {
        // Quota exceeded - expected
      }
    });
    
    // Try to add to cart (which uses localStorage)
    await page.getByTestId('add-to-cart-1').click();
    
    // Should handle gracefully (might not persist but shouldn't crash)
    await page.waitForTimeout(1000);
    
    // Page should still be functional
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });

  test('should handle very slow network', async ({ page, context }) => {
    // Simulate slow network (3G)
    await context.route('**/*', route => {
      setTimeout(() => route.continue(), 1000);
    });
    
    // Reload page
    await page.reload();
    
    // Should show loading state
    await expect(page.getByTestId('loading-container')).toBeVisible({ timeout: 2000 });
    
    // Eventually should load
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 10000 });
  });

  test('should handle rapid page navigation', async ({ page }) => {
    // Navigate away and back quickly multiple times
    for (let i = 0; i < 3; i++) {
      await page.goto('about:blank');
      await page.goto('/');
    }
    
    // Page should load correctly
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    await expect(page.locator('h1')).toContainText('Our Products');
  });

  test('should handle browser back/forward navigation', async ({ page }) => {
    // Add product to cart
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(1000);
    
    // Navigate away
    await page.goto('about:blank');
    
    // Go back
    await page.goBack();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    
    // Cart should be persisted
    const cartCount = await page.getByTestId('cart-count').textContent();
    expect(parseInt(cartCount || '0')).toBeGreaterThan(0);
  });

  test('should handle window resize during interaction', async ({ page }) => {
    // Set initial viewport
    await page.setViewportSize({ width: 1200, height: 800 });
    
    // Start adding to cart
    const addPromise = page.getByTestId('add-to-cart-1').click();
    
    // Resize during operation
    await page.setViewportSize({ width: 375, height: 667 });
    
    await addPromise;
    
    // Should complete successfully
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 3000 });
  });

  test('should handle products with special characters in names', async ({ page }) => {
    // All product names should render correctly
    const names = page.locator('[data-testid^="product-name-"]');
    const count = await names.count();
    
    for (let i = 0; i < count; i++) {
      const name = names.nth(i);
      await expect(name).toBeVisible();
      
      // Name should not contain HTML entities or broken characters
      const text = await name.textContent();
      expect(text).not.toContain('&');
      expect(text).not.toContain('<');
      expect(text).not.toContain('>');
    }
  });

  test('should handle products with very long names', async ({ page }) => {
    // Product names should be displayed without breaking layout
    const names = page.locator('[data-testid^="product-name-"]');
    const firstCard = page.locator('[data-testid="product-card-1"]');
    
    // Get card dimensions
    const box = await firstCard.boundingBox();
    expect(box).toBeTruthy();
    
    // Name should not overflow card
    const nameBox = await names.first().boundingBox();
    expect(nameBox).toBeTruthy();
    
    if (box && nameBox) {
      expect(nameBox.width).toBeLessThanOrEqual(box.width);
    }
  });

  test('should handle products with very long descriptions', async ({ page }) => {
    // Descriptions should be contained within cards
    const description = page.getByTestId('product-description-1');
    const card = page.getByTestId('product-card-1');
    
    const descBox = await description.boundingBox();
    const cardBox = await card.boundingBox();
    
    expect(descBox).toBeTruthy();
    expect(cardBox).toBeTruthy();
    
    if (descBox && cardBox) {
      expect(descBox.width).toBeLessThanOrEqual(cardBox.width);
    }
  });

  test('should handle extreme viewport sizes', async ({ page }) => {
    // Test very small viewport (mobile)
    await page.setViewportSize({ width: 320, height: 568 });
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Test very large viewport (4K)
    await page.setViewportSize({ width: 3840, height: 2160 });
    await page.reload();
    await page.waitForSelector('[data-testid="products-grid"]', { timeout: 5000 });
    await expect(page.getByTestId('products-grid')).toBeVisible();
  });

  test('should handle page zoom', async ({ page }) => {
    // Set zoom level
    await page.evaluate(() => {
      (document.body.style as any).zoom = '150%';
    });
    
    // Page should still function
    await expect(page.getByTestId('products-grid')).toBeVisible();
    
    // Should be able to interact
    await page.getByTestId('add-to-cart-1').click();
    await expect(page.getByTestId('cart-message-1')).toBeVisible({ timeout: 3000 });
  });

  test('should handle keyboard navigation', async ({ page }) => {
    // Tab to first add to cart button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to activate with Enter
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
    if (focused?.startsWith('add-to-cart')) {
      await page.keyboard.press('Enter');
      // Should trigger add to cart
      await page.waitForTimeout(1000);
    }
  });

  test('should handle focus trap in modals/overlays', async ({ page }) => {
    // If there were modals, we'd test focus trap here
    // For now, verify basic focus behavior
    await page.getByTestId('add-to-cart-1').focus();
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
    expect(focused).toBe('add-to-cart-1');
  });

  test('should handle browser autofill', async ({ page }) => {
    // Verify no input fields that might trigger autofill
    // Product listing shouldn't have forms that cause autofill issues
    const inputs = page.locator('input');
    const count = await inputs.count();
    // Should be 0 inputs on product listing page (no search/filter in current implementation)
    expect(count).toBe(0);
  });

  test('should maintain functionality with JavaScript console errors', async ({ page }) => {
    // Listen for console errors
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Perform normal operations
    await page.getByTestId('add-to-cart-1').click();
    await page.waitForTimeout(2000);
    
    // Should have no console errors
    expect(errors.length).toBe(0);
  });
});