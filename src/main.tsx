import React from 'react';
import ReactDOM from 'react-dom/client';
import LoginPage from './components/LoginPage';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LoginPage />
  </React.StrictMode>
);