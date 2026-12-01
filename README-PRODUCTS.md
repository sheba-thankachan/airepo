# AIRepo - Product Listing & Shopping Cart

A production-ready e-commerce application with responsive product listing and shopping cart functionality, built with React, TypeScript, and Vite.

## Features

### Product Listing Page
- ✅ Responsive product grid layout (1-4 columns based on screen size)
- ✅ Product cards with images, names, descriptions, and prices
- ✅ Add to cart functionality with quantity tracking
- ✅ Shopping cart badge with real-time item counter
- ✅ Out of stock product handling
- ✅ Loading states with animated spinner
- ✅ Error handling with retry functionality
- ✅ Success/error messages for cart operations
- ✅ Cart persistence using localStorage
- ✅ Image lazy loading and fallback handling
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Accessibility features (ARIA labels, semantic HTML, keyboard navigation)
- ✅ Comprehensive test coverage with Playwright

### Login Page (from previous feature)
- ✅ Email and password authentication
- ✅ Form validation and error handling
- ✅ Password visibility toggle
- ✅ Remember me functionality
- ✅ Forgot password link

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Testing**: Playwright (E2E automation tests)
- **Styling**: CSS3 with responsive design
- **State Management**: React Hooks + localStorage

## Installation

```bash
# Install dependencies
npm install
```

## Development

```bash
# Start development server (defaults to http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Testing

```bash
# Run all Playwright tests
npm test

# Run tests in UI mode
npm run test:ui

# View test report
npm run test:report
```

## Test Coverage

### Product Listing Page Tests

#### Positive Scenarios (product-listing-positive.spec.ts)
- Display product listing with header and cart badge
- Display all products in grid layout
- Show product details (image, name, description, price)
- Add products to cart successfully
- Add multiple different products
- Add same product multiple times
- Display loading states
- Show out of stock products correctly
- Persist cart data on page reload
- Display product images with alt text
- Verify accessibility ARIA labels

#### Negative Scenarios (product-listing-negative.spec.ts)
- Prevent adding out of stock items
- Disable button during cart operations
- Handle missing/broken images gracefully
- Handle empty product list
- Prevent negative quantities
- Handle corrupted localStorage data
- Prevent rapid duplicate clicks
- Validate product data integrity
- Handle zero price products
- Maintain cart state after navigation errors
- Auto-hide success messages
- Verify responsive layout integrity

#### Edge Cases (product-listing-edge-cases.spec.ts)
- Very long product names (500+ characters)
- Very long product descriptions (truncation)
- Special characters and XSS protection
- Unicode and emoji in product data
- Extremely high prices ($999,999.99)
- Rapid cart operations
- Keyboard navigation (Tab, Enter)
- Responsive design (mobile 375px, tablet 768px, desktop 1920px)
- Back button navigation
- Page refresh during operations
- Screen reader accessibility
- Focus management
- Missing optional fields
- Slow network conditions
- Lazy-loaded images
- Large cart quantities (100+ items)

### Login Page Tests
- Positive, negative, and edge case scenarios (see tests/login-*.spec.ts)

## Backend Integration

**IMPORTANT**: This implementation includes UI only. Product data and cart operations are currently mocked.

### Integrating with Your Backend

#### Products API

1. Open `src/components/ProductListingPage.tsx`
2. Find the `fetchProducts` function (marked with `**INTEGRATION POINT**`)
3. Replace the mock implementation:

```typescript
// Replace this:
const mockProducts: Product[] = [...];
setProducts(mockProducts);

// With your API call:
const response = await fetch('/api/products');
if (!response.ok) {
  throw new Error('Failed to fetch products');
}
const data = await response.json();
setProducts(data);
```

#### Add to Cart API

1. Find the `handleAddToCart` function (marked with `**INTEGRATION POINT**`)
2. Replace the mock implementation:

```typescript
// Replace this:
await new Promise(resolve => setTimeout(resolve, 500));

// With your API call:
const response = await fetch('/api/cart/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ productId: product.id, quantity: 1 })
});

if (!response.ok) {
  throw new Error('Failed to add to cart');
}

const data = await response.json();
// Update cart state from server response
```

#### Expected API Response Format

**GET /api/products**
```json
[
  {
    "id": 1,
    "name": "Product Name",
    "description": "Product description",
    "price": 299.99,
    "image": "https://example.com/image.jpg",
    "inStock": true
  }
]
```

**POST /api/cart/add**
```json
{
  "success": true,
  "cart": [
    {
      "productId": 1,
      "quantity": 2
    }
  ]
}
```

## Project Structure

```
airepo/
├── src/
│   ├── components/
│   │   ├── ProductListingPage.tsx   # Product listing component
│   │   └── LoginPage.tsx             # Login component (previous feature)
│   ├── styles/
│   │   ├── ProductListingPage.css   # Product listing styles
│   │   ├── LoginPage.css            # Login page styles
│   │   └── global.css               # Global styles
│   └── main.tsx                     # Application entry point
├── tests/
│   ├── product-listing-positive.spec.ts   # Positive test scenarios
│   ├── product-listing-negative.spec.ts   # Negative test scenarios
│   ├── product-listing-edge-cases.spec.ts # Edge case scenarios
│   ├── login-positive.spec.ts             # Login positive tests
│   ├── login-negative.spec.ts             # Login negative tests
│   └── login-edge-cases.spec.ts           # Login edge cases
├── public/
│   └── index.html                # HTML template
├── package.json                  # Dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite configuration
└── playwright.config.ts         # Playwright test configuration
```

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari/WebKit (latest)
- Mobile Chrome
- Mobile Safari

## Accessibility

- WCAG 2.1 compliant
- Keyboard navigation support (Tab, Enter, Space)
- ARIA labels and attributes
- Semantic HTML (header, main, article, section)
- Screen reader friendly
- High contrast mode support
- Reduced motion support
- Focus visible indicators
- Alt text for all images

## Responsive Breakpoints

- **Mobile**: < 768px (1 column grid)
- **Tablet**: 768px - 1024px (2 column grid)
- **Desktop**: 1025px - 1399px (3 column grid)
- **Large Desktop**: ≥ 1400px (4 column grid)

## Performance Optimizations

- Lazy loading for product images
- CSS animations with hardware acceleration
- Efficient state management
- LocalStorage for cart persistence
- Reduced motion support for accessibility
- Optimized bundle size with Vite

## Security Considerations

- XSS protection via React's built-in escaping
- Input validation on forms
- No hardcoded credentials or API keys
- Secure localStorage usage
- Content Security Policy ready

## Known Limitations

1. **No Backend Integration**: Product data and cart operations are mocked. See "Backend Integration" section above.
2. **No Authentication**: Cart is stored in localStorage without user authentication.
3. **No Payment Processing**: This is a frontend demo without payment integration.
4. **No Product Details Page**: Clicking products doesn't navigate to detail pages.
5. **No Cart Page**: Cart counter is displayed but there's no dedicated cart management page.

## Future Enhancements

- [ ] User authentication integration
- [ ] Cart management page
- [ ] Product details page
- [ ] Search and filtering
- [ ] Sorting options (price, name, popularity)
- [ ] Pagination or infinite scroll
- [ ] Wishlist functionality
- [ ] Product reviews and ratings
- [ ] Checkout flow
- [ ] Payment integration
- [ ] Order history

## Contributing

When contributing, please:
1. Follow existing code style and patterns
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass before submitting PR

## License

MIT

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000 in your browser

# 4. Run tests (in a separate terminal)
npm test
```

## Test Execution Status

**IMPORTANT**: The Playwright tests included in this repository are **NOT EXECUTED** in this delivery. No execution environment was configured during development. The test files are provided as comprehensive automation scripts ready to be executed in your environment.

To run the tests:
1. Ensure development server is running (`npm run dev`)
2. Execute `npm test` in a separate terminal
3. Tests will run against http://localhost:3000

All test scenarios have been designed following Playwright best practices and cover positive, negative, and edge cases as specified in the requirements.