import React, { useState, useEffect } from 'react';
import '../styles/ProductListingPage.css';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  inStock: boolean;
}

interface CartItem {
  productId: number;
  quantity: number;
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

const ProductListingPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>('loading');
  const [error, setError] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [addingToCart, setAddingToCart] = useState<number | null>(null);
  const [cartMessage, setCartMessage] = useState<{ productId: number; message: string } | null>(null);

  useEffect(() => {
    fetchProducts();
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    localStorage.setItem('shopping-cart', JSON.stringify(cart));
  }, [cart]);

  const loadCartFromStorage = () => {
    try {
      const savedCart = localStorage.getItem('shopping-cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch (err) {
      console.error('Failed to load cart from storage:', err);
    }
  };

  const fetchProducts = async () => {
    setLoadingState('loading');
    setError('');

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockProducts: Product[] = [
        {
          id: 1,
          name: 'Wireless Headphones',
          description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
          price: 299.99,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
          inStock: true,
        },
        {
          id: 2,
          name: 'Smart Watch',
          description: 'Fitness tracking smartwatch with heart rate monitor and GPS',
          price: 399.99,
          image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
          inStock: true,
        },
        {
          id: 3,
          name: 'Laptop Stand',
          description: 'Ergonomic aluminum laptop stand with adjustable height',
          price: 49.99,
          image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
          inStock: true,
        },
        {
          id: 4,
          name: 'Mechanical Keyboard',
          description: 'RGB backlit mechanical keyboard with blue switches',
          price: 149.99,
          image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop',
          inStock: true,
        },
        {
          id: 5,
          name: 'Wireless Mouse',
          description: 'Ergonomic wireless mouse with precision tracking',
          price: 79.99,
          image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop',
          inStock: true,
        },
        {
          id: 6,
          name: 'USB-C Hub',
          description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
          price: 59.99,
          image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=400&fit=crop',
          inStock: false,
        },
      ];

      setProducts(mockProducts);
      setLoadingState('success');
    } catch (err) {
      setLoadingState('error');
      setError('Failed to load products. Please try again later.');
      console.error('Error fetching products:', err);
    }
  };

  const getCartQuantity = (productId: number): number => {
    const cartItem = cart.find(item => item.productId === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  const getTotalCartItems = (): number => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleAddToCart = async (product: Product) => {
    if (!product.inStock) return;

    setAddingToCart(product.id);
    setCartMessage(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      setCart(prevCart => {
        const existingItem = prevCart.find(item => item.productId === product.id);
        if (existingItem) {
          return prevCart.map(item =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prevCart, { productId: product.id, quantity: 1 }];
      });

      setCartMessage({ productId: product.id, message: 'Added to cart!' });
      setTimeout(() => setCartMessage(null), 2000);
    } catch (err) {
      console.error('Error adding to cart:', err);
      setCartMessage({ productId: product.id, message: 'Failed to add to cart' });
      setTimeout(() => setCartMessage(null), 3000);
    } finally {
      setAddingToCart(null);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'https://via.placeholder.com/400x400?text=Image+Not+Available';
  };

  if (loadingState === 'loading') {
    return (
      <div className="products-container" data-testid="products-container">
        <header className="products-header">
          <h1>Our Products</h1>
          <div className="cart-badge" data-testid="cart-badge">
            <span className="cart-icon" aria-label="Shopping cart">🛒</span>
            <span className="cart-count">{getTotalCartItems()}</span>
          </div>
        </header>
        <div className="loading-container" data-testid="loading-container">
          <div className="spinner-large" aria-label="Loading products"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (loadingState === 'error') {
    return (
      <div className="products-container" data-testid="products-container">
        <header className="products-header">
          <h1>Our Products</h1>
          <div className="cart-badge" data-testid="cart-badge">
            <span className="cart-icon" aria-label="Shopping cart">🛒</span>
            <span className="cart-count">{getTotalCartItems()}</span>
          </div>
        </header>
        <div className="error-container" data-testid="error-container" role="alert">
          <div className="error-icon">⚠️</div>
          <h2>Oops! Something went wrong</h2>
          <p>{error}</p>
          <button onClick={fetchProducts} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="products-container" data-testid="products-container">
      <header className="products-header">
        <h1>Our Products</h1>
        <div className="cart-badge" data-testid="cart-badge">
          <span className="cart-icon" aria-label="Shopping cart">🛒</span>
          <span className="cart-count" data-testid="cart-count">{getTotalCartItems()}</span>
        </div>
      </header>

      <main className="products-main">
        {products.length === 0 ? (
          <div className="empty-products" data-testid="empty-products">
            <p>No products available at the moment.</p>
          </div>
        ) : (
          <div className="products-grid" data-testid="products-grid">
            {products.map(product => (
              <article 
                key={product.id} 
                className="product-card" 
                data-testid={`product-card-${product.id}`}
              >
                <div className="product-image-container">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                    onError={handleImageError}
                    loading="lazy"
                    data-testid={`product-image-${product.id}`}
                  />
                  {!product.inStock && (
                    <div className="out-of-stock-badge" data-testid={`out-of-stock-${product.id}`}>
                      Out of Stock
                    </div>
                  )}
                </div>

                <div className="product-details">
                  <h2 className="product-name" data-testid={`product-name-${product.id}`}>
                    {product.name}
                  </h2>
                  <p className="product-description" data-testid={`product-description-${product.id}`}>
                    {product.description}
                  </p>
                  <div className="product-footer">
                    <span className="product-price" data-testid={`product-price-${product.id}`}>
                      ${product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.inStock || addingToCart === product.id}
                      className={`add-to-cart-button ${!product.inStock ? 'disabled' : ''} ${addingToCart === product.id ? 'loading' : ''}`}
                      data-testid={`add-to-cart-${product.id}`}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      {addingToCart === product.id ? (
                        <>
                          <span className="spinner-small" aria-hidden="true"></span>
                          Adding...
                        </>
                      ) : (
                        <>
                          {!product.inStock ? 'Out of Stock' : 'Add to Cart'}
                          {product.inStock && getCartQuantity(product.id) > 0 && (
                            <span className="cart-quantity-badge" data-testid={`cart-quantity-${product.id}`}>
                              {getCartQuantity(product.id)}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  </div>

                  {cartMessage && cartMessage.productId === product.id && (
                    <div 
                      className={`cart-message ${cartMessage.message.includes('Failed') ? 'error' : 'success'}`}
                      data-testid={`cart-message-${product.id}`}
                      role="status"
                      aria-live="polite"
                    >
                      {cartMessage.message}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductListingPage;