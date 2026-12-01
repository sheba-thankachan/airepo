import React from 'react';
import ReactDOM from 'react-dom/client';
import ProductListingPage from './components/ProductListingPage';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ProductListingPage />
  </React.StrictMode>
);